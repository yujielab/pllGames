// Plays whole matches with real touches and reports what went wrong.
//   node player.mjs [--device duo] [--lang zh] [--do "practise normal"] [--skill .7] [--seed 1] [--matches 1] [--shots dir --every 15]
// Prints one line per match: result, serves, slowest frame, nodes at the start and at the end, sounds, missing pictures, errors, longest time without any sound.
import { browser } from './drive.mjs'
import { mkdirSync } from 'node:fs'
import { join } from 'node:path'
const a = process.argv.slice(2), opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1] }, dir = opt('shots'), every = +opt('every', 15), jobs = Array.from({ length: +opt('matches', 1) }, (_, i) => +opt('seed', 1) + i), b = await browser()
if (dir) mkdirSync(dir, { recursive: true })
await Promise.all(Array.from({ length: Math.min(4, jobs.length) }, async () => {
  for (let seed; (seed = jobs.shift()) !== undefined;) {
    const g = await b.open({ device: opt('device', 'duo'), lang: opt('lang', 'zh'), before: [`set seed=${seed}`] }), t0 = Date.now(); await g.step(); await g.page.evaluate((s) => { game.seed = s * 101 }, seed); await g.command('played'); await g.command(opt('do', 'practise normal'))
    await g.page.evaluate(async ([skill, seed]) => { game.canvas ??= document.querySelector('canvas'); game.bot = (await import('/bot.js')).default(game, { skill, seed }) }, [+opt('skill', .7), seed])
    let end = null, worst = 0, first = null, most = 0, shots = 0
    for (let t = 0; t < 260 && !end; t += every) {
      const r = await g.page.evaluate(async (s) => { let last; const w = await game.play(s, () => { last = game.bot.tick(); if (last?.match && !last.match.running && last.match.clock > 20) game.over = (game.over ?? 0) + 1; return !(game.over > 240) }, 20); return { w, s: game.state(), over: game.over > 240 } }, every)
      worst = Math.max(worst, r.w); first ??= r.s.nodes; most = Math.max(most, r.s.nodes); if (dir) await g.shot(join(dir, `m${seed}_${String(shots++).padStart(2, '0')}.png`)); if (r.over || (!r.s.match && t > 30)) end = r.s
    }
    const r = await g.report(), ev = await g.page.evaluate(() => game.events.filter((e) => e[1] === 1).map((e) => e[0])), gap = ev.slice(1).reduce((m, t, i) => Math.max(m, t - ev[i]), 0), n = {}; for (const s of r.sounds) n[s] = (n[s] ?? 0) + 1
    const m = end?.match, notes = await g.page.evaluate(() => game.bot.notes)
    console.log(JSON.stringify({ seed, screen: end?.screen ?? 'NOT OVER', left: m?.left, tide: m?.tide, serves: m?.serves, notes, seconds: +((Date.now() - t0) / 1000).toFixed(1), slowestFrame: +worst.toFixed(1), nodes: [first, most, end?.nodes], longestSilence: +gap.toFixed(1), missing: r.missing, errors: g.errors.slice(0, 5), sounds: n }))
    await g.close()
  }
}))
await b.close()
