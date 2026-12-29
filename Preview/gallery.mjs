// Every screen in every state on every window in both languages, as pictures and contact sheets, with a check of all texts.
//   node gallery.mjs outdir [--only title,room] [--devices duo,duoc,iphone,se,ipad] [--langs zh,en] [--scale 1] [--jobs 4] [--via se]
//   --as jpg: smaller files
//   --grain: also writes grain.txt, for every picture how many pixels of the screen one of its pixels has covered at most (above 1.3 it looks soft, below 0.7 it wastes memory)
//   --via se: everything happens on that window first, then it changes to the one of the picture, as when a phone is unfolded. Nothing may look different.
//   --first: with --via, the very first picture of the new window, which iOS shows before the next step of the game
// The states are in gallery/<person>.json: { "name": [["do", "title"], ["wait", "2"]], … }, steps as in shoot.mjs.
import { browser, DEVICES } from './drive.mjs'
import { act } from './steps.mjs'
import { createRequire } from 'node:module'
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), sharp = createRequire(join(here, '../Art/package.json'))('sharp'), [, , out, ...a] = process.argv, opt = (n, d) => { const i = a.indexOf('--' + n); return i < 0 ? d : a[i + 1] }
const states = Object.assign({}, ...readdirSync(join(here, 'gallery')).sort().map((f) => JSON.parse(readFileSync(join(here, 'gallery', f))))), only = opt('only', '').split(',').filter(Boolean), names = Object.keys(states).filter((n) => !only.length || only.some((o) => n.startsWith(o))), devices = opt('devices', 'duo,duoc,iphone,se,ipad').split(','), langs = opt('langs', 'zh,en').split(','), scale = +opt('scale', 1), t0 = Date.now()
const as = opt('as', 'png'), via = opt('via'), first = a.includes('--first'); mkdirSync(out, { recursive: true }); const jobs = [], found = []; for (const d of devices) for (const l of langs) for (const n of names) jobs.push([d, l, n])
const grains = a.includes('--grain') ? new Map() : null, PIXELS = { se: 2, ipad: 2, mini: 2, pro13: 2 }
const b = await browser()
await Promise.all(Array.from({ length: +opt('jobs', 4) }, async () => {
  for (let j; (j = jobs.shift());) {
    const [device, lang, name] = j, g = await b.open({ device: via ?? device, lang, scale }), note = (problem, more = {}) => found.push({ name, device, lang, problem, ...more })
    try {
      if (grains) await g.page.evaluate(() => { game.grain = {} })
      await g.step(); await act(g, states[name]); if (via) { await g.resize(device); if (!first) await g.step(.5) } await g.page.evaluate(() => { game.texts = [] }); await (first ? g.page.evaluate(() => game.paint()) : g.step(1 / 60)); await g.page.locator('canvas').screenshot({ path: join(out, `${name}_${device}_${lang}.${as}`), ...(as === 'jpg' ? { quality: 90 } : {}) })
      for (const f of await g.page.evaluate(async ([safe, lang]) => { const { audit, auditButtons } = await import('/audit.js'), c = document.querySelector('canvas'); return [...audit(c, game.texts, safe), ...auditButtons(game.state(), parseFloat(c.style.width), parseFloat(c.style.height), safe, lang)] }, [g.safe, lang])) note(f.problem, { text: f.text, box: f.box })
      if (grains) for (const [k, v] of Object.entries(await g.page.evaluate(() => game.grain))) { const n = v * (PIXELS[device] ?? 3); if (n > (grains.get(k)?.[0] ?? 0)) grains.set(k, [n, `${name} ${device}`]) }
      const r = await g.report(); for (const m of r.missing) note('missing ' + m); for (const e of g.errors) note('ERROR ' + e)
    } catch (e) { note('ERROR ' + String(e.message).split('\n')[0]) }
    await g.close()
  }
}))
await b.close()
for (const d of devices) for (const l of langs) {                              // contact sheets: at most nine pictures each
  const [w, h] = DEVICES[d], z = Math.min(1, 640 / w), W = Math.round(w * z), H = Math.round(h * z)
  for (let p = 0; p * 9 < names.length; p++) {
    const part = names.slice(p * 9, p * 9 + 9), comp = (await Promise.all(part.map(async (n, i) => { try { return [{ input: await sharp(join(out, `${n}_${d}_${l}.${as}`)).resize(W, H).toBuffer(), left: (i % 3) * (W + 8), top: Math.floor(i / 3) * (H + 26) + 20 }, { input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="20"><text x="4" y="15" font-size="14" font-family="DejaVu Sans" fill="#fff">${n}</text></svg>`), left: (i % 3) * (W + 8), top: Math.floor(i / 3) * (H + 26) }] } catch { return [] } }))).flat()
    await sharp({ create: { width: 3 * (W + 8), height: Math.ceil(part.length / 3) * (H + 26), channels: 3, background: '#222' } }).composite(comp).jpeg({ quality: 88 }).toFile(join(out, `sheet_${d}_${l}_${p}.jpg`))
  }
}
if (grains) writeFileSync(join(out, 'grain.txt'), [...grains].sort((a, b) => b[1][0] - a[1][0]).map(([k, [n, w]]) => `${n.toFixed(2)}\t${k}\t${w}`).join('\n') + '\n')
const lines = new Map(); for (const f of found) { const k = `${f.name} | ${f.text ? `„${f.text}“ ` : ''}${f.problem}`; lines.set(k, [...(lines.get(k) ?? []), `${f.device}/${f.lang}${f.box ? ` ${f.box}` : ''}`]) }
writeFileSync(join(out, 'problems.txt'), [...lines].map(([k, v]) => `${k} | ${v.join('; ')}`).join('\n') + '\n'); console.log(`${names.length} states x ${devices.length} windows x ${langs.length} languages in ${((Date.now() - t0) / 1000).toFixed(0)} s, ${lines.size} problems: ${join(out, 'problems.txt')}`)
