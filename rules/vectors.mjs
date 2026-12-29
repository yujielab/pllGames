// Examples that the Swift code (Match.swift, Dice.swift, Net/Story.swift, Net/Evening.swift) and the server (Server/src/rules.ts, story.ts, evening.ts)
// must both reproduce, number for number.
// node rules/vectors.mjs writes vectors.json from the server's code; the tests of both sides read it.
import { writeFileSync } from 'node:fs'
import { Dice, RULES, dealt, deck, earn, fill, flight, floats, goldenOrder, grade, impact, meets, order, orders, push, ticket, tide } from '../Server/src/rules.ts'
import { burger, ducksFor, lines, over, story } from '../Server/src/story.ts'
import { choose, evening, head, newcomer, undecided, won } from '../Server/src/evening.ts'

export function vectors() {
  const every = (...lists) => lists.reduce((all, l) => all.flatMap((a) => l.map((x) => [...a, x])), [[]])
  const seeds = [0, 1, 7, 20261228, 2147483648, 4294967295]
  return {
    about: 'Written by rules/vectors.mjs. In lists the last value is the result.',
    // the first four rolls, then pick(100) and pick(7)
    dice: seeds.map((s) => { const d = new Dice(s); return { seed: s, rolls: [d.roll(), d.roll(), d.roll(), d.roll()], picks: [d.pick(100), d.pick(7)] } }),
    // one seed deals a whole match: orders, golden order, moment of the call within 1000 ms, deck, and the first ten pranks of both seats
    deals: seeds.map((s) => { const d = new Dice(s); return { seed: s, orders: orders(d).join(' '), golden: goldenOrder(d), call: d.pick(1000), deck: deck(d).join('') } }).map((x) => ({ ...x, hands: [0, 1].map((seat) => Array.from({ length: 10 }, (_, i) => dealt([...x.deck].map(Number), i, seat)).join('')) })),
    // size, patties, row of the patty (-1 = any), twelve orders from one seed. Two patties need a layer between them and one above.
    sizes: every([3, 4, 5, 6, 7], [1, 2], [-1, 1, 9]).map(([n, p, b]) => [n, p, b === 9 ? n - 1 : b]).filter(([n, p, b]) => (p === 1 || b < 2) && n >= p + 2 + (p === 2 && b > 0 ? 1 : 0)).map(([n, p, b]) => { const d = new Dice(n * 100 + p * 10 + b); return [n, p, b, d.roll() % 1000, Array.from({ length: 12 }, () => order(n, p, b < 0 ? null : b, d)).join(' ')] }),
    // order, begun at, what lies on the board
    tickets: every(['BLT', 'LBC', 'kBL', 'LTBC', 'BkCO', 'LTCBE', 'BLBCTk', 'LBTBCO', 'OCTBkBE'], [0, 149999, 150000, 179000]).map(([o, at]) => [o, at, ticket(o, at)]),
    // quality, grade, percent of a float for somebody with 0, 1, 2 and 3 ducks
    grades: Array.from({ length: 101 }, (_, q) => [q, grade(q), ...[0, 1, 2, 3].map((d) => fill(q, d))]),
    // size, quality, lead, high tide, golden, ducks of the cook, ducks of the other one, push
    push: [...every([3, 4, 5, 6], [49, 50, 74, 75, 94, 95, 100], [-1200, -1000, -333, 0, 1, 500, 950, 1000], [0, 1], [0, 1], [[0, 0]]), ...every([3, 6], [60, 80, 95], [-1000, -333, 0, 500, 1000], [0, 1], [0, 1], [[1, 0], [0, 3], [2, 1], [3, 3]])]
      .map(([n, q, l, h, g, d]) => [n, q, l, h, g, ...d, push(n, q, l, h === 1, g === 1, d)]),
    // tide, seat, push, served at, tide afterwards
    tide: every([-999, -940, 0, 930, 990], [0, 1], [0, 37, 260], [0, 74999, 75000, 179999]).map(([t, s, p, at]) => [t, s, p, at, tide(t, s, p, at)]),
    // who begins, both floats of seat 0, both of seat 1 at the opening bell
    floats: [0, 1].map((first) => [first, ...floats(first).flat()]),
    // both floats, percent, both floats afterwards
    earn: every([0, 30, 99, 100], [0, 30, 40, 100], [0, 20, 30, 40]).map(([a, b, p]) => [a, b, p, ...earn([a, b], p)]),
    flight: Array.from({ length: 9 }, (_, leg) => [leg, flight(leg)]),
    // now, last impact for the victim (-1 = none yet), leg, impact (-1 = too late)
    impact: every([0, 4200, 58100, 60000, 167000, 168200, 168201, 169000], [-1, 1800, 58000, 60300, 166500], [0, 1, 5]).map(([now, last, leg]) => [now, last, leg, impact(now, last < 0 ? null : last, leg) ?? -1]),
    // thrown at, impact of the one that comes towards me, its leg, 1 = they meet in the air
    crash: every([5000], [5000, 5599, 5600, 6100, 6800, 6801, 9000], [0, 1]).map(([now, hit, leg]) => [now, hit, leg, meets(now, hit, leg) ? 1 : 0]),
    stories: [...limits(), ...Array.from({ length: 30 }, (_, i) => match(i))],
    evenings: Array.from({ length: 8 }, (_, i) => nights(i))
  }
}
/** What happens in a match, in the order in which the room hears of it, and what it is remembered for.
 *  Burger: 0, seat, quality, served at, tide before, tide after, its push if it won the golden order. Throw: 1, leg. Over: 2, kind, victim, r. */
