// The steps that shoot.mjs, film.mjs and gallery.mjs understand: [name, text] pairs, done one after the other.
const nums = (v) => v.split(',').map(Number)
export async function act(g, steps, { live = false } = {}) {
  for (const [k, v] of steps) {
    if (k === 'do') { await g.command(v); await g.step() } else if (k === 'wait') { if (live) await new Promise((r) => setTimeout(r, v * 1000)); await g.step(+v) } else if (k === 'tap') await g.tap(...nums(v))
    else if (k === 'hold') { const [x, y, s] = nums(v), i = await g.down(x, y); await g.step(s); await g.up(i, x, y); await g.step() }
    else if (k === 'down') g.held = [await g.down(...nums(v)), ...nums(v)]; else if (k === 'up') { await g.up(...g.held); await g.step() }
    else if (k === 'drag') { const [x, y, X, Y, s = .3] = nums(v), i = await g.down(x, y), n = Math.max(2, Math.round(s * 60)); for (let j = 1; j <= n; j++) { await g.move(i, x + (X - x) * j / n, y + (Y - y) * j / n); await g.step(1 / 60) } await g.up(i, X, Y); await g.step() }
    else if (k === 'resize') { await g.resize(v.includes(',') ? nums(v) : v); await g.step() } else if (k === 'shot') { await g.shot(v); console.log(v) }
    else throw new Error('unknown step ' + k)
  }
}
