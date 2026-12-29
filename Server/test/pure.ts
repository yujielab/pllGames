// What can be checked without a server: rules, messages, room codes, and thousands of random matches in a second.
import { readFileSync, readdirSync } from "node:fs";
import { vectors } from "../../rules/vectors.mjs";
import { evening, head, won } from "../src/evening.ts";
import { Match, deal } from "../src/match.ts";
import { CODE, PLACES, ipKey, makeCode, other, parseUp, placeDigit, type Action, type Down, type Head, type Result, type TideMsg } from "../src/protocol.ts";
import { Dice, FISH, FULL, GOLDEN, RULES, dealt, deck, flight, type Seat } from "../src/rules.ts";
import { lines } from "../src/story.ts";
import type { Bot } from "./bot.ts";
import { check, same } from "./kit.ts";
import { config, missing, settings } from "./ready.ts";

const read = (name: string) => JSON.parse(readFileSync(new URL(`../../rules/${name}`, import.meta.url), "utf8"));
const messages: { up: object[]; bad: string[]; down: Down[] } = read("messages.json");

export async function pure(): Promise<void> {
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
  await delivery();
  tunnel();
  edges();
  random();
}

/** What stands in wrangler.jsonc, and the look at it before a deployment. */
async function delivery(): Promise<void> {
  const src = new URL("../src/", import.meta.url), { observability: o } = config, talk = readdirSync(src).filter((f) => f.endsWith(".ts") && /\bconsole\./.test(readFileSync(new URL(f, src), "utf8")));
  check("delivery", "one address of our own, no test build", config.name === "cuven-hamburger" && config.routes?.length === 1 && !config.workers_dev && !config.preview_urls && same(config.define, { __TEST__: "false" }), config.routes);
  check("delivery", "nothing is logged: neither by the program nor by the platform where it can be switched off", !talk.length && !o?.enabled && !o?.logs?.enabled && !o?.traces?.enabled && !config.logpush && !config.tail_consumers?.length, talk);
  const s = settings(), full = { ...s.vars, TEAM_ID: "A1B2C3D4E5", SELLER: "Somebody", CONTACT: "help@cuven.test", PRIVACY_DATE: "2027-01-15", STORE_URL: "https://apps.apple.com/app/id1234567890" }, ready = { domain: "play.cuven.test", home: "https://play.cuven.test", links: ["play.cuven.test"], vars: full };
  const count = (x: Partial<typeof ready>) => { const m = missing({ ...ready, ...x }); return `${m.wrong.length} ${m.later.length}`; }, own = ["TEAM_ID", "SELLER", "CONTACT", "PRIVACY_DATE", "STORE_URL"];
  const odd = [count({}) !== "0 0" && "full", ...own.map((k) => count({ vars: { ...full, [k]: "" } }) !== "0 1" && k), ...["TEAM_ID", "CONTACT", "PRIVACY_DATE", "STORE_URL"].map((k) => count({ vars: { ...full, [k]: "nonsense" } }) !== "1 0" && `wrong ${k}`),
    count({ home: s.home }) !== "1 0" && "address", count({ domain: "play.cuven.example", home: "https://play.cuven.example", links: ["play.cuven.example"] }) !== "1 0" && "example", count({ links: [] }) !== "0 1" && "links"].filter(Boolean);
  check("delivery", "a server is only deployed when the app looks for it at the same address; what the App Store still needs is named", !odd.length && s.home === `https://${s.domain}` && !missing(s).wrong.length, [...odd, ...missing(s).wrong]);
  check("delivery", "app and server mean the same address", s.home === `https://${s.domain}`, [s.home, s.domain]);

  // Loaded by its name: its types are those of the server's own world.
  const { page } = (await import(new URL("../src/pages.ts", import.meta.url).href)) as { page: (path: string, req: Request, env: object) => Response };
  const read = (path: string, lang: string, vars: object) => page(path, new Request(`https://${s.domain}${path}`, { headers: { "Accept-Language": lang, "User-Agent": "iPhone" } }), { ...s.vars, ...vars }).text();
  const none = { SELLER: "", CONTACT: "", PRIVACY_DATE: "", STORE_URL: "" }, bad: string[] = [];
  for (const lang of ["zh-CN", "en"]) {
    for (const path of ["/privacy", "/support"]) {
      const [empty, whole, half] = (await Promise.all([none, full, { ...none, SELLER: "Somebody" }].map((v) => read(path, lang, v)))).map((x) => x.split(/<\/?article>/)[1]!) as [string, string, string];
      if (/undefined|null|mailto|\[|<p>\W?<\/p>|\(\)/.test(empty) || /undefined|[,，]\s*[.。]/.test(half)) bad.push(`${path} ${lang} with gaps`);
      if (!whole.includes("mailto:help@cuven.test") || (path === "/privacy" && (!whole.includes("Somebody") || !whole.includes("2027-01-15")))) bad.push(`${path} ${lang} complete`);
    }
    const store = await read("/r/482913", lang, full), alone = await read("/r/482913", lang, none), at = (html: string, what: string) => html.indexOf(what);
    if (!(at(store, 'id="get"') > 0 && at(store, 'id="get"') < at(store, 'id="open"')) || !/id="hint"[^>]* hidden/.test(store)) bad.push(`link page ${lang}: first get the game, then join, and help only when nothing happens`);
    if (at(alone, 'id="get"') > 0 || at(alone, 'id="open"') < 0 || /id="hint"[^>]* hidden/.test(alone)) bad.push(`link page ${lang} without a shop`);
  }
  check("delivery", "the pages read well with and without the name, the address and the shop of the owner", !bad.length, bad);
}

/** Two pranks wait for somebody who comes out of a tunnel shortly before the end, at every possible moment. The same rules as in the scenarios of scenes.ts, but no clock
 *  that a busy machine could hold up. And his own prank, thrown in there without knowing anything, meets the first one in the air. */
function tunnel(): void {
  const { flight, gap, last, crash } = RULES.pranks, limit = RULES.match.length - last, from = limit - 10_000, wrong = new Set<string>(), must = (ok: unknown, what: string) => { if (!ok) wrong.add(what); };
  const start = () => {
    const said: Down[] = [], s = deal(1, 0, 1, RULES), m = new Match(s, RULES, (x) => said.push(JSON.parse(JSON.stringify(x))));
    s.fill = [[100, 100], [100, 100]];
    for (const i of [0, 1] as const) must(m.act(0, { t: "prank", n: i + 1, m: 1, i }, from + i, true) === undefined, "both are thrown while there is time for both");
    return { s, m, outs: () => said.filter((x) => x.t === "out") as { p: number; r: number; landed: [number, number] }[] };
  };
  const fits = [0, 0, 0];
  for (let now = from + 50; now < limit + 2_000; now += 10) {
    const { s, m, outs } = start(), planned = s.air.map((a) => a.hit);
    m.welcomeBack(1, 0, now);
    const first = planned[0]! >= now + 1_000 ? planned[0]! : now + flight, n = first > limit ? 0 : Math.max(planned[1]!, first + gap) > limit ? 1 : 2;
    fits[n]!++;
    must(s.air.length === n && s.air.every((a, i) => a.p === i + 1), "as many stay in the air as there is time for, the first one first");
    must(s.air.every((a) => a.hit >= now + 1_000 && a.hit <= limit) && (n < 2 || s.air[1]!.hit - s.air[0]!.hit >= gap), "he sees each of them coming, never two at once, none at the very end");
    must(outs().every((x) => x.r === 1) && outs().length === 2 - n && same(s.landed, [0, 0]), "one that has no time left counts as countered");
    for (let late = 0; late < 2_500; late += 50) {
      const t = start();
      t.m.welcomeBack(1, 0, now);
      const p1 = t.s.air.find((a) => a.p === 1), before = t.outs().length, no = t.m.act(1, { t: "prank", n: 1, m: 1, i: 0 }, now + late, true), new_ = t.outs().slice(before), meets = !!p1 && p1.hit - flight <= now + late && p1.hit - now - late >= crash;
      must(meets ? no === undefined && same(new_.map((x) => [x.p, x.r]), [[1, 2], [3, 2]]) && !t.s.air.some((a) => a.p === 1 || a.p === 3) : new_.length === 0 && (!p1 || t.s.air.includes(p1)), "his own one meets the first if that is on its way, else both fly on");
      must(same(t.s.landed, [0, 0]) && t.s.air.filter((a) => a.p === 2).length === (n === 2 ? 1 : 0), "a crash is no point for anybody and leaves the second one alone");
    }
  }
  check("tunnel", "out of a tunnel at every moment before the end: what waits for him, and what he throws himself, follows the rules", !wrong.size && fits.every((x) => x > 50), wrong.size ? [...wrong] : `${fits.join(", ")} moments with time for 0, 1, 2 pranks`);
}

/** The moments on which a match can hang, to the millisecond: the last bite, a shop in deep water, a fish that comes back while something else is in the air. */
function edges(): void {
  const wrong = new Set<string>(), must = (ok: unknown, what: string) => { if (!ok) wrong.add(what); };
  const start = () => {
    const said: Down[] = [], s = deal(1, 0, 1, RULES), m = new Match(s, RULES, (x) => said.push(structuredClone(x))), n = [0, 0];
    const act = (seat: Seat, u: object, now: number) => m.act(seat, { ...u, n: ++n[seat]!, m: 1 } as Action, now, true);
    const run = (now: number) => { for (;;) { const due = m.dues([true, true], [now - 200, now - 200]).filter((x) => x.at <= now).sort((a, b) => a.at - b.at)[0]; if (!due) return; due.run(); } }; // both said something a moment ago
    return { s, said, run, act, serve: (seat: Seat, o: number, q: number, at: number, now = at) => act(seat, { t: "serve", o, q, at }, now), tides: () => said.filter((x) => x.t === "tide") as TideMsg[] };
  };
  // The guest leads by one burger, rung a second before the end. At 0:00 both boards are eaten, and the slow line of the host brings his up to 3 s later.
  const ends = [0, 20, 300, 900, 3_000].flatMap((late) => [false, true].map((isFirst) => {
    const t = start(), at = [END + late, isFirst ? END + late + 5 : END + 1];
    t.serve(1, 0, 80, END - 1_000);
    const all = [() => { must(t.serve(0, 0, 100, END, at[0]!) === undefined, "the last bite is no burger from too late"); t.act(0, { t: "done" }, at[0]! + 1); }, () => { t.serve(1, 1, 60, END, at[1]); t.act(1, { t: "done" }, at[1]! + 1); }];
    for (const f of isFirst ? all : all.reverse()) { must(!t.s.res, "no verdict before both have said that all is done"); f(); t.run(at[isFirst ? 0 : 1]!); }
    const r = t.s.res!;
    must(same(t.tides().map((x) => x.q).sort(), [100, 60, 80].sort()), "nobody loses a last bite because he has served shortly before");
    must(r && r.why === "time" && same(r.serves, [1, 2]) && r.w === 0, "both are counted before the verdict");
    return lines(t.s.story, r.w, r.why, r.tide, r.serves, END, [0, 0], [0, 0]);
  }));
  must(ends.every((l) => same(l, [{ k: "last", n: 1, s: 0 }])), "whatever is heard of first, the headline is the last bite");
  const late = start();
  must(late.serve(0, 0, 100, END + 1) === "late" && late.serve(0, 0, 100, END) === undefined && late.serve(0, 1, 100, END) === undefined && late.tides().at(-1)!.q === 0, "one millisecond later it is too late, and a second last bite is empty");
  const early = start();
  early.serve(0, 0, 100, 100_000);
  must(early.serve(0, 1, 100, END, 100_500) === undefined && early.tides().at(-1)!.q === 0, "nobody takes a last bite in the middle of a match");
  const flood = start();
  flood.s.tide = 900;
  flood.serve(0, 0, 100, END, END + 5); flood.act(0, { t: "done" }, END + 6); flood.act(1, { t: "done" }, END + 7);
  must(flood.s.res?.why === "time" && flood.s.res.tide === FULL, "after the final bell nobody goes under any more");

  const { brink } = RULES.match, deep = (full: number) => { const t = start(); t.s.tide = 990; t.serve(0, 0, 100, full); return t; };
  const saved = deep(100_000), drowned = deep(100_000);
  saved.run(100_000 + brink - 1);
  saved.serve(1, 0, 100, 100_000 + brink - 1);
  saved.run(120_000);
  must(!saved.s.res && Math.abs(saved.s.tide) < FULL, "a burger in the last moment saves the shop");
  drowned.run(100_000 + brink);
  must(drowned.s.res?.why === "tide" && drowned.serve(1, 0, 100, 100_000 + brink) === "late", "after that it goes under");
  const [just, never] = [deep(END - brink), deep(END - brink + 1)];
  for (const t of [just, never]) { t.run(END + 1); for (const seat of [0, 1] as const) t.act(seat, { t: "done" }, END + 2); }
  must(just.s.res?.why === "tide" && never.s.res?.why === "time", "a shop that would go under after the final bell does not go under");

  // The host sends a gull and gets the fish of the guest back later and later: it keeps away from the gull, but not from its own flights before.
  const { apart } = RULES.pranks, fish = (gull: number) => {
    const t = start(), at = 50_000;
    t.s.fill = [[100, 100], [100, 100]]; t.s.hand = [[FISH, 1], [FISH, 1]];
    t.act(1, { t: "prank", i: 0 }, at);
    t.s.air[0]!.hit = at + 10_000; // it takes so long that the gull is thrown before it has set off
    if (gull) t.act(0, { t: "prank", i: 1 }, at + gull);
    for (const [k, seat] of ([0, 1, 0] as const).entries()) { const f = t.s.air.find((x) => x.k === FISH)!; t.act(seat, { t: "parry", p: f.p, r: 1 }, at + 10_000 + 1_000 * k); }
    return { alone: at, hits: t.said.filter((x) => x.t === "prank" && x.k === FISH).map((x) => (x as { hit: number }).hit - at), gull: t.said.find((x) => x.t === "prank" && x.k === 1) as { hit: number } | undefined };
  };
  must(same(fish(0).hits.slice(1), [10_000 + flight(1), 11_000 + flight(2), 12_000 + flight(3)]), "alone the fish is only as quick as it can be");
  for (let gull = 100; gull < 10_000 - flight(0); gull += 100) {
    const f = fish(gull), hit = f.gull!.hit - f.alone;
    must(f.hits[1] === Math.max(10_000 + flight(1), hit + apart) && f.hits[2] === 11_000 + flight(2) && f.hits[3] === Math.max(12_000 + flight(3), hit + apart), "after another prank everybody has time to breathe before the fish is back");
  }
  for (let seed = 0; seed < 300; seed++) {
    const kinds = deck(new Dice(seed)), hands = ([0, 1] as const).map((seat) => Array.from({ length: 28 }, (_, i) => dealt(kinds, i, seat)));
    must(hands[0]!.every((k, i) => k !== hands[1]![i]) && [0, 4, 8, 12, 16, 20, 24].every((i) => same(...(hands.map((h) => h.slice(i, i + 4).sort()) as [number[], number[]]))), "both get the same pranks, never at the same time");
  }
  check("edges", "last bite, deep water, a fish between other pranks, both hands: to the millisecond as in the rules", !wrong.size, wrong.size ? [...wrong] : `${ends.length} endings`);
}

/** Two players who do anything at any time, right or wrong. Whatever they do, these sentences stay true. */
function random(): void {
  const wrong = new Set<string>(), ends: Record<string, number> = {}, must = (ok: unknown, what: string) => { if (!ok) wrong.add(what); };
  const heads: Record<string, number> = {};
  let burgers = 0, thrown = 0, crashes = 0, e = evening(), told: Head["k"][] = [], wins: [number, number] = [0, 0], row: [number, number] = [0, 0], bites = 0;
  for (let seed = 0; seed < 3_000; seed++) {
    const d = new Dice(seed), said: Down[] = [], state = deal(1 + seed, 0, seed, RULES, [d.pick(4), d.pick(4)]), m = new Match(state, RULES, (x) => said.push(JSON.parse(JSON.stringify(x))));
    const rung = new Map<string, number>(), eaten = [false, false], here: [boolean, boolean] = [true, true], count = [0, 0], skill = [40 + d.pick(60), 40 + d.pick(60)], n = [0, 0];
    let now = -1_000, before = 0, over = 0;
    if (seed % 8 === 0) { e = evening(); told = []; wins = [0, 0]; row = [0, 0]; } // eight matches are an evening
    const advance = () => { for (;;) { const due = m.dues(here, [now, now]).filter((x) => x.at <= now).sort((a, b) => a.at - b.at)[0]; if (!due) return; due.run(); if (state.res) over = due.at; } };
    while (!state.res && now < 200_000) {
      now += d.pick(1_500);
      advance();
      if (state.res) break;
      const seat = d.pick(2) as Seat, i = d.pick(2) as 0 | 1, at = Math.max(0, now - d.pick(900));
      const p = state.air.find((x) => x.from !== seat)?.p ?? d.pick(9) + 1;
      const all: Action[] = [
        { t: "serve", n: ++n[seat]!, m: state.m, o: state.next[seat], q: Math.min(100, skill[seat]! + d.pick(40)), at: Math.min(at, END) }, { t: "serve", n: n[seat]!, m: state.m, o: d.pick(101), q: d.pick(101), at: d.pick(190_000) },
        { t: "serve", n: n[seat]!, m: state.m, o: GOLDEN, q: skill[seat]!, at: Math.min(at, END) }, { t: "prank", n: n[seat]!, m: state.m, i }, { t: "parry", n: n[seat]!, m: state.m, p, r: d.pick(2) as 0 | 1 }, { t: "done", n: n[seat]!, m: state.m },
      ];
      const kind = d.pick(12), u = all[kind < 5 ? 0 : Math.min(5, kind - 4)]!, from = said.length, no = m.act(seat, u, now, here[seat === 0 ? 1 : 0]);
      if (no) must(said.length === from, "what does not count tells nobody anything");
      if (d.pick(40) === 0) { const x = d.pick(2) as Seat; here[x] = !here[x]; if (here[x]) m.welcomeBack(x, d.pick(state.ids + 1), now); }
      if (no === undefined && u.t === "serve") {
        const isBite = u.at === END && !eaten[seat] && now >= END - 500;
        count[seat]!++;
        rung.set(`${seat} ${u.o}`, isBite ? END : Math.min(END, Math.max(Math.min(u.at, now), u.o === GOLDEN && u.q >= RULES.golden.minimum ? now - 400 : 0)));
        if (isBite) { eaten[seat] = true; bites++; }
      }
      if (state.res) over = now;
      for (const x of said.slice(from)) {
        if (x.t === "tide") { must(Math.abs(x.tide) <= FULL, "the water stays between the shops"); must(x.push >= 0 && x.push <= (x.gold ? RULES.push.goldenMost : RULES.push.most), "no burger pushes further than allowed"); must(now >= RULES.match.knockoutFrom || Math.abs(state.tide) <= RULES.match.door, "nobody goes under early"); }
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
    must(res.why !== "tide" || (Math.abs(res.tide) === FULL && over <= END), "a full tide and nothing else is a knock-out, and there is none after the final bell");
    must(same(said.filter((x) => x.t === "out" && x.r === 0).length, res.landed[0] + res.landed[1]), "every hit was told");
    const line = head(e, state.story, res.w, res.why, res.tide, res.serves, state.dur)!, expected = headline(said, rung, res, wins, row, told.slice(-2));
    must(same(line, expected), "the headline is true, and nothing better happened that was not on the last two ribbons");
    if (!same(line, expected) && wrong.size < 2) console.log(seed, res, line, expected);
    heads[line.k] = (heads[line.k] ?? 0) + 1;
    told.push(line.k);
    if (res.w !== -1) {
      won(e, res.w, res.why, [0, 0], state.story, 0, new Dice(seed));
      wins[res.w]++;
      row[res.w] = 0;
      row[other(res.w)]++;
    }
    must(same([e.wins, e.row], [wins, row]), "the evening counts wins and defeats in a row");
    must(same(said.filter((x) => x.t === "prank").map((x) => (x as { p: number }).p).sort((x, y) => x - y), Array.from({ length: state.ids }, (_, i) => i + 1)), "every prank was told once");
    ends[res.why] = (ends[res.why] ?? 0) + 1;
    burgers += sum(res.serves);
  }
  check("random", "3000 random matches with wrong and right actions: the rules hold in every one", !wrong.size, wrong.size ? [...wrong] : `${burgers} burgers, ${thrown} pranks, ${crashes} crashes, ${bites} last bites, ends ${JSON.stringify(ends)}, headlines ${JSON.stringify(heads)}`);
}
const rare = RULES.story, END = RULES.match.length;
/** The headline once more, worked out in another way: from everything that the phones were told. `last` = what the last two ribbons said. */
function headline(said: Down[], rung: Map<string, number>, res: Result, wins: [number, number], row: [number, number], last: string[]): Head {
  const tides = said.filter((x) => x.t === "tide") as TideMsg[], w = res.w, at = (x: TideMsg) => rung.get(`${x.seat} ${x.o}`)!, far = Math.abs(res.tide);
  const rows = ([0, 1] as const).map((s) => Math.max(0, ...tides.filter((x) => x.seat === s).map((x) => (x.q >= 95 ? "x" : " ")).join("").split(" ").map((x) => x.length)));
  const kinds = new Map(said.filter((x) => x.t === "prank").map((x) => [(x as { p: number }).p, x as { k: number; from: Seat; leg: number }]));
  const robbed = ([0, 1] as const).map((s) => said.filter((x) => x.t === "out" && x.r === 0 && kinds.get(x.p)!.k === 1 && other(kinds.get(x.p)!.from) === s).length);
  const most = (p: number[]): Seat => (p[0] === p[1] ? (w === 1 ? 1 : 0) : p[0]! > p[1]! ? 0 : 1), cook = most(rows), victim = most(robbed), flights = Math.max(0, ...[...kinds.values()].map((x) => x.leg + 1));
  // How the match stood after every moment, from the winner's side; burgers that were rung at the same time are one moment.
  const lead = tides.map((x) => (w === 0 ? x.tide : -x.tide)), moments = tides.map((x, i) => ({ at: at(x), lead: lead[i]! })).filter((x, i, l) => l[i + 1]?.at !== x.at);
  const took = moments.findLast((x, i) => x.lead > 0 && !(i > 0 && moments[i - 1]!.lead > 0)), under = lead.findLastIndex((x) => x < FULL) + 1;
  const q = ([0, 1] as const).map((s) => tides.filter((x) => x.seat === s).map((x) => x.q)), flawless = q.map((l) => l.filter((x) => x >= rare.gold).length);
  const clear = lead.filter((x) => Math.abs(x) >= rare.lead).map(Math.sign), turns = clear.filter((x, i) => i > 0 && x !== clear[i - 1]).length, crashes = said.filter((x) => x.t === "out" && x.r === 2).length / 2;
  const left = w === -1 ? Infinity : END - took!.at, s = w as Seat, lines: [boolean, Head][] = [
    [res.why === "tide" && at(tides[under]!) < rare.blitz, { k: "blitz", n: res.why === "tide" ? Math.floor(at(tides[under]!) / 1000) : 0, s }],
    [w !== -1 && Math.min(...lead) <= -rare.comeback, { k: "comeback", s }],
    [robbed[victim]! >= rare.nabs, { k: "nabs", n: robbed[victim]!, s: victim }],
    [crashes >= rare.crash, { k: "crash", n: crashes }],
    [left <= rare.last, { k: "last", n: Math.ceil(left / 1000), s }],
    [flights > rare.rally, { k: "rally", n: flights }],
    [rows[cook]! >= rare.streak, { k: "streak", n: rows[cook]!, s: cook }],
    [w !== -1 && far <= rare.close, { k: "close" }],
    [w !== -1 && tides.some((x, i) => x.gold && x.seat === w && (lead[i - 1] ?? 0) < 0 && lead[i]! > 0 && x.push > far), { k: "golden", s }],
    [w !== -1 && flawless[w]! > 0, { k: "gold", n: flawless[w]!, s }],
    [w !== -1 && flawless[w] === 0 && flawless[1 - w]! > 0 && q[1 - w]!.reduce((x, y) => x + y) / q[1 - w]!.length < rare.learner, { k: "gold", n: flawless[1 - w]!, s: (1 - w) as Seat }],
    [w === -1 && flawless[most(flawless)]! > 0, { k: "gold", n: flawless[most(flawless)]!, s: most(flawless) }],
    [w !== -1 && row[s]! >= rare.atlast, { k: "atlast", n: row[s]!, s }],
    [w !== -1 && wins[1 - w]! >= rare.level && wins[s]! === wins[1 - w]! - 1, { k: "level", n: wins[1 - w]! }],
    [turns >= rare.turns, { k: "turns", n: turns }],
    [flights > rare.rallyAgain, { k: "rally", n: flights }],
  ];
  return left === 0 ? { k: "last", n: 1, s } : (lines.find(([isTrue, x]) => isTrue && !last.includes(x.k))?.[1] ?? { k: "total", n: tides.length });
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
