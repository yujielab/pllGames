// Drives the game from Node: opens it in a headless browser, moves the clock by hand, taps, holds, takes pictures.
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { readFileSync, existsSync, readdirSync, statSync } from 'node:fs'
import { join, dirname, extname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..')
const { chromium } = createRequire(import.meta.url)('playwright')

/** Windows of real devices: width, height, then safe area top, left, bottom, right. */
export const DEVICES = {
  duo: [951, 669, 0, 0, 34, 84], duoc: [678, 466, 0, 0, 21, 84], iphone: [852, 393, 0, 59, 21, 59], se: [667, 375, 0, 0, 0, 0], max: [956, 440, 0, 62, 21, 62], ipad: [1180, 820, 0, 0, 20, 0], mini: [1133, 744, 0, 0, 20, 0], pro13: [1376, 1032, 0, 0, 20, 0], upright: [820, 1180, 24, 0, 20, 0], half: [582, 820, 0, 0, 20, 0],
  // held the other way round: the camera of the Duo on the left; an iPad whose window shows its three buttons
  duol: [951, 669, 0, 84, 34, 0], duocl: [678, 466, 0, 84, 21, 0], padbar: [1180, 820, 50, 0, 20, 0],
}
const TYPES = { '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json', '.wasm': 'application/wasm', '.png': 'image/png', '.jpg': 'image/jpeg', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.flac': 'audio/flac', '.m4a': 'audio/mp4' }

/** name -> picture of the asset catalogue, with its size in points. */
export function artIndex() {
  const out = {}, walk = (d) => { for (const e of readdirSync(d)) { const p = join(d, e); if (e.endsWith('.imageset')) try { const c = JSON.parse(readFileSync(join(p, 'Contents.json'))), f = c.images.find((i) => i.filename)?.filename; if (f && existsSync(join(p, f))) { const b = readFileSync(join(p, f)); let w = 0, h = 0; if (f.endsWith('.png')) { w = b.readUInt32BE(16); h = b.readUInt32BE(20) } else { let i = 2; while (i < b.length) { const m = b[i + 1], l = b.readUInt16BE(i + 2); if (m >= 0xc0 && m <= 0xc3) { h = b.readUInt16BE(i + 5); w = b.readUInt16BE(i + 7); break } i += 2 + l } } out[e.slice(0, -9)] = { url: '/art' + join(p, f).slice(join(root, 'App/Art.xcassets').length) + '?' + statSync(join(p, f)).mtimeMs, w, h } } } catch { /* just being written */ } else if (statSync(p).isDirectory()) walk(p) } }
  if (existsSync(join(root, 'App/Art.xcassets'))) walk(join(root, 'App/Art.xcassets')); return out
}
export function serve({ port = 0, wasm } = {}) {
  const dirs = { '/art/': join(root, 'App/Art.xcassets'), '/fonts/': join(root, 'App/Fonts'), '/sounds/': join(root, 'App/Sounds'), '/': join(here, 'web') }
  const srv = createServer((q, r) => {
    const path = decodeURIComponent(q.url.split('?')[0]); let body, type = TYPES[extname(path)] ?? 'text/html'
    try {
      if (path === '/art.json') body = JSON.stringify(artIndex()); else if (path === '/game.wasm') body = readFileSync(wasm); else if (path === '/sounds.json') body = JSON.stringify(existsSync(dirs['/sounds/']) ? readdirSync(dirs['/sounds/']) : [])
      else { const d = Object.keys(dirs).find((k) => path.startsWith(k)); body = readFileSync(join(dirs[d], path === '/' ? 'index.html' : path.slice(d.length))) }
      r.writeHead(200, { 'Content-Type': type, 'Cache-Control': 'no-store' }); r.end(body)
    } catch { r.writeHead(404); r.end() }
  })
  return new Promise((ok) => srv.listen(port, () => ok({ port: srv.address().port, close: () => srv.close() })))
}
const findWasm = (scratch) => ['Products/Release-webassembly-wasm32', 'Products/Debug-webassembly-wasm32'].map((d) => join(scratch, 'out', d, 'PreviewHost.wasm')).filter(existsSync).sort((a, b) => statSync(b).mtimeMs - statSync(a).mtimeMs)[0]

/** One browser with any number of games in it. */
export async function browser({ scratch = join(here, process.env.SCRATCH ?? ".build"), wasm = process.env.WASM ?? findWasm(scratch) } = {}) {
  if (!wasm) throw new Error('No build found. Run Preview/build.sh first.')
  const srv = await serve({ wasm }), b = await chromium.launch({ args: ['--disable-dev-shm-usage', '--disable-gpu', '--font-render-hinting=none'] })
  return {
    port: srv.port,
    async open({ device = 'duo', scale = 1, lang = 'zh', before = [], seed = 7, live = false } = {}) {
      const [w, h, ...safe] = Array.isArray(device) ? device : DEVICES[device], ctx = await b.newContext({ viewport: { width: w, height: h }, deviceScaleFactor: scale }), page = await ctx.newPage(), errors = []
      page.on('pageerror', (e) => errors.push(String(e.message ?? e).split('\n')[0])); page.on('console', (m) => { if ((m.type() === 'error' && !/net::ERR_/.test(m.text())) || m.text().startsWith('LATE ') || m.text().includes('Fatal error')) errors.push(m.text()) })
      await page.addInitScript((s) => { globalThis.MANUAL = true }, 0); await page.goto(`http://localhost:${srv.port}/`); await page.waitForFunction(() => globalThis.start)
      await page.evaluate(async ([size, safe, scale, before, live]) => { globalThis.game = await globalThis.start({ size, safe, scale, before }); if (live) game.manual = false }, [[w, h], safe, scale, [`lang ${lang}`, ...before], live])
      let finger = 0
      const g = {
        page, errors, width: w, height: h, safe,
        step: (s = 1 / 60) => page.evaluate((s) => game.step(s), s),
        command: (c) => page.evaluate((c) => game.command(c), c),
        /** Coordinates in points from the top left corner. */
        down: async (x, y) => { finger++; await page.evaluate(([i, x, y]) => game.pointer(0, i, x, y), [finger, x, y]); return finger },
        move: (i, x, y) => page.evaluate(([i, x, y]) => game.pointer(1, i, x, y), [i, x, y]), up: (i, x, y) => page.evaluate(([i, x, y]) => game.pointer(2, i, x, y), [i, x, y]),
        tap: async (x, y, hold = 0.06) => { const i = await g.down(x, y); await g.step(hold); await g.up(i, x, y); await g.step(1 / 60) },
        resize: (d) => { const [w, h, ...s] = Array.isArray(d) ? d : DEVICES[d]; return page.setViewportSize({ width: w, height: h }).then(() => page.evaluate(([w, h, s]) => game.resize(w, h, s), [w, h, s])) },
        shot: async (path) => { await g.step(1 / 60); await page.locator('canvas').screenshot({ path }) },
        /** Sounds since the last call, missing pictures, draw calls of the last frame, messages of the game. */
        report: () => page.evaluate(() => { const r = { sounds: game.sounds.splice(0), loops: game.loops, music: game.music, missing: [...game.missing], draws: game.draws, log: game.log.splice(0) }; return r }),
        close: () => ctx.close(),
      }
      return g
    },
    async close() { await b.close(); srv.close() },
  }
}
