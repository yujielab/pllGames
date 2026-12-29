// One room = one Durable Object. It knows who is here, has the one clock and the one alarm; Match decides about the game.
// The state lives in memory, with a copy attached to every open connection, so the room may sleep between two messages.
// Only the row below is ever written to storage, and there is nothing about a person in it. When nobody has been connected for a while,
// the room forgets the players and remembers no more than that somebody has a place, and how their evening stands.
// There is no clockwork: whatever is due is worked off when a message arrives or when the alarm rings.
import { DurableObject } from "cloudflare:workers";
import { choose, evening, head, newcomer, undecided, won, type Evening } from "./evening.ts";
import { Match, deal, type Due, type MatchState } from "./match.ts";
import { CLOSE, COOKS, MAX_BYTES, RATE, REFUSE, TIMES, other, parseUp, type Action, type Down, type Phase, type Player, type Pose, type Tune, type Up } from "./protocol.ts";
import { BOOKS, Dice, RULES, type Pair, type Rules, type Seat } from "./rules.ts";
import type { Env } from "./worker.ts";

declare const __TEST__: boolean; // false in production: the bundler removes every block behind it

/** tok = "" after the room has forgotten who it was; pose = what his friend has seen of him last. */
interface Guest { tok: string; ch: number; aid: number; rdy: boolean; n: number; pose?: Pose }
interface State {
  code: string;
  rules: number;
  seats: [Guest | null, Guest | null];
  was: [string, string]; // who has given up this place last: his token, "" = the room does not know (any more)
  e: Evening;
  gone: [number | null, number | null]; // when a phone that is away was last known to be there; null = it is here, or the place is free
  off: Pair; // 1 = it hung up properly, so its owner looks at another app
  left: number; // when the last phone has left
  knock: -1 | 0 | 1; // somebody with an older or newer app was at the door
  m: number; // the newest match
  g: MatchState | null;
}
/** All that is ever stored, together with the time of the alarm. born = the room's 0 o'clock, kept = which places are taken. */
export interface Row { code: string; rules: number; born: number; kept: Pair; e: Evening; tune?: Tune }
/** What is attached to an open connection. Raise SHAPE when State changes: old copies are then ignored instead of misread. */
interface Copy { v: number; seat: Seat; rev: number; s: State }
const SHAPE = 3;
const SEATS: Seat[] = [0, 1];
const POKE = 3, BUMP = 4;
/** Match numbers count the seconds since this day, so that they stay small and none is ever used twice. */
const DAY_ONE = 1_790_000_000;

const luck = () => crypto.getRandomValues(new Uint32Array(1))[0]!;
const refuse = (e: keyof typeof REFUSE) => Response.json({ e }, { status: REFUSE[e] });
const forgotten = (): Guest => ({ tok: "", ch: -1, aid: 0, rdy: false, n: 0 });

