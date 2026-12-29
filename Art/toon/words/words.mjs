// words.mjs: every word of the game that is drawn as a picture, once in Chinese and once in English. Origin = middle of the letters. The words themselves come from CuvenCore/Strings.swift.
import { word } from './ink.mjs';
import { line } from './set.mjs';
import { uid, INK, C, shine, ellipse, at, piece, star, starPath, glint, drop, bubbles, foam, flames, FIRE, BLUE, brow, wheel, dash, rail, GOLD, CORAL, line as stroke } from './bits.mjs';
const N = n => +n.toFixed(2);
// a place in the box of a letter (100 high) as a place in the word
export const on = (l, x, y) => { const z = l.s / 100, u = (x - l.g.w / 2) * z, v = (y - 50) * z, a = l.r * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [l.x + u * c - v * s, l.y + u * s + v * c]; };
/** Paints a row of letters and what belongs to it. under = behind the block, between = on the plate but behind the letters, over = in front. Every one is a function of the word and its letters. */
export function say(row, paint, { em = 124, under, between, over, margin = 90, bend, bay, k, inkw, second } = {}) {
  const w = word(row, { paint, em, bend, ...(bay ? { bay } : {}), ...(inkw ? { inkw } : {}) }), [mx, my] = w.mid, f = q => typeof q === 'function' ? [q(w, row)].flat(3).join('') : q ?? '';
  // second = [number of the first letter, paint]: from there on the word has another colour
  let two = ''; if (second) { const [i, p] = second, v = word(row, { paint: p, em, bend, ...(bay ? { bay } : {}), ...(inkw ? { inkw } : {}) }), id = uid('se'); two = `${v.defs}<clipPath id="${id}"><rect x="${N((row[i - 1].hi + row[i].lo) / 2)}" y="-900" width="1800" height="1800"/></clipPath><g clip-path="url(#${id})">${v.body}</g>`; }
  const svg = `<g transform="translate(${N(-mx)} ${N(-my)})">${w.svg({ under: f(under), between: f(between), over: two + f(over) })}</g>`;
  return { svg, box: [w.box[0] - mx - margin, w.box[1] - my - margin, w.box[2] - w.box[0] + 2 * margin, w.box[3] - w.box[1] + 2 * margin], ink: w.box.map((v, i) => v - (i % 2 ? my : mx)), k };
}
const two = (a, b, o, gap = .88, q = {}) => { // a over b; q.b.x moves the lower line to the right, so that its exclamation mark stands beside the upper one
  const em = o.em; return [...line(a, { ...o, y: -em * gap / 2, last: 1, ...q.a }), ...line(b, { ...o, y: em * gap / 2, ...q.b })]; };

