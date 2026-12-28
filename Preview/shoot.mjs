// Pictures from the command line. Steps run in the given order:
//   node shoot.mjs --device duo --lang en --do "title" --wait 1.5 --tap 400,300 --shot out.png
// --device duo|duoc|iphone|se|max|ipad|mini|pro13 or w,h,top,left,bottom,right   --scale 2   --live (real time for network)
// --do <command of Game.debug>  --wait s  --tap x,y  --hold x,y,s  --drag x1,y1,x2,y2,s  --down x,y / --up  --resize device  --strip out.png,frames,seconds
import { browser } from './drive.mjs'
import { act } from './steps.mjs'
import { createRequire } from 'node:module'
const args = process.argv.slice(2), steps = []; const o = { device: 'duo', scale: 1, lang: 'zh', before: [] }
for (let i = 0; i < args.length; i++) { const k = args[i].replace(/^--/, ''); if (k === 'live') { o.live = true; continue } const v = args[++i]; if (k === 'device') o.device = v.includes(',') ? v.split(',').map(Number) : v; else if (k === 'scale') o.scale = +v; else if (k === 'lang') o.lang = v; else if (k === 'before') o.before.push(v); else steps.push([k, v]) }
const b = await browser(), g = await b.open(o)
await g.step()
for (const [k, v] of steps) {
  if (k !== 'strip') await act(g, [[k, v]], o)
  else { const [out, n, s] = v.split(','), sharp = createRequire(new URL('../Art/package.json', import.meta.url))('sharp'), list = []; for (let j = 0; j < +n; j++) { if (j) await g.step(+s / (n - 1)); list.push(await g.page.locator('canvas').screenshot()) } const m = await sharp(list[0]).metadata(), c = Math.ceil(Math.sqrt(+n)), w = Math.round(m.width / 2), h = Math.round(m.height / 2); await sharp({ create: { width: w * c, height: h * Math.ceil(n / c), channels: 3, background: '#222' } }).composite(await Promise.all(list.map(async (p, j) => ({ input: await sharp(p).resize(w, h).toBuffer(), left: (j % c) * w, top: Math.floor(j / c) * h })))).png().toFile(out); console.log(out) }
}
const r = await g.report(); console.log(JSON.stringify({ sounds: r.sounds, music: r.music, loops: r.loops, missing: r.missing, draws: r.draws, log: r.log.slice(-20), errors: g.errors })); await b.close(); if (g.errors.length) process.exitCode = 1
