// The web pages: what a friend sees who taps the link without having the game, and the pages that the App Store asks for.
// No cookies, nothing from other servers, nothing is counted. Pictures and fonts lie in public/ (see pictures.py).
import { SIGNS } from "./signs.ts";
import { SCRIPT, STYLE } from "./look.ts";
import { CODE } from "./protocol.ts";
import type { Env } from "./worker.ts";

type Lang = "zh" | "en";
/** apple = iPhone or iPad (which calls itself a Mac), chat = the browser inside WeChat or QQ, which opens no other apps, other = no version for it yet. */
type Place = "apple" | "wechat" | "chat" | "other";
interface Visit { lang: Lang; place: Place; origin: string; path: string; env: Env }

const TEXT = {
  zh: {
    title: "码头对决：房间 ", inviting: "朋友在码头等你。抄起锅铲，三分钟，看谁被淹！",
    call: "朋友叫你来对决！", code: "房间号", copy: "复制", copied: "复制好了", open: "打开游戏", get: "下载游戏", join: "进朋友的房间",
    what: "三分钟汉堡大战：谁的店先被淹，谁就输。免费，不用注册。",
    silent: "没反应？打开游戏，点「进房间」，输入房间号。", later: "刚装好？再点一次这个链接就行。", got: "装好以后回到这一页，点「进朋友的房间」。", ask: "还没有游戏？问问发链接的朋友。",
    wechat: "微信里打不开游戏。点右上角「…」，选「在浏览器打开」。", chat: "这里打不开游戏。点右上角，选「在浏览器打开」。",
    byHand: "也可以自己打开游戏，点「进房间」，输入房间号。", other: "目前只有 iPhone 和 iPad 版。在 iPhone 或 iPad 上打开这个链接，就能进房间。",
    home: "Cuven Hamburger 码头对决", homeCall: "码头对决", homeText: "两个朋友，两家汉堡店，中间一道潮水。汉堡做得越好，水就越往对面涌。三分钟，看谁被淹！", system: "适用于 iPhone 和 iPad。",
    noStore: "App Store 里还没有这个游戏。发链接给你的朋友知道怎么装。",
    wrong: "这个链接不完整", wrongText: "房间号是六个数字。请朋友再发一次，或者打开游戏，点「进房间」，自己输。",
    lost: "这里没有码头", lostText: "这个网址下面什么都没有。朋友发给你的链接最后是六个数字。",
    privacy: "隐私政策", support: "帮助", language: "English", picture: "两个厨师隔着一个大汉堡互相瞪眼，海鸥站在汉堡上。",
  },
  en: {
    title: "Pier Showdown: room ", inviting: "Your friend is waiting on the pier. Grab a spatula: three minutes, and one of you gets washed out!",
    call: "Your friend wants a duel!", code: "Room code", copy: "Copy", copied: "Copied", open: "Open the game", get: "Get the game", join: "Join your friend",
    what: "A three-minute burger fight: the first shop under water loses. Free, no sign-up.",
    silent: "Nothing happened? Open the game, tap “Join a room” and type the code.", later: "Just installed it? Tap this link again.", got: "When it is installed, come back to this page and tap “Join your friend”.", ask: "No game yet? Ask the friend who sent you this link.",
    wechat: "WeChat cannot open the game. Tap “…” at the top right, then “Open in Browser”.", chat: "The game cannot be opened from here. Tap the top right corner, then “Open in Browser”.",
    byHand: "Or open the game yourself, tap “Join a room” and type the code.", other: "For iPhone and iPad only, for now. Open this link on an iPhone or iPad to enter the room.",
    home: "Cuven Hamburger: Pier Showdown", homeCall: "Pier Showdown", homeText: "Two friends, two burger shops, one tide in between. The better your burgers, the higher the water at the other shop. Three minutes, and one of you gets washed out!", system: "For iPhone and iPad.",
    noStore: "The game is not in the App Store yet. The friend who sent you the link knows how to get it.",
    wrong: "Part of this link is missing", wrongText: "A room code has six digits. Ask your friend to send the link again, or open the game, tap “Join a room” and type the code.",
    lost: "There is no pier here", lostText: "Nothing can be found at this address. A link from a friend ends with six digits.",
    privacy: "Privacy policy", support: "Help", language: "中文", picture: "Two cooks glare at each other over a big burger, with a gull sitting on top of it.",
  },
} satisfies Record<Lang, Record<string, string>>;

