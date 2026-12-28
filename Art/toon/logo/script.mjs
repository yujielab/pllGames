// script.mjs: the hand-lettered brush script "Cuven". Every stroke is a spine with brush pressure, laid on a wave-shaped baseline.
import { spline, field, contour } from './brush.mjs';
// flat drawing: baseline y = 0, x-height about 235, [x, y, half width]
const S = {
  C: [[286, -318, 26], [334, -340, 39], [340, -424, 35], [254, -486, 29], [138, -444, 40], [48, -308, 53], [44, -150, 57], [112, -28, 46], [216, 8, 29], [318, -34, 18], [396, -110, 14], [430, -150, 13]],
  u1: [[398, -188, 12], [432, -228, 26], [456, -190, 40], [448, -90, 43], [484, -10, 31], [544, -22, 18], [588, -100, 14]],
  u2: [[594, -236, 28], [610, -190, 40], [602, -90, 43], [638, -10, 31], [690, -36, 17], [724, -126, 14], [742, -188, 16]],
  v1: [[734, -182, 15], [764, -228, 30], [808, -192, 43], [842, -96, 42], [868, -8, 25]],
  v2: [[866, -8, 24], [908, -72, 17], [944, -152, 17], [950, -228, 25], [916, -250, 23]],
  v3: [[954, -210, 13], [990, -164, 12], [1040, -156, 12], [1076, -172, 11]],
  e: [[1034, -100, 13], [1112, -124, 15], [1168, -186, 21], [1142, -242, 28], [1082, -230, 37], [1036, -140, 47], [1052, -44, 43], [1116, 0, 29], [1184, -44, 17], [1222, -120, 14], [1242, -180, 15]],
  n1: [[1232, -190, 16], [1264, -230, 30], [1282, -180, 41], [1272, -84, 43], [1262, -8, 36]],
  n2: [[1278, -84, 14], [1318, -178, 17], [1376, -232, 30], [1422, -188, 43], [1416, -90, 44], [1452, -4, 33], [1524, -8, 21], [1592, -80, 17], [1614, -162, 23]],
};
// the wave: position and lean of the baseline, plus a little growth, so the letters dance but stay connected
const B = x => 30 * Math.sin((x + 60) / 215) - 0.055 * (x - 700);
const slope = x => (B(x + 1) - B(x - 1)) / 2;
export const wave = ([x, y, w, ...r]) => {
  const a = Math.atan(slope(x)) * 0.85, k = 1 + 0.075 * Math.cos((x - 530) / 122);
  return [x - 810 + Math.sin(a) * -y * k + (-y) * 0.1, B(x) + y * k * Math.cos(a), w, ...r];
};
export const strokes = Object.fromEntries(Object.entries(S).map(([k, p]) => [k, spline(p.map(wave))]));
export const F = field(Object.values(strokes));
export const face = contour(F, 0, { minHole: 60 });
