// The web pages, and the file that ties our links to the app.
import { base, check } from "./kit.ts";

const read = async (path: string, lang = "zh-CN,zh;q=0.9", agent = "Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.2 Mobile/15E148 Safari/604.1") => {
  const r = await fetch(base + path, { redirect: "manual", headers: { "Accept-Language": lang, "User-Agent": agent } });
  return { r, html: await r.text(), h: (k: string) => r.headers.get(k) ?? "" };
};

export async function pages(): Promise<void> {
  const j = await fetch(`${base}/.well-known/apple-app-site-association`, { redirect: "manual" }), body: any = await j.json();
  check("pages", "apple-app-site-association is JSON without a redirect and names our app", j.status === 200 && j.headers.get("content-type")?.startsWith("application/json") && body.applinks.details[0].components[0]["/"] === "/r/*" && /^[A-Z0-9]{10}\.com\.cuven\.hamburger$/.test(body.applinks.details[0].appIDs[0]), body.applinks.details[0].appIDs);
  const zh = await read("/r/482913"), en = await read("/r/482913", "en-GB,en;q=0.8");
  check("pages", "the link page speaks the language of the browser and shows the code large", zh.html.includes('lang="zh-Hans"') && zh.html.includes("482 913") && zh.html.includes("码头对决") && en.html.includes('lang="en"') && en.html.includes("482 913") && en.html.includes("Pier Showdown"));
  check("pages", "a big button opens the game", [zh, en].every((p) => p.html.includes('href="cuvenhamburger://r/482913"')));
  check("pages", "the preview in a chat has title, words and picture", [zh, en].every((p) => ["og:title", "og:description", "og:image", "og:type", "twitter:card"].every((k) => p.html.includes(k)) && p.html.includes(`${base}/og.jpg`)));
  const outside = [...(zh.html + en.html).matchAll(/(?:src|href)="(https?:[^"]+)"/g)].map((m) => m[1]!).filter((u) => !u.startsWith(base) && !u.startsWith("https://apps.apple.com/"));
  check("pages", "nothing is loaded from elsewhere, no cookies, no traces", !outside.length && [zh, en].every((p) => !p.r.headers.has("set-cookie") && p.h("content-security-policy").includes("default-src 'none'") && p.h("referrer-policy") === "no-referrer"), outside);
  const chat = await read("/r/482913", "zh-CN", "Mozilla/5.0 (iPhone; CPU iPhone OS 26_2 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 MicroMessenger/8.0.60 Language/zh_CN");
  check("pages", "inside WeChat the page explains the way to the browser, elsewhere it does not", chat.html.includes("在浏览器打开") && !zh.html.includes("在浏览器打开"));
  const other = await read("/r/482913", "en", "Mozilla/5.0 (Linux; Android 16; Pixel 10) AppleWebKit/537.36 Chrome/143.0.0.0 Mobile Safari/537.36");
  check("pages", "a phone that cannot play gets an honest answer", other.html.includes("iPhone and iPad") && !other.html.includes('id="open"') && !/>[^<]*目前只有 iPhone/.test(zh.html));
  const wrong = await read("/r/12ab56"), lost = await read("/nothing/here", "en"), odd = await read("/r/%3Cscript%3Ealert(1)%3C/script%3E");
  check("pages", "a wrong link leads to a friendly page with a way on", [wrong, lost, odd].every((p) => p.r.status === 404 && p.h("content-type").startsWith("text/html") && p.html.length > 500) && !odd.html.includes("<script>alert"));
  const [p1, p2, s1, s2] = await Promise.all([read("/privacy"), read("/privacy", "en"), read("/support"), read("/support", "en")]);
  check("pages", "privacy and support in both languages", p1!.html.includes("隐私") && p2!.html.includes("Privacy") && s1!.html.includes("需要帮忙") && s2!.html.includes("Need help"));
  const store = await read("/get"), post = await fetch(`${base}/r/482913`, { method: "POST" }), head = await fetch(`${base}/r/482913`, { method: "HEAD" });
  check("pages", "/get leads to the App Store, or says that the game is not there yet", (store.r.status === 302 && store.h("location").startsWith("https://apps.apple.com/")) || (store.r.status === 200 && store.html.includes("App Store")), store.r.status);
  check("pages", "pages are only read", post.status === 405 && head.status === 200, [post.status, head.status]);
  const og = await fetch(`${base}/og.jpg`);
  check("pages", "the picture for the preview is there and may be kept", og.status === 200 && og.headers.get("content-type") === "image/jpeg" && /max-age=\d{5,}/.test(og.headers.get("cache-control") ?? "") && (await og.arrayBuffer()).byteLength > 50_000);
  const hello = await fetch(`${base}/v1/hello`);
  check("pages", "the first word of a new app is answered", hello.status === 204);
}
