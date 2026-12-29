// Single rules of a match: golden order, full tide, pranks into a tunnel, somebody is away.
import { FISH, FULL, GOLDEN, push } from "../src/rules.ts";
import { Line, sleep } from "./bot.ts";
import { bot, check, knock, pair, peek, same, serve, sound, together, tune, waitFor } from "./kit.ts";

/** The golden order goes to the one who rang first, not to the one with the shorter line. */
export async function goldRace(lead: number): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 5_000 }, golden: { from: 1_000, to: 1_000 } }), new Line(300, 10), new Line(40, 4));
  await Promise.all([ // "at" is what the phone's clock shows at the tap; a timer of Node that fires late only delays the message
    waitFor(a, 2_000).then(() => serve(a, GOLDEN, 80, 2_000)),
    waitFor(b, 2_000 + lead).then(() => serve(b, GOLDEN, 95, 2_000 + lead)),
  ]);
  await a.until(() => [a, b].every((x) => x.d.tides.length === 2), 3_000);
  const want = lead > 0 ? a.you : b.you, gold = a.d.tides.filter((t) => t.gold);
  check("gold", `${Math.abs(lead)} ms ahead on the ${lead > 0 ? "slow" : "fast"} line wins (300 ms against 40 ms)`, gold.length === 1 && gold[0]!.seat === want && same(a.d.tides, b.d.tides), a.d.tides.map((t) => `seat ${t.seat}${t.gold ? " gold" : ""}`).join(", "));
  a.stop(); b.stop();
}
export async function goldAlone(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 6_000 }, golden: { from: 1_000, to: 1_000 } }));
  await waitFor(a, 1_400);
  serve(a, GOLDEN, 60); // not good enough: counts as a burger, the order stays open
  await a.until(() => a.d.tides.length === 1, 1_000);
  await waitFor(b, 2_000);
  serve(b, GOLDEN, 90);
  await b.until(() => b.d.tides.length === 2, 1_500);
  const n = serve(a, GOLDEN, 100);
  await a.until(() => a.confirmed >= n, 1_000);
  check("gold", "a bad golden burger does not win, the order stays open for the other one, and everybody has one try", same(a.d.tides.map((t) => [t.seat, t.gold]), [[a.you, 0], [b.you, 1]]) && a.d.refusals.some((r) => r.n === n && r.no === "order"), a.d.tides);
  a.stop(); b.stop();
}
export async function fullTide(): Promise<void> {
  const [a, b] = await pair(tune({ match: { knockoutFrom: 5_000, serveGap: 100 } }), undefined, undefined, { aid: 1 });
  await waitFor(a, 600);
  let i = 0, top = 0;
  for (; i < 100 && a.at() < 4_500; i++) { serve(a, i, 100); await sleep(160); top = Math.max(top, Math.abs(a.d.g.tide)); }
  check("tide", "in the first part of the match the water stops at the doorstep", top === 950 && !a.over, top);
  await waitFor(a, 5_100);
  serve(a, i, 100);
  const t = performance.now();
  await b.until(() => a.over && b.over, 3_000);
  const r = b.d.res;
  check("tide", "after that a full push wins, long before the final bell", r?.why === "tide" && r.w === a.you && Math.abs(r.tide) === FULL && same(r, a.d.res) && performance.now() - t < 2_500, `${((performance.now() - t) / 1000).toFixed(1)} s after the last ring`);
  a.stop(); b.stop();
}
/** The loser is in a tunnel when the water reaches his door. Whatever he has rung before must still count, but nobody waits for ever. */
export async function fullTunnel(rescue: boolean): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 20_000, highTide: 100, knockoutFrom: 0, firstServe: 100, serveGap: 100 }, golden: { from: 15_000, to: 15_000 } }));
  await waitFor(a, 200);
  b.o.line.dead = true;
  let i = 0, sum = 0;
  if (rescue) for (; i < 4; i++) { serve(b, i, 100); await sleep(110); }
  for (i = 0; sum < FULL; i++) { sum += push(3, 100, sum, true, false); serve(a, i, 100); await sleep(120); }
  const t = performance.now();
  await sleep(1_500);
  if (rescue) b.o.line.dead = false;
  await a.until(() => a.over, 8_000);
  const took = (performance.now() - t) / 1000;
  b.o.line.dead = false;
  await b.until(() => b.over || rescue, 6_000);
  if (rescue) check("tide", "burgers from a tunnel save a shop that seemed to be lost, and the match goes on", !a.over && !b.over && a.d.g.serves[b.you] === 4 && Math.abs(a.d.g.tide) < FULL && a.d.g.tide === b.d.g.tide, { tide: a.d.g.tide, serves: a.d.g.serves });
  else check("tide", "with the loser in a tunnel the win comes a few seconds later", a.d.res?.why === "tide" && took > 4 && took < 6 && same(a.d.res, b.d.res), `${took.toFixed(1)} s`);
  a.stop(); b.stop();
}
/** What was rung before the last push still counts, although it arrives after it. */
export async function goldTurn(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 6_000, highTide: 200, knockoutFrom: 0, firstServe: 100, serveGap: 100 }, golden: { from: 1_000, to: 1_000 } }), new Line(300, 10), new Line(40, 4));
  const g = b.d.g, sizes = (i: number) => (i === 0 ? g.orders[0]!.length : 3); // short orders in the high tide
  let at = 150, i = 0, sum = 0;
  for (; ; i++, at += 130) {
    const p = push(sizes(i), 100, sum, at >= g.high, false);
    if (sum + p >= FULL) break;
    sum += p;
    await waitFor(b, at);
    serve(b, i, 100, at);
  }
  const last = Math.max(at, 1_300) + 100;
  await Promise.all([waitFor(a, last - 60).then(() => serve(a, GOLDEN, 100, last - 60)), waitFor(b, last).then(() => serve(b, i, 100, last))]);
  await a.until(() => a.over && b.over, 9_000);
  check("tide", "a golden ring from before the last push turns the tide, though it arrives later", a.d.res?.why === "time" && a.d.tides.some((t) => t.gold && t.seat === a.you) && same(a.d.res, b.d.res), a.d.res);
  a.stop(); b.stop();
}

