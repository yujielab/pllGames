// Whole matches with delay, jitter, a tunnel and a rematch, and the check that both phones and the room agree afterwards.
import { serialize } from "node:v8";
import { Bot, Line, counted, sleep } from "./bot.ts";
import { base, bot, check, knock, pair, peek, same, serve, sound, table, together, tune, waitFor } from "./kit.ts";

/** Everything both phones and the room must agree on after a match. */
async function agree(name: string, a: Bot, b: Bot, i: number): Promise<number> {
  const da = a.matches[i]!, db = b.matches[i]!, say = `match ${i + 1}: `;
  check(name, say + "both phones have the same result", da.res && same(da.res, db.res), da.res);
  const log: any[] = (await peek(a.code)).stat.log, from = log.findIndex((e) => e.ev === "start" && e.m === da.m), to = log.findIndex((e, j) => j > from && e.ev === "end");
  const part = log.slice(from, to + 1), of = (ev: string) => part.filter((e) => e.ev === ev), flown = of("prank"), wrong: string[] = [];
  for (const f of flown) {
    const [thrower, victim] = f.from === a.you ? [a, b] : [b, a], shown = (x: Bot) => x.matches[i]!.shown.get(f.p)?.length ?? 0;
    const outs = of("out").filter((o) => o.p === f.p), back = of("connect").find((e) => e.seat === f.from && e.at > f.at);
    if (shown(victim) !== 1 && outs[0]?.r === 0) wrong.push(`${f.p} shown ${shown(victim)} times to its victim`);
    if (shown(victim) > 1) wrong.push(`${f.p} shown twice`);
    if (outs.length !== 1) wrong.push(`${f.p} counted ${outs.length} times`);
    // The thrower sees it land too, unless all was over while he was in the tunnel himself.
    if (!shown(thrower) && !(back && outs[0]?.at < back.at) && outs[0]?.r === 0) wrong.push(`${f.p} not seen by its thrower`);
  }
  const met = of("out").filter((o) => o.r === 2).length;
  check(name, say + "every prank was shown once to its victim and counted once, none lost, none doubled", !wrong.length && met % 2 === 0, wrong.length ? wrong : `${flown.length} pranks${met ? `, ${met / 2} crashes in mid-air` : ""}`);
  // Whoever hears late of a prank (a slow message, a busy computer) sees at least 0.6 s of its flight, so only then may the two moments differ.
  // If the victim was in the tunnel it flies once more, and the thrower sees that too: the last time counts.
  const seen = flown.map((f) => ({ f, victim: f.from === a.you ? db : da, times: [da, db].map((d) => d.shown.get(f.p)?.at(-1)) })).filter((x) => x.times.every(Boolean));
  const early = seen.filter((x) => x.victim.warned.get(x.f.p)! > 601), gap = Math.max(0, ...early.map((x) => Math.abs(x.times[0]! - x.times[1]!))), warned = Math.min(9_999, ...seen.map((x) => x.victim.warned.get(x.f.p)!));
  check(name, say + "both phones show the impact of a prank at the same moment", gap <= Math.max(50, a.o.line.rtt * 0.35), `largest difference ${gap.toFixed(0)} ms, ${seen.length - early.length} of ${seen.length} held up on the way`);
  check(name, say + "the victim sees every prank coming for at least 0.6 s", warned >= 599, `shortest ${(warned / 1000).toFixed(2)} s`);
  check(name, say + "both count the same hits", same(da.res?.landed, [0, 1].map((s) => of("out").filter((o) => o.r === 0 && flown.find((f) => f.p === o.p)?.from === s).length)), da.res?.landed);
  const wait = log[to].at - (log[from].at + 950 + 3_500 + da.g.dur);
  check(name, say + "the result comes right after the final bell", wait < 1_000, `${wait} ms`);
  const gold = of("tide").filter((e) => e.gold);
  check(name, say + "the golden order has exactly one winner", gold.length === 1 && [da, db].every((d) => d.g.gold.w === gold[0].seat), `seat ${gold[0]?.seat}`);
  const sent = [a, b].sort((x, y) => x.you - y.you).map((x) => counted(x.matches[i]!));
  check(name, say + "every burger was counted once", same(da.res?.serves, sent), `counted ${da.res?.serves}`);
  return flown.length;
}

