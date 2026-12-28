// Parts for the two victory dances: boots, spatula, ladle, fist, trophy hand, motion lines.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, at } from './toon.mjs';
const YEL = '#FFC93C', YEL_S = '#D97A17', GLV = '#FFFDF6', GLV_S = '#A9B4DC', CORAL = '#FF6B57';
export const gl = (o = {}) => ({ fill: GLV, shade: GLV_S, shadeOp: .75, sx: 8, sy: 10, blur: 6, w: 5, ...o });
const rub = (o = {}) => ({ fill: YEL, shade: YEL_S, shadeOp: .7, glow: '#FFF3B0', glowOp: .9, sx: 14, sy: 16, lx: 9, ly: 10, blur: 8, w: 5.5, ...o });
const cuffB = (B, d) => B.part(d, { fill: '#FFDB6B', shade: YEL_S, shadeOp: .6, sx: 8, sy: 8, blur: 5, w: 5 });
export function bootAir(F, x, y, rot, s = 1) {
  const B = new Fig({ contour: 4 });
  B.part(C([[-46, -132], [46, -132], [48, -84], [84, -84], [138, -62], [152, -26], [140, -2, 's'], [-46, -2, 's'], [-58, -24], [-46, -70]]), rub({ detail: dab(poly([[-80, -16], [170, -16], [170, 20], [-80, 20]]), '#F09A22'),
    over: `<path d="M-70 -17H170" stroke="${INK}" stroke-width="3.5"/>` + line([[46, -86], [34, -74], [18, -70]], 4, { color: '#B5630F' }) + shine(98, -62, 20, 8, 18) + shine(-28, -92, 5, 20, 2, .7) }));
  cuffB(B, C([[-54, -146], [0, -152], [54, -146], [56, -120], [0, -114], [-56, -120]]));
  F.sub(B, { x, y, rot, s });
}
// boot on tiptoe: the ball of the foot is flat on y = 0 (x -8..112), the heel is high at the left
export function bootTip(F, x, y, s = 1) {
  const B = new Fig({ contour: 4 });
  B.part(C([[-96, -232], [-2, -240], [2, -186], [16, -132], [70, -112], [116, -76], [134, -34], [130, -2, 's'], [34, 0], [2, -8], [-32, -52], [-62, -112], [-98, -148, 's'], [-104, -186]]), rub({ detail: dab(C([[-140, -160], [-88, -160], [-50, -108], [-20, -62], [8, -24], [44, -16], [160, -16], [160, 30], [-60, 30], [-160, -60]]), '#F09A22'),
    over: line([[-100, -164], [-82, -152], [-50, -108], [-20, -62], [8, -24], [50, -16], [140, -17]], 3.6, { taper: [1, 1] }) + line([[36, -122], [22, -106], [0, -100]], 4, { color: '#B5630F' }) + line([[4, -52], [20, -64], [36, -60]], 4, { color: '#B5630F' }) + shine(88, -78, 20, 8, 32) + shine(-72, -190, 5, 18, 2, .7) }));
  cuffB(B, C([[-108, -248], [-50, -258], [4, -254], [10, -226], [-44, -220], [-104, -218]]));
  F.sub(B, { x, y, s });
}
export function spinSpatula(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, 50, 11], [0, -122, 10]]).d, { fill: CORAL, shade: '#B72F33', glow: '#FFB3A2', sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, w: 5 });
  S.part(tube([[0, -118, 6], [0, -206, 6]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  S.part(C([[-28, -196, 's'], [28, -196, 's'], [46, -218], [56, -326, 's'], [-56, -326, 's'], [-46, -218]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 12, sy: 10, blur: 0, shadeOp: .6, w: 5.5,
    over: [-24, 0, 24].map(q => `<rect x="${q - 6}" y="-298" width="12" height="58" rx="6" fill="${INK}"/>`).join('') });
  F.sub(S, { x, y, rot, s });
}
// fist round a handle: wrist below at (0, 62), three fingers curl over the handle, thumb locks them from below. tool(F) draws the thing it holds.
export function fist(F, x, y, rot, s, toolRot, tool = spinSpatula) {
  const H = new Fig({ contour: 4 });
  H.part(tube([[-34, 66, 17], [0, 74, 21], [34, 66, 17]]).d, gl({ sx: 5, sy: 6, blur: 4 }));
  H.part(C([[-58, -20], [-40, -50], [0, -58], [46, -50], [68, -16], [62, 26], [34, 58], [-26, 58], [-54, 24]]), gl());
  F.sub(H, { x, y, rot, s });
  tool(F, x, y, toolRot, s);
  const K = new Fig({ contour: 4 });
  for (const q of [[[42, -44, 19], [50, -12, 21], [44, 20, 19]], [[4, -54, 20], [10, -16, 22], [6, 22, 20]], [[-34, -48, 19], [-30, -14, 21], [-32, 18, 19]]]) K.part(tube(q).d, gl({ sx: 6, sy: 7, blur: 4 }));
  K.part(tube([[60, 34, 17], [24, 44, 20], [-20, 36, 19]]).d, gl({ sx: 5, sy: 7, blur: 4 }));
  F.sub(K, { x, y, rot, s });
}
// flat palm lifted to the sky with something on it: wrist at the origin, arm from below, load stands on y = -72
export function trophyHand(F, x, y, rot, s, load) {
  const H = new Fig({ contour: 4 }), f = q => H.part(tube(q, { cap0: 0 }).d, gl({ sx: 6, sy: 8, blur: 5 }));
  f([[40, -52, 19], [92, -74, 21], [122, -116, 20]]); f([[44, -44, 19], [112, -56, 22], [152, -92, 21]]);
  H.raw(at(6, -66, 0, 1, load));
  // palm, near finger and thumb are one outline; the thumb hugs the bun on the left
  const palm = [[-31, 0], [-46, -26], [-88, -44], [-126, -72], [-146, -112], [-144, -146], [-124, -160], [-106, -146], [-104, -112], [-84, -86], [-44, -74], [20, -70], [70, -62], [112, -62], [144, -78], [162, -62], [148, -34], [104, -18], [60, -14], [33, 2]];
  H.edge(C(palm)); H.raw(cel(C(palm), gl({ sx: 7, sy: 11 })), line([[-84, -86], [-66, -74], [-48, -68]], 5, { taper: [1, .1], peak: .1 }));
  H.raw(line([[60, -38], [84, -36], [106, -42]], 4, { color: '#8F98C4' }), line([[-26, -40], [-8, -35], [12, -39]], 4, { color: '#8F98C4' }));
  H.part(tube([[-34, 0, 17], [0, 9, 21], [36, 0, 17]]).d, gl({ sx: 5, sy: 6, blur: 4 }));
  F.sub(H, { x, y, rot, s });
}
const sweep = (cx, cy, r, a0, a1, w = 8) => line(Array.from({ length: 9 }, (_, i) => { const a = (a0 + (a1 - a0) * i / 8) * Math.PI / 180; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; }), w, { taper: [.05, .4], peak: .7 });
export const arcs = (cx, cy, list) => list.map(q => sweep(cx, cy, ...q)).join('');
export const wag = () => arcs(-220, -440, [[250, 252, 226, 9], [292, 246, 228, 7], [262, 200, 184, 8]]);
export const sparkle = (x, y, s = 1) => at(x, y, 0, s, [[-150, 0], [-60, 30], [0, 70], [40, 130]].map(() => '').join(''));
