// The repaired near sleeve: it grows out of the shoulder (no outline at the root), stripes wrap the arm, the rolled cuff opens round it.
import { INK, C, cel, line, dab, tube, poly, uid } from '../../lib/toon.mjs';
const NAVY = '#17355E', S = '#8C97C8';
// spine runs shoulder -> cuff, arm is the d-string of the fur arm. top / low = share of the sleeve from which the upper / lower edge is inked.
// fold = tapered crease that runs from the armpit into the chest. keep = polygon in which the arm lies in front of the cuff.
export function growSleeve(F, spine, arm, armPaint, { top = .12, low = .5, bands = [], fold, keep, depth = 21 }) {
  const t = tube(spine, { cap0: 0, cap1: 0 }), side = (k, a) => Array.from({ length: 25 }, (_, i) => t.at(a + (1 - a) * i / 24)[k]), clear = uid('gs');
  F.edge(poly([...side('l', low), ...side('r', Math.max(top, .3)).reverse()]));
  const Q = side('l', low * .8), xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), x0 = Math.min(...xs) - 60, y0 = Math.min(...ys) - 60;
  const under = `<filter id="${clear}f" filterUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${Math.max(...xs) + 60 - x0}" height="${Math.max(...ys) + 60 - y0}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter><path d="${poly(Q, false)}" filter="url(#${clear}f)" fill="none" stroke="${S}" stroke-width="30" opacity=".62"/>`;
  F.raw(cel(t.d, { fill: '#FFFDF6', w: 0, detail: bands.map(([a, b]) => dab(poly([...t.cross(a, a ? 13 : 0), ...t.cross(b, 13).reverse()]), NAVY)).join('') + `<g style="mix-blend-mode:multiply">` + under + `</g>` }));
  F.raw(`<g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="${poly(side('r', top), false)}"/><path d="${poly(side('l', low), false)}"/></g>`);
  if (fold) F.raw(line([t.at(low).l, ...fold], 5.5, { taper: [1, .05], peak: .05 }));
  // rolled cuff: a fat ring seen a little from its open end
  const e = t.at(1), n = e.tan, c = [(e.l[0] + e.r[0]) / 2 + n[0] * 8, (e.l[1] + e.r[1]) / 2 + n[1] * 8], h = Math.hypot(e.l[0] - e.r[0], e.l[1] - e.r[1]) / 2, a = Math.atan2(n[1], n[0]) * 180 / Math.PI;
  const el = (k, m, o) => { const q = []; for (let i = 0; i < 40; i++) { const w = i / 20 * Math.PI, x = Math.cos(w) * k + o, y = Math.sin(w) * m, r = a * Math.PI / 180; q.push([c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]); } return poly(q); };
  F.part(el(depth + 4, h + 12, 0), { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 5, sx: 6, sy: 7, lx: 5, ly: 5, blur: 3 });
  F.raw(cel(el(depth * .56, h - 8, 7), { fill: '#0E1A38', w: 4.5 }));
  const pt = (x, y) => { const r = a * Math.PI / 180; return [c[0] + x * Math.cos(r) - y * Math.sin(r), c[1] + x * Math.sin(r) + y * Math.cos(r)]; };
  F.raw(`<clipPath id="${clear}"><path d="${el(depth * .56 - 2, h - 10, 7)}"/><path d="${poly(keep || [pt(7, -h + 10), pt(400, -400), pt(400, 400), pt(7, h - 10)])}"/></clipPath><g clip-path="url(#${clear})">${armPaint ? cel(arm, armPaint) : arm}</g>`);   // no paint: arm is finished markup
}
