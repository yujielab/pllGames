// Examples that the Swift code (Match.swift, Dice.swift, Net/Story.swift, Net/Evening.swift) and the server (Server/src/rules.ts, story.ts, evening.ts)
// must both reproduce, number for number.
// node rules/vectors.mjs writes vectors.json from the server's code; the tests of both sides read it.
import { writeFileSync } from 'node:fs'
import { Dice, RULES, deck, earn, fill, flight, goldenOrder, grade, impact, meets, order, orders, push, ticket, tide } from '../Server/src/rules.ts'
import { burger, ducksFor, head, over, story } from '../Server/src/story.ts'
import { choose, evening, newcomer, won } from '../Server/src/evening.ts'

export function vectors() {
  const every = (...lists) => lists.reduce((all, l) => all.flatMap((a) => l.map((x) => [...a, x])), [[]])
  const seeds = [0, 1, 7, 20261228, 2147483648, 4294967295]
  return {
    about: 'Written by rules/vectors.mjs. In lists the last value is the result.',
    // the first four rolls, then pick(100) and pick(7)
    dice: seeds.map((s) => { const d = new Dice(s); return { seed: s, rolls: [d.roll(), d.roll(), d.roll(), d.roll()], picks: [d.pick(100), d.pick(7)] } }),
    // one seed deals a whole match: orders, golden order, moment of the call within 1000 ms, deck
    deals: seeds.map((s) => { const d = new Dice(s); return { seed: s, orders: orders(d).join(' '), golden: goldenOrder(d), call: d.pick(1000), deck: deck(d).join('') } }),
    // size, patties, patty second (0 or 1), twelve orders from one seed. Two patties need a layer between them and one above.
    sizes: every([3, 4, 5, 6, 7], [1, 2], [0, 1]).filter(([n, p, b]) => p === 1 || n >= 4 + b).map(([n, p, b]) => { const d = new Dice(n * 100 + p * 10 + b); return [n, p, b, d.roll() % 1000, Array.from({ length: 12 }, () => order(n, p, b === 1, d)).join(' ')] }),
    // order, begun at, what lies on the board
    tickets: every(['BLT', 'LBC', 'kBL', 'LTBC', 'BkCO', 'LTCBE', 'BLBCTk', 'LBTBCO', 'OCTBkBE'], [0, 149999, 150000, 179000]).map(([o, at]) => [o, at, ticket(o, at)]),
    // quality, grade, percent of a float for somebody with 0, 1, 2 and 3 ducks
    grades: Array.from({ length: 101 }, (_, q) => [q, grade(q), ...[0, 1, 2, 3].map((d) => fill(q, d))]),
    // size, quality, lead, high tide, golden, ducks of the cook, ducks of the other one, push
    push: [...every([3, 4, 5, 6], [49, 50, 74, 75, 94, 95, 100], [-1200, -1000, -333, 0, 1, 500, 950, 1000], [0, 1], [0, 1], [[0, 0]]), ...every([3, 6], [60, 80, 95], [-1000, -333, 0, 500, 1000], [0, 1], [0, 1], [[1, 0], [0, 3], [2, 1], [3, 3]])]
      .map(([n, q, l, h, g, d]) => [n, q, l, h, g, ...d, push(n, q, l, h === 1, g === 1, d)]),
    // tide, seat, push, served at, tide afterwards
    tide: every([-999, -940, 0, 930, 990], [0, 1], [0, 37, 260], [0, 74999, 75000, 179999]).map(([t, s, p, at]) => [t, s, p, at, tide(t, s, p, at)]),
    // both floats, percent, both floats afterwards
    earn: every([0, 30, 99, 100], [0, 30, 40, 100], [0, 20, 30, 40]).map(([a, b, p]) => [a, b, p, ...earn([a, b], p)]),
    flight: Array.from({ length: 9 }, (_, leg) => [leg, flight(leg)]),
    // now, last impact for the victim (-1 = none yet), leg, impact (-1 = too late)
    impact: every([0, 4200, 60000, 169000, 173200, 173201, 174900], [-1, 1800, 58000, 172000], [0, 1, 5]).map(([now, last, leg]) => [now, last, leg, impact(now, last < 0 ? null : last, leg) ?? -1]),
    // thrown at, impact of the one that comes towards me, its leg, 1 = they meet in the air
    crash: every([5000], [5000, 5599, 5600, 6100, 6800, 6801, 9000], [0, 1]).map(([now, hit, leg]) => [now, hit, leg, meets(now, hit, leg) ? 1 : 0]),
    stories: [...limits(), ...Array.from({ length: 30 }, (_, i) => match(i))],
    evenings: Array.from({ length: 8 }, (_, i) => nights(i))
  }
}
/** What happens in a match, in the order in which the room hears of it, and what it is remembered for.
 *  Burger: 0, seat, quality, served at, tide before, tide after, its push if it won the golden order. Throw: 1, leg. Over: 2, kind, victim, r. */
