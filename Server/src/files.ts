// The pictures and fonts of the web pages, built into the Worker, so that one upload brings everything. They lie in public/ (see pictures.py).
import icon from "../public/icon.png";
import og from "../public/og.jpg";
import ticket from "../public/p/ferry_ticket.png";
import copy from "../public/p/icon_copy.png";
import coral from "../public/p/sign_coral.png";
import coralDown from "../public/p/sign_coral_down.png";
import sea from "../public/p/sign_sea.png";
import seaDown from "../public/p/sign_sea_down.png";
import latin from "../public/p/latin.woff2";
import signs from "../public/p/signs.woff2";
import latinLicence from "../public/p/LilitaOne-OFL.txt";
import signsLicence from "../public/p/ZCOOLQingKeHuangYou-OFL.txt";

const FILES: Record<string, [body: ArrayBuffer | string, type: string]> = {
  "/icon.png": [icon, "image/png"],
  "/og.jpg": [og, "image/jpeg"],
  "/p/ferry_ticket.png": [ticket, "image/png"],
  "/p/icon_copy.png": [copy, "image/png"],
  "/p/sign_coral.png": [coral, "image/png"],
  "/p/sign_coral_down.png": [coralDown, "image/png"],
  "/p/sign_sea.png": [sea, "image/png"],
  "/p/sign_sea_down.png": [seaDown, "image/png"],
  "/p/latin.woff2": [latin, "font/woff2"],
  "/p/signs.woff2": [signs, "font/woff2"],
  "/p/LilitaOne-OFL.txt": [latinLicence, "text/plain; charset=utf-8"],
  "/p/ZCOOLQingKeHuangYou-OFL.txt": [signsLicence, "text/plain; charset=utf-8"],
};

/** A picture or a font, or nothing when the path is something else. */
export function file(path: string, req: Request): Response | undefined {
  const f = Object.hasOwn(FILES, path) && (req.method === "GET" || req.method === "HEAD") ? FILES[path] : undefined;
  return f && new Response(req.method === "HEAD" ? null : f[0], { headers: { "Content-Type": f[1], "Cache-Control": "public, max-age=604800", "X-Content-Type-Options": "nosniff" } });
}
