// duelBurger(): the towering double cheeseburger both of them claim, on a barrel, with a tiny Nabs on the bun. Coordinates of the 1536 x 1080 frame.
import { BUN, LEAF, TOM, CHZ, SAU, MEAT, INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, seeds, ruffle } from './food_parts.mjs';
import { eye, at } from '../../lib/toon.mjs';
export function tower() { // origin: bottom centre; about 262 wide, 218 high
  const F = new Fig({ contour: 3.6 }), w = 4.6;
  F.part(C([[-112, -46], [-122, -30], [-110, -8], [-70, 1], [0, 3], [70, 1], [110, -8], [122, -30], [112, -46]]), { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, sx: 9, sy: 12, blur: 6, w, over: line([[-104, -20], [-84, -9], [-56, -4]], 7, { color: '#FFF3C8', taper: [.4, .3] }) });
  const patty = (y, x, seed) => F.part(C([[-124, -34], [-131, -16], [-120, -2, 's'], [-98, 8], [-76, 3, 's'], [-50, 12], [-24, 7, 's'], [4, 14], [34, 7, 's'], [62, 11], [84, 2, 's'], [106, 5], [122, -5, 's'], [131, -18], [124, -34]].map(([a, b, c]) => [a + x, b + y, ...(c ? [c] : [])])), { fill: MEAT.f, shade: MEAT.s, shadeOp: .75, glow: MEAT.g, glowOp: .85, sx: 8, sy: 10, blur: 5, lx: 5, ly: 5, w, over: shine(-108 + x, y - 14, 7, 3.6, 28) + shine(-12 + x, y - 2, 8, 3.6, 2, .85) + shine(96 + x, y - 10, 6, 3, -16, .7) });
  const cheese = (y, x, k) => F.part(C([[-126, -14, 'c'], [-130, 0], [-100, 10], [-92, 28 * k], [-78, 40 * k], [-64, 28 * k], [-56, 14], [-14, 13], [24, 15], [36, 34 * k], [50, 48 * k], [66, 34 * k], [72, 15], [104, 9], [130, 0], [126, -14, 'c']].map(([a, b, c]) => [a + x, b + y, ...(c ? [c] : [])])), { fill: CHZ.f, shade: CHZ.s, shadeOp: .7, glow: CHZ.g, glowOp: .85, sx: 5, sy: 7, blur: 4, lx: 4, ly: 4, w, over: line([[-82 + x, y + 14], [-82 + x, y + 24 * k], [-78 + x, y + 31 * k]], 8, { color: '#fff', taper: [.5, .5] }) + line([[45 + x, y + 18], [47 + x, y + 30 * k], [51 + x, y + 38 * k]], 8, { color: '#fff', taper: [.5, .5] }) });
  patty(-34, 3); cheese(-57, -3, 1);
  patty(-72, -5); cheese(-95, 2, .55);
  F.part(C([[-116, -128], [-122, -110], [-100, -98], [-52, -91], [4, -89], [60, -91], [104, -98], [125, -111], [120, -128]]), { fill: TOM.f, shade: TOM.s, glow: TOM.g, sx: 6, sy: 6, blur: 3, lx: 4, ly: 4, w, over: line([[-100, -107], [-78, -101], [-50, -97]], 5.5, { color: '#fff', taper: [.3, .3] }) });
  const L = ruffle({ cx: 3, cy: -138, rx: 128, ry: 21, top: 30, w, cr: 3.2, fw: 3, seed: 5, folds: false, lobes: [[190, 160, 15, 2], [160, 126, 20, 3], [126, 104, 12, 1], [104, 64, 23, 3], [64, 42, 13, 1], [42, 12, 20, 3], [12, -10, 14, 1]] });
  F.edge(L.d).raw(L.art, line([[-52, -117], [-50, -127], [-46, -138]], 4, { taper: [1, .1], peak: .02 }), line([[60, -117], [58, -127], [52, -138]], 4, { taper: [1, .1], peak: .02 }), line([[-92, -128], [-80, -121], [-70, -119]], 5.5, { color: '#F6FFD2', taper: [.3, .3] }));
  const G = new Fig({ contour: 3.6 });
  G.part(C([[-122, -146], [-117, -172], [-92, -198], [-50, -214], [0, -219], [52, -213], [94, -196], [118, -171], [122, -146], [106, -132], [62, -124], [0, -121], [-62, -124], [-106, -132]]), { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, sx: 13, sy: 12, blur: 8, lx: 8, ly: 8, w: 5, detail: soft(`<ellipse cx="12" cy="-196" rx="104" ry="38" fill="${BUN.crown}" opacity=".6"/>`, 12), over: soft('<path d="M-130 -140Q0 -120 130 -140V-110H-130Z" fill="#FFDD8E"/>', 4) +
    seeds([[70, 50, -10], [118, 30, -15], [48, 22, 25], [92, 14, -12], [128, 4, 15], [62, 2, 5]], { a: 115, b: 90, y0: -146, t: .36, L: 12, W: 7.6, w: 2.6 }) + line([[-106, -156], [-98, -178], [-76, -194]], 12, { color: '#fff', taper: [.7, .6] }) });
  F.sub(G, { rot: 3.5, x: 1, y: -28, sx: 1, sy: .86 });
  return F;
}
// Tiny Nabs, drawn at double size with a fat line. Feet on y = 0, about 250 high. He follows the match: head turned to the right, eyes flicking back to the left.
export function tinyNabs() {
  const F = new Fig({ contour: 6, dx: 1.5, dy: 2.5 }), W = { fill: '#FFFDF6', shade: '#A9BFDD', shadeOp: .75, sx: 14, sy: 14, blur: 9, w: 7 }, OR = { fill: '#FF9A6E', shade: '#DE5236', shadeOp: .6, sx: 3, sy: 5, blur: 3, w: 6 };
  for (const [x, m] of [[-26, -1], [26, 1]]) { F.part(tube([[x, -34, 7], [x, -6, 7]]).d, OR); F.part(C([[x - 10 * m, -12], [x + 10 * m, -14], [x + 42 * m, -4], [x + 36 * m, 8], [x + 12 * m, 8], [x - 14 * m, 6]]), OR); }
  F.part(C([[-44, -238], [0, -254], [44, -236], [62, -196], [60, -152], [70, -110], [74, -66], [44, -30], [0, -22], [-46, -30], [-76, -66], [-70, -112], [-58, -154], [-62, -198]]), { ...W, detail: '' });
  F.part(C([[-12, -246, 's'], [-26, -266], [-20, -288, 's'], [-4, -272], [6, -296, 's'], [14, -268], [30, -276, 's'], [18, -246, 's']]), { ...W, w: 6.5 });
  const G = { fill: '#9DB2CC', shade: '#5F789E', glow: '#D3E0EE', shadeOp: .7, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 6.5 };
  F.part(C([[-58, -132], [-40, -106], [-46, -66], [-70, -44], [-90, -60], [-88, -102]]), G); F.part(C([[58, -132], [40, -106], [46, -66], [70, -44], [90, -60], [88, -102]]), G);
  const e = (x, l) => eye(x, -192, 50, 74, { look: [l, .05], pw: .42, ph: .42, line: 6 });
  F.raw(e(-25, -1.1), e(25, 1.1));
  F.raw(line([[-58, -238], [-38, -256], [-16, -244]], 10, { taper: [.4, .5] }), line([[16, -244], [38, -256], [58, -238]], 10, { taper: [.5, .4] }));
  // beak shut on a fry
  F.raw(at(0, -138, 0, 1, cel(tube([[-74, 14, 9], [0, 4, 9], [92, -14, 9]], { cap0: .3, cap1: .3 }).d, { fill: '#FFD04A', shade: '#E8941E', glow: '#FFF0A8', sx: 3, sy: 5, blur: 2, w: 6 })));
  F.raw(cel(C([[-38, -146], [0, -164], [38, -146], [34, -128], [0, -118], [-34, -128]]), { fill: '#FFC02E', shade: '#F0761A', glow: '#FFE88C', sx: 5, sy: 7, blur: 4, w: 6.5, over: shine(-10, -150, 11, 4, -8) }));
  return F;
}
export const duelBurger = ({ nabs = true } = {}) => soft('<ellipse cx="776" cy="832" rx="150" ry="13" fill="#3A1F33" opacity=".5"/>', 6) + `<g transform="translate(768 830) scale(1.07 1.05)">${tower()}</g>` + (nabs ? `<g transform="translate(771 612) scale(.4)">${tinyNabs()}</g>` : '');
// the sparks between their eyes
export function sparks(x = 768, y = 388, s = 1) {
  // two classic bolts, thin at the eye, fat at the star
  const Z = [[-108, 14], [-64, -16], [-66, 1], [-8, -13], [-8, 8], [-59, 20], [-56, 4]], zig = p => { const d = 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/><path d="${d}" fill="#FFD23F"/>`; };
  const star = (r, k, n, o = 0) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = o + i * Math.PI / n, q = i % 2 ? k : r * (i % 4 ? .7 : 1); return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z';
  return `<g transform="translate(${x} ${y}) scale(${s})">` + zig(Z) + zig([[88, 44], [59, 4], [58, 19], [8, -8], [6, 12], [50, 38], [51, 25]]) +
    `<path d="${star(50, 21, 8, -1.45)}" fill="#FFC93C" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/><path d="${star(31, 13, 8, -1.45)}" fill="#FFFDEE"/>` + `</g>`;
}
