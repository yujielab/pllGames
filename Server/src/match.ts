// One match: what the two shops do to the water and to each other. Plain data and plain code without anything of Cloudflare,
// so the tests can play a match in a millisecond. All times are ms since the opening bell.
import type { Action, Down, Flight, Game, No, Result, Why } from "./protocol.ts";
import { other } from "./protocol.ts";
import { burger, head, over, story, type Story } from "./story.ts";
import { Dice, FISH, FULL, GOLDEN, deck, earn, fill, flight, goldenOrder, impact, meets, orders, push, ticket, tide, type Pair, type Rules, type Seat } from "./rules.ts";

const BACK = 400; // a golden burger is dated back at most so far before it arrives
const WARN = 1_000; // a prank with less time left starts its flight again when its victim comes back
const BURST = 150; // what has piled up in a tunnel arrives together, within this time
/** Places of orders are smaller than the number of the golden one. Nobody gets that far; after the end of the list it begins anew. */
const LAST = GOLDEN - 1;

interface Air extends Flight { due: number } // when "no answer" becomes "it got him"
interface Claim { seat: Seat; at: number; q: number }
/** Everything about one match. Plain data, so that a copy can be attached to a connection. */
export interface MatchState extends Omit<Game, "air" | "res"> {
  m: number;
  ducks: Pair; // how many each of them swims with, from the first bell to the last
  deck: number[];
  dealt: Pair; // how many pranks each seat has taken from the deck
  air: Air[];
  ids: number; // the newest prank
  last: [number | null, number | null]; // the latest impact that is planned for each seat
  rang: [number | null, number | null]; // when each seat has served last
  tried: [boolean, boolean]; // has served the golden order
  claims: Claim[]; // golden burgers between which the room has not decided yet
  goldDue: number | null;
  full: number | null; // since when the water has been at a shop: over, unless something from before still arrives
  done: [boolean, boolean];
  story: Story;
  res: Result | null;
}
/** Something that happens at a certain time. hard = worth an alarm; soft = the next message is early enough. */
export interface Due { at: number; hard: boolean; run: () => void }

/** A new match: one seed deals orders, golden order and pranks, the same for both. */
export function deal(m: number, bell: number, seed: number, r: Rules, ducks: Pair = [0, 0]): MatchState {
  const dice = new Dice(seed), list = orders(dice, r), gold = goldenOrder(dice, r), at = r.golden.from + dice.pick(r.golden.to - r.golden.from + 1), kinds = deck(dice);
  return {
    m, ducks, at: bell, dur: r.match.length, high: r.match.highTide, orders: list, gold: { at, o: gold, w: -1 }, deck: kinds, dealt: [2, 2],
    tide: 0, serves: [0, 0], best: [0, 0], landed: [0, 0], next: [0, 0], hand: [[kinds[0]!, kinds[1]!], [kinds[0]!, kinds[1]!]], fill: [[r.pranks.start, 0], [r.pranks.start, 0]],
    air: [], ids: 0, last: [null, null], rang: [null, null], tried: [false, false], claims: [], goldDue: null, full: null, done: [false, false], story: story(), res: null,
  };
}

export class Match {
  readonly s: MatchState;
  private r: Rules;
  private say: (m: Down) => void; // to both phones
  constructor(s: MatchState, r: Rules, say: (m: Down) => void) { this.s = s; this.r = r; this.say = say; }

  /** An action that has not been seen before. Returns why it does not count, or nothing. */
  act(seat: Seat, u: Action, now: number, friendIsHere: boolean): No | undefined {
    if (u.m !== this.s.m) return "old";
    if (this.s.res) return "late";
    switch (u.t) {
      case "serve": return this.serve(seat, u.o, u.q, u.at, now);
      case "prank": return this.throwPrank(seat, u.i, now, friendIsHere);
      case "parry": return this.parry(seat, u.p, u.r, now);
      case "done": return this.finished(seat, now);
    }
  }

  // ------------------------------------------------------------ burgers

