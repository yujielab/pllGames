// Hands only Minnow needs. White kitchen gloves; wrist at (0,0), hand points up unless noted.
import { C, Fig, line, tube, poly, INK, sample } from './ink.mjs';
import { fused, GLOVE, cuff } from './gloves.mjs';
const T = p => tube(p).d;
// back of the hand laid over a giggling mouth: fingers reach to the upper right, thumb under the chin
export function giggleHand() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [T([[10, -78, 17], [18, -122, 17], [38, -158, 16]]), T([[-12, -78, 17], [-14, -128, 17], [-2, -170, 16]]), T([[-32, -66, 16.5], [-42, -110, 16.5], [-38, -148, 15.5]]), T([[22, -34, 18], [54, -50, 17], [74, -80, 16]]), [[-24, -8], [-44, -42], [-42, -84], [-8, -98], [28, -84], [40, -44], [24, -8]]]);
  F.raw(line([[-24, -122], [-26, -100], [-24, -88]], 4.4), line([[4, -118], [2, -100], [3, -86]], 4.4), line([[-22, -56], [-20, -44], [-15, -32]], 5), line([[0, -58], [1, -45], [2, -32]], 5), line([[20, -52], [19, -42], [16, -31]], 5));
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// cupped beside a calling mouth: palm to us, thumb towards the face (right)
export function cupHand() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [T([[-20, -58, 16], [-54, -94, 16.5], [-62, -134, 15.5]]), T([[-6, -74, 17], [-26, -130, 17], [-20, -176, 15.5]]), T([[14, -70, 17], [12, -124, 17], [28, -166, 15.5]]), T([[16, -30, 18], [48, -38, 16], [74, -62, 14.5]]), [[-26, -6], [-42, -40], [-36, -80], [-4, -96], [28, -84], [36, -44], [26, -6]]]);
  F.raw(line([[-34, -98], [-28, -84], [-19, -75]], 4.6), line([[-4, -118], [-5, -98], [-1, -82]], 4.6), line([[36, -60], [14, -56], [0, -40], [2, -22]], 4.6, { taper: [.9, .05], peak: .1 }));
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