export async function duel(rtt: number): Promise<void> {
  const name = `${rtt} ms`, quality: [number, number] = [88, 100]; // good cooks get many pranks
  const t = tune({ match: { knockoutFrom: 14_000, firstServe: 500 } }, { times: { idle: 5_000 } });
  const a = bot({ line: new Line(rtt), ch: 2, twice: rtt === 150, quality, auto: true });
  const b = bot({ line: new Line(rtt, rtt / 8, rtt === 300 ? 0.6 : 0.5), ch: 1, aid: 1, quality, auto: true });
  await a.open(t);
  await a.join();
  await b.join(a.code, t);
  const third = await knock(a.code);
  check(name, "the third phone is refused", third.status === 409 && third.body.e === "full", third);
  await a.until(() => a.friend, 1_000);
  check(name, "both see the cook of the other one, and nobody can bring ducks with him", a.friend?.ch === 1 && a.friend.aid === 0 && a.friend.pond === 0 && b.friend?.ch === 2 && b.friend.aid === 0);
  a.ready(); b.ready();
  await b.until(() => b.isPlaying, 3_000);
  await waitFor(b, 4_000);
  b.o.line.dead = true; // 5 s tunnel in the middle of the match
  await sleep(5_000);
  b.o.line.dead = false;
  const mid = await peek(a.code);
  check(name, "in the middle of a match the storage holds the room number and the score of the evening, and nothing about a player", same(Object.keys(mid.stored), ["room"]) && same(Object.keys(mid.stored.room).sort(), ["born", "code", "e", "kept", "rules", "tune"]) && same(Object.keys(mid.stored.room.e).sort(), ["first", "heads", "pond", "row", "sunk", "wins"]) && mid.state.g.serves[0] > 0, Object.keys(mid.stored.room).join(" "));
  await a.until(() => a.over, 25_000);
  await b.until(() => b.over, 2_000);
  check(name, "the tunnel was survived on a new connection", b.outages.length === 1 && b.d.res, `back after ${b.outages.map((x) => (x / 1000).toFixed(1))} s of silence`);
  await sleep(700);
  let pranks = await agree(name, a, b, 0);
  const err = [a, b].map((x) => Math.abs(x.clockError(mid.stored.room.born)));
  check(name, "both phones know the time of the room", Math.max(...err) <= Math.max(30, rtt * 0.2), `off by ${err.map((x) => x.toFixed(0)).join(" and ")} ms`);

  // rematch, with a late message from the first match
  a.ready();
  await sleep(200 + rtt);
  check(name, "one alone cannot start the rematch", a.room!.ph === "result" && a.room!.seats[a.you]!.rdy && b.friend?.rdy);
  b.ready();
  await a.until(() => a.matches.length === 2, 3_000);
  const old = a.matches[0]!;
  check(name, "the rematch starts from zero with new orders", a.d !== old && a.d.g.tide === 0 && same(a.d.g.serves, [0, 0]) && !same(old.g.orders, a.d.g.orders));
  await waitFor(a, 1_500);
  const late = a.act({ t: "serve", o: 3, q: 100, at: 900 }, old);
  old.served.pop();
  await a.until(() => a.confirmed >= late, 2_000);
  check(name, "a late message from the first match is refused", a.matches[0]!.refusals.concat(a.d.refusals).some((r) => r.n === late && r.no === "old"));
  await a.until(() => a.over, 25_000);
  await b.until(() => b.over, 2_000);
  await sleep(500);
  pranks += await agree(name, a, b, 1);
  check(name, "there were enough pranks for these checks to mean something", pranks >= 6, `${pranks} in two matches`);
  const p = await peek(a.code), burgers = a.matches.reduce((s, d) => s + d.res!.serves[0] + d.res!.serves[1], 0);
  if (a.o.twice) check(name, "messages that arrive twice count once", p.stat.in.serve > burgers + 8, `${p.stat.in.serve} serve messages came in, ${burgers} burgers were counted`);
  const med = (x: number[]) => [...x].sort((q, r) => q - r)[Math.floor(x.length / 2)] ?? 0;
  table.push(`${name.padEnd(7)} rtt median ${med([...a.rtts, ...b.rtts]).toFixed(0)} ms, bell to confirmation median ${med([...a.acks, ...b.acks]).toFixed(0)} ms, rows written in two matches ${p.stat.puts + p.stat.alarms}, copy of the state at most ${serialize(mid.state).length} B of 16384`);

  // leaving
  b.leave();
  await a.until(() => !a.friend, 2_000);
  check(name, "when one leaves, his place is free and the room stays open", !a.friend && a.ws);
  a.leave();
  await sleep(400);
  const empty = await peek(a.code);
  check(name, "when both have left, nothing about them is left", same(empty.state.seats, [null, null]) && same(empty.stored.room.kept, [0, 0]) && !JSON.stringify(empty.stored).includes(a.token), empty.state.seats);
  await sound(name, a.code);
  if (rtt === 40) {
    await sleep(5_300);
    const gone = await peek(a.code);
    check(name, "after its time the room is gone and the storage is empty", gone.state === null && same(gone.stored, {}) && gone.alarm === null);
    check(name, "the old code leads nowhere", (await knock(a.code, { token: a.token })).status === 404);
  }
  a.stop(); b.stop();
}

