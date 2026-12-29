// bone.mjs: what is left of a fish. Origin = middle, head to the left, 134 long. It is Nabs' idea of money.
import { INK, C, Fig, line, dab, shine, ellipse, tube } from '../../lib/toon.mjs';
const B = { fill: '#FFF7E4', shade: '#C7A873', shadeOp: .75, glow: '#FFFFFF', glowOp: .9, sx: 3, sy: 4, lx: 2.5, ly: 2.5, blur: 2, w: 3.6 };
export function bone() {
  const F = new Fig({ contour: 2.7, dx: 1.1, dy: 1.7 });
  F.part(C([[36, 0, 's'], [48, -9], [62, -25, 's'], [70, -22], [66, -6], [60, 1, 's'], [67, 9], [69, 24], [60, 25, 's'], [48, 10]]), { ...B, over: line([[48, -3], [56, -10], [63, -18]], 2.4, { color: '#B28A55' }) + line([[48, 4], [56, 11], [62, 18]], 2.4, { color: '#B28A55' }) });
  for (const [x, h] of [[-13, 29], [4, 26], [20, 21], [34, 14]]) for (const q of [-1, 1]) F.part(tube([[x, 0, 4.6], [x + 5, q * h * .56, 4.4], [x + 12, q * h, 3.5]]).d, B);
  F.part(tube([[-34, 0, 5.8], [0, -1.5, 5.4], [46, 0, 4.4]]).d, B);
  F.part(C([[-68, 5, 's'], [-64, -9], [-52, -22], [-36, -25], [-24, -16], [-20, 0], [-24, 14], [-36, 23], [-50, 21], [-61, 15, 's'], [-46, 9, 's']]), { ...B, sx: 5, sy: 6 });
  F.raw(dab(ellipse(-43, -8, 8.4, 9.6), INK), `<circle cx="-46" cy="-12" r="2.7" fill="#fff"/>`, line([[-31, -17], [-27, 0], [-31, 14]], 2.6, { color: '#B28A55' }), line([[-54, -23], [-46, -28], [-35, -29]], 3.6, { taper: [.2, .3] }));
  return String(F);
}
