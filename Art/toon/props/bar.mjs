// bar.mjs: the tide bar is a piece of the bay behind glass. Rows of painted waves that slide against each other, a crest that breaks over the rim, two small fish.
// Everything is drawn around the middle of the tube: the water runs from y -31 to 31.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, sample, poly, uid, at, clip, BRASS, S } from '../duelhud/parts.mjs';
const TAU = Math.PI * 2, N = n => +n.toFixed(2), R = 31;
// colours of the two waters: behind the rows; rows from back to front as paint and brush line; the crest from above to below; light on it
const SEA = {
  mine: { back: '#7FE6E2', rows: [['#3CCBD3', '#D3FBF2'], ['#22AFC4', '#A5F1EA'], ['#1690B0', '#63D9DF']], body: ['#5FDEDD', '#2FBFCB', '#1690B0'], light: '#D3FBF2', hollow: '#0F7193' },
  his: { back: '#4B7DB9', rows: [['#2B5790', '#9CC4F0'], ['#1D4275', '#6C9CD6'], ['#13305A', '#3F70AE']], body: ['#3F72B2', '#234E88', '#13305A'], light: '#A9CDF4', hollow: '#0B1E3E' } };

/** The water behind the rows, even from left to right, so that it can be stretched to any length. */
export const water = side => `<rect x="-100" y="${-R}" width="200" height="${2 * R}" fill="${SEA[side].back}"/><rect x="-100" y="0" width="200" height="${R}" fill="${SEA[side].rows[2][0]}"/>`;

/** The three rows from back to front: line of the troughs, lower edge, length of a wave, height of its tip, brush. */
export const ROWS = [{ y: -13, low: 7, l: 48, h: 9.5, w: 4.8 }, { y: 4, low: 22, l: 44, h: 9, w: 4.7 }, { y: 20, low: R, l: 40, h: 8, w: 4.4 }];
/** One wave of a row. It leans the way its water pushes. Lay them end to end; origin = left end, middle of the tube; one unit more on both sides, so that no gap can show. */
export function waves(side, i) {
  const { y, low, l, h, w } = ROWS[i], [paint, brush] = SEA[side].rows[i], d = side === 'mine' ? 1 : -1, edge = []; let strokes = '';
  for (let t = -1; t < 3; t++) { const P = (u, v) => [(t + (d > 0 ? u : 1 - u)) * l, y + v], p = [[...P(0, 0), 's'], P(.2, 1.6), P(.44, -h * .3), P(.66, -h * .86), P(.8, -h), P(.92, -h * .82), P(.93, -h * .42), [...P(1, 0), 's']];
    edge.push(...(d > 0 ? p : p.reverse()).slice(0, -1)); strokes += line([P(.08, 2.6), P(.44, -h * .3 + 1.4), P(.68, -h * .86 + 1.4), P(.81, -h + 1.2), P(.92, -h * .8 + 1.4), P(.9, -h * .36)], w, { color: brush, taper: [.1, .3], peak: .66 }); }
  return clip(`M-1 ${-R}H${l + 1}V${low}H-1Z`, dab(`${C(edge, false)}L${3 * l},${low}L${-l},${low}Z`, paint) + strokes);
}

