// What the lesson needs: the glove that shows where to put a finger, and the dark plate with a round window for the light on one control.
import { C, Fig, line, tube, uid } from '../../lib/toon.mjs';
import { fused, GLOVE, openTube } from '../rivals/hands.mjs';
const T = p => tube(p).d;

/** Back of a right glove, index finger stretched upwards, the others curled in. Origin = tip of the finger. i = 0 above the glass, 1 pressing. */
export function guide(i) {
  const F = new Fig({ contour: 3.6 }), p = i ? 1 : 0, g = { ...GLOVE, sx: 6, sy: 8, blur: 5 }, y = v => v - 16 * p;   // pressing: the finger gets shorter and its tip wider
  F.part(tube([[-34, y(214), 16], [14, y(224), 17], [62, y(210), 16]], { cap0: .9, cap1: .9 }).d, { ...g, w: 5.2 });                                     // rolled cuff
  fused(F, [
    [[-26, y(206)], [-44, y(168)], [-40, y(128)], [-8, y(108)], [44, y(112)], [78, y(138)], [76, y(176)], [56, y(206)]],
    T([[2, y(140), 20], [-2, y(84), 19.5], [0, 20, 19 + 2.5 * p]]),
    T([[-24, y(174), 19], [-60, y(150), 18], [-78, y(114), 17]]),
  ], g, 5.2);
  // three curled fingers beside it, each a little shorter
  for (const [x, top, r, end] of [[36, 92, 17.5, 150], [64, 104, 16.5, 156], [87, 122, 15, 162]]) {
    const t = tube([[x - 5, y(end), r], [x + 1, y((top + end) / 2), r * 1.04], [x - 1, y(top), r]]);
    F.part(t.d, { ...g, sx: 4, sy: 5, blur: 3.5, w: 4.8, contour: 0, ink: openTube(t, 5, 5, 2) }); F.edge(t.d, 4.8);
  }
  F.raw(line([[-6, y(196)], [-7, y(182)], [-4, y(168)]], 5), line([[18, y(198)], [19, y(184)], [22, y(172)]], 5), line([[42, y(196)], [45, y(184)], [48, y(174)]], 5));
  if (p) for (const [a, b] of [[-62, 0], [-30, 1], [30, 1], [62, 0]]) { const s = Math.sin(a * Math.PI / 180), c = -Math.cos(a * Math.PI / 180); F.raw(line([[s * 40, 18 + c * 40], [s * (62 + 8 * b), 18 + c * (62 + 8 * b)]], 6.4, { taper: [.35, .85] })); }
  return F;
}
/** A plate of evening blue, 512 wide, with a soft round window of radius 128 in the middle. The game puts plain strips of the same colour around it. */
export function iris() {
  const id = uid('ir'), stop = (r, o) => `<stop offset="${r / 362}" stop-color="#0B2547" stop-opacity="${o}"/>`;
  return `<defs><radialGradient id="${id}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="362">${stop(0, 0) + stop(112, 0) + stop(122, .12) + stop(132, .45) + stop(144, .56) + stop(176, .6) + stop(362, .6)}</radialGradient></defs><rect x="-256" y="-256" width="512" height="512" fill="url(#${id})"/>`;
}