  /** The room trusts the phones with the quality of a burger: whoever plays here knows his friend. It only knows how long cooking takes. */
  private serve(seat: Seat, o: number, quality: number, rung: number, now: number): No | undefined {
    const s = this.s, r = this.r, golden = o === GOLDEN, at = Math.min(rung, now); // never from the future
    if (at < 0) return "fast";
    if (rung > s.dur) return "late";
    if (golden ? s.tried[seat] || at < s.gold.at : o !== s.next[seat]) return "order";
    // Quicker than anybody can cook: it counts as served, but there is nothing between the two halves of the bun.
    const q = at < r.match.firstServe || at < (s.rang[seat] ?? -r.match.serveGap) + r.match.serveGap ? 0 : quality, begun = s.rang[seat] ?? 0;
    s.rang[seat] = at;
    if (!golden) {
      s.next[seat] = Math.min(LAST, o + 1);
      this.count(seat, o, ticket(s.orders[o % s.orders.length]!, begun, r).length, q, at, false, now);
      return;
    }
    s.tried[seat] = true;
    if (q < r.golden.minimum || s.gold.w !== -1) { this.count(seat, o, s.gold.o.length, q, at, false, now); return; }
    // Not whoever is heard first gets it, but whoever rang first: wait a moment for the one with the longer way.
    s.claims.push({ seat, at: Math.max(at, now - BACK), q });
    s.goldDue ??= now + r.golden.hold;
    if (s.claims.length === 2) this.decideGold(now);
    return;
  }
  private decideGold(now: number): void {
    const s = this.s, [first, second] = s.claims.sort((a, b) => a.at - b.at || b.q - a.q || (s.m % 2 ? a.seat - b.seat : b.seat - a.seat));
    s.claims = [];
    s.goldDue = null;
    s.gold.w = first!.seat;
    for (const c of [first!, second]) if (c) this.count(c.seat, GOLDEN, s.gold.o.length, c.q, c.at, c === first, now);
  }
  private count(seat: Seat, o: number, size: number, q: number, at: number, won: boolean, now: number): void {
    const s = this.s, r = this.r;
    const by = push(size, q, seat === 0 ? s.tide : -s.tide, at >= s.high, won, [s.ducks[seat], s.ducks[other(seat)]], r), before = s.tide;
    s.serves[seat]++;
    s.best[seat] = Math.max(s.best[seat], q);
    s.fill[seat] = earn(s.fill[seat], fill(q, s.ducks[seat], r));
    s.tide = tide(s.tide, seat, by, at, r);
    burger(s.story, seat, q, at, before, s.tide, won ? by : 0, r);
    if (Math.abs(s.tide) < FULL) s.full = null;
    else s.full ??= now;
    this.say({ t: "tide", seat, o, q, push: by, gold: won ? 1 : 0, tide: cut(s.tide), serves: s.serves, best: s.best, next: s.next, hand: s.hand, fill: s.fill });
  }

  // ------------------------------------------------------------ pranks

  private throwPrank(seat: Seat, i: 0 | 1, now: number, friendIsHere: boolean): No | undefined {
    const s = this.s, k = s.hand[seat][i];
    if (now < 0 || s.fill[seat][i] < 100) return "none";
    if (!friendIsHere) return "away";
    // Whoever throws while something is flying at him hits it in mid-air: both fall into the sea. The one who has saved himself gets the usual break,
    // because the impact that was planned for him still counts.
    const met = s.air.find((a) => a.from !== seat && meets(now, a.hit, a.leg, this.r)), a = met ? this.put(seat, k, 0, now + flight(0, this.r)) : this.launch(seat, k, 0, now);
    if (!a) return "late";
    s.hand[seat][i] = s.deck[s.dealt[seat]++ % s.deck.length]!;
    s.fill[seat][i] = 0;
    this.tell(a);
    if (met) { over(s.story, k, seat, 2); for (const x of [met, a]) this.land(x, 2); }
    return;
  }
  private launch(from: Seat, k: number, leg: number, now: number): Air | null {
    const s = this.s, victim = other(from), hit = impact(now, s.last[victim], leg, this.r);
    if (hit === null) return null;
    s.last[victim] = Math.max(s.last[victim] ?? hit, hit);
    return this.put(from, k, leg, hit);
  }
  private put(from: Seat, k: number, leg: number, hit: number): Air {
    const a: Air = { p: ++this.s.ids, k, from, hit, leg, due: hit + this.r.pranks.answer };
    this.s.air.push(a);
    this.s.story.legs = Math.max(this.s.story.legs, leg);
    return a;
  }
  private tell(a: Air): void { this.say({ t: "prank", ...show(a), hand: this.s.hand, fill: this.s.fill }); }
  private parry(seat: Seat, p: number, r: 0 | 1, now: number): No | undefined {
    const a = this.s.air.find((x) => x.p === p && x.from !== seat);
    if (!a) return "none";
    this.land(a, r);
    if (a.k === FISH && r === 1 && a.leg + 1 < this.r.pranks.fish.legs) { const b = this.launch(seat, FISH, a.leg + 1, now); if (b) this.tell(b); }
    return;
  }
  private land(a: Air, r: 0 | 1 | 2): void {
    const s = this.s;
    s.air.splice(s.air.indexOf(a), 1);
    if (r === 0) s.landed[a.from]++;
    if (r !== 2) over(s.story, a.k, other(a.from), r);
    this.say({ t: "out", p: a.p, r, landed: s.landed });
  }
  /** The player in this seat was away and is here again. Pranks he has never heard of (newer than `seen`) start their flight again,
   *  so that nobody is hit by something unseen, and they keep their distance; what no longer fits before the final bell gives up.
   *  He gets the full time to answer. */
  welcomeBack(seat: Seat, seen: number, now: number): void {
    const s = this.s, { gap, last, answer } = this.r.pranks;
    if (s.res) return;
    if (s.full !== null) s.full = now; // the burgers from his tunnel are on their way
    let before = -Infinity;
    for (const a of s.air.filter((x) => x.from !== seat)) {
      if (a.p > seen) {
        const hit = Math.max(a.hit < now + WARN ? now + flight(0, this.r) : a.hit, before + gap);
        if (hit > a.hit && hit > s.dur - last) { this.land(a, 1); continue; }
        a.hit = hit;
        s.last[seat] = Math.max(s.last[seat] ?? hit, hit);
      }
      before = a.hit;
      a.due = Math.max(a.hit, now) + answer;
    }
  }

