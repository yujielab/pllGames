// Lets somebody play the running game step by step from the command line, seeing only pictures and hearing only words.
//   node session.mjs start <name> [duo] [zh] [--before "…"] [--do "…"]     opens the game in the background
//   node session.mjs <name> [--shot out/x.jpg] tap 100,200 wait .5 hold 300,400,.8 …       the steps of steps.mjs, then a picture with rulers in points
//   node session.mjs <name> stop
// WASM=<file> plays another build (all tools here understand it). Game time only passes in the steps. Before every touch `--think` seconds go by (default .35), because a person needs them too.
import { spawn } from 'node:child_process'
import { createServer } from 'node:http'
import { mkdirSync, readFileSync, writeFileSync, rmSync, existsSync } from 'node:fs'
import { join, dirname, resolve } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), [, , first, ...rest] = process.argv, file = (name) => join(here, 'out', 'session', name + '.json')
const HEAR = [[/^ui_(tap|key|toggle|back)/, 'a wooden click'], [/^ui_error/, 'a dull double knock'], [/^ui_join/, 'two friendly notes'], [/^ui_stamp/, 'a stamp'], [/whoosh|curtain/, 'a rushing wave'], [/^sizzle_start/, 'meat starts to sizzle'], [/^press/, 'a squashing sound with sizzling'],
  [/^flip/, 'a scrape and a slap'], [/^cue_flip/, 'a bright ting from the griddle'], [/^cue_done/, 'a double ting from the griddle'], [/^burn/, 'an angry hiss from the griddle'], [/^pick/, 'a small clatter'], [/^drop/, 'something soft lands'], [/^squirt/, 'a squirt'], [/^land/, 'a xylophone note'], [/^wobble/, 'a wobble'],
  [/^slip/, 'something slides off'], [/^undo/, 'a pop backwards'], [/^bell_dull/, 'a dull bell'], [/^bell/, 'a ship bell'], [/^plate/, 'a plate'], [/^tide_back/, 'water rushing towards you'], [/^tide/, 'water rushing away'], [/^lead_up/, 'a happy little fanfare'], [/^lead_down/, 'a sad little tune'],
  [/^golden_won/, 'a big fanfare'], [/^golden/, 'a shiny fanfare'], [/^horn/, 'a ship horn'], [/^tick/, 'a tick'], [/^whistle/, 'a whistle'], [/^count_go/, 'a loud chord'], [/^count/, 'a drum beat'], [/^sink/, 'a gurgling splash'], [/^float_full/, 'a ringing glass'], [/^throw/, 'a throw'], [/^incoming/, 'a falling whistle'],
  [/^gull/, 'a gull'], [/^octopus|^ink/, 'something slimy'], [/^roller/, 'a roaring wave'], [/^hold/, 'a creaking rope'], [/^fish|^slap/, 'a wet slap'], [/^voice|^laugh|^gasp|^cheer/, 'a cartoon voice']]
const hear = (n) => HEAR.find(([r]) => r.test(n))?.[1] ?? 'a sound'

