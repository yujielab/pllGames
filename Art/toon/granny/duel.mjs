// Granny Swell from the waist up for the duel poster. Drawn facing LEFT with the tip of her nose at 0,0, mirrored so that she faces RIGHT like faceCuven(); size and framing of toon/faceoff.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, g, put, flipLight, clip, bold } from './ink.mjs';
import { roll, capFig, granEye, mouths, star, G, brow, lashes, SKIN, SKIN_S, SKIN_G, FOAM, YEL, CORAL, FLOWERS, gold } from './head.mjs';
import { wet, APR, FOLD, hibiscus, poncho, pocket, arm } from './body.mjs';
import { claim, fist, spatula } from './duel_hands.mjs';
const rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: '#FFC46E', taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
// further round to the left than head(): the button nose sticks out over the edge of the face, chin pushed forward
export function duelHead(n) {
  const F = new Fig({ contour: 4 }), t = n ? 1 : 0;
  for (const [x, y, r, a] of [[-104, -50, 20, 320]]) roll(F, x, y, r, a, -1);
  F.part(C([[-14, -130], [78, -92], [108, -26], [112, 34], [90, 88], [34, 124], [-30, 134], [-86, 126], [-116, 100], [-118, 72], [-108, 50], [-112, 20], [-104, -14], [-108, -60], [-84, -110]]), { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 16, sy: 16, blur: 11, lx: 12, ly: 12, w: 5.5,
    over: soft(`<ellipse cx="60" cy="42" rx="32" ry="25" fill="#FF6F66" opacity=".8"/>`, 7) + rim([[-110, 78], [-108, 98], [-84, 118], [-40, 128]], 8) });
  // clenched grin that climbs the cheek
  const top = [[-104, 66, 'c'], [-70, 84], [-24, 84], [20, 68], [52, 38, 'c']], m = C([...top, [58, 62], [36, 92], [-8, 112], [-60, 112], [-94, 96]]);
  F.raw(cel(m, { fill: FOAM, shade: '#B9B2CE', sx: 5, sy: 7, blur: 5, w: 5.4, detail: gold([[2, 66, 'c'], [24, 54, 'c'], [32, 96, 'c'], [6, 106, 'c']], [[3, 78], [6, 94, 'c'], [29, 84, 'c'], [26, 62]]), over: line([[-100, 82], [-66, 98], [-22, 99], [22, 84], [56, 52]], 4.6, { color: '#8E86AC', taper: [.4, .4] }) }),
    line([[43, 22], [58, 32], [58, 50]], 7, { taper: [.2, .3] }), line([[-112, 58], [-106, 70], [-96, 72]], 5.5, { taper: [.2, .3] }), line([[-66, 124], [-48, 128], [-30, 126]], 4, { color: '#C2663F' }), star(18, 74, t ? 27 : 17), star(18, 74, t ? 15 : 9, '#FFF3B0'));
  // hair at the ear
  for (const [x, y, r, a] of [[98, 52, 18, 200], [130, 42, 21, 150], [152, 6, 25, 190], [112, 18, 24, 160], [150, -38, 28, 200], [116, -26, 28, 170]]) roll(F, x + 2, y, r, a, 1);
  F.part(ellipse(114, 80, 12, 13), { fill: '#FFF7EC', shade: '#C9A6B8', sx: 4, sy: 5, blur: 3, w: 4.5, over: shine(110, 75, 3.6, 2.6, -20) });
  for (const [x, y, r, a] of [[-84, -84, 18, 300], [84, -82, 22, 190], [48, -96, 19, 200]]) roll(F, x, y, r, a, x < 0 ? -1 : 1, 0);
  F.sub(capFig({ lag: t ? [3, -3] : [0, 0] }), { x: -4, y: 0, rot: -2 }); roll(F, 124, -64, 26, 190, 1);
  // eyes, narrowed to the target
  const N = { w: 82, h: 104, rot: 4, look: [-.75, t ? .35 : .2], pw: .56, ph: .56, li: t ? [.5, .28] : [.42, .12], un: t ? .2 : .08 }, L = { w: 58, h: 92, rot: -3, look: [-.7, t ? .35 : .2], pw: .62, ph: .58, li: t ? [.28, .5] : [.12, .42], un: t ? .2 : .08 };
  F.raw(lashes(-76, -16, L.w, L.h, L.rot, -1, .8), granEye(-76, -16, L.w, L.h, L), lashes(-4, -16, N.w, N.h, N.rot, 1), granEye(-4, -16, N.w, N.h, N));
  const b = t ? 6 : 0; F.raw(brow([[-106, -86 + b * .5], [-82, -80 + b], [-52, -52 + b]], 13), brow([[-34, -54 + b], [8, -86 + b], [52, -96 + b * .4]], 14));
  // nose: the tip of the whole figure
  F.part(C([[-112, 10], [-88, 16], [-78, 36], [-90, 56], [-114, 62], [-138, 52], [-146, 32], [-134, 14]]), { fill: '#FFBD97', shade: '#E8704A', glow: '#FFE3CF', sx: 9, sy: 9, blur: 6, lx: 5, ly: 5, w: 5.2, detail: dab(C([[-150, 24], [-130, 4], [-104, 6], [-88, 20], [-98, 28], [-110, 24], [-122, 32], [-138, 32]]), '#fff'), over: rim([[-142, 40], [-132, 52], [-114, 58]], 6) });
  return F;
}
export const DS = 1.34;
export function duelist(n = 0) {
  const F = new Fig({ contour: 4.5 }), t = n ? 1 : 0;
  // far arm on its way to the burger
  arm(F, [[300, 262, 46], [250, 326, 45], [204, 336, 42], [160, 300, 38]], 40);
  // trunk: one leaning pear, hips far back
  const B = tube([[290, 130, 84], [366, 240, 146], [452, 370, 182], [512, 514, 186], [534, 664, 180]], { cap0: .8, cap1: 0 });
  F.part(B.d, { ...wet, sx: 24, sy: 16, blur: 14, w: 5.5, over: hibiscus(600, 430, 74, 20, '#FFE48A', CORAL) });
  // near arm swings the spatula high behind her
  arm(F, [[500, 236, 46], [590, 292, 45], [676, 262, 43], [694, 164, 40], [652, 84, 36]], 42);
  // apron
  const P = (u, v) => { const a = B.at(u), w = Math.sin(v * Math.PI) * 26; return [a.r[0] + (a.l[0] - a.r[0]) * v + a.tan[0] * w, a.r[1] + (a.l[1] - a.r[1]) * v + a.tan[1] * w]; };
  F.part(C([[...P(.5, -.03), 'c'], P(.5, .3), P(.5, .6), [...P(.5, .8), 'c'], P(.75, .84), [...P(1.05, .8), 'c'], P(1.05, .4), [...P(1.05, -.1), 'c'], P(.8, -.07)]), { ...APR, shadeOp: .62, sx: 18, sy: 14, blur: 12, w: 5.5, over: line([P(.66, .68), P(.78, .73), P(.92, .71)], 7, { color: FOLD }) + line([P(.66, .06), P(.76, .02), P(.9, .03)], 6, { color: FOLD }) });
  { const p = P(.8, .36); F.raw(bold(.55, () => pocket(p[0], p[1] + 6, -6, 2))); }
  // poncho
  poncho(F, { N: [[192, 158], [220, 172], [268, 170], [322, 142], [352, 104]], H: [[176, 262], [232, 356], [352, 400], [486, 372], [588, 250 - t * 6]], Bu: [[-22, 6], [-18, 14], [0, 14], [20, 8], [30, -30]], n: 23, h: 38, k: 1.25, sway: t ? [-.1, .16] : 0 });
  F.sub(fistTool(t), {}); 
  put(F, 1, () => duelHead(n), { x: 192 + t * 3, y: -22 + t * 3, rot: 3, s: DS });
  { const H = new Fig(); claim(H, 172, 276, 16, .7, -1); F.sub(H); }
  return F;
}
function fistTool(t) { const A = new Fig(); fist(A, 640, 22 - t * 2, -8 - t * 5, 1, -1, f => spatula(f, 640, 22 - t * 2, -14 - t * 5, 1)); return A; }
export const grannyDuel = (n = 0) => g({ sx: -1, sy: 1 }, flipLight(() => duelist(n).toString()));
