// A player without a screen. The network part does what RoomClient.swift does: clock, action queue, heartbeat, silence, coming back.
// The kitchen part is only a dice.
import { randomBytes } from "node:crypto";
import WebSocket from "ws";
import { CLOSE, other, type Action, type Down, type Flight, type Game, type Result, type RoomMsg, type Tune, type Up } from "../src/protocol.ts";
import { GOLDEN, RULES, type Pair, type Seat } from "../src/rules.ts";
import { way } from "./proxy.ts";

export const sleep = (ms: number) => new Promise<void>((r) => setTimeout(r, Math.max(0, ms)));
/** After these codes the phone does not come back; after all others it does. */
const FINAL: number[] = [1000, CLOSE.expired, CLOSE.replaced];
type Fresh<T> = T extends Action ? Omit<T, "n" | "m"> : never;
export type Act = Fresh<Action>;

/** A mobile connection: delay, jitter with a long tail, order kept as in TCP, and tunnels in which nothing gets through.
 *  After a tunnel everything that was sent in it arrives together, if both ends still hold the connection. */
export class Line {
  private isDead = false;
  private busy = [0, 0];
  private pipe: (() => void)[][] = [[], []];
  private held = [0, 0];
  rtt: number; jitter: number; share: number;
  constructor(rtt: number, jitter = rtt / 8, share = 0.5) { this.rtt = rtt; this.jitter = jitter; this.share = share; }
  get dead(): boolean { return this.isDead; }
  set dead(on: boolean) {
    this.isDead = on;
    if (!on) for (const way of [0, 1] as const) for (; this.held[way]! > 0; this.held[way]!--) this.pipe[way]!.shift()!();
  }
  pass(way: 0 | 1, run: () => void): void { // 0 = up, 1 = down
    const base = this.rtt * (way === 0 ? this.share : 1 - this.share);
    const at = Math.max(this.busy[way]!, performance.now() + base + Math.min(4, -Math.log(1 - Math.random())) * this.jitter);
    this.busy[way] = at;
    this.pipe[way]!.push(run);
    setTimeout(() => { if (this.isDead) this.held[way]!++; else this.pipe[way]!.shift()!(); }, at - performance.now());
  }
}

/** Everything that belongs to one match. When the room names another match, the phone throws this away and starts a new one,
 *  so nothing old can get into a new match. (The test keeps the old ones to compare them.) */
export class Match {
  m: number;
  g: Game; // the last known state
  queue: Action[] = []; // sent, but not yet confirmed
  next = 0;
  goldDone = false;
  air = new Map<number, { f: Flight; soonest: number; timer?: NodeJS.Timeout }>(); // pranks that have not landed yet
  // diary for the checks
  served: { n: number; q: number }[] = [];
  refusals: { n: number; no: string }[] = [];
  tides: { tide: number; gold: number; seat: Seat; push: number; q: number }[] = [];
  shown = new Map<number, number[]>(); // prank -> true times at which this phone showed it: when it hits me, or, like the app, when the room tells how mine went
  impact = new Map<number, number>(); // prank -> true time at which it lands by the clock of this phone; the last one that the room has planned
  mine = new Set<number>(); // pranks that I have thrown
  warned = new Map<number, number>(); // prank -> visible flight in ms
  outs = new Map<number, number[]>();
  res: Result | null = null;
  over: "" | "result" | "void" = ""; // void = the room has forgotten the match: it does not count
  constructor(m: number, g: Game) { this.m = m; this.g = g; }
  isFull(seat: Seat, i: 0 | 1): boolean { return this.g.fill[seat][i] === 100; }
}

/** How many of his burgers the room has not refused. */
export const counted = (d: Match) => d.served.filter((s) => !d.refusals.some((r) => r.n === s.n)).length;

export interface Options { base: string; ip: string; line: Line; ch?: number; any?: boolean; aid?: number; rules?: number; auto?: boolean; twice?: boolean; cook?: Pair; quality?: Pair; pose?: number; skew?: number; mute?: boolean }

