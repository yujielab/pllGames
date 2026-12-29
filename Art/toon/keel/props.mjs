// Things Captain Keel holds. Origin = middle of the grip, business end up, for grip() of lib/hands.mjs.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, sw } from './ink.mjs';
export const TEAL = '#1FB5B0', TEAL_S = '#0B6A7C', TEAL_G = '#9FF0E2';
const ST = { fill: '#D5E1EE', shade: '#6F84AE', glow: '#fff', glowOp: .95 };
// steel ladle with the teal handle of the window ladle, bowl like a deep cup, seen a little from above
export function ladle({ len = 128, end = 80, bowl = 1 } = {}) {
  const F = new Fig({ contour: 3.6 });
  F.part(tube([[0, -70, 8], [0, -len + 20, 8], [3, -len - 26, 9]], { cap0: 0, cap1: 0 }).d, { ...ST, fill: '#C9D6E6', sx: 4, sy: 3, lx: 3, ly: 3, blur: 2, w: 5 });
  F.part(tube([[0, end, 14.5], [0, 20, 13.5], [0, -50, 14], [0, -86, 11.5]]).d, { fill: TEAL, shade: TEAL_S, glow: TEAL_G, sx: 6, sy: 5, lx: 5, ly: 4, blur: 3, w: 5.2, over: shine(-5, -68, 2.8, 8, 0, .8) });
  F.raw(`<circle cx="0" cy="${end - 10}" r="4.6" fill="${INK}"/>`);
  const y = -len - 78 * bowl, m = p => p.map(([a, b]) => [a * bowl, b * bowl + y]);
  F.part(C(m([[-80, -2], [-77, 40], [-44, 80], [2, 94], [48, 82], [80, 42], [84, -2], [44, -20], [-40, -20]])), { ...ST, shadeOp: .75, sx: 18, sy: 18, lx: 10, ly: 10, blur: 7, w: 5.5, over: line(m([[-62, 26], [-50, 52], [-28, 68]]), 10, { color: '#fff', taper: [.3, .3] }) + line(m([[70, 36], [52, 62], [26, 74]]), 6, { color: '#F3FAFF', taper: [.2, .2], opacity: .8 }) });
  F.part(ellipse(2 * bowl, y - 4 * bowl, 83 * bowl, 24 * bowl), { fill: '#7E92B8', shade: '#3F5282', shadeOp: .8, sx: -10, sy: -8, lightOp: 0, blur: 7, w: 5.5, over: line(m([[-50, 4], [2, 13], [54, 4]]), 7, { color: '#E8F2FC', taper: [.2, .2], opacity: .85 }) });
  return F;
}