function remember(events, why, length = 180000) {
  const y = story(), serves = [0, 0]; let t = 0
  for (const [what, ...e] of events) { if (what === 0) { burger(y, ...e); serves[e[0]]++; t = e[4] } else if (what === 1) y.legs = Math.max(y.legs, e[0]); else over(y, ...e) }
  const w = t > 0 ? 0 : t < 0 ? 1 : -1, far = Math.max(-1000, Math.min(1000, t))
  return { events, end: [w, why, far, ...serves, length], sum: y.sum, fell: y.fell ?? -1, head: head(y, w, why, far, serves, length) ?? null, ducks: w < 0 ? [] : [1, 2].map((row) => ducksFor(y, w === 0 ? 1 : 0, why, row, length)) }
}
/** Short stories right at the limits of rules.json, on both sides of each. `row` = the tide after each burger; the one who moves it has served it. */
function limits() {
  const { blitz, comeback, last, streak, gold, learner, close } = RULES.story, end = 180000 - last
  const row = (tides, from = 20000, step = 9000, q = 80, gold = -1) => tides.map((t, i) => { const b = i ? tides[i - 1] : 0; return [0, t > b ? 0 : 1, q, from + i * step, b, t, i === gold ? Math.abs(t - b) : 0] })
  return [
    remember(row([400, 700, 1030], blitz - 18001), 'tide'), remember(row([400, 700, 1030], blitz - 18000), 'tide'), remember(row([-400, -1010, -940, -1020], blitz - 20000), 'tide'),
    remember(row([-comeback, -100, 200]), 'time'), remember(row([1 - comeback, -100, 200]), 'time'), remember(row([300, comeback + 1, -20]), 'time'),
    remember(row([100, -40, 200], end - 18000), 'time'), remember(row([100, -40, 200], end - 18001), 'time'), remember(row([100, -40, 200], 161900), 'time'), remember(row([0, 0, -170], end - 16500), 'time'),
    remember([...row([200]), [1, 0], [1, 1], [1, 2], [1, 3], [1, 4], [2, 4, 1, 0]], 'time'), remember([...row([200]), [1, 0], [1, 1], [1, 2], [1, 3], [2, 4, 0, 0]], 'time'),
    remember([...row([200]), [2, 1, 0, 2]], 'time'), remember([...row([200, 0]), [2, 4, 0, 2], [2, 2, 1, 2]], 'time'),
    remember(row([-100, 250, 349], 20000, 9000, 80, 1), 'time'), remember(row([-100, 250, 350], 20000, 9000, 80, 1), 'time'), remember(row([100, -250, -90, 200], 20000, 9000, 80, 1), 'time'),
    remember(row(steps(streak), 20000, 9000, 95), 'time'), remember(row(steps(streak - 1), 20000, 9000, 97), 'time'), remember([...row(steps(streak - 1), 20000, 9000, 95), ...row([500, 510, 520], 80000, 9000, 94), [0, 1, gold, 120000, 520, 200, 0]], 'time'),
    remember(row([90, 180], 20000, 9000, gold), 'time'), remember(row([90, 180], 20000, 9000, gold - 1), 'time'), remember([[0, 0, 90, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 150, 0], [0, 1, 2 * learner - gold - 1, 40000, 150, 130, 0]], 'time'),
    remember([[0, 0, 90, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 150, 0], [0, 1, 2 * learner - gold, 40000, 150, 130, 0]], 'time'), remember([[0, 0, gold, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 100, 0], [0, 1, gold, 40000, 100, 0, 0]], 'time'),
    remember([...row([90]), [2, 1, 1, 0], [2, 1, 1, 1], [2, 1, 1, 0], [2, 1, 0, 0]], 'time'), remember([...row([90]), [2, 1, 1, 0], [2, 1, 0, 0], [2, 2, 0, 0]], 'time'), remember([...row([-90]), [2, 1, 1, 0], [2, 1, 0, 0], [2, 1, 1, 0], [2, 1, 0, 0]], 'time'),
    remember(row([close]), 'time'), remember(row([-close - 1]), 'time'), remember(row([50, 0]), 'time'), remember([], 'time'), remember(row([300]), 'left'), remember(row([300]), 'away'),
    remember([[0, 0, 100, 40000, 0, 1000, 0], [0, 1, 66, 41000, 1000, 900, 0], [0, 0, 50, 150000, 900, 1100, 0]], 'tide'), remember([[0, 0, 95, 40000, 0, 200, 0], [0, 1, 50, 41000, 200, 100, 0]], 'time'), remember([[0, 0, 95, 40000, 0, 1000, 0]], 'tide')
  ]
}
const steps = (n) => Array.from({ length: n }, (_, i) => 80 * (i + 1))
/** A whole match with some luck. */
function match(i) {
  const d = new Dice(900 + i), events = [], length = 180000, skill = [50 + d.pick(45), 50 + d.pick(45)], speed = 4000 + d.pick(9000), calm = i % 3 === 0
  let t = 0, at = 4000, hasGold = false, why = 'time'
  while ((at += 400 + d.pick(speed)) < length) {
    if (d.pick(i % 5 === 4 ? 3 : 14) === 0) {
      if (d.pick(3) === 0) for (let leg = 0, n = d.pick(7); leg <= n; leg++) events.push([1, leg])
      events.push([2, 1 + d.pick(4), d.pick(2), d.pick(9) === 0 ? 2 : d.pick(2)])
    }
    const seat = calm ? (t > 0 ? 1 : 0) : d.pick(2), q = Math.min(100, skill[seat] + d.pick(30)), isGold = !hasGold && at > 90000 && q >= 75, p = push(3 + d.pick(3), q, seat === 0 ? t : -t, at >= 150000, isGold), before = t
    t = tide(t, seat, p, at); hasGold ||= isGold; events.push([0, seat, q, at, before, t, isGold ? p : 0])
    if (Math.abs(t) >= 1000) { why = 'tide'; break }
  }
  return remember(events, why, length)
}
/** Seven matches of one evening: winner, reason, ducks that both wear, sums of their qualities, when the shop went under (-1 = it did not), what the winner chooses.
 *  Behind it how many ducks both wear afterwards, and how the evening stands. */
