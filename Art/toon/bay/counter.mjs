// counter.mjs: our own counter in the foreground (y 500 down) and the soft scalloped edge of our awning at the very top.
import * as B from './paint.mjs';
import { ropeLine } from './shop.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, sample, poly, lerp, clamp } = B;
const W = 2350, H = 1080;
export const COUNTER_TOP = 500;
const PAINT = ['#DCE9E8', '#BFD6DB', '#A0BFCC', '#7F9FB6'], WOOD = ['#EFCB98', '#D3A574', '#AF7F58', '#835B45'];

const VX = 1175, VY = -900, FRONT = 1050, X = (u, y) => VX + u * (y - VY) / (FRONT - VY);
/** foot: the counter reaches down to y 1160 (taller screens): below the sawn plank ends comes a painted front board. */
export function counter({ foot = false } = {}) {
  const r = rng(300); let o = P(`M${foot ? -110 : -10},512H${W + 10}V${H + 10}H${foot ? -110 : -10}Z`, '#6C7F94'), ends = '', KN = [], u = -1740, k = 0;
  while (u < 1740) {
    const w = R(r, 168, 226), a = u + 1.6, b = u + w - 1.6, s = r(), f0 = FRONT + R(r, -5, 6), f1 = f0 + R(r, -4, 4), y0 = 520, m = (a + b) / 2, ang = Math.atan2(FRONT - VY, m) * 180 / Math.PI, at = (q, y) => [X(lerp(a, b, q), y), y];
    if (X(b, 520) > (foot ? -150 : -30) && X(a, 520) < W + 30) {
      const d = board([at(0, y0), at(1, y0), at(1, f1), at(0, f0)], r, { j: 1.4, amp: 2.4, step: 120 }), sun = (x, y) => clamp(Math.hypot((x - 640) / 1900, (y - 500) / 900));
      const over = fx(Math.abs(m) > 560 ? 'e2' : 'silkV', strokes(d, (x, y, z) => tone(PAINT, sun(x, y) * .85 + s * .16 + R(z, -.17, .17)), { n: 30, len: 230, w: 18, dir: ang, wob: 1.5, op: Math.abs(m) > 560 ? [.14, .36] : [.25, .55], seed: 40 + k, noclip: 1 })) + wear(at, r);
      o += fx('e1', surf(d, PAINT, { n: 34, len: 210, w: 17, dir: ang, wob: 1.5, base: .03 + s * .2, ax: .06, ay: .3, vary: .22, hi: .7, lo: .7, seed: 500 + k, ew: 5, over, op: [.25, .55] }));
      for (const q of [.2, .8]) for (const y of [546, 1022]) { const [x, yy] = at(q, y), z = y > 800 ? 1.35 : .85; o += P(dab(x + 1.5, yy + 2, 13 * z, 9 * z, r), '#5B6B82', .6) + P(dab(x, yy, 11 * z, 7.5 * z, r), '#8C7468', .9) + P(dab(x - 2 * z, yy - 2 * z, 4 * z, 2.4 * z, r), '#F6EBD6', .85); }
      // sawn front end of the plank: bare wood, gives the slab its thickness
      ends += fx('e1', surf(board([at(0, f0 - 2).map((v, i) => v), at(1, f1 - 2), [X(b, FRONT) - 1, 1094], [X(a, FRONT) + 1, 1094]], r, { j: 1.4, amp: 1.6, step: 60 }), WOOD, { n: 18, len: 90, w: 8, wob: 2, base: .02 + s * .16, ax: .12, ay: .7, seed: 330 + k, hi: .95, lo: .7, ew: 6 }) + dry([[X(a, FRONT) + 14, 1070], [X(m, FRONT), 1066], [X(b, FRONT) - 14, 1071]], 16, '#835B45', { op: .4, b: 4, gap: .8, seed: k }));
    }
    const K = { 2: [.3, 640, .9], 3: [.62, 930, 1.1], 6: [.4, 690, .85], 8: [.66, 880, 1], 10: [.35, 985, 1], 12: [.45, 660, .9], 14: [.5, 900, 1.15] }[k]; if (K) KN.push([...at(K[0], K[1]), K[2]]);
    u += w; k++; }
  // knots, stretched along the grain
  const kn = (x, y, z) => { const t = Math.atan2(x - VX, y - VY) * -180 / Math.PI; return `<g transform="translate(${x} ${y}) rotate(${t})"><g fill="none" stroke="#7D8FA2" opacity=".5"><path d="${C(ell(0, 0, 10 * z, 24 * z))}" stroke-width="${2 * z}"/><path d="${C(ell(1, 2, 17 * z, 44 * z))}" stroke-width="${1.6 * z}"/></g>` + P(C(ell(0, 0, 5.4 * z, 11 * z)), '#9A7A66', .75) + P(C(ell(.6, 1, 2.6 * z, 6 * z)), '#5E4A4C', .8) + '</g>'; };
  o += fx('e1', KN.map(q => kn(...q)).join(''));
  // stains: a mug ring and two pale old splashes, all faint
  o += mul(`<g fill="none" stroke="#A58A78"><path d="${C(ell(975, 972, 38, 16), false)}" stroke-width="4.5" opacity=".34"/><path d="${C(ell(977, 973, 34, 14), false)}" stroke-width="1.8" opacity=".4"/></g>`);
  o += mul(blur(P(`M${foot ? -120 : -20},1040H${W + 20}V1056H${foot ? -120 : -20}Z`, '#4F6A8C', .35), 6)) + (foot ? front() : '') + ends + backEdge(foot ? -120 : 0);
  // light: a pool of sun from the upper left, cool shade low and right
  return o + glow(620, 600, 900, 330, '#FFF6DC', .4) + mul(glow(2350, 1100, 1200, 480, '#8FB2C6', .55) + glow(1175, 1120, 1500, 110, '#8FB2C6', .5));
}
function front() {                                                              // blue skirting under the slab, in its shadow
  const r = rng(420); let o = P(`M-110,1080H${W + 10}V1170H-110Z`, '#4A6E92'), x = -130, k = 0;
  while (x < W) { const w = R(r, 210, 330); o += fx('e1', surf(board([[x + 1, 1084], [x + w - 1, 1084], [x + w - 1, 1176], [x + 1, 1176]], r, { j: 1.4, amp: 1.4 }), ['#8DB9D6', '#6C9DC2', '#5484AC', '#426C95'], { n: 24, len: 170, w: 12, wob: 1.5, base: .1 + r() * .15, ax: .06, ay: .3, seed: 430 + k, hi: .3, lo: .6, ew: 4 })); x += w; k++; }
  return o + mul(blur(P(`M-120,1080H${W + 20}V1112H-120Z`, '#2C466E', .75), 8));
}
const ell = (x, y, a, b, n = 12) => Array.from({ length: n }, (_, i) => { const t = i / n * 6.283; return [x + Math.cos(t) * a * (1 + .05 * Math.sin(i * 2.6)), y + Math.sin(t) * b * (1 + .05 * Math.cos(i * 1.9))]; });
// Rubbed-off paint: warm wood shows along the plank edges, thin grain between. at(q, y) = point on the plank, q across, y down the plate
function wear(at, r) {
  let o = '', g = '';
  for (let i = 0; i < 3; i++) { const side = r() < .5 ? 0 : 1, y = R(r, 560, 1000), l = R(r, 40, 130), n = 7, e = [], e2 = []; for (let j = 0; j <= n; j++) { const yy = y + l * j / n, z = Math.sin(j / n * Math.PI) * R(r, .035, .1); e.push(at(side ? 1 - z - .012 : z + .012, yy)); e2.push(at(side ? 1 - z : z, yy)); } const a = at(side ? 1.03 : -.03, y - 6), b = at(side ? 1.03 : -.03, y + l + 6); o += P(C([[...a, 'c'], ...e, [...b, 'c']]), '#F6FBF6', .6) + P(C([[...a, 'c'], ...e2, [...b, 'c']]), mix('#D9B183', '#C49A74', r()), .85); }
  if (r() < .8) { const q0 = R(r, .15, .45), n = 8, w = R(r, .2, .42), e = []; for (let j = 0; j <= n; j++) e.push(at(q0 + w * j / n, 1052 - Math.sin(j / n * Math.PI) * R(r, 9, 26))); o += P(C([[...at(q0 - .02, 1056), 'c'], ...e.map(([x, y]) => [x, y - 3]), [...at(q0 + w + .02, 1056), 'c']]), '#F6FBF6', .6) + P(C([[...at(q0, 1056), 'c'], ...e, [...at(q0 + w, 1056), 'c']]), '#D3A87C', .9); }
  for (let i = 0; i < 4; i++) { const q = R(r, .14, .86), y = R(r, 560, 860), l = R(r, 90, 210), m = R(r, -.03, .03); g += `<path d="${C([at(q, y), at(q + m, y + l * .5), at(q, y + l)], false)}" fill="none" stroke="#7F9AAE" stroke-width="${1.4 + (y - 500) / 420}" stroke-linecap="round" opacity=".4"/>`; }
  return o + g;
}
const ropeY = x => 512 + 2.4 * Math.sin(x / 88) + 1.6 * Math.sin(x / 37 + 1);
function backEdge(l = 0) {                                                          // the far lip of the slab and the rope that lies along it
  const r = rng(340); let o = '', x = -20, k = 0;
  if (l) o += fx('e1', surf(board([[l, 500], [-19, 501], [-19, 527], [l, 526]], r, { j: 1.4, amp: 1.8, step: 70 }), WOOD, { n: 14, len: 130, w: 7, wob: 1, base: .06, ax: .1, ay: .55, seed: 349, hi: .9, lo: .6, ew: 4 }));
  while (x < W) { const l = R(r, 420, 760); o += fx('e1', surf(board([[x + 1, 500], [x + l, 501], [x + l, 527], [x + 1, 526]], r, { j: 1.4, amp: 1.8, step: 70 }), WOOD, { n: Math.round(l / 14), len: 130, w: 7, wob: 1, base: .06, ax: .1, ay: .55, seed: 350 + k, hi: .9, lo: .6, ew: 4 })); x += l; k++; }
  o += mul(blur(P(poly([...Array.from({ length: 84 }, (_, i) => [i * 30 - 130, ropeY(i * 30) + 6]), ...Array.from({ length: 84 }, (_, i) => [2360 - i * 30, ropeY(2360 - i * 30) + 21])]), '#5A4A66', .7), 4));
  const pts = []; for (let q = -30 + (l ? -104 : 0); q <= W + 40; q += 26) pts.push([q, ropeY(q)]); o += fx('e1', ropeLine(pts, 17, 341));
  for (const q of [122, 482, 830, 1236, 1612, 1980, 2290]) { const y = ropeY(q); o += fx('e1', P(dab(q + 3, y + 13, 34, 9, r), '#5A4A66', .4) + surf(C([[q - 9, y - 13, 's'], [q + 8, y - 13, 's'], [q + 10, y], [q + 8, y + 14, 's'], [q - 8, y + 14, 's'], [q - 10, y]]), ['#FFE6A2', '#E8BE68', '#C08E48', '#8C5F38'], { n: 6, len: 22, w: 6, dir: 90, ax: .8, ay: .1, seed: q, hi: .5, lo: .5, ew: 3 }) + P(dab(q - 3, y - 4, 4, 13, r), '#FFFBE4', .9)); }
  return o;
}
/** Scalloped edge of our own awning, blue and white, close to the eye and therefore out of focus. y 0 to about 46. */
export function awningTop() {
  const r = rng(360), SW = 94, n = Math.ceil(W / SW) + 1, x0 = 1175 - SW * 12.5 - SW; let o = '', sh = '';
  for (let i = -1; i < n + 1; i++) { const a = x0 + i * SW, sag = 3 * Math.sin(i * .9), blue = (i + 2) % 2, d = C([[a, -40, 'c'], [a + SW, -40, 'c'], [a + SW, 17 + sag, 'c'], [a + SW * .86, 36 + sag], [a + SW * .5, 45 + sag], [a + SW * .14, 36 + sag], [a, 17 + sag, 'c']]);
    sh += d; o += surf(d, blue ? ['#7DB6E0', '#4A92D0', '#2F78BC', '#275E9A'] : ['#FFFDF2', '#F3F1E8', '#DCE2E6', '#AEBED2'], { n: 12, len: 44, w: 12, dir: 90, wob: 6, base: .04, ax: .35, ay: .35, seed: 370 + i, hi: .2, lo: .5, ew: 5 }) + P(flat(a + SW * .5, 27 + sag, SW * .74, 3.2, 0, r, { bend: 6, rag: .2 }), blue ? '#CFE6F4' : '#4A92D0', .7); }
  return blur(`<g transform="translate(8 12)" opacity=".28">${P(sh, '#2B4B7C')}</g>` + o, 2.6, [-240, -60, W + 280, 150]);
}