// ---------------------------------------------------------------- pranks

/** The fish goes back and forth over 300 ms lines, a little faster each time. */
export async function rally(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 20_000 } }, { only: FISH }), new Line(300), new Line(300));
  await waitFor(a, 600);
  for (const o of [0, 1]) { serve(a, o); await sleep(400); }
  await a.until(() => a.d.isFull(a.you, 0), 2_000);
  a.act({ t: "prank", i: 0 });
  const seen = new Set<number>();
  for (const x of [a, b]) void (async () => { while (seen.size < 9 && !x.over) { for (const [p] of x.d.shown) if (!seen.has(p) && p % 2 === (x === b ? 1 : 0)) { seen.add(p); x.act({ t: "parry", p, r: p < 5 ? 1 : 0 }); } await sleep(5); } })();
  await a.until(() => a.d.outs.size === 5, 14_000);
  await b.until(() => b.d.outs.size === 5, 1_000);
  const log = (await peek(a.code)).stat.log.filter((e: any) => e.ev === "prank");
  const lead = [...b.d.warned.entries()].filter(([p]) => p % 2).concat([...a.d.warned.entries()].filter(([p]) => p % 2 === 0)).sort((x, y) => x[0] - y[0]).map(([, w]) => Math.round(w));
  check("fish", "the fish is returned four times and then lands", log.length === 5 && same(log.map((e: any) => [e.from, e.leg]), [[0, 0], [1, 1], [0, 2], [1, 3], [0, 4]]) && same([...a.d.outs.entries()], [...b.d.outs.entries()]), `visible flight ${lead.join(", ")} ms`);
  a.stop(); b.stop();
}
/** Gulls that are sent while the friend is in a tunnel wait for him. */
export async function unseen(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 30_000 }, pranks: { gap: 6_000 } }, { only: 1 }));
  await waitFor(a, 600);
  for (const o of [0, 1, 2, 3]) { serve(a, o); await sleep(320); }
  b.o.line.dead = true;
  a.act({ t: "prank", i: 0 });
  a.act({ t: "prank", i: 1 });
  await a.until(() => a.d.warned.size === 2, 1_000);
  await sleep(5_000);
  b.o.line.dead = false;
  await b.until(() => b.d.shown.has(1), 8_000);
  await sleep(300);
  b.act({ t: "parry", p: 1, r: 1 });
  await a.until(() => a.d.outs.size && b.d.outs.size, 2_000);
  const flight = b.d.warned.get(1) ?? 0, later = (b.d.warned.get(2) ?? 0) - flight, [here, there] = [b, a].map((x) => x.d.g.air.find((f) => f.p === 2)?.hit);
  check("tunnel", "a prank sent into a tunnel starts again when the victim is back, and counts once", b.d.shown.get(1)?.length === 1 && flight > 1_000 && same(a.d.outs.get(1), [1]) && same(b.d.outs.get(1), [1]), `visible flight ${flight.toFixed(0)} ms`);
  check("tunnel", "the second one waits longer, so they do not come together, and both phones know when", later >= 5_900 && here === there, { later: Math.round(later), here, there });
  a.stop(); b.stop();
}
/** A line breaks right after the impact, before the victim has answered. The full state that follows names the prank again, but nobody sees it twice. */
export async function breakAfterHit(): Promise<void> {
  const [a, b] = await pair(tune({}, { only: 1 }));
  await waitFor(a, 600);
  for (const o of [0, 1]) { serve(a, o); await sleep(400); }
  await a.until(() => a.d.isFull(a.you, 0), 1_000);
  a.act({ t: "prank", i: 0 });
  await b.until(() => b.d.shown.has(1), 5_000);
  await sleep(150);
  const before = a.rooms.length;
  b.ws!.terminate();
  await b.until(() => b.outages.length && together(a, b), 5_000);
  const again = a.rooms.slice(before).filter((r) => r.g?.air.some((f) => f.p === 1)).length;
  b.act({ t: "parry", p: 1, r: 1 });
  await a.until(() => a.d.outs.size && b.d.outs.size, 3_000);
  await sleep(300);
  check("tunnel", "a line breaks between the impact and the answer: the prank stays the same one, and both see it once", again > 0 && [a, b].every((x) => x.d.shown.get(1)?.length === 1 && same(x.d.outs.get(1), [1]) && x.heardLast.get("prank")?.length === 1),
    { "full states that name it": again, shown: [a, b].map((x) => x.d.shown.get(1)?.length) });
  a.stop(); b.stop();
}
/** The thrower enters the tunnel right after his throw: it counts once, though he never sees it land. */
export async function lastThrow(): Promise<void> {
  const [a, b] = await pair(tune({}, { only: 1 }), new Line(40), new Line(300, 10));
  await waitFor(b, 600);
  for (const o of [0, 1]) { serve(b, o); await sleep(400); }
  await b.until(() => b.d.isFull(b.you, 0), 1_000);
  b.act({ t: "prank", i: 0 });
  await a.until(() => a.d.warned.size, 1_000); // a has the short line and knows it before b's own confirmation is there
  b.o.line.dead = true;
  await a.until(() => a.d.shown.has(1), 3_000);
  a.act({ t: "parry", p: 1, r: 0 });
  await sleep(3_000);
  b.o.line.dead = false;
  await b.until(() => b.outages.length, 6_000);
  await sleep(400);
  check("tunnel", "a prank thrown right before a tunnel counts once, though its thrower never sees it land", !b.d.shown.size && a.d.shown.get(1)?.length === 1 && same(a.d.outs.get(1), [0]) && !b.d.isFull(b.you, 0) && b.d.g.landed[b.you] === 1 && !b.d.queue.length, { shown: [a.d.shown.size, b.d.shown.size], landed: b.d.g.landed });
  a.stop(); b.stop();
}
/** Two pranks into a tunnel shortly before the end: there is time for one, the other gives up. Nobody is hit by something unseen. */
export async function noTime(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 16_000, highTide: 15_000, serveGap: 200, knockoutFrom: 16_000 }, golden: { from: 14_000, to: 14_000 }, pranks: { gap: 5_000, last: 4_500 } }, { only: 1 }));
  await waitFor(a, 600);
  for (const o of [0, 1, 2, 3]) { serve(a, o); await sleep(260); }
  b.o.line.dead = true;
  a.act({ t: "prank", i: 0 });
  a.act({ t: "prank", i: 1 });
  await sleep(4_700);
  b.o.line.dead = false;
  await a.until(() => a.over, 16_000);
  await b.until(() => b.over, 2_000);
  check("tunnel", "a prank that no longer fits before the bell counts as countered", same([...b.d.shown.keys()], [1]) && same(a.d.res?.landed, [1, 0]) && same(a.d.outs.get(2), [1]), { shown: [...b.d.shown.keys()], landed: a.d.res?.landed });
  a.stop(); b.stop();
}

