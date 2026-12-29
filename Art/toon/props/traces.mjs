// traces.mjs: what a prank leaves behind on a cook for three seconds.
import { INK, K, C, line, tube, uid } from '../duelhud/parts.mjs';
/** Two rings of ink round the eyes, as from a rubbed pair of spectacles. Origin = middle between the eyes, the middles of the rings lie 20 left and right of it (scale = distance of the eyes / 40), the holes are 27 x 37. */
export function panda() {
  const r = K.rng(4), ring = (cx, seed) => { const q = K.rng(seed), out = [], inn = []; for (let i = 0; i < 18; i++) { const a = i / 18 * Math.PI * 2, k = 1 + (i % 2 ? q() * .05 : .05 + q() * .09); out.push([cx + Math.cos(a) * 20.500 * k, Math.sin(a) * 26 * k]); } for (let i = 0; i < 14; i++) { const a = i / 14 * Math.PI * 2, k = 1 + (q() - .5) * .08; inn.push([cx + Math.cos(a) * 13.500 * k, Math.sin(a) * 18.500 * k]); } return [C(out), C(inn)]; };
  const [a, ai] = ring(-20, 7), [b, bi] = ring(20, 19), id = uid('pd'), ink = '#2B1F52', drip = (x, y, l, w) => tube([[x, y, w * .9], [x + .6, y + l * .5, w * .62], [x, y + l, w]]).d, all = [a, b, drip(-29, 20, 16, 3.200), drip(26, 21, 20, 3.500)];
  const body = all.map(d => `<path d="${d}"/>`).join('');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-80" y="-60" width="160" height="130"><rect x="-80" y="-60" width="160" height="130" fill="#fff"/><path d="${ai}" fill="#000"/><path d="${bi}" fill="#000"/></mask><g mask="url(#${id})"><g fill="${INK}" stroke="${INK}" stroke-width="4" stroke-linejoin="round">${body}</g><g fill="${ink}">${body}</g>` +
    line([[-38, -9], [-35, -18], [-28, -23.500]], 3.800, { color: '#8C79E0', taper: [.4, .3] }) + line([[5, -16], [11, -22], [19, -24]], 3.600, { color: '#8C79E0', taper: [.4, .3] }) + `<circle cx="25.500" cy="39" r="1.300" fill="#8C79E0"/></g>` + [[-48, -17, 2.800], [47, -22, 2.600], [51, -6, 1.800]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="${ink}" stroke="${INK}" stroke-width="2"/>`).join('');
}
/** The slap of a tail: a red print of the fin on the cheek with cream rim, and three lines of pain. Origin = middle, 50 wide; the root of the fin points to the lower right. */
export function finPrint() {
  const d = C([[17, 15, 's'], [8, 14], [-3, 20], [-15, 18, 's'], [-12, 10], [-23, 5, 's'], [-15, -1], [-23, -11, 's'], [-11, -10], [-10, -22, 's'], [-1, -13], [7, -22, 's'], [9, -8], [14, 2]]);
  return `<path d="${d}" fill="#FFB7A4" stroke="#FFB7A4" stroke-width="4.500" stroke-linejoin="round"/><path d="${d}" fill="#E33B4C"/>` + [[[10, 9], [0, 8], [-10, 13]], [[9, 6], [-2, 2], [-15, 4]], [[10, 3], [2, -4], [-14, -8]], [[12, 1], [5, -7], [-6, -16]], [[13, -1], [9, -9], [5, -16]]].map(p => line(p, 2.400, { color: '#A3182F', taper: [.3, .5] })).join('') +
    [[[-31, -16], [-38, -21]], [[-19, -29], [-22, -37]], [[-33, 0], [-41, 1]]].map(p => line(p, 4.600, { taper: [.5, .8] })).join('');
}
