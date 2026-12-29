// Opens the packed browser version in Safari on a simulator, plays a little and takes pictures: node .github/safari.mjs <folder of the site> <out folder> <simulator> [zh|en]
// The page tells this script what it sees (errors, pictures a second, missing files); a probe that only exists here is added to it on the way. There is no real finger, so Safari keeps the sound asleep.
import { createServer } from 'node:http'
import { execFileSync, execFile } from 'node:child_process'
import { mkdirSync, readFileSync, statSync } from 'node:fs'
import { extname, join, normalize, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const [, , site, out, device, lang = 'zh'] = process.argv, here = dirname(fileURLToPath(import.meta.url)), short = device.replace(/[^A-Za-z0-9]+/g, '-'), began = Date.now()
mkdirSync(out, { recursive: true })
const say = (...x) => console.log(((Date.now() - began) / 1000).toFixed(1).padStart(6), ...x), simctl = (...a) => execFileSync('xcrun', ['simctl', ...a], { timeout: 120000 }).toString()
const id = simctl('list', 'devices', 'available').split('\n').filter((l) => l.startsWith(`    ${device} (`)).pop()?.match(/[0-9A-F-]{36}/)?.[0]; if (!id) throw new Error('no simulator called ' + device)

/** Runs inside the page. */
const probe = () => {
  const tell = (what, more) => fetch('/__say', { method: 'POST', body: JSON.stringify([what, more]) }).catch(() => {}), wait = (s) => new Promise((r) => setTimeout(r, s * 1000)), until = async (f, s) => { for (let i = 0; i < s * 5; i++) { if (f()) return true; await wait(0.2) } return false }
  addEventListener('error', (e) => tell('ERROR', `${e.message ?? ''} ${e.filename ?? ''}:${e.lineno ?? ''} ${e.error?.stack ?? ''} ${e.target?.src ?? ''}`), true); addEventListener('unhandledrejection', (e) => tell('ERROR', `${e.reason?.message ?? e.reason} ${e.reason?.stack ?? ''}`))
  for (const k of ['error', 'warn']) { const old = console[k]; console[k] = (...a) => { tell(k, a.map(String).join(' ')); old.apply(console, a) } }
  const pace = (s) => new Promise((ok) => { let n = 0, from = 0, last = 0, worst = 0; const f = (t) => { if (!from) from = last = t; else { n++; worst = Math.max(worst, t - last); last = t } if (t - from < s * 1000) requestAnimationFrame(f); else ok(`${(n / s).toFixed(0)} pictures a second, longest gap ${worst.toFixed(0)} ms`) }; requestAnimationFrame(f) })
  const shot = async (name) => { await tell('SHOT', name); await wait(2.5) }
  ;(async () => {
    tell('page', `${innerWidth} x ${innerHeight}, ${devicePixelRatio} pixels per point, ${navigator.userAgent}`); await wait(1); await shot('door-loading')
    if (!await until(() => document.querySelector('main.ready, main.failed'), 90)) return tell('END', 'the door never opened')
    await tell('door', document.querySelector('main').className); await shot('door'); document.getElementById('start').click()
    if (!await until(() => globalThis.game, 90)) return tell('END', 'the game never came')
    await wait(3); await shot('title'); await tell('title', await pace(5))
    game.command('played'); game.command('practise normal'); await wait(9); game.command('bot 0.85 3'); await shot('match'); await tell('match', await pace(12)); await shot('match-later')
    for (const c of ['moment incoming gull', 'moment incoming wave']) { game.command(c); await wait(2.2); await shot(c.split(' ').pop()); await wait(2) }
    game.command('result win'); await wait(6); await shot('result'); await tell('result', await pace(4)); game.command('room alone'); await wait(4); await shot('room')
    await tell('missing', [...(game.missing ?? [])].join(' ') || 'nothing'); tell('END', 'all seen')
  })()
}
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.wasm': 'application/wasm', '.webp': 'image/webp', '.mp3': 'audio/mpeg', '.ttf': 'font/ttf' }; let number = 0, bad = 0, lit = []
const over = new Promise((done) => createServer((q, r) => {
  const path = decodeURIComponent(q.url.split('?')[0])
  if (path === '/__say') {
    let b = ''; q.on('data', (d) => (b += d)); q.on('end', () => {
      const [what, more] = JSON.parse(b)
      if (what === 'SHOT') execFile('xcrun', ['simctl', 'io', id, 'screenshot', ...lit, join(out, `${short}-${lang}-${String(++number).padStart(2, '0')}-${more}.png`)], () => { r.writeHead(204); r.end() })
      else { say(what, more ?? ''); if (what === 'ERROR') bad++; r.writeHead(204); r.end(); if (what === 'END') done(more) }
    }); return
  }
  const f = join(site, normalize(path).replace(/\/$/, '/index.html'))
  try {
    if (path === '/__probe.js') { r.writeHead(200, { 'Content-Type': 'text/javascript' }); return r.end(`try { localStorage.setItem('page.lang', '${lang}') } catch {}; (${probe})()`) }
    let body = readFileSync(f); if (f.endsWith('index.html')) body = body.toString().replace('<script type="module"', '<script src="/__probe.js"></script>\n<script type="module"')
    r.writeHead(200, { 'Content-Type': TYPES[extname(f)] ?? 'application/octet-stream', 'Content-Length': f.endsWith('index.html') ? Buffer.byteLength(body) : statSync(f).size }); r.end(body)
  } catch { say('NOT THERE', path); r.writeHead(404); r.end() }
}).listen(8123))
say(device, id); simctl('bootstatus', id, '-b'); say('is ready')
if (device === 'iPhone Duo') {                                                   // it starts folded; the inner display is the third one
  const hinge = (...a) => say('hinge', execFileSync(join(here, 'hinge.sh'), a, { timeout: 120000 }).toString().trim().split('\n').pop())
  try { hinge('build'); hinge(id, '180'); lit = ['--display=3']; await new Promise((r) => setTimeout(r, 3000)) } catch (e) { say('no hinge, so it stays folded:', e.message.split('\n')[0]) }
}
simctl('openurl', id, 'http://127.0.0.1:8123/'); const end = await Promise.race([over, new Promise((r) => setTimeout(() => r('gave up after eight minutes'), 480000))])
say(`END: ${end}, ${bad} errors`); try { execFileSync('xcrun', ['simctl', 'io', id, 'screenshot', ...lit, join(out, `${short}-${lang}-99-end.png`)], { timeout: 60000 }) } catch {}
process.exit(end === 'all seen' && !bad ? 0 : 1)
