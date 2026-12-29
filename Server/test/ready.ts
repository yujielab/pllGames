// "npm run deploy" begins with this: do the app and the server mean the same address, and has everything the right form that only the owner knows?
// If not, it stops the deployment. It also names what is still missing before the game can go to the App Store.
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { unstable_readConfig } from "wrangler";

const server = join(import.meta.dirname, ".."), app = join(server, "../App");
export const config = unstable_readConfig({ config: join(server, "wrangler.jsonc") }, { hideWarnings: true });

/** `home` = the address in the app, `links` = the domains whose links open the app by themselves. */
export interface Settings { domain: string; vars: Record<string, string>; home: string; links: string[] }
export function settings(): Settings {
  const route = config.routes?.[0], text = (path: string) => readFileSync(path, "utf8");
  return {
    domain: typeof route === "object" && "custom_domain" in route && route.custom_domain ? route.pattern : "",
    vars: config.vars as Record<string, string>,
    home: /home = "([^"]+)"/.exec(text(join(server, "../Game/Sources/CuvenGame/Flow.swift")))?.[1] ?? "",
    links: readdirSync(app).filter((f) => f.endsWith(".entitlements")).flatMap((f) => [...text(join(app, f)).matchAll(/applinks:([^<?\s]+)/g)].map((m) => m[1]!)),
  };
}
/** `wrong` stops the deployment. `later` may still be empty, the pages leave out what belongs to it; but it has to be there before the game goes to the App Store. */
export function missing(s: Settings): { wrong: string[]; later: string[] } {
  const v = s.vars, at = `https://${s.domain}`, fits = (name: string, form: RegExp) => !v[name] || form.test(v[name]);
  const wrong: [boolean, string][] = [
    [/^([a-z0-9-]+\.)+[a-z]{2,}$/.test(s.domain) && !/\bexample\b/.test(s.domain), `routes: write the address of the server into wrangler.jsonc, on a domain in your Cloudflare account. Now it is "${s.domain}".`],
    [s.home === at, `Flow.home: the app looks for the server at ${s.home}, but it would be at ${at}. Both have to be the same (Game/Sources/CuvenGame/Flow.swift).`],
    [fits("TEAM_ID", /^[A-Z0-9]{10}$/), "TEAM_ID: ten characters, see developer.apple.com, Membership details."],
    [fits("CONTACT", /^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i), "CONTACT: a mail address."],
    [fits("PRIVACY_DATE", /^20\d\d-\d\d-\d\d$/), "PRIVACY_DATE: a day, like 2027-01-15."],
    [fits("STORE_URL", /^https:\/\/(apps\.apple\.com\/\S*id\d+|testflight\.apple\.com\/join\/\w+)$/), "STORE_URL: the address of the game in the App Store or in TestFlight, like https://apps.apple.com/app/id1234567890."],
  ];
  const later: [boolean, string][] = [
    [!!v.TEAM_ID && v.TEAM_ID !== "TEAMID0000", "TEAM_ID, from developer.apple.com, Membership details. Until then a link opens the web page, and only its button opens the game."],
    [s.links.includes(s.domain), `"Associated Domains" in the app, with the entry "applinks:${s.domain}". The same holds until then.`],
    [!!v.STORE_URL, "STORE_URL. Until then the pages have no button for those who do not have the game yet. An address in TestFlight will do."],
    [!!v.SELLER, "SELLER, the name under which the game is sold. The privacy page has to say who is responsible."],
    [!!v.CONTACT, "CONTACT, the mail address for the help and the privacy page."],
    [!!v.PRIVACY_DATE, "PRIVACY_DATE, the day from which the privacy page is valid."],
  ];
  const open = (list: [boolean, string][]) => list.filter(([ok]) => !ok).map(([, text]) => text);
  return { wrong: open(wrong), later: open(later) };
}

if (process.argv[1] === import.meta.filename) {
  const { wrong, later } = missing(settings());
  if (later.length) console.log(`Still missing before the game goes to the App Store:\n${later.map((x) => `  ${x}`).join("\n")}\n`);
  for (const x of wrong) console.log(`WRONG  ${x}`);
  console.log(wrong.length ? "\nNothing was deployed." : "Ready to be deployed.");
  process.exit(wrong.length ? 1 : 0);
}
