// A burger that has hit something flat: seen from above, everything that was inside is pressed out at the sides, with a star of sauce behind it.
//   splatBurger()   origin = middle, about 300 wide        splatSmear()   the trail it leaves when it slides down, origin = middle of its lower end, 190 high
//   splatStar(i), splatTrail(i)   i = ketchup, house sauce, mustard, gravy        splatBun()   bun and beef alone
import { C, cel, dab, line, shine, ellipse, Fig, rng, at } from '../../lib/toon.mjs';
const KET = { fill: '#EE4B3E', shade: '#A81F35', glow: '#FF9C86' }, BUN = { fill: '#F2A441', shade: '#B9601F', glow: '#FFE09A' }, LEAF = { fill: '#86C93F', shade: '#2F7F36', glow: '#D9F58A' }, CHZ = { fill: '#FFC22E', shade: '#D9780F', glow: '#FFF0A0' }, MEAT = { fill: '#8A4326', shade: '#451A18', glow: '#C97A42' }, TOM = { fill: '#F0563F', shade: '#A8242F', glow: '#FFB49A' };
const W = 7.5, polar = (a, r, x = 0, y = 0) => [x + Math.cos(a) * r, y + Math.sin(a) * r];
// arms of sauce of different length: broad at the root, a neck, and a fat drop at the tip
function star(arms, r0, seed) {
  const r = rng(seed), p = [], n = arms.length;
  arms.forEach((l, i) => {
    const a = (i + .3 * (r() - .5)) / n * 6.283 - 1.2, neck = 8 + 3 * r(), fat = 12 + 5 * r(), k = r0 + (l - r0) * .5, at = (r1, side) => polar(a + side / r1, r1);
    p.push(polar(a - 3.14 / n, r0 - 6), at(k, -neck), at(l - fat, -fat), polar(a, l), at(l - fat, fat), at(k, neck));
  });
  return C(p);
}
const wavy = (r, n, amp, seed, x = 0, y = 0) => { const q = rng(seed); return C(Array.from({ length: n * 2 }, (_, i) => polar(i / n / 2 * 6.283, r + (i % 2 ? amp : -amp * .7) * (.7 + .6 * q()), x, y))); };
function sauce(F, c) {
  const drops = [[-168, -72, 13], [150, -128, 15], [188, 40, 12], [-150, 128, 14], [22, -186, 11], [112, 158, 12]];
  F.part(star([152, 128, 172, 136, 158, 126, 170, 140, 176, 130, 156], 108, 5), { ...c, sx: 9, sy: 10, blur: 6, lx: 7, ly: 7, w: W, over: line([[-90, -92], [-98, -106], [-100, -122]], 8, { color: '#fff', taper: [.4, .3] }) + line([[72, -98], [82, -114], [86, -128]], 7, { color: '#fff', taper: [.4, .3] }) });
  for (const [x, y, r] of drops) F.part(ellipse(x, y, r, r * 1.1), { ...c, sx: 3, sy: 3, blur: 2, lx: 2, ly: 2, w: 5, over: shine(x - r * .3, y - r * .35, r * .28, r * .22, -20) });
}
export function splatBurger() {
  const F = new Fig({ contour: 4 }); sauce(F, KET);
  F.part(wavy(101, 15, 11, 8), { ...LEAF, sx: 9, sy: 11, blur: 6, lx: 8, ly: 8, w: W, detail: Array.from({ length: 11 }, (_, i) => { const a = i / 11 * 6.283 + .2; return line([polar(a, 64), polar(a + .06, 84), polar(a - .03, 98)], 4.5, { color: '#D3F07E', taper: [.2, .1], opacity: .8 }); }).join('') });
  F.part(ellipse(-74, 52, 36, 33), { ...TOM, sx: 6, sy: 6, blur: 4, lx: 5, ly: 5, w: W, over: line([[-100, 46], [-96, 34], [-86, 26]], 6, { color: '#fff', taper: [.3, .3] }) });
  F.part(ellipse(80, -44, 34, 32), { ...TOM, sx: 6, sy: 6, blur: 4, lx: 5, ly: 5, w: W, over: line([[92, -66], [102, -60], [106, -48]], 6, { color: '#fff', taper: [.3, .3] }) });
  F.part(C([[-14, -98, 's'], [22, -70], [62, -58], [98, -22, 's'], [72, 12], [66, 52], [58, 98], [44, 112, 's'], [24, 80], [-18, 74], [-60, 62], [-92, 44, 's'], [-76, 2], [-66, -34], [-40, -66]]), { ...CHZ, sx: 8, sy: 10, blur: 6, lx: 7, ly: 7, w: W, over: line([[-74, 30], [-66, 2], [-58, -20]], 8, { color: '#fff', taper: [.3, .3] }) + line([[42, 78], [46, 90], [46, 98]], 6, { color: '#fff', taper: [.3, .3] }) });
  meatAndBun(F); return F.toString();
}
function meatAndBun(F) {
  F.part(wavy(72, 13, 3.4, 3, 0, 2), { ...MEAT, sx: 9, sy: 11, blur: 6, lx: 7, ly: 7, w: W });
  // the top half of the bun, flat as a pancake, with creases where it has burst
  const seeds = [[-30, -30, 30], [2, -42, -10], [32, -28, -40], [-42, 4, 70], [-10, -10, 15], [22, -2, -30], [44, 8, -75], [-24, 26, 50], [6, 24, 5], [30, 32, -40]];
  F.part(C([[0, -64], [38, -56], [62, -26], [63, 14], [42, 46], [6, 60], [-36, 50], [-61, 20], [-60, -22], [-36, -54]]), { ...BUN, sx: 13, sy: 14, blur: 9, lx: 10, ly: 10, w: W,
    over: line([[-48, -14], [-42, -34], [-26, -48]], 9, { color: '#FFF6D8', taper: [.4, .3] }) + seeds.map(([x, y, r]) => at(x, y, r, 1, dab(ellipse(0, 1.6, 5.4, 8), '#B4651F') + dab(ellipse(0, 0, 4.4, 6.8), '#FFF3CF'))).join('') });
  F.raw(line([[63, 12], [48, 10], [36, 16]], 6, { taper: [1, .1] }), line([[-61, 18], [-48, 14], [-40, 18]], 6, { taper: [1, .1] }), line([[8, 60], [10, 46], [4, 38]], 6, { taper: [1, .1] }));
}
// The same in single parts, for a burger of which one knows what was in it: the splash in the colour of its sauce (3 = none, only gravy), the squashed bun with the beef, and the trail
const SAUCES = [KET, { fill: '#FF9254', shade: '#D8522A', glow: '#FFE0B8' }, { fill: '#FFD21A', shade: '#E08A08', glow: '#FFFBC0' }, { fill: '#B8692E', shade: '#74381B', glow: '#F0B26C' }];
export const splatStar = i => { const F = new Fig({ contour: 4 }); sauce(F, SAUCES[i]); return F.toString(); };
export const splatBun = () => { const F = new Fig({ contour: 4 }); meatAndBun(F); return F.toString(); };
export const splatTrail = i => trail(SAUCES[i]);
export const splatSmear = () => trail(KET);
function trail(c) {
  const d = C([[-50, 6], [-56, -36], [-50, -82], [-54, -128], [-44, -152, 's'], [-34, -126], [-30, -96], [-22, -84], [-14, -100], [-14, -146], [-10, -178], [0, -194, 's'], [10, -176], [12, -140], [14, -104], [22, -90], [32, -100], [36, -118, 's'], [46, -98], [48, -70], [56, -34], [50, 6]]);
  return cel(d, { ...c, sx: 8, sy: 6, blur: 5, lx: 6, ly: 4, w: 6.5, over: line([[-38, -30], [-36, -70], [-41, -122]], 8, { color: '#fff', taper: [.4, .4], opacity: .85 }) + line([[2, -110], [0, -140], [1, -168]], 6, { color: '#fff', taper: [.4, .4], opacity: .7 }) });
}
