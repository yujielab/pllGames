// Everything about coming in, going away, coming back, and about phones that do not behave.
import WebSocket from "ws";
import { CLOSE, makeCode } from "../src/protocol.ts";
import { GOLDEN } from "../src/rules.ts";
import { Bot, Line, sleep } from "./bot.ts";
import { base, bot, check, ip, knock, newToken, pair, peek, same, serve, sound, together, tune, waitFor } from "./kit.ts";
import { start } from "./server.ts";


export async function doors(): Promise<void> {
  const t = tune({ match: { length: 60_000 } }, { times: { keep: 1_500 } }), [a, b] = await pair(t);
  await waitFor(a, 100);
  const from = a.o.ip, wrong = () => { const c = makeCode("9", Math.random); return c === a.code ? "987650" : c; };
  const seen: number[] = [];
  for (let i = 0; i < 8; i++) seen.push((await knock(wrong(), { from })).status);
  check("doors", "wrong codes are refused, and guessing is stopped", seen.slice(0, 6).every((x) => x === 404) && seen[7] === 429, seen);
  const near = await knock(b.code, { from });
  a.background(); a.foreground();
  await a.until(() => a.ws, 2_000);
  check("doors", "after that the same address cannot enter, but a player can still come back into his match", near.status === 429 && a.ws && !a.over, near);
  const lure = await knock(a.code, { query: { re: 1 } }), none = await knock(wrong(), { query: { re: 1 } });
  check("doors", "coming back with an unknown token tells nothing about the room", lure.status === 404 && same(lure, none), lure);
  check("doors", "a code of the wrong form is refused", (await knock("12345")).status === 404 && (await knock("012345")).status === 404 && (await knock("12345678")).status === 404);
  check("doors", "a token of the wrong form is refused", (await knock(a.code, { token: "x" })).status === 400);
  const strange: Record<string, string | number>[] = [{ ch: 9 }, { ch: "" }, { aid: 4 }, { any: 2 }, { seat: 7 }, { seen: "x" }, { rules: "1e3" }, { rules: "" }];
  const odd = await Promise.all(strange.map((query) => knock(a.code, { query })));
  const plain = await fetch(`${base}/v1/rooms/${a.code}/ws?rules=1&ch=0`, { headers: { Authorization: `Bearer ${newToken()}`, "x-test-ip": ip() } });
  check("doors", "nonsense in the address and visits without a WebSocket are refused", odd.every((r) => r.status === 400) && plain.status === 400, [...odd.map((r) => r.status), plain.status]);
  b.leave();
  await a.until(() => !a.friend, 2_000);
  const c = bot();
  check("doors", "after the friend left, another friend can come in", (await c.join(a.code, t)) && c.you === b.you);
  const n1 = bot({ any: true }), n2 = bot({ any: true }), n3 = bot({ ch: 1 });
  await n1.open(t);
  await n1.join(); await n2.join(n1.code, t);
  const first = [n1.room!.seats[0]!.ch, n2.room!.seats[1]!.ch];
  n1.leave();
  await n2.until(() => !n2.friend, 2_000);
  await n3.join(n1.code, t);
  check("doors", "two who have never chosen a cook are not the same one; who has chosen himself gets what he wants", same(first, [0, 1]) && n3.room!.seats[0]!.ch === 1 && n3.room!.seats[1]!.ch === 1, first);
  n2.stop(); n3.stop();
  c.stop(); // his battery is empty, and he takes the iPad: another device, another token
  await a.until(() => a.friend?.on === false, 2_000);
  const early = await knock(a.code), d = bot({ ch: 3 });
  await sleep(1_600);
  check("doors", "in the lobby the place of a phone that is gone is kept for a while, then a newcomer may take it", early.status === 409 && (await d.join(a.code, t)) && (await a.until(() => a.friend?.ch === 3, 1_000)), early);
  check("doors", "the first device is then the third phone", (await knock(a.code, { token: c.token })).status === 409);
  // the same phone on a second connection (Wi-Fi to mobile) replaces the first
  let code = 0;
  d.ws!.on("close", (x) => (code = x));
  d.ws = null;
  await d.join();
  await a.until(() => code, 2_000);
  check("doors", "a second connection of the same phone replaces the first", code === CLOSE.replaced && a.friend?.ch === 3 && a.friend.on, code);
  await sound("doors", a.code);
  a.stop(); b.stop(); d.stop();
}
/** Each app names the version of its rules. Whoever is older has to update; both hear about it, and the room waits for them. The test build knows a "version 2". */
export async function versions(): Promise<void> {
  const t = tune({}, { times: { idle: 30_000 } }), query = (rules: number) => ({ query: { rules } });
  let a = bot();
  const b = bot({ rules: 2, ch: 1 });
  await a.open(t);
  await a.join();
  check("versions", "an app that is too old for this server has to update, one that is too new hears that the server is not ready", (await knock(a.code, query(0))).status === 426 && (await knock(a.code, query(3))).status === 503);
  const old = await fetch(`${base}/v1/rooms?rules=0`, { method: "POST", headers: { "x-test-ip": ip() } });
  check("versions", "the same before a room is opened", old.status === 426 && same(await old.json(), { e: "app_old" }));
  await b.join(a.code, t);
  await a.until(() => a.room!.knock, 1_000);
  check("versions", "a friend with a newer app stays outside, and the one who waits hears that he has to update", b.refused?.status === 412 && a.room!.knock === 1, b.refused);
  a.background();
  await sleep(200);
  check("versions", "as soon as he has gone to do so, the friend gets in and keeps the place for him", (await b.join(a.code, t)) && b.friend?.on === false && b.you === 1 && !b.room!.knock, b.room?.knock);
  a.foreground();
  await b.until(() => b.room!.knock === -1 && a.refused, 2_000);
  check("versions", "when he comes back without the update, both hear it", a.refused?.status === 426 && b.room!.knock === -1, a.refused);
  a = a.reborn();
  a.o.rules = 2;
  await a.join();
  await b.until(() => together(a, b), 1_000);
  check("versions", "with the update he gets his own place, and the remark is gone", a.you === 0 && together(a, b) && b.room!.knock === undefined);
  a.leave(); b.leave();
  await sleep(200);
  const c = bot();
  check("versions", "an empty room takes whoever comes", await c.join(a.code, t));
  await sound("versions", a.code);
  for (const x of [a, b, c]) x.stop();
}
/** A place is kept for the one who had it, by his ticket: code, place and token. */
export async function tickets(): Promise<void> {
  const t = tune({}, { times: { idle: 30_000 } });
  let a = bot({ ch: 2 });
  const b = bot({ ch: 1 });
  await a.open(t);
  await a.join();
  a = a.reborn(); // WeChat needed the memory, so the system has closed the game
  await b.join(a.code, t);
  check("ticket", "the friend comes in while the first one is in another app: he sees that the place is taken", b.you === 1 && b.friend?.on === false && (await knock(a.code)).status === 409);
  await a.join();
  await b.until(() => together(a, b), 1_000);
  check("ticket", "after a new start of the app the ticket leads back to the own place", a.you === 0 && together(a, b) && b.friend?.ch === 2);
  a.ready(); b.ready();
  await a.until(() => a.isPlaying, 2_000);
  await waitFor(a, 700);
  serve(a, 0);
  await a.until(() => a.d.tides.length, 1_000);
  a = a.reborn();
  await b.until(() => !b.friend!.on, 1_000);
  await a.join();
  check("ticket", "the same in the middle of a match: everything is still there", a.isPlaying && a.d.g.serves[a.you] === 1 && a.d.g.next[a.you] === 1 && a.d.m === b.d.m && a.room!.n === 1, a.d.g.serves);
  serve(a, 1);
  await a.until(() => a.d.tides.length, 1_000);
  check("ticket", "and the next burger counts", a.d.g.serves[a.you] === 2 && !a.d.refusals.length, a.d.refusals);
  a.background(); b.background();
  await sleep(200);
  await fetch(`${base}/test/${a.code}/crash`); // the room forgets who had which place, but not that both are taken
  const forgotten = await peek(a.code), x = b.reborn(), y = a.reborn();
  await x.join();
  await y.join();
  await x.until(() => together(x, y), 1_000);
  check("ticket", "even when the room has lost its memory everybody gets his own place back", same(forgotten.state.seats.map((s: any) => s.tok), ["", ""]) && x.you === 1 && y.you === 0 && together(x, y), [x.you, y.you]);
  await sound("ticket", a.code);
  for (const z of [a, b, x, y]) z.stop();
}
export async function expiry(): Promise<void> {
  const a = bot({ mute: true }), t = tune({}, { times: { idle: 1_500, quiet: 100_000 } });
  await a.open(t);
  await a.join();
  await sleep(3_500);
  check("expiry", "a room stays open as long as somebody is in it", a.ws && !a.closed);
  a.background();
  await sleep(2_500);
  const p = await peek(a.code);
  check("expiry", "after its time without anybody the room is gone, storage and alarm too", p.state === null && same(p.stored, {}) && p.alarm === null && (await knock(a.code)).status === 404, { stored: p.stored, alarm: p.alarm });
  // later that day both tap "last room" at the same moment
  const c = bot(), d = bot({ ch: 1 });
  for (const x of [c, d]) { x.make = 1; x.code = a.code; }
  await Promise.all([c.join(), d.join()]);
  await c.until(() => c.room && d.room && together(c, d), 2_000);
  const q = await peek(a.code);
  check("expiry", "a link or the last room opens the same number again, and both meet there", together(c, d) && c.you !== d.you && q.stored.room.code === a.code);
  a.stop(); c.stop(); d.stop();
}
/** The first one goes to the chat app to send the code. Nobody is connected, so the room forgets everything but its number and that his place is taken. */
export async function invite(): Promise<void> {
  const a = bot({ ch: 2 }), b = bot(), t = tune({}, { times: { idle: 30_000 } });
  await a.open(t);
  await a.join();
  a.background();
  const left = Date.now();
  await sleep(12_500);
  const p = await peek(a.code);
  check("invite", "the room waits its full time after the first one has gone to the chat app", p.alarm && Math.abs(p.alarm - left - 30_000) < 1_000 && same(p.stored.room.kept, [1, 0]), `${((p.alarm - left) / 1000).toFixed(1)} s, memory ${p.stat.sockets === 0 ? "was lost" : "was kept"}`);
  await b.join(a.code, t);
  const first = b.friend, third = await knock(a.code);
  check("invite", "two friends tap the link in a group chat: one comes in, the place of the first one is kept", first?.on === false && b.you === 1 && third.status === 409, { first, third: third.status });
  a.foreground();
  await a.until(() => together(a, b), 3_000);
  check("invite", "he comes back to his place", a.you === 0 && b.friend?.ch === 2 && together(a, b));
  a.stop(); b.stop();
}
/** Between two messages the room may fall asleep: its memory is lost, the connections and the copies attached to them stay. */
export async function sleeping(): Promise<void> {
  const quiet = { mute: true }, a = bot(quiet), b = bot({ ...quiet, ch: 3 }), t = tune({ match: { length: 26_000, serveGap: 300 } }, { times: { quiet: 100_000, silent: 14_000 } });
  await a.open(t);
  await a.join();
  await b.join(a.code, t);
  a.push({ t: "pick", ch: 2, aid: 1 });
  await sleep(12_500);
  const p = await peek(a.code);
  check("sleep", "after a nap the room still knows both players", p.stat.sockets === 0 && same(p.state.seats.map((x: any) => [x.ch, x.aid]), [[2, 0], [3, 0]]), `memory was ${p.stat.sockets === 0 ? "rebuilt from the copies" : "kept, no nap"}`);
  b.background();
  const told = await a.until(() => !a.friend!.on, 2_000);
  check("sleep", "when one goes, the other one is told", told && a.friend?.off === 1 && a.friend.ch === 3, a.friend);
  b.foreground();
  await a.until(() => together(a, b), 2_000);
  a.ready();
  await b.until(() => b.friend!.rdy, 1_000);
  b.push({ t: "pick", ch: 1, aid: 0 });
  await a.until(() => a.friend!.ch === 1, 1_000);
  check("sleep", "when one takes another cook, only he has to say \"ready\" again", a.room!.seats[a.you]!.rdy && !a.friend!.rdy && !a.isPlaying);
  b.ready();
  await a.until(() => a.isPlaying && b.isPlaying, 2_000);
  await waitFor(a, 700);
  serve(a, 0);
  await a.until(() => a.d.tides.length, 1_000);
  await sleep(12_500); // both keep silent in the middle of a match
  const mid = await peek(a.code), before = a.d.g.tide;
  serve(b, 0);
  await a.until(() => a.d.tides.length === 2, 1_000);
  check("sleep", "a nap in the middle of a match changes nothing either", mid.stat.sockets === 0 && a.d.tides.length === 2 && before !== 0 && same(a.d.g.serves, [1, 1]) && a.outages.length === 0, { sockets: mid.stat.sockets, serves: a.d.g.serves });
  await a.until(() => a.over && b.over, 16_000);
  check("sleep", "and it ends with the same result for both", a.d.res && same(a.d.res, b.d.res), a.d.res);
  await sound("sleep", a.code);
  a.stop(); b.stop();
}