export class Room extends DurableObject<Env> {
  private s: State | null = null; // null = there is no such room
  private row: Row | null = null;
  private T = TIMES;
  private sock: [WebSocket | null, WebSocket | null] = [null, null];
  private seen: Pair = [0, 0]; // last sign of life
  private bucket: [Pair, Pair] = [[RATE.burst, 0], [RATE.burst, 0]];
  private teased: Pair = [-Infinity, -Infinity]; // when somebody has teased the other one last
  private poked: Pair = [-Infinity, -Infinity]; // and when he has poked him
  private rev = 0; // counts the copies, so that the newest one can be found after a nap
  private isChanged = false;
  private armed: number | null = null; // the alarm that is set, ms since 1970
  private awake: number | null = null;
  private latest = 0;
  private table: Match | null = null;
  private stat = !__TEST__ ? null! : { in: {} as Record<string, number>, inBytes: {} as Record<string, number>, out: {} as Record<string, number>, outBytes: {} as Record<string, number>, puts: 0, saves: 0, alarms: 0, rings: 0, sockets: 0, rpc: 0, errors: [] as string[], log: [] as object[] };

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    const row = ctx.storage.kv.get<Row>("room");
    if (!row) return;
    this.know(row);
    // After a nap the newest copy is the state.
    const newest: Pair = [0, 0];
    for (const ws of ctx.getWebSockets()) {
      const c = ws.deserializeAttachment() as Copy | null;
      if (c?.v !== SHAPE) { ws.close(CLOSE.away, "new version"); continue; }
      if (c.rev > this.rev) { this.rev = c.rev; this.s = c.s; }
      if (c.rev > newest[c.seat]) { newest[c.seat] = c.rev; this.sock[c.seat] = ws.readyState === WebSocket.OPEN ? ws : null; }
    }
    const now = this.clock(), nap = this.isPlaying ? this.T.silent : this.T.quiet; // a nap: nobody has said a word for 10 s
    this.seen = [now - nap, now - nap];
    void ctx.blockConcurrencyWhile(async () => {
      this.armed = await ctx.storage.getAlarm();
      // Without any connection only the row is left. While the alarm rings there is none: then the time is up.
      const left = Math.min(now, (this.armed ?? 0) - row.born - this.T.idle);
      this.s ??= { code: row.code, rules: row.rules, seats: [row.kept[0] ? forgotten() : null, row.kept[1] ? forgotten() : null], was: ["", ""], e: row.e, gone: [row.kept[0] ? left : null, row.kept[1] ? left : null], off: [0, 0], left, knock: 0, m: 0, g: null };
    });
  }
  private know(row: Row): void {
    this.row = row;
    if (__TEST__) this.T = { ...TIMES, ...row.tune?.times };
  }
  /** The room's clock. It never goes back. */
  private clock(): number { return (this.latest = Math.max(this.latest, Date.now() - (this.row?.born ?? Date.now()))); }

  private get rules(): Rules {
    const r = BOOKS[this.s!.rules] ?? RULES;
    return __TEST__ && this.row?.tune?.rules ? merge(r, this.row.tune.rules) : r;
  }
  private get match(): Match | null {
    const g = this.s?.g;
    if (!g) return null;
    if (this.table?.s !== g) this.table = new Match(g, this.rules, (m) => this.both(m));
    return this.table;
  }
  private get isPlaying(): boolean { return !!this.s?.g && !this.s.g.res; }
  private isHere(seat: Seat): boolean { return !!this.s?.seats[seat] && this.s.gone[seat] === null; }

  // ------------------------------------------------------------ open and enter

  /** false = a living room already has this code. */
  create(code: string, rules: number, tune?: Tune): boolean {
    if (__TEST__) this.stat.rpc++;
    if (this.s) { this.turn((now) => this.advance(now)); return false; } // also when it has ended just now: the Worker takes another code
    this.found(code, rules, tune);
    this.arm();
    return true;
  }
  private found(code: string, rules: number, tune?: Tune): void {
    this.latest = 0;
    this.know({ code, rules, born: Date.now(), kept: [0, 0], e: evening(), ...(__TEST__ && tune ? { tune } : {}) });
    this.s = { code, rules, seats: [null, null], was: ["", ""], e: evening(), gone: [null, null], off: [0, 0], left: 0, knock: 0, m: 0, g: null };
    this.store();
  }
  private store(): void {
    const s = this.s!;
    this.row = { ...this.row!, rules: s.rules, kept: [s.seats[0] ? 1 : 0, s.seats[1] ? 1 : 0], e: s.e };
    if (__TEST__) this.stat.puts++;
    this.ctx.storage.kv.put("room", this.row);
  }

  /** The WebSocket upgrade. The Worker has already checked the form of all values. */
  override async fetch(req: Request): Promise<Response> {
    let res = refuse("busy");
    this.turn((now) => { this.advance(now); res = this.enter(req); });
    return res;
  }
  private enter(req: Request): Response {
    const url = new URL(req.url), q = url.searchParams, tok = req.headers.get("Authorization")!.slice(7), rules = Number(q.get("rules")), isBack = q.get("re") === "1";
    // By link or as "last room" a room that is gone is opened again under the same digits.
    if (!this.s && q.get("make") === "1" && !isBack) this.found(req.headers.get("x-code")!, rules, __TEST__ ? JSON.parse(req.headers.get("x-tune") ?? "null") ?? undefined : undefined);
    const s = this.s, known = s ? s.seats.findIndex((p) => p?.tok === tok) : -1;
    // re = 1 is hardly limited by the Worker, so for an unknown token it must not even tell whether the room exists.
    if (!s || (isBack && known < 0)) return refuse("no_room");
    const now = this.clock(), seat = (known >= 0 ? known : this.placeFor(Number(q.get("seat") ?? -1), now)) as Seat | -1;
    if (seat === -1) return refuse("full");
    if (rules !== s.rules && !this.follow(rules, seat)) return refuse(rules > s.rules ? "room_old" : "app_old");
    if (known < 0) {
      // Whoever had this place before goes on with his evening. When the room has forgotten who that was, it believes him.
      const isFree = !s.seats[seat], before = s.seats[seat]?.tok ?? s.was[seat], isSame = before === tok || (before === "" && Number(q.get("seat") ?? -1) === seat);
      if (!isSame) newcomer(s.e, seat);
      const ch = Number(q.get("ch")), isTwin = q.get("any") === "1" && s.seats[other(seat)]?.ch === ch;
      s.seats[seat] = { tok, ch: isTwin ? (ch + 1) % COOKS : ch, aid: Math.min(Number(q.get("aid")), s.e.pond[seat]), rdy: false, n: 0 };
      s.g = null; // the last result means nothing to somebody who has not seen it
      if (isFree || !isSame) this.store();
    }
    this.hangUp(seat, CLOSE.replaced, "replaced"); // the same token again = the same player on a new connection: the old one goes
    const { 0: client, 1: ws } = new WebSocketPair();
    this.ctx.acceptWebSocket(ws);
    this.sock[seat] = ws;
    this.seen[seat] = now;
    this.bucket[seat] = [RATE.burst, now];
    if (__TEST__) { this.stat.sockets++; this.note("connect", { seat }); }
    this.back(seat, Number(q.get("seen") ?? 0), now);
    const pose = s.seats[other(seat)]?.pose;
    if (pose) this.send(seat, { t: "pose", ...pose }); // so he sees at once that his friend is having a lesson, for example
    const headers = new Headers();
    if (__TEST__ && req.headers.has("x-browser")) headers.set("Sec-WebSocket-Protocol", "cuven");
    return new Response(null, { status: 101, webSocket: client, headers });
  }
  /** A place for somebody whom the room does not know. `had` = the place he says he had: it helps when the room has forgotten the players. */
  private placeFor(had: number, now: number): Seat | -1 {
    const s = this.s!;
    if (this.isPlaying) return -1;
    const free = (x: Seat) => !s.seats[x], lost = (x: Seat) => s.seats[x]?.tok === "" && s.gone[x] !== null;
    if ((had === 0 || had === 1) && (free(had) || lost(had))) return had;
    return SEATS.find(free) ?? SEATS.find((x) => s.gone[x] !== null && now - s.gone[x]! >= this.T.keep) ?? -1;
  }

  /** Somebody comes with other rules. The room follows him upwards as soon as nobody is here who still plays by the old ones: that is how the friend
   *  who had to update gets in again. Downwards only if no place is taken. Otherwise he stays outside, and those who are here are told. */
  private follow(rules: number, seat: Seat): boolean {
    const s = this.s!, isFree = (x: Seat) => (rules > s.rules ? !this.isHere(x) : !s.seats[x]);
    if (!this.isPlaying && SEATS.every((x) => x === seat || isFree(x))) {
      s.rules = rules;
      s.knock = 0;
      this.store();
      return true;
    }
    s.knock = rules > s.rules ? 1 : -1;
    this.tellRoom();
    return false;
  }

  // ------------------------------------------------------------ messages

  /** Everything that happens to the room happens in here. An error of ours must never take a room down. */
  private turn(run: (now: number) => void, ws?: WebSocket): void {
    try { run(this.clock()); } catch (e) {
      if (__TEST__) this.stat.errors.push(String((e as Error).stack ?? e));
      try { ws?.close(1011, "error"); } catch { /* it was closed already */ }
    }
    if (this.isChanged) this.save();
    this.arm();
  }
  override webSocketMessage(ws: WebSocket, data: string | ArrayBuffer): void { this.turn((now) => this.hear(ws, data, now), ws); }
  override webSocketClose(ws: WebSocket, code: number): void { this.turn((now) => this.lost(ws, now, code)); }
  override webSocketError(ws: WebSocket): void { this.turn((now) => this.lost(ws, now, 0)); }

  private hear(ws: WebSocket, data: string | ArrayBuffer, now: number): void {
    const seat = this.sock.indexOf(ws) as Seat | -1, s = this.s;
    if (seat === -1 || !s) return; // a connection that was replaced or closed
    const b = this.bucket[seat];
    b[0] = Math.min(RATE.burst, b[0] + ((now - b[1]) * RATE.perSecond) / 1000) - 1;
    b[1] = now;
    if (b[0] < 0) return this.drop(seat, CLOSE.fast, "too fast", now);
    const u = typeof data === "string" && data.length <= MAX_BYTES ? parseUp(data) : null;
    if (__TEST__) this.count("in", u?.t ?? "bad", typeof data === "string" ? data.length : data.byteLength);
    if (!u) return this.drop(seat, CLOSE.bad, "bad message", now);

    // Silent for a moment and not missed by anybody: nothing has happened. Longer than the patience of a match: it ends first.
    if (now - this.seen[seat] < (this.isPlaying ? this.T.grace : Infinity)) this.seen[seat] = now;
    this.advance(now);
    this.seen[seat] = now;
    if (this.sock[seat] !== ws) return;
    if (s.gone[seat] !== null) this.back(seat, Infinity, now); // it was only silent: the old connection still delivers everything
    this.handle(seat, u, now);
  }
  private lost(ws: WebSocket, now: number, code: number): void {
    const seat = this.sock.indexOf(ws) as Seat | -1;
    if (seat !== -1) {
      this.sock[seat] = null;
      if (this.isHere(seat)) this.s!.off[seat] = code === 1000 || code === 1001 ? 1 : 0;
    }
    this.advance(now); // sees the empty place
  }
  private drop(seat: Seat, code: number, why: string, now: number): void {
    this.hangUp(seat, code, why);
    this.advance(now); // sees the empty place
  }
  private hangUp(seat: Seat, code: number, why: string): void {
    const ws = this.sock[seat];
    this.sock[seat] = null; // what still arrives on it is ignored
    try { ws?.close(code, why); } catch { /* it was closed already */ }
  }

  private handle(seat: Seat, u: Up, now: number): void {
    const s = this.s!, me = s.seats[seat]!, friend = s.seats[other(seat)];
    switch (u.t) {
      case "ping": return this.send(seat, { t: "pong", c: u.c, s: now });
      case "pose":
        this.send(seat, { t: "pong", c: u.c, s: now });
        if (!this.isPlaying && u.a !== me.pose?.a) this.isChanged = true; // in a match it is old again after a second, so no copy is made for it
        me.pose = { a: u.a, b: u.b, g: u.g };
        return this.send(other(seat), { t: "pose", ...me.pose });
      case "pick":
        if (this.isPlaying) return;
        if (u.ch !== me.ch || u.aid === me.aid) me.rdy = false; // a duck changes nothing about the wish to play
        me.ch = u.ch;
        me.aid = Math.min(u.aid, s.e.pond[seat]);
        return this.tellRoom();
      case "ready":
        if (this.isPlaying || u.m !== s.m) return; // from a time before the last match
        me.rdy = u.on;
        this.startIfReady(now);
        return this.tellRoom();
      case "hat":
        if (u.m !== s.m || s.e.offer?.by !== seat) return; // it was chosen already, by him or by the gull
        this.crown(u.i);
        return this.tellRoom();
      case "tease":
        if (this.isPlaying || now - this.teased[seat] < this.T.tease) return;
        this.teased[seat] = now;
        if (u.k === POKE && now - this.poked[other(seat)] <= this.T.bump) { // both at once: only the room can tell, so it does, to both
          this.poked = [-Infinity, -Infinity];
          for (const x of SEATS) this.send(x, { t: "tease", k: BUMP });
          return;
        }
        if (u.k === POKE) this.poked[seat] = now;
        return this.send(other(seat), u);
      case "bye":
        this.hangUp(seat, 1000, "bye");
        if (this.isPlaying) { this.match!.giveUp(seat, now - s.g!.at); this.reckon(now); }
        s.was[seat] = me.tok;
        s.seats[seat] = null;
        s.gone[seat] = null;
        if (friend) friend.rdy = false;
        if (!this.isHere(other(seat))) s.left = now;
        if (s.e.offer?.by === seat) choose(s.e, -1, new Dice(luck())); // he will not choose any more
        this.store();
        return this.tellRoom();
      default: return this.act(seat, me, u, now);
    }
  }
  /** Each action counts exactly once. A phone that leaves out a number has lost its way: it starts anew with the full state. */
  private act(seat: Seat, me: Guest, u: Action, now: number): void {
    if (u.n <= me.n) return this.send(seat, { t: "ack", n: me.n }); // a repetition
    if (u.n > me.n + 1) return this.drop(seat, CLOSE.bad, "number left out", now);
    const g = this.match, was = this.isPlaying, no = g ? g.act(seat, u, now - g.s.at, this.isHere(other(seat))) : "old";
    me.n = u.n;
    this.isChanged = true;
    if (__TEST__ && no) this.note("no", { seat, what: u.t, n: u.n, no });
    this.send(seat, no ? { t: "ack", n: u.n, no } : { t: "ack", n: u.n });
    if (was && !this.isPlaying) this.over(now);
  }

  // ------------------------------------------------------------ course of time

  private startIfReady(now: number): void {
    const s = this.s!;
    if (!SEATS.every((x) => this.isHere(x) && s.seats[x]!.rdy)) return;
    for (const x of SEATS) s.seats[x]!.rdy = false;
    if (s.e.offer) this.crown(-1); // both want to go on before he has chosen
    const r = this.rules, bell = now + r.match.curtain + r.match.countdown;
    s.m = Math.max(Math.floor(Date.now() / 1000) - DAY_ONE, s.m + 1);
    s.g = deal(s.m, bell, luck(), r, [s.seats[0]!.aid, s.seats[1]!.aid], s.e.first);
    if (__TEST__ && this.row?.tune?.only) { const k = this.row.tune.only; s.g.deck.fill(k); s.g.hand = [[k, k], [k, k]]; }
    this.seen = [now, now];
    this.armed = null; // the alarm of the lobby moves to the end of the match
    if (__TEST__) this.note("start", { m: s.m });
  }
  private over(now: number): void {
    this.reckon(now);
    this.tellRoom();
  }
  /** The headline of a finished match, and what the match does to the evening. */
  private reckon(now: number): void {
    const s = this.s!, g = s.g!, res = g.res!, [a, b] = s.seats;
    this.armed = null;
    const line = head(s.e, g.story, res.w, res.why, res.tide, res.serves, g.dur, this.rules);
    if (line) res.head = line;
    if (res.w !== -1 && a && b) [a.aid, b.aid] = won(s.e, res.w, res.why, [a.aid, b.aid], g.story, now + this.T.hat, new Dice(luck()), this.rules);
    else undecided(s.e);
    this.store();
    if (__TEST__) this.note("end", { ...res });
  }
  /** The next layer lands on the head of the loser. */
  private crown(i: number): void {
    choose(this.s!.e, i, new Dice(luck()));
    this.store();
  }
  /** The phone in this seat is not there any more. Its place is kept. `since` = its last sign of life. */
  private away(seat: Seat, since: number): void {
    const s = this.s!;
    s.gone[seat] = since;
    if (!this.isHere(other(seat))) s.left = Math.max(s.left, since);
    if (__TEST__) this.note("away", { seat });
    this.tellRoom();
  }
  private back(seat: Seat, seen: number, now: number): void {
    const s = this.s!, since = s.gone[seat];
    s.gone[seat] = null;
    s.off[seat] = 0;
    if (this.isHere(other(seat))) s.knock = 0; // both have found their way in
    if (this.isPlaying) this.match!.welcomeBack(seat, seen, now - s.g!.at);
    else if (since != null) this.startIfReady(now); // both had said "ready" before the line broke
    this.tellRoom();
  }

  /** What becomes due, and when. */
  private dues(): Due[] {
    const s = this.s, T = this.T, d: Due[] = [];
    if (!s) return d;
    const isPlaying = this.isPlaying;
    for (const x of SEATS) if (this.isHere(x)) d.push({ at: this.seen[x] + (isPlaying ? T.silent : T.quiet), hard: false, run: () => this.away(x, this.seen[x]) });
    if (isPlaying) {
      const g = this.match!;
      for (const due of g.dues([this.isHere(0), this.isHere(1)], [this.seen[0] - g.s.at, this.seen[1] - g.s.at])) d.push({ at: g.s.at + due.at, hard: due.hard, run: () => { due.run(); this.isChanged = true; if (g.s.res) this.over(due.at + g.s.at); } });
      for (const x of SEATS) if (s.gone[x] !== null) d.push({ at: s.gone[x] + T.grace, hard: true, run: () => { g.end(-1, "away", this.isHere(other(x)) ? x : undefined); this.over(s.gone[x]! + T.grace); } });
      return d;
    }
    if (s.e.offer) d.push({ at: s.e.offer.until + T.slow, hard: false, run: () => { this.crown(-1); this.tellRoom(); } }); // the heartbeat of the phones is exact enough
    if (!this.isHere(0) && !this.isHere(1)) d.push({ at: s.left + T.idle, hard: true, run: () => this.close() });
    // Only whoever is away loses his "ready". The one who is still there keeps it, and his friend finds it when he comes back.
    for (const x of SEATS) if (s.gone[x] !== null && s.seats[x]?.rdy) d.push({ at: s.gone[x] + T.blink, hard: false, run: () => { s.seats[x]!.rdy = false; this.tellRoom(); } });
    return d;
  }
  /** Works off everything that is due, the oldest first. */
  private advance(now: number): void {
    for (const x of SEATS) if (this.isHere(x) && !this.sock[x]) this.away(x, now);
    for (let i = 0; i < 100; i++) {
      const due = this.dues().filter((d) => d.at <= now).sort((a, b) => a.at - b.at)[0];
      if (!due) return;
      due.run();
    }
  }
  /** One alarm for all deadlines. It is set anew when a match starts or ends (armed = null) and when something is due earlier.
   *  Otherwise it stays: an alarm that rings too early costs less than moving it with every message.
   *  But when nobody is connected, only the alarm remembers when the room ends, so then it must be exact. */
  private arm(): void {
    if (!this.s) return;
    const now = this.clock(), born = this.row!.born, isAlone = !this.sock[0] && !this.sock[1];
    const next = born + Math.min(now + this.T.idle, ...this.dues().filter((d) => d.hard).map((d) => d.at));
    if (this.armed === null || next < this.armed || (isAlone && next !== this.armed)) {
      this.armed = next;
      if (__TEST__) this.stat.alarms++;
      void this.ctx.storage.setAlarm(next);
    }
    // A match with nobody connected exists only in memory: stay awake until somebody is back or the time is up.
    const hold = isAlone && this.isPlaying;
    if (hold && this.awake === null) this.awake = setTimeout(() => {}, this.T.grace + 1_000);
    if (!hold && this.awake !== null) { clearTimeout(this.awake); this.awake = null; }
  }
  override alarm(): void {
    this.armed = null;
    if (__TEST__) this.stat.rings++;
    this.turn((now) => this.advance(now));
  }
  /** The end of the room: storage empty, code free again. */
  private close(): void {
    for (const x of SEATS) this.hangUp(x, CLOSE.expired, "expired");
    this.s = this.row = this.table = null;
    this.armed = null;
    this.isChanged = false;
    void this.ctx.storage.deleteAll(); // takes the alarm with it
  }

  // ------------------------------------------------------------ out

  /** After every change a copy for every open connection. It survives a nap and disappears with the connection. */
  private save(): void {
    this.isChanged = false;
    if (!this.s) return;
    this.rev++;
    if (__TEST__) this.stat.saves++;
    for (const seat of SEATS) this.sock[seat]?.serializeAttachment({ v: SHAPE, seat, rev: this.rev, s: this.s } satisfies Copy);
  }
  private raw(seat: Seat, type: string, text: string): void {
    const ws = this.sock[seat];
    if (!ws || ws.readyState !== WebSocket.OPEN) return;
    if (__TEST__) this.count("out", type, text.length);
    ws.send(text);
  }
  private send(seat: Seat, m: Down): void { this.raw(seat, m.t, JSON.stringify(m)); }
  private both(m: Down): void {
    const text = JSON.stringify(m);
    this.isChanged = true;
    if (__TEST__ && (m.t === "prank" || m.t === "out" || m.t === "tide")) this.note(m.t, JSON.parse(text));
    for (const seat of SEATS) this.raw(seat, m.t, text);
  }
  private tellRoom(): void {
    const s = this.s;
    if (!s) return;
    this.isChanged = true;
    const now = this.clock(), ph: Phase = !s.g ? "lobby" : s.g.res ? "result" : "play", g = this.match?.view();
    const show = (x: Seat): Player | null => {
      const p = s.seats[x], gone = s.gone[x];
      return p && { ch: p.ch, on: gone === null, rdy: p.rdy, aid: p.aid, pond: s.e.pond[x], ...(gone !== null && s.off[x] ? { off: 1 } : {}), ...(gone !== null && ph === "play" ? { end: gone + this.T.grace } : {}) };
    };
    for (const you of SEATS) {
      const p = s.seats[you];
      if (p) this.send(you, { t: "room", code: s.code, you, ph, m: s.m, now, until: ph === "play" ? 0 : now + this.T.idle, n: p.n, seats: [show(0), show(1)], wins: s.e.wins, ...(s.e.pile ? { pile: s.e.pile } : {}), ...(s.e.offer ? { offer: s.e.offer } : {}), ...(s.knock ? { knock: s.knock } : {}), ...(g ? { g } : {}) });
    }
  }

  // ------------------------------------------------------------ test build only

  private count(way: "in" | "out", type: string, bytes: number): void {
    const n = this.stat[way], b = way === "in" ? this.stat.inBytes : this.stat.outBytes;
    n[type] = (n[type] ?? 0) + 1;
    b[type] = (b[type] ?? 0) + bytes;
  }
  private note(ev: string, more: object): void { this.stat.log.push({ ev, at: Date.now(), ...more }); }
  async peek(): Promise<object | null> {
    if (!__TEST__) return null;
    return { stored: Object.fromEntries(this.ctx.storage.kv.list()), alarm: await this.ctx.storage.getAlarm(), state: this.s, stat: this.stat };
  }
  crash(): void { if (__TEST__) this.ctx.abort("test: the machine is gone"); }
}

/** A copy of `a` with the values of `b` put in, branch by branch. */
function merge<T>(a: T, b: any): T {
  if (typeof a !== "object" || a === null || Array.isArray(a) || typeof b !== "object") return b;
  const out: any = { ...a };
  for (const k in b) out[k] = merge(out[k], b[k]);
  return out;
}
