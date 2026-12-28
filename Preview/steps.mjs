// The steps that shoot.mjs, film.mjs and gallery.mjs understand: [name, text] pairs, done one after the other.
const nums = (v) => v.split(',').map(Number)
export async function act(g, steps, { live = false } = {}) {
  for (const [k, v] of steps) {
    if (k === 'do') { await g.command(v); await g.step() } else if (k === 'wait') { if (live) await new Promise((r) => setTimeout(r, v * 1000)); await g.step(+v) } else if (k === 'tap') await g.tap(...nums(v))
    else if (k === 'hold') { const [x, y, s] = nums(v), i = await g.down(x, y); await g.step(s); await g.up(i, x, y); await g.step() }
    else if (k === 'down') g.held = [await g.down(...nums(v)), ...nums(v)]; else if (k === 'up') { await g.up(...g.held); await g.step() }
    else if (k === 'drag') { const [x, y, X, Y, s = .3] = nums(v), i = await g.down(x, y), n = Math.max(2, Math.round(s * 60)); for (let j = 1; j <= n; j++) { await g.move(i, x + (X - x) * j / n, y + (Y - y) * j / n); await g.step(1 / 60) } await g.up(i, X, Y); await g.step() }
    else if (k === 'resize') { await g.resize(v.includes(',') ? nums(v) : v); await g.step() } else if (k === 'shot') { await g.shot(v); console.log(v) }
    else if (k === 'bot') {                                                       // "skill,seconds[,seed]": the test player cooks with two thumbs, see web/bot.js
      const [skill, seconds, seed = 1] = nums(v); await g.page.evaluate(async ([skill, seed]) => { game.bot ??= (await import('/bot.js')).default(game, { skill, seed }) }, [skill, seed])
      for (let t = 0; t < seconds; t += 1 / 30) { await g.page.evaluate(() => { game.bot.tick() }); await g.step(1 / 30) }
    }
    else throw new Error('unknown step ' + k)
  }
}