export class Bot {
  token = randomBytes(16).toString("base64url");
  code = "";
  room: RoomMsg | null = null;
  you: Seat = 0;
  o: Required<Options>;
  tune: Tune | undefined;
  make = 0;
  hint = -1; // the place I had before my app was closed
  matches: Match[] = [];
  // clock: this phone's own clock is wrong by "skew"
  private offset = 0;
  private tries: { rtt: number; off: number }[] = [];
  // network
  ws: WebSocket | null = null;
  private heard = 0;
  private spoke = 0;
  private stopped = false;
  private asleep = false; // the app is in the background
  private connecting = false;
  private forgotten = false; // the room does not know this phone's match any more
  synced = false; // true once this connection has seen the state and everything unconfirmed was sent again
  private n = 0;
  confirmed = 0; // the last action the room has answered
  closed: number | null = null;
  refused: { status: number; body: any } | null = null;
  // diary for the checks
  rooms: RoomMsg[] = [];
  heardLast = new Map<string, Down[]>(); // a few messages of every kind
  sent: Record<string, Pair> = {};
  got: Record<string, Pair> = {};
  faces: number[] = []; // what the friend has teased me with
  outages: number[] = [];
  rtts: number[] = [];
  acks: number[] = [];
  private sentAt = new Map<number, number>();

  constructor(o: Options) {
    this.o = { ch: 0, any: false, aid: 0, rules: RULES.version, auto: true, twice: false, cook: [900, 1900], quality: [86, 100], pose: 1000, mute: false, skew: Math.round((Math.random() - 0.5) * 7.2e6), ...o };
  }
  /** The current or the last match. */
  get d(): Match { return this.matches.at(-1)!; }
  get over(): string { return this.d?.over ?? ""; }
  get isPlaying(): boolean { return this.room?.ph === "play"; }
  get friend(): RoomMsg["seats"][number] { return this.room?.seats[other(this.you)] ?? null; }

  // -------------------------------------------------------------- clock
  static real(): number { return performance.timeOrigin + performance.now(); }
  now(): number { return Bot.real() + this.o.skew; }
  /** The room's time, as this phone believes. */
  server(): number { return this.now() + this.offset; }
  /** ms since the opening bell. */
  at(): number { return this.server() - this.d.g.at; }
  clockError(born: number): number { return this.server() - (Bot.real() - born); }
  private clock(c: number, s: number): void {
    const rtt = this.now() - c;
    this.rtts.push(rtt);
    this.tries.push({ rtt, off: s - (c + rtt / 2) });
    if (this.tries.length > 16) this.tries.shift();
    const best = [...this.tries].sort((a, b) => a.rtt - b.rtt).slice(0, Math.max(1, Math.min(5, this.tries.length >> 1))).map((x) => x.off).sort((a, b) => a - b);
    this.offset = best[best.length >> 1]!;
    for (const p of this.d?.air.keys() ?? []) this.aim(p); // the clock is better now: whatever is in the air lands by it
  }

