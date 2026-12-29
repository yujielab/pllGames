// What two friends carry from one match to the next: the score, the lucky ducks for the weaker one, the pile of toppings on the loser's head,
// and what the last ribbons said. Plain numbers and letters without a name, so the room may store them.
// Game/Sources/CuvenCore/Net/Evening.swift does the same for practice.
import { DUCKS, other, type Head, type Offer, type Pile, type Why } from "./protocol.ts";
import { RULES, type Dice, type Pair, type Rules, type Seat } from "./rules.ts";
import { ducksFor, lines, type Story } from "./story.ts";

export interface Evening {
  wins: Pair; // since these two have been playing with each other
  row: Pair; // defeats in a row
  sunk: Pair; // and those of them with two ducks or more
  pond: Pair; // how many ducks each of them may take
  first: Seat; // who begins the next match with a float that is half full
  heads: Head["k"][]; // what the last ribbons said
  pile?: Pile;
  offer?: Offer;
  lid?: Seat; // who wore the last lid
}
/** The guest begins the first match. */
export const evening = (guest: Seat = 1): Evening => ({ wins: [0, 0], row: [0, 0], sunk: [0, 0], pond: [0, 0], first: guest, heads: [] });
const LID = "^", GULL = 2;

/** The headline of a match: the best line that is true and was not on one of the last ribbons. Nothing for a match that does not count or that somebody
 *  has given up. Ask before `won`: the score and the defeats are those before this match. */
export function head(e: Evening, y: Story, w: Seat | -1, why: Why, tide: number, serves: Pair, length: number, r: Rules = RULES): Head | undefined {
  if (why === "away" || why === "left") return undefined;
  const all = lines(y, w, why, tide, serves, length, e.wins, e.row, r), h = all.find((x) => !e.heads.includes(x.k)) ?? all.at(-1)!;
  e.heads = [...e.heads, h.k].slice(-r.story.memory);
  return h;
}
/** Somebody has won. `ducks` = how many both wear; returns how many they wear from now on. `until` = when the time to choose is over.
 *  Giving up costs the point and nothing else: nobody is there to be teased or helped. */
export function won(e: Evening, w: Seat, why: Why, ducks: Pair, y: Story, until: number, dice: Dice, r: Rules = RULES): Pair {
  const l = other(w), wore = ducks[l];
  e.wins[w]++;
  e.first = l;
  if (why === "left") return ducks;
  e.row[w] = e.sunk[w] = 0;
  e.row[l]++;
  e.sunk[l] = wore >= DUCKS - 1 ? e.sunk[l] + 1 : 0;
  // Whoever has lost with ducks may take one more, but the last one only if he has gone under with one less again and again.
  const more = wore === 0 || (wore === DUCKS - 1 && e.sunk[l] < r.ducks.third) ? wore : Math.min(DUCKS, wore + 1);
  e.pond[l] = Math.max(e.pond[l], ducksFor(y, l, r), more);
  e.pond[w] = Math.max(0, e.pond[w] - 1);
  grow(e, w, until, dice, r);
  return [Math.min(ducks[0], e.pond[0]), Math.min(ducks[1], e.pond[1])];
}
/** Nobody has won, so nothing changes but who begins. */
export function undecided(e: Evening): void { e.first = other(e.first); }
/** The pile gets one more layer and goes to the loser. The winner chooses which, until the lid closes it: then the loser is a burger for one whole match,
 *  and after that the gull carries it off and a new one begins. The lid never falls twice in a row on the same head: then it lands on the gull. */
function grow(e: Evening, w: Seat, until: number, dice: Dice, r: Rules): void {
  if (e.pile?.of.endsWith(LID)) delete e.pile;
  const of = e.pile?.of ?? "", l = other(w);
  if (of.length === 2) {
    if (e.lid === l) { e.pile = { seat: GULL, of: LID }; delete e.lid; } else { e.pile = { seat: l, of: of + LID }; e.lid = l; }
    return;
  }
  const left = [...r.orders.toppings].filter((x) => !of.includes(x));
  e.offer = { by: w, of: [0, 0, 0].map(() => left.splice(dice.pick(left.length), 1)[0]).join(""), until };
}
/** Bonk. `i` = which of the three, -1 = the gull chooses. */
export function choose(e: Evening, i: number, dice: Dice): void {
  const o = e.offer;
  if (!o) return;
  e.pile = { seat: other(o.by), of: (e.pile?.of ?? "") + o.of[i < 0 ? dice.pick(o.of.length) : i]! };
  delete e.offer;
}
/** Somebody else sits here now, so a new evening begins, and he begins it. Only what the other one may take from the pond is left to him. */
export function newcomer(e: Evening, seat: Seat): void {
  const pond: Pair = seat === 0 ? [0, e.pond[1]] : [e.pond[0], 0];
  delete e.pile;
  delete e.offer;
  delete e.lid;
  Object.assign(e, evening(seat), { pond });
}
