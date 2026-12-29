// The messages between a phone and the room, and everything else that both sides must agree on.
// Game/Sources/CuvenCore/Wire.swift describes the same messages; rules/messages.json holds examples of all of them for both.
// No Cloudflare in here, so it also runs in plain Node. Times are whole ms on the room's clock, which starts at 0 when the room opens.
import type { Pair, Seat } from "./rules.ts";

export const CODE = /^[1-9]\d{5}$/;
export const TOKEN = /^[A-Za-z0-9_-]{22}$/; // 16 random bytes, base64url, made by the phone for one room
export const COOKS = 4, DUCKS = 3; // how many there are
export const MAX_BYTES = 256; // one message from a phone; the longest legal one has about 70
export const RATE = { perSecond: 8, burst: 40 }; // messages per connection; after a break up to 12 actions and 5 pings come at once
/** How patient a room is, in ms. "Gone" counts from the last word of a phone, or from the moment it hung up. */
export const TIMES = {
  idle: 900_000, // a room closes so long after the last phone has left
  keep: 180_000, // outside a match somebody else may take the place of a phone that has been gone for so long
  blink: 10_000, // whoever is gone for so long outside a match loses his "ready"; his friend keeps his own
  quiet: 12_000, // no word for so long outside a match = gone; a phone says something every 4 s
  silent: 5_000, // the same during a match, where a phone says something every second
  hat: 18_000, // so long after the end of a match the winner may choose what the loser gets on his head: for half of it he sees how the match ended
  slow: 1_000, // his choice of the last moment may arrive so much later
  tease: 400, // so long after a face the next one is shown to the friend
  bump: 350, // two pokes within this time have met: a headbutt
  grace: 25_000, // gone for so long during a match = the match is called off; RoomClient.swift knows this number too
};
/** Test build only: other numbers for one room. only = deal nothing but this kind of prank. */
export interface Tune { rules?: object; times?: Partial<typeof TIMES>; only?: number }
export const other = (s: Seat): Seat => (s === 0 ? 1 : 0);

// ---------------------------------------------------------------- phone -> room

/** Things that must count exactly once carry `n` = 1, 2, 3 ... and `m`, the match they belong to. The phone repeats them until the room confirms n. */
export type Action =
  /** The bell. o = place in the list of orders, 100 = the golden one; q = quality 0...100; at = ms since the opening bell. */
  | { t: "serve"; n: number; m: number; o: number; q: number; at: number }
  /** Throw the prank of float i. */
  | { t: "prank"; n: number; m: number; i: 0 | 1 }
  /** My answer to prank p: r = 1 countered, 0 it got me. */
  | { t: "parry"; n: number; m: number; p: number; r: 0 | 1 }
  /** The final bell rang here, and everything I did before has been sent. */
  | { t: "done"; n: number; m: number }
  /** I give this match up, but I stay in the room: my friend wins, before the opening bell nobody. */
  | { t: "quit"; n: number; m: number };
export type Up =
  | Action
  /** c = the phone's own clock, returned unchanged. */
  | { t: "ping"; c: number }
  /** What the friend sees of my shop, and the heartbeat: a = what I do 0...31, b = layers on the bun 0...15, g = patties on the griddle 0...4.
   *  In the lesson: a = 8, b = the step I am at, g = how many there are, up to 15. Between two matches: a = 9 I am still at the result, 10 I am in the room,
   *  where I may change my cook. */
  | { t: "pose"; c: number; a: number; b: number; g: number }
  /** Cook, and how many lucky ducks I wear; more than the pond has are not given. Takes "ready" back, unless only the ducks are others. */
  | { t: "pick"; ch: number; aid: number }
  /** I have won match m and choose what the loser gets on his head: the i-th of the three things on offer, -1 = the gull shall choose. */
  | { t: "hat"; m: number; i: number }
  /** My cook makes a face: k = 0 tongue out, 1 laughs, 2 shows off. 3 = I poke my friend, 5 = I shake off the water, 6 = I make the burger between us hop. Between two matches only. */
  | { t: "tease"; k: number }
  /** Ready for a match, or not any more. m = the last match this phone knows. After a match it means "again". */
  | { t: "ready"; m: number; on: boolean }
  /** I leave for good. In a match that means giving it up. */
  | { t: "bye" };

const int = (v: unknown, min: number, max: number): v is number => Number.isInteger(v) && (v as number) >= min && (v as number) <= max;
const BIG = Number.MAX_SAFE_INTEGER, MATCH = 2 ** 31 - 1;

