// White kitchen gloves, wrist at (0,0) and hand pointing up unless noted. About 110 tall.
import { INK, C, cel, Fig, line, dab, ellipse, poly, sample, tube, sw, shine, uid, LW } from './ink.mjs'; import * as H from '../../lib/hands.mjs';
export const GLOVE = { fill: '#FFFEFA', shade: '#8FA6D6', shadeOp: .62, sx: 7, sy: 8, blur: 5 };
const wind = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a < 0 ? p.slice().reverse() : p; };
const toPts = s => typeof s === 'string' ? s.slice(1, -1).split('L').map(q => q.split(',').map(Number)) : sample(s, true, 3);
export const union = (...s) => s.map(q => poly(wind(toPts(q)))).join('');
export function fused(F, shapes, o = GLOVE, w = 5) { const d = union(...shapes); F.edge(d, w * .5 + 3.4); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(w * 2 - 1)}" stroke-linejoin="round"/>`, cel(d, { ...o, w: 0 })); return F; }
export const cuff = (r = 28) => tube([[-r, 0, 15], [0, 5, 16], [r, 0, 15]], { cap0: .9, cap1: .9 }).d;
const T = p => tube(p).d, circ = (x, y, r) => Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]);
export function openTube(t, a, b = a, startCap = 0) { const p = toPts(t.d), arcs = startCap ? p.slice(-17) : [], body = startCap ? p.slice(0, -17) : p;
  return poly(startCap === 1 ? [...arcs.slice(a), ...body.slice(0, body.length - b)] : body.slice(a, body.length - b), false); }
