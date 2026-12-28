// fx.mjs: steam, smoke, popping fat, the perfect landing, crumbs, stains. All loops close: phase = i / 4.
import { INK, C, cel, Fig, line, dab, shine, ellipse, soft, rng, tube, poly } from '../../lib/toon.mjs';
import { TAU, rim } from '../counter/meat.mjs';
import { bubble, twinkle } from '../counter/hot.mjs';
import { drop } from './states.mjs';
// origin = where the steam leaves the meat; about 110 high
export function steam(i) {
  const f = i / 4 * TAU; let o = '';
  const wisp = (x, H, dir, w, rad, al, k) => {
    const p = [], sway = 15; for (let j = 0; j <= 7; j++) { const u = j / 7; p.push([x + Math.sin(u * 5 - f * dir + k) * sway * (.25 + u * .8), -u * H]); }
    const [ex, ey] = p[7], a0 = Math.atan2(p[7][1] - p[6][1], p[7][0] - p[6][0]), q = rad * (1 + .18 * Math.sin(f + k)), cx = ex + Math.cos(a0 + dir * 1.57) * q, cy = ey + Math.sin(a0 + dir * 1.57) * q;
    for (let j = 1; j <= 8; j++) { const a = a0 - dir * 1.57 + dir * j / 8 * (4.6 + .8 * Math.sin(f + k)), r = q * (1 - j / 8 * .7); p.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
    const s = (c, m, dx, dy, a, sd) => soft(line(p.map(t => [t[0] + dx, t[1] + dy]), w * m, { color: c, taper: [.05, .25], peak: .5, opacity: a }), sd);
    return s('#5F74AC', 1.15, 3, 4, .4 * al, 2.6) + s('#F4FAFF', 1, 0, 0, .88 * al, 1.6) + s('#FFFFFF', .42, -w * .17, -1, .95 * al, 1);
  };
  return wisp(-30, 66, -1, 13, 11, .9, .4) + wisp(8, 92, 1, 17, 15, 1, 2.2) + wisp(44, 48, -1, 10, 8, .8, 4.1);
}
// origin = middle of the burnt patty; dark cartoon puffs climbing, about 150 high
export function smoke(i) { // one billowing column: puffs swell while they climb, thin out and vanish at the top; a single contour around all of them
  const n = 6, B = [], X = u => Math.sin(u * 5.4 - .6) * 22 * (.25 + u) + 8 * u, R = u => (u < .62 ? 12 + 20 * Math.sin(u / .62 * Math.PI / 2) : 32 * Math.sqrt(Math.max(0, 1 - ((u - .62) / .4) ** 2)));
  for (let j = 0; j < n; j++) { const u = (j + i / 4) / n, r = R(u), y = -6 - u * 142, x = X(u) + (j % 2 ? 7 : -7) * u; if (r > 3) B.push([x, y, r, j]); }
  const sub = (x, y, r, j) => Array.from({ length: 6 }, (_, k) => { const a = k / 6 * TAU + j * 1.1, m = .5 + .1 * ((k * 5 + j) % 3); return [x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .52, r * m]; });
  const all = (c, grow, dx, dy, k = 1) => B.map(([x, y, r, j]) => `<circle cx="${x + dx}" cy="${y + dy}" r="${r * .7 * k + grow}" fill="${c}"/>` + sub(x, y, r, j).map(([a, b, q]) => `<circle cx="${(a + dx).toFixed(1)}" cy="${(b + dy).toFixed(1)}" r="${(q * k + grow).toFixed(1)}" fill="${c}"/>`).join('')).join('');
  const curl = B.filter(b => b[2] > 14).map(([x, y, r, j]) => { const d = j % 2 ? 1 : -1, P = Array.from({ length: 8 }, (_, k) => { const a = -2.5 + k / 7 * 4.6, q = r * (.62 - k * .055); return [x + d * Math.cos(a) * q, y + Math.sin(a) * q * .9]; }); return line(P, r * .15, { color: '#453A54', taper: [.1, .3], opacity: .85 }) + soft(line(P.slice(0, 5).map(([a, b]) => [a - 2.5, b - 4.5]), r * .24, { color: '#D8D0E0', taper: [.2, .1], opacity: .9 }), 1.2); }).join('');
  return `<g opacity=".84">` + soft(all('#2E2638', 3.4, 1.4, 2.2), 1.1) + soft(all('#7A6F88', 0, 0, 0), .8) + soft(all('#A298AE', 0, -3.5, -4.5, .72), 3) + curl + '</g>';
}
// loop: every spot swells, pops, throws a drop, is quiet; origin = middle of the patty
export function sizzle(i) {
  let o = ''; const S = [[-172, 0], [-148, 2], [-118, 1], [-92, 3], [-64, 0], [-34, 2], [-8, 1], [22, 3], [48, 0], [78, 2], [106, 1], [134, 3], [160, 0], [-160, 3]];
  S.forEach(([g, k], j) => { const a = g * Math.PI / 180, big = j % 3 === 0 ? 1.35 : j % 3 === 1 ? 1 : .8, P = (q, up = 0) => [Math.cos(a) * 101 * q, 4 + Math.sin(a) * 53 * q - up], s = (k + i) % 4, [x, y] = P(1);
    if (s === 0) o += bubble(x, y, 3.8 * big); else if (s === 1) o += bubble(x, y - 1, 7 * big);
    else if (s === 2) { const n = 6; o += Array.from({ length: n }, (_, m) => { const b = -Math.PI + m / (n - 1) * Math.PI, c = Math.cos(b), d = Math.sin(b); return line([[x + c * 6 * big, y + d * 6 * big], [x + c * 14 * big, y + d * 14 * big]], 3.6, { color: '#FFF3C4', taper: [.9, .3] }); }).join(''); const [u, v] = P(1.12, 14 * big); o += drop(u, v, Math.cos(a) * 24, .42 * big, '#FFC04D'); }
    else { const [u, v] = P(1.24, 22 * big); o += drop(u, v, Math.cos(a) * 60, .34 * big, '#FFC04D') + dab(ellipse(x, y, 5 * big, 2.4 * big), '#FFE9B0', .5); } });
  return o;
}
const star = (x, y, r, rot, w = 3.4) => new Fig({ contour: 2, dx: 1, dy: 1.4 }).part(C(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5 + rot, q = i % 2 ? r * .52 : r; return [x + Math.cos(a) * q, y + Math.sin(a) * q, ...(i % 2 ? [] : ['s'])]; }), true, .2), { fill: '#FFC93C', shade: '#C8701A', shadeOp: .7, glow: '#FFF6B8', glowOp: .9, sx: r * .2, sy: r * .2, lx: r * .14, ly: r * .14, blur: r * .1, w }).toString();
// one action: a ring jumps open, rays, stars fly, last twinkles; drawn light only, no fog. Origin = middle of the thing that landed, about 300 wide
export function spark(i) {
  const A = Array.from({ length: 12 }, (_, k) => k / 12 * TAU + .13), ky = .62, P = (a, r) => [Math.cos(a) * r, Math.sin(a) * r * ky], ray = (r0, r1, w, c, m = 0) => A.filter((_, k) => !m || k % 2 === m - 1).map((a, k) => line([P(a, r0), P(a, r0 + (r1 - r0) * (k % 2 ? .78 : 1))], w, { color: c, taper: [.25, .95], peak: .8 })).join('');
  const arcs = (r, w, c) => [.12, 1.7, 3.25, 4.85].map(a => line(Array.from({ length: 9 }, (_, k) => P(a + k / 8 * 1.18, r)), w, { color: c, taper: [.4, .4] })).join('');
  if (i === 0) return arcs(66, 11, INK) + arcs(66, 5.500, '#FFF6D0') + ray(82, 116, 11, INK) + ray(84, 113, 6, '#FFE27A') + twinkle(-70, -46, 17) + twinkle(76, -40, 13);
  if (i === 1) return ray(98, 158, 13, INK) + ray(100, 154, 7.500, '#FFF3B0') + star(-104, -58, 21, -.2) + star(100, -64, 24, .2) + star(-128, 28, 15, .3) + star(130, 26, 17, -.1) + twinkle(4, -88, 20);
  if (i === 2) return ray(140, 172, 9, INK, 1) + ray(141, 170, 4.600, '#FFF3B0', 1) + star(-140, -82, 17, .5) + star(134, -92, 20, -.4) + star(-164, 36, 11, .9) + star(166, 32, 13, .6) + twinkle(6, -112, 15) + twinkle(-76, -98, 9) + twinkle(84, -70, 9);
  return star(-152, -96, 9, 1, 2.8) + star(148, -110, 11, -.9, 2.8) + twinkle(10, -124, 9) + twinkle(-172, 34, 7) + twinkle(176, 28, 8);
}
export const CRUMBS = [
  () => new Fig({ contour: 2 }).part(C([[-14, -4], [-8, -13], [4, -14], [14, -7], [15, 5], [6, 13], [-6, 11], [-15, 6]]), { fill: '#FFE7B4', shade: '#D98A35', shadeOp: .8, glow: '#fff', sx: 5, sy: 5, lx: 3, ly: 3, blur: 2.4, w: 3.4, over: dab(ellipse(-3, 1, 2.6, 2), '#E9B568') + dab(ellipse(5, -5, 2, 1.6), '#E9B568') + '<path d="M-20 8Q0 16 20 6V20H-20Z" fill="#E08A2E"/>' }),
  () => new Fig({ contour: 2 }).part(C([[-19, 6, 's'], [-16, -3], [-9, -5, 's'], [-5, -12], [3, -9, 's'], [9, -14], [16, -9], [18, 0, 's'], [11, 3], [9, 9, 's'], [1, 7], [-4, 13, 's'], [-11, 8]]), { fill: '#7CCB3F', shade: '#2F8F3A', shadeOp: .75, glow: '#D6F47A', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2, w: 3.4, over: line([[-15, 5], [-2, 0], [13, -6]], 3, { color: '#EFFBC4' }) + line([[-2, 0], [-3, -7]], 2, { color: '#EFFBC4' }) }),
  () => drop(0, 0, 24, .92, '#EE3630'),
  () => new Fig({ contour: 2 }).part(C([[-13, 2], [-11, -8, 's'], [-3, -9], [2, -13], [11, -9, 's'], [14, 1], [9, 6, 's'], [6, 12], [-4, 10, 's'], [-11, 9]]), { fill: '#7A3416', shade: '#2A0C10', shadeOp: .8, glow: '#E8964A', sx: 4, sy: 5, lx: 3, ly: 3, blur: 2.2, w: 3.4, over: shine(-4, -5, 3.4, 2, -20, .95) }),
];
export const grease = i => { const p = [[[-40, 2], [-28, -12], [-4, -15], [20, -10], [40, -2], [34, 10], [10, 13], [-6, 8, 's'], [-24, 14]], [[-26, -3], [-14, -11], [6, -9], [16, -13], [30, -5], [24, 7], [4, 10], [-14, 9]]][i], extra = [[[52, 6, 6, 3.4], [-54, -6, 4.500, 2.600]], [[40, -9, 4.500, 2.600], [-36, 8, 3.400, 2]]][i];
  return dab(C(p), '#D98A35', .5) + `<path d="${C(p)}" fill="none" stroke="#7A3A1A" stroke-width="2.6" opacity=".45"/>` + extra.map(e => dab(ellipse(...e), '#D98A35', .55)).join('') + line([[p[1][0], p[1][1] + 6], [p[2][0], p[2][1] + 4], [p[3][0] - 4, p[3][1] + 4]], 3.4, { color: '#fff', taper: [.3, .1], opacity: .85 }); };
