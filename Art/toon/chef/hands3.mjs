// (copy of chef/hands.mjs with weighted ink) White kitchen gloves for the chef. Wrist at (0,0), hand points up unless noted.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube } from './ink.mjs';
import { union } from './parts2.mjs';
export const GLOVE = { fill: '#FFFEFA', shade: '#8FA6D6', shadeOp: 0.62, sx: 7, sy: 8, blur: 5 };
export const cuff = (r = 27) => tube([[-r, 0, 14], [0, 5, 15], [r, 0, 14]], { cap0: 0.9, cap1: 0.9 }).d;
const darts = l => l.map(p => line(p, 4.4)).join('');
// one seamless glove: the ink edge of the whole group first, then the paint without inner lines
function glove(F, shapes, o = {}) { const d = union(...shapes); F.edge(d, 5.6); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="9.5" stroke-linejoin="round"/>`, cel(d, { ...GLOVE, ...o, w: 0 })); return F; }
const T = p => tube(p).d;
// cupped behind an ear that sits to the right of it: palm forward, fingertips curl towards the ear
export function cupHand() {
  const F = new Fig({ contour: 3.4 });
  glove(F, [T([[-20, -58, 16], [-54, -94, 16.5], [-62, -134, 15.5]]), T([[-6, -74, 17], [-26, -130, 17], [-20, -176, 15.5]]), T([[14, -70, 17], [12, -124, 17], [28, -166, 15.5]]), T([[16, -30, 18], [48, -38, 16], [74, -62, 14.5]]),
    [[-26, -6], [-42, -40], [-36, -80], [-4, -96], [28, -84], [36, -44], [26, -6]]]);
  F.raw(line([[-34, -98], [-28, -84], [-19, -75]], 4.6), line([[-4, -118], [-5, -98], [-1, -82]], 4.6), line([[36, -60], [14, -56], [0, -40], [2, -22]], 4.6, { taper: [0.9, 0.05], peak: 0.1 }));
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// resting on a ledge, y = 0 is the edge: back of the hand on top, three fingers draped over the front, thumb to the left. Wrist at (14,-58), arm comes from above.
export function ledgeHand() {
  const F = new Fig({ contour: 3.4 });
  glove(F, [[[-40, -8], [-44, -36], [-22, -62], [14, -70], [48, -56], [56, -22], [48, 6], [-30, 8]], T([[-26, -32, 19], [-56, -20, 18], [-76, -5, 16.5]])], { sx: 5, sy: 6 });
  for (const [x, l, r] of [[39, 34, 2], [6, 42, 0], [-27, 36, -2]]) { const t = tube([[x, -16, 16], [x + r, 6, 17.5], [x + r * 1.5, l, 16.5]], { cap0: 0.6 }); F.part(t.d, { ...GLOVE, sx: 4, sy: 5, blur: 4, w: 4.8, contour: 0, ink: C([[x - 16.5, -10], [x - 17 + r, 8], [x - 14 + r * 1.5, l + 9], [x + r * 1.5, l + 17], [x + 14 + r * 1.5, l + 9], [x + 17 + r, 8], [x + 16.5, -10]], false) }); F.edge(t.d, 4.6); }
  F.raw(darts([[[-10, -52], [-14, -42], [-16, -30]], [[12, -54], [11, -43], [10, -31]], [[33, -50], [36, -40], [37, -29]]]));
  return F;
}
// waiter's hand: palm up under a plate whose foot sits at (0,-92). Draw the plate between base and thumb.
export function trayHand(load = '') {
  const F = new Fig({ contour: 3.4 });
  glove(F, [T([[-16, -44, 17], [-50, -58, 16], [-78, -86, 15.5]]), T([[-6, -52, 17], [-22, -76, 16.5], [-34, -98, 15]]), T([[12, -50, 17], [18, -76, 16.5], [22, -100, 15]]),
    [[-72, -92], [-34, -102], [0, -98], [0, -50], [-50, -58]], [[-26, -6], [-40, -34], [-46, -70], [-20, -96], [14, -96], [40, -78], [40, -34], [26, -6]]]);
  F.raw(line([[-38, -86], [-34, -74], [-26, -64]], 4.4), line([[2, -90], [3, -76], [6, -66]], 4.4));
  F.sub(load);
  const th = tube([[20, -30, 17], [54, -48, 16], [74, -84, 14.5]]);
  F.part(th.d, { ...GLOVE, sx: 4, sy: 5, blur: 4, w: 5, ink: C([[22, -48], [40, -58], [56, -74], [62, -94], [76, -100], [89, -86], [80, -58], [60, -32], [34, -14]], false) });
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// plate with the open bottom half of a burger. Origin: foot of the plate.
export function bunPlate() {
  const F = new Fig({ contour: 3.6 });
  F.part(C([[-116, -22], [-60, -32], [60, -32], [116, -22], [104, -8], [58, 4], [0, 7], [-58, 4], [-104, -8]]), { fill: '#FFFEFA', shade: '#8FA6D6', sx: 8, sy: 8, blur: 5, w: 5, over: line([[-106, -14], [-50, -3], [0, 0], [52, -3], [106, -14]], 5, { color: '#2F86D6', taper: [0.3, 0.3] }) });
  F.part(C([[-74, -70], [0, -62], [74, -70], [86, -44], [68, -20], [0, -10], [-68, -20], [-86, -44]]), { fill: '#F6A83C', shade: '#C9561A', glow: '#FFE08A', sx: 9, sy: 12, blur: 7, w: 5, over: line([[-68, -48], [-58, -34], [-40, -26]], 6, { color: '#FFE9A8', taper: [0.2, 0.2] }) });
  F.part(ellipse(0, -72, 76, 21), { fill: '#D98A3E', w: 5, detail: dab(ellipse(-1, -73, 65, 15), '#FFE9B8') + dab(ellipse(-12, -76, 40, 7), '#FFF6DC') });
  return F;
}
