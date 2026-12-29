// "npm run live": a look at the server that is out there, right after a deployment. Two phones without a screen meet in a real room, hear the bell and leave;
// the pages are there, the doors of the test build are not. "npm run live -- match" also measures the way there and back and plays a whole match with a tunnel and a line
// that breaks; "npm run live -- http://127.0.0.1:8787" looks at another server.
import { Bot, Line, counted, sleep, type Match } from "./bot.ts";
import { config, settings } from "./ready.ts";

const args = process.argv.slice(2), base = args.find((x) => x.startsWith("http")) ?? `https://${settings().domain}`, team = `${config.vars.TEAM_ID}.${config.vars.BUNDLE_ID}`;
let bad = 0;
const say = (what: string, ok: unknown, detail: unknown = "") => { if (!ok) bad++; console.log(`${ok ? "ok  " : "FAIL"} ${what}  ${typeof detail === "string" ? detail : JSON.stringify(detail)}`); };
const get = async (path: string) => { const r = await fetch(base + path, { redirect: "manual" }); return { status: r.status, type: r.headers.get("content-type") ?? "", text: await r.text() }; };

for (const path of ["/", "/r/482913", "/privacy", "/support"]) for (const [l, lang] of [["zh", "zh-Hans"], ["en", "en"]] as const) {
  const r = await get(`${path}?l=${l}`), gaps = r.text.match(/\[[A-Z_]+\]/g) ?? [];
  say(`${path} in ${lang}`, r.status === 200 && r.text.includes(`lang="${lang}"`) && r.text.includes(`content="${base}/og.jpg"`) && !gaps.length, gaps.length ? gaps : r.status);
}
const link = await get("/.well-known/apple-app-site-association"), picture = await fetch(`${base}/og.jpg`), door = await get("/test/482913/peek");
say("links belong to the app", link.status === 200 && link.type.startsWith("application/json") && link.text.includes(`"${team}"`), team);
say("the picture for chats", picture.status === 200 && picture.headers.get("content-type") === "image/jpeg", picture.status);
say("no test build", door.status === 404 && door.type.startsWith("text/html"), door.status);

const isMatch = args.includes("match"), sorted = (list: number[]) => [...list].sort((x, y) => x - y), part = (list: number[], share: number) => `${sorted(list)[Math.floor(share * (list.length - 1))]?.toFixed(0)} ms`;
const [a, b] = [0, 1].map((ch) => new Bot({ base, ip: "", line: new Line(0), ch, auto: isMatch, cook: [6_000, 12_000] })) as [Bot, Bot]; // a burger takes as long as in a real kitchen
try {
  await a.open();
  await a.join();
  say("two phones meet in a room", await b.join(a.code), a.code);
  a.ready(); b.ready();
  await a.until(() => a.isPlaying && b.isPlaying, 5_000);
  for (let i = 0; i < 100 && !(a.isPlaying && a.at() > 1_000); i++) await sleep(100);
  say("they hear the bell and stay connected", a.isPlaying && b.isPlaying && a.at() > 1_000 && a.friend?.on && b.friend?.on && Math.abs(a.server() - b.server()) < 200, `there and back ${part([...a.rtts, ...b.rtts], 0.5)}`);
  if (isMatch) await wholeMatch();
  a.leave(); b.leave();
} catch (e) { say("two phones meet in a room", false, String(e)); }
a.stop(); b.stop();

/** A hundred pings, a tunnel of six seconds for one phone, a broken socket for the other one, a last bite for both; at the end they have to agree on everything.
 *  In a second match one of them gives up, and both stay in the room. Then he looks at another app, and the wish for a third match has to wait for him. */
async function wholeMatch(): Promise<void> {
  a.rtts = [];
  for (let i = 0; i < 100; i++) { a.push({ t: "ping", c: Math.round(a.now()) }); await sleep(100); }
  await a.until(() => a.rtts.length >= 100, 2_000);
  say("100 pings", a.rtts.length >= 100, `half of them within ${part(a.rtts, 0.5)}, 95 of 100 within ${part(a.rtts, 0.95)}, the slowest ${part(a.rtts, 1)}`);
  await sleep(40_000 - a.at());
  a.o.line.dead = true; await sleep(6_000); a.o.line.dead = false;
  say("a phone comes out of a tunnel", await a.until(() => a.ws && a.synced, 8_000) && a.isPlaying, `after 6 s in it ${((a.outages.at(-1) ?? 0) / 1000).toFixed(1)} s without the room`);
  await sleep(90_000 - b.at());
  b.ws?.terminate();
  say("a broken line is mended", await b.until(() => b.outages.length, 8_000) && b.isPlaying, `${((b.outages.at(-1) ?? 0) / 1000).toFixed(1)} s`);
  const bell = a.d.g.dur, isWhole = !(await a.until(() => a.over || a.at() >= bell - 6, 130_000)) || !a.over;
  if (isWhole) for (const x of [a, b]) x.act({ t: "serve", o: x.d.next++, q: 90, at: bell });
  await a.until(() => a.over && b.over, 5_000);
  const ends = [a, b].map((x) => x.d) as [Match, Match], r = ends[0].res, eaten = [a, b].sort((x, y) => x.you - y.you).map((x) => counted(x.d));
  say("both have the same result", r && JSON.stringify(r) === JSON.stringify(ends[1].res), r);
  say("every burger was counted once", JSON.stringify(eaten) === JSON.stringify(r?.serves), eaten);
  if (isWhole) say("what lies on both boards at the final bell counts", ends.every((d) => !d.refusals.some((x) => x.n === d.served.at(-1)!.n)) && r?.why === "time", ends.map((d) => d.served.at(-1)));
  say("no prank was shown twice", ends.every((d) => [...d.shown.values()].every((x) => x.length === 1)), `${ends.map((d) => d.shown.size).join(" and ")} seen, landed ${r?.landed}${ends.map((d) => [...d.shown].filter(([, x]) => x.length > 1).map(([p, x]) => ` ${p}: ${x.length} times`)).join("")}`);
  say("the room answers what a phone does", a.acks.length > 5, `half of it within ${part([...a.acks, ...b.acks], 0.5)}, the slowest ${part([...a.acks, ...b.acks], 1)}`);
  a.ready(); b.ready();
  const isOn = await a.until(() => a.matches.length === 2 && b.matches.length === 2 && a.isPlaying && b.isPlaying, 8_000), wins = [...a.room!.wins];
  await sleep(12_000 - a.at());
  b.act({ t: "quit" });
  await a.until(() => a.over && b.over, 5_000);
  const q = a.d.res;
  say("in a second match one gives up, and both stay in the room", isOn && q?.why === "left" && q.gone === b.you && q.w === a.you && a.friend?.on && b.friend?.on && a.room!.wins[a.you] === wins[a.you]! + 1, [q, a.room!.wins]);
  b.background();
  await a.until(() => !a.friend?.on, 3_000);
  a.ready();
  await sleep(16_000);
  const isKept = a.room!.seats[a.you]?.rdy;
  b.foreground();
  await b.until(() => b.friend?.on && b.friend.rdy && b.room!.seats[b.you]?.on, 5_000);
  b.ready();
  say("a wish for another match waits for a friend who looks at another app", isKept && (await a.until(() => a.matches.length === 3 && b.matches.length === 3, 5_000)), `16 s, then one tap`);
}
console.log(bad ? `\n${bad} things are wrong at ${base}` : `\nEverything is fine at ${base}`);
process.exit(bad ? 1 : 0);
