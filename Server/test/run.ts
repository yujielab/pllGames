// Plays phones against each other on a simulated mobile network and checks the rules of the room. About a minute.
// "node test/run.ts" runs everything, "node test/run.ts gold doors" only the scenarios with these words in their names.
// The scenarios live by the real clock. So a second one watches whether this machine keeps time: if something fails while everything stood still for a moment,
// nothing is proven, and the scenario runs once more by itself. A failure on a punctual machine counts at once.
import * as doors from "./doors.ts";
import * as evenings from "./evenings.ts";
import { sleep } from "./bot.ts";
import { base, check, phones, scene, srv, type Scene } from "./kit.ts";
import * as matches from "./matches.ts";
import { pages } from "./pages.ts";
import { examples, pure } from "./pure.ts";
import * as scenes from "./scenes.ts";

const t0 = performance.now(), times: [string, number][] = [], played: Scene[] = [], again: string[] = [];
/** Every moment in which this program or the server answered late, in ms, and when it was over. */
const late: { at: number; ms: number }[] = [], note = (ms: number) => { if (ms > PUNCTUAL) late.push({ at: performance.now(), ms }); }, PUNCTUAL = 120, TRIES = 4;
let isOver = false;
/** Since when the two watchers know that everything runs: the start of their last look that has come to an end. */
const seen = [0, 0];
const watch = [async () => { while (!isOver) { const t = performance.now(); await sleep(20); note(performance.now() - t - 20); seen[0] = t; } }, async () => { while (!isOver) { const t = performance.now(); await fetch(`${base}/v1/hello`).catch(() => {}); note(performance.now() - t); seen[1] = t; await sleep(100); } }].map((f) => f());
/** Runs one scenario. When it fails although it had a fair chance, that is the result. false = it had none and has to come again. */
async function play(name: string, run: () => Promise<void>, isLast = false): Promise<boolean> {
  const mine: Scene = { lines: [], table: [], bad: 0 }, t = performance.now();
  await scene.run(mine, () => run().catch((e: Error) => check("crashed", name, false, e.stack)));
  times.push([name, performance.now() - t]);
  // A standstill is noted when it is over. Whatever fails in the middle of one waits until both watchers have looked once more.
  for (const end = performance.now(); mine.bad && Math.min(...seen) < end;) await sleep(20);
  const held = Math.max(0, ...late.filter((x) => x.at >= t).map((x) => x.ms));
  if (mine.bad && held && !isLast) { again.push(`${name} (${held.toFixed(0)} ms)`); return false; }
  played.push(mine);
  return true;
}
try {
  const all: Record<string, () => Promise<void>> = {
    "duel 40": () => matches.duel(40), "duel 150": () => matches.duel(150), "duel 300": () => matches.duel(300), crash: matches.crash, lastBell: matches.lastBell, lastBite: matches.lastBite,
    "goldRace +60": () => scenes.goldRace(60), "goldRace -60": () => scenes.goldRace(-60), "deadStart silent": () => scenes.deadStart(true), "deadStart closed": () => scenes.deadStart(false),
    "fullTunnel lost": () => scenes.fullTunnel(false), "fullTunnel saved": () => scenes.fullTunnel(true), goldAlone: scenes.goldAlone, fullTide: scenes.fullTide, goldTurn: scenes.goldTurn, rally: scenes.rally, unseen: scenes.unseen, breakAfterHit: scenes.breakAfterHit, lastThrow: scenes.lastThrow, noTime: scenes.noTime,
    lost: scenes.lost, bothAway: scenes.bothAway, bothLost: scenes.bothLost, lateResult: scenes.lateResult, deadReady: scenes.deadReady, leaving: scenes.leaving, quitting: scenes.quitting,
    ...doors, ...evenings, pages, pure: async () => pure(),
  };
  const some = process.argv.slice(2);
  let open = Object.entries(all).filter(([k]) => !some.length || some.some((w) => k.includes(w)));
  for (let i = 1; open.length; i++) {
    const isDone = await Promise.all(open.map(async ([k, f], n) => { await sleep(n * 40); return play(k, f, i === TRIES); }));
    open = open.filter((_, n) => !isDone[n]);
  }
  if (!some.length) await play("examples", async () => examples(phones));
} finally {
  isOver = true;
  await Promise.all(watch);
  await srv.stop();
}
const lines = played.flatMap((x) => x.lines), bad = played.reduce((n, x) => n + x.bad, 0);
console.log(lines.sort((x, y) => x.slice(5).localeCompare(y.slice(5))).join("\n"));
console.log("\n" + played.flatMap((x) => x.table).sort().join("\n"));
if (again.length) console.log(`\nplayed once more, because the machine stood still meanwhile: ${again.join(", ")}`);
const errors = srv.log().split("\n").filter((l) => /error|exception|uncaught/i.test(l) && !/test: the machine is gone/.test(l));
if (errors.length) console.log("\nserver log:\n" + [...new Set(errors)].slice(0, 12).join("\n"));
console.log("\nlongest scenarios: " + times.sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, t]) => `${k} ${(t / 1000).toFixed(0)} s`).join(", "));
console.log(`${lines.length - bad} of ${lines.length} checks passed in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(bad ? 1 : 0);
