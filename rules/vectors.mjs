// Examples that the Swift code (Match.swift, Dice.swift) and the server (Server/src/rules.ts) must both reproduce, number for number.
// node rules/vectors.mjs writes vectors.json from the server's code; the tests of both sides read it.
import { writeFileSync } from 'node:fs'
import { Dice, deck, earn, fill, flight, goldenOrder, grade, impact, order, orders, push, ticket, tide } from '../Server/src/rules.ts'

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
    // quality, grade, percent of a float
    grades: Array.from({ length: 101 }, (_, q) => [q, grade(q), fill(q)]),
    // size, quality, lead, high tide, golden, push
    push: every([3, 4, 5, 6], [49, 50, 74, 75, 94, 95, 100], [-1200, -1000, -333, 0, 1, 500, 950, 1000], [0, 1], [0, 1]).map(([n, q, l, h, g]) => [n, q, l, h, g, push(n, q, l, h === 1, g === 1)]),
    // tide, seat, push, served at, tide afterwards
    tide: every([-999, -940, 0, 930, 990], [0, 1], [0, 37, 260], [0, 74999, 75000, 179999]).map(([t, s, p, at]) => [t, s, p, at, tide(t, s, p, at)]),
    // both floats, percent, both floats afterwards
    earn: every([0, 30, 99, 100], [0, 30, 40, 100], [0, 20, 30, 40]).map(([a, b, p]) => [a, b, p, ...earn([a, b], p)]),
    flight: Array.from({ length: 9 }, (_, leg) => [leg, flight(leg)]),
    // now, last impact for the victim (-1 = none yet), leg, impact (-1 = too late)
    impact: every([0, 4200, 60000, 169000, 173200, 173201, 174900], [-1, 1800, 58000, 172000], [0, 1, 5]).map(([now, last, leg]) => [now, last, leg, impact(now, last < 0 ? null : last, leg) ?? -1])
  }
}
/** One example per line, so that a change can be read. */
const text = (v) => '{\n' + Object.entries(v).map(([k, x]) => `  ${JSON.stringify(k)}: ` + (Array.isArray(x) ? `[\n${x.map((l) => '    ' + JSON.stringify(l)).join(',\n')}\n  ]` : JSON.stringify(x))).join(',\n') + '\n}\n'
if (process.argv[1] === import.meta.filename) writeFileSync(new URL('vectors.json', import.meta.url), text(vectors()))
