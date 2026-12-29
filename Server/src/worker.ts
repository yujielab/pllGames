// The front door: opens rooms, checks everything that needs no room, and serves the few web pages.
import { COOKS, CODE, DUCKS, PLACES, REFUSE, TOKEN, ipKey, makeCode, placeDigit, type Tune } from "./protocol.ts";
import { BOOKS } from "./rules.ts";
import { file } from "./files.ts";
import { page } from "./pages.ts";
import type { Room } from "./room.ts";
export { Room } from "./room.ts";

declare const __TEST__: boolean;

export interface Env {
  ROOMS: DurableObjectNamespace<Room>;
  JOIN_LIMIT: RateLimit;
  CREATE_LIMIT: RateLimit;
  TEAM_ID: string; // of the Apple Developer account, ten characters
  BUNDLE_ID: string;
  STORE_URL: string; // empty until the app is in the store
  SELLER: string; // legal name, contact address and date for the privacy page
  CONTACT: string;
  PRIVACY_DATE: string;
}

// A test build also plays "version 2", which is the same, to try what happens when only one of two friends has updated.
if (__TEST__) BOOKS[2] = BOOKS[1]!;

const random = () => crypto.getRandomValues(new Uint32Array(1))[0]! / 2 ** 32;
const refuse = (e: keyof typeof REFUSE) => Response.json({ e }, { status: REFUSE[e], headers: e === "slow" ? { "Retry-After": "60" } : {} });
const whole = (v: string | null, min: number, max: number) => v !== null && /^\d{1,6}$/.test(v) && +v >= min && +v <= max;
/** Too old for this server, or so new that the server does not know it yet: the first can be mended by the player, the second only by us. */
const unknownRules = (rules: number) => refuse(rules < Math.min(...Object.keys(BOOKS).map(Number)) ? "app_old" : "busy");
const known = (rules: number) => BOOKS[rules] !== undefined;

/** The address is only used as a key of the counter at this data centre. It is not stored and not logged. */
const caller = (req: Request) => ipKey((__TEST__ && req.headers.get("x-test-ip")) || req.headers.get("CF-Connecting-IP") || "?");
const room = (env: Env, code: string) => env.ROOMS.getByName(code, { locationHint: PLACES[code[0]!] as DurableObjectLocationHint });

/** What a test build understands in addition: /tune/{json}/v1/... changes numbers of this one room, and browsers may play. */
interface Extra { tune?: Tune; browser?: string }

export default {
  async fetch(req, env): Promise<Response> {
    const url = new URL(req.url), extra: Extra = {};
    let path = url.pathname;
    if (__TEST__) {
      const t = /^\/tune\/([^/]+)(\/.*)$/.exec(path);
      if (t) { extra.tune = JSON.parse(decodeURIComponent(t[1]!)); path = t[2]!; }
      const p = /^cuven, *([^,]+)$/.exec(req.headers.get("Sec-WebSocket-Protocol") ?? "")?.[1];
      if (p) extra.browser = p;
      if (req.method === "OPTIONS") return crossOrigin(new Response(null, { status: 204 }));
    }
    const ws = /^\/v1\/rooms\/([^/]+)\/ws$/.exec(path);
    if (ws) { const r = await enter(req, env, url, ws[1]!, extra); return __TEST__ && extra.browser ? tellBrowser(r) : r; }
    if (path === "/v1/rooms" && req.method === "POST") { const r = await open(req, env, url, extra); return __TEST__ ? crossOrigin(r) : r; }
    if (path === "/v1/hello") return new Response(null, { status: 204 }); // the first request of a new app, so that the system asks for the network early
    if (path === "/.well-known/apple-app-site-association") return association(env);
    if (__TEST__) {
      const t = /^\/test\/(\d{6})\/(peek|crash)$/.exec(path);
      if (t?.[2] === "peek") return Response.json(await room(env, t[1]!).peek());
      if (t) { await room(env, t[1]!).crash().catch(() => {}); return new Response("ok"); }
    }
    return file(path, req) ?? page(path, req, env);
  },
} satisfies ExportedHandler<Env>;