const PALM = [[-24, -10], [-40, -44], [-30, -82], [8, -94], [38, -76], [40, -36], [24, -8]];
// fist round a bar (markup, drawn between palm and fingers)
export function fist(bar = '') {
  const F = new Fig({ contour: 3.4 }), fg = [[-34, 15, -24], [-61, 16, -29], [-88, 16, -26]];
  fused(F, [[[-14, -8], [-20, -40], [-26, -78], [-4, -94], [30, -90], [42, -48], [26, -8]], ...fg.map(([y, w]) => circ(33, y - 3, w + 2))]);
  F.raw(bar);
  for (const [y, w, l] of fg) { const t = tube([[34, y - 3, w], [6, y - 6, w], [l, y + 1, w * .95]]); F.part(t.d, { ...GLOVE, sx: 3, sy: 5, blur: 3, shadeOp: .5, w: 4.6, contour: 0, ink: openTube(t, 4, 4, 2) }); F.edge(t.d, 4.6); }
  F.part(T([[-24, -44, 15], [-44, -76, 15], [-30, -110, 15]]), { ...GLOVE, sx: 4, sy: 5, blur: 3, w: 4.6 });
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// a raised fist: three fingers rolled in, the thumb across them. It is the hand that holds the spatula, without the spatula (thumb to the left; for a hand on the left side of the picture mirror it)
export const pump = () => new Fig({ contour: 0 }).sub(H.grip('', { handle: null, tilt: 6, k: LW.k / .94, light: -1 }), { s: .94 });
// open hand flung up, back of the glove with darts, thumb to the left
export function openHand() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [T([[24, -52, 16], [58, -84, 16], [92, -100, 16]]), T([[12, -72, 17], [32, -116, 17], [58, -146, 17]]), T([[-10, -74, 17], [-14, -124, 17], [-4, -164, 17]]), T([[-20, -34, 18], [-56, -54, 17], [-80, -88, 17]]), PALM]);
  F.raw(line([[-12, -38], [-9, -52], [-8, -66]], 5), line([[6, -36], [10, -50], [14, -64]], 5), line([[22, -30], [28, -42], [34, -52]], 5));
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// slapped flat on a ledge at y = 0: back of the hand on top, three fingers draped over the front, thumb to the left
export function ledgeHand() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [[[-40, -8], [-44, -36], [-22, -62], [14, -70], [48, -56], [56, -22], [48, 6], [-30, 8]], T([[-26, -32, 19], [-56, -20, 18], [-76, -5, 17]])], { ...GLOVE, sx: 5, sy: 6 });
  for (const [x, l, r] of [[39, 34, 2], [6, 42, 0], [-27, 36, -2]]) { const t = tube([[x, -16, 16], [x + r, 6, 17.5], [x + r * 1.5, l, 16.5]], { cap0: .6 }); F.part(t.d, { ...GLOVE, sx: 4, sy: 5, blur: 4, w: 4.8, contour: 0, ink: C([[x - 16.5, -10], [x - 17 + r, 8], [x - 14 + r * 1.5, l + 9], [x + r * 1.5, l + 17], [x + 14 + r * 1.5, l + 9], [x + 17 + r, 8], [x + 16.5, -10]], false) }); F.edge(t.d, 4.6); }
  F.raw(line([[-10, -52], [-14, -42], [-16, -30]], 5), line([[12, -54], [11, -43], [10, -31]], 5), line([[33, -50], [36, -40], [37, -29]], 5));
  return F;
}
// YOU! Foreshortened: the index finger comes straight at us, a little down to the left. Origin = left part of the fingertip; the wrist is behind, up and to the right.
export function pointYou() {
  const F = new Fig({ contour: 3.6 });
  F.part(tube([[44, -74, 15], [80, -58, 17], [100, -24, 15]], { cap0: .9, cap1: .9 }).d, { ...GLOVE, w: 5 });
  fused(F, [[[6, -34], [28, -62], [64, -60], [92, -34], [96, 6], [80, 44], [48, 60], [16, 40]]]);
  // three fingers curled away underneath, each a little shorter
  for (const [x, y, w, r] of [[56, 74, 17, 15], [50, 50, 24, 17], [46, 22, 30, 18.5]]) { const t = tube([[x + w + 4, y - 10, r - 2], [x + w * .3, y + 1, r], [x - w, y + 4, r]]); F.part(t.d, { ...GLOVE, sx: 5, sy: 7, blur: 4, w: 4.8 }); }
  // thumb cocked up
  F.part(tube([[60, -22, 18], [58, -58, 17], [34, -92, 17.5]]).d, { ...GLOVE, sx: 5, sy: 5, blur: 4, w: 4.8, ink: C([[42, -30], [40, -54], [22, -78], [18, -98], [33, -110], [50, -102], [70, -74], [78, -52], [79, -38]], false) });
  // the finger itself: one joint and a big round tip nearly in line with our eye
  F.part(ellipse(31, -9, 33, 34), { ...GLOVE, sx: 6, sy: 9, blur: 5, w: 5 });
  F.part(ellipse(8, 6, 37, 38), { fill: '#fff', shade: GLOVE.shade, shadeOp: .7, sx: 11, sy: 13, blur: 8, w: 5.5, over: shine(-8, -11, 10, 7, -35, 1) });
  return F;
}
// THERE! Side view, wrist at (0,0), the hand reaches to +x. Long index finger that swells towards us, thumb cocked, three fingers curled into the palm.
export function pointOut() {
  const F = new Fig({ contour: 3.6 });
  F.part(T([[40, -28, 16], [62, -58, 17], [88, -78, 16.5]]), { ...GLOVE, sx: 4, sy: 5, blur: 3, w: 4.8 });
  fused(F, [[[-6, -24], [24, -44], [66, -44], [94, -24], [98, 10], [84, 38], [50, 46], [18, 36], [-6, 22]], T([[60, -20, 19], [112, -22, 19], [160, -20, 22.5], [188, -16, 23]])]);
  for (const [x, y, l] of [[84, 14, 50], [74, 38, 46], [58, 58, 38]]) { const t = tube([[x, y - 6, 15], [x + 6, y + 6, 17], [x - l * .55, y + 10, 15.5]]); F.part(t.d, { ...GLOVE, sx: 4, sy: 5, blur: 3, w: 4.8 }); }
  F.raw(line([[30, -22], [44, -26], [58, -24]], 5), line([[28, -4], [42, -6], [56, -3]], 5), line([[28, 14], [40, 14], [50, 18]], 5), line([[150, -33], [168, -34], [182, -29]], 4, { color: '#8FA6D6' }));
  F.part(tube([[2, -28, 15], [-5, 0, 16], [2, 28, 15]], { cap0: .9, cap1: .9 }).d, { ...GLOVE, w: 5 });
  return F;
}
// leaning on the sill: the finger ends stand on y = 0, nothing hangs below
export function sillHand() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [[[-42, -26], [-40, -56], [-16, -82], [18, -88], [50, -74], [60, -40], [52, -14], [-32, -14]], T([[-24, -48, 19], [-56, -34, 18], [-76, -17, 16.5]])], { ...GLOVE, sx: 5, sy: 6 });
  for (const x of [41, 7, -27]) { const t = tube([[x, -38, 16], [x, -24, 17.5], [x, -16, 17]], { cap0: .6 }); F.part(t.d, { ...GLOVE, sx: 4, sy: 5, blur: 4, w: 4.8, contour: 0, ink: C([[x - 16.5, -36], [x - 17.5, -20], [x - 13, -5], [x, 1], [x + 13, -5], [x + 17.5, -20], [x + 16.5, -36]], false) }); F.edge(t.d, 4.6); }
  F.raw(line([[-8, -72], [-12, -62], [-13, -50]], 5), line([[13, -74], [12, -63], [11, -51]], 5), line([[34, -70], [37, -60], [38, -49]], 5));
  return F;
}
// waiter's hand: arm from below, finger ends spread under a round plate. load (markup, standing on 0,0) sits on the plate
export function plateHand(load = '') {
  const F = new Fig({ contour: 3.4 });
  fused(F, [[[-26, -6], [-40, -34], [-34, -58], [34, -58], [42, -32], [24, -6]], T([[-26, -40, 15], [-54, -60, 15], [-66, -78, 14]]), T([[28, -40, 15], [56, -60, 15], [70, -78, 14]]), T([[0, -40, 16], [0, -74, 16]])]);
  F.raw(line([[-12, -50], [-14, -40], [-12, -28]], 5), line([[10, -50], [12, -40], [10, -28]], 5));
  F.part(C([[-124, -96, 's'], [-84, -72], [0, -64], [84, -72], [124, -96, 's'], [0, -108]]), { fill: '#FFFDF6', shade: '#8FA6D6', sx: 8, sy: 9, blur: 5, w: 5 });
  F.part(ellipse(0, -98, 124, 17), { fill: '#FFFDF6', shade: '#8FA6D6', shadeOp: .4, sx: 6, sy: 4, blur: 4, w: 5, over: `<ellipse cx="0" cy="-98" rx="106" ry="11" fill="none" stroke="#2F86D6" stroke-width="5"/>` });
  F.raw(`<g transform="translate(0 -92)">${load}</g>`);
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// the fist of the cast (lib/hands.mjs) closed round something that runs through the whole picture, e.g. her wrung hair: R = a Fig drawn in the coordinates of the figure, where it is painted already; here it only runs on over the palm and the cuff.
// middle of the grip = [x, y]; the thing has to run straight through it, leaning `lean` degrees, and 47 s further on both sides; rot = the arm. Returns where the wrist is.
export function clasp(F, R, { x, y, lean, rot, s, u = 1 }) {
  const a = rot * Math.PI / 180, wx = x - 74 * s * Math.sin(a), wy = y + 74 * s * Math.cos(a), id = uid('cl');
  const own = `<clipPath id="${id}"><path d="M-900-44H900V900H-900Z"/></clipPath><g clip-path="url(#${id})"><g transform="rotate(${rot - lean}) translate(0 74) scale(${1 / s}) rotate(${-rot}) translate(${-wx} ${-wy})">${R.body.join('')}</g></g>`;
  F.sub(H.grip(own, { tilt: lean - rot, handle: null, k: u / s }), { x: wx, y: wy, rot, s }); return [wx, wy];
}
