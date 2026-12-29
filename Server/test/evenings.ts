// What stays between two matches: score, lucky ducks, the pile on the loser's head, teasing. And pranks that meet in the air.
import type { Bot } from "./bot.ts";
import { Line } from "./bot.ts";
import { bot, check, knock, pair, peek, same, serve, sleep, sound, together, tune, waitFor } from "./kit.ts";

/** Matches of two and a half seconds, in which one burger decides. */
const QUICK = tune({ match: { length: 2_500, countdown: 300, curtain: 100, highTide: 2_400, knockoutFrom: 1_000, firstServe: 100, serveGap: 50 }, golden: { from: 2_400, to: 2_400 } }, { times: { hat: 1_200, slow: 300, idle: 30_000 } });
const TOPPINGS = /^[LTOPCE]{3}$/;

/** Both want a match, one of them (or nobody) wins it with the better of two burgers, and everybody waits for the result. */
async function play(a: Bot, b: Bot, winner?: Bot, weak = 75): Promise<void> {
  const n = a.matches.length + 1;
  a.ready(); b.ready();
  await a.until(() => a.matches.length === n && b.isPlaying, 3_000);
  await waitFor(a, 400);
  if (winner) { serve(winner === a ? b : a, 0, weak); await sleep(120); serve(winner, 0); }
  await a.until(() => a.over && b.over, 5_000);
}
export async function evening(): Promise<void> {
  const a = bot(), b = bot({ ch: 1, aid: 3 }), pile = () => a.room!.pile, offer = () => a.room!.offer, wins = () => a.room!.wins, both = () => same({ ...a.room, you: 0, n: 0 }, { ...b.room, you: 0, n: 0 });
  const ducks = (x: Bot) => { const p = x.room!.seats[x.you]!; return [p.pond, p.aid]; }, begins = () => a.d.g.fill.findIndex((f) => same(f, [50, 0]));
  await a.open(QUICK); await a.join(); await b.join(a.code, QUICK);
  const heads: (string | undefined)[] = [], head = () => heads.push(a.d.res?.head?.k);

  await play(a, b, a); head();
  check("evening", "a win counts, and only the winner is asked what the loser gets on his head", same(wins(), [1, 0]) && !pile() && offer()?.by === a.you && TOPPINGS.test(offer()!.of) && new Set(offer()!.of).size === 3 && both(), offer());
  check("evening", "a defeat among equals brings no duck", same([a, b].map(ducks), [[0, 0], [0, 0]]));
  const three = offer()!.of;
  b.push({ t: "hat", m: b.room!.m, i: 0 });
  a.push({ t: "hat", m: a.room!.m - 1, i: 0 });
  await sleep(150);
  check("evening", "the loser cannot choose for himself, and a choice for another match does not count", !pile() && offer()?.of === three);
  a.push({ t: "hat", m: a.room!.m, i: 2 });
  await a.until(pile, 1_000);
  await b.until(() => b.room!.pile, 1_000);
  check("evening", "what the winner has chosen lands on the head of the loser, on both phones", same(pile(), { seat: b.you, of: three[2] }) && !offer() && both(), pile());

  await play(a, b, a, 65); head();
  const next = offer()!.of, t = performance.now();
  check("evening", "the second layer is another one", TOPPINGS.test(next) && !next.includes(three[2]!) && same(pile(), { seat: b.you, of: three[2] }), { pile: pile(), next });
  await a.until(() => !offer(), 7_000);
  const late = performance.now() - t;
  check("evening", "when the time is up the gull chooses", pile()?.of.length === 2 && pile()!.of[0] === three[2] && next.includes(pile()!.of[1]!) && late > 1_300, `after ${(late / 1000).toFixed(1)} s`);
  check("evening", "whose friend cooks much better may take two ducks, but wears none by himself", same([a, b].map(ducks), [[0, 0], [2, 0]]), [a, b].map(ducks));
  a.ready();
  await b.until(() => b.friend?.rdy, 1_000);
  b.push({ t: "pick", ch: 1, aid: 2 });
  a.push({ t: "pick", ch: 0, aid: 3 });
  await a.until(() => a.friend?.aid === 2, 1_000);
  await sleep(150);
  check("evening", "he takes two, his friend sees it and stays ready; nobody gets more than there are for him", b.room!.seats[b.you]!.aid === 2 && a.room!.seats[a.you]!.aid === 0 && a.room!.seats[a.you]!.rdy && both(), a.room!.seats);

  await play(a, b, a); head();
  check("evening", "the third layer is the lid, without a question", same(pile()?.seat, b.you) && /^[LTOPCE]{2}\^$/.test(pile()!.of) && !offer() && same(wins(), [3, 0]), pile());
  check("evening", "one defeat with two ducks brings no third one", same(ducks(b), [2, 2]), ducks(b));

  await play(a, b, a); head();
  check("evening", "after a match as a burger the pile is gone and a new one begins", !pile() && offer()?.by === a.you && same(wins(), [4, 0]), { pile: pile(), offer: offer() });
  check("evening", "a second defeat with two ducks does", same(ducks(b), [3, 2]), ducks(b));
  a.ready();
  await b.until(() => b.friend?.rdy, 1_000);
  check("evening", "wanting to go on does not give the choice away", offer()?.by === a.you && !pile());
  await play(a, b, a); head();
  await play(a, b, a); head();
  check("evening", "the lid does not fall twice in a row on the same head: it lands on the gull", same(pile(), { seat: 2, of: "^" }) && !offer() && both(), pile());

  await play(a, b, b); head();
  check("evening", "ducks make a burger stronger", b.d.tides.at(-1)!.push > a.matches[0]!.tides.at(-1)!.push || b.d.g.orders[0]!.length !== a.matches[0]!.g.orders[0]!.length, { with: b.d.tides.at(-1)!.push, without: a.matches[0]!.tides.at(-1)!.push });
  check("evening", "then a new pile begins, for the other head", !pile() && offer()?.by === b.you && same(wins(), [6, 1]), { pile: pile(), offer: offer() });
  check("evening", "a win takes a duck away", same(ducks(b), [2, 2]), ducks(b));

  const m = a.d.m, asked = offer()!.of;
  a.ready(); b.ready();
  await a.until(() => a.d.m !== m && b.d.m !== m, 3_000);
  const crown = pile();
  check("evening", "whoever has lost begins the next match with a float that is half full", begins() === a.you && same(a.d.g.fill[b.you], [25, 25]), a.d.g.fill);
  check("evening", "both go on before the winner has chosen: the gull has chosen when the match begins", crown?.seat === a.you && asked.includes(crown.of) && crown.of.length === 1 && !offer() && a.isPlaying, crown);
  await a.until(() => a.over && b.over, 5_000); head();
  check("evening", "a draw changes nothing", a.d.res!.w === -1 && same(wins(), [6, 1]) && same(pile(), crown) && !offer() && b.room!.seats[b.you]!.pond === 2);
  check("evening", "every match that was played to its end has a headline, and none but the total is told twice in three", heads.every((k, i) => k && (k === "total" || !heads.slice(Math.max(0, i - 2), i).includes(k))), heads);

  // he leaves and comes back, then somebody else comes
  b.leave();
  await a.until(() => !a.friend, 1_000);
  const c = b.reborn();
  await c.join();
  await a.until(() => a.friend, 1_000);
  check("evening", "who comes back with his ticket goes on with his evening", same(c.room!.wins, [6, 1]) && same(c.room!.pile, crown) && c.room!.seats[c.you]!.pond === 2 && c.you === b.you, c.room!.wins);
  c.leave();
  await a.until(() => !a.friend, 1_000);
  const d = bot({ ch: 3 });
  await d.join(a.code, QUICK);
  await a.until(() => a.friend, 1_000);
  check("evening", "with somebody else a new evening begins", same(d.room!.wins, [0, 0]) && !d.room!.pile && d.room!.seats[d.you]!.pond === 0 && same(a.room!.wins, [0, 0]) && !a.room!.pile, d.room);

  // giving up
  const last = a.d.m;
  a.ready(); d.ready();
  await a.until(() => a.d.m !== last && a.isPlaying, 3_000);
  check("evening", "the newcomer begins", begins() === d.you, a.d.g.fill);
  await waitFor(a, 300);
  d.leave();
  await a.until(() => a.over, 2_000);
  check("evening", "giving up costs the point and nothing else", a.d.res!.why === "left" && same(a.room!.wins, [1, 0]) && !a.room!.offer && !a.room!.pile && !a.d.res!.head, a.d.res);
  await sound("evening", a.code);
  a.stop(); b.stop(); c.stop(); d.stop();
}
/** The machine under the room is another one, and nobody was connected: the evening goes on where it stood. */
export async function later(): Promise<void> {
  const [a, b] = await pair(QUICK);
  await waitFor(a, 400);
  serve(b, 0);
  await a.until(() => a.over && b.over, 5_000);
  b.push({ t: "hat", m: b.room!.m, i: 1 });
  await a.until(() => a.room!.pile, 1_000);
  const before = a.room!.pile;
  a.background(); b.background();
  await sleep(300);
  await fetch(`${a.o.base}/test/${a.code}/crash`);
  const stored = (await peek(a.code)).stored.room;
  a.foreground();
  await a.until(() => a.ws && a.synced, 5_000);
  b.foreground();
  await b.until(() => b.ws && together(a, b), 5_000);
  check("evening", "score and pile are still there when the room has forgotten the players", same(a.room!.wins, [0, 1]) && same(a.room!.pile, before) && same(b.room!.wins, [0, 1]) && a.you === 0 && b.you === 1, a.room);
  check("evening", "what is stored about it are a few numbers and letters", !JSON.stringify(stored).includes(a.token) && !JSON.stringify(stored).includes(b.token), stored);
  const stranger = await knock(a.code);
  check("evening", "a third one is refused as ever", stranger.status === 409);
  await sound("evening", a.code);
  a.stop(); b.stop();
}
/** Making faces goes to the friend, and only between two matches. */
export async function teasing(): Promise<void> {
  const a = bot(), b = bot({ ch: 1, line: new Line(150) });
  await a.open(QUICK); await a.join(); await b.join(a.code, QUICK);
  for (const k of [0, 1, 2, 3]) { a.push({ t: "tease", k }); await sleep(500); }
  b.push({ t: "tease", k: 3 });
  await b.until(() => b.faces.length === 4, 2_000);
  await a.until(() => a.faces.length, 2_000);
  check("teasing", "faces and pokes arrive on the other phone, in order", same(b.faces, [0, 1, 2, 3]) && same(a.faces, [3]), [a.faces, b.faces]);
  for (let i = 0; i < 30; i++) { a.push({ t: "tease", k: 3 }); await sleep(20); }
  await sleep(800);
  check("teasing", "whoever drums on the glass is shown at most every 0.4 s, and nobody loses his line by that", b.faces.length >= 5 && b.faces.length <= 7 && a.ws, b.faces.length - 4);
  b.faces.length = 4;
  a.ready(); b.ready();
  await a.until(() => a.isPlaying && b.isPlaying, 3_000);
  a.push({ t: "tease", k: 1 });
  await a.until(() => a.over && b.over, 6_000);
  check("teasing", "not during a match", b.faces.length === 4);
  a.push({ t: "tease", k: 2 });
  await b.until(() => b.faces.length === 5, 2_000);
  check("teasing", "but again as soon as the result is there", b.faces.length === 5 && a.ws && b.ws);
  await sleep(500);
  a.faces.length = b.faces.length = 0;
  b.push({ t: "tease", k: 3 });
  await sleep(150);
  a.push({ t: "tease", k: 3 });
  await a.until(() => a.faces.length === 2 && b.faces.length, 2_000);
  await sleep(500);
  a.push({ t: "tease", k: 5 });
  b.push({ t: "tease", k: 3 });
  await a.until(() => a.faces.length === 3 && b.faces.length === 2, 2_000);
  check("teasing", "two pokes at the same moment are a headbutt, and the room tells it to both", same(a.faces, [3, 4, 3]) && same(b.faces, [4, 5]), [a.faces, b.faces]);
  await sound("teasing", a.code);
  a.stop(); b.stop();
}
/** Whoever throws while something is flying at him hits it in the air. */
export async function collide(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 20_000 }, pranks: { gap: 3_000 } }, { only: 2 }), new Line(40), new Line(150));
  await waitFor(a, 600);
  for (const x of [a, b]) for (const o of [0, 1, 2, 3]) { serve(x, o); await sleep(330); }
  await a.until(() => a.d.isFull(0, 0) && a.d.isFull(0, 1) && a.d.isFull(1, 0) && a.d.isFull(1, 1), 3_000);
  a.act({ t: "prank", i: 0 });
  await b.until(() => b.d.air.size, 1_000);
  await sleep(200);
  b.act({ t: "prank", i: 0 });
  await a.until(() => a.d.outs.size === 2 && b.d.outs.size === 2, 2_000);
  await sleep(2_000);
  check("collide", "two pranks meet in the air: both are over, nobody is hit, nobody gets a point", same([...a.d.outs], [[1, [2]], [2, [2]]]) && same([...a.d.outs], [...b.d.outs]) && !a.d.shown.size && !b.d.shown.size && same(a.d.g.landed, [0, 0]), [...a.d.outs]);
  check("collide", "both have used up their float", !a.d.isFull(0, 0) && !a.d.isFull(1, 0) && a.d.isFull(0, 1) && a.d.isFull(1, 1));
  b.act({ t: "prank", i: 1 });
  await a.until(() => a.d.air.size, 1_000);
  await sleep(1_350);
  a.act({ t: "prank", i: 1 }); // too late to meet it: it flies on, and mine sets off
  await a.until(() => a.d.outs.size === 2 && a.d.impact.size === 2 && b.d.impact.size === 2, 8_000);
  check("collide", "with less than 0.6 s to go it is too late: both arrive", same([...a.d.impact.keys()].sort(), [3, 4]) && same([...b.d.impact.keys()].sort(), [3, 4]) && a.d.outs.size === 2, [...a.d.impact.keys()]);
  await sound("collide", a.code);
  a.stop(); b.stop();
}