/** POST /v1/rooms?rules=1. Answer: { code }. The room is empty: whoever opened it enters like everybody else. */
async function open(req: Request, env: Env, url: URL, extra: Extra): Promise<Response> {
  const rules = url.searchParams.get("rules");
  if (!whole(rules, 0, 9999)) return refuse("bad");
  if (!known(+rules!)) return unknownRules(+rules!);
  if (!(await env.CREATE_LIMIT.limit({ key: caller(req) })).success) return refuse("slow");
  const cf = req.cf as IncomingRequestCfProperties | undefined;
  const digit = placeDigit(cf?.country, cf?.continent, Number(cf?.longitude ?? 0), random);
  for (let i = 0; i < 5; i++) {
    const code = makeCode(digit, random);
    if (await room(env, code).create(code, +rules!, extra.tune)) return Response.json({ code }, { status: 201 });
  }
  return refuse("busy");
}

/** GET /v1/rooms/482913/ws?rules=1&ch=1&any=0&aid=0&seat=-1&seen=0&re=0&make=0 with the phone's token, as a WebSocket.
 *  ch, aid = cook and number of ducks, for a room that does not know me yet; any = 1: I have never chosen a cook, so give me another one if my friend is the same; seat = the place I had here before, -1 = none; re = 1: I was in a match here, seen = the last prank of it that I know;
 *  make = 1: open the room again under these digits if it is gone. */
async function enter(req: Request, env: Env, url: URL, code: string, extra: Extra): Promise<Response> {
  const token = (__TEST__ && extra.browser) || /^Bearer (.+)$/.exec(req.headers.get("Authorization") ?? "")?.[1] || "", q = url.searchParams, rules = q.get("rules");
  const isFine = TOKEN.test(token) && req.headers.get("Upgrade")?.toLowerCase() === "websocket" && whole(rules, 0, 9999) && whole(q.get("ch"), 0, COOKS - 1) && whole(q.get("aid") ?? "0", 0, DUCKS) && whole(q.get("any") ?? "0", 0, 1)
    && /^(-1|0|1)$/.test(q.get("seat") ?? "-1") && /^\d{0,6}$/.test(q.get("seen") ?? "");
  if (!isFine) return refuse("bad");
  if (!known(+rules!)) return unknownRules(+rules!);
  // Coming back has a counter of its own: nobody loses a match because a neighbour on the same address mistypes codes.
  const isBack = q.get("re") === "1", key = (isBack ? "re " : "") + caller(req);
  if (!(await env.JOIN_LIMIT.limit({ key })).success) return refuse("slow");
  if (!CODE.test(code)) return refuse("no_room");
  if (q.get("make") === "1" && !isBack && !(await env.CREATE_LIMIT.limit({ key: "make " + caller(req) })).success) return refuse("slow");
  // The room gets only what it needs. It never sees the address.
  const headers = new Headers({ Upgrade: "websocket", Authorization: `Bearer ${token}`, "x-code": code });
  if (__TEST__ && extra.browser) headers.set("x-browser", "1");
  if (__TEST__ && extra.tune) headers.set("x-tune", JSON.stringify(extra.tune));
  const res = await room(env, code).fetch(new Request(url, { headers }));
  // A wrong code costs ten times as much as a right one: about six guesses a minute, but plenty of reconnects.
  if (res.status === REFUSE.no_room && !isBack) await env.JOIN_LIMIT.limit({ key, delta: 9 });
  return res;
}

/** Universal links. Apple fetches this file without redirects and wants JSON. */
function association(env: Env): Response {
  const body = { applinks: { details: [{ appIDs: [`${env.TEAM_ID}.${env.BUNDLE_ID}`], components: [{ "/": "/r/*", comment: "room links" }] }] } };
  return Response.json(body, { headers: { "Cache-Control": "public, max-age=3600" } });
}

// ---------------------------------------------------------------- test build only: the game in a browser

function crossOrigin(r: Response): Response {
  const h = new Headers(r.headers);
  h.set("Access-Control-Allow-Origin", "*");
  h.set("Access-Control-Allow-Headers", "*, Authorization");
  return new Response(r.body, { status: r.status, headers: h });
}
/** A browser cannot see why a WebSocket was refused: so let it in and hang up with the reason. */
function tellBrowser(r: Response): Response {
  if (r.status === 101) return r;
  const { 0: client, 1: ws } = new WebSocketPair();
  ws.accept();
  ws.close(4000 + r.status, "refused");
  return new Response(null, { status: 101, webSocket: client, headers: { "Sec-WebSocket-Protocol": "cuven" } });
}
