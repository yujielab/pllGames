// Starts the local runtime in its own process group and stops exactly this group again.
import { spawn, type ChildProcess } from "node:child_process";
import { mkdirSync } from "node:fs";
import { createServer } from "node:net";
import { join } from "node:path";
import { sleep } from "./bot.ts";

const freePort = () => new Promise<number>((done) => { const s = createServer().listen(0, "127.0.0.1", () => { const p = (s.address() as { port: number }).port; s.close(() => done(p)); }); });

/** `vars` = other values than in wrangler.jsonc, as NAME:value. */
export async function start(define = "__TEST__:true", vars: string[] = []): Promise<{ base: string; pid: number; log: () => string; stop: () => Promise<void> }> {
  const port = await freePort(), home = join(import.meta.dirname, "..");
  const dir = join(home, ".wrangler", "test", `${Date.now()}-${port}`); // the local database of this run; may be thrown away at any time
  mkdirSync(dir, { recursive: true });
  // Local only: no account, no token, no statistics, no look-up of the own location.
  const env: NodeJS.ProcessEnv = { ...process.env, WRANGLER_SEND_METRICS: "false", WRANGLER_HIDE_BANNER: "true", CLOUDFLARE_CF_FETCH_ENABLED: "false", CI: "1", NO_COLOR: "1", WRANGLER_LOG_PATH: join(dir, "logs") };
  for (const k of Object.keys(env)) if (/^(CLOUDFLARE_API|CF_API|CLOUDFLARE_ACCOUNT)/.test(k)) delete env[k];
  const child: ChildProcess = spawn(join(home, "node_modules/.bin/wrangler"),
    ["dev", "--local", "--ip", "127.0.0.1", "--port", String(port), "--inspector-port", "0", "--persist-to", dir, "--infer-origin-from-routes=false", "--define", define, ...vars.flatMap((v) => ["--var", v]), "--show-interactive-dev-session=false"],
    { cwd: home, env, detached: true, stdio: ["ignore", "pipe", "pipe"] });
  let out = "";
  child.stdout!.on("data", (d) => (out += d));
  child.stderr!.on("data", (d) => (out += d));
  let gone = false;
  child.on("exit", () => (gone = true));
  process.on("exit", () => { if (!gone) try { process.kill(-child.pid!, "SIGKILL"); } catch {} }); // also after a crash of the test itself
  const stop = async () => {
    const alive = () => { try { process.kill(-child.pid!, 0); return true; } catch { return false; } };
    if (alive()) process.kill(-child.pid!, "SIGTERM");
    for (let i = 0; i < 50 && alive(); i++) await sleep(100);
    if (alive()) process.kill(-child.pid!, "SIGKILL");
  };
  const base = `http://127.0.0.1:${port}`;
  for (let i = 0; i < 300; i++) {
    if (gone) break;
    try { if ((await fetch(`${base}/none`)).status === 404) return { base, pid: child.pid!, log: () => out, stop }; } catch {}
    await sleep(100);
  }
  await stop();
  throw new Error("the local runtime did not start\n" + out);
}