// ---------------------------------------------------------------- rude and broken phones

/** Unfair actions: too fast, wrong order, no full float, somebody else's prank, from the future. The honest ones count. */
export async function cheats(): Promise<void> {
  const [a, b] = await pair(tune({ match: { serveGap: 2_500, firstServe: 1_000 }, golden: { from: 5_000, to: 5_000 } }));
  await waitFor(a, 300);
  const no: Record<string, string | undefined> = {};
  const say = async (name: string, act: Parameters<Bot["act"]>[0]) => { const n = a.act(act); await a.until(() => a.confirmed >= n, 1_000); no[name] = a.d.refusals.find((r) => r.n === n)?.no; };
  await say("before anybody can have cooked", { t: "serve", o: 0, q: 100, at: 300 });
  check("cheats", "a burger that nobody can have cooked is empty: no push, nothing for the floats", a.d.tides.length === 1 && a.d.tides[0]!.q === 0 && a.d.g.tide === 0 && same(a.d.g.fill[a.you], [25, 25]), a.d.tides[0]);
  await waitFor(a, 2_900);
  await say("honest", { t: "serve", o: 1, q: 100, at: Math.round(a.at()) });
  const tide = a.d.g.tide;
  await say("next one from the future", { t: "serve", o: 2, q: 100, at: 9_000 });
  check("cheats", "a bell from the future rings now, so this one was too fast too", tide !== 0 && a.d.g.tide === tide && a.d.g.serves[a.you] === 3, a.d.tides.map((x) => x.q));
  await say("order skipped", { t: "serve", o: 5, q: 100, at: Math.round(a.at()) });
  await say("order served before", { t: "serve", o: 0, q: 100, at: Math.round(a.at()) });
  await say("golden order before it was called", { t: "serve", o: GOLDEN, q: 100, at: Math.round(a.at()) });
  await say("after the end", { t: "serve", o: 3, q: 100, at: 14_001 });
  await say("prank without a full float", { t: "prank", i: 1 });
  await say("answer to a prank that does not exist", { t: "parry", p: 77, r: 1 });
  await say("done long before the final bell", { t: "done" });
  check("cheats", "unfair actions are refused and change nothing", same(Object.values(no).map((x) => x ?? "ok"), ["ok", "ok", "ok", "order", "order", "order", "late", "none", "none", "fast"]) && a.d.g.tide === tide && a.d.tides.length === 3 && !a.over, no);
  await sound("cheats", a.code);
  a.stop(); b.stop();
}
/** Bytes that no phone of ours would ever send. */
export async function attacks(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 60_000, highTide: 50_000 } }));
  await waitFor(a, 600);
  const rude: [string, string | Buffer][] = [
    ["no JSON", "hello"], ["empty", ""], ["a number", "1"], ["null", "null"], ["a list", "[]"], ["an unknown word", '{"t":"win"}'], ["half a message", '{"t":"serve","n":1}'],
    ["wrong types", '{"t":"serve","n":"1","m":{},"o":[],"q":true,"at":null}'], ["negative", '{"t":"ping","c":-1}'], ["fractions", '{"t":"pose","c":1,"a":0.5,"b":0,"g":0}'], ["huge numbers", '{"t":"pose","c":1e300,"a":0,"b":0,"g":0}'],
    ["a seat that is not mine", '{"t":"serve","seat":1}'], ["a prototype", '{"__proto__":{"t":"bye"}}'], ["four kilobytes", JSON.stringify({ t: "ping", c: 1, x: "x".repeat(4_000) })], ["one megabyte", "x".repeat(1_000_000)], ["binary", Buffer.from([0, 255, 1, 2])],
  ];
  const said: (number | null)[] = [];
  for (const [, m] of rude) {
    b.closed = null;
    b.ws!.send(m);
    await b.until(() => b.closed, 2_000);
    said.push(b.closed);
    await b.until(() => b.ws && b.room, 4_000);
    await sleep(60);
  }
  check("attacks", "a message of the wrong form closes only its own line, and the phone may come back", said.every((c) => c === CLOSE.bad) && a.outages.length === 0 && together(a, b), rude.map(([k], i) => (said[i] === CLOSE.bad ? "" : `${k}: ${said[i]}`)).join(""));
  b.closed = null;
  for (let i = 0; i < 60; i++) b.ws!.send(JSON.stringify({ t: "ping", c: i }));
  await b.until(() => b.closed, 2_000);
  check("attacks", "a flood closes only its own line", b.closed === CLOSE.fast && a.outages.length === 0, b.closed);
  await b.until(() => b.ws && together(a, b), 6_000);

  // the same number twice, a number left out, somebody else's match
  await waitFor(b, Math.max(b.at() + 400, 600));
  const n = serve(b, 0), text = JSON.stringify(b.d.queue[0] ?? { t: "serve", n, m: b.d.m, o: 0, q: 95, at: 1 });
  await b.until(() => b.confirmed >= n, 2_000);
  await a.until(() => a.d.tides.length > 0, 2_000); // the friend hears of it on a line of his own
  const tide = a.d.g.tide, count = a.d.tides.length;
  for (let i = 0; i < 5; i++) b.ws!.send(text);
  b.ws!.send(JSON.stringify({ ...JSON.parse(text), q: 100, o: 1 })); // an old number with new contents
  await sleep(300);
  check("attacks", "a repeated number changes nothing, whatever stands behind it", a.d.g.tide === tide && a.d.tides.length === count && tide !== 0, { tide, count });
  b.closed = null;
  b.ws!.send(JSON.stringify({ t: "serve", n: n + 5, m: b.d.m, o: 1, q: 100, at: 3_000 }));
  await b.until(() => b.closed, 1_000);
  check("attacks", "a number left out closes the line instead of losing an action", b.closed === CLOSE.bad && a.d.g.tide === tide);
  await b.until(() => b.ws && together(a, b), 4_000);
  await sleep(200);
  serve(b, 1);
  await a.until(() => a.d.tides.length === count + 1, 1_500);
  check("attacks", "after all that the match goes on as if nothing had happened", a.d.tides.length === count + 1 && a.isPlaying && b.isPlaying, a.d.g.serves);

  // strangers at the door, and somebody who comes in thirty times at once with the ticket of a player
  await Promise.all(Array.from({ length: 60 }, () => knock(a.code, { from: "10.8.8.8" })));
  const storm = await Promise.all(Array.from({ length: 30 }, (_, i) => knock(a.code, { token: b.token, from: `10.8.9.${i}` }))), c = b.reborn();
  await c.join();
  await a.until(() => together(a, c), 2_000);
  check("attacks", "strangers at the door and the same ticket thirty times at once do not disturb the friend", storm.every((x) => x.status === 101) && a.outages.length === 0 && together(a, c) && a.isPlaying && c.isPlaying && c.you === b.you);
  await sound("attacks", a.code);
  a.stop(); b.stop(); c.stop();
}
/** What a silent or half-dead connection may do to a room: nothing. */
export async function slowReader(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 20_000 } }), undefined, undefined, { auto: true });
  await waitFor(a, 1_000);
  (b.ws as any)._socket.pause(); // takes nothing from the line any more, but does not close it
  b.o.mute = true;
  await waitFor(a, 5_000);
  const alive = a.d.tides.length;
  await waitFor(a, 8_000);
  check("attacks", "a phone that stops reading does not hold up the other one", a.d.tides.length > alive && a.outages.length === 0, { alive, now: a.d.tides.length });
  a.stop(); b.stop();
}

