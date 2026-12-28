// What two friends carry from one match to the next: the score of the evening, a duck for whoever keeps losing, a silly hat for the loser.
// Plain code without anything of Cloudflare. It is a handful of small numbers without a name, so the room may store it.
import { DUCKS, HATS, other, type Offer } from "./protocol.ts";
import type { Pair, Seat } from "./rules.ts";

/** wins = since these two have been playing with each other, row = matches lost in a row, hats = what everybody wears, 0 = nothing. */
export interface Evening { wins: Pair; row: Pair; hats: Pair; offer?: Offer }
export const evening = (): Evening => ({ wins: [0, 0], row: [0, 0], hats: [0, 0] });
/** Picks one of n: 0 ... n - 1. */
type Pick = (n: number) => number;

/** Somebody has won. Returns how many ducks come (1) or go (-1) for each seat; `ducks` = how many they have now.
 *  The second defeat in a row brings the first duck, every further one another; a win takes one away. */
export function won(e: Evening, w: Seat, ducks: Pair): Pair {
  const loser = other(w), change: Pair = [0, 0];
  e.wins[w]++;
  e.row[w] = 0;
  e.row[loser]++;
  if (ducks[w] > 0) change[w] = -1;
  if (e.row[loser] >= 2 && ducks[loser] < DUCKS) change[loser] = 1;
  e.hats[w] = 0; // whoever wins throws his hat into the sea
  return change;
}
/** The winner may choose for the loser: one of three hats, none of them the one that he wears already. */
export function offer(e: Evening, by: Seat, until: number, pick: Pick): void {
  const all = Array.from({ length: HATS }, (_, i) => i + 1).filter((h) => h !== e.hats[other(by)]);
  e.offer = { by, of: [0, 0, 0].map(() => all.splice(pick(all.length), 1)[0]!) as Offer["of"], until };
}
/** Bonk. 0 = the gull chooses. */
export function wear(e: Evening, hat: number, pick: Pick): void {
  if (!e.offer) return;
  e.hats[other(e.offer.by)] = hat || e.offer.of[pick(3)]!;
  delete e.offer;
}
/** Somebody else sits here now: a new evening begins. Only the hat of the other one stays where it is. */
export function newcomer(e: Evening, seat: Seat): void {
  Object.assign(e, { ...evening(), hats: seat === 0 ? [0, e.hats[1]] : [e.hats[0], 0] });
  delete e.offer;
}
