// What all tests share: the local server, phones, knocks at the door, and the list of checks.
import { randomBytes } from "node:crypto";
import WebSocket from "ws";
import type { Flight, Tune } from "../src/protocol.ts";
import { Bot, Line, sleep, type Match, type Options } from "./bot.ts";
export { sleep };
import { start } from "./server.ts";

let bad = 0;
export const lines: string[] = [], table: string[] = [];
export const failures = () => bad;
export const same = (a: unknown, b: unknown) => JSON.stringify(a) === JSON.stringify(b);
export function check(where: string, what: string, ok: unknown, detail: unknown = ""): void {
  if (!ok) bad++;
  lines.push(`${ok ? "ok  " : "FAIL"} ${where.padEnd(9)} ${what}${detail === "" ? "" : "  [" + (typeof detail === "string" ? detail : JSON.stringify(detail)) + "]"}`);
}

export const srv = await start();
export const base = srv.base;
/** The inside of a room; test build only. */
export const peek = async (code: string): Promise<any> => (await fetch(`${base}/test/${code}/peek`)).json();
let ips = 0;
export const ip = () => `10.1.${Math.floor(++ips / 250)}.${ips % 250}`;
export const phones: Bot[] = [];
export const bot = (o: Partial<Options> = {}) => phones[phones.push(new Bot({ base, ip: ip(), line: new Line(40), auto: false, ...o })) - 1]!;
export const newToken = () => randomBytes(16).toString("base64url");

/** One knock at the door, without a phone behind it. `query` changes single values of the address. */
export const knock = (code: string, o: { token?: string; from?: string; query?: Record<string, string | number> } = {}) => new Promise<{ status: number; body: any }>((done) => {
  const q = new URLSearchParams({ rules: "1", ch: "0", aid: "0", seat: "-1", seen: "0", re: "0", make: "0" });
  for (const [k, v] of Object.entries(o.query ?? {})) q.set(k, String(v));
  const ws = new WebSocket(`${base.replace("http", "ws")}/v1/rooms/${code}/ws?${q}`, { headers: { Authorization: `Bearer ${o.token ?? newToken()}`, "x-test-ip": o.from ?? ip() } });
  ws.on("open", () => { ws.terminate(); done({ status: 101, body: null }); });
  ws.on("unexpected-response", (_q, res) => { let t = ""; res.on("data", (x) => (t += x)); res.on("end", () => { let body = null; try { body = JSON.parse(t); } catch {} done({ status: res.statusCode ?? 0, body }); }); });
  ws.on("error", () => {});
});

/** Short matches: 14 s, golden order after 3 to 5 s. Burgers may be served quickly, pranks may follow each other quickly. */
export const RULES = { match: { length: 14_000, highTide: 11_000, knockoutFrom: 7_000, firstServe: 500, serveGap: 300 }, golden: { from: 3_000, to: 5_000 }, pranks: { gap: 1_500, last: 2_500 } };
type Change = { match?: object; golden?: object; pranks?: object };
export const tune = (rules: Change = {}, more: Omit<Tune, "rules"> = {}): Tune =>
  ({ rules: { match: { ...RULES.match, ...rules.match }, golden: { ...RULES.golden, ...rules.golden }, pranks: { ...RULES.pranks, ...rules.pranks } }, ...more });
/** Two phones in one room, the countdown is running. */
export async function pair(t: Tune = tune(), la = new Line(40), lb = new Line(40), more: Partial<Options> = {}): Promise<[Bot, Bot]> {
  const a = bot({ line: la, ...more }), b = bot({ line: lb, ch: 1, ...more });
  await a.open(t);
  await a.join();
  await b.join(a.code, t);
  a.ready(); b.ready();
  await a.until(() => a.isPlaying && b.isPlaying, 4_000);
  return [a, b];
}
export const waitFor = (x: Bot, at: number) => sleep(at - x.at());
export const serve = (x: Bot, o: number, q = 95, at = Math.round(x.at())) => x.act({ t: "serve", o, q, at });
export const together = (...all: Bot[]) => all.every((x) => x.ws && x.room!.seats.every((p) => p?.on));
export const counted = (d: Match) => d.served.filter((s) => !d.refusals.some((r) => r.n === s.n)).length;
/** The room must not have made a single mistake of its own, whatever the phones did. */
export async function sound(name: string, code: string): Promise<void> {
  const errors = (await peek(code)).stat.errors;
  check(name, "the room had no error of its own", !errors.length, errors.length ? errors.slice(0, 3) : "");
}
export type { Flight };
