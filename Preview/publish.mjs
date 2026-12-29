// Packs the browser version into one folder that needs no server of its own: node Preview/publish.mjs <PreviewHost.wasm of a release build> <out folder> [--scale .75]
// With wasm-opt (npm i binaryen; WASM_OPT=<its path>, or in the PATH) the program gets a third smaller, that takes two and a half minutes more.
// The pictures of a group lie on a few WebP sheets, all effects in one MP3, every piece of music in its own. Nothing in it is loaded from elsewhere. Practice only: a page has no line to a friend.
import { createRequire } from 'node:module'
import { execFileSync, spawn } from 'node:child_process'
import { copyFileSync, existsSync, mkdirSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs'
import { basename, dirname, join } from 'node:path'
import { fileURLToPath } from 'node:url'
import { gzipSync } from 'node:zlib'
import { cpus } from 'node:os'
import { artIndex } from './drive.mjs'
import { CLICK } from './web/audio.js'
const here = dirname(fileURLToPath(import.meta.url)), root = join(here, '..'), sharp = createRequire(join(root, 'Art/package.json'))('sharp')
const [wasm, out, ...rest] = process.argv.slice(2), option = (n, d) => rest.includes('--' + n) ? +rest[rest.indexOf('--' + n) + 1] : d
const SCALE = option('scale', .75), QUALITY = option('quality', 88), GAP = 4, WIDE = 2048, HIGH = 4096
if (!wasm || !out) throw new Error('publish.mjs <PreviewHost.wasm> <out folder>')
rmSync(out, { recursive: true, force: true }); for (const d of ['art', 'sound', 'font', 'page']) mkdirSync(join(out, d), { recursive: true })
const kb = (f) => Math.round(statSync(join(out, f)).size / 1024), run = (list, n, f) => { let i = 0; return Promise.all(Array.from({ length: n }, async () => { while (i < list.length) await f(list[i++]) })) }

// MARK: The program, beside all the rest

function bare(b) {                                                               // without names and notes for debuggers: a quarter of the size
  let p = 8; const keep = [b.subarray(0, 8)]
  while (p < b.length) { const from = p, id = b[p++]; let n = 0, s = 0; for (;;) { const x = b[p++]; n += (x & 127) * 2 ** s; s += 7; if (x < 128) break } p += n; if (id) keep.push(b.subarray(from, p)) }
  return Buffer.concat(keep)
}
const game = join(out, 'game.wasm'); writeFileSync(game, bare(readFileSync(wasm)))
const smaller = new Promise((ok, bad) => {
  const may = ['bulk-memory', 'sign-ext', 'nontrapping-float-to-int', 'mutable-globals', 'multivalue', 'reference-types', 'tail-call', 'extended-const'].map((f) => '--enable-' + f)
  const p = spawn(process.env.WASM_OPT ?? 'wasm-opt', ['-Os', ...may, game, '-o', game], { stdio: ['ignore', 'inherit', 'inherit'] })
  p.on('error', () => { console.log('no wasm-opt here: the program stays as large as it is'); ok() }); p.on('close', (c) => c ? bad(new Error('wasm-opt')) : ok())
})

// MARK: Pictures

/** Lays boxes on sheets, the tallest first, each at the lowest free place. */
function lay(boxes) {
  const wide = Math.max(WIDE, ...boxes.map((b) => b.w + GAP)), sheets = []
  const place = (s, b) => {
    let best = null
    for (let i = 0; i < s.line.length; i++) {
      const x = s.line[i].x; if (x + b.w + GAP > wide) break
      let y = 0, left = b.w + GAP; for (let j = i; left > 0; j++) { y = Math.max(y, s.line[j].y); left -= s.line[j].w - (j === i ? x - s.line[j].x : 0) }
      if (y + b.h + GAP <= HIGH && (!best || y < best.y)) best = { x, y }
    }
    if (!best) return false
    const a = best.x, z = a + b.w + GAP, next = []; let isIn = false
    for (const p of s.line) {
      const e = p.x + p.w
      if (e <= a || p.x >= z) { if (p.x >= z && !isIn) { next.push({ x: a, w: z - a, y: best.y + b.h + GAP }); isIn = true } next.push(p); continue }
      if (p.x < a) next.push({ x: p.x, w: a - p.x, y: p.y })
      if (!isIn) { next.push({ x: a, w: z - a, y: best.y + b.h + GAP }); isIn = true }
      if (e > z) next.push({ x: z, w: e - z, y: p.y })
    }
    if (!isIn) next.push({ x: a, w: z - a, y: best.y + b.h + GAP })
    s.line = next; Object.assign(b, best); s.boxes.push(b); return true
  }
  for (const b of boxes.sort((a, b) => b.h - a.h || b.w - a.w)) if (!sheets.some((s) => place(s, b))) { const s = { line: [{ x: 0, w: wide, y: 0 }], boxes: [] }; if (!place(s, b)) throw new Error('too large: ' + b.name); sheets.push(s) }
  return sheets
}
const art = artIndex(), groups = {}
for (const [name, a] of Object.entries(art)) { const m = /\/([^/]+)\.spriteatlas\//.exec(a.url), g = m ? m[1] : name; (groups[g] ??= []).push({ name, file: join(root, 'App/Art.xcassets', a.url.replace(/^\/art\//, '').split('?')[0]), W: a.w, H: a.h }) }
const sheets = {}, jobs = []
await run(Object.entries(groups), cpus().length, async ([g, list]) => {
  await Promise.all(list.map(async (p) => { const m = await sharp(p.file).metadata(); p.w = Math.max(1, Math.round(m.width * SCALE)); p.h = Math.max(1, Math.round(m.height * SCALE)) }))
  const all = lay(list); sheets[g] = all.map((s, i) => ({ file: `art/${g}${all.length > 1 ? '_' + i : ''}.webp`, pics: Object.fromEntries(s.boxes.map((b) => [b.name, [b.x, b.y, b.w, b.h, b.W, b.H]])) }))
  all.forEach((s, i) => jobs.push({ s, file: sheets[g][i].file }))
})
await run(jobs, 3, async ({ s, file }) => {
  const width = Math.max(...s.boxes.map((b) => b.x + b.w)), height = Math.max(...s.boxes.map((b) => b.y + b.h)), alone = s.boxes.length === 1
  const parts = await Promise.all(s.boxes.map(async (b) => ({ input: await sharp(b.file).resize(b.w, b.h, { fit: 'fill', kernel: 'lanczos3' }).toColourspace('srgb').png({ compressionLevel: 1 }).toBuffer(), left: b.x, top: b.y })))
  const sheet = alone && !(await sharp(s.boxes[0].file).metadata()).hasAlpha ? sharp(parts[0].input) : sharp({ create: { width, height, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } }, limitInputPixels: false }).composite(parts)
  await sheet.webp({ quality: QUALITY, alphaQuality: 100, effort: 4, smartSubsample: true }).toFile(join(out, file))
})

// MARK: Sound

const mp3 = (samples, channels, rate, file, quality) => new Promise((ok, bad) => {
  const p = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'f32le', '-ar', rate, '-ac', channels, '-i', '-', '-map_metadata', '-1', '-c:a', 'libmp3lame', '-q:a', quality, join(out, file)], { stdio: ['pipe', 'inherit', 'inherit'] })
  p.on('close', (c) => c ? bad(new Error(file)) : ok()); p.stdin.end(Buffer.from(samples.buffer, samples.byteOffset, samples.byteLength))
})
const pcm = (file, channels, rate) => { const b = execFileSync('ffmpeg', ['-v', 'error', '-i', file, '-f', 'f32le', '-ar', rate, '-ac', channels, '-'], { maxBuffer: 1 << 30 }); return new Float32Array(b.buffer.slice(b.byteOffset, b.byteOffset + b.length)) }
/** A click of a millisecond whose top lies exactly at CLICK. */
const click = (o, channels, rate) => { const n = Math.round(rate * .0005), at = Math.round(CLICK * rate); for (let i = -n; i <= n; i++) for (let c = 0; c < channels; c++) o[(at + i) * channels + c] = .9 * Math.cos(i / n * Math.PI / 2) ** 2 }
const S = join(root, 'App/Sounds'), FROM = .25, ROUND = .06, endless = new Set(['harbour_loop', 'crane_loop', 'sizzle_loop', 'hold']), marks = {}, list = readdirSync(S).filter((f) => f.endsWith('.wav')).sort()
{
  const rate = 44100, all = list.map((f) => [f.slice(0, -4), pcm(join(S, f), 1, rate)]), gap = Math.round(.06 * rate); let at = Math.round(FROM * rate)
  for (const [n, a] of all) { at += gap; marks[n] = [at / rate, a.length / rate]; at += a.length + gap }
  const o = new Float32Array(at); click(o, 1, rate)
  // what goes round and round is written a little longer at both ends, so that the seam is as smooth as in the original
  for (const [n, a] of all) { const p = Math.round(marks[n][0] * rate); o.set(a, p); if (endless.has(n)) for (let i = 0; i < gap; i++) { o[p + a.length + i] = a[i % a.length]; o[p - 1 - i] = a[a.length - 1 - i % a.length] } }
  await mp3(o, 1, rate, 'sound/effects.mp3', 3)
}
const music = {}
await run(readdirSync(S).filter((f) => f.endsWith('.flac')), 3, async (f) => {
  const n = f.slice(0, -5), rate = 32000, a = pcm(join(S, f), 2, rate), from = Math.round(FROM * rate), more = Math.round(ROUND * rate), o = new Float32Array(2 * (from + more) + a.length + 2 * more), p = 2 * (from + more)
  click(o, 2, rate); o.set(a, p); if (/title|match|room|_loop/.test(n)) for (let i = 0; i < 2 * more; i++) { o[p + a.length + i] = a[i]; o[p - 2 * more + i] = a[a.length - 2 * more + i] }
  music[n] = { file: `sound/${n}.mp3`, start: p / 2 / rate, length: a.length / 2 / rate }; await mp3(o, 2, rate, music[n].file, 2)
})

