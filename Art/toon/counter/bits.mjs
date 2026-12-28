// bits.mjs: small shared pieces of the counter.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid } from '../../lib/toon.mjs';
export const STEEL = { fill: '#C3CFDA', shade: '#5F7391', glow: '#FFFFFF' };
export const BRASS = { fill: '#FFC43A', shade: '#B8620E', glow: '#FFF3B0', shadeOp: .7, glowOp: .85 };
export const WOOD = { fill: '#E3A768', shade: '#8E4F2A', glow: '#FFE3B3' };
export const shadow = (d, sd = 10, op = .55, c = '#6B4358') => `<g style="mix-blend-mode:multiply">${soft(`<path d="${d}" fill="${c}" opacity="${op}"/>`, sd)}</g>`;
export const rivet = (x, y, r = 6) => dab(ellipse(x + 1, y + 1.6, r + .6), INK, .8) + dab(ellipse(x, y, r), '#DCE5EC') + dab(ellipse(x + r * .22, y + r * .25, r * .62), '#9FB0C2') + shine(x - r * .3, y - r * .35, r * .4, r * .34, -20, 1);
export const L = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
export const paw = (x, y, s, c = '#17355E') => `<g transform="translate(${x} ${y}) scale(${s})" fill="${c}"><path d="${C([[0, -3], [9, 4], [13, 12], [6, 17], [0, 15], [-6, 17], [-13, 12], [-9, 4]])}"/><ellipse cx="-13" cy="-3" rx="4.6" ry="6.4" transform="rotate(-28 -13 -3)"/><ellipse cx="-5" cy="-12" rx="4.8" ry="6.8" transform="rotate(-8 -5 -12)"/><ellipse cx="5.500" cy="-12" rx="4.8" ry="6.8" transform="rotate(8 5.500 -12)"/><ellipse cx="13.500" cy="-3" rx="4.6" ry="6.4" transform="rotate(28 13.500 -3)"/></g>`;
// laid rope along a spine (from toon/hud/parts.mjs)
export function rope(pts, w = 12, { gap = w * .8, fill = '#F0CB8B', shade = '#B5733A', contour = 3 } = {}) {
  const t = tube(pts.map(p => [p[0], p[1], w / 2]), { cap0: .5, cap1: .5 }), n = Math.max(1, Math.round(t.len / gap)); let s = '';
  for (let i = 0; i <= n + 1; i++) { const a = t.at((i - .55) / n), b = t.at((i + .55) / n), m = t.at(i / n); s += line([a.l, m.p, b.r], w * .17, { color: '#A8662F', taper: [.6, .6] }); }
  return new Fig({ contour, dx: 1.2, dy: 1.6 }).part(t.d, { fill, shade, shadeOp: .7, glow: '#FFF3CF', glowOp: .7, sx: w * .28, sy: w * .28, lx: w * .2, ly: w * .2, blur: 2, w: 3.2, over: s }).toString();
}
export const pops = (cx, cy, r0, r1, angs, w = 5, ky = 1, color = INK) => angs.map((a, i) => { const q = a * Math.PI / 180, k = i % 2 ? .75 : 1, P = r => [cx + Math.cos(q) * r, cy + Math.sin(q) * r * ky]; return line([P(r0), P(r0 + (r1 - r0) * k)], w, { color, taper: [.5, .9], peak: .75 }); }).join('');
export const put = ([x, y], body, s = 1, rot = 0) => `<g transform="translate(${x} ${y})${rot ? ` rotate(${rot})` : ''}${s !== 1 ? ` scale(${s})` : ''}">${body}</g>`;