export function page(path: string, req: Request, env: Env): Response {
  if (req.method !== "GET" && req.method !== "HEAD") return new Response(null, { status: 405, headers: { Allow: "GET, HEAD" } });
  const v: Visit = { lang: language(req), place: place(req.headers.get("User-Agent") ?? ""), origin: new URL(req.url).origin, path, env }, t = TEXT[v.lang];
  const code = /^\/r\/([^/]*)\/?$/.exec(path)?.[1];
  if (code !== undefined) return CODE.test(code) ? room(v, code) : poster(v, t.wrong, [t.wrongText], 404);
  switch (path) {
    case "/": return poster(v, t.homeCall, [t.homeText, t.system]);
    case "/get": return env.STORE_URL ? new Response(null, { status: 302, headers: { Location: env.STORE_URL, "Cache-Control": "no-store" } }) : poster(v, t.homeCall, [t.noStore]);
    case "/privacy": return letter(v, t.privacy, privacy(v));
    case "/support": return letter(v, t.support, support(v));
    default: return poster(v, t.lost, [t.lostText], 404);
  }
}
/** What the browser asks for; ?l= is the link at the foot of each page. */
function language(req: Request): Lang {
  const wish = new URL(req.url).searchParams.get("l"), known = (x: string | null | undefined): x is Lang => x === "zh" || x === "en";
  if (known(wish)) return wish;
  const first = (req.headers.get("Accept-Language") ?? "").toLowerCase().split(",").map((x) => x.trim().slice(0, 2)).find(known);
  return first ?? (["CN", "HK", "MO", "TW"].includes((req.cf?.country as string | undefined) ?? "") ? "zh" : "en");
}
function place(agent: string): Place {
  if (/Android|Windows|Linux|CrOS|Harmony/i.test(agent)) return "other";
  return /MicroMessenger/i.test(agent) ? "wechat" : /\bQQ\//.test(agent) ? "chat" : "apple";
}

// ---------------------------------------------------------------- pages

/** The page behind the link of a room. Most who see it do not have the game yet: what it is, first get it, then join. The digits always work,
 *  and the help comes when a tap on "join" has opened nothing (see SCRIPT). */
