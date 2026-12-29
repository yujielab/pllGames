// greens.mjs: lettuce, tomato, onion, pickles. Origin = centre of the base plane, up is negative y.
import { C, cel, dab, ellipse, line, rng, soft } from '../../lib/toon.mjs';
import { Layer, LEAF, TOM, TINT, TAU } from './foodparts.mjs';

// closed leaf with a frilled edge; the front half hangs down in plump waves
function leaf({ seed = 1, rx = 124, ry = 20, n = 15, amp = 8, drop = 22, fill, shade, glow, veins = true }) {
  const r = rng(seed), wd = Array.from({ length: n }, (_, i) => (i % 2 ? .75 : 1.25) * (.85 + r() * .3)), tot = wd.reduce((a, b) => a + b), P = [], V = [], M = []; let a = r() * .3;
  const at = (q, k) => { const s = Math.sin(q), c = Math.cos(q), hang = s > 0 ? Math.pow(s, .5) : 0; return [c * (rx + (k > 0 ? k : 0) * .32 * c * c), s * ry + k * hang * .9 + (s < 0 ? s * k * .75 : 0)]; };
  for (const wi of wd) {
    const da = wi / tot * TAU, m = Math.sin(a + da / 2), back = m < -.05, D = back ? amp * 1.9 : drop * (wi > .9 ? 1 : .72) * (.85 + r() * .3), v = at(a, back ? 0 : D * .12);
    P.push([...v, 's'], at(a + da * .16, D * .74), at(a + da * .3, D * .98), [...at(a + da * .38, D * .82), 's'], at(a + da * .47, D * 1.1), at(a + da * .58, D * 1.1), [...at(a + da * .65, D * .84), 's'], at(a + da * .75, D * .98), at(a + da * .88, D * .7));
    if (Math.sin(a) > .12) V.push([v, at(a + .02, -7)]);
    if (m > .2) M.push([at(a + da * .4, 2), at(a + da * .36, D * .66)]);
    a += da;
  }
  const d = C(P), pale = '#EAFBB0', mid = ([p, q], k = 0) => [(p[0] + q[0]) / 2 + k, (p[1] + q[1]) / 2];
  const ribs = [[[-100, 2], [-84, -6], [-72, 0], [-58, -8], [-44, 0]], [[84, 4], [72, -5], [60, 2], [46, -8], [32, -3]], [[-30, -12], [-14, -17], [4, -12], [20, -17], [38, -12]]];
  return { d, art: cel(d, { fill, shade, shadeOp: .75, glow, glowOp: .7, sx: 4, sy: 8, lx: 4, ly: 4, blur: 4, line: TINT.leaf, w: 2.8, over: !veins ? '' : soft(dab(ellipse(0, -2, 108, 13), '#A9E05A'), 5) +
    ribs.map(q => line(q.map(p => [p[0] + 1, p[1] + 4]), 6, { color: '#4FA63C', taper: [.2, .2], opacity: .55 }) + line(q, 3.6, { color: pale, taper: [.2, .2] })).join('') + line([[-88, -5], [-30, -1], [40, -5], [90, -3]], 4.6, { color: pale, taper: [.2, .2] }) +
    M.map(([p, q]) => line([[p[0] * .62, -2], [p[0] * .86, p[1] * .45], [p[0], p[1] + 1], q], 4, { color: pale, taper: [.7, .12], peak: .3, opacity: .95 })).join('') +
    V.map(v => soft(line([v[0], mid(v), v[1]], 13, { color: LEAF.s, taper: [1, .2], peak: .1, opacity: .8 }), 2.5) + line([v[0], mid(v, 1.5), v[1]], 3, { color: TINT.leaf, taper: [1, .05], peak: .02 })).join('') }) };
}
export function lettuce() {
  const back = leaf({ seed: 12, rx: 121, ry: 18, n: 17, amp: 5, drop: 30, fill: '#4FA63C', shade: '#1F6B36', glow: '#8FD04A', veins: false }), front = leaf({ seed: 5, ry: 18, n: 15, amp: 5, drop: 27, fill: LEAF.f, shade: LEAF.s, glow: LEAF.g });
  return new Layer().edge(back.d).edge(front.d).raw(back.art, `<g transform="translate(0 -8)">${front.art}</g>`);
}

