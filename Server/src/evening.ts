// What two friends carry from one match to the next: the score, the lucky ducks for the weaker one, and the pile of toppings on the loser's head.
// Plain numbers and letters without a name, so the room may store them. Game/Sources/CuvenCore/Net/Evening.swift does the same for practice.
import { DUCKS, other, type Offer, type Pile, type Why } from "./protocol.ts";
import { RULES, type Dice, type Pair, type Rules, type Seat } from "./rules.ts";
import { ducksFor, type Story } from "./story.ts";

/** wins = since these two have been playing with each other, row = defeats in a row, pond = how many ducks each of them may take. */
export interface Evening { wins: Pair; row: Pair; pond: Pair; pile?: Pile; offer?: Offer }
export const evening = (): Evening => ({ wins: [0, 0], row: [0, 0], pond: [0, 0] });
const LID = "^";

/** Somebody has won. `ducks` = how many both wear; returns how many they wear from now on. `until` = when the time to choose is over.
 *  Giving up costs the point and nothing else: nobody is there to be teased or helped. */
export function won(e: Evening, w: Seat, why: Why, ducks: Pair, y: Story, length: number, until: number, dice: Dice, r: Rules = RULES): Pair {
  const l = other(w);
  e.wins[w]++;
  if (why === "left") return ducks;
  e.row[w] = 0;
  e.row[l]++;
  e.pond[l] = Math.max(e.pond[l], ducksFor(y, l, why, e.row[l], length, r), ducks[l] > 0 ? Math.min(DUCKS, ducks[l] + 1) : 0);
  e.pond[w] = Math.max(0, e.pond[w] - 1);
  grow(e, w, until, dice, r);
  return [Math.min(ducks[0], e.pond[0]), Math.min(ducks[1], e.pond[1])];
}
/** The pile gets one more layer and goes to the loser. The winner chooses which, until the lid closes it: then the loser is a burger for one whole match,
 *  and after that the gull carries it off and a new one begins. */
function grow(e: Evening, w: Seat, until: number, dice: Dice, r: Rules): void {
  if (e.pile?.of.endsWith(LID)) delete e.pile;
  const of = e.pile?.of ?? "";
  if (of.length === 2) { e.pile = { seat: other(w), of: of + LID }; return; }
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
/** Somebody else sits here now, so a new evening begins. Only what the other one may take from the pond is left to him. */
export function newcomer(e: Evening, seat: Seat): void {
  const pond: Pair = seat === 0 ? [0, e.pond[1]] : [e.pond[0], 0];
  delete e.pile;
  delete e.offer;
  Object.assign(e, evening(), { pond });
}