  // -------------------------------------------------------------- network
  private get base(): string { return this.o.base + (this.tune ? `/tune/${encodeURIComponent(JSON.stringify(this.tune))}` : ""); }
  async open(tune?: Tune): Promise<string> {
    this.tune = tune;
    const r = await fetch(`${this.base}/v1/rooms?rules=${this.o.rules}`, { method: "POST", headers: { "x-test-ip": this.o.ip } });
    const body: any = await r.json();
    if (r.status !== 201) { this.refused = { status: r.status, body }; throw new Error(`open ${r.status} ${JSON.stringify(body)}`); }
    return (this.code = body.code);
  }
  /** One attempt. Resolves true when the socket is open. */
  private async attempt(): Promise<boolean> {
    const line = this.o.line, re = this.isPlaying && !this.forgotten;
    await sleep(line.rtt * 3); // TCP, TLS, request
    if (line.dead || this.asleep || this.stopped) return false;
    this.refused = null;
    const seen = re ? Math.max(0, ...this.d.warned.keys()) : 0;
    const url = `${this.base.replace("http", "ws")}/v1/rooms/${this.code}/ws?rules=${this.o.rules}&ch=${this.o.ch}&any=${this.o.any ? 1 : 0}&aid=${this.o.aid}&seat=${this.room ? this.you : this.hint}&seen=${seen}&re=${re ? 1 : 0}&make=${this.make || this.forgotten ? 1 : 0}`;
    const ok = await new Promise<boolean>((done) => {
      const ws = new WebSocket(url, { headers: { Authorization: `Bearer ${this.token}`, "x-test-ip": this.o.ip }, perMessageDeflate: false, ...way(url) });
      ws.on("open", () => { this.ws = ws; this.synced = false; this.heard = performance.now(); for (let i = 0; i < 5; i++) setTimeout(() => this.ws === ws && this.push({ t: "ping", c: Math.round(this.now()) }), i * 120); done(true); });
      ws.on("message", (d) => { const text = d.toString(); line.pass(1, () => { if (this.ws === ws) this.receive(text); }); });
      ws.on("close", (code) => { done(false); line.pass(1, () => { if (this.ws === ws) { this.ws = null; this.closed = code; if (!FINAL.includes(code)) void this.again(); } }); });
      ws.on("unexpected-response", (_q, res) => { let t = ""; res.on("data", (x) => (t += x)); res.on("end", () => { this.refused = { status: res.statusCode ?? 0, body: t ? JSON.parse(t) : null }; done(false); }); });
      ws.on("error", () => done(false));
    });
    if (!ok && re && (this.refused as { status: number } | null)?.status === 404) { this.forgotten = true; return this.attempt(); } // enter again like a newcomer
    return ok;
  }
  async join(code = this.code, tune = this.tune): Promise<boolean> {
    this.code = code;
    this.tune = tune;
    const before = this.room, ok = await this.attempt();
    if (ok) { void this.watch(); await this.until(() => this.room !== before, 5_000); }
    return ok;
  }
  private async again(): Promise<void> {
    if (this.connecting || this.stopped || this.asleep) return;
    this.connecting = true;
    const t0 = this.heard;
    this.tries = [];
    for (const wait of [0, 250, 500, 1000, 2000, 2000, 2000, 2000, 2000, 2000]) {
      await sleep(wait * (0.75 + 0.5 * Math.random()));
      if (this.stopped || this.asleep || (await this.attempt()) || this.refused) break;
    }
    if (this.ws) this.outages.push(performance.now() - t0);
    this.connecting = false;
  }
  private watching = false;
  /** Heartbeat and silence. In a match the room answers every pose, so 3 s without a word mean the line is dead. */
  private async watch(): Promise<void> {
    if (this.watching) return;
    this.watching = true;
    let due = 0;
    while (!this.stopped) {
      await sleep(50);
      const t = performance.now();
      if (!this.ws || !this.room || this.o.mute) continue;
      if (t - this.heard > (this.isPlaying ? 3_000 : 10_000)) { this.ws = null; void this.again(); continue; } // the old socket is left alone, as in a real tunnel
      if (!this.isPlaying) { if (t - this.spoke >= 4_000) this.push({ t: "ping", c: Math.round(this.now()) }); continue; }
      if (t >= due || t - this.spoke > 1_000) {
        due = t + Math.max(250, -Math.log(1 - Math.random()) * this.o.pose);
        this.push({ t: "pose", c: Math.round(this.now()), a: Math.floor(Math.random() * 7), b: Math.floor(Math.random() * 7), g: Math.floor(Math.random() * 5) });
      }
    }
  }
  push(u: Up | string): void {
    const ws = this.ws;
    if (!ws) return;
    const text = typeof u === "string" ? u : JSON.stringify(u), c = (this.sent[typeof u === "string" ? "raw" : u.t] ??= [0, 0]);
    c[0]++; c[1] += text.length;
    this.spoke = performance.now();
    this.o.line.pass(0, () => ws.readyState === ws.OPEN && ws.send(text));
  }
  act(a: Act, d = this.d): number {
    const full = { ...a, n: ++this.n, m: d.m } as Action;
    this.sentAt.set(full.n, performance.now());
    if (d === this.d) d.queue.push(full);
    if (a.t === "serve") d.served.push({ n: full.n, q: a.q });
    if (!this.synced || !this.ws) return full.n; // never overtake older actions: they go out together after the next state
    this.push(full);
    if (this.o.twice) this.push(full);
    return full.n;
  }
  ready(on = true): void { this.push({ t: "ready", m: this.room!.m, on }); }
  /** The player goes back to the title screen. */
  leave(): void { this.push({ t: "bye" }); this.stopped = true; }
  /** The player goes to another app: the phone closes the line. */
  background(): void { this.asleep = true; this.ws?.close(1000); this.ws = null; }
  foreground(): void { this.asleep = false; void this.again(); }
  /** The app was closed and is started again: nothing is left but what the phone had stored. */
  reborn(): Bot { const b = new Bot(this.o); Object.assign(b, { token: this.token, hint: this.you, code: this.code, tune: this.tune }); this.stop(); return b; }
  stop(): void { this.stopped = true; for (const d of this.matches) for (const x of d.air.values()) clearTimeout(x.timer); this.ws?.terminate(); this.ws = null; }
  async until(f: () => unknown, ms: number): Promise<boolean> {
    const end = performance.now() + ms;
    while (performance.now() < end) { if (f()) return true; await sleep(10); }
    return !!f();
  }