/** The machine under the room disappears in the middle of a match. */
export async function crash(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 10_000 } }), new Line(40), new Line(150), { auto: true });
  await waitFor(a, 5_000);
  const first = a.d.m;
  await fetch(`${base}/test/${a.code}/crash`);
  await a.until(() => a.over && b.over && together(a, b), 6_000);
  check("restart", "the match does not count, and both are in the lobby of the same room again, each in his place", a.over === "void" && b.over === "void" && together(a, b) && a.room!.ph === "lobby" && a.you !== b.you, `${[a, b].map((x) => x.outages.map((y) => y.toFixed(0))).join(" and ")} ms without a line`);
  a.ready(); b.ready();
  await a.until(() => a.matches.length === 2 && a.over, 20_000);
  await b.until(() => b.matches.length === 2 && b.over, 2_000);
  await sleep(300);
  const sent = [a, b].sort((x, y) => x.you - y.you).map((x) => counted(x.d));
  check("restart", "the next match is clean and has a new number", a.matches.length === 2 && a.d.m > first && a.d.res && same(a.d.res, b.d.res) && same(a.d.res.serves, sent), { ...a.d.res, sent });
  await sound("restart", a.code);
  a.stop(); b.stop();
}
/** The last second: what counts is when the bell was rung, not when the message arrives. */
export async function lastBell(): Promise<void> {
  const D = 6_000;
  const [a, b] = await pair(tune({ match: { length: D, highTide: 5_000, knockoutFrom: D } }), new Line(300, 10), new Line(40, 4));
  void waitFor(b, D - 3_000).then(() => { b.o.line.dead = true; });
  void waitFor(b, D + 300).then(() => { b.o.line.dead = false; });
  await Promise.all([waitFor(a, D - 60).then(() => serve(a, 0, 90, D - 60)), waitFor(b, D - 600).then(() => serve(b, 0, 90, D - 600))]);
  const after = serve(a, 1, 90, D + 40);
  await a.until(() => a.over, 8_000);
  await b.until(() => b.over, 1_000);
  check("bell", "a burger rung 60 ms before the end counts, even over a 300 ms line, and so does one from the tunnel", same(a.d.res?.serves, [1, 1]) && same(a.d.res, b.d.res), `result ${((a.at() - D) / 1000).toFixed(1)} s after the bell`);
  check("bell", "one rung 40 ms after the end does not", a.d.refusals.some((r) => r.n === after && r.no === "late"), a.d.refusals);
  a.stop(); b.stop();
}
/** At the final bell the wave eats what lies on both boards. The burger over the slow line comes long after the other phone has said that all is done. */
export async function lastBite(): Promise<void> {
  const D = 6_000, [a, b] = await pair(tune({ match: { length: D, highTide: 5_000, knockoutFrom: D } }), new Line(600, 10), new Line(40, 4));
  await waitFor(b, D - 700);
  serve(b, 0, 80);
  await Promise.all([waitFor(a, D - 40).then(() => serve(a, 0, 100, D)), waitFor(b, D - 40).then(() => serve(b, 1, 60, D))]);
  await a.until(() => a.over && b.over, 4_000);
  const r = a.d.res, log = (await peek(a.code)).stat.log.filter((e: any) => e.ev === "tide" || e.ev === "end");
  check("bell", "what lies on both boards at the final bell counts, however late it is heard of", same(r?.serves, a.you === 0 ? [1, 2] : [2, 1]) && r!.why === "time" && same(r, b.d.res) && !a.d.refusals.length && !b.d.refusals.length, r);
  check("bell", "if it turns the match, the headline says so", r?.w === a.you && same(r.head, { k: "last", n: 1, s: a.you }), r?.head);
  check("bell", "right after the last burger the room gives its verdict", log.length === 4 && log[3].at - log[2].at < 100, log.map((e: any) => e.at - log[0].at));
  a.stop(); b.stop();
}
