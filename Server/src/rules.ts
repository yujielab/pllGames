// The rules that decide a match: the same code as Game/Sources/CuvenCore/Match.swift and Dice.swift, whole numbers only.
// rules/vectors.json holds examples that both languages must reproduce. All numbers come from rules/rules.json.
// Times are ms since the opening bell, the tide goes in thousandths of the way to a shop.
import standard from "../../rules/rules.json" with { type: "json" };

export type Rules = typeof standard;
export type Seat = 0 | 1;
export type Pair = [number, number];
/** Every version of the rules that this server can still play. The app names its version when it knocks. */
export const BOOKS: Record<number, Rules> = { [standard.version]: standard };
export const RULES: Rules = standard;

export const FULL = 1000;
/** Place of the golden order; the places before it belong to the guests' orders. */
export const GOLDEN = 100;
export const FISH = 4;
const BEEF = "B";

/** Repeatable random numbers (mulberry32). */
export class Dice {
  private state: number;
  constructor(seed: number) { this.state = seed >>> 0; }
  roll(): number {
    const s = (this.state = (this.state + 0x6d2b79f5) >>> 0);
    let t = Math.imul(s ^ (s >>> 15), 1 | s);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return (t ^ (t >>> 14)) >>> 0;
  }
  /** 0 ..< n */
  pick(n: number): number { return Math.floor((this.roll() * n) / 2 ** 32); }
}

// ---------------------------------------------------------------- dealing

/** The guests' orders, the same for both shops. */
export function orders(dice: Dice, r: Rules = RULES): string[] {
  const s = r.orders.sizes, again = r.orders.repeatFrom;
  return Array.from({ length: r.orders.count }, (_, i) => {
    const n = i < s.length ? s[i]! : s[again + ((i - s.length) % (s.length - again))]!;
    const two = n >= r.orders.twoPattiesFrom, row = i < r.orders.beefLast && !two ? n - 1 : i < r.orders.beefSecond ? 1 : null;
    return order(n, two ? 2 : 1, row, dice, r);
  });
}
export const goldenOrder = (dice: Dice, r: Rules = RULES): string => order(r.golden.size, r.golden.patties, null, dice, r);
/** One patty, or two with one layer between them and one above, at most one sauce, toppings without repetition.
 *  `beefAt` = the row of the patty, null = anywhere but on top of everything. */
export function order(size: number, patties: number, beefAt: number | null, dice: Dice, r: Rules = RULES): string {
  const rest: string[] = [], pool = [...r.orders.toppings];
  if (dice.pick(100) < r.orders.saucePercent) rest.push(r.orders.sauces[dice.pick(r.orders.sauces.length)]!);
  while (rest.length < size - patties) rest.push(pool.splice(dice.pick(pool.length), 1)[0]!);
  shuffle(rest, dice);
  const any = dice.pick(rest.length - patties + 1), first = beefAt ?? any;
  rest.splice(first, 0, BEEF);
  if (patties === 2) rest.splice(first + 2, 0, BEEF);
  return rest.join("");
}
/** What lies on the board of somebody who begins this order at `begun`. In the high tide everything must go fast: only the first layers are left, with one patty. */
export function ticket(o: string, begun: number, r: Rules = RULES): string {
  const n = r.orders.rushSize;
  if (begun < r.match.highTide || o.length <= n) return o;
  const layers = [...o].filter((x) => x !== BEEF).slice(0, n - 1);
  layers.splice(Math.min(Math.max(0, o.indexOf(BEEF)), n - 2), 0, BEEF);
  return layers.join("");
}
/** The kinds of pranks (1...4) in the order in which they are dealt: every kind once before any kind comes again. */
export function deck(dice: Dice, count = 24): number[] {
  const out: number[] = [];
  while (out.length < count) out.push(...shuffle([1, 2, 3, 4], dice));
  return out.slice(0, count);
}
/** The i-th prank that this seat gets, from 0. After each round of four both have had the same ones, but never at the same time. */
export function dealt(deck: number[], i: number, seat: Seat): number {
  const j = i % deck.length;
  return deck[j - (j % 4) + ((j + 2 * seat) % 4)]!;
}
function shuffle<T>(a: T[], dice: Dice): T[] {
  for (let i = a.length - 1; i > 0; i--) { const j = dice.pick(i + 1); [a[i], a[j]] = [a[j]!, a[i]!]; }
  return a;
}