/** The same code as it would be delivered: no test doors, no changed times, no invented addresses. */
export async function production(): Promise<void> {
  const real = await start("__TEST__:false");
  try {
    const a = bot({ base: real.base, ip: "1", line: new Line(20) }), b = bot({ base: real.base, ip: "2", line: new Line(20) });
    await a.open();
    const minute = Math.floor(Date.now() / 60_000);
    await a.join();
    await b.join(a.code);
    a.ready(); b.ready();
    await a.until(() => a.isPlaying, 3_000);
    const g = a.room!.g, now = a.room!.now, code = a.code;
    const door = await Promise.all([`/test/${code}/peek`, `/test/${code}/crash`, `/tune/%7B%7D/v1/hello`].map((p) => fetch(real.base + p)));
    const post = await fetch(`${real.base}/tune/%7B%7D/v1/rooms?rules=1`, { method: "POST" });
    const sub = await new Promise<number>((done) => { const ws = new WebSocket(`${real.base.replace("http", "ws")}/v1/rooms/${code}/ws?rules=1&ch=0`, ["cuven", newToken()]); ws.on("open", () => done(101)); ws.on("unexpected-response", (_q, r) => done(r.statusCode ?? 0)); ws.on("error", () => {}); });
    check("delivery", "the delivered build has the real times and no test doors", g?.dur === 180_000 && g.at - now >= 4_400 && door.every((r) => r.status === 404) && post.status === 405 && sub === 400 && !door[0]!.headers.has("access-control-allow-origin"), { dur: g?.dur, doors: door.map((r) => r.status), post: post.status, sub });
    const left = 60_000 - (Date.now() % 60_000); // the local limiter counts by the minute of the clock: all tries have to be in the same one
    if (left < 15_000) await sleep(left + 200);
    let opened = Math.floor(Date.now() / 60_000) === minute ? 1 : 0;
    for (let i = 0; i < 22; i++) opened += await bot({ base: real.base, ip: `10.9.9.${i}` }).open().then(() => 1, () => 0);
    check("delivery", "one address opens at most 20 rooms a minute, whatever it claims to be", opened === 20, opened);
    a.stop(); b.stop();
  } finally { await real.stop(); }
}

