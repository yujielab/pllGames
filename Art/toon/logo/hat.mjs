// The paper-boat hat, copied from cuven_swell/head.mjs so that the whole crew wears the same one. Origin = middle of the bottom edge.
import { INK, cel, Fig, line, dab, poly, uid } from '../../lib/toon.mjs';
const PAPER = '#FFF6DE', CORAL = '#FF6B57', DEPTH = '#7CC4DE';
export function hat({ s = 1 } = {}) {
  const F = new Fig({ contour: 3.2 });
  const L = [-112, -66], R = [112, -66], M = [0, -26], bl = [-66, 8], br = [66, 8], bm = [0, 16], top = [0, -138], pl = [-60, -46], pr = [60, -46];
  const facet = (p, o) => F.part(poly(p), { w: 5, blur: 0, sx: 0, sy: 0, ...o });
  const waves = (y0, n, amp = 9, gap = 26) => Array.from({ length: n }, (_, i) => { const y = y0 + i * gap; return `<path d="M-130 ${y}C-90 ${y - amp * 2} -50 ${y + amp * 2} 0 ${y}S90 ${y - amp * 2} 130 ${y + amp}" fill="none" stroke="${DEPTH}" stroke-width="3"/>`; }).join('');
  // peak: lit left face, shaded right face
  const peakD = poly([top, [66, -20], [0, 0], [-66, -20]]);
  F.part(peakD, { fill: PAPER, w: 5, detail: dab(poly([top, [66, -20], [0, 0]]), '#EBCF9C') + waves(-94, 3, 7) + `<path d="M0 -138L66 -20" stroke="${CORAL}" stroke-width="9"/><path d="M0 -138L-66 -20" stroke="${CORAL}" stroke-width="9"/>`, over: line([[0, -128], [0, -80], [0, -20]], 3.6, { color: '#B58A50', taper: [0.4, 0.8] }) });
  // hull: two flat halves that meet in the middle fold, ends pulled up to points
  const hull = poly([L, M, R, br, bm, bl]);
  const cid = uid('h');
  F.part(hull, { fill: PAPER, w: 5.5, detail:
    dab(poly([M, R, br, bm]), '#F1D9AC') + dab(poly([L, bl, [-34, 12]]), '#F3DDB2') + dab(poly([R, br, [34, 12]]), '#DDBB84') + waves(-34, 2, 8, 24) +
    `<path d="M-90 -36L-56 -14L-12 -4L26 -8L58 -20L92 -42" fill="none" stroke="${CORAL}" stroke-width="4.6" stroke-dasharray="1 10.5" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M-112 -66L0 -26L112 -66" fill="none" stroke="${CORAL}" stroke-width="13"/>`,
    over: line([[-104, -58], [-70, -24], [-30, 18]], 3.2, { color: '#B58A50', taper: [0.4, 0.8] }) + line([[104, -58], [70, -24], [30, 18]], 3.2, { color: '#A87B42', taper: [0.4, 0.8] }) + line([[0, -16], [0, 18]], 3.6, { color: '#B58A50', taper: [0.6, 0.8] }) });
  return F;
}