const FOAM = { fill: '#FFFDF6', shade: '#7FBEDD', shadeOp: .8, sx: 4, sy: 5, blur: 2.5, w: 4.2 };
const drop = (x, y, r, a = 0) => at(x, y, a, 1, cel(C([[-r * 1.7, 0, 's'], [-r * .3, -r * .8], [r * .75, -r * .72], [r * 1.15, 0], [r * .75, r * .72], [-r * .3, r * .8]]), { fill: '#FFFDF6', shade: '#9CCBE6', sx: 1.4, sy: 1.8, blur: 0, w: 3 }));
const water3 = (c, y0) => { const g = K.linear([[0, c.body[0]], [.42, c.body[1]], [1, c.body[2]]]); return { url: g.url, def: g.def.replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ').replace('x1="0" y1="0" x2="0" y2="1"', `x1="0" y1="${y0}" x2="0" y2="31"`) }; };
/** The border of the two waters: a crest one and a half bars high that breaks over the glass. his = navy pushes to the left. p 0..1 walks once through the loop. Opaque from rim to rim between 46 behind and 6 before its middle: there the rows may end. */
export function crest(p = 0, { his = false } = {}) {
  const c = SEA[his ? 'his' : 'mine'], d = his ? -1 : 1, m = l => l.map(([x, y, t]) => t ? [d * x, y, t] : [d * x, y]), A = p * TAU, s = (k = 0) => Math.sin(A - k * TAU), e = 3.4 * s(), q = 2.6 * s(.22);
  // foam: outer edge from the back over the top to the lip, then the fingers back along the under side; every lobe is a little bigger than the one behind it
  const out = [[-70, 0, 's'], [-72, -12], [-62, -19, 's'], [-60, -31], [-46, -37, 's'], [-43, -50], [-24, -53, 's'], [-16, -64], [7, -63, 's'], [21, -70], [40, -62, 's'], [58, -61], [68, -46, 's'], [83, -40], [87, -24, 's'], [96, -11], [91, 6], [82, 9]];
  const inn = [[76, -5, 's'], [71, 6], [62, 5], [58, -13, 's'], [53, -6], [45, -8], [42, -25, 's'], [35, -22], [27, -25], [21, -37, 's'], [10, -32], [-1, -35], [-6, -44, 's'], [-18, -34], [-28, -33], [-32, -39, 's'], [-42, -22], [-51, -17], [-54, -22, 's'], [-60, -6]];
  const lean = x => Math.max(0, Math.min(1, (x + 20) / 100)), bob = (x, y, t, k, amp) => { const u = lean(x), w = t === 's' ? .3 : 1; return [x + e * u, y + q * u + amp * w * s(k), ...(t ? [t] : [])]; };
  const cap = C(m([...out.map(([x, y, t], i) => bob(x, y, t, i * .09, 1.3)), ...inn.map(([x, y, t], i) => bob(x, y, t, i * .13 + .3, i < 9 ? 3 : 1.5))]));
  // the water under it: a long back, the hollow under the lip, a tongue that runs ahead of it
  const back = [[-108, 31], [-88, 24], [-70, 8], [-56, -16], [-34, -38], [6, -48], [44, -44], [72, -20]], under = [[64 + e * .8, -14 + q * .6], [50 + e * .5, -26 + q * .3], [33, -28], [18, -19], [11, -3], [15, 12], [29, 21], [50, 20], [76, 11, 'c'], [64, 24], [60, 34]];
  const body = `${C(m([...back, ...under]), false)}L${-108 * d},34Z`, g = water3(c, -44);
  const dark = C(m([[60, -26], [44, -29], [30, -28], [17, -19], [11, -3], [15, 12], [29, 21], [50, 20], [76, 11], [54, 28], [26, 31], [3, 20], [-6, 0], [0, -20], [18, -34], [40, -38]]));
  const boil = C(m([[-16, 40], [-14, 28 - 1.4 * s(.1)], [-3, 24 - 1.4 * s(.1)], [4, 30, 's'], [9, 21 - 2 * s(.4)], [23, 19 - 2 * s(.4)], [29, 28, 's'], [37, 22 - 1.8 * s(.7)], [50, 23 - 1.8 * s(.7)], [58, 40]]));
  const flow = (pts, w) => line(m(pts), w, { color: c.light, taper: [.1, .25], peak: .6 }), curl = pts => line(m(pts.map(([x, y]) => [x + e * lean(x), y + q * lean(x)])), 3.4, { color: '#8FC4E2', taper: [.1, .5], peak: .6 });
  const art = g.def + clip('M-120 -90H120V31H-120Z', `<path d="${body}" fill="${g.url}"/>` + clip(body, dab(dark, c.hollow, .5) + flow([[-84, 27], [-62, 11], [-44, -14]], 4.8) + flow([[-52, 27], [-34, 8], [-22, -14], [-8, -26]], 5.4) + flow([[-20, 26], [-14, 6], [-6, -14], [14, -29]], 4.6)) +
    line(m(back.slice(0, 5)), 5.6, { taper: [0, 1], peak: .7 }) + line(m([[72, -20], ...under.slice(0, 9)]), 4.2, { taper: [1, 1] }) + line(m(under.slice(8)), 4.2, { taper: [1, 1] }) + cel(boil, { ...FOAM, w: 4 }));
  const fly = [[96, -44, 24, -6, 5.6, 0], [104, -14, 20, 12, 5, .36], [92, 14, 20, 4, 4.4, .7]].map(([x, y, dx, dy, r, k]) => { const v = (p + k) % 1, a = Math.atan2(dy - 22 * (1 - 2 * v), dx) * 57.3; return drop(N(d * (x + dx * v - 4)), N(y + dy * v - 22 * v * (1 - v)), N(r * (1 - v * .5) * Math.min(1, .55 + v * 3)), his ? 180 - a : a); }).join('');
  return new Fig({ contour: 3.4, dx: 1.6, dy: 2.4 }).edge(cap, 3.4) + art + cel(cap, FOAM) + curl([[46, -30], [59, -34], [66, -26]]) + curl([[8, -46], [22, -54], [34, -49]]) + curl([[66, -12], [77, -18], [82, -10]]) + curl([[-34, -42], [-24, -45], [-18, -41]]) + fly;
}
/** A push on its way through the tube: a small wave that runs behind the crest and lifts it. Origin = middle of the tube. */
export function runner({ his = false } = {}) {
  const c = SEA[his ? 'his' : 'mine'], d = his ? -1 : 1, m = l => l.map(([x, y, t]) => t ? [d * x, y, t] : [d * x, y]), g = water3(c, -36);
  const cap = C(m([[-44, -4, 's'], [-46, -15], [-35, -21, 's'], [-33, -33], [-16, -37, 's'], [-5, -46], [14, -41, 's'], [30, -39], [35, -25, 's'], [46, -17], [44, -4], [36, -1], [31, -13, 's'], [25, -8], [17, -11], [12, -23, 's'], [2, -18], [-9, -21], [-14, -28, 's'], [-24, -14], [-34, -7]]));
  const back = [[-78, 31], [-62, 23], [-46, 4], [-34, -16], [-8, -30], [22, -24]], under = [[30, -10], [18, -2], [16, 12], [28, 23], [52, 31]], body = `${C(m([...back, ...under]), false)}Z`;
  const flow = (pts, w) => line(m(pts), w, { color: c.light, taper: [.1, .25], peak: .6 });
  return new Fig({ contour: 3, dx: 1.4, dy: 2.2 }).edge(cap, 3) + g.def + clip('M-90 -60H90V31H-90Z', `<path d="${body}" fill="${g.url}"/>` + clip(body, flow([[-52, 25], [-34, 10], [-24, -8]], 4.6) + flow([[-22, 25], [-9, 8], [2, -12]], 4.8)) + line(m(back.slice(0, 4)), 5, { taper: [0, 1], peak: .7 }) + line(m([[22, -24], ...under]), 4, { taper: [1, .2] })) + cel(cap, { ...FOAM, w: 4 }) + drop(d * 58, -30, 4.6, his ? 200 : -20) + drop(d * 60, -4, 3.6, his ? 170 : 10);
}
/** Foam that drifts with the water: comma, twins, curl. */
export const fleck = i => [() => cel(C([[-9, 3, 's'], [-3, -4], [5, -6], [9, -1], [5, 4], [-1, 1.5]]), { fill: '#FFFDF6', w: 2.6 }), () => cel(ellipse(-4, 1, 5), { fill: '#FFFDF6', w: 2.6 }) + cel(ellipse(6, -3, 3), { fill: '#FFFDF6', w: 2.4 }), () => cel(C([[-12, 2, 's'], [-6, -4], [0, 0, 's'], [6, -5], [12, 0], [6, 4], [0, 3], [-6, 4]]), { fill: '#FFFDF6', w: 2.6 })][i]();

// ---------- the two inhabitants, about 50 long; tail t = 0 wide, 1 half, 2 narrow: play 0 1 2 1 ----------
const TAIL = [1, .7, .44];
export function fishMine(t = 0) { // a cheerful little thing, swims to the right
  const k = TAIL[t], F = new Fig({ contour: 1.9, dx: .9, dy: 1.4 }), o = { ...S({ fill: '#FF6B57', shade: '#B92A3C', glow: '#FFC0A6' }, .6), w: 3.2 }, fin = { ...S({ fill: '#FFC93C', shade: '#E0801A', glow: '#FFF0A6' }, .4), w: 3 }, x = v => -14 + (v + 14) * k;
  F.part(C([[-12, 0], [x(-20), -5], [x(-30), -14, 's'], [x(-27), 0], [x(-30), 13, 's'], [x(-20), 5]]), fin).part(C([[9, -10], [1, -21], [-8, -19, 's'], [-9, -7]]), fin);
  F.part(C([[23, 1], [17, -9], [4, -13.500], [-9, -9], [-17, 0], [-9, 8.500], [4, 12.500], [17, 9]]), { ...o, detail: dab(C([[26, 4], [8, 6], [-12, 3], [-10, 16], [10, 18]]), '#FFE3C2') + line([[-2, -13], [-5, -2], [-2, 9]], 4.4, { color: '#FFFDF6', taper: [.6, .6] }) });
  return F.part(C([[2, 2, 's'], [-8, 5], [-9, 12, 's'], [0, 11]]), { ...fin, contour: 0, w: 2.8 }) + cel(ellipse(11, -3, 6, 6.6), { fill: '#FFFDF6', w: 2.6 }) + `<ellipse cx="12.6" cy="-2.6" rx="2.9" ry="3.6" fill="${INK}"/><circle cx="11.6" cy="-4.2" r="1.2" fill="#fff"/>` + line([[14, 7.500], [18, 7.500], [21, 4.500]], 2.6, { taper: [.4, .7] });
}
export function fishHis(t = 0) { // out of the deep: lamp, underbite, bad mood. Swims to the left
  const k = TAIL[t], F = new Fig({ contour: 1.9, dx: .9, dy: 1.4 }), o = { ...S({ fill: '#FFB62E', shade: '#C2561A', glow: '#FFE99A' }, .7), w: 3.2 }, fin = { ...S({ fill: '#FF6B57', shade: '#B92A3C', glow: '#FFC0A6' }, .4), w: 3 }, x = v => 15 + (v - 15) * k;
  const rod = [[0, -12], [-3, -22], [-13, -26], [-23, -22]]; F.raw(line(rod, 6.4, { taper: [1, 1] }) + line(rod, 2.4, { color: '#FFB62E', taper: [1, 1] }));
  F.part(ellipse(-25, -17, 5), { fill: '#FFF6C4', shade: '#FFC93C', sx: 1.6, sy: 2, blur: 0, w: 2.8 });
  F.part(C([[13, 0], [x(21), -5], [x(31), -13, 's'], [x(28), 0], [x(31), 13, 's'], [x(21), 5]]), fin).part(C([[2, -12], [11, -20, 's'], [15, -12, 's'], [13, -5]]), fin);
  F.part(C([[-17, -5], [-9, -13], [3, -14.500], [13, -8], [18, 0], [12, 9], [0, 14], [-13, 14], [-22, 8, 's'], [-22, 2, 's']]), { ...o, detail: dab(C([[-26, 7], [-10, 9], [8, 7], [14, 14], [-20, 20]]), '#FFE9B0') });
  return F.toString() + line([[-23, 3.500], [-14, 6], [-5, 1.500]], 3, { taper: [1, .4] }) + [[-18.500, 4.500], [-11.500, 4.500]].map(([a, b]) => cel(poly([[a - 2.300, b + 1.200], [a + 2.300, b + .8], [a + .2, b - 4.800]]), { fill: '#FFFDF6', w: 1.8 })).join('') + cel(ellipse(-9, -4, 5.4, 5), { fill: '#FFFDF6', w: 2.6 }) + `<circle cx="-10.6" cy="-3.2" r="2.5" fill="${INK}"/><circle cx="-11.4" cy="-4.2" r=".9" fill="#fff"/>` + line([[-17, -8], [-10, -9.500], [-2, -13]], 4, { taper: [.4, .9] }) + cel(C([[5, 3, 's'], [14, 5], [15, 11, 's'], [6, 10]]), { ...fin, w: 2.6 });
}

// ---------- glass, clamps, mark ----------
/** Clamp of brass with two screws: it holds the glass at both ends. */
export function clamp() {
  const d = rrect(-14, -39, 28, 78, 7), F = new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(d, { ...S(BRASS, 1), w: 4, over: dab(rrect(-9.5, -13, 19, 26, 5), '#E59A22') + dab(rrect(-9.5, -13, 19, 22, 5), '#FFD766') });
  const bolt = (y, a) => cel(ellipse(0, y, 6), { fill: '#FFE08A', shade: '#C97A17', sx: 2, sy: 2.4, blur: 0, w: 2.8 }) + at(0, y, a, 1, `<path d="M-3.4 0H3.4" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
  return F + bolt(-26, 35) + bolt(26, -25);
}
// one stroke of a brush that runs dry: bristles side by side, each with its own beginning and end
const dry = (x0, x1, y, w, seed, holes = []) => { const r = K.rng(seed), n = 5; let o = ''; for (let i = 0; i < n; i++) { const v = (i / (n - 1) - .5) * (w - 2), k = 1 - Math.abs(i - 2) * .13; let a = x0 + (x1 - x0) * r() * .05; const end = x1 - (x1 - x0) * (.02 + r() * .2); for (const [p, q] of [...holes, [2, 2]]) { const b = Math.min(end, x0 + (x1 - x0) * (p + (r() - .5) * .05)); if (b - a > 5) o += line([[a, y + v], [(a + b) / 2, y + v - .5], [b, y + v + (r() - .5)]], (w / n) * 2.1 * k, { color: '#F6FFFD', taper: [.5, .12], peak: .3 }); a = x0 + (x1 - x0) * (q + (r() - .5) * .06); } } return o; };
/** Rims and the one highlight of the glass. It is stretched between x -62 and 167 only, there is nothing but the two rims. The clamps lie on top of it, see clamp(). */
export function glass() {
  const X = 312.5; return `<path d="M${-X} ${-R}H${X}M${-X} ${R}H${X}" stroke="${INK}" stroke-width="4.8"/><path d="M${-X} ${-R - 2.7}H${X}" stroke="${INK}" stroke-width="3"/><path d="M${-X} ${R + 4}H${X}" stroke="${INK}" stroke-width="7"/>` + dry(-250, -76, -23.5, 7, 5, [[.66, .72], [.86, .91]]) + dry(190, 244, -23.5, 5, 9, [[.5, .62]]);
}
/** Two pointers of brass, above and below, exactly in the middle of the tube: here the battle stands even. The lower one lies on the ring of the clock. */
export function notch() {
  const F = new Fig({ contour: 2.8, dx: 1.2, dy: 2 }), o = { fill: '#FFC93C', shade: '#D98A1B', shadeOp: .9, glow: '#FFF0A6', glowOp: .9, sx: 3.4, sy: 3.4, lx: 2.6, ly: 2.6, blur: 1.4, w: 3.6 };
  F.part(rpoly([[-13, -51], [13, -51], [0, -28]], 3), o).part(rpoly([[-11, 50], [0, 31], [11, 50]], 3), o); return F.toString();
}

// ---------- how the game puts it together (units of the tube, y up; half = half the length of the tube, b = place of the border) ----------
// z 0 bar_left, bar_right as before | z 0.1 0.2 0.3 the rows 0 1 2 | z 1 fish, flecks | z 2 bar_glass | z 3 bar_bulge | z 4 bar_wave | z 5 bar_collar at +-(half - 32) | bar_notch above the clock
// Row i, l = 48, 44, 40, shift = (walk * [1, .55, 1.35][i]) mod l, walk grows by 14 a second and much faster while the border moves:
//   mine: tile k at x = -half - l + shift + k l, shown while x + l <= b + (isMine ? 6 : 46)
//   his:  tile k at x =  half - shift - k l,     shown while x >= b - (isMine ? 46 : 6) and x < half
// So a row always ends where the crest is opaque from rim to rim, and nothing has to be cut. isMine = the crest leans to the right.