function live(events) {
  const y = story(), serves = [0, 0]; let t = 0
  for (const [what, ...e] of events) { if (what === 0) { burger(y, ...e); serves[e[0]]++; t = e[4] } else if (what === 1) y.legs = Math.max(y.legs, e[0]); else over(y, ...e) }
  return { y, w: t > 0 ? 0 : t < 0 ? 1 : -1, tide: Math.max(-1000, Math.min(1000, t)), serves }
}
/** end = winner, reason, tide, burgers of both, length. before = matches won and defeats in a row before this one. lines = every headline that is true, the best first. */
function remember(events, why, wins = [0, 0], row = [0, 0], length = 180000) {
  const { y, w, tide, serves } = live(events)
  return { events, end: [w, why, tide, ...serves, length], before: [...wins, ...row], sum: y.sum, fell: y.fell ?? -1, lines: why === 'left' ? [] : lines(y, w, why, tide, serves, length, wins, row), ducks: w < 0 ? -1 : ducksFor(y, w === 0 ? 1 : 0) }
}
/** Short stories right at the limits of rules.json, on both sides of each. `row` = the tide after each burger; the one who moves it has served it. */
function limits() {
  const { blitz, comeback, last, streak, gold, learner, close, rally, rallyAgain, crash, atlast, level, turns, lead } = RULES.story, whole = 180000, end = whole - last
  const row = (tides, from = 20000, step = 9000, q = 80, gold = -1) => tides.map((t, i) => { const b = i ? tides[i - 1] : 0; return [0, t > b ? 0 : 1, q, from + i * step, b, t, i === gold ? Math.abs(t - b) : 0] })
  const steps = (n) => Array.from({ length: n }, (_, i) => 80 * (i + 1)), legs = (n) => Array.from({ length: n + 1 }, (_, i) => [1, i]), meet = (n) => Array.from({ length: n }, (_, i) => [2, 1 + i % 4, i % 2, 2])
  const swing = (n, far) => Array.from({ length: n + 1 }, (_, i) => i % 2 ? -far : far), bite = (...x) => [...row([100, -50]), ...x], mine = (b, a) => [0, 0, 60, whole, b, a, 0], his = (b, a) => [0, 1, 60, whole, b, a, 0]
  return [
    remember(row([400, 700, 1030], blitz - 18001), 'tide'), remember(row([400, 700, 1030], blitz - 18000), 'tide'), remember(row([-400, -1010, -940, -1020], blitz - 20000), 'tide'),
    remember(row([-comeback, -100, 200]), 'time'), remember(row([1 - comeback, -100, 200]), 'time'), remember(row([300, comeback + 1, -20]), 'time'),
    remember(row([100, -40, 200], end - 18000), 'time'), remember(row([100, -40, 200], end - 18001), 'time'), remember(row([100, -40, 200], 161900), 'time'), remember(row([0, 0, -170], end - 16500), 'time'),
    // the last bites: one turns it; both at once, in either order: seat 0 turns it, nobody turns it; from a draw; a draw
    remember(bite(mine(-50, 40)), 'time'), remember(bite(mine(-50, 150), his(150, 50)), 'time'), remember(bite(his(-50, -150), mine(-150, 50)), 'time'), remember(bite(mine(-50, 40), his(40, -30)), 'time'), remember(bite(his(-50, -120), mine(-120, -30)), 'time'),
    remember([...row([100, 0]), his(0, -70)], 'time'), remember(bite(mine(-50, 0)), 'time'), remember(bite(mine(-50, 1100)), 'time', [0, 4], [4, 0]),
    ...[rally, rally - 1, rallyAgain - 1].map((n) => remember([...row([200]), ...legs(n), [2, 4, 1, 0]], 'time')), ...[crash - 1, crash, crash + 1].map((n) => remember([...row([200, 0]), ...meet(n)], 'time')),
    remember(row([-100, 250, 349], 20000, 9000, 80, 1), 'time'), remember(row([-100, 250, 350], 20000, 9000, 80, 1), 'time'), remember(row([100, -250, -90, -200], 20000, 9000, 80, 1), 'time'), remember(row([100, 450, 300], 20000, 9000, 80, 1), 'time'), remember(row([450, 300], 20000, 9000, 80, 0), 'time'), remember(row([100, -250, 200], 20000, 9000, 80, 1), 'time'),
    remember(row(steps(streak), 20000, 9000, 95), 'time'), remember(row(steps(streak - 1), 20000, 9000, 97), 'time'), remember([...row(steps(streak - 1), 20000, 9000, 95), ...row([500, 510, 520], 80000, 9000, 94), [0, 1, gold, 120000, 520, 200, 0]], 'time'),
    remember(row([90, 180], 20000, 9000, gold), 'time'), remember(row([90, 180], 20000, 9000, gold - 1), 'time'), remember([[0, 0, 90, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 150, 0], [0, 1, 2 * learner - gold - 1, 40000, 150, 130, 0]], 'time'),
    remember([[0, 0, 90, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 150, 0], [0, 1, 2 * learner - gold, 40000, 150, 130, 0]], 'time'), remember([[0, 0, gold, 20000, 0, 200, 0], [0, 1, gold, 30000, 200, 100, 0], [0, 1, gold, 40000, 100, 0, 0]], 'time'),
    remember([...row([90]), [2, 1, 1, 0], [2, 1, 1, 1], [2, 1, 1, 0], [2, 1, 0, 0]], 'time'), remember([...row([90]), [2, 1, 1, 0], [2, 1, 0, 0], [2, 2, 0, 0]], 'time'), remember([...row([-90]), [2, 1, 1, 0], [2, 1, 0, 0], [2, 1, 1, 0], [2, 1, 0, 0]], 'time'),
    remember(row([close]), 'time'), remember(row([-close - 1]), 'time'), remember(row([50, 0]), 'time'), remember([], 'time'), remember(row([300]), 'left'),
    remember(row([300]), 'time', [0, 3], [atlast, 0]), remember(row([300]), 'time', [2, 3], [atlast - 1, 0]), remember(row([-300]), 'time', [level, level - 1], [0, 1]), remember(row([-300]), 'time', [level - 1, level - 2], [0, 1]), remember(row([300, 0]), 'time', [level, level - 1], [0, atlast]),
    remember(row(swing(turns, lead)), 'time'), remember(row(swing(turns - 1, lead)), 'time'), remember(row(swing(turns, lead - 1)), 'time'), remember(row([200, -100, 200, -200, 0, -200, 160]), 'time'),
    ...RULES.ducks.offer.flatMap((x) => [x, x - 1]).map((x) => remember([[0, 0, 100, 40000, 0, 300, 0], [0, 0, x - 100, 50000, 300, 400, 0], [0, 1, 100, 60000, 400, 350, 0]], 'time')), remember([[0, 0, 95, 40000, 0, 1000, 0]], 'tide')
  ]
}
/** A whole match with some luck. */
function match(i) {
  const d = new Dice(900 + i), events = [], length = 180000, skill = [50 + d.pick(45), 50 + d.pick(45)], speed = 4000 + d.pick(9000), calm = i % 3 === 0
  let t = 0, at = 4000, hasGold = false, why = 'time'
  while ((at += 400 + d.pick(speed)) < length) {
    if (d.pick(i % 5 === 4 ? 3 : 14) === 0) {
      if (d.pick(3) === 0) for (let leg = 0, n = d.pick(9); leg <= n; leg++) events.push([1, leg])
      events.push([2, 1 + d.pick(4), d.pick(2), d.pick(9) === 0 ? 2 : d.pick(2)])
    }
    const seat = calm ? (t > 0 ? 1 : 0) : d.pick(2), q = Math.min(100, skill[seat] + d.pick(30)), isGold = !hasGold && at > 90000 && q >= 75, p = push(3 + d.pick(3), q, seat === 0 ? t : -t, at >= 150000, isGold), before = t
    t = tide(t, seat, p, at); hasGold ||= isGold; events.push([0, seat, q, at, before, t, isGold ? p : 0])
    if (Math.abs(t) >= 1000) { why = 'tide'; break }
  }
  return remember(events, why, [d.pick(4), d.pick(4)], [d.pick(5), 0], length)
}
/** Nine short matches of one evening. in = winner, reason, tide, burgers of both, ducks that both wear, what the winner chooses. Behind it the headline,
 *  how many ducks both wear afterwards, and how the evening stands. */
