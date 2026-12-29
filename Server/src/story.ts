// What a match is remembered for. The room notes a handful of numbers while it runs, and at the end they make the headline of the result:
// the rarest thing that is true, the same on both phones. Game/Sources/CuvenCore/Net/Story.swift does the same for practice, and
// rules/vectors.json proves that both agree. All times are ms since the opening bell.
import { other, type Head, type Why } from "./protocol.ts";
import { FULL, RULES, type Pair, type Rules, type Seat } from "./rules.ts";

const GULL = 1;
export interface Story {
  sum: Pair; // of the qualities of all burgers
  golds: Pair; // burgers without a single flaw: every tick on the ticket was gold
  behind: Pair; // how far each of them was behind at his worst moment
  run: Pair; // superb burgers in a row, right now
  runs: Pair; // and at most
  turned: number; // when somebody took the lead last
  fell: number | null; // when the water reached a shop, null = it has not, or it was driven back once more
  gold: Pair; // what the golden order gave to whoever won it
  legs: number; // how often the most stubborn fish was thrown back
  crashes: number; // pranks that met in the air
  robbed: Pair; // how often the gull got somebody
}
export const story = (): Story => ({ sum: [0, 0], golds: [0, 0], behind: [0, 0], run: [0, 0], runs: [0, 0], turned: 0, fell: null, gold: [0, 0], legs: 0, crashes: 0, robbed: [0, 0] });

/** A burger was counted. `before`, `after` = the tide, `gold` = its push if it won the golden order, else 0. */
export function burger(y: Story, seat: Seat, q: number, at: number, before: number, after: number, gold: number, r: Rules = RULES): void {
  y.sum[seat] += q;
  if (q >= r.story.gold) y.golds[seat]++;
  y.run[seat] = q >= r.push.grades[0]![0]! ? y.run[seat] + 1 : 0;
  y.runs[seat] = Math.max(y.runs[seat], y.run[seat]);
  y.gold[seat] += gold;
  y.behind = [Math.max(y.behind[0], -after), Math.max(y.behind[1], after)];
  if (after !== 0 && Math.sign(after) !== Math.sign(before)) y.turned = at;
  y.fell = Math.abs(after) < FULL ? null : (y.fell ?? at);
}
/** A prank of this kind is over: r = 1 countered, 0 it got its victim, 2 it met another one in the air. A crash is told once, not for each of the two. */
export function over(y: Story, kind: number, victim: Seat, r: 0 | 1 | 2): void {
  if (r === 2) y.crashes++;
  if (r === 0 && kind === GULL) y.robbed[victim]++;
}

/** The headline: the first line that is true, the rarest ones first. Nothing for a match that does not count or that somebody has given up.
 *  n = the number in the text, s = the seat it is about. */
export function head(y: Story, w: Seat | -1, why: Why, tide: number, serves: Pair, length: number, r: Rules = RULES): Head | undefined {
  if (why === "away" || why === "left") return undefined;
  const { story: x } = r, far = Math.abs(tide), left = length - y.turned, isWon = w !== -1;
  /** Whoever has more of it; if both have the same, the winner. */
  const most = (p: Pair): Seat => (p[0] > p[1] || (p[0] === p[1] && w !== 1) ? 0 : 1), chef = most(y.runs), victim = most(y.robbed);
  if (isWon && why === "tide" && y.fell !== null && y.fell < x.blitz) return { k: "blitz", n: Math.floor(y.fell / 1000), s: w };
  if (y.legs >= x.rally) return { k: "rally", n: y.legs + 1 };
  if (y.crashes >= x.crash) return { k: "crash" };
  if (y.robbed[victim] >= x.nabs) return { k: "nabs", n: y.robbed[victim], s: victim };
  if (isWon && far < y.gold[w]) return { k: "golden", s: w };
  if (isWon && y.behind[w] >= x.comeback) return { k: "comeback", s: w };
  if (isWon && left <= x.last) return { k: "last", n: Math.max(1, Math.ceil(left / 1000)), s: w };
  if (y.runs[chef] >= x.streak) return { k: "streak", n: y.runs[chef], s: chef };
  // Burgers without a flaw: those of the winner, or those of somebody who is still learning and has little else to be proud of.
  const proud = isWon && y.golds[w] === 0 && y.sum[other(w)] < x.learner * serves[other(w)] ? other(w) : isWon ? w : most(y.golds);
  if (y.golds[proud] > 0) return { k: "gold", n: y.golds[proud], s: proud };
  if (isWon && far <= x.close) return { k: "close" };
  return { k: "total", n: serves[0] + serves[1] };
}

/** How many ducks the room offers to the loser: the more the winner's burgers were better, the more. Only if he was run over, or if it was not his first defeat in a row. */
export function ducksFor(y: Story, loser: Seat, why: Why, row: number, length: number, r: Rules = RULES): number {
  const isEarly = why === "tide" && y.fell !== null && y.fell <= length - r.ducks.early;
  return isEarly || row >= 2 ? r.ducks.offer.filter((x) => 100 * y.sum[other(loser)] >= x * Math.max(1, y.sum[loser])).length : 0;
}