/** null for anything that is not exactly one of the messages above. */
export function parseUp(text: string): Up | null {
  let v: any;
  try { v = JSON.parse(text); } catch { return null; }
  if (typeof v !== "object" || v === null) return null;
  const { t, n, m } = v, action = int(n, 1, 1e6) && int(m, 1, MATCH);
  switch (t) {
    case "ping": return int(v.c, 0, BIG) ? { t, c: v.c } : null;
    case "pose": return int(v.c, 0, BIG) && int(v.a, 0, 31) && int(v.b, 0, 15) && int(v.g, 0, 15) ? { t, c: v.c, a: v.a, b: v.b, g: v.g } : null;
    case "pick": return int(v.ch, 0, COOKS - 1) && int(v.aid, 0, DUCKS) ? { t, ch: v.ch, aid: v.aid } : null;
    case "hat": return int(m, 0, MATCH) && int(v.i, -1, 2) ? { t, m, i: v.i } : null;
    case "tease": return int(v.k, 0, 6) && v.k !== 4 ? { t, k: v.k } : null; // 4 is for the room to say
    case "ready": return int(m, 0, MATCH) && typeof v.on === "boolean" ? { t, m, on: v.on } : null;
    case "serve": return action && int(v.o, 0, 100) && int(v.q, 0, 100) && int(v.at, 0, 1e6) ? { t, n, m, o: v.o, q: v.q, at: v.at } : null;
    case "prank": return action && int(v.i, 0, 1) ? { t, n, m, i: v.i as 0 | 1 } : null;
    case "parry": return action && int(v.p, 1, 1e6) && int(v.r, 0, 1) ? { t, n, m, p: v.p, r: v.r as 0 | 1 } : null;
    case "done": case "quit": return action ? { t, n, m } : null;
    case "bye": return { t };
  }
  return null;
}

// ---------------------------------------------------------------- room -> phone

/** Nobody plays; a match with its countdown; the match is over and both may ask for another one. */
export type Phase = "lobby" | "play" | "result";
/** tide = a shop went under, time = final bell, away = somebody was missing too long and the match does not count, left = somebody gave up. */
export type Why = "tide" | "time" | "away" | "left";
/** The headline of a match: what it is remembered for. n = the number in it, s = the seat it is about. See story.ts. */
export interface Head { k: "blitz" | "comeback" | "nabs" | "crash" | "last" | "rally" | "streak" | "close" | "golden" | "gold" | "atlast" | "level" | "turns" | "total"; n?: number; s?: Seat }
/** w = seat of the winner, -1 = draw or no result; gone = the seat that left or stayed away; head = only if the match was played to its end. */
export interface Result { w: Seat | -1; why: Why; tide: number; serves: Pair; best: Pair; landed: Pair; gone?: Seat; head?: Head }
/** A prank on its way: k = kind 1...4, hit = impact in ms since the opening bell, leg = how often a fish has been thrown back. */
export interface Flight { p: number; k: number; from: Seat; hit: number; leg: number }
export interface Game {
  at: number; // opening bell on the room's clock
  dur: number;
  high: number; // high tide, ms since the bell
  orders: string[]; // the same for both
  gold: { at: number; o: string; w: Seat | -1 }; // when it is called, what it is, who has won it
  tide: number; // -1000 (seat 0 is under water) ... 1000
  serves: Pair;
  best: Pair;
  landed: Pair; // pranks of each seat that got the other one
  next: Pair; // place of the order everybody is at
  hand: [Pair, Pair]; // the two prank floats of each seat: kinds 1...4
  fill: [Pair, Pair]; // how full they are in percent, 100 = can be thrown
  air: Flight[];
  res?: Result;
}
/** What the friend is doing: see "pose" above. Whoever comes in hears it right after the state of the room. */
export interface Pose { a: number; b: number; g: number }
/** ch = -1: somebody has this place, but the room does not remember which cook he is. aid = how many lucky ducks he wears, pond = how many he may take.
 *  on = false: his phone is not there; off = 1: he went to another app himself, else the line is dead; end = when the match is called off because of that. */
export interface Player { ch: number; on: boolean; rdy: boolean; aid: number; pond: number; off?: 1; end?: number }
/** What the loser of the last match wears on his head, from the bottom up: letters as in the orders, "^" = the lid. At most three layers.
 *  seat = 2: this time the lid has landed on the gull, so nobody wears anything. */
