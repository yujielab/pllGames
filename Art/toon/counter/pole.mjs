// pole.mjs: the flagpole timer in pieces. Pole origin = foot. The pennant hangs at y = -24 - 80 * level; the star marks level 2/3.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, soft } from '../../lib/toon.mjs';
import { BRASS, WOOD } from './bits.mjs';
export const STAR = [-25, -77];
const star5 = (x, y, R, k = .52) => C(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * k : R; return [x + Math.cos(a) * q, y + Math.sin(a) * q, ...(i % 2 ? [] : ['s'])]; }), true, .2);
export function pole() {
  const F = new Fig({ contour: 2.8, dx: 1.3, dy: 1.9 }), w = 3.8, l = -6.8, r = 6.8, n = STAR[1];
  F.part(C([[-26, -13], [-28, -6], [-20, 2], [0, 5], [20, 2], [28, -6], [26, -13], [14, -18], [0, -20], [-14, -18]]), { fill: '#2F86D6', shade: '#12306E', shadeOp: .75, glow: '#A8DDF8', sx: 6, sy: 6, blur: 3.5, w, over: dab(ellipse(0, -13, 23.5, 5.4), '#62AEEA', .9) + dab(ellipse(1, -13.5, 9, 3), '#17355E', .85) + line([[-22, -6], [-16, -2], [-6, 0]], 3.4, { color: '#fff', taper: [.4, .2] }) });
  F.part(poly([[l, -118], [l - .5, -14], [-3, -11.5], [3, -11.5], [r + .5, -14], [r, -118]]), { ...WOOD, shadeOp: .7, sx: 4.5, sy: 0, blur: 2, lx: 2.5, ly: 0, w, detail: dab(`M-12,${n - 13}H12V${n + 13}H-12Z`, '#FFF4DE') });   // cream band at the wanted height
  F.part(ellipse(0, -122, 9), { ...BRASS, sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w, over: shine(-3, -125, 2.4, 1.8, -20, 1) });
  F.raw(line([[-16, n], [-5, n]], 6.5, { taper: [1, 1] }));
  F.part(star5(...STAR, 19), { ...BRASS, sx: 4, sy: 4, blur: 2, lx: 2, ly: 2, w: 3.8, over: shine(STAR[0] - 5, n - 4, 3, 2, -30, 1) });
  return soft(dab(ellipse(5, 2, 32, 8), '#0A0716', .55), 4) + F;
}
// coral cloth in the wind, frame i of 4. Origin = middle of the pole; the collar stays still, the wave runs to the tip
export function pennant(i) {
  const f = i / 4 * Math.PI * 2, X = [8, 22, 36, 50, 64, 80], off = x => { const u = (x - 8) / 72; return Math.sin(u * 5.6 - f) * 7.5 * Math.pow(u, .8); }, half = x => 16.5 * (1 - (x - 8) / 78) + 1;
  const top = X.map(x => [x, off(x) - half(x)]), bot = X.map(x => [x, off(x) + half(x)]).reverse(), tip = [83 + 2 * Math.cos(f), off(80)];
  const d = C([[...top[0], 'c'], ...top.slice(1, 5), [...tip, 'c'], ...bot.slice(1, 5), [...bot[5], 'c']]);
  let folds = ''; for (let k = -1; k < 3; k++) { const u = (Math.PI * (1.15 + 2 * k) + f) / 5.6, x = 8 + u * 72; if (u > .06 && u < .92) folds += `<path d="${C([[x - 5, off(x) - 22], [x + 4, off(x)], [x - 3, off(x) + 22], [x + 7, off(x) + 22], [x + 14, off(x)], [x + 5, off(x) - 22]])}" fill="#B8223E" opacity=".5"/>`; }
  const hi = [12, 19, 26, 34].map(x => [x, off(x) - half(x) + 6]);
  return String(new Fig({ contour: 2.4, dx: 1.3, dy: 1.9 }).part(d, { fill: '#FF6350', shade: '#B8223E', shadeOp: .6, glow: '#FFC0A0', sx: 3, sy: 5, blur: 2.6, lx: 3, ly: 3, w: 3.8, over: soft(folds, 1.6) + line(hi, 3.8, { color: '#fff', taper: [.4, .2] }) })
    .part(C([[-10.5, -18, 's'], [0, -20], [10.5, -18, 's'], [11, -1], [10.5, 15, 's'], [0, 18], [-10.5, 15, 's'], [-11, -1]]), { fill: '#FF6350', shade: '#B8223E', shadeOp: .7, glow: '#FFC0A0', sx: 4, sy: 3, blur: 2, lx: 3, ly: 2, w: 3.8, over: shine(-4.5, -8, 2.2, 5, 0, .95) }));
}
// the star lit up; origin = middle of the star
export function starHit() {
  const rays = Array.from({ length: 10 }, (_, i) => { const a = (i + .5) * Math.PI / 5, r1 = i % 2 ? 44 : 52, P = r => [Math.cos(a) * r, Math.sin(a) * r]; return line([P(32), P(r1)], 8.5, { taper: [.6, .9], peak: .7 }) + line([P(33.5), P(r1 - 1.6)], 4.4, { color: '#FFF3B0', taper: [.6, .9], peak: .7 }); }).join('');
  return soft(dab(ellipse(0, 0, 44), '#FFE27A', .95), 9) + rays + new Fig({ contour: 3, dx: 1.2, dy: 1.6 }).part(star5(0, 1, 28), { fill: '#FFD23C', shade: '#E8860E', shadeOp: .7, glow: '#FFFDE0', glowOp: 1, sx: 5, sy: 5, blur: 3, lx: 4, ly: 4, w: 4.2, over: shine(-8, -6, 4.6, 3, -30, 1) + shine(-2, -14, 2, 2.6, 0, 1) });
}
// small wooden board for finished patties; origin = middle, 150 x 70. Bare steel was taken for a mirror, and the faint picture of a patty on it for a raw patty (four newcomers): so it is white paper with the dashed outline of a patty, like the medals that wait for a prank
const GHOST = C([[-36, 0], [-31, -8], [-16, -11.5], [2, -12], [20, -11], [33, -7], [36, 0], [31, 7], [17, 10.5], [0, 11], [-18, 10], [-32, 6.5]]);
export function tray() {
  const F = new Fig({ contour: 3.2 }), W = 4.4, o = (k, r = 1) => C([[-72 * k, 6], [-60 * k, -20 * k, 's'], [-40 * k, -25 * k], [40 * k, -25 * k], [60 * k, -20 * k, 's'], [72 * k, 6], [64 * k, 20 * k * r, 's'], [40 * k, 25 * k * r], [-40 * k, 25 * k * r], [-64 * k, 20 * k * r, 's']]);
  F.part(C([[-72, 4], [-60, -21, 's'], [-40, -26], [40, -26], [60, -21, 's'], [72, 4], [68, 22, 's'], [44, 32], [-44, 32], [-68, 22, 's']]), { ...WOOD, fill: '#C98750', sx: 7, sy: 6, blur: 4, w: W });
  F.raw(cel(o(.985), { ...WOOD, fill: '#EDBB7E', sx: 6, sy: 4, blur: 3, lx: 5, ly: 3, w: 3.6, detail: [-14, 0, 14].map(y => line([[-68, y + 2], [0, y], [68, y + 2]], 2, { color: '#B9763F', opacity: .7 })).join('') }));
  F.raw(cel(C([[-56, 3], [-47, -14, 's'], [-30, -18], [30, -18], [47, -14, 's'], [56, 3], [49, 12, 's'], [32, 16], [-32, 16], [-49, 12, 's']]), { fill: '#FFFAEC', shade: '#D8C6A6', shadeOp: .6, glow: '#fff', glowOp: 1, sx: 4, sy: 4, lx: 4, ly: 3, blur: 3, w: 3.6, detail: `<path d="${GHOST}" fill="#F1D9AE" stroke="#17355E" stroke-width="3.2" stroke-dasharray="7.5 5.6" stroke-linecap="round"/>` }));
  F.raw(line([[-61, 20], [-44, 27], [-10, 29]], 3.4, { color: '#FFE3B3', taper: [.3, .2] }));
  return soft(dab(ellipse(6, 24, 76, 16), '#5A3A52', .5), 5) + F;
}
