// Two games in two pages of one browser meet in a room of the real server (wrangler dev on this computer, real sockets, the real clock) and play a short match.
//   node duel.mjs              --shots <dir> = with pictures           needs a build (build.sh) and the packages of ../Server (npm ci)
// In the middle one of them is in a tunnel for some seconds. At the end both screens and the room have to tell the same story.
// What can go wrong on the way is played in cases.mjs, on a clock that the test turns; this is the proof that the real parts fit together.
import { mkdirSync } from 'node:fs'
import { connect, createServer } from 'node:net'
import { start } from '../Server/test/server.ts'
import { browser } from './drive.mjs'
import { codeOf, known, view } from './phones.mjs'

const i = process.argv.indexOf('--shots'), shots = i > 0 ? process.argv[i + 1] : ''; let bad = 0
if (shots) mkdirSync(shots, { recursive: true })
const ok = (is, what, detail = '') => { if (!is) bad++; console.log(`${is ? 'ok  ' : 'FAIL'} ${what}  ${detail}`) }, sleep = (ms) => new Promise((r) => setTimeout(r, ms))

/** The way of one phone to the server. In a tunnel nothing gets through and nobody is told so; what was said meanwhile arrives when it ends. */
const way = (port) => new Promise((done) => {
  const ends = new Set(), w = { isDead: false, tunnel(on) { w.isDead = on; for (const e of ends) on ? e.pause() : e.resume() }, close() { srv.close(); for (const e of ends) e.destroy() } }
  const srv = createServer((phone) => {
    const server = connect(port, '127.0.0.1')
    for (const [a, b] of [[phone, server], [server, phone]]) { ends.add(a); a.on('data', (d) => b.write(d)).on('error', () => {}).on('close', () => { ends.delete(a); b.destroy() }); if (w.isDead) a.pause() }
  }).listen(0, '127.0.0.1', () => done(Object.assign(w, { port: srv.address().port })))
})

const tune = { rules: { match: { length: 45_000, highTide: 35_000, knockoutFrom: 45_000 } }, times: {} }
const srv = await start(), b = await browser(), ways = []
async function phone(name, chef, device, lang) {
  const w = await way(new URL(srv.base).port), g = await b.open({ device, lang, before: ['set profile=' + JSON.stringify(known(chef))], live: true }); ways.push(w)
  const p = { name, ...g, way: w, room: null, lines: 0, state: () => g.page.evaluate(() => game.state()) }
  g.page.on('websocket', (s) => { p.lines++; s.on('framereceived', (f) => { const m = JSON.parse(f.payload); if (m.t === 'room') p.room = m }) })
  p.shoot = async (what) => { if (shots) await g.page.locator('canvas').screenshot({ path: `${shots}/${name}_${what}.png` }) }
  p.until = async (what, f, max = 20) => {
    for (const end = Date.now() + max * 1000; ; await sleep(80)) { const s = await p.state(); if (s.match) p.last = s.match; if (f(s)) return s; if (Date.now() > end) { await p.shoot('stuck'); throw new Error(`${name} waits ${max} s for ${what} and sees ${view(s)}`) } }
  }
  await g.command(`server http://127.0.0.1:${w.port}/tune/${encodeURIComponent(JSON.stringify(tune))}`); await g.page.evaluate(() => game.run()); await sleep(3000)       // nobody taps before the title stands
  return p
}
try {
  const A = await phone('A', 0, 'duo', 'zh'), B = await phone('B', 1, 'iphone', 'en'), isPlaying = (s) => s.screen === 'MatchScreen' && !s.sheets.length && s.match?.clock > 0.3, isOver = (s) => s.screen === 'ResultScreen'
  await A.command('open'); const code = codeOf(await A.until('the six digits', codeOf))
  await B.command(`link https://burger.cuven.us/r/${code}`); await B.until('the room', (s) => s.screen === 'RoomScreen'); await A.until('his friend', () => A.room?.seats.every((x) => x?.on)); ok(true, 'both are in the room', code)
  await A.command('ready'); if (!B.room.seats[B.room.you].rdy) await B.command('ready')
  await Promise.all([A, B].map((p) => p.until('the bell', isPlaying, 15))); await A.command('bot 0.9 1'); await B.command('bot 0.6 2'); await sleep(9000)
  const bells = await Promise.all([A, B].map((p) => p.page.evaluate(() => performance.timeOrigin / 1000 + game.time - game.state().match.clock))), apart = Math.abs(bells[0] - bells[1])
  ok(apart < 0.1, 'the bell has rung for both at the same moment', `${(apart * 1000).toFixed(0)} ms apart`); await A.shoot('match'); await B.shoot('match')
  B.way.tunnel(true); await sleep(6000); await A.shoot('friend_is_away'); await B.shoot('tunnel'); B.way.tunnel(false)
  await A.until('his friend again', () => A.room.seats.every((x) => x?.on), 12); ok(isPlaying(await B.state()) && B.lines > 1, 'after a tunnel of 6 s the match goes on', `${B.lines} lines`)
  await Promise.all([A, B].map((p) => p.until('the result', isOver, 60))); await sleep(2500); await A.shoot('result'); await B.shoot('result')
  const r = A.room.g?.res; ok(r && JSON.stringify(r) === JSON.stringify(B.room.g?.res), 'both have heard the same result', JSON.stringify(r))
  for (const p of [A, B]) { const me = p.room.you, s = [r.serves[me], r.serves[1 - me]]; ok(String(p.last.serves) === String(s), `${p.name} has seen every burger`, `${p.last.serves} of ${s}`) }
  // Two messages are no faults: after a refused line the page asks with an ordinary request whether there is a network at all, and a room answers 400 to that;
  // and the first curtain stands there before anything can have been loaded.
  for (const p of [A, B]) { const { missing } = await p.report(), faults = [...p.errors.filter((e) => !/status of 400|^LATE curtain/.test(e)), ...missing]; ok(!faults.length, `${p.name} has no fault`, faults.slice(0, 3).join(' | ')) }
} catch (e) { ok(false, e.message) } finally { for (const w of ways) w.close(); await b.close(); await srv.stop() }
process.exit(bad ? 1 : 0)