  // -------------------------------------------------------------- what the room says
  private receive(text: string): void {
    const m = JSON.parse(text) as Down;
    this.heard = performance.now();
    const c = (this.got[m.t] ??= [0, 0]);
    c[0]++; c[1] += text.length;
    this.heardLast.set(m.t, [...(this.heardLast.get(m.t) ?? []).slice(-60), m]);
    const g = this.d?.g;
    switch (m.t) {
      case "pong": return this.clock(m.c, m.s);
      case "ack": return this.confirm(m.n, m.no);
      case "room": return this.state(m);
      case "tide":
        this.d.tides.push({ tide: m.tide, gold: m.gold, seat: m.seat, push: m.push, q: m.q });
        Object.assign(g!, { tide: m.tide, serves: m.serves, best: m.best, next: m.next });
        if (m.gold) g!.gold.w = m.seat;
        return this.floats(m.hand, m.fill);
      case "prank": this.floats(m.hand, m.fill); return this.fly(m);
      case "out":
        this.d.outs.set(m.p, [...(this.d.outs.get(m.p) ?? []), m.r]);
        g!.landed = m.landed;
        if (m.r === 2) { clearTimeout(this.d.air.get(m.p)?.timer); this.d.air.delete(m.p); } // it has fallen into the sea
        else if (this.d.mine.has(m.p)) this.d.shown.set(m.p, [...(this.d.shown.get(m.p) ?? []), Bot.real()]);
        return;
      case "tease": this.faces.push(m.k); return;
    }
  }
  private confirm(n: number, no?: string): void {
    const d = this.d, t = this.sentAt.get(n);
    if (!d) return;
    if (t && d.queue.some((a) => a.n === n)) this.acks.push(performance.now() - t);
    d.queue = d.queue.filter((a) => a.n > n);
    this.confirmed = Math.max(this.confirmed, n);
    if (no) d.refusals.push({ n, no });
  }
  private state(r: RoomMsg): void {
    this.room = r;
    this.rooms.push(r);
    this.you = r.you;
    this.forgotten = false;
    if (!this.tries.length) this.offset = r.now - this.now(); // rough until the first pong
    let d = this.d;
    if (d && !d.over && (r.m !== d.m || !r.g)) { d.over = "void"; d.queue = []; } // the room does not know it any more
    if (r.g && r.ph === "play") {
      if (r.m !== d?.m) this.begin(r.m, r.g);
      d = this.d;
      d.queue = d.queue.filter((a) => a.n > r.n);
      this.floats(r.g.hand, r.g.fill);
      d.g = r.g;
      for (const a of r.g.air) this.fly(a);
      if (!this.synced) for (const a of d.queue) this.push(a);
    } else if (r.g && d && r.m === d.m && !d.over) {
      d.g = r.g;
      d.over = "result";
      d.res = r.g.res!;
      d.queue = [];
    }
    if (!this.synced && !d?.queue.length) this.n = r.n;
    this.synced = true;
  }
  private begin(m: number, g: Game): void {
    const d = new Match(m, g);
    this.matches.push(d);
    setTimeout(() => { if (!this.stopped && this.d === d && !d.over) this.act({ t: "done" }); }, g.at + g.dur - this.server() + 1);
    if (this.o.auto) void this.cook(d);
  }
  /** Shows a prank at the right moment. Both show each one once, whatever is repeated or changed: a full state names again what is still in the air.
   *  The victim always sees at least 0.6 s of its flight, even if the message was held up. */
  private fly(f: Flight): void {
    const d = this.d, isMine = f.from === this.you;
    if (isMine) d.mine.add(f.p); else if (d.shown.has(f.p)) return;
    const soonest = d.air.get(f.p)?.soonest ?? (isMine ? 0 : this.server() + 600);
    if (!d.warned.has(f.p)) d.warned.set(f.p, Math.max(d.g.at + f.hit, soonest) - this.server());
    clearTimeout(d.air.get(f.p)?.timer);
    d.air.set(f.p, { f, soonest });
    this.aim(f.p);
  }
  private aim(p: number): void {
    const d = this.d, x = d.air.get(p)!, at = Math.max(d.g.at + x.f.hit, x.soonest);
    clearTimeout(x.timer);
    x.timer = setTimeout(() => {
      d.air.delete(p);
      d.impact.set(p, Bot.real() - (this.server() - at)); // exact moment, without the slack of Node's timers
      if (d.mine.has(p)) return;
      d.shown.set(p, [...(d.shown.get(p) ?? []), d.impact.get(p)!]);
      if (this.o.auto) setTimeout(() => { if (this.d === d && !d.over && !this.stopped) this.act({ t: "parry", p, r: Math.random() < 0.5 ? 1 : 0 }); }, 300 + Math.random() * 1200);
    }, at - this.server());
  }
  private floats(hand: [Pair, Pair], fill: [Pair, Pair]): void {
    const d = this.d, before = [d.isFull(this.you, 0), d.isFull(this.you, 1)];
    d.g.hand = hand;
    d.g.fill = fill;
    if (!this.o.auto) return;
    for (const i of [0, 1] as const) if (d.isFull(this.you, i) && !before[i]) {
      const use = () => { if (this.stopped || this.d !== d || d.over) return; if (this.friend?.on) this.act({ t: "prank", i }); else setTimeout(use, 500); };
      setTimeout(use, 200 + Math.random() * 1200);
    }
  }

  // -------------------------------------------------------------- kitchen
  private async cook(d: Match): Promise<void> {
    const pick = ([a, b]: Pair) => a + Math.random() * (b - a);
    await sleep(d.g.at - this.server());
    for (;;) {
      await sleep(pick(this.o.cook));
      const at = Math.round(this.server() - d.g.at);
      if (this.stopped || this.d !== d || d.over || at > d.g.dur) return;
      const gold = !d.goldDone && at >= d.g.gold.at + 400 && d.g.gold.w === -1;
      if (gold) d.goldDone = true;
      this.act({ t: "serve", o: gold ? GOLDEN : d.next++, q: Math.max(gold ? RULES.golden.minimum : 0, Math.round(pick(this.o.quality))), at });
    }
  }
}