// MARK: Letters and the page

for (const f of readdirSync(join(root, 'App/Fonts'))) copyFileSync(join(root, 'App/Fonts', f), join(out, 'font', f))
for (const f of ['host.js', 'audio.js']) copyFileSync(join(here, 'web', f), join(out, f))
for (const f of readdirSync(join(here, 'site'))) copyFileSync(join(here, 'site', f), join(out, f))
for (const n of ['logo', 'layer_bun_bottom', 'layer_patty', 'layer_cheddar', 'layer_lettuce', 'layer_tomato', 'layer_bun_top', 'sign_coral', 'sign_cream']) if (art[n]) await sharp(join(root, 'App/Art.xcassets', art[n].url.replace(/^\/art\//, '').split('?')[0])).webp({ quality: 90, alphaQuality: 100, smartSubsample: true }).toFile(join(out, 'page', n + '.webp'))
await smaller
const files = {}; for (const d of ['', 'art', 'sound', 'font']) for (const f of readdirSync(join(out, d))) if (statSync(join(out, d, f)).isFile() && !/\.(html|js)$/.test(f)) files[d ? `${d}/${f}` : f] = statSync(join(out, d, f)).size
writeFileSync(join(out, 'contents.js'), `// Written by Preview/publish.mjs: what lies where, and how large every file is; so many pixels of a sheet stand for one unit of the drawing.\nexport const FINE = ${2 * SCALE}\nexport const files = ${JSON.stringify(files)}\nexport const sheets = ${JSON.stringify(sheets)}\nexport const effects = { file: 'sound/effects.mp3', marks: ${JSON.stringify(marks)} }\nexport const music = ${JSON.stringify(music)}\n`)
const sum = (p) => Math.round(Object.entries(files).filter(([f]) => f.startsWith(p)).reduce((a, [, n]) => a + n, 0) / 1024)
console.log(`${Object.keys(files).length + 4} files; game ${kb('game.wasm')} KB (packed ${Math.round(gzipSync(readFileSync(join(out, 'game.wasm'))).length / 1024)}), ${jobs.length} sheets ${sum('art')} KB, effects ${kb('sound/effects.mp3')} KB, music ${sum('sound/music')} KB, letters ${sum('font')} KB`)
