// parcel.mjs: a burger wrapped in waxed paper and tied with twine. It waits beside the bell until the line to the friend is back. Origin = middle of its underside.
import { INK, C, Fig, line, dab, shine, ellipse, soft, tube } from '../../lib/toon.mjs';
const TWINE = { fill: '#FF6B57', shade: '#A8243F', glow: '#FFC2AE', sx: 2, sy: 3, blur: 1.6, lx: 2, ly: 2, w: 4 };
export function parcel() {
  const F = new Fig({ contour: 3.6, dx: 2, dy: 3 });
  F.part(C([[-60, -4], [-67, -22], [-60, -48], [-36, -66], [0, -72], [36, -66], [60, -48], [67, -22], [60, -4], [30, 4], [0, 6], [-30, 4]]), { fill: '#FFF0CC', shade: '#C98A52', shadeOp: .8, glow: '#FFFFFF', glowOp: .9, sx: 11, sy: 10, lx: 7, ly: 6, blur: 6, w: 4.8,
    detail: [[-40, -44], [-24, -18], [34, -48], [44, -16]].map(([x, y], i) => `<g transform="translate(${x} ${y}) rotate(${[-14, 8, 12, -8][i]})" opacity=".75">${dab(C([[-9, 0], [0, -5], [8, 0], [13, -5], [13, 5], [8, 0, 'c'], [0, 5]]), '#7CC4E4')}</g>`).join('') + soft(dab(ellipse(4, -2, 58, 9), '#B4703E', .6), 5),
    over: line([[-58, -26], [-46, -22], [-34, -26]], 3, { color: '#D9A46A', taper: [.3, .6] }) + line([[57, -28], [46, -24], [36, -27]], 3, { color: '#C08650', taper: [.3, .6] }) + line([[-50, -48], [-36, -58], [-20, -63]], 6, { color: '#fff', taper: [.3, .3] }) });
  // twine round it, then the bow
  F.part(tube([[-3, -71, 4], [2, -46, 4.4], [4, -20, 4.6], [2, 5, 4]]).d, TWINE);
  F.part(tube([[-66, -30, 3.8], [-34, -34, 4.4], [0, -35, 4.6], [34, -34, 4.4], [66, -30, 3.8]]).d, TWINE);
  for (const s of [-1, 1]) {
    F.part(tube([[0, -72, 3], [s * 14, -66, 3.6], [s * 24, -54, 3]]).d, TWINE);
    F.part(C([[0, -74], [s * 12, -90], [s * 31, -95], [s * 38, -82], [s * 24, -71], [s * 8, -70]]), { ...TWINE, over: dab(C([[s * 11, -76], [s * 19, -85], [s * 29, -87], [s * 29, -80], [s * 20, -75]]), '#8E1C38') });
  }
  F.part(ellipse(0, -74, 7.5, 6.5), { ...TWINE, over: shine(-2, -76, 2.4, 1.8, -20, .95) });
  return soft(dab(ellipse(5, 3, 64, 9), '#4A3352', .5), 4) + F;
}
