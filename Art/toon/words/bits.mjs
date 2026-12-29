// bits.mjs: the small things that make a word act: stars, drops, foam, flames, eyebrows, a runaway wheel. In the line weight of the letters; flat colours cut with a hard edge, no blur anywhere.
import { INK, C, line, shine, ellipse, at, poly, uid } from '../../lib/toon.mjs';
export { INK, C, line, shine, ellipse, at, poly, uid };
const N = n => +n.toFixed(2), TAU = Math.PI * 2, ALL = 'M-3000-3000H3000V3000H-3000Z';
export const GOLD = { fill: '#FFC93C', shade: '#EE8A14', glow: '#FFF3A8' }, WATER = { fill: '#7FE3F0', shade: '#2F9BD6', glow: '#FFFFFF' }, FOAM = { fill: '#FFFDF6', shade: '#A5DCEC', glow: '#FFFFFF' }, CORAL = { fill: '#FF6B57', shade: '#CC2F45', glow: '#FFB59B' };
// One piece: colour, a shade cut in from the lower right, a light edge from the upper left, the ink line, and a contour that is heavier below.
export function piece(d, { fill, shade, glow, sx = 3.4, sy = 4.4, lx = 2.6, ly = 2.8, w = 3.8, c = 2.4, over = '', detail = '', line: ink = INK } = {}) {
  const id = uid('p'); return (c ? `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${N(w + 2 * c)}" stroke-linejoin="round" transform="translate(.9 1.5)"/>` : '') + `<clipPath id="${id}"><path d="${d}"/></clipPath><path d="${d}" fill="${fill}"/><g clip-path="url(#${id})">${detail}` +
    (glow ? `<path d="${ALL}${d}" fill-rule="evenodd" fill="${glow}" transform="translate(${lx} ${ly})"/>` : '') + (shade ? `<path d="${ALL}${d}" fill-rule="evenodd" fill="${shade}" transform="translate(${-sx} ${-sy})"/>` : '') + `${over}</g>` + (w ? `<path d="${d}" fill="none" stroke="${ink}" stroke-width="${w}" stroke-linejoin="round"/>` : '');
}
// five fat points
export const starPath = (r, k = .52, rot = 0) => { const p = []; for (let i = 0; i < 5; i++) { const a = -Math.PI / 2 + i * TAU / 5 + rot, b = a + TAU / 10; p.push([Math.cos(a) * r, Math.sin(a) * r, 's'], [Math.cos(b) * r * k, Math.sin(b) * r * k, 's']); } return C(p); };
export const star = (x, y, r, rot = 0, c = GOLD, o = {}) => at(x, y, rot, 1, piece(starPath(r), { ...c, ...o }) + line([[-r * .44, -r * .14], [-r * .22, -r * .3], [-r * .1, -r * .54]], r * .2, { color: '#fff', taper: [.4, .3] }));
// a glint: four points, for polished letters
export const glint = (x, y, r, rot = 0, fill = '#FFFFFF') => { const p = []; for (let i = 0; i < 4; i++) { const a = -Math.PI / 2 + i * TAU / 4, b = a + TAU / 8, q = i % 2 ? .78 : 1; p.push([Math.cos(a) * r * q, Math.sin(a) * r * q, 'c'], [Math.cos(b) * r * .3, Math.sin(b) * r * .3]); } const d = C(p); return at(x, y, rot, 1, `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round" transform="translate(.6 1)"/><path d="${d}" fill="${fill}"/>`); };
export const dropPath = (r, l = 2) => C([[0, -r * l, 'c'], [r * .5, -r * .9], [r, .1 * r], [r * .62, r * .86], [0, r * 1.06], [-r * .62, r * .86], [-r, .1 * r], [-r * .5, -r * .9]]);
export const drop = (x, y, r, rot = 0, l = 2, c = WATER) => at(x, y, rot, 1, piece(dropPath(r, l), { ...c, sx: r * .2, sy: r * .26, lx: r * .16, ly: r * .16 }) + shine(-r * .34, r * .05, N(r * .2), N(r * .36), 18, 1));