export interface Pile { seat: Seat | 2; of: string }
/** The winner may choose the next layer: one of these three letters. When the time is up, the gull does it. */
export interface Offer { by: Seat; of: string; until: number }
/** The complete state: after every connection and after every change that is not one of the small messages below. */
export interface RoomMsg {
  t: "room"; code: string; you: Seat; ph: Phase;
  m: number; // number of the match, 0 before the first one, never used twice
  now: number;
  until: number; // when the room closes if nobody stays, 0 during a match
  n: number; // your last action that was counted
  seats: [Player | null, Player | null];
  wins: Pair; // matches won since these two have been playing with each other
  pile?: Pile;
  offer?: Offer;
  knock?: -1 | 1; // somebody wanted to come in whose app is older (-1) or newer (1) than the ones in here
  g?: Game;
}
/** A burger was counted. gold = 1: it won the golden order. All values are totals, never differences, so nothing can be counted twice. */
export interface TideMsg {
  t: "tide"; seat: Seat; o: number; q: number; push: number; gold: 0 | 1; tide: number; serves: Pair; best: Pair; next: Pair; hand: [Pair, Pair]; fill: [Pair, Pair];
}
/** late = after the end, old = from another match, order = not this order, fast = nobody is that quick, none = there is no such prank, away = the friend is not there. */
export type No = "late" | "old" | "order" | "fast" | "none" | "away";
export type Down =
  | RoomMsg
  | TideMsg
  | ({ t: "prank"; hand: [Pair, Pair]; fill: [Pair, Pair] } & Flight)
  /** Prank p is over: r = 1 countered, 0 it got him, 2 it has met another one in the air. */
  | { t: "out"; p: number; r: 0 | 1 | 2; landed: Pair }
  /** What my friend does to me, see "tease" above; 4 = we have poked each other at the same moment and bump our heads, told to both. */
  | { t: "tease"; k: number }
  | ({ t: "pose" } & Pose)
  | { t: "pong"; c: number; s: number }
  | { t: "ack"; n: number; no?: No };

/** Why the room hung up. After expired and replaced the phone stays away, after all others it comes back. */
export const CLOSE = { expired: 4000, away: 4001, bad: 4007, fast: 4008, replaced: 4009 } as const;
/** Why somebody was not let in. room_old: the room (and the friend in it) plays older rules than this app; app_old: the other way round. */
export const REFUSE = { bad: 400, no_room: 404, full: 409, room_old: 412, app_old: 426, slow: 429, busy: 503 } as const;

// ---------------------------------------------------------------- room codes and places

/** The first digit says where the room lives, so a code that is used again always finds its old place. */
export const PLACES: Record<string, string> = {
  "1": "apac-ne", "2": "apac-ne", // Japan, Korea: Tokyo or Osaka
  "3": "apac", "4": "apac", // mainland China, Hong Kong, Macau, Taiwan: the nearest place in Asia, mostly Hong Kong
  "5": "apac-se", "6": "weur", "7": "oc", "8": "wnam", "9": "enam",
};
const WEST_ASIA = ["AE", "AM", "AZ", "BH", "CY", "GE", "IL", "IQ", "IR", "JO", "KW", "LB", "OM", "PS", "QA", "SA", "SY", "TR", "YE"];
/** From the country of the person who opens the room, not from the data centre that answers. */
export function placeDigit(country: string | undefined, continent: string | undefined, longitude: number, rand: () => number): string {
  const half = Math.floor(rand() * 2);
  if (["CN", "HK", "MO", "TW", "MN"].includes(country ?? "")) return String(3 + half);
  if (["JP", "KR"].includes(country ?? "")) return String(1 + half);
  switch (continent) {
    case "AS": return WEST_ASIA.includes(country ?? "") ? "6" : "5";
    case "OC": return "7";
    case "EU": case "AF": return "6";
    case "NA": return longitude < -100 ? "8" : "9";
    case "SA": return "9";
  }
  return String(1 + half);
}
export function makeCode(digit: string, rand: () => number): string {
  for (;;) {
    const c = digit + String(Math.floor(rand() * 1e5)).padStart(5, "0");
    if (new Set(c).size > 2 && c !== "123456" && c !== "654321") return c; // the first ones people try
  }
}
/** One home has a whole /64 of IPv6 addresses, so they share one counter. */
export function ipKey(ip: string): string {
  if (!ip.includes(":")) return ip;
  const [head = "", tail] = ip.split("::"), a = head ? head.split(":") : [], b = tail ? tail.split(":") : [];
  const all = tail === undefined ? a : [...a, ...Array<string>(Math.max(0, 8 - a.length - b.length)).fill("0"), ...b];
  return all.slice(0, 4).map((x) => x.replace(/^0+(?=.)/, "").toLowerCase()).join(":");
}