export function tomato() {
  const F = new Layer();
  const slice = (cx, cy, rx, ry, th, turn) => {
    const low = (k, m = 1) => [cx + rx * k, cy + th + ry * m], P = [[cx - rx, cy], [cx - rx - 1, cy + th * .6], low(-.8, .5), low(-.42, .92), low(0), low(.42, .92), low(.8, .5), [cx + rx + 1, cy + th * .6], [cx + rx, cy], [cx + rx * .7, cy - ry * .75], [cx, cy - ry], [cx - rx * .7, cy - ry * .75]];
    const chambers = [0, 1, 2, 3, 4].map(i => { const a = turn + i * TAU / 5, p = (q, k) => [cx + Math.cos(q) * rx * k, cy + Math.sin(q) * ry * k]; return dab(C([p(a - .42, .72), p(a, .84), p(a + .42, .72), p(a + .2, .36), p(a - .2, .36)]), '#DE2F33') + [-.2, .2].map(o => dab(ellipse(...p(a + o, .62), 3.4, 2), '#FFE59A')).join(''); }).join('');
    F.part(C(P), { fill: TOM.f, shade: TOM.s, shadeOp: .7, glow: TOM.g, sx: 6, sy: 6, lx: 4, ly: 4, blur: 3.5, line: TINT.tomato, w: 3,
      over: dab(ellipse(cx, cy, rx - 2, ry - 1), '#FF9678') + chambers + `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none" stroke="#FFD0B0" stroke-width="3"/>` + line([[cx - rx + 7, cy + th * .75], [cx - rx * .68, cy + th * .62 + ry * .66], [cx - rx * .3, cy + th * .62 + ry * .94]], 5, { color: '#fff', taper: [.3, .3] }) });
  };
  slice(-62, -14, 62, 15, 13, .3); slice(63, -13, 61, 15, 13, .9); slice(2, -7, 66, 16, 14, 1.3); return F;
}

// Thick rings that lie on each other: white with violet skin, one looks through the holes at what is below.
export function onion() {
  const F = new Layer();
  const ring = (cx, cy, rx, ry, th) => {
    const out = [[cx - rx, cy], [cx - rx, cy + th * .7], [cx - rx * .66, cy + th + ry * .72], [cx, cy + th + ry], [cx + rx * .66, cy + th + ry * .72], [cx + rx, cy + th * .7], [cx + rx, cy], [cx + rx * .7, cy - ry * .74], [cx, cy - ry], [cx - rx * .7, cy - ry * .74]];
    const hole = Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [cx + Math.cos(a) * rx * .56, cy + 1 + Math.sin(a) * ry * .46]; });
    F.part(C(out) + C(hole), { fill: '#C55CA8', shade: '#6A1C66', shadeOp: .55, glow: '#FFC4EC', glowOp: .85, sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, line: TINT.onion, w: 2.7,
      over: dab(ellipse(cx, cy - .5, rx - 2, ry - .5), '#FFF7FC') + `<path d="${ellipse(cx, cy, rx * .81, ry * .75)}" fill="none" stroke="#C979BC" stroke-width="2.6"/>` + line([[cx - rx + 5, cy + th * .8], [cx - rx * .6, cy + th * .6 + ry * .76], [cx - rx * .2, cy + th * .6 + ry * .98]], 3.6, { color: '#fff', taper: [.3, .3] }) });
  };
  ring(-84, -10, 48, 12, 13); ring(86, -10, 47, 12, 13); ring(6, -14, 48, 11, 12); ring(-36, 0, 50, 13, 14); ring(48, 1, 48, 13, 14); return F;
}

// Crinkle-cut coins with a dark skin and a light, wet cut.
export function pickles() {
  const F = new Layer(), n = 12;
  const coin = (cx, cy, rx, ry, th, turn) => {
    const round = (k, dy) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU + turn, m = (i % 2 ? 1 : .925) * k; return [cx + Math.cos(a) * rx * m, cy + dy + Math.sin(a) * ry * m]; });
    const body = round(1, 0).map(p => [p[0], p[1] + (p[1] > cy ? th : th * .55 * (Math.abs(p[0] - cx) > rx * .9 ? 1 : 0))]), seeds = Array.from({ length: 6 }, (_, i) => { const a = turn + i * TAU / 6; return `<ellipse cx="${cx + Math.cos(a) * rx * .42}" cy="${cy + Math.sin(a) * ry * .42}" rx="3.4" ry="1.7" fill="#FBF7C4" stroke="#8DA83A" stroke-width="1"/>`; }).join('');
    F.part(C(body), { fill: '#5BA935', shade: '#1D4F24', shadeOp: .55, glow: '#C6EC6C', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.6, line: TINT.pickles, w: 2.7,
      over: dab(C(round(.95, -.5)), '#C4DB5E') + dab(ellipse(cx, cy, rx * .62, ry * .6), '#DDEB8C') + seeds + line([[cx - rx * .86, cy + th * .8], [cx - rx * .5, cy + th * .7 + ry * .84], [cx - rx * .1, cy + th * .7 + ry]], 3.4, { color: '#F4FFD0', taper: [.3, .3] }) });
  };
  coin(-90, -9, 41, 12, 12, .2); coin(92, -9, 41, 12, 12, .5); coin(-2, -14, 41, 11, 11, .1); coin(-46, 0, 44, 13, 13, .3); coin(48, 1, 44, 13, 13, .6); return F;
}
