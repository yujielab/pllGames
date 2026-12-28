// squirt.mjs: sauce on its way from the nozzle to the burger. Origin = where it lands; the stream comes from 60 above and is stretched by the game.
import { C, Fig, line, tube, shine } from '../../lib/toon.mjs';
const PAINT = { ketchup: ['#E52F2B', '#8E0F28', '#FF8A70'], house: ['#FF9254', '#D8522A', '#FFE0B8'], mustard: ['#FFD21A', '#E08A08', '#FFFBC0'] };
export const squirt = (name, i) => {
  const [fill, shade, glow] = PAINT[name], w = i ? 3 : -3, F = new Fig({ contour: 2.4 }), look = { fill, shade, shadeOp: .7, glow, glowOp: .85, w: 4 };
  F.part(tube([[0, -62, 5.5], [w * .5, -44, 5], [-w * .6, -24, 5.6], [0, -4, 8]]).d, { ...look, sx: 3, sy: 0, lx: 3, ly: 0, blur: 1.6 });
  F.part(C(i ? [[-27, 2], [-19, -9], [-7, -13], [7, -12], [20, -8], [25, 3], [12, 9], [-13, 9]] : [[-24, 3], [-17, -8], [-6, -15], [9, -13], [18, -9], [28, 1], [13, 9], [-12, 9]]), { ...look, sx: 4, sy: 5, lx: 3, ly: 3, blur: 2.4 });
  return F + line([[-1.6, -56], [-1.4 + w * .4, -40], [-2 - w * .5, -22]], 2.6, { color: '#fff', taper: [.2, .4], opacity: .95 }) + shine(-10, -5, 5, 2.4, -20, .95);
};