function nights(i) {
  const d = new Dice(50 + i), seed = 500 + i, dice = new Dice(seed), e = evening(); let ducks = [0, 0]
  const steps = Array.from({ length: 7 }, (_, n) => {
    if (i === 7 && n === 5) newcomer(e, 1)
    const w = d.pick(4) === 0 ? 1 : 0, why = ['tide', 'time', 'time', 'left'][d.pick(i === 6 ? 4 : 3)], sum = [500 + d.pick(900), 300 + d.pick(700)], fell = why === 'tide' ? 80000 + d.pick(99000) : -1, wears = [0, 1].map((s) => d.pick(2) ? e.pond[s] : ducks[s]), y = { ...story(), sum, fell: fell < 0 ? null : fell }
    ducks = won(e, w, why, wears, y, 180000, 1000 * n, dice); const offer = e.offer?.of ?? '', c = d.pick(4) - 1; choose(e, c, dice)
    return { in: [w, why, ...wears, ...sum, fell, c], ducks, offer, wins: [...e.wins], row: [...e.row], pond: [...e.pond], pile: e.pile ? e.pile.seat + e.pile.of : '' }
  })
  return { seed, newcomer: i === 7 ? 5 : -1, steps }
}
/** One example per line, so that a change can be read. */
const text = (v) => '{\n' + Object.entries(v).map(([k, x]) => `  ${JSON.stringify(k)}: ` + (Array.isArray(x) ? `[\n${x.map((l) => '    ' + JSON.stringify(l)).join(',\n')}\n  ]` : JSON.stringify(x))).join(',\n') + '\n}\n'
if (process.argv[1] === import.meta.filename) writeFileSync(new URL('vectors.json', import.meta.url), text(vectors()))
