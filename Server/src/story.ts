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
  at: number; // when the last burger was rung
  stood: number; // the tide before it, and when the lead had changed last until then
  since: number;
  turned: number; // when somebody took the lead last
  ahead: Seat | -1; // who had a clear lead last, and how often that went over to the other one
  turns: number;
  fell: number | null; // when the water reached a shop, null = it has not, or it was driven back once more
  gold: Pair; // what the golden order gave to whoever turned the match with it
  legs: number; // how often the most stubborn fish was thrown back
  crashes: number; // pranks that met in the air
  robbed: Pair; // how often the gull got somebody
}
export const story = (): Story => ({
  sum: [0, 0], golds: [0, 0], behind: [0, 0], run: [0, 0], runs: [0, 0], at: -1, stood: 0, since: 0, turned: 0, ahead: -1, turns: 0, fell: null, gold: [0, 0], legs: 0, crashes: 0, robbed: [0, 0],
});

/** A burger was counted. `before`, `after` = the tide, `gold` = its push if it won the golden order, else 0. */
export function burger(y: Story, seat: Seat, q: number, at: number, before: number, after: number, gold: number, r: Rules = RULES): void {
  y.sum[seat] += q;
  if (q >= r.story.gold) y.golds[seat]++;
  y.run[seat] = q >= r.push.grades[0]![0]! ? y.run[seat] + 1 : 0;
  y.runs[seat] = Math.max(y.runs[seat], y.run[seat]);
  if (seat === 0 ? before < 0 && after > 0 : before > 0 && after < 0) y.gold[seat] += gold;
  y.behind = [Math.max(y.behind[0], -after), Math.max(y.behind[1], after)];
  // Burgers that were rung at the same moment, like the last bites of both, count together: which of them is heard of first says nothing.
  if (at !== y.at) { y.at = at; y.stood = before; y.since = y.turned; }
  y.turned = after === 0 || Math.sign(after) === Math.sign(y.stood) ? y.since : at;
  const ahead = Math.abs(after) < r.story.lead ? y.ahead : after > 0 ? 0 : 1;
  if (y.ahead !== -1 && ahead !== y.ahead) y.turns++;
  y.ahead = ahead;
  y.fell = Math.abs(after) < FULL ? null : (y.fell ?? at);
}
/** A prank of this kind is over: r = 1 countered, 0 it got its victim, 2 it met another one in the air. A crash is told once, not for each of the two. */
export function over(y: Story, kind: number, victim: Seat, r: 0 | 1 | 2): void {
  if (r === 2) y.crashes++;
  if (r === 0 && kind === GULL) y.robbed[victim]++;
}

/** All headlines that are true, the best first. n = the number in the text, s = the seat it is about.
 *  `wins`, `row` = matches won, and defeats in a row, both before this match. The last line may always be told again. */
export function lines(y: Story, w: Seat | -1, why: Why, tide: number, serves: Pair, length: number, wins: Pair, row: Pair, r: Rules = RULES): Head[] {
  const { story: x } = r, far = Math.abs(tide), left = length - y.turned;
  if (w !== -1 && left === 0) return [{ k: "last", n: 1, s: w }]; // the last bite has turned it, and nobody talks about anything else
  /** Whoever has more of it; if both have the same, the winner. */
  const most = (p: Pair): Seat => (p[0] > p[1] || (p[0] === p[1] && w !== 1) ? 0 : 1), chef = most(y.runs), victim = most(y.robbed);
  // Burgers without a flaw: those of the winner, or those of somebody who is still learning and has little else to be proud of.
  const proud = w !== -1 && y.golds[w] === 0 && y.sum[other(w)] < x.learner * serves[other(w)] ? other(w) : w !== -1 ? w : most(y.golds);
  const rally: Head = { k: "rally", n: y.legs + 1 };
  const all: (Head | false)[] = [
    w !== -1 && why === "tide" && y.fell !== null && y.fell < x.blitz && { k: "blitz", n: Math.floor(y.fell / 1000), s: w },
    w !== -1 && y.behind[w] >= x.comeback && { k: "comeback", s: w },
    y.robbed[victim] >= x.nabs && { k: "nabs", n: y.robbed[victim], s: victim },
    y.crashes >= x.crash && { k: "crash", n: y.crashes },
    w !== -1 && left <= x.last && { k: "last", n: Math.ceil(left / 1000), s: w },
    y.legs >= x.rally && rally,
    y.runs[chef] >= x.streak && { k: "streak", n: y.runs[chef], s: chef },
    w !== -1 && far <= x.close && { k: "close" },
    w !== -1 && far < y.gold[w] && { k: "golden", s: w },
    y.golds[proud] > 0 && { k: "gold", n: y.golds[proud], s: proud },
    w !== -1 && row[w] >= x.atlast && { k: "atlast", n: row[w], s: w },
    w !== -1 && wins[w] + 1 === wins[other(w)] && wins[other(w)] >= x.level && { k: "level", n: wins[other(w)] },
    y.turns >= x.turns && { k: "turns", n: y.turns },
    y.legs >= x.rallyAgain && rally,
    { k: "total", n: serves[0] + serves[1] },
  ];
  return all.filter((l) => l !== false);
}

/** How many ducks the room offers to the loser: the more the winner's burgers were better, the more. */
export const ducksFor = (y: Story, loser: Seat, r: Rules = RULES): number => r.ducks.offer.filter((x) => 100 * y.sum[other(loser)] >= x * Math.max(1, y.sum[loser])).length;