function room(v: Visit, code: string): Response {
  const t = TEXT[v.lang], shown = `${code.slice(0, 3)} ${code.slice(3)}`, isHere = v.place === "apple", isInChat = v.place === "wechat" || v.place === "chat";
  const store = v.env.STORE_URL, link = `cuvenhamburger://r/${code}`, get = store && isInChat ? sign("get", store, t.get, "blue") : "";
  const signs = !isHere ? get : store ? sign("get", store, `1 ${t.get}`) + sign("open", link, `2 ${t.join}`, "blue") : sign("open", link, t.join);
  const hint = isHere ? [t.silent, store ? t.later : t.ask] : [isInChat ? t.byHand : t.other];
  const guide = isInChat ? `<p class="guide"><b>${phrases(v.place === "wechat" ? t.wechat : t.chat)}</b><svg viewBox="0 0 52 52" aria-hidden="true"><path d="M8 46C10 26 20 17 36 15" fill="none" stroke="#211A2C" stroke-width="12" stroke-linecap="round"/><path d="M28 4L48 11L36 29Z" fill="#FF6B57" stroke="#211A2C" stroke-width="4" stroke-linejoin="round"/><path d="M8 46C10 26 20 17 36 15" fill="none" stroke="#FF6B57" stroke-width="5" stroke-linecap="round"/></svg></p>` : "";
  const id = /\/id(\d+)/.exec(v.env.STORE_URL)?.[1];
  return html(v, {
    title: t.title + shown, about: t.inviting, isPrivate: true,
    head: isHere && id ? `<meta name="apple-itunes-app" content="app-id=${id}, app-argument=${v.origin}/r/${code}">` : "", // the system's own banner: it knows whether the game is installed
    body: `<body class="room${isHere ? " here" : ""}">${guide}${scene(v)}<main class="sea"><h1>${t.call}</h1>${isHere ? `<p class="what">${phrases(t.what)}</p>` : ""}
<div class="ticket"><p class="label">${t.code}</p><p class="code"><span class="off">${[...code].join(" ")}</span><span id="code" aria-hidden="true">${shown}</span></p>
<button class="copy" id="copy" type="button" value="${code}" data-done="${t.copied}" hidden><span role="status">${t.copy}</span></button></div>
${signs ? `<div class="signs">${signs}</div>` : ""}${strip(hint, `id="hint" data-mac="${t.other}"${isHere && store ? ` data-got="${t.got}" hidden` : ""}`)}${foot(v)}</main></body>`,
  });
}
/** A picture, a headline and a few sentences. */
function poster(v: Visit, call: string, text: string[], status = 200): Response {
  const t = TEXT[v.lang], isLink = status === 404 && v.place === "apple", store = v.env.STORE_URL && v.place !== "other" ? sign("get", v.env.STORE_URL, t.get, "blue") : "";
  const signs = (isLink ? sign("open", "cuvenhamburger://", t.open) : "") + store;
  return html(v, { title: status === 200 ? t.home : call, about: t.homeText, status, isPrivate: status !== 200, body: `<body class="poster">${scene(v)}<main class="sea"><h1>${call}</h1>${strip(text)}${signs ? `<div class="signs">${signs}</div>` : ""}${foot(v)}</main></body>` });
}
/** Something to read. */
function letter(v: Visit, call: string, body: string): Response {
  return html(v, { title: `${call} · Cuven Hamburger`, about: call, body: `<body class="long">${scene(v)}<main class="sea"><h1>${call}</h1><article>${body}</article>${foot(v)}</main></body>` });
}

const sign = (id: string, link: string, text: string, look = "") => `<a class="sign ${look}" id="${id}" href="${safe(link)}">${text}</a>`;
const strip = (lines: string[], more = "") => `<div class="strip" ${more}>${lines.map((x) => `<p>${phrases(x)}</p>`).join("")}</div>`;
/** Chinese text breaks only between phrases, not in the middle of a word. */
const phrases = (text: string) => text.replace(/[^，。？！]*[\u4e00-\u9fff][^，。？！]*[，。？！]+/g, "<span>$&</span>");
const scene = (v: Visit) => `<img class="scene" src="/og.jpg" width="1200" height="630" alt="${TEXT[v.lang].picture}">`;
function foot(v: Visit): string {
  const t = TEXT[v.lang], link = (path: string, text: string, lang = v.lang) => `<a href="${path}?l=${lang}" hreflang="${lang}" lang="${lang}">${text}</a>`;
  return `<footer>${v.path === "/privacy" ? "" : link("/privacy", t.privacy)}${v.path === "/support" ? "" : link("/support", t.support)}${link(safe(v.path), t.language, v.lang === "zh" ? "en" : "zh")}</footer>`;
}
const safe = (text: string) => text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);