// ---------------------------------------------------------------- somebody is away

/** A lost line is never a defeat. */
export async function lost(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 30_000 } }, { times: { silent: 1_500, grace: 5_000 } }));
  await waitFor(a, 600);
  for (const o of [0, 1]) { serve(a, o); await sleep(400); }
  b.o.line.dead = true;
  const t = performance.now();
  await a.until(() => !a.friend!.on, 5_000);
  const told = performance.now() - t, sign = a.friend!;
  check("away", "a dead line is not mistaken for another app, and both phones know when the match will be called off", !sign.off && sign.end! > 0, { ...sign, now: a.room!.now });
  check("away", "during a match the place of a lost friend is kept", (await knock(a.code)).status === 409);
  const n = a.act({ t: "prank", i: 0 });
  await a.until(() => a.confirmed >= n, 500);
  check("away", "a prank against an empty shop is refused and the float stays full", a.d.refusals.some((x) => x.n === n && x.no === "away") && a.d.isFull(a.you, 0), a.d.refusals);
  await a.until(() => a.over, 10_000);
  const took = performance.now() - t, r = a.d.res;
  check("away", "then the match is over without a winner", r?.w === -1 && r.why === "away" && r.gone === b.you, `lost after ${(told / 1000).toFixed(1)} s, over after ${(took / 1000).toFixed(1)} s (limits 1.5 and 5.0 after the last message)`);
  b.o.line.dead = false;
  await b.until(() => b.over && together(a, b), 8_000);
  a.ready(); b.ready();
  await a.until(() => a.matches.length === 2, 2_000);
  check("away", "the late friend comes back into the same room, hears the same, and the next match starts", same(b.matches[0]!.res, r) && a.matches.length === 2);
  await sound("away", a.code);
  a.stop(); b.stop();
}
/** Both players look at another app: for 13 s, which is allowed, and for too long. */
export async function bothAway(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 20_000, highTide: 18_000 } }));
  await waitFor(a, 600);
  serve(a, 0);
  await b.until(() => a.d.tides.length && b.d.tides.length, 1_000);
  const tide = a.d.g.tide;
  a.background(); b.background();
  await sleep(13_000);
  a.foreground(); b.foreground();
  await a.until(() => a.over && b.over, 12_000);
  check("away", "with both phones in the background for 13 s the match goes on", a.d.res?.why === "time" && a.d.res.tide === tide && tide !== 0 && same(a.d.res, b.d.res), a.d.res ?? a.over);
  a.stop(); b.stop();
}
export async function bothLost(): Promise<void> {
  const [a, b] = await pair(tune({}, { times: { grace: 3_000 } }));
  await waitFor(a, 500);
  b.background();
  await a.until(() => !a.friend!.on, 1_000);
  const seen = a.friend!;
  a.background();
  await sleep(5_000);
  a.foreground(); b.foreground();
  await a.until(() => a.over && b.over && together(a, b), 3_000);
  check("away", "with both away for too long the match has no winner and nobody to blame, and the room is still open", seen.off === 1 && a.d.res?.w === -1 && a.d.res.why === "away" && a.d.res.gone === undefined && same(a.d.res, b.d.res) && together(a, b), { a: a.d.res, seen });
  a.stop(); b.stop();
}
/** Both look at another app when the final bell rings. The result waits for them. */
export async function lateResult(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 4_000 } }));
  await waitFor(a, 1_000);
  serve(a, 0);
  await a.until(() => a.d.tides.length, 1_000);
  a.background(); b.background();
  await waitFor(a, 10_500);
  a.foreground();
  await a.until(() => a.over, 2_000);
  a.background();
  await sleep(500);
  b.foreground();
  await b.until(() => b.over, 3_000);
  check("away", "with both away at the final bell the result waits for them", a.over === "result" && a.d.res?.w === a.you && same(a.d.res, b.d.res), a.d.res ?? a.over);
  a.stop(); b.stop();
}
/** The friend is lost during the countdown, with or without the room being told: the match is called off after its patience. */
export async function deadStart(silent: boolean): Promise<void> {
  const a = bot(), b = bot(), t = tune({}, { times: { silent: 2_000, grace: 6_000 } });
  await a.open(t);
  await a.join();
  await b.join(a.code, t);
  b.ready();
  await a.until(() => a.friend?.rdy, 2_000);
  if (silent) b.o.line.dead = true;
  a.ready();
  await a.until(() => a.isPlaying, 2_000);
  if (!silent) b.stop();
  await a.until(() => a.isPlaying && !a.friend!.on, 4_000);
  const early = -a.at();
  await a.until(() => a.over, 8_000);
  check("start", `a friend who ${silent ? "does not answer" : "is gone"} at the start is seen to be away before the bell, and the match does not count`, early > 0 && a.d.res?.w === -1 && a.d.res.gone === b.you && a.d.served.length === 0, `${(early / 1000).toFixed(1)} s before the bell`);
  a.stop(); b.stop();
}
/** A tap on "ready" into a dead line: the phone notices it, comes back and shows the button as not pressed. */
export async function deadReady(): Promise<void> {
  const a = bot(), b = bot(), t = tune({}, { times: { quiet: 20_000 } });
  await a.open(t);
  await a.join();
  await b.join(a.code, t);
  a.ready();
  await sleep(700); // all clock questions are answered
  b.o.line.dead = true;
  b.ready();
  await sleep(11_000);
  b.o.line.dead = false;
  await b.until(() => b.outages.length === 1 && together(a, b), 6_000);
  const up = !b.room!.seats[b.you]!.rdy && b.room!.ph === "lobby";
  b.ready();
  await a.until(() => a.isPlaying, 1_000);
  check("start", "a tap on ready into a dead line is noticed, and the next tap starts the match", up && a.isPlaying && a.outages.length === 0, `back after ${((b.outages[0] ?? 0) / 1000).toFixed(1)} s`);
  a.stop(); b.stop();
}
export async function leaving(): Promise<void> {
  const [a, b] = await pair();
  await waitFor(a, 500);
  a.leave();
  await b.until(() => b.over, 3_000);
  const c = bot(), r = b.d.res;
  check("leave", "leaving during a match loses it at once, and somebody else can take the place", r?.why === "left" && r.w === b.you && r.gone === a.you && b.ws && (await c.join(a.code)) && c.you === a.you && c.room!.ph === "lobby", r);
  b.ready(); c.ready();
  await c.until(() => c.isPlaying, 2_000);
  c.leave();
  await b.until(() => b.matches.length === 2 && b.over, 2_000);
  check("leave", "leaving before the opening bell is no defeat", b.d.res?.w === -1 && b.d.res.why === "away" && b.d.res.gone === c.you, b.d.res);
  a.stop(); b.stop(); c.stop();
}
/** Giving up a match does not separate the two: everything else stays as it is, and both may want another one. */
export async function quitting(): Promise<void> {
  const [a, b] = await pair(), again = async (n: number) => { a.ready(); b.ready(); await a.until(() => a.matches.length === n && b.matches.length === n && a.isPlaying && b.isPlaying, 3_000); };
  await waitFor(a, 700);
  serve(a, 0);
  await b.until(() => b.d.tides.length, 1_000);
  a.act({ t: "quit" }); a.act({ t: "quit" }); // two taps
  await a.until(() => a.over && b.over, 1_000);
  const r = b.d.res;
  check("leave", "who gives up loses at once, and stays", same(r, a.d.res) && r?.why === "left" && r.w === b.you && r.gone === a.you && same(r.serves, [1, 0]) && !r.head && together(a, b) && same(b.room!.wins, [0, 1]) && !b.room!.offer && !b.room!.pile, r);
  await again(2);
  await sleep(100);
  b.act({ t: "quit" });
  await a.until(() => a.over && b.over, 1_000);
  check("leave", "both can play again at once; who gives up before the bell has not lost", a.d.res?.w === -1 && a.d.res.why === "away" && a.d.res.gone === b.you && together(a, b) && same(a.room!.wins, [0, 1]), a.d.res);
  await again(3);
  await waitFor(a, 600);
  a.o.line.dead = true; // he taps in a tunnel
  a.act({ t: "quit" });
  await sleep(400);
  const early = b.over;
  a.o.line.dead = false;
  await a.until(() => a.over && b.over, 6_000);
  check("leave", "said in a tunnel, it arrives afterwards", !early && a.d.res?.why === "left" && a.d.res.w === b.you && same(a.room!.wins, [0, 2]), a.d.res);
  await again(4);
  await waitFor(a, a.d.g.dur + 50);
  b.act({ t: "quit" });
  await a.until(() => a.over && b.over && b.d.refusals.length, 7_000);
  check("leave", "after the final bell it is too late for it", b.d.refusals.some((x) => x.no === "late") && a.d.res?.why === "time", a.d.res);
  await sound("leave", a.code);
  a.stop(); b.stop();
}
