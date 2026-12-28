// (copy of faceoff/hands.mjs) White kitchen gloves and the two duelling weapons. m = 1 or -1 mirrors the drawing, the light stays in the upper left.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft } from './ink.mjs';
const GLV = '#FFFDF6', GLV_S = '#A9B4DC', DART = '#6F79AC';
export const gl = (o = {}) => ({ fill: GLV, shade: GLV_S, shadeOp: .75, sx: 8, sy: 10, blur: 6, w: 5, ...o });
const M = m => p => p.map(([x, y, ...r]) => [x * m, y, ...r]);
export function spatula(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, 74, 12], [0, -112, 11]]).d, { fill: '#FF6B57', shade: '#B72F33', glow: '#FFB3A2', sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, w: 5 });
  S.raw(`<circle cx="0" cy="66" r="4" fill="${INK}"/>`);
  S.part(tube([[0, -108, 6.5], [0, -186, 6.5]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  S.part(C([[-28, -178, 's'], [28, -178, 's'], [47, -200], [58, -310, 's'], [-58, -310, 's'], [-47, -200]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 12, sy: 10, blur: 0, shadeOp: .6, w: 5.5,
    over: [-24, 0, 24].map(q => `<rect x="${q - 6}" y="-284" width="12" height="60" rx="6" fill="${INK}"/>`).join('') });
  F.sub(S, { x, y, rot, s });
}
// big steel ladle: bowl at the top, seen a little from its open side, hook at the other end
export function ladle(F, x, y, rot, s = 1, m = 1) {
  const L = new Fig({ contour: 4 }), f = M(m), ST = { fill: '#C9D6E6', shade: '#6F84AE', glow: '#fff', glowOp: .9, sx: 4, sy: 4, lx: 3, ly: 3, blur: 2, w: 5 };
  L.part(tube(f([[0, -40, 8], [0, 66, 8.5], [6, 104, 8], [30, 112, 7.5], [38, 90, 7]])).d, ST);
  L.part(tube(f([[0, 0, 8], [0, -110, 8], [2, -170, 9], [10, -196, 10]])).d, ST);
  L.part(C(f([[-60, -272], [-58, -226], [-26, -186], [22, -176], [70, -192], [98, -232], [100, -276], [60, -290], [-20, -290]])), { fill: '#D5E1EE', shade: '#6F84AE', shadeOp: .75, glow: '#fff', glowOp: .95, sx: 18, sy: 18, lx: 10, ly: 10, blur: 7, w: 5.5, over: line(f([[-42, -244], [-34, -216], [-14, -200]]), 10, { color: '#fff', taper: [.3, .3] }) + line(f([[84, -236], [66, -206], [36, -194]]), 6, { color: '#F3FAFF', taper: [.2, .2], opacity: .8 }) });
  L.part(ellipse(20 * m, -274, 82, 24), { fill: '#7E92B8', shade: '#3F5282', shadeOp: .8, sx: -10, sy: -8, blur: 7, w: 5.5, over: line(f([[-30, -266], [18, -258], [70, -266]]), 7, { color: '#E8F2FC', taper: [.2, .2], opacity: .85 }) });
  F.sub(L, { x, y, rot, s });
}
// fist round a handle, wrist below; tool(F) is drawn between palm and fingers
export function fist(F, x, y, rot, s, m, tool) {
  const H = new Fig({ contour: 4 }), f = M(m);
  H.part(C(f([[-58, -20], [-40, -50], [0, -58], [46, -50], [68, -16], [62, 26], [34, 58], [-26, 58], [-54, 24]])), gl());
  H.part(tube(f([[-36, 66, 17], [0, 74, 21], [36, 66, 17]])).d, gl({ sx: 5, sy: 6, blur: 4 }));
  F.sub(H, { x, y, rot, s }); tool(F);
  const K = new Fig({ contour: 4 });
  for (const q of [[[42, -48, 19], [50, -12, 21], [44, 20, 19]], [[4, -50, 20], [10, -16, 22], [6, 22, 20]], [[-34, -47, 19], [-30, -14, 21], [-32, 18, 19]]]) K.part(tube(f(q)).d, gl({ sx: 6, sy: 7, blur: 4 }));
  K.part(tube(f([[60, 34, 17], [24, 44, 20], [-20, 36, 19]])).d, gl({ sx: 5, sy: 7, blur: 4 }));
  F.sub(K, { x, y, rot, s });
}
// hand laid firmly on the burger: wrist at 0,0, reaching to +x (m = 1). Fingers bend over the bun, thumb props the side.
export function claim(F, x, y, rot, s, m) {
  const H = new Fig({ contour: 4 }), f = M(m), t = q => H.part(tube(f(q), { cap0: 0 }).d, gl({ sx: 6, sy: 9, blur: 5 }));
  t([[64, 30, 23], [92, 66, 23], [124, 84, 22]]);
  t([[104, 20, 20], [150, 34, 23], [184, 62, 21]]);
  t([[112, -8, 21], [166, -6, 24], [208, 26, 22]]);
  t([[94, -34, 21], [146, -48, 24], [194, -28, 22]]);
  const p = f([[0, -26], [28, -48], [72, -62], [112, -50], [130, -14], [124, 24], [96, 48], [60, 52], [26, 42], [0, 26]]);
  H.edge(C(p));
  H.raw(cel(C(p), { fill: GLV, w: 0, detail: soft(`<path d="${C(f([[0, 30], [26, 46], [60, 58], [96, 52]]), false)}" fill="none" stroke="${GLV_S}" stroke-width="16" opacity=".75"/>`, 5) }),
    `<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="${C(f([[0, -26], [28, -48], [74, -62], [96, -58]]), false)}"/><path d="${C(f([[0, 26], [26, 42], [52, 51]]), false)}"/></g>`,
    line(f([[128, -34], [114, -30], [100, -32]]), 5, { taper: [1, .1], peak: .1 }), line(f([[128, 8], [114, 6], [100, 0]]), 5, { taper: [1, .1], peak: .1 }),
    ...[[[40, -26], [66, -34], [88, -34]], [[44, -5], [70, -8], [92, -9]], [[42, 16], [64, 17], [84, 13]]].map(q => line(f(q), 5.5, { color: DART, taper: [.2, .2] })));
  H.part(tube(f([[-4, -36, 16], [-10, 0, 20], [-4, 36, 16]])).d, gl({ sx: 5, sy: 6, blur: 4 }));
  F.sub(H, { x, y, rot, s });
}