interface Sheet { title: string; about: string; body: string; head?: string; status?: number; isPrivate?: boolean }
function html(v: Visit, s: Sheet): Response {
  const nonce = crypto.randomUUID(), title = safe(s.title), about = safe(s.about), picture = `${v.origin}/og.jpg`;
  const text = `<!doctype html>
<html lang="${v.lang === "zh" ? "zh-Hans" : "en"}"><head><meta charset="utf-8"><title>${title}</title>
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="description" content="${about}">
<meta name="theme-color" content="#2F86D6">${s.isPrivate ? `<meta name="robots" content="noindex">` : ""}
<meta property="og:title" content="${title}"><meta property="og:description" content="${about}"><meta property="og:type" content="website"><meta property="og:site_name" content="Cuven Hamburger">
<meta property="og:url" content="${safe(v.origin + v.path)}"><meta property="og:image" content="${picture}"><meta property="og:image:width" content="1200"><meta property="og:image:height" content="630"><meta name="twitter:card" content="summary_large_image">
<link rel="icon" href="/icon.png"><link rel="apple-touch-icon" href="/icon.png"><link rel="preload" href="/p/latin.woff2" as="font" type="font/woff2" crossorigin>${v.lang === "zh" ? `<link rel="preload" href="${SIGNS}" as="font" type="font/woff2" crossorigin>` : ""}
${s.head ?? ""}<style nonce="${nonce}">${STYLE}</style></head>
${s.body}<script nonce="${nonce}">${SCRIPT}</script></html>`;
  return new Response(text, {
    status: s.status ?? 200,
    headers: {
      "Content-Type": "text/html; charset=utf-8", "Cache-Control": "no-cache", Vary: "Accept-Language, User-Agent",
      "Content-Security-Policy": `default-src 'none'; img-src 'self' data:; font-src 'self'; style-src 'nonce-${nonce}'; script-src 'nonce-${nonce}'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'`,
      "Referrer-Policy": "no-referrer", "X-Content-Type-Options": "nosniff", "Strict-Transport-Security": "max-age=31536000",
    },
  });
}

// ---------------------------------------------------------------- things to read

/** What only the owner knows may still be missing (see wrangler.jsonc): then the sentence around it is left out. */
const mail = (v: Visit) => v.env.CONTACT && `<a href="mailto:${safe(v.env.CONTACT)}">${safe(v.env.CONTACT)}</a>`;
const paragraphs = (list: string[][]) => list.map(([head, text]) => `<h2>${head}</h2><p>${text}</p>`).join("");

