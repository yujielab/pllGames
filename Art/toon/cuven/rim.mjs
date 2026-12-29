// The crisp blue light on the sunny side of Cuven's fur and the tuft on his elbow. No imports from the figures, so that all of them can use it.
import { uid } from '../../lib/toon.mjs';
export const RIM = '#8FB0FF';
// A hard-edged light along every edge of the shape d that looks to the upper left. Goes into `over` of cel(), which clips it. lx, ly = its width, half of the ink line included.
export const rimLight = (d, lx = 7, ly = 7, color = RIM, op = 1) => { const m = uid('m'); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="15000" height="15000"><path d="M-6000-6000H9000V9000H-6000Z" fill="#fff"/><path d="${d}" transform="translate(${lx} ${ly})" fill="#000"/></mask><path d="${d}" fill="${color}"${op < 1 ? ` opacity="${op}"` : ''} mask="url(#${m})"/>`; };
// two locks on the outer side of a bent arm. t = tube, u = where the elbow is, w = half width of the arm; returns points of a closed shape that overlaps the arm
export function elbow(t, u, w, k = 1) {
  const a = t.at(u - .16), c = t.at(u + .16), out = a.tan[0] * c.tan[1] - a.tan[1] * c.tan[0] > 0 ? 1 : -1, P = (v, n, s = 0) => { const q = t.at(v); return [q.p[0] + q.tan[1] * out * n + a.tan[0] * s, q.p[1] - q.tan[0] * out * n + a.tan[1] * s]; }, W = w * k;
  return [[...P(u - .13, w * .2)], [...P(u - .13, w * .9), 'c'], P(u - .08, w + W * .5, W * .1), [...P(u - .01, w + W * .95, W * .75), 'c'], P(u, w + W * .28, W * .3), [...P(u + .03, w * 1.02), 'c'], P(u + .07, w + W * .4, W * .05), [...P(u + .12, w + W * .8, W * .7), 'c'], P(u + .13, w + W * .2, W * .3), [...P(u + .17, w * .9), 'c'], [...P(u + .17, w * .2)]];
}
