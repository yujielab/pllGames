// foodparts.mjs: shared pieces for the food: colours, lines, the two pictures of a layer, geometry, lacy rims, ruffles, seeds.
import { INK, C, cel, Fig, line, dab, shine, ellipse, mix, tube, soft, rng, poly, sample } from '../../lib/toon.mjs';
export { INK, C, cel, Fig, line, dab, shine, ellipse, mix, tube, soft, rng, poly, sample };
export { svg, clip, uid, scatter } from '../../lib/toon.mjs';
export const BUN = { f: '#F6A83C', s: '#C9561A', g: '#FFE08A', pale: '#FFE3A6', crown: '#D9701F', crumb: '#FFEFC9', toast: '#C9742B' };
export const LEAF = { f: '#7CCB3F', s: '#2F8F3A', g: '#D6F47A', dk: '#3E9A3B', vein: '#C9EE78', ink: '#2A6B33' };
export const TOM = { f: '#F2453A', s: '#A8152F', g: '#FF9A78', flesh: '#FF7F66', pulp: '#FFB08E' };
export const CHZ = { f: '#FFC22E', s: '#EE7A14', g: '#FFEE8C' };
export const SAU = { f: '#FFB583', s: '#EC7440', g: '#FFE9CC' };
export const MEAT = { f: '#8E4525', s: '#3B1418', g: '#D98246', dk: '#5A2519', lace: '#6E2F1A' };
export const TAU = Math.PI * 2;
// Lines inside the food are thin and have the colour of the food itself, only much darker. Black is kept for the outline of the whole burger.
export const TINT = { bun: '#6E2A10', leaf: '#14522C', tomato: '#7A0F22', onion: '#6A1C66', pickles: '#1E4A1E', cheese: '#A44A08', egg: '#7A5A7C', yolk: '#A8420A', meat: '#4E1A0E', lace: '#7A3410', ketchup: '#780C1E', house: '#9C3410', mustard: '#9A5A04' };
// One layer of the burger, in two pictures: paint() = the food with its thin lines, ink() = its silhouette in black.
// In a stack the ink of ALL layers lies below the paint of ALL layers: the burger gets one bold outline and no black line runs through the filling.
export class Layer extends Fig {
  constructor() { super({ contour: 6.4, dx: 1.2, dy: 1.8 }); }
  shape(color, dx, dy, sx = 1) { return `<g fill="${color}" stroke="${color}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${dx} ${dy})${sx === 1 ? '' : ` scale(${sx} 1)`}">${this.under.join('')}</g>`; }
  ink() { return this.shape(INK, this.dx, this.dy); }
  paint() { return this.body.join(''); }
  // what it throws on the layer below: its own shape, a little narrower, so that nothing falls beside the burger
  shadow(dy = 3, op = .42) { return `<g opacity="${op}">${soft(this.shape('#5A1410', 2, dy, .92), 3)}</g>`; }
}
export const pol = (cx, cy, rx, ry, a, k = 1) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
// point on the front (lower) half of an ellipse at a given x
export const front = (rx, ry, cy) => x => cy + ry * Math.sqrt(Math.max(0, 1 - (x / rx) ** 2));
export const arcPts = (cx, cy, rx, ry, a0, a1, n = 12) => Array.from({ length: n + 1 }, (_, i) => pol(cx, cy, rx, ry, a0 + (a1 - a0) * i / n));
// Closed irregular rim made of plump lobes: crisp meat edges. n lobes, amp depth in px, drop pulls the front lobes down.
export function rim({ cx = 0, cy = 0, rx, ry, n = 22, amp = 10, seed = 1, drop = 0, irr = 0.5, valley = 's' }) {
  const r = rng(seed), out = [], w = Array.from({ length: n }, () => 1 + (r() - 0.5) * irr * 1.5), tot = w.reduce((a, b) => a + b); let a = r();
  for (let i = 0; i < n; i++) {
    const da = w[i] / tot * TAU, h = amp * (0.45 + r() * 0.9), f = q => Math.max(0, Math.sin(q)) * drop;
    const P = (q, k) => { const c = Math.cos(q), s = Math.sin(q); return [cx + c * (rx + k), cy + s * (ry + k * 0.7) + f(q) * (k / amp + 0.3)]; };
    out.push([...P(a, -amp * 0.25 * r()), valley], P(a + da * 0.3, h), P(a + da * 0.72, h * (0.8 + r() * 0.3))); a += da;
  }
  return out;
}
// small holes, wound the other way round so that they really cut through a nonzero path
export const hole = (x, y, rx, ry, rot = 0) => { const p = Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * TAU, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)]; }); return C(p); };
// sesame seeds on a dome: ellipsoid a (half width) x b (height) seen from slightly above by angle t. list = [azimuth deg, elevation deg, twist deg]
export function seeds(list, { a, b, y0, t = 0.3, L = 13, W = 7.6, ink = '#8A3A12', w = 3 }) {
  const ct = Math.cos(t), st = Math.sin(t), pr = (x, y, z) => [a * x, y0 - b * y * ct + a * z * st * 0.55];
  const shape = [[-1, 0, 's'], [-0.35, 0.66], [0.45, 0.92], [1, 0.1], [0.45, -0.82], [-0.35, -0.6]];
  return list.map(([az, el, tw = 0]) => {
    const A = az * Math.PI / 180, E = el * Math.PI / 180, k = tw * Math.PI / 180, n = [Math.cos(E) * Math.cos(A), Math.sin(E), Math.cos(E) * Math.sin(A)];
    const u = [-Math.sin(E) * Math.cos(A), Math.cos(E), -Math.sin(E) * Math.sin(A)], v = [-Math.sin(A), 0, Math.cos(A)];
    const T = u.map((q, i) => -q * Math.cos(k) + v[i] * Math.sin(k)), B = u.map((q, i) => q * Math.sin(k) + v[i] * Math.cos(k));
    const at = (p, s = 1, dx = 0, dy = 0) => { const q = n.map((m, i) => m + (T[i] * p[0] * L + B[i] * p[1] * W) * s / a), o = pr(...q); return [o[0] + dx, o[1] + dy, p[2]].filter(z => z !== undefined); };
    const c = pr(...n);
    return `<path d="${C(shape.map(p => at(p, 1.12, 2, 4)))}" fill="#A8430F" opacity=".45"/>` +
      cel(C(shape.map(p => at(p))), { fill: '#FFF0C4', shade: '#E2A24A', sx: 3, sy: 3, blur: 1.4, line: ink, w }) + '';
  }).join('');
}
// A frilly lettuce skirt seen from the front: one leaf edge with big waves, every wave broken into small crinkles.
// lobes = [[a0, a1, depth, crinkles], ...] in degrees from 180 (left) to 0 (right)
export function ruffle({ cx = 0, cy = 0, rx, ry, lobes, seed = 1, top = 60, w = 5, fill = LEAF.f, shade = LEAF.s, glow = LEAF.g, folds = true, cr = 6, fw = 4 }) {
  const D = Math.PI / 180, r = rng(seed), P = (a, k) => { const q = a * D, c = Math.cos(q); return [cx + c * (rx + k * (0.25 + 0.55 * c * c)), cy + Math.sin(q) * ry + k * (0.4 + 0.6 * Math.sin(q))]; };
  const pts = [], soften = [], lines = [];
  lobes.forEach(([a0, a1, d, n = 3], i) => {
    const s = a1 - a0, env = u => d * (0.3 + 0.7 * Math.sin(Math.PI * Math.min(1, Math.max(0, u))) ** 0.55), last = i === lobes.length - 1;
    pts.push([...P(a0, d * 0.1), 's']);
    for (let j = 0; j < n; j++) {
      const u0 = j / n, u = q => u0 + q / n, h = cr * (0.7 + r() * 0.6);
      if (j) pts.push([...P(a0 + s * u0, env(u0) - h * 0.75), 's']);
      pts.push(P(a0 + s * u(0.27), env(u(0.27)) + h * 0.7), P(a0 + s * u(0.73), env(u(0.73)) + h * 0.7));
      // little pleats running up from the crinkles
      if (j && folds) { const p = P(a0 + s * u0, env(u0) - h * 0.7), q = P(a0 + s * (0.5 + (u0 - 0.5) * 0.72), env(u0) * 0.3); lines.push(line([p, [(p[0] + q[0]) / 2 + 1.5, (p[1] + q[1]) / 2], q], fw * 0.8, { color: LEAF.ink, taper: [1, 0.05], peak: 0.02 })); }
    }
    if (last) pts.push([...P(a1, 0), 's']);
    if (!folds) return;
    if (!last) { // the valley between two waves: a dark tuck with one ink stroke
      const p = P(a1, d * 0.1), q = P(a1 + (a1 > 90 ? -2 : 2), -top * 0.55), b = P(a1 - s * 0.16, d * 0.12), c = P(a1 - s * 0.1, -top * 0.2);
      soften.push(soft(`<path d="M${p}L${b}Q${c} ${q}Z" fill="${LEAF.s}" stroke="${LEAF.s}" stroke-width="7"/>`, 5));
      lines.push(line([p, [(p[0] + q[0]) / 2 + (p[0] > cx ? 5 : -5), (p[1] + q[1]) / 2], q], fw * 1.25, { taper: [1, 0.05], peak: 0.02 }));
    }
    if (n > 2) { const t = P(a0 + s * 0.48, -top * 0.55), c = P(a0 + s * 0.46, d * 0.5); lines.push(line([t, [(c[0] + t[0]) / 2 + 3, (c[1] + t[1]) / 2], c], 7, { color: '#E3F99A', taper: [1, 0.1], peak: 0.05, opacity: 0.9 })); }
    const g = [0.12, 0.24, 0.36].map((u, k) => P(a0 + s * u, env(u) * [0.42, 0.62, 0.72][k])); lines.push(line(g, 6, { color: '#F6FFD2', taper: [0.3, 0.3] }));
  });
  const e = pts[pts.length - 1], b = pts[0];
  const d = C([...pts, [e[0] - 20, e[1] - top, 'c'], [b[0] + 20, b[1] - top, 'c']]);
  return { d, art: cel(d, { fill, shade, glow, glowOp: 0.55, sx: 5, sy: 9, lx: 5, ly: 6, blur: 5, w, over: soften.join('') + lines.join('') }) };
}