  // ------------------------------------------------------------ the end

  /** Messages of one phone keep their order, so when both have said "done" nothing can be missing any more. */
  private finished(seat: Seat, now: number): No | undefined {
    if (now < this.s.dur - 500) return "fast"; // clocks are never that wrong
    this.s.done[seat] = true;
    if (this.s.done[0] && this.s.done[1]) this.settle(now);
    return;
  }
  private settle(now: number): void {
    const s = this.s;
    if (s.goldDue !== null) this.decideGold(now);
    this.end(s.tide > 0 ? 0 : s.tide < 0 ? 1 : -1, Math.abs(s.tide) >= FULL ? "tide" : "time");
  }
  end(w: Seat | -1, why: Why, gone?: Seat): void {
    const s = this.s;
    if (s.res) return;
    const line = head(s.story, w, why, cut(s.tide), s.serves, s.dur);
    s.res = { w, why, tide: cut(s.tide), serves: [...s.serves], best: [...s.best], landed: [...s.landed], ...(gone === undefined ? {} : { gone }), ...(line ? { head: line } : {}) };
    s.air = [];
  }
  /** What becomes due. `isHere`: nobody is hit by a prank while his phone is away. `heard`: when each phone has said something last. */
  dues(isHere: [boolean, boolean], heard: Pair): Due[] {
    const s = this.s, d: Due[] = [];
    if (s.res) return d;
    if (s.goldDue !== null) { const at = s.goldDue; d.push({ at, hard: true, run: () => this.decideGold(at) }); }
    if (s.full !== null) {
      // Messages of one phone keep their order: the first word of the loser after this moment says that nothing from before is missing.
      // In a tunnel he gets as much time as at the final bell, because burgers from before may still save his shop.
      const [winner, loser] = s.tide > 0 ? ([0, 1] as const) : ([1, 0] as const), { hold } = this.r.golden, last = s.full + this.r.match.settle;
      const at = heard[loser] > s.full ? Math.min(last, Math.max(s.full + hold, heard[loser] + BURST)) : last;
      d.push({ at, hard: true, run: () => {
        if (s.goldDue !== null) this.decideGold(at); // may still turn the tide
        if (s.full !== null) this.end(winner, "tide");
      } });
    }
    for (const a of s.air) if (isHere[other(a.from)]) d.push({ at: a.due, hard: false, run: () => this.land(a, 0) });
    const end = s.dur + this.r.match.settle; // for a phone that does not say "done" any more
    d.push({ at: end, hard: true, run: () => this.settle(end) });
    return d;
  }
  /** What the phones may know of it. */
  view(): Game {
    const { at, dur, high, orders, gold, tide, serves, best, landed, next, hand, fill, air, res } = this.s;
    return { at, dur, high, orders, gold, tide: cut(tide), serves, best, landed, next, hand, fill, air: air.map(show), ...(res ? { res } : {}) };
  }
}

const cut = (tide: number) => Math.max(-FULL, Math.min(FULL, tide));
const show = ({ p, k, from, hit, leg }: Air): Flight => ({ p, k, from, hit, leg });
