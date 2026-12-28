// The repaired near sleeve: it grows out of the shoulder (no outline at the root), stripes wrap the arm, the rolled cuff opens round it.
import { INK, C, cel, line, dab, tube, poly, uid } from '../result/toon.mjs';
const NAVY = '#17355E', S = '#8C97C8';
// spine runs shoulder -> cuff, arm is the d-string of the fur arm. top / low = share of the sleeve from which the upper / lower edge is inked.
// fold = tapered crease that runs from the armpit into the chest. paint, band, under, cuff: colours; extra: art over the shading.
export function growSleeve(F, spine, arm, armPaint, { top = .12, low = .5, bands = [], fold, roll = 15, paint = { fill: '#FFFDF6' }, band = NAVY, under: US = S, cuff = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA' }, extra = '' }) {
  const t = tube(spine, { cap0: 0, cap1: 0 }), side = (k, a) => Array.from({ length: 25 }, (_, i) => t.at(a + (1 - a) * i / 24)[k]), clear = uid('gs');
  F.edge(poly([...side('l', low), ...side('r', Math.max(top, .3)).reverse()]));
  const Q = side('l', low * .8), xs = Q.map(p => p[0]), ys = Q.map(p => p[1]), x0 = Math.min(...xs) - 60, y0 = Math.min(...ys) - 60;
  const under = `<filter id="${clear}f" filterUnits="userSpaceOnUse" x="${x0}" y="${y0}" width="${Math.max(...xs) + 60 - x0}" height="${Math.max(...ys) + 60 - y0}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="9"/></filter><path d="${poly(Q, false)}" filter="url(#${clear}f)" fill="none" stroke="${US}" stroke-width="30" opacity=".62"/>`;
  F.raw(cel(t.d, { ...paint, w: 0, over: extra, detail: bands.map(([a, b]) => dab(poly([...t.cross(a, a ? 13 : 0), ...t.cross(b, 13).reverse()]), band)).join('') + `<g style="mix-blend-mode:multiply">` + under + `</g>` }));
  F.raw(`<g fill="none" stroke="${INK}" stroke-width="5" stroke-linejoin="round" stroke-linecap="round"><path d="${poly(side('r', top), false)}"/><path d="${poly(side('l', low), false)}"/></g>`);
  if (fold) F.raw(line([t.at(low).l, ...fold], 5.5, { taper: [1, .05], peak: .05 }));
  // rolled cuff: one fat roll wrapped round the arm, bulging towards the hand
  const e = t.at(1), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
  F.part(tube([[...e.l, roll], [...m, roll + 3], [...e.r, roll]]).d, { ...cuff, w: 5, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4 });
}