/** One asks for another match while his friend looks at another app: the wish waits for him, however long that takes. Only whoever is away himself loses his own. */
export async function wish(): Promise<void> {
  const [a, b] = await pair(tune({ match: { length: 6_000, highTide: 5_000, knockoutFrom: 6_000 } }, { times: { blink: 1_000, quiet: 60_000 } }));
  await a.until(() => a.over && b.over, 14_000);
  a.o.mute = b.o.mute = true; // from here on they say only what stands here
  const wants = (x: Bot) => x.room!.seats[x.you]!.rdy, says = (x: Bot, place: number) => x.push({ t: "pose", c: 1, a: place, b: 0, g: 0 });
  const leave = async (...who: Bot[]) => { for (const x of who) x.background(); if (who.length === 1) await a.until(() => !a.friend!.on, 1_000); };
  const back = async (...who: Bot[]) => { const n = who.map((x) => x.rooms.length); for (const x of who) x.foreground(); await a.until(() => who.every((x, i) => x.rooms.length > n[i]!) && together(a, b), 3_000); };

  b.ready();
  await a.until(() => a.friend?.rdy, 1_000);
  await leave(b);
  await sleep(1_200);
  says(a, 9); // any word lets the room look at its watch
  const lost = await a.until(() => !a.friend!.rdy, 1_000);
  await back(b);
  check("wish", "whoever goes away for longer loses his own wish to go on", lost && !wants(b) && !a.friend!.rdy && a.room!.ph === "result");

  a.ready();
  await b.until(() => b.friend?.rdy, 1_000);
  await leave(a, b);
  await sleep(1_500);
  await back(a, b);
  check("wish", "also when both were away", !wants(a) && !b.friend!.rdy);

  await leave(b);
  a.ready();
  await sleep(1_500);
  says(a, 9);
  await sleep(1_500);
  says(a, 10);
  await sleep(200);
  const kept = wants(a), heard = b.heardLast.get("pose")?.length ?? 0;
  await back(b);
  await b.until(() => (b.heardLast.get("pose")?.length ?? 0) > heard, 1_000);
  const found = b.friend!.rdy && !wants(b) && b.room!.ph === "result", place = (b.heardLast.get("pose")?.at(-1) as { a: number } | undefined)?.a;
  b.ready();
  const isOn = await a.until(() => a.matches.length === 2 && b.matches.length === 2, 2_000);
  check("wish", "whoever is still there keeps his, and his friend finds it and starts with one tap", kept && found && isOn, { kept, found, isOn });
  check("wish", "he also hears at once where the other one is", place === 10, place);
  await sound("wish", a.code);
  a.stop(); b.stop();
}
