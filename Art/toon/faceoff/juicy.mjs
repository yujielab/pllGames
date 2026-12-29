// The burger both cooks lay claim to, alone, juicy and round, in the food colours of the kitchen (caramel patties on golden lace). 0,0 = the middle of its lower edge; about 270 wide, 225 high.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, seeds, ruffle, CHZ, TOM } from './food_parts.mjs';
const BUN = { fill: '#F9AA3A', shade: '#C4561A', shadeOp: .75, glow: '#FFE491', glowOp: .9 }, w = 5;
export function juicy() {
  const F = new Fig({ contour: 3.8 });
  // lower half of the bun
  F.part(C([[-112, -44], [-129, -30], [-121, -9], [-76, 2], [0, 5], [76, 2], [121, -9], [129, -30], [112, -44]]), { ...BUN, sx: 9, sy: 12, blur: 6, lx: 6, ly: 6, w, over: line([[-112, -20], [-92, -9], [-62, -4]], 7, { color: '#fff', taper: [.35, .3] }) });
  // patties: thick, caramel brown, a golden crispy edge below; cheese: broad sheets that melt over them
  const patty = (y, x) => { const m = p => p.map(([a, b, c]) => [a + x, b + y, ...(c ? [c] : [])]), low = [[-129, -8], [-119, 3, 's'], [-98, 11], [-76, 6, 's'], [-50, 15], [-24, 9, 's'], [4, 17], [34, 9, 's'], [62, 14], [84, 5, 's'], [106, 8], [121, 0, 's'], [130, -12]];
    F.part(C(m([[-122, -33], [-132, -18], ...low, [132, -20], [122, -33]])), { fill: '#A5491C', shade: '#4A1712', shadeOp: .8, glow: '#E8944A', glowOp: .9, sx: 9, sy: 10, blur: 6, lx: 6, ly: 7, w, detail: line(m(low.map(([a, b]) => [a, b - 3])), 9, { color: '#F0A03C', taper: [.5, .5] }) + soft(line(m([[-108, -6], [-60, -2], [0, 0], [60, -3], [110, -9]]), 9, { color: '#7A2E14', taper: [.3, .3], opacity: .7 }), 3), over: line(m([[-120, -20], [-112, -11], [-98, -6]]), 7, { color: '#fff', taper: [.4, .3] }) + shine(-10 + x, y - 5, 10, 4, 2, .95) + shine(74 + x, y - 9, 6, 3, -10, .85) }); };
  const cheese = (y, x, k) => F.part(C([[-127, -15, 'c'], [-132, 0], [-102, 10], [-94, 26 * k], [-79, 41 * k], [-63, 28 * k], [-55, 14], [-14, 13], [22, 15], [34, 34 * k], [50, 50 * k], [67, 34 * k], [74, 15], [106, 9], [132, 0], [127, -15, 'c']].map(([a, b, c]) => [a + x, b + y, ...(c ? [c] : [])])), { fill: '#FFC421', shade: '#EE840F', shadeOp: .8, glow: '#FFF29A', glowOp: .9, sx: 6, sy: 8, blur: 5, lx: 5, ly: 5, w,
    over: line([[-84 + x, y + 10], [-84 + x, y + 22 * k], [-80 + x, y + 31 * k]], 8.5, { color: '#fff', taper: [.5, .5] }) + line([[43 + x, y + 14], [45 + x, y + 29 * k], [49 + x, y + 38 * k]], 8.5, { color: '#fff', taper: [.5, .5] }) + line([[-124 + x, y - 3], [-104 + x, y + 2], [-76 + x, y + 3]], 5, { color: '#fff', taper: [.3, .1] }) });
  patty(-36, 3); cheese(-59, -3, 1);
  patty(-75, -4); cheese(-97, 2, .6);
  // tomato and lettuce
  F.part(C([[-114, -128], [-123, -113], [-104, -101], [-54, -94], [4, -92], [62, -94], [106, -101], [125, -113], [117, -128]]), { fill: TOM.f, shade: TOM.s, glow: TOM.g, sx: 6, sy: 6, blur: 3, lx: 4, ly: 4, w, over: line([[-104, -110], [-80, -103], [-50, -99]], 5.5, { color: '#fff', taper: [.3, .3] }) + line([[64, -101], [88, -105], [108, -111]], 4, { color: '#FFB08E', taper: [.2, .2] }) });
  const L = ruffle({ cx: 2, cy: -139, rx: 131, ry: 21, top: 30, w, cr: 3.2, fw: 3, seed: 5, folds: false, lobes: [[190, 160, 15, 2], [160, 126, 20, 3], [126, 104, 12, 1], [104, 64, 23, 3], [64, 42, 13, 1], [42, 12, 20, 3], [12, -10, 14, 1]] });
  F.edge(L.d).raw(L.art, line([[-52, -118], [-50, -128], [-46, -139]], 4, { taper: [1, .1], peak: .02 }), line([[60, -118], [58, -128], [52, -139]], 4, { taper: [1, .1], peak: .02 }), line([[-94, -129], [-82, -122], [-72, -120]], 5.5, { color: '#F6FFD2', taper: [.3, .3] }));
  // the crown: a real dome
  const G = new Fig({ contour: 3.8 });
  G.part(C([[-126, -146], [-124, -170], [-104, -198], [-62, -218], [0, -226], [62, -218], [104, -198], [124, -170], [126, -146], [110, -133], [64, -126], [0, -123], [-64, -126], [-110, -133]]), { ...BUN, sx: 14, sy: 13, blur: 9, lx: 9, ly: 9, w: 5.2, detail: soft('<ellipse cx="14" cy="-196" rx="98" ry="36" fill="#E0761E" opacity=".55"/>', 13), over: soft('<path d="M-134 -138Q0 -117 134 -138V-108H-134Z" fill="#FFE09A"/>', 4) +
    seeds([[74, 54, -10], [120, 36, -15], [46, 32, 25], [94, 22, -12], [130, 10, 15], [62, 8, 5]], { a: 119, b: 96, y0: -142, t: .36, L: 12.5, W: 8, w: 2.8 }) + line([[-110, -158], [-102, -182], [-76, -202]], 13, { color: '#fff', taper: [.6, .5] }) + shine(-54, -210, 7, 4.4, -16, .95) });
  F.sub(G, { rot: 2.4, y: -9, sx: 1, sy: .95 });
  return F;
}
export const roomBurger = () => soft('<ellipse cx="8" cy="3" rx="152" ry="13" fill="#3A1F33" opacity=".5"/>', 6) + juicy();
