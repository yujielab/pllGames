// What can be checked without a server: rules, messages, room codes, and thousands of random matches in a second.
import { readFileSync } from "node:fs";
import { vectors } from "../../rules/vectors.mjs";
import { Match, deal } from "../src/match.ts";
import { CODE, PLACES, ipKey, makeCode, other, parseUp, placeDigit, type Action, type Down, type Head, type Result, type TideMsg } from "../src/protocol.ts";
import { Dice, FULL, GOLDEN, RULES, type Seat } from "../src/rules.ts";
import type { Bot } from "./bot.ts";
import { check, same } from "./kit.ts";

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../rules/${name}`, import.meta.url), "utf8"));
const messages: { up: object[]; bad: string[]; down: Down[] } = read("messages.json");

export function pure(): void {
  check("rules", "vectors.json is what this code computes (else: node rules/vectors.mjs)", same(read("vectors.json"), vectors()));
  check("messages", "every example of a phone's message is understood as it is", messages.up.every((m) => same(parseUp(JSON.stringify(m)), m)));
  check("messages", "every wrong example is refused", messages.bad.every((t) => parseUp(t) === null), messages.bad.filter((t) => parseUp(t) !== null));
  const dice = new Dice(5), signs = '{}[]",:0123456789.-eEtnmoqaprscdghi \\u"';
  let odd = 0;
  for (let i = 0; i < 60_000; i++) {
    const text = [...JSON.stringify(messages.up[i % messages.up.length])];
    for (let j = 0; j <= i % 3; j++) text.splice(dice.pick(text.length), dice.pick(3), signs[dice.pick(signs.length)]!);
    const u: any = parseUp(text.join(""));
    if (u && Object.entries(u).some(([k, v]) => !(k === "t" ? typeof v === "string" : typeof v === "boolean" || (Number.isInteger(v) && (v as number) >= (k === "i" && u.t === "hat" ? -1 : 0))))) odd++;
  }
  check("messages", "60 000 damaged messages: none throws, none gets through with a strange value", odd === 0, odd);

  const r = Math.random, place = (c: string | undefined, k: string | undefined, lon = 0) => PLACES[placeDigit(c, k, lon, r)];
  check("places", "the first digit follows the country of the one who opens the room", same([place("JP", "AS"), place("CN", "AS"), place("SG", "AS"), place("AE", "AS"), place("DE", "EU"), place("AU", "OC"), place("US", "NA", -122), place("US", "NA", -74), place(undefined, undefined)], ["apac-ne", "apac", "apac-se", "weur", "weur", "oc", "wnam", "enam", "apac-ne"]));
  const codes = Array.from({ length: 20_000 }, () => makeCode("3", r));
  check("places", "codes have six digits and keep the first one", codes.every((c) => CODE.test(c) && c[0] === "3" && new Set(c).size > 2));
  check("places", "IPv6 addresses of one home share one counter", ipKey("2001:0db8:0001:0002:aaaa::1") === ipKey("2001:db8:1:2:ffff:1:2:3") && ipKey("2001:db8::1") === "2001:db8:0:0" && ipKey("203.0.113.7") === "203.0.113.7", ipKey("2001:0db8:0001:0002:aaaa::1"));
  random();
}

/** Two players who do anything at any time, right or wrong. Whatever they do, these sentences stay true. */
function random(): void {
  const wrong = new Set<string>(), ends: Record<string, number> = {}, must = (ok: unknown, what: string) => { if (!ok) wrong.add(what); };
  const heads: Record<string, number> = {};
  let burgers = 0, thrown = 0, crashes = 0;
  for (let seed = 0; seed < 3_000; seed++) {
    const d = new Dice(seed), said: Down[] = [], state = deal(1 + seed, 0, seed, RULES, [d.pick(4), d.pick(4)]), m = new Match(state, RULES, (x) => said.push(JSON.parse(JSON.stringify(x))));
    const rung = new Map<string, number>(), here: [boolean, boolean] = [true, true], count = [0, 0], skill = [40 + d.pick(60), 40 + d.pick(60)], n = [0, 0];
    let now = -1_000, before = 0;
    const advance = () => { for (;;) { const due = m.dues(here, [now, now]).filter((x) => x.at <= now).sort((a, b) => a.at - b.at)[0]; if (!due) return; due.run(); } };
    while (!state.res && now < 200_000) {
      now += d.pick(1_500);
      advance();
      if (state.res) break;
      const seat = d.pick(2) as Seat, i = d.pick(2) as 0 | 1, at = Math.max(0, now - d.pick(900));
      const p = state.air.find((x) => x.from !== seat)?.p ?? d.pick(9) + 1;
      const all: Action[] = [
        { t: "serve", n: ++n[seat]!, m: state.m, o: state.next[seat], q: Math.min(100, skill[seat]! + d.pick(40)), at }, { t: "serve", n: n[seat]!, m: state.m, o: d.pick(101), q: d.pick(101), at: d.pick(190_000) },
        { t: "serve", n: n[seat]!, m: state.m, o: GOLDEN, q: skill[seat]!, at }, { t: "prank", n: n[seat]!, m: state.m, i }, { t: "parry", n: n[seat]!, m: state.m, p, r: d.pick(2) as 0 | 1 }, { t: "done", n: n[seat]!, m: state.m },
      ];
      const kind = d.pick(12), u = all[kind < 5 ? 0 : Math.min(5, kind - 4)]!, from = said.length, no = m.act(seat, u, now, here[seat === 0 ? 1 : 0]);
      if (no) must(said.length === from, "what does not count tells nobody anything");
      if (d.pick(40) === 0) { const x = d.pick(2) as Seat; here[x] = !here[x]; if (here[x]) m.welcomeBack(x, d.pick(state.ids + 1), now); }
      if (no === undefined && u.t === "serve") { count[seat]!++; rung.set(`${seat} ${u.o}`, Math.max(Math.min(u.at, now), u.o === GOLDEN && u.q >= RULES.golden.minimum ? now - 400 : 0)); }
      for (const x of said.slice(from)) {
        if (x.t === "tide") { must(Math.abs(x.tide) <= FULL, "the water stays between the shops"); must(x.push >= 0 && x.push <= RULES.push.most, "no burger pushes further than allowed"); must(now >= RULES.match.knockoutFrom || Math.abs(state.tide) <= RULES.match.door, "nobody goes under early"); }
        if (x.t === "prank") { must(x.hit >= now, "a prank never arrives before it was thrown"); must(x.hit <= RULES.match.length - RULES.pranks.last || said.some((y) => y.t === "out" && y.p === x.p && y.r === 2), "no prank arrives at the very end"); thrown++; }
      }
      const met = said.slice(from).filter((x) => x.t === "out" && x.r === 2) as { p: number; landed: [number, number] }[];
      must(met.length === 0 || (u.t === "prank" && met.length === 2 && met[1]!.p === state.ids && same(met[0]!.landed, state.landed)), "pranks meet in pairs, when one is thrown, and count for nobody");
      crashes += met.length / 2;
      must(state.fill.flat().every((f) => f >= 0 && f <= 100) && state.hand.flat().every((k) => k >= 1 && k <= 4), "floats hold 0 to 100 percent of one of the four pranks");
      must(state.air.length <= 4 + state.ids, "the air is not full of old pranks");
      const sum = state.serves[0] + state.serves[1];
      must(sum >= before, "burgers do not disappear");
      before = sum;
    }
    now = 400_000;
    advance();
    const res = state.res!, golds = said.filter((x) => x.t === "tide" && x.gold).length;
    must(res, "every match ends");
    must(golds <= 1 && (golds === 1) === (state.gold.w !== -1), "the golden order has at most one winner");
    must(same(res.serves, count), "every accepted burger was counted, no other one");
    must(res.w === -1 ? res.tide === 0 : res.w === (res.tide > 0 ? 0 : 1), "the winner is the one who pushed the water over");
    must((res.why === "tide") === (Math.abs(res.tide) === FULL), "a full tide and nothing else is a knock-out");
    must(same(said.filter((x) => x.t === "out" && x.r === 0).length, res.landed[0] + res.landed[1]), "every hit was told");
    must(same(res.head, headline(said, rung, res)), "the headline is true, and nothing rarer happened");
    if (!same(res.head, headline(said, rung, res)) && wrong.size < 2) console.log(seed, res, headline(said, rung, res));
    if (res.head) heads[res.head.k] = (heads[res.head.k] ?? 0) + 1;
    must(same(said.filter((x) => x.t === "prank").map((x) => (x as { p: number }).p).sort((x, y) => x - y), Array.from({ length: state.ids }, (_, i) => i + 1)), "every prank was told once");
    ends[res.why] = (ends[res.why] ?? 0) + 1;
    burgers += sum(res.serves);
  }
  check("random", "3000 random matches with wrong and right actions: the rules hold in every one", !wrong.size, wrong.size ? [...wrong] : `${burgers} burgers, ${thrown} pranks, ${crashes} crashes, ends ${JSON.stringify(ends)}, headlines ${JSON.stringify(heads)}`);
}
const rare = RULES.story;
/** The headline once more, worked out in another way: from everything that the phones were told. */
function headline(said: Down[], rung: Map<string, number>, res: Result): Head {
  const tides = said.filter((x) => x.t === "tide") as TideMsg[], w = res.w, at = (x: TideMsg) => rung.get(`${x.seat} ${x.o}`)!, far = Math.abs(res.tide);
  const rows = ([0, 1] as const).map((s) => Math.max(0, ...tides.filter((x) => x.seat === s).map((x) => (x.q >= 95 ? "x" : " ")).join("").split(" ").map((x) => x.length)));
  const kinds = new Map(said.filter((x) => x.t === "prank").map((x) => [(x as { p: number }).p, x as { k: number; from: Seat; leg: number }]));
  const robbed = ([0, 1] as const).map((s) => said.filter((x) => x.t === "out" && x.r === 0 && kinds.get(x.p)!.k === 1 && other(kinds.get(x.p)!.from) === s).length);
  const most = (p: number[]): Seat => (p[0] === p[1] ? (w === 1 ? 1 : 0) : p[0]! > p[1]! ? 0 : 1), cook = most(rows), victim = most(robbed), flights = Math.max(0, ...[...kinds.values()].map((x) => x.leg + 1));
  const lead = tides.map((x) => (w === 0 ? x.tide : -x.tide)), took = lead.findLastIndex((x, i) => x > 0 && !(lead[i - 1]! > 0)), last = lead.findLastIndex((x) => x < FULL) + 1;
  const q = ([0, 1] as const).map((s) => tides.filter((x) => x.seat === s).map((x) => x.q)), flawless = q.map((l) => l.filter((x) => x >= rare.gold).length);
  const left = w === -1 ? Infinity : RULES.match.length - at(tides[took]!), lines: [boolean, Head][] = [
    [res.why === "tide" && at(tides[last]!) < rare.blitz, { k: "blitz", n: res.why === "tide" ? Math.floor(at(tides[last]!) / 1000) : 0, s: w as Seat }],
    [flights > rare.rally, { k: "rally", n: flights }],
    [said.some((x) => x.t === "out" && x.r === 2), { k: "crash" }],
    [robbed[victim]! >= rare.nabs, { k: "nabs", n: robbed[victim]!, s: victim }],
    [w !== -1 && tides.some((x) => x.gold && x.seat === w && x.push > far), { k: "golden", s: w as Seat }],
    [w !== -1 && Math.min(...lead) <= -rare.comeback, { k: "comeback", s: w as Seat }],
    [left <= rare.last, { k: "last", n: Math.max(1, Math.ceil(left / 1000)), s: w as Seat }],
    [rows[cook]! >= rare.streak, { k: "streak", n: rows[cook]!, s: cook }],
    [w !== -1 && flawless[w]! > 0, { k: "gold", n: flawless[w]!, s: w as Seat }],
    [w !== -1 && flawless[1 - w]! > 0 && q[1 - w]!.reduce((x, y) => x + y) / q[1 - w]!.length < rare.learner, { k: "gold", n: flawless[1 - w]!, s: (1 - w) as Seat }],
    [w === -1 && flawless[most(flawless)]! > 0, { k: "gold", n: flawless[most(flawless)]!, s: most(flawless) }],
    [w !== -1 && far <= rare.close, { k: "close" }]
  ];
  return lines.find(([isTrue]) => isTrue)?.[1] ?? { k: "total", n: tides.length };
}
const sum = (p: [number, number]) => p[0] + p[1];

/** The examples in rules/messages.json have exactly the fields that the real room sends. */
export function examples(phones: Bot[]): void {
  const fields = (x: unknown, path: string, into: Set<string>): Set<string> => {
    if (Array.isArray(x)) for (const y of x) fields(y, path + "[]", into);
    else if (x && typeof x === "object") for (const [k, y] of Object.entries(x)) fields(y, `${path}.${k}`, into);
    else into.add(`${path}: ${x === null ? "null" : typeof x}`);
    return into;
  };
  const real = new Map<string, Set<string>>(), told = new Map<string, Set<string>>();
  for (const b of phones) for (const [t, l] of b.heardLast) for (const m of l) fields(m, "", real.get(t) ?? real.set(t, new Set()).get(t)!);
  for (const m of messages.down) fields(m, "", told.get(m.t) ?? told.set(m.t, new Set()).get(m.t)!);
  const missing = [...real].flatMap(([t, f]) => [...f].filter((x) => !told.get(t)?.has(x)).map((x) => `${t}${x} has no example`));
  const never = [...told].flatMap(([t, f]) => [...f].filter((x) => !real.get(t)?.has(x)).map((x) => `${t}${x} was never sent`));
  check("messages", "the examples have exactly the fields that the room really sends", !missing.length && !never.length, [...missing, ...never].slice(0, 12));
}