if (first === 'start') {
  const [name, ...args] = rest; mkdirSync(join(here, 'out', 'session'), { recursive: true }); rmSync(file(name), { force: true })
  spawn(process.execPath, [fileURLToPath(import.meta.url), 'serve', name, ...args], { detached: true, stdio: 'ignore', cwd: here }).unref()
  for (let i = 0; i < 300 && !existsSync(file(name)); i++) await new Promise((r) => setTimeout(r, 100))
  console.log(existsSync(file(name)) ? `${name} is open` : 'the game did not open'); process.exit(existsSync(file(name)) ? 0 : 1)
} else if (first === 'serve') {
  const [name, ...args] = rest, o = { device: 'duo', lang: 'zh', before: [] }, dos = []; for (const a of args.splice(0, args.findIndex((x) => x.startsWith('--')) < 0 ? args.length : args.findIndex((x) => x.startsWith('--')))) /^(zh|en)$/.test(a) ? o.lang = a : o.device = a; let think = .35, last = Date.now()
  for (let i = 0; i < args.length; i += 2) { const k = args[i].slice(2), v = args[i + 1]; if (k === 'before') o.before.push(v); else if (k === 'do') dos.push(v); else if (k === 'think') think = +v; else o[k] = k === 'device' && v.includes(',') ? v.split(',').map(Number) : v }
  const { browser } = await import('./drive.mjs'), { act } = await import('./steps.mjs'), b = await browser(), g = await b.open(o)
  await g.step(); for (const d of dos) { await g.command(d); await g.step() } await g.report()
  const picture = () => g.page.evaluate(() => {                                    // the glass, with rulers outside of it
    const c = document.querySelector('canvas'), w = parseFloat(c.style.width) || c.width, h = parseFloat(c.style.height) || c.height, m = 26, p = document.createElement('canvas'); p.width = w + m; p.height = h + m
    const x = p.getContext('2d'); x.fillStyle = '#111'; x.fillRect(0, 0, p.width, p.height); x.drawImage(c, m, m, w, h); x.fillStyle = '#fff'; x.strokeStyle = '#888'; x.font = '10px sans-serif'
    for (let i = 0; i <= w; i += 50) { x.fillText(i, m + i + 2, 10); x.beginPath(); x.moveTo(m + i, i % 100 ? 18 : 12); x.lineTo(m + i, m); x.stroke() }
    for (let i = 0; i <= h; i += 50) { x.fillText(i, 1, m + i + 10); x.beginPath(); x.moveTo(i % 100 ? 18 : 12, m + i); x.lineTo(m, m + i); x.stroke() }
    return p.toDataURL('image/jpeg', .85).split(',')[1]
  })
  const srv = createServer((q, r) => { let t = ''; q.on('data', (d) => t += d).on('end', async () => {
    last = Date.now(); const { steps, shot, stop } = JSON.parse(t), out = {}
    try {
      if (stop) { r.end('{}'); await b.close(); process.exit(0) }
      const t0 = await g.page.evaluate(() => game.time)
      for (const s of steps) { if (['tap', 'hold', 'down', 'drag'].includes(s[0])) await g.step(think); await act(g, [s]) }
      if (!steps.length) await g.step(1 / 60)
      const rep = await g.report(), heard = {}; for (const s of rep.sounds) { const w = hear(s); heard[w] = (heard[w] ?? 0) + 1 }
      out.seconds = +(await g.page.evaluate(() => game.time) - t0).toFixed(2); out.heard = Object.entries(heard).map(([w, n]) => n > 1 ? `${w} (${n} times)` : w); out.errors = g.errors.splice(0)
      writeFileSync(shot, Buffer.from(await picture(), 'base64')); out.picture = shot
    } catch (e) { out.error = String(e.message ?? e) }
    r.end(JSON.stringify(out))
  }) })
  srv.listen(0, '127.0.0.1', () => writeFileSync(file(name), JSON.stringify({ port: srv.address().port, pid: process.pid })))
  setInterval(() => { if (Date.now() - last > 20 * 60e3) b.close().finally(() => process.exit(0)) }, 30e3)       // nobody plays any more
} else {
  if (!first || !existsSync(file(first))) { console.log('No such session. First: node session.mjs start <name>'); process.exit(1) }
  const { port } = JSON.parse(readFileSync(file(first))), n = Date.now(), post = (body) => fetch(`http://127.0.0.1:${port}/`, { method: 'POST', body: JSON.stringify(body) }).then((r) => r.json())
  if (rest[0] === 'stop') { await post({ stop: 1 }); rmSync(file(first)); console.log('closed'); process.exit(0) }
  let shot = join(here, 'out', 'session', `${first}_${n}.jpg`); if (rest[0] === '--shot') { shot = resolve(rest[1]); rest.splice(0, 2) } mkdirSync(dirname(shot), { recursive: true })
  const steps = []; for (let i = 0; i < rest.length; i += 2) steps.push([rest[i].replace(/^--/, ''), rest[i + 1] ?? ''])
  const r = await post({ steps, shot }); console.log(r.error ? 'ERROR ' + r.error : `${r.seconds} s passed. You hear: ${r.heard.join(', ') || 'nothing new'}.${r.errors.length ? ' ERRORS ' + r.errors : ''}\n${r.picture}`)
}
