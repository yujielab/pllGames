// Plays phones against each other on a simulated mobile network and checks the rules of the room. About a minute.
// "node test/run.ts" runs everything, "node test/run.ts gold doors" only the scenarios with these words in their names.
import * as doors from "./doors.ts";
import * as evenings from "./evenings.ts";
import { check, failures, lines, phones, srv, table } from "./kit.ts";
import * as matches from "./matches.ts";
import { pages } from "./pages.ts";
import { examples, pure } from "./pure.ts";
import * as scenes from "./scenes.ts";

const t0 = performance.now(), times: [string, number][] = [];
try {
  const all: Record<string, () => Promise<void>> = {
    "duel 40": () => matches.duel(40), "duel 150": () => matches.duel(150), "duel 300": () => matches.duel(300), crash: matches.crash, lastBell: matches.lastBell,
    "goldRace +60": () => scenes.goldRace(60), "goldRace -60": () => scenes.goldRace(-60), "deadStart silent": () => scenes.deadStart(true), "deadStart closed": () => scenes.deadStart(false),
    "fullTunnel lost": () => scenes.fullTunnel(false), "fullTunnel saved": () => scenes.fullTunnel(true), goldAlone: scenes.goldAlone, fullTide: scenes.fullTide, goldTurn: scenes.goldTurn, rally: scenes.rally, unseen: scenes.unseen, lastThrow: scenes.lastThrow, noTime: scenes.noTime,
    lost: scenes.lost, bothAway: scenes.bothAway, bothLost: scenes.bothLost, lateResult: scenes.lateResult, deadReady: scenes.deadReady, leaving: scenes.leaving,
    ...doors, ...evenings, pages, pure: async () => pure(),
  };
  const some = process.argv.slice(2);
  await Promise.all(Object.entries(all).filter(([k]) => !some.length || some.some((w) => k.includes(w))).map(async ([k, f]) => {
    const t = performance.now();
    await f().catch((e: Error) => check("crashed", k, false, e.stack));
    times.push([k, performance.now() - t]);
  }));
  if (!some.length) examples(phones);
} finally {
  await srv.stop();
}
console.log(lines.sort((x, y) => x.slice(5).localeCompare(y.slice(5))).join("\n"));
console.log("\n" + table.sort().join("\n"));
const errors = srv.log().split("\n").filter((l) => /error|exception|uncaught/i.test(l) && !/test: the machine is gone/.test(l));
if (errors.length) console.log("\nserver log:\n" + [...new Set(errors)].slice(0, 12).join("\n"));
console.log("\nlongest scenarios: " + times.sort((x, y) => y[1] - x[1]).slice(0, 4).map(([k, t]) => `${k} ${(t / 1000).toFixed(0)} s`).join(", "));
console.log(`${lines.length - failures()} of ${lines.length} checks passed in ${((performance.now() - t0) / 1000).toFixed(1)} s`);
process.exit(failures() ? 1 : 0);