function support(v: Visit): string {
  return v.lang === "zh"
    ? `<p>需要帮忙？${mail(v) ? `写信到 ${mail(v)}。` : "先看看下面这几条。"}</p>` + paragraphs([
        ["朋友进不来", "核对 6 位房间号，两台设备都连上网，两边都更新到最新版。"],
        ["链接打不开游戏", "打开游戏，点「进房间」，输入房间号。在微信里先点右上角「…」，选「在浏览器打开」。"],
        ["别的 App 能上网，游戏不行", "去「设置」，找到本游戏，打开「无线数据」。"],
        ["比赛中断线", "不用管，游戏会自己连回来。25 秒内回来，比赛接着打；再久，这局不算，谁也不输。"],
      ])
    : `<p>Need help? ${mail(v) ? `Write to ${mail(v)}.` : "Have a look at these first."}</p>` + paragraphs([
        ["Your friend cannot join", "Check the six digits, connect both devices to the internet, update the game on both."],
        ["The link does not open the game", "Open the game, tap “Join a room” and type the code. In WeChat, first tap “…” at the top right, then “Open in Browser”."],
        ["Other apps are online, the game is not", "Open Settings, find the game and allow wireless data."],
        ["The connection breaks during a match", "Just wait: the game comes back by itself. Within 25 seconds the match goes on. After that it does not count, and nobody loses."],
      ]);
}
/** Every sentence has to be true. What a phone sends is in protocol.ts, what is stored in room.ts, what Cloudflare logs in README.md. */
function privacy(v: Visit): string {
  const isZh = v.lang === "zh", date = safe(v.env.PRIVACY_DATE), who = [safe(v.env.SELLER), mail(v)].filter(Boolean).join(isZh ? "，" : ", "), them = `<a href="https://www.cloudflare.com/privacypolicy/" rel="noreferrer">cloudflare.com/privacypolicy</a>`;
  const first = [date && (isZh ? `生效日期：${date}。` : `Valid from ${date}.`), who && (isZh ? `负责人：${who}。` : `Responsible: ${who}.`)].filter(Boolean).join(isZh ? "" : " "), top = first && `<p>${first}</p>`;
  return isZh
    ? `${top}<p>一句话：不用账号，不用名字，没有广告，不跟踪你。</p>` + paragraphs([
        ["哪些内容会离开你的设备", "你开房间或进房间时，游戏会把房间号、游戏规则的版本、你选的厨师、带了几只幸运鸭，以及你在比赛里和两场之间的操作（比如做鬼脸）发到我们的服务器，这样朋友的设备才能显示出来。只要房间还在，服务器就记着你们这一晚打成什么样，比如比分。游戏还会为每个房间随机生成一串密码，断线以后服务器靠它认出你的位置。第一次打开时，游戏会和服务器打一声招呼，不带任何关于你的内容。和所有服务器一样，我们的服务器也会看到你设备的网络地址（IP 地址）。"],
        ["用来做什么", "只用来把你们两个连在一起、让比赛保持同步、查找故障，以及防止有人攻击服务器或乱猜房间号。我们不会用它联系你，不会用它在以后认出你，不会用它分析你，也不会交给别人。"],
        ["保存多久", "两个人都离开以后，最多 15 分钟，房间和里面的所有内容就会删除。我们使用的平台 Cloudflare 会把访问服务器的记录保留最多 31 天。里面可能有 IP 地址、时间和访问的网址，没有你的操作。平台自己的备份最多保留 30 天，里面只有房间号、你们这一晚打成什么样，还有时间，没有关于你是谁的内容。"],
        ["谁在帮我们", `我们的服务器运行在美国 Cloudflare 公司的平台上。Cloudflare 按合同代我们处理这些数据，并且必须加以保护。它自己的隐私政策：${them}`],
        ["留在你设备上的内容", "你的设置、学完了哪些教学，还有上一个房间和里面的比分，只存在你自己的设备上。删除游戏，它们也就没了。"],
        ["崩溃报告", "如果你在系统设置里允许，苹果会把崩溃报告发给我们。报告只说明哪里出错、是什么型号的设备，不包含你的比赛内容。"],
        ["这些网页", "我们的网页不用 Cookie，也不加载别家的内容。"],
        ["关于孩子", "不用提供任何个人信息就能玩，玩家之间也不能互相发文字。"],
        ["你的权利", `你可以问我们有哪些关于你的资料，也可以要求删除。因为没有账号，通常只有上面说的访问记录，它到期会自动删除。${mail(v) ? `如果你给我们写信，我们只用来回复你。联系：${mail(v)}。` : ""}`],
      ])
    : `${top}<p>In short: no account, no name, no advertising, no tracking.</p>` + paragraphs([
        ["What leaves your device", "When you open or join a room, the game sends the room code, the version of its rules, the cook you picked, how many lucky ducks you take along, and what you do in a match and between two matches (making a face, for example) to our server, so that your friend’s device can show it. As long as the room exists, the server remembers how the evening between the two of you stands, such as the score. For every room the game also makes up a random secret, by which the server finds your place again when the connection breaks. When it is opened for the first time, the game says hello to our server without telling anything about you. Like every server, ours also sees the internet address (IP address) of your device."],
        ["What it is used for", "Only to connect the two of you, to keep the match in step, to find faults and to protect the server against attacks and code guessing. We do not use it to contact you, to recognise you later or to build a profile of you, and we do not pass it on to anyone else."],
        ["How long", "The room and everything in it are deleted at the latest 15 minutes after both players have left. Our hosting provider Cloudflare keeps a log of the requests to our server for up to 31 days. It can contain the IP address, the time and the web address that was called. It does not contain your moves. The provider’s own backups are kept for up to 30 days. They hold the room code, how the evening between the two of you stands, and times, and nothing about who you are."],
        ["Who helps us", `Our server runs at Cloudflare, Inc., USA. Cloudflare handles this data on our behalf, under its contract with us, and has to protect it. Its own policy: ${them}`],
        ["On your device", "Your settings, the lessons you have finished, and your last room with its score are stored on your device only. Deleting the game deletes them."],
        ["Crash reports", "If you allow it in the system settings, Apple sends us crash reports. They describe the fault and the device model, not your matches."],
        ["These web pages", "Our web pages use no cookies and load nothing from other companies."],
        ["Children", "The game can be played without giving any personal details, and players cannot send each other text."],
        ["Your rights", `You can ask what we have about you and ask us to delete it. Without an account that is usually only the request log described above, which deletes itself.${mail(v) ? ` If you write to us, we use your message only to answer it. Contact: ${mail(v)}.` : ""}`],
      ]);
}