function nights(i) {
  const d = new Dice(50 + i), seed = 500 + i, dice = new Dice(seed), e = evening(); let ducks = [0, 0]
  const steps = Array.from({ length: 9 }, (_, n) => {
    if (i === 7 && n === 5) newcomer(e, 0)
    const to = i === 5 && n % 4 === 2 ? 0 : d.pick(5) === 0 ? -1 : 1, why = to ? ['tide', 'time', 'time', 'left'][d.pick(i === 6 ? 4 : 3)] : 'time', events = []; let t = 0, at = 20000
    for (let k = 4 + 2 * d.pick(2); k > 0; k--, at += 9000 + d.pick(18000)) { const seat = k % 2, by = 60 + d.pick(340), b = t; t += seat ? -by : by; events.push([0, seat, [66, 48][seat] + d.pick(35), at, b, t, 0]) }
    if (d.pick(3) === 0) events.push([1, 0], [1, 5 + d.pick(4)]); if (d.pick(3) === 0) events.push([2, 1, 1, 0], [2, 1, 1, 0]); if (d.pick(4) === 0) events.push([2, 2, 0, 2], [2, 3, 1, 2])
    const goal = to * (why === 'tide' ? 1000 + d.pick(90) : 20 + d.pick(700)); events.push([0, goal > t ? 0 : 1, 70, d.pick(4) === 0 ? 180000 : at, t, goal, 0])
    const { y, w, tide, serves } = live(events), wears = [0, 1].map((s) => d.pick(4) ? e.pond[s] : ducks[s]), line = head(e, y, w, why, tide, serves, 180000) ?? null, c = d.pick(4) - 1
    if (w < 0) undecided(e); else ducks = won(e, w, why, wears, y, 1000 * n, dice)
    const offer = e.offer?.of ?? ''; choose(e, c, dice)
    return { events, in: [w, why, tide, ...serves, ...wears, c], head: line, ducks: [...ducks], offer, wins: [...e.wins], row: [...e.row], pond: [...e.pond], first: e.first, pile: e.pile ? e.pile.seat + e.pile.of : '' }
  })
  return { seed, newcomer: i === 7 ? 5 : -1, steps }
}
/** One example per line, so that a change can be read. */
const text = (v) => '{\n' + Object.entries(v).map(([k, x]) => `  ${JSON.stringify(k)}: ` + (Array.isArray(x) ? `[\n${x.map((l) => '    ' + JSON.stringify(l)).join(',\n')}\n  ]` : JSON.stringify(x))).join(',\n') + '\n}\n'
if (process.argv[1] === import.meta.filename) writeFileSync(new URL('vectors.json', import.meta.url), text(vectors()))