export const WORDS = {
  // ---------- the grade of a burger. Superb grows with every superb burger in a row
  superb: {
    zh: () => say(line('神了！', { em: 140, mark: 'star', last: 1.04 }), 'gold', { em: 130, over: (w, L) => glint(...on(L[1], 8, 5), 21, 8) }),
    en: () => say(line('Superb!', { em: 124, mark: 'star', s: i => i ? 1 : 1.1 }), 'gold', { over: (w, L) => glint(...on(L[0], 74, 2), 20, 8) }),
  },
  amazing: {
    zh: () => say(line('绝了！', { em: 150, mark: 'star', last: 1.06 }), 'gold', { em: 134, under: (w, L) => [star(...on(L[0], 6, 0), 31, -20), star(...on(L[1], 96, 88), 24, 16)], over: (w, L) => [glint(...on(L[1], 8, 4), 22, 8), glint(...on(L[0], 98, 94), 14, 0)] }),
    en: () => say(line('Amazing!', { em: 124, mark: 'star', s: i => i ? 1 : 1.14 }), 'gold', { under: (w, L) => [star(...on(L[0], 12, 6), 30, -18), star(...on(L[4], 62, -8), 22, 14)], over: (w, L) => [glint(...on(L[1], 6, 26), 20, 8), glint(...on(L[6], 68, 104), 14, 0)] }),
  },
  mouth: {
    zh: () => say(line('香哭了！', { arc: 10, em: 146, mark: 'star', last: 1.06, s: [1, 1.08, 1, 1.06] }), 'gold', { em: 134, over: (w, L) => [drop(...on(L[1], 25, 50), 13, 8, 2.1), drop(...on(L[1], 78, 49), 13, -8, 2.1), drop(...on(L[1], -1, 80), 8.5, 26, 2.1), drop(...on(L[1], 103, 78), 8.5, -26, 2.1), glint(...on(L[0], 4, 10), 20, 6)] }),
    en: () => say(two('Mouth-', 'watering!', { em: 116, mark: 'star' }, .92), 'gold', { over: (w, L) => [tongue(L[1]), glint(...on(L[0], 2, 4), 19, 6)] }),
  },
  legend: {
    zh: () => say(line('鲜掉眉毛！', { arc: 22, em: 148, mark: 'star', last: 1.1, s: [1.04, .98, 1.02, 1.02, 1.1] }), 'gold', { em: 134, margin: 150, bay: .2, under: (w, L) => { const x = (on(L[2], 100, 0)[0] + on(L[3], 0, 0)[0]) / 2, y = w.top()(x); return [tongues(w, 7, BLUE, .9), stare(x - 4, y - 40)]; } }),
    en: () => say(two('Eye-', 'popping!', { em: 116, mark: 'star' }, .94, { a: { x: -128, em: 124 }, b: { x: 6 } }), 'gold', { margin: 170, bay: .2, under: (w, L) => [tongues(w, 7, BLUE, .8), stare(118, L[1].y + 14, 1.16)], over: (w, L) => glint(...on(L[0], 6, 2), 21, 6) }),
  },
  good: {
    zh: () => say(line('不错！', { em: 126, last: 1.06 }), 'coral', { em: 122 }),
    en: () => say(line('Good!', { em: 122, s: i => i ? 1 : 1.08 }), 'coral', { em: 122 }),
  },
  fair: {
    zh: () => say(line('能吃', { em: 114, r: [-3, 8], dy: [0, .07], last: 1 }), 'meh', { em: 112 }),
    en: () => say(line('Edible', { em: 104, r: [-3, 2, 4, 6, 8, 12], dy: [0, .01, .02, .04, .06, .1], last: 1 }), 'meh', { em: 110 }),
  },
  bad: {
    zh: () => say(line('翻车了', { em: 122, r: [-3, -14, 9], dy: [-.02, .04, .06], s: [1.04, 1.04, 1], last: 1 }), 'meh', { em: 116, over: (w, L) => { const [x, y] = on(L[2], 116, 86); return [wheel(x, y, 25, 20), dash([[x - 2, y + 37], [x - 26, y + 41]], 5), dash([[x + 34, y - 20], [x + 48, y - 30]], 5), dash([[x + 40, y - 2], [x + 56, y - 4]], 5)]; } }),
    en: () => say(line('Oops', { em: 124, r: [-5, 6, 13, 27], dy: [-.05, .01, .07, .2], s: [1.08, 1, 1, 1], last: 1 }), 'meh', { em: 116, over: (w, L) => { const [x, y] = on(L[3], 74, 40); return [dash([[x, y], [x + 13, y - 12]], 5), dash([[x + 7, y + 15], [x + 24, y + 9]], 5)]; } }),
  },
  // ---------- something has to be touched right now
  shoo: {
    zh: () => say(line('赶走它！', { em: 114, last: 1.12, r: [2, 6, 3, 9] }), 'snow', { em: 112 }),
    en: () => say(line('Shoo!', { em: 124, r: [0, 6, 2, 7, 9], s: i => i ? 1 : 1.08 }), 'snow', { em: 114 }),
  },
  wipe: {
    zh: () => say(line('擦掉！', { em: 126, last: 1.08 }), 'snow', { em: 114 }),
    en: () => say(line('Wipe it!', { em: 112 }), 'snow', { em: 112 }),
  },
  hold: {
    zh: () => say(line('抓稳！', { em: 126, last: 1.08 }), 'snow', { em: 114 }),
    en: () => say(line('Hold on!', { em: 110 }), 'snow', { em: 112 }),
  },
  fish: {
    zh: () => say(line('送回去！', { em: 114, last: 1.1 }), 'snow', { em: 112 }),
    en: () => say(two('Send it', 'back!', { em: 90 }, 1.06, { a: { x: -22 }, b: { em: 94, x: 34, dy: [.02, -.01, .02, .03, -.02] } }), 'snow', { em: 100 }),
  },
  missing: { // pops up over the pegs of the ticket when a burger is served too early: a small warning with its own plate
    zh: () => say(line('还没齐', { em: 82, last: 1 }), 'snow', { em: 78, under: w => plate(w) }),
    en: () => say(line('Not complete', { em: 58, last: 1, wide: .94, space: .26 }), 'snow', { em: 60, under: w => plate(w) }),
  },
  // ---------- events of the match
  golden: { // they fit into 370 x 136, the right two thirds of card_gold / card_tide
    zh: () => say(line('金单！', { em: 108, mark: 'star', last: 1.0, s: [1.04, 1, 1] }), 'coral', { em: 106 }),
    en: () => say(two('Golden', 'order!', { em: 62 }, .94, { a: { x: -20, s: i => i ? 1 : 1.06, dy: [.02, -.02, .01, -.04, -.05, .01] }, b: { x: 30, s: [1, 1, .93, 1, 1, 1.04], dy: [0, -.02, .06, 0, -.02, .02] } }), 'coral', { em: 76 }),
  },
  tide: {
    zh: () => say(line('涨大潮！', { em: 88, mark: 'drop', s: [.96, 1.02, 1.1, 1.08], dy: [.05, .01, -.04, -.04] }), 'foam', { em: 94 }),
    en: () => say(line('High tide!', { em: 76, mark: 'drop', s: i => .94 + i * .02, dy: i => .05 - i * .012 }), 'foam', { em: 86 }),
  },
  washed: {
    zh: () => say(line('淹了！', { em: 214, mark: 'drop', last: 1.04, r: [-5, 4, 9] }), 'water', { em: 178, margin: 150, under: w => hang(w, 1.4) }),
    en: () => say(line('Washed out!', { arc: 14, em: 118, mark: 'drop', last: 1.12, s: i => i ? 1 : 1.12 }), 'water', { em: 122, margin: 150, under: w => hang(w, 1) }),
  },
  time: {
    zh: () => say(line('时间到！', { arc: -14, em: 150, last: 1.12 }), 'coral', { em: 134 }),
    en: () => say(line('Time!', { arc: -10, em: 168, last: 1.1 }), 'coral', { em: 140 }),
  },
  crash: {
    zh: () => say(line('撞上了！', { em: 126, r: [9, -9, 5, 10], dy: [.02, -.05, .02, -.03], last: 1.1 }), 'gold', { em: 122, margin: 110, under: (w, L) => bang(...on(L[1], 2, 2), 62) }),
    en: () => say(two('Mid-air', 'crash!', { em: 106 }, .94, { a: { x: -30 }, b: { em: 112, x: 44, r: [6, -7, 5, -6, 7, 9] } }), 'gold', { em: 112, margin: 110, under: (w, L) => bang(...on(L[3], 20, -4), 56) }),
  },
  smash: { // the hit that ends a long rally: the letters lean into it and grow, something bursts where it lands
    zh: () => say(line('扣杀！', { em: 146, gap: .1, s: [.94, 1.06, 1.2], r: [-1, 1, 4], dy: [.05, 0, -.04] }), 'gold', { em: 130, margin: 120, bend: lean(.17), under: (w, L) => [rush(w), bang(...on(L[2], 22, 102), 74)] }),
    en: () => say(line('Slam!', { em: 140, gap: .085, s: i => .92 + i * .065, r: [-2, 1, -1, 1, 4], dy: i => .05 - i * .025 }), 'gold', { em: 130, margin: 120, bend: lean(.17), under: (w, L) => [rush(w), bang(...on(L[4], 24, 102), 74)] }),
  },
  steady: { // the wave breaks on it and it does not move: the only word whose letters stand quite straight
    zh: () => say(line('稳！', { em: 168, r: [0, 3], dy: [0, -.01], last: 1.02 }), 'gold', { em: 138, margin: 140, under: w => surf(w, 1.25) }),
    en: () => say(line('Steady!', { em: 122, turn: 0, hop: 0, r: i => i === 6 ? 3 : 0, last: 1.06, gap: .08 }), 'gold', { margin: 140, under: w => surf(w, 1.1) }),
  },
  phew: { // the burger that has pulled the shop back from the brink: the row sags like somebody who breathes out, and the sweat still runs
    zh: () => say(line('好险！', { em: 152, arc: -12, last: 1.06 }), 'coral', { em: 134, margin: 120, under: w => sigh(w, 1.1), over: (w, L) => sweat(L[0], 14, -2, 1.15) }),
    en: () => say(line('Phew!', { em: 138, arc: -12, s: i => i ? 1 : 1.12 }), 'coral', { em: 130, margin: 120, under: w => sigh(w, 1.1), over: (w, L) => sweat(L[0], 20, -4, 1.1) }),
  },
  closeone: { // the same for a prank that was sent back at the last moment; in Chinese that is 好险！ too
    en: () => say(two('Close', 'one!', { em: 112 }, .98, { a: { x: -26, s: i => i ? 1 : 1.08 }, b: { em: 116, x: 50 } }), 'coral', { em: 118, margin: 120, under: w => sigh(w, 1), over: (w, L) => sweat(L[0], 16, -4, 1) }),
  },
  close: { // for the one who almost had him: the exclamation mark tips over and misses
    zh: () => say(line('差一点！', { em: 104, r: [-3, 2, -2, 19], dy: [.02, -.02, .02, .06], last: 1.02 }), 'coral', { em: 106, over: (w, L) => slip(L[3]) }),
    en: () => say(line('So close!', { em: 88, wide: .95, r: [-3, 3, -3, 2, -3, 3, -2, 19], dy: [.02, -.02, .02, -.02, .02, -.01, .02, .06], last: 1.04 }), 'coral', { em: 98, over: (w, L) => slip(L[7]) }),
  },
  burgerhead: {
    zh: () => say(line('汉堡头！', { em: 126, last: 1.08, turn: .8 }), 'coral', { em: 118, margin: 190, bay: .2, under: w => bun(w, 150) }),
    en: () => say(two('Burger', 'head!', { em: 98, turn: .8 }, 1.02, { a: { s: i => i ? 1 : 1.1 }, b: { em: 104, x: -4, s: i => i === 4 ? .84 : 1, dy: [-.01, -.02, .02, .03, .07] } }), 'coral', { em: 106, margin: 190, bay: .2, under: w => bun(w, 146) }),
  },
  // ---------- result
  win: { // at most 500 units wide: that is the cloth between its two poles
    zh: () => say(line('你赢了！', { em: 122, mark: 'star', last: 1.02, s: [1, 1.05, .98, 1], turn: .7 }), 'gold', { em: 112, bend: cloth(1) }),
    en: () => say(line('You win!', { em: 110, mark: 'star', turn: .7, wide: .92, space: .24 }), 'gold', { em: 106, bend: cloth(1) }),
  },
  lose: {
    zh: () => say(line('被淹了！', { em: 122, mark: 'drop', last: 1.02, turn: .7 }), 'water', { em: 112, bend: cloth(-1) }),
    en: () => say(line('Washed out!', { em: 80, mark: 'drop', turn: .7, wide: .86, space: .32 }), 'water', { em: 88, bend: cloth(-1) }),
  },
  draw: { // my turquoise and the navy of the friend, like the water in the tide bar
    zh: () => say(line('平手！', { em: 128, last: 1.04, turn: .7 }), 'water', { em: 114, bend: cloth(1), second: [1, 'navy'] }),
    en: () => say(line('It’s a draw!', { em: 90, turn: .7, wide: .87, space: .36 }), 'water', { em: 90, bend: cloth(1), second: [5, 'navy'] }),
  },
  go: {
    zh: () => say(line('开火！', { em: 190, last: 1.1 }), 'gold', { em: 160, margin: 210, under: w => tongues(w, 5, FIRE, 1.4) }),
    en: () => say(line('Fire up!', { em: 142, s: i => i ? 1 : 1.12 }), 'gold', { em: 134, margin: 140, bay: .2, under: w => tongues(w, 7, FIRE, 1.1) }),
  },
};
// ---------- the countdown: one picture each, 330 high
const digit = (c, paint, o = {}) => () => say(line(c, { em: 330, r: [o.r ?? -4], dy: [0], last: 1 }), paint, { em: 236, inkw: .03, margin: 120, ...o });
export const DIGITS = {
  3: digit('3', 'water', { r: 4, over: (w, L) => [drop(...on(L[0], 0, 38), 17, -38, 2), drop(...on(L[0], 92, 104), 13, 24, 2)] }),
  2: digit('2', 'gold', { r: -5, over: (w, L) => glint(...on(L[0], 12, 8), 34, 8) }),
  1: digit('1', 'coral', { r: 5, over: (w, L) => glint(...on(L[0], 48, 1), 34, 8) }),
};
// the cloth of the result banner in its own units (446 wide): 1 = the coral one, it waves; -1 = the wet one, it sags
function cloth(kind) { const y = x => kind > 0 ? -7 * Math.cos(2 * Math.PI * x / 225) : 0 - 16 * (x / 225) ** 2; return (x, v) => [x, v + y(x)]; }
// two drops of sweat on the shoulder of a letter
const sweat = (l, x, y, k) => [drop(...on(l, x, y), 17 * k, -26, 2.1), drop(...on(l, x - 17, y + 27), 9.5 * k, -46, 2.1)];
// the breath that leaves the word at its lower right end
const sigh = (w, k) => { const [, , b, u] = w.box; return bubbles([[-14, -22, 20], [12, -16, 20], [35, -25, 15], [24, -40, 14]].map(([p, q, r]) => [b + p * k, u + q * k, r * k]), { fill: '#FFFDF6', shade: '#B9CFE6' }) + bubbles([[64, -34, 9]].map(([p, q, r]) => [b + p * k, u + q * k, r * k]), { fill: '#FFFDF6', shade: '#B9CFE6' }); };
// it slips: little lines beside its head
const slip = l => { const [x, y] = on(l, 62, 4), [u, v] = on(l, 60, 30); return [dash([[x, y], [x + 13, y + 5]], 5), dash([[u, v], [u + 11, v + 8]], 5)]; };
// letters that lean to the right like somebody who runs
const lean = k => (x, v) => [x - v * k, v];
// three lines that say how fast it came
const rush = w => { const [a, t, , u] = w.box, h = u - t; return [[.3, 44, 26], [.52, 66, 12], [.74, 40, 6]].map(([v, l, o]) => dash([[a - o - l + (.5 - v) * 20, t + h * v + 3], [a - o - l / 2 + (.5 - v) * 20, t + h * v + 1], [a - o + (.5 - v) * 20, t + h * v]], 8)); };
// a wave breaks behind a word that does not give way: high on the left where it comes from, flat below, a rest on the right
function surf(w, k) {
  const [a, t, b, u] = w.box, y = rail(w, 1, a - 20, b + 20, { b: 40 }), n = Math.round((b - a) / (27 * k)), list = [];
  for (let i = 1; i < n; i++) { const big = [1, .72, .92, .64, 1.1, .78, .6, .96, .7][i % 9]; list.push([a + (b - a) * i / n, y(a + (b - a) * i / n) + (3 + 5 * Math.sin(i * 1.9)) * k, 20 * big * k]); }
  const heap = (x, d, l) => l.map(([p, q, r]) => [x + d * p * k, u + q * k, r * k]), wave = C([[40, -16, 's'], [-52, -12, 's'], [-66, -34], [-60, -78], [-40, -120], [-4, -148], [38, -150, 'c'], [20, -132], [18, -110], [40, -88, 'c'], [48, -50]].map(([p, q, c]) => [a + p * k, u + q * k, ...(c ? [c] : [])]));
  list.push(...heap(a, -1, [[-6, -6, 24], [17, -14, 26], [40, -10, 19], [57, -3, 12], [34, -34, 13]]), ...heap(b, 1, [[-8, -7, 23], [12, -22, 24], [20, -48, 15], [6, -56, 16]]));
  const back = stroke([[-46, -34], [-42, -72], [-24, -108], [4, -130]].map(([p, q]) => [a + p * k, u + q * k]), 9 * k, { color: '#FFFFFF', taper: [.3, .2] });
  return piece(wave, { fill: '#34BCD8', shade: '#1B86C2', glow: '#9BEDF2', sx: 6, sy: 5, lx: 4, ly: 4, over: back }) + bubbles(list) + bubbles([[-30, -128, 11], [-14, -145, 14], [6, -154, 15], [26, -152, 11]].map(([p, q, r]) => [a + p * k, u + q * k, r * k])) + [[-1, 66, 108, 9.5, -40], [-1, 82, 62, 7.5, -58], [-1, 40, 168, 8, -20], [1, 38, 72, 8.5, 34], [1, 46, 40, 6, 56]].map(([d, p, q, r, e]) => drop((d < 0 ? a : b) + d * p * k, u - q * k, r * k, e, 2.1)).join('');
}
// a row of flames over the whole word, high and low in turn
const tongues = (w, n, colours, k = 1) => { const [a, , b] = w.box, l = (b - a) / n; return flames(w, Array.from({ length: n }, (_, i) => [a + l * (i + .5), [74, 104, 82, 112, 78, 100, 84, 92][i % 8] * k, l * 1.24, [1, 0, 2, 0, 1, 2, 0, 1][i % 8]]), colours); };
// foam that hangs behind the lower edge like from a wave that has just gone, and drops that fall
function hang(w, k) {
  const [a, , b] = w.box, X = u => a + (b - a) * u, y = rail(w, 1, a - 30, b + 30, { b: 40 }), n = Math.round((b - a) / (23 * k)), list = [];
  for (let i = 0; i <= n; i++) { const u = .02 + .95 * i / n, big = [1, .72, .9, .66, 1.12, .8, .62, .94, 1.2, .7, .86][i % 11], low = 9 + 9 * Math.sin(i * .9) + 5 * Math.sin(i * 2.3 + 1); list.push([X(u), y(X(u)) + low * k - 4, 21 * big * k]); }
  return bubbles(list) + [[.17, 66, 10], [.56, 88, 12.5], [.86, 60, 8.5]].map(([u, d, r]) => drop(X(u), y(X(u)) + d * k, r * k, 0, 2.1)).join('');
}
// a small coral plate behind a short remark
const plate = w => { const [a, t, b, u] = w.box, m = (a + b) / 2, c = (t + u) / 2 + 3, W = (b - a) / 2 + 26, H = (u - t) / 2 + 17, d = C([[-W, 0, 's'], [-W + 14, -H + 8, 's'], [-W * .5, -H - 2], [0, -H - 4], [W * .5, -H - 2], [W - 14, -H + 8, 's'], [W, 0, 's'], [W - 14, H - 8, 's'], [W * .5, H + 2], [0, H + 4], [-W * .5, H + 2], [-W + 14, H - 8, 's']]); return at(m, c, -1.5, 1, piece(d, { fill: '#FF5C48', shade: '#C42440', glow: '#FFA58C', w: 4.6, c: 2.8, sx: 5, sy: 6, lx: 3.4, ly: 3.4, detail: `<path d="${d}" fill="none" stroke="#FFFDF6" stroke-width="22"/><path d="${d}" fill="none" stroke="#FF5C48" stroke-width="13"/>` })); };
// where two things meet in the air
const bang = (x, y, r) => { const spike = (k, n = 11) => { const p = []; for (let i = 0; i < n; i++) { const a = -Math.PI / 2 + i * Math.PI * 2 / n, e = a + Math.PI / n, q = [1.1, .84, 1, .78, 1.06][i % 5]; p.push([Math.cos(a) * r * q * k, Math.sin(a) * r * q * k, 'c'], [Math.cos(e) * r * .56 * k, Math.sin(e) * r * .56 * k, 'c']); } return C(p); }; return at(x, y, 8, 1, piece(spike(1), CORAL) + piece(spike(.62), { fill: '#FFF8E2', shade: '#FFD98A', w: 0, c: 0, sx: 2, sy: 3 })); };
// the o of Mouth is a mouth, and it licks its lips
function tongue(l) {
  const z = l.s / 100, t = C([[-12, -2, 's'], [12, -4, 's'], [16, 16], [13, 32], [1, 37], [-10, 30], [-14, 14]]);
  return `<g transform="translate(${N(l.x)} ${N(l.y)}) rotate(${N(l.r)}) scale(${N(z)}) translate(0 15)">${piece(C([[-14, -13], [0, -18], [14, -13], [16, 4], [9, 17], [-9, 17], [-16, 4]]), { fill: '#7A1730', w: 4.4, c: 0 })}${piece(t, { fill: '#FF7F8C', shade: '#D8486A', glow: '#FFC2C2', sx: 3, sy: 3.4, c: 1.2, over: stroke([[0, 0], [2, 12], [1, 22]], 3, { color: '#B8274A', taper: [.5, .2] }) })}</g>` + drop(...on(l, 60, 120), 7.5 * z, 4, 2.1);
}
// two eyes as wide as plates, their brows are flying off
function stare(x, y, k = 1) { const eye = (u, r) => at(u, 0, r, 1, piece(ellipse(0, 0, 26, 40), { fill: '#FFFDF6', shade: '#C9DDEC', w: 4.8, sx: 3, sy: 4 }) + `<ellipse cx="${u < 0 ? 5 : -5}" cy="-6" rx="10.500" ry="16" fill="${INK}"/>` + shine(u < 0 ? 2 : -8, -13, 3.6, 5.2)); return at(x, y, -2, k, eye(-27, -3) + eye(28, 4) + brow(-46, -78, -20, 1.2, -1) + brow(48, -76, 22, 1.2) + dash([[-40, -56], [-38, -46]], 6) + dash([[43, -55], [41, -45]], 6)); }
// a bun above and below: the word lies in it like the meat
function bun(w, H) {
  const [a, t, b, u] = w.box, m = (a + b) / 2, h = (b - a) / 2 + 10, T = t + 6, U = u + 4, crust = { fill: '#F2A33C', shade: '#D0701F', glow: '#FFDF8E', sx: 8, sy: 9, lx: 5, ly: 5, w: 4.8, c: 2.8 }, q = H / 110;
  const top = C([[-h * .98, 0, 's'], [-h * 1.01, -26 * q], [-h * .88, -64 * q], [-h * .52, -96 * q], [0, -110 * q], [h * .52, -96 * q], [h * .88, -64 * q], [h * 1.01, -26 * q], [h * .98, 0, 's'], [h * .5, 9], [0, 12], [-h * .5, 9]]);
  const low = C([[-h * .96, -34, 's'], [0, -40], [h * .96, -34, 's'], [h, 4], [h * .88, 32], [h * .4, 41], [-h * .4, 41], [-h * .88, 32], [-h, 4]]);
  const n = Math.round(h / 24) * 2, leaf = Array.from({ length: n + 1 }, (_, i) => [h * (1.07 - 2.14 * i / n), i % 2 ? 34 + (i % 4 === 1 ? 7 : 0) : 19, ...(i % 2 ? [] : ['s'])]), lettuce = C([[-h * 1.03, -12, 's'], [h * 1.03, -12, 's'], ...leaf]);
  const seed = (x, y, r) => at(x, y, r, 1, `<path d="${C([[-9, 0, 's'], [0, 5.2], [8, 3], [8, -3], [0, -5.2]])}" fill="#FFF2CC" stroke="#A8541C" stroke-width="2.6"/>`);
  const seeds = [[-.66, -52, -36], [-.38, -80, -22], [-.1, -66, 4], [.08, -94, 8], [.32, -70, 22], [.52, -84, 30], [.74, -48, 46], [-.46, -44, -12], [.02, -40, 6], [.5, -44, 18]].map(([x, y, r]) => seed(x * h, y * q, r)).join('');
  const wavy = (y, hh, r, c) => at(m, y, -1, 1, piece(C([[-h * r, -hh, 's'], [-h * .5, -hh - 3], [0, -hh + 2], [h * .5, -hh - 3], [h * r, -hh, 's'], [h * (r + .03), 0], [h * r, hh, 's'], [h * .4, hh + 3], [-h * .4, hh - 2], [-h * r, hh, 's'], [-h * (r + .03), 0]]), { w: 4.6, c: 2.4, ...c })), mid = (T + U) / 2;
  return wavy(mid + 26, (U - T) / 2 - 8, .95, { fill: '#8A4527', shade: '#5B2418', glow: '#B96A3E' }) + wavy(T + 34, 15, 1, { fill: '#F2453A', shade: '#B71D32', glow: '#FF9C82' }) + at(m, U, -1, 1, piece(low, { ...crust, over: stroke([[-h * .8, 18], [-h * .3, 27], [h * .1, 26]], 4.5, { color: '#FFDF8E', taper: [.2, .2] }) })) + at(m, T, -2, 1, piece(lettuce, { fill: '#7CCB3F', shade: '#3E9A3A', glow: '#D6F47A', sx: 3, sy: 6, w: 4.6 }) + piece(top, { ...crust, over: seeds + stroke([[-h * .88, -40 * q], [-h * .7, -70 * q], [-h * .42, -90 * q]], 13, { color: '#fff', taper: [.35, .2] }) + shine(-h * .29, -96.500 * q, 6.500, 5, -14) }));
}
