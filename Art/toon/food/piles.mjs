// piles.mjs: burger toppings worn on the head by whoever lost the last match. Every piece is a cap for a skull 185 wide; origin = the mark "crown" (middle of the line above the eyebrows), up is negative y.
// They nest: whatever tells a piece apart hangs in its lowest 30 units, the rest is covered by the next piece.
import { C, dab, Fig, line, poly, sample, shine, soft } from '../../lib/toon.mjs';
import { CHZ, LEAF, TAU, TINT, TOM } from '../counter/foodparts.mjs';
import { bunTop } from '../counter/buns.mjs';

/// The front edge of every cap, seen a touch from above.
const rim = x => 13 - 15 * (x / 105) ** 2, cap = () => new Fig({ contour: 7.2, dx: 1.2, dy: 1.8 });
const white = (pts, w, taper = [.4, .3], opacity = .95) => line(pts, w, { color: '#fff', taper, opacity });
/// With the soft shadow that it throws on the forehead or on the piece below.
const worn = F => `<g opacity=".4">${soft(`<g fill="#4A1420" stroke="#4A1420" stroke-linejoin="round" transform="translate(1 7) scale(.93 1)">${F.under.join('')}</g>`, 3.5)}</g>${F}`;

/// Frills round a smooth outline: big waves, each broken into three crinkles; `deep` says how far they stick out at a place. The ends of the waves come back as `tucks`.
function frills(pts, waves, deep) {
  const s = sample(pts, true, 1.5), m = s.length, len = [0], tucks = []; for (let i = 1; i < m; i++) len.push(len[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const hump = p => Math.abs(Math.sin(Math.PI * p)) ** .55, out = s.map(([x, y], i) => {
    const a = s[(i + m - 3) % m], b = s[(i + 3) % m], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = len[i] / len[m - 1] * waves, k = deep(x, y) * (.68 * hump(u) + .32 * hump(u * 3)), n = [(b[1] - a[1]) / l, (a[0] - b[0]) / l];
    if (i && Math.floor(u) !== Math.floor(len[i - 1] / len[m - 1] * waves)) tucks.push([[x, y], [x - n[0] * 11, y - n[1] * 11], [x - n[0] * 25, y - n[1] * 25]]);
    return [x + n[0] * k, y + n[1] * k];
  });
  return { d: poly(out), tucks };
}
/// Two leaves like a wig with a parting: the frilled edges hang over the temples, the right one lies on top.
function lettuce() {
  const F = cap(), pale = '#EAFBB0', leaf = (s, o) => {
    const at = ([x, y]) => [x * s, y], { d, tucks } = frills([[-16, -93], [12, -103], [48, -97], [82, -76], [103, -42], [110, -8], [108, 16], [88, 17], [58, 9], [30, 8], [6, 9], [-8, -10], [-15, -40], [-19, -70]].map(at)[s < 0 ? 'reverse' : 'slice'](), 13, (x, y) => y > -20 ? 12 + 7 * Math.min(1, Math.abs(x) / 100) : x * s < 0 ? 8 : 5);
    const mid = [[-2, -88], [34, -66], [68, -32], [94, 14]].map(at), ribs = [[[20, -76], [42, -84], [62, -80]], [[43, -58], [68, -60], [88, -50]], [[66, -34], [86, -30], [104, -20]], [[22, -74], [18, -48], [22, -20], [28, 4]], [[46, -55], [44, -32], [52, -6], [60, 8]]].map(r => r.map(at));
    F.part(d, { line: TINT.leaf, w: 3, shadeOp: .75, glowOp: .75, sx: 9, sy: 11, lx: 8, ly: 8, blur: 7, ...o, over: soft(tucks.map(t => line(t, 13, { color: LEAF.s, taper: [1, .1], peak: .1, opacity: .7 })).join('') + line(mid.map(p => [p[0] + 2, p[1] + 6]), 11, { color: '#4FA63C', taper: [.5, .2], opacity: .6 }), 2.5) +
      line(mid, 8.5, { color: pale, taper: [.7, .15], peak: .15 }) + ribs.map(r => line(r, 5, { color: pale, taper: [.7, .1], peak: .1 })).join('') + tucks.map(t => line(t.slice(0, 2), 3.4, { color: TINT.leaf, taper: [1, .05], peak: .02 })).join('') });
  };
  leaf(-1, { fill: '#6BBB3A', shade: '#24783A', glow: '#B9E860' }); F.raw(soft(line([[-10, -88], [-22, -40], [-10, 4]], 20, { color: '#1F6B36', taper: [.3, .3], opacity: .55 }), 5)); leaf(1, { fill: LEAF.f, shade: LEAF.s, glow: LEAF.g }); return F;
}

/// A round slice hanging on the skull: rx, ry its cut face, turned by rot degrees; its thickness shows below. `inside` paints the face around 0, 0.
const slice = (F, [cx, cy, rx, ry, rot = 0], o, inside) => {
  const a = rot * Math.PI / 180, at = (x, y) => [cx + x * Math.cos(a) - y * Math.sin(a), cy + x * Math.sin(a) + y * Math.cos(a)], edge = (k, dy = 0, n = 16) => Array.from({ length: n }, (_, i) => { const q = i / n * TAU, [x, y] = at(Math.cos(q) * rx * k, Math.sin(q) * ry * k); return [x, y + dy]; });
  const face = o.rough ? edge(1).map((p, i, l) => i % 2 ? p : [p[0] + (cx - p[0]) * .09, p[1] + (cy - p[1]) * .09]) : edge(1);
  F.part(C(face.map(p => [p[0], p[1] + (p[1] > cy ? 7 : 0)])), { shadeOp: .7, sx: 6, sy: 7, lx: 5, ly: 5, blur: 3.5, w: 3.4, ...o, over: `<g transform="translate(${cx} ${cy}) rotate(${rot})">${inside(rx, ry)}</g>` + white([at(-rx * .84, ry * .2), at(-rx * .74, -ry * .5), at(-rx * .3, -ry * .84)], 5) });
};
const oval = (rx, ry, k, x = 0, y = 0) => `<ellipse cx="${x}" cy="${y}" rx="${rx * k}" ry="${ry * k}"/>`, tint = (color, body) => `<g fill="${color}">${body}</g>`;

function tomato() {
  const F = cap(), one = (box, turn) => slice(F, box, { fill: TOM.f, shade: TOM.s, glow: TOM.g, line: TINT.tomato }, (rx, ry) => {
    const p = (q, k) => [Math.cos(q) * rx * k, Math.sin(q) * ry * k];
    return tint('#FF9678', oval(rx, ry, .87)) + [0, 1, 2, 3, 4].map(i => { const a = turn + i * TAU / 5; return dab(C([p(a - .42, .68), p(a, .78), p(a + .42, .68), p(a + .22, .3), p(a - .22, .3)]), '#DE2F33') + [-.2, .2].map(o => `<ellipse cx="${p(a + o, .56)[0]}" cy="${p(a + o, .56)[1]}" rx="3.6" ry="2.6" fill="#FFE59A"/>`).join(''); }).join('');
  });
  one([0, -62, 74, 44], .4); one([-68, -26, 47, 41, -26], .9); one([69, -27, 46, 41, 24], .2); one([1, -17, 52, 40], 1.26); return F;
}

/// Slices with all their rings, like rollers in the hair.
function onion() {
  const F = cap(), one = box => slice(F, box, { fill: '#C55CA8', shade: '#6A1C66', shadeOp: .55, glow: '#FFC4EC', line: TINT.onion }, (rx, ry) =>
    tint('#FFF7FC', oval(rx, ry, .87)) + [[.7, 4, '#C57CB8'], [.47, 3.4, '#D08FC4'], [.24, 3, '#DDA8D3']].map(([k, w, color], i) => `<ellipse cx="${i * 1.2}" cy="${i}" rx="${rx * k}" ry="${ry * k}" fill="none" stroke="${color}" stroke-width="${w}"/>`).join(''));
  one([-50, -62, 41, 37, -20]); one([51, -62, 41, 37, 20]); one([0, -70, 41, 36]); one([-83, -19, 33, 36, -18]); one([84, -20, 32, 36, 18]); one([-29, -10, 34, 34]); one([30, -10, 34, 34]); return F;
}

function pickles() {
  const F = cap(), one = (box, turn) => slice(F, box, { fill: '#5BA935', shade: '#1D4F24', shadeOp: .6, glow: '#C6EC6C', line: TINT.pickles, rough: true }, (rx, ry) =>
    tint('#C4DB5E', oval(rx, ry, .82)) + tint('#DDEB8C', oval(rx, ry, .58)) + Array.from({ length: 6 }, (_, i) => { const a = turn + i * TAU / 6; return `<ellipse cx="${Math.cos(a) * rx * .4}" cy="${Math.sin(a) * ry * .4}" rx="4.4" ry="2.4" transform="rotate(${a * 57} ${Math.cos(a) * rx * .4} ${Math.sin(a) * ry * .4})" fill="#FBF7C4" stroke="#8FB03A" stroke-width="1.6"/>`; }).join(''));
  one([-48, -63, 42, 37, -20], .2); one([50, -63, 42, 37, 20], .6); one([0, -71, 42, 36], .1); one([-83, -20, 33, 36, -18], .5); one([84, -21, 32, 36, 18], .3); one([-28, -11, 35, 34], .1); one([31, -11, 35, 34], .7); return F;
}

/// A square slice like a headscarf: soft corners hang over both temples and one over the forehead.
function cheddar() {
  const d = C([[-104, -34], [-116, -2], [-120, 22], [-113, 37], [-99, 38], [-84, 26], [-66, 13], [-50, 14], [-38, 24], [-26, 36], [-12, 39], [0, 32], [12, 20], [30, 13], [52, 10], [70, 12], [86, 22], [99, 33], [112, 34], [119, 21], [116, -4], [104, -36], [84, -72], [50, -96], [0, -105], [-50, -96], [-84, -70]]);
  return cap().part(d, { fill: CHZ.f, shade: CHZ.s, shadeOp: .75, glow: CHZ.g, glowOp: .9, sx: 9, sy: 11, lx: 8, ly: 8, blur: 7, line: TINT.cheese, w: 3.4,
    over: soft(dab(C([[-74, -40], [-50, -74], [0, -86], [50, -74], [70, -40], [40, -14], [0, -6], [-44, -14]]), '#FFE273', .9), 9) + soft(line([[-62, 2], [-74, -26], [-66, -50]], 9, { color: CHZ.s, taper: [1, .1], peak: .1, opacity: .5 }) + line([[52, 0], [66, -26], [62, -50]], 9, { color: CHZ.s, taper: [1, .1], peak: .1, opacity: .5 }), 3) +
      white([[-88, -44], [-74, -68], [-48, -84]], 10) + shine(-30, -90, 7, 4, -14) + white([[-108, 6], [-109, 20], [-103, 28]], 6) + white([[-30, 19], [-22, 28], [-14, 31]], 6) });
}

/// Fried egg like a beret: the yolk has burst a little and runs over the white down to the forehead.
function egg() {
  const F = cap().part(C([[-104, -34], [-118, -8], [-122, 16], [-112, 33], [-95, 35], [-80, 24], [-66, 11], [-50, 14], [-38, 27], [-22, 29], [-8, 18], [14, 13], [32, 18], [44, 32], [60, 36], [73, 26], [80, 11], [92, 12], [104, 22], [118, 14], [118, -10], [106, -36], [86, -68], [50, -90], [0, -96], [-50, -89], [-84, -68]]), { fill: '#FFFDF4', shade: '#B9A3C4', shadeOp: .7, glow: '#FFFFFF', sx: 9, sy: 11, lx: 6, ly: 6, blur: 7, line: TINT.egg, w: 3.4,
    over: soft(line([[-116, 14], [-96, 31], [-66, 8], [-34, 25], [-6, 15], [32, 15], [56, 32], [80, 8], [104, 18], [116, 8]], 7, { color: '#F0B45A', taper: [.6, .6], opacity: .8 }), 2) + soft(dab(C([[-46, -50], [0, -34], [50, -52], [58, -36], [30, -4], [-14, -8], [-46, -28]]), '#E8A23C', .4), 6) + shine(-80, -46, 13, 7, -46) });
  const d = C([[-54, -56], [-50, -80], [-30, -101], [2, -109], [34, -101], [54, -80], [58, -58], [55, -44], [49, -36], [43, -26], [41, -12], [44, -2], [45, 8], [39, 17], [29, 18], [22, 10], [22, -2], [25, -14], [20, -26], [4, -31], [-10, -30], [-17, -22], [-21, -15], [-28, -15], [-32, -23], [-36, -33], [-47, -42]]);
  return F.part(d, { fill: '#FFAE1F', shade: '#E0620E', shadeOp: .8, glow: '#FFE873', glowOp: .95, sx: 9, sy: 10, lx: 8, ly: 8, blur: 6, line: TINT.yolk, w: 3.4, over: dab(C([[-34, -62], [-30, -80], [-14, -94], [4, -98], [-6, -86], [-20, -74], [-26, -58]]), '#fff', .95) + shine(20, -96, 6, 3.6, 14) + white([[29, -2], [28, 6], [32, 12]], 5) });
}

export const PILE = { lettuce, tomato, onion, pickles, cheddar, egg, lid: () => cap().sub(bunTop(), { s: .95, y: 3 }) };
export const pile = k => worn(PILE[k]());
