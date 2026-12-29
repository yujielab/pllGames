// The film of the game: two friends, from the first tap to the rematch, one phone above the other.
//   node trailer.mjs out.mp4 [--scale 1.5] [--fps 30] [--lang zh]
// The match is played twice, and the same bots with the same seeds always play the same match: the first time nothing is filmed, only the clock runs, and what happens when is written down.
// Then the scenes are chosen (the first burgers, the fish, the busiest prank, the golden order, the high tide, the end), and the second time only these are filmed.
import { spawnSync } from 'node:child_process'
import { fileURLToPath } from 'node:url'
import { dirname, join } from 'node:path'

const playing = (s) => s.screen === 'MatchScreen' && !s.sheets.length && s.match?.clock > 0.3, over = (s) => s.screen === 'ResultScreen'
const codeOf = (s) => s.buttons.map((b) => b.label.match(/\d( \d){5}/)?.[0].replaceAll(' ', '')).find(Boolean)
const [skillA, seedA, skillB, seedB] = (process.env.BOTS ?? '0.9,3,0.7,5').split(',').map(Number)

/** The plan for together.mjs. */
export default async function (t) {
  const { w, A, B } = t; let code
  await t.scene('一人开房间', async () => { await w.run(2.2); await A.press(/约朋友/); code = codeOf(await A.until('the six digits', codeOf, 10)); await w.run(1.6) })
  await t.scene('朋友输入六位数字', async () => {
    await B.press(/进房间/); await w.run(0.5)
    for (const d of code) await B.press(new RegExp(`^${d}$`), 0.05)
    await w.run(3)
  })
  await t.scene('人到齐，开打！', async () => { await A.press(/^准备好了$/); await A.until('the match', playing); await w.run(4.6) })
  await A.command(`bot ${skillA} ${seedA}`); await B.command(`bot ${skillB} ${seedB}`)
  const began = w.server.t, clock = () => (w.server.t - began) / 1000, cuts = JSON.parse(process.env.CUTS ?? '[]')
  if (!cuts.length) {
    for (let i = 0; i < 800; i++) {
      await w.run(0.25); for (const p of [A, B]) for (const s of await p.played()) console.log(`EVENT ${clock().toFixed(2)} ${p.name} ${s}`)
      const s = await A.state(); if (i % 40 === 0) console.log(`TIDE ${clock().toFixed(1)} ${s.match?.tide?.toFixed(2)}`)
      if (over(s)) return console.log(`OVER ${clock().toFixed(2)}`)
    }
    throw new Error('this match never ends')
  }
  // in the same steps as the first time
  const until = async (x) => { while (clock() < x - 0.02) await w.run(Math.min(0.25, x - clock())) }
  for (const c of cuts) { await until(c.from); await t.scene(c.words, () => until(c.to)) }
  await A.until('the result', over, 200)
  await t.scene('再来一局？', async () => { await w.run(6); await A.press(/再来/); await w.run(1.5); await B.press(/再来/); await w.run(3) })
}

/** The scenes of a match, from what has been heard in it. */
export function scenes(lines) {
  const all = lines.flatMap((l) => { const m = l.match(/^EVENT (\S+) (\S+) (\S+)/); return m ? [{ t: +m[1], who: m[2], s: m[3] }] : [] }), end = +lines.find((l) => l.startsWith('OVER ')).slice(5)
  const first = (r, after = 0) => all.find((e) => e.t >= after && r.test(e.s))?.t, quarter = (x) => Math.round(x * 4) / 4, out = []
  const add = (from, to, words) => { if (from !== undefined && to > from) out.push({ from: quarter(Math.max(0, from)), to: quarter(Math.min(to, end - 0.25)), words }) }
  add(5.25, 12, '三分钟，做同样的单子')
  const fish = first(/^fish_throw/, 12), gold = first(/^golden$/), won = first(/^golden_won/, gold), tide = first(/hightide|high_tide|tide_high/), late = tide ?? end - 45
  if (fish) add(fish - 2.5, fish + 4, '活鱼扔来扔去')
  const busy = all.filter((e) => /^ink_hit/.test(e.s) && e.t > (fish ?? 12) + 5 && e.t < late).map((e) => ({ t: e.t, n: new Set(all.filter((x) => x.t >= e.t && x.t < e.t + 8 && /^(ink_wipe|gull_swat|gull_steal|fish_slap|fish_throw|wave_|burp)/.test(x.s)).map((x) => x.who + x.s)).size })).sort((a, b) => b.n - a.n)[0]
  if (busy && !(gold && busy.t + 8 > gold - 1 && busy.t < won + 5)) add(busy.t - 0.75, busy.t + 8.25, '墨汁、海鸥一起来')
  if (gold && won && won - gold < 9.5) add(gold - 1, won + 4.5, '抢金单！')
  else if (gold && won) { add(gold - 1, gold + 3.5, '抢金单！'); add(won - 3.5, won + 4.5, '抢金单！') }
  if (tide && tide + 7 < end - 18) add(tide - 1, tide + 6.5, '最后半分钟')
  add(end - 17.5, end, all.some((e) => /^burp_big/.test(e.s) && e.t > end - 9) ? '淹了他！' : '时间到！')
  out.sort((a, b) => a.from - b.from); for (let i = 1; i < out.length; i++) out[i].from = Math.max(out[i].from, out[i - 1].to)
  return out.filter((c) => c.to - c.from > 2)
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const me = fileURLToPath(import.meta.url), run = (args, env, how) => spawnSync(process.execPath, [join(dirname(me), 'together.mjs'), me, ...args], { env: { ...process.env, ...env }, encoding: 'utf8', maxBuffer: 1 << 28, ...how }), out = process.argv[2]
  const look = run([out, '--look', ...process.argv.slice(3)], { CUTS: '[]' }); if (look.status) { console.error(look.stdout.slice(-2000), look.stderr.slice(-3000)); process.exit(1) }
  const lines = look.stdout.split('\n'), cuts = scenes(lines); console.log(lines.filter((l) => /^(TIDE|OVER)/.test(l)).join('  ')); console.log(cuts.map((c) => `${c.from} to ${c.to}: ${c.words}`).join('\n'))
  if (process.argv.includes('--scenes')) process.exit(0)
  process.exit(run(process.argv.slice(2), { CUTS: JSON.stringify(cuts) }, { stdio: 'inherit' }).status ?? 1)
}