// ---------- along the outline of a word ----------
// the outline seen from above or below, smoothed with a ball of radius b, as points [x, y]
export function rail(w, dir, x0, x1, { b = 18, step = 4, lev = 1, flat = false } = {}) {
  const f = dir < 0 ? w.top(lev) : w.low(lev), raw = []; for (let x = x0 - b * 2; x <= x1 + b * 2; x += step) raw.push([x, f(x)]);
  const out = []; for (let i = 0; i < raw.length; i++) { const x = raw[i][0]; if (x < x0 || x > x1) continue; let m = dir < 0 ? 1e9 : -1e9; for (const [u, v] of raw) if (v !== null && Math.abs(u - x) <= b) { const h = flat ? v : v + dir * (Math.sqrt(Math.max(0, b * b - (u - x) ** 2)) - b) * .6; m = dir < 0 ? Math.min(m, h) : Math.max(m, h); } if (Math.abs(m) < 1e8) out.push([x, m]); }
  for (let r = 0; r < 3; r++) for (let i = 1; i < out.length - 1; i++) out[i] = [out[i][0], (out[i - 1][1] + 2 * out[i][1] + out[i + 1][1]) / 4];
  return x => { if (!out.length) return 0; const i = Math.max(0, Math.min(out.length - 1, Math.round((x - out[0][0]) / step))); return out[i][1]; };
}
// a heap of bubbles = one shape with one shade: [[x, y, r], ...]
export function bubbles(list, c = FOAM, w = 3.8, inside = '') {
  const id = uid('f'), all = (g, f, dx = 0, dy = 0) => list.map(([x, y, r]) => `<circle cx="${N(x + dx)}" cy="${N(y + dy)}" r="${N(r + g)}"${f ? ` fill="${f}"` : ''}/>`).join('');
  return `<g fill="${INK}"><g transform="translate(.9 1.6)">${all(w / 2 + 2.4)}</g>${all(w / 2)}</g><clipPath id="${id}">${all(-w / 2)}</clipPath><g clip-path="url(#${id})">${all(-w / 2, c.shade)}${all(-w / 2, c.fill, -4, -5.5)}${inside}</g>`;
}
// foam along the edge of a word: list = [[x, r, out], ...], out = how far the middle of the bubble hangs out of the edge
export function foam(w, dir, list, { b = 16, c = FOAM } = {}) { const y = rail(w, dir, Math.min(...list.map(l => l[0])) - 20, Math.max(...list.map(l => l[0])) + 20, { b }); return bubbles(list.map(([x, r, out = 0]) => [x, y(x) + dir * out, r]), c); }
// tongues of fire behind a word, standing on its upper edge. list = [[x, height, width, kind], ...], kind 0..2, negative width = turned over
const TONGUE = [[[-34, 34, 'c'], [-35, 8], [-27, -26], [-24, -54, 's'], [-9, -34], [2, -66], [-3, -100, 'c'], [21, -72], [27, -36], [35, -48, 's'], [39, -10], [36, 34, 'c']], [[-28, 34, 'c'], [-32, 4], [-20, -36], [-10, -62], [-14, -92, 'c'], [12, -72], [25, -36], [31, 0], [30, 34, 'c']], [[-36, 34, 'c'], [-39, 6], [-33, -30, 's'], [-21, -18], [-9, -48], [2, -72], [22, -98, 'c'], [21, -62], [31, -30], [33, 34, 'c']]];
export const FIRE = [{ fill: '#FF6B3D', shade: '#D63A3A', glow: '#FFA25E' }, { fill: '#FFD23F', shade: '#FFA726', glow: '#FFF3B0' }], BLUE = [{ fill: '#2F86D6', shade: '#1B5FB4', glow: '#6FBDF3' }, { fill: '#A6F6F2', shade: '#5AD3E8', glow: '#FFFFFF' }];
export function flames(w, list, [outer, inner] = FIRE, { b = 40, sink = 22 } = {}) {
  const xs = list.map(l => l[0]), y = rail(w, -1, Math.min(...xs) - 40, Math.max(...xs) + 40, { b, flat: true }), put = (k, dy, g) => list.map(([x, h, l, q = 0]) => C(TONGUE[q].map(([u, v, t]) => [x + u / 36 * l / 2 * g + (v < 0 ? v / 100 * -4 : 0), y(x) + sink + dy + (v < 0 ? v / 100 * h * k : v), ...(t ? [t] : [])]))), D = put(1, 0, 1), I = put(.6, 6, .62);
  return `<g fill="${INK}" stroke="${INK}" stroke-width="8.6" stroke-linejoin="round" transform="translate(.9 1.5)">${D.map(d => `<path d="${d}"/>`).join('')}</g>` + D.map((d, i) => piece(d, { ...outer, c: 0 })).join('') + I.map(d => piece(d, { ...inner, c: 0, w: 0 })).join('');
}
// a bushy eyebrow: thick inside (left), thin outside
export const brow = (x, y, rot, s = 1, flip = 1) => { const p = C([[-30, 14], [-34, 5], [-29, -3, 's'], [-31, -9, 's'], [-20, -11], [-4, -18], [14, -15], [28, -5], [37, 11, 'c'], [20, 2], [4, -1], [-10, 3], [-18, 10]]); return `<g transform="translate(${N(x)} ${N(y)}) rotate(${rot}) scale(${N(s * flip)} ${s})"><path d="${p}" fill="${INK}" stroke="#FFF8E2" stroke-width="7" stroke-linejoin="round"/><path d="${p}" fill="${INK}" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>${line([[-23, -3], [-4, -11], [14, -8]], 4, { color: '#6E5A86', taper: [.2, .1] })}</g>`; };
export function wheel(x, y, r, rot = 0) {
  const i = r * .68; let o = piece(ellipse(0, 0, r), { fill: '#D99A63', shade: '#A8623A', glow: '#F6CF9C', sx: 2.4, sy: 3 }) + `<circle r="${N(i)}" fill="#3A2C58" stroke="${INK}" stroke-width="3"/>`;
  for (let k = 0; k < 6; k++) { const a = k / 6 * TAU + .3, X = N(Math.cos(a) * i), Y = N(Math.sin(a) * i); o += `<path d="M0 0L${X} ${Y}" stroke="${INK}" stroke-width="${N(r * .3)}"/><path d="M0 0L${X} ${Y}" stroke="#E9B27A" stroke-width="${N(r * .15)}"/>`; }
  return at(x, y, rot, 1, o + `<circle r="${N(r * .26)}" fill="#FFC93C" stroke="${INK}" stroke-width="3"/>`);
}
// little lines that say: this has just moved
export const dash = (pts, w = 5, color = INK) => line(pts, w, { color, taper: [.15, .15], peak: .5 });
