// A test player with two thumbs. It touches the glass like a person: it needs time to see things, time to move, misses the middle of the buttons,
// flips a little early or late, and lets go of the crane near the middle. It knows the rules and what the game shows, nothing else.
//   const b = bot(game, { skill: .7, seed: 1 });  then b.tick() before every frame
const dist = (a, b) => Math.hypot(a[0] - b[0], a[1] - b[1]), mid = (b) => [b[0] + b[2] / 2, b[1] + b[3] / 2]

export default function bot(game, { skill = .7, seed = 1 } = {}) {
  let r = seed * 7919 + 17, finger = 5000, s = null, frame = 0; game.canvas ??= document.querySelector('canvas')
  const rnd = () => { r = (Math.imul(r, 1664525) + 1013904223) >>> 0; return r / 2 ** 32 }, gauss = () => Math.sqrt(-2 * Math.log(1 - rnd())) * Math.cos(2 * Math.PI * rnd())
  const slow = 1 + (1 - skill) * 1.6, aim = 4 + (1 - skill) * 9, since = new Map(), notes = { taps: 0, holds: 0, rubs: 0, serves: 0, defended: {}, sent: 0 }
  /** True as soon as `on` has been true for as long as a person needs to notice it and decide. */
  const noticed = (key, on, time = .24) => { if (!on) { since.delete(key); return false } if (!since.has(key)) since.set(key, game.time + time * slow * (.8 + .4 * rnd())); return game.time >= since.get(key) }
  function* wait(t) { const end = game.time + t; while (game.time < end) yield }
  function* go(h, x, y) { const d = dist([h.x, h.y], [x, y]); h.x = x + gauss() * aim * .5; h.y = y + gauss() * aim * .5; yield* wait((.07 + .055 * Math.log2(d / 40 + 1)) * slow) }
  const down = (h) => { h.id = ++finger; game.pointer(0, h.id, h.x, h.y) }, up = (h) => { game.pointer(2, h.id, h.x, h.y); h.id = 0 }, drag = (h, x, y) => { h.x = x; h.y = y; game.pointer(1, h.id, x, y) }
  function* tap(h, p, hold = .07) { yield* go(h, ...p); down(h); notes.taps++; yield* wait(hold); up(h) }
  function* crate(h, food) {
    yield* go(h, ...mid(s.match.boxes.crates[food])); down(h); notes.holds++
    const start = game.time, sauce = 'khm'.includes(food), good = 6 + (1 - skill) * 22 * rnd(), enough = sauce ? .97 - (1 - skill) * .5 * rnd() : 0; let was = null
    while (game.time - start < 3.5) {
      yield; const l = s.match?.load; if (!l || l.food !== food) { if (game.time - start > .5) break; continue }
      if (sauce) { if (l.amount >= enough) break } else if (l.stage === 'hanging') { if (was !== null && (Math.abs(l.offset) <= good || was * l.offset < 0) && rnd() < .25 + .75 * skill) break; was = l.offset }
    }
    up(h); yield* wait(.05)
  }
  function* rub(h) {
    notes.rubs++; const [W, H] = [parseFloat(game.canvas.style.width), parseFloat(game.canvas.style.height)]; yield* go(h, W * .3, H * .35); down(h)
    for (let i = 0; s.match?.defence?.kind === 'ink' && s.match.defence.ink > 0 && i < 40; i++) { const a = [h.x, h.y], b = [i % 2 ? W * .25 : W * .75, H * (.25 + (i * .13) % .6)], n = Math.round(9 * slow); for (let k = 1; k <= n; k++) { drag(h, a[0] + (b[0] - a[0]) * k / n, a[1] + (b[1] - a[1]) * k / n); yield } }
    up(h)
  }
  function* hold(h) { yield* go(h, ...mid(s.match.boxes.burger)); down(h); while (s.match?.defence?.kind === 'wave' && s.match.defence.open) yield; yield* wait(.1); up(h) }
  function* chase(h) { const k = s.match.defence.kind; for (let i = 0; i < 6 && s.match?.defence?.open && s.match.intruder; i++) { yield* go(h, ...s.match.intruder); down(h); yield* wait(.06); up(h); yield* wait(.05) } if (!s.match?.defence?.open) notes.defended[k] = (notes.defended[k] ?? 0) + 1 }

  function left(h) {
    const m = s.match, d = m.defence
    if (noticed('intruder', d?.open && d.age >= 0 && m.intruder && (d.kind === 'gull' || d.kind === 'fish'), .3)) return chase(h)
    if (noticed('wave', d?.open && d.kind === 'wave' && d.age > -.5, .3)) return hold(h)
    for (let i = 0; i < m.spots.length; i++) {                                    // take the patty that is most in a hurry
      const p = m.spots[i], ripe = p && (p.stage === 'first' || p.stage === 'second') && p.flag >= 1 - (1 - skill) * .12
      if (noticed('spot' + i + p?.stage, ripe, .12) && !(p.stage === 'second' && m.tray >= 3 && m.wanted !== 'B')) return tap(h, mid(m.boxes.spots[i]))
    }
    for (const [i, f] of m.floats.entries()) if (noticed('float' + i, f.full, .8)) { notes.sent++; return tap(h, mid(m.boxes.tokens[i])) }
    const need = [...(m.order ?? '').slice(m.done), ...(m.next ?? '')].filter((c) => c === 'B').length + 1, have = m.spots.filter(Boolean).length + m.tray, free = m.spots.findIndex((p) => !p)
    if (noticed('raw', have < need && free >= 0, .2)) return tap(h, mid(m.boxes.spots[free]))
  }
  function right(h) {
    const m = s.match, d = m.defence
    if (noticed('ink', d?.kind === 'ink' && d.age >= 0 && d.ink > .05, .3)) return rub(h)
    if (noticed('done' + m.number, m.complete, .16)) { notes.serves++; return tap(h, mid(m.boxes.bell)) }
    if (noticed('want' + m.number + ':' + m.done, m.wanted && m.wanted !== 'B' && !m.load && !m.complete, .14)) return crate(h, m.wanted)
  }
  const hands = [{ x: 180, y: 480, plan: left }, { x: 760, y: 480, plan: right }].map((h) => ({ ...h, id: 0, job: null }))
  return {
    notes,
    /** Before every frame. Returns the state, or nothing while no match runs. */
    tick() {
      if (frame++ % 2 === 0 || !s) s = game.state()
      const m = s.match; if (!m?.running) { for (const h of hands) { if (h.id) up(h); h.job = null } since.clear(); return m ? s : undefined }
      for (const h of hands) { if (h.job?.next().done !== false) h.job = m.stunned ? null : h.plan(h) ?? null }
      return s
    },
  }
}