// ---------------------------------------------------------------- a burger is served

/** 0 superb ... 3 oops */
export function grade(quality: number, r: Rules = RULES): number {
  const i = r.push.grades.findIndex((g) => quality >= g[0]!);
  return i < 0 ? 3 : i;
}
/** How much of a prank float a burger fills, in percent. `ducks` = how many the cook swims with: they help him here too. */
export function fill(quality: number, ducks = 0, r: Rules = RULES): number {
  const f = r.push.grades[grade(quality, r)]![2]!;
  return f && f + r.ducks.floats[ducks]!;
}
/** How far one burger pushes the water. `size` = layers of its ticket, `lead` = own lead before it (negative when behind): the one who is ahead pushes less.
 *  `ducks` = those of whoever serves, and those of the other one, who holds against it. */
export function push(size: number, quality: number, lead: number, highTide: boolean, golden: boolean, ducks: Pair = [0, 0], r: Rules = RULES): number {
  const g = r.push.grades[grade(quality, r)]![1]!, m = Math.max(highTide ? r.push.highTide : 100, golden ? r.push.golden : 100);
  const l = Math.max(-FULL, Math.min(FULL, lead)), d = Math.floor((r.ducks.push[ducks[0]]! * r.ducks.against[ducks[1]]! + 50) / 100);
  return Math.min(golden ? r.push.goldenMost : r.push.most, Math.floor((r.push.perLayer * size * g * (m * (100 * FULL - r.push.leaderLoses * l)) * d + 50e9) / 100e9));
}
/** The tide after a burger that was served at `at`. In the first part of the match it stops at the doorstep: nobody goes under that early.
 *  Later it may go beyond FULL, so that two burgers at the same moment both count, whichever is heard of first. */
export function tide(before: number, seat: Seat, by: number, at: number, r: Rules = RULES): number {
  const t = before + (seat === 0 ? by : -by);
  return at < r.match.knockoutFrom ? Math.max(-r.match.door, Math.min(r.match.door, t)) : t;
}

// ---------------------------------------------------------------- pranks

/** How full the floats of both seats are at the opening bell. Whoever begins can throw after his first good burger, the other one has to wait,
 *  so that the first two pranks of a match do not meet in the air. */
export function floats(first: Seat, r: Rules = RULES): [Pair, Pair] {
  const begins: Pair = [r.pranks.start[0]!, 0], waits: Pair = [r.pranks.start[1]!, r.pranks.start[1]!];
  return first === 0 ? [begins, waits] : [waits, begins];
}
/** The two floats of a player, 0...100 percent each, after a burger. It fills the one that is filling already, else the first that is not full;
 *  the rest flows into the other one. */
export function earn(floats: Pair, percent: number): Pair {
  const f: Pair = [...floats];
  let rest = percent;
  for (const i of floats[1] % 100 > floats[0] % 100 ? ([1, 0] as const) : ([0, 1] as const)) { const part = Math.min(rest, 100 - f[i]); f[i] += part; rest -= part; }
  return f;
}
/** How long a prank is in the air. A fish that is thrown back flies faster every time. */
export const flight = (leg: number, r: Rules = RULES): number => (leg === 0 ? r.pranks.flight : Math.max(r.pranks.fish.least, r.pranks.fish.back - r.pranks.fish.sooner * (leg - 1)));
/** Two pranks meet in the air: `hit` = when the one that is on its way to me arrives. It has set off already, and it is not too close yet. A fish that was thrown back is too quick for that. */
export const meets = (now: number, hit: number, leg: number, r: Rules = RULES): boolean => leg === 0 && hit - flight(0, r) <= now && hit - now >= r.pranks.crash;
/** When a prank that is thrown at `now` arrives; null = there is no time left for it. `last` = the last impact planned for the same victim.
 *  For a fish that is thrown back only the other pranks count, not its own flights before: he shall have breathed once before it hits him. */
export function impact(now: number, last: number | null, leg = 0, r: Rules = RULES): number | null {
  const soonest = now + flight(leg, r), hit = last === null ? soonest : Math.max(soonest, last + (leg === 0 ? r.pranks.gap : r.pranks.apart));
  return hit > r.match.length - r.pranks.last ? null : hit;
}
