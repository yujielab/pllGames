// buns.mjs: both halves of the bun. Origin = centre of the base plane, up is negative y, about 250 wide.
import { C, line, dab, shine, ellipse, soft } from '../../lib/toon.mjs';
import { Layer, seeds, BUN, TINT } from './foodparts.mjs';
const PAINT = { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, line: TINT.bun };
const PORES = [[-86, -35, 6, 3], [-48, -21, 5, 2.5], [-14, -57, 5, 2.5], [28, -17, 6, 3], [56, -54, 5, 2.5], [90, -35, 6, 3], [-58, -53, 4, 2], [4, -38, 4, 2]];

/// Seen a touch from above, so that what lies on it first (a sauce above all) has a pale round plate to lie on.
export function bunBottom() {
  const F = new Layer(), cut = ellipse(0, -39, 113, 31);
  return F.part(C([[-114, -41], [-125, -18], [-112, 4], [-66, 16], [0, 20], [66, 16], [112, 4], [125, -18], [114, -41], [72, -64], [0, -71], [-72, -64]]), { ...PAINT, sx: 13, sy: 14, lx: 8, ly: 7, blur: 8, w: 3.2,
    detail: soft('<path d="M-130 0Q0 34 130 0V30H-130Z" fill="#D9701F" opacity=".6"/>', 6),
    over: `<path d="${cut}" fill="#C9742B" stroke="#C9742B" stroke-width="5"/>` + dab(ellipse(0, -40, 111, 29.5), BUN.crumb) + soft(dab(ellipse(-20, -47, 78, 16), '#FFFBEA'), 5) + PORES.map(([x, y, a, b]) => dab(ellipse(x, y, a, b), '#EDBE74')).join('') +
      line([[-109, -9], [-94, 3], [-66, 10]], 8, { color: '#FFF6D2', taper: [.4, .3] }) + shine(-50, 13, 5, 3, 6) });
}

const SEEDS = [[90, 78, 20], [32, 60, -10], [134, 58, 10], [82, 44, -15], [42, 32, 25], [116, 30, -12], [66, 14, 15], [142, 24, 20], [100, 6, -20], [60, 62, 40], [112, 62, -35], [20, 40, 10], [98, 28, 50], [28, 16, -30], [126, 10, 35], [54, 46, -40], [84, 16, -5]];
/// Glazed dome with seeds in two sizes, a pale waist where it was not baked, and the big window light of the upper left.
export function bunTop() {
  const F = new Layer(), dome = { a: 116, b: 94, y0: -14, t: .36, ink: '#A3520F' };
  return F.part(C([[-125, -20], [-121, -52], [-98, -84], [-56, -103], [0, -110], [57, -102], [99, -82], [121, -51], [125, -19], [112, 2], [66, 14], [0, 18], [-66, 14], [-112, 2]]), { ...PAINT, sx: 14, sy: 13, lx: 9, ly: 9, blur: 9, w: 3.4,
    detail: soft('<ellipse cx="14" cy="-86" rx="104" ry="42" fill="#DE7A22" opacity=".8"/>', 13),
    over: soft('<path d="M-140 -10Q0 24 140 -10V30H-140Z" fill="#FFE2A0"/>', 4) + seeds(SEEDS.slice(0, 9), { ...dome, L: 10.4, W: 6.7, w: 2.4 }) + seeds(SEEDS.slice(9), { ...dome, L: 8.6, W: 5.6, w: 2.2 }) +
      dab(C([[-108, -30], [-103, -56], [-82, -78], [-64, -87], [-64, -77], [-84, -58], [-92, -32], [-98, -22], [-106, -22]]), '#fff', .95) + shine(-46, -92, 8, 4, -16, .95) });
}
