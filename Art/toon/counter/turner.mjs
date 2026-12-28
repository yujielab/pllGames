// turner.mjs: the classic slotted turner with a red handle in a white kitchen glove that comes from the lower left. Origin = middle of the patty.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, sample, rng, scatter, poly } from '../../lib/toon.mjs';
import { rim, mince, fleck, meatBall, TAU } from './meat.mjs';
import { bubble } from './hot.mjs';
import { PINK, drop } from '../food/states.mjs';
const STEEL = { fill: '#DCE8F3', shade: '#6F87AC', glow: '#FFFFFF', shadeOp: .8, glowOp: .95 }, GLV = { fill: '#FFFDF6', shade: '#8FA4CB', shadeOp: .85 }, RED = { fill: '#FF5A48', shade: '#A8243F', glow: '#FFC0AC' };
// blade outline in its own plane: u from the neck (-50) to the front edge (50), v across
const OUT = [[-52, -15, 's'], [-52, 15, 's'], [-24, 38], [30, 52], [48, 52, 's'], [54, 0], [48, -52, 's'], [30, -52], [-24, -38]];
// o: c = middle of the blade; f, s = where one unit of u / v goes on screen; flex = how far the front edge bends up; slot = what you see through the slots
function blade({ c, f, s, flex = 0, k = 1, slot = '#3A3148', under = false, thick = 5, slots = true }) {
  const M = (u, v) => { const b = flex * ((u + 50) / 100) ** 2; return [c[0] + (f[0] * u + s[0] * v) * k, c[1] + (f[1] * u + s[1] * v) * k - b]; }, map = p => p.map(([u, v, t]) => t ? [...M(u, v), t] : M(u, v)), F = new Fig({ contour: 3.6, dx: 1.6, dy: 2.4 });
  const d = C(map(OUT)), low = C(map(OUT).map(([x, y, t]) => t ? [x, y + thick, t] : [x, y + thick]));
  F.part(low, { ...STEEL, fill: '#8CA0BE', w: 4.6 });
  const strip = (a, b, op) => `<path d="${poly([M(-60, a), M(-60, b), M(60, b * 1.2), M(60, a * 1.2)])}" fill="#fff" opacity="${op}"/>`;
  F.raw(cel(d, { ...STEEL, ...(under ? { fill: '#B9C8DA', glowOp: .6 } : {}), sx: 8, sy: 8, lx: 6, ly: 5, blur: 5, w: 4.8, detail: strip(-44, -30, under ? .35 : .85) + strip(12, 17, under ? .3 : .7),
    over: (slots ? [-24, 0, 24].map(v => { const sl = map([[-20, v * .8 - 3.8], [-16, v * .82 - 4.6], [28, v * 1.1 - 5.6], [34, v * 1.12 - 4.4], [36, v * 1.12], [34, v * 1.12 + 4.4], [28, v * 1.1 + 5.6], [-16, v * .82 + 4.6], [-20, v * .8 + 3.8], [-23, v * .8]]); return `<path d="${C(sl)}" fill="${slot}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>` + line([M(-14, v * .82 + 7.6), M(8, v * .95 + 8.400), M(28, v * 1.1 + 9)], 2.2, { color: '#fff', taper: [.4, .4] }); }).join('') : '') }));
  return { F, M };
}
// one gloved fist on the handle; handle runs along +x to the blade, wrist at the left. about 92 x 74
function fist(sq = 1) {
  const g = { ...GLV, sx: 5, sy: 6, blur: 4, w: 4.6 }, P = new Fig({ contour: 3.8, dx: 0, dy: 0 }), Q = new Fig({ contour: 2.4, dx: 0, dy: 0 }), th = tube([[-24, 21, 12], [-6, 28, 12.5], [14, 25, 11.500], [33, 13, 9.5]]);
  P.edge(th.d, 4.4);
  P.part(C([[24, -20], [4, -33], [-20, -34], [-43, -25], [-52, 0], [-44, 24], [-20, 33], [6, 29], [22, 18], [28, 0]]), { ...g, sx: 6, sy: 9, blur: 5 });
  P.part(tube([[-52, -26, 9], [-58, -1, 11], [-53, 25, 9]]).d, { ...g, sx: 4, sy: 5 });
  for (const [x, y0, y1, k] of [[-18, -27, 17, 10.500], [2, -31, 15, 11], [21, -28, 13, 10.500]]) Q.part(tube([[x - 5, y0, k], [x + 4, y0 + 14, k + 1], [x + 4, y1 - 8, k], [x - 1, y1, k - 1.500]]).d, { ...g, sx: 4, sy: 4, blur: 3 });
  Q.part(th.d, { ...g, contour: 0, sx: 3, sy: 6, blur: 3, ink: C([[-17, 14], [-3, 15.500], [10, 12.500], [25, 4], [36, 3], [43, 11], [38, 21], [20, 34], [0, 41], [-16, 40], [-30, 34]], false) });
  for (const a of [[[-34, -14], [-45, -13]], [[-34, -3], [-47, -2]], [[-34, 8], [-45, 9]]]) Q.raw(line(a, 4.4, { taper: [.2, .8], peak: .7 }));
  return [P, Q].map(z => `<g transform="scale(${sq} ${2 - sq})">${z}</g>`);
}
// the whole tool: neck from the blade, red handle from h0 to the hand at h, angle a (degrees, direction from the hand to the blade)
export function turner({ h, a, sq = 1, neck = 14, hs = 1, ...b }) {
  const { F, M } = blade(b), r = a * Math.PI / 180, H = (x, y) => [h[0] + (x * Math.cos(r) - y * Math.sin(r)) * hs, h[1] + (x * Math.sin(r) + y * Math.cos(r)) * hs], n0 = M(-34, 0), n1 = M(-54, 0), N = new Fig({ contour: 3.4 });
  N.part(tube([[...n0, 9], [...n1, 6.500], [(n1[0] + H(74, 0)[0]) / 2, (n1[1] + H(74, 0)[1]) / 2 - neck, 5.4], [...H(72, 0), 6], [...H(58, 0), 6]]).d, { ...STEEL, fill: '#C3D1DF', sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w: 4.6 });
  N.raw(dab(ellipse(...M(-36, 0), 2.6), INK));
  const E = new Fig({ contour: 3.8 }); E.part(tube([[64, 0, 8.500], [48, 0, 10.500], [16, 0, 11], [2, 0, 9]]).d, { ...RED, shadeOp: .75, glowOp: .85, sx: 0, sy: 6, lx: 2, ly: 4, blur: 3, w: 4.8, over: line([[60, -3.500], [46, -5], [30, -5]], 4, { color: '#fff' }) });
  E.part(tube([[68, 0, 8], [60, 0, 9]], { cap0: .3, cap1: .3 }).d, { fill: '#FFC43A', shade: '#B8620E', glow: '#FFF3B0', sx: 2, sy: 4, blur: 2, w: 4.2 });
  const [p, q] = fist(sq);
  return { tool: String(F), hand: String(N) + `<g transform="translate(${h[0]} ${h[1]}) rotate(${a}) scale(${hs})">${p}${E}${q}</g>` };
}
// ---------- pressing: 0 touch the ball, 1 it gives, 2 smash, 3 let go. The meat is part of the picture. ----------
const strands = (rx, ry, cy, n, seed) => mince(scatter({ x: -rx, y: cy - ry, w: rx * 2, h: ry * 2, count: n, min: 18, seed }).map(([x, y, k]) => [x, y, Math.atan2((y - cy) * 2, x) + Math.PI / 2 + (k - .5), .75 + k * .5]), { dark: '#D24A60', light: '#FFABA3', w: 8 });
function slab({ rx, ry, cy, th, n, amp, seed, count = 40 }) { // thick raw disc
  let t = rim({ cy, rx, ry, n, amp, seed, irr: .8 }); const ix = t.reduce((m, p, i) => p[0] > t[m][0] ? i : m, 0); t = [...t.slice(ix), ...t.slice(0, ix)]; const lx = t.reduce((m, p, i) => p[0] < t[m][0] ? i : m, 0);
  const all = [t[0], ...t.slice(0, lx + 1).map((p, i) => [p[0] * 1.01, p[1] + th * (i && i < lx ? 1 : .75)]), ...t.slice(lx)], F = new Fig({ contour: 3.6 });
  F.part(C(all), { fill: PINK.side, shade: PINK.sideShade, shadeOp: .75, sx: 6, sy: 6, blur: 4, w: 5, detail: strands(rx + 10, ry + th, cy + th * .6, 22, seed + 5) });
  return F.raw(cel(C(t), { fill: PINK.top, shade: PINK.topShade, shadeOp: .65, glow: PINK.topGlow, glowOp: .8, sx: 11, sy: 9, lx: 8, ly: 6, blur: 7, w: 3.4, detail: strands(rx, ry, cy, count, seed + 9) + fleck([[-rx * .7, cy + 8, 6, 3.4, 20], [rx * .7, cy - 6, 6, 3.4, -20], [-rx * .3, cy + ry * .75, 6, 3.4, 5], [rx * .45, cy + ry * .6, 5.6, 3.2, -12]]), over: line([[-rx * .84, cy], [-rx * .74, cy - ry * .45], [-rx * .5, cy - ry * .75]], 6.5, { color: '#fff', taper: [.3, .3], opacity: .95 }) }));
}
const under = (rx, ry, op = .6) => soft(dab(ellipse(5, 14, rx, ry), '#0E0A18', op), 7);
const F0 = [.62, -.40], S0 = [.80, .30];
export const PRESS = [
  { c: [10, -84], f: [.62, -.46], s: [.78, .22], h: [-112, 24], a: -38, slot: '#C73A50', neck: 8 },
  { c: [6, -44], f: F0, s: S0, flex: 6, h: [-112, 56], a: -34, slot: '#E8606C', neck: 12 },
  { c: [4, -14], f: [.64, -.36], s: [.84, .32], flex: 12, k: 1.16, h: [-122, 78], a: -26, sq: 1.08, slot: '#FF8E90', neck: 16 },
  { c: [22, -70], f: [.60, -.50], s: [.80, .16], h: [-106, 34], a: -42, slot: '#3A3148', neck: 8 },
];
export function spatulaPress(i) {
  const { tool, hand } = turner(PRESS[i]);
  if (i === 0) return under(84, 34) + `<g transform="translate(0 25) scale(.93 .7)">${meatBall(6)}</g>` + tool + hand + [[-78, -96, -92, -108], [96, -84, 110, -94], [102, -60, 118, -62]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, { color: '#FFF3C4', taper: [.9, .4] })).join('');
  if (i === 1) return under(96, 44) + slab({ rx: 86, ry: 40, cy: -22, th: 30, n: 11, amp: 8, seed: 23 }) + soft(dab(ellipse(10, -26, 62, 26), '#7A1638', .5), 5) + tool + hand + drop(-104, -40, 118, .56) + drop(104, -44, -118, .6) + drop(112, 14, -74, .5, '#FFC04D');
  if (i === 3) { // the sheet of meat keeps three long dents from the slots, one shred still sticks to the blade
    const m = (u, v) => [2 + .68 * u + .84 * v, -10 - .38 * u + .32 * v];
    return under(100, 48) + slab({ rx: 93, ry: 43, cy: -9, th: 14, n: 13, amp: 8, seed: 12, count: 34 }) + [-26, 0, 26].map(v => line([m(-30, v), m(0, v), m(34, v)], 11, { color: '#FFD9D2', taper: [.6, .6] }) + line([m(-30, v + 7), m(0, v + 7), m(34, v + 7)], 5, { color: '#B92A48', taper: [.4, .4], opacity: .9 })).join('') +
      line([[18, -22], [15, -38], [20, -58]], 12, { taper: [1, .8] }) + line([[18, -20], [15, -38], [20, -58]], 6.500, { color: '#FB878C', taper: [1, .8] }) + line([[52, -20], [51, -34], [54, -50]], 9, { taper: [1, .7] }) + line([[52, -18], [51, -34], [54, -50]], 4, { color: '#FB878C', taper: [1, .7] }) + tool + hand + drop(-76, -74, 150, .42, '#FFC04D') + drop(112, -40, -130, .46); }
  // smash
  const burst = (k, inner, sd) => { const q = rng(sd), p = []; for (let j = 0; j < 36; j++) { const a = j / 36 * TAU + .05, m = j % 2 ? inner : k * (.86 + q() * .26); p.push([Math.cos(a) * 112 * m, 4 + Math.sin(a) * 57 * m, j % 2 ? 's' : 'c']); } return C(p); };
  let o = soft(dab(ellipse(4, 12, 126, 64), '#0E0A18', .55), 8) + `<path d="${burst(1.3, .98, 5)}" fill="#FFB238" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${burst(1.14, .93, 5)}" fill="#FFF3C4"/>`;
  o += slab({ rx: 104, ry: 52, cy: -6, th: 11, n: 11, amp: 13, seed: 23, count: 46 }) + soft(dab(ellipse(9, -4, 76, 38), '#7A1638', .55), 5);
  o += tool;
  // meat squeezed up through the three slots, standing over the steel
  const P2 = PRESS[2], at2 = (u, v) => { const b = P2.flex * ((u + 50) / 100) ** 2; return [P2.c[0] + (P2.f[0] * u + P2.s[0] * v) * P2.k, P2.c[1] + (P2.f[1] * u + P2.s[1] * v) * P2.k - b - 2]; };
  for (const v of [-25, 0, 25]) { const d = tube([[...at2(-19, v * .82), 5.4], [...at2(2, v * .94), 7.6], [...at2(20, v * 1.04), 7], [...at2(35, v * 1.13), 6.4]]).d, a = at2(-10, v * .84 - 2), b = at2(14, v - 2); o += cel(d, { fill: '#FB878C', shade: '#A32450', shadeOp: .7, glow: '#FFDAD2', sx: 3, sy: 4, lx: 2, ly: 2, blur: 2, w: 4, over: line([a, b], 3.4, { color: '#fff', taper: [.4, .4], opacity: .95 }) }); }
  o += hand + drop(-132, -46, 116, .9) + drop(-98, -82, 138, .66, '#FFC04D') + drop(122, -72, -126, .95) + drop(146, -26, -104, .7, '#FFC04D') + drop(120, 62, -58, .8) + drop(66, 82, -24, .6, '#FFC04D') + drop(70, -98, -152, .6, '#FFC04D');
  return o + [[-74, -104, 4.500], [142, 12, 5], [94, 86, 4.500], [140, -58, 4]].map(b => bubble(...b)).join('');
}
// ---------- flipping: 0 aims at the edge, 1 slides under, 2 flicks up, 3 follows through, 4 settles. Goes BEHIND meat_flip. ----------
const swoosh = (p, w) => soft(line(p, w * 1.9, { color: '#FFFFFF', taper: [.05, .5], peak: .75, opacity: .35 }), 2) + line(p, w, { color: '#fff', taper: [.02, .6], peak: .8, opacity: .92 });
export const FLIP = [
  { c: [-72, 30], f: [.72, -.34], s: [.70, .36], h: [-188, 118], a: -34, neck: 12 },
  { c: [-6, 14], f: [.74, -.30], s: [.74, .34], flex: -5, h: [-140, 94], a: -26, neck: 16 },
  { c: [-6, -36], f: [.40, -.84], s: [.84, .12], flex: 6, h: [-98, 88], a: -56, neck: 4 },
  { c: [-26, -92], f: [-.22, -.92], s: [.86, -.24], h: [-52, 62], a: -82, neck: 0, under: true, sq: .96 },
  { c: [-70, -8], f: [.66, -.52], s: [.76, .30], h: [-170, 104], a: -44, neck: 8 },
];
export function spatulaFlip(i) {
  const { tool, hand } = turner(FLIP[i]);
  const fx = [line([[-150, 12], [-128, 2]], 6, { color: '#fff', taper: [.1, .8] }) + line([[-146, 34], [-130, 26]], 5, { color: '#fff', taper: [.1, .8] }), '', swoosh([[74, 30], [82, -20], [60, -74]], 9) + swoosh([[50, 34], [58, 6], [54, -22]], 6), swoosh([[92, 10], [84, -76], [26, -146]], 12) + swoosh([[66, 18], [62, -40], [36, -92]], 7) + line([[-88, -128], [-100, -144]], 6, { color: '#fff', taper: [.9, .3] }) + line([[-52, -152], [-55, -170]], 6, { color: '#fff', taper: [.9, .3] }) + line([[-104, -96], [-122, -102]], 6, { color: '#fff', taper: [.9, .3] }), ''][i];
  return (i < 2 || i === 4 ? soft(dab(ellipse(FLIP[i].c[0] + 6, FLIP[i].c[1] + 14, 56, 26), '#0E0A18', .4), 6) : '') + fx + tool + hand;
}
