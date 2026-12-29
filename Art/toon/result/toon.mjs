// Copy of lib/toon.mjs with one addition: flipLight().
// toon.mjs: shared line and paint for the golden-age theatrical cartoon look. Light comes from the UPPER LEFT.
// Every function returns SVG markup or a path string ("d"). Built on kit.mjs (re-exported as K).
import * as K from '../../lib/kit.mjs';
export { K };
export const { rng, uid, ellipse, rrect, rpoly, blob, frill, scatter, clip, text, svg, g } = K;
// Mirrored figures: flipLight(() => ...) draws with the light from the upper RIGHT, so that after a horizontal flip it is upper left again.
const LIGHT = { k: 1 };
export const flipLight = fn => { const o = LIGHT.k; LIGHT.k = -o; try { return fn(); } finally { LIGHT.k = o; } };
export const lightSide = () => LIGHT.k;   // 1, or -1 inside flipLight()
export const INK = '#211A2C';            // soft black, a little plum. The only outline colour for characters and props.
const f = n => +(+n).toFixed(2);
const hex = c => { const n = parseInt(c.slice(1), 16); return [n >> 16 & 255, n >> 8 & 255, n & 255]; };
export const mix = (a, b, t) => { const p = hex(a), q = hex(b); return '#' + p.map((v, i) => Math.round(v + (q[i] - v) * t).toString(16).padStart(2, '0')).join(''); };

// ---------- curves ----------
// Point = [x, y] smooth | [x, y, 'c'] hard corner | [x, y, 's'] tight corner. Handles follow segment length, so uneven spacing never overshoots.
export function segs(pts, closed = true, k = 0.37) {
  const n = pts.length, at = i => closed ? pts[((i % n) + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  const T = pts.map((p, i) => {
    const a = at(i - 1), b = at(i + 1), la = Math.hypot(p[0] - a[0], p[1] - a[1]), lb = Math.hypot(b[0] - p[0], b[1] - p[1]);
    let x, y;
    if (!la) { x = b[0] - p[0]; y = b[1] - p[1]; } else if (!lb) { x = p[0] - a[0]; y = p[1] - a[1]; }
    else { x = ((p[0] - a[0]) / la) * lb + ((b[0] - p[0]) / lb) * la; y = ((p[1] - a[1]) / la) * lb + ((b[1] - p[1]) / lb) * la; }
    const l = Math.hypot(x, y) || 1; return [x / l, y / l];
  });
  const out = [];
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p = at(i), q = at(i + 1), j = (i + 1) % n, L = Math.hypot(q[0] - p[0], q[1] - p[1]);
    const hp = p[2] === 's' ? 0.16 : k, hq = q[2] === 's' ? 0.16 : k;
    let c1 = [p[0] + T[i][0] * L * hp, p[1] + T[i][1] * L * hp], c2 = [q[0] - T[j][0] * L * hq, q[1] - T[j][1] * L * hq];
    const pc = p[2] === 'c', qc = q[2] === 'c';
    if (pc && qc) { c1 = [p[0] + (q[0] - p[0]) / 3, p[1] + (q[1] - p[1]) / 3]; c2 = [q[0] - (q[0] - p[0]) / 3, q[1] - (q[1] - p[1]) / 3]; }
    else if (pc) c1 = [p[0] + (c2[0] - p[0]) * 0.45, p[1] + (c2[1] - p[1]) * 0.45];
    else if (qc) c2 = [q[0] + (c1[0] - q[0]) * 0.45, q[1] + (c1[1] - q[1]) * 0.45];
    out.push([p, c1, c2, q]);
  }
  return out;
}
export function C(pts, closed = true, k) {              // smooth path through points
  const s = segs(pts, closed, k);
  return `M${f(s[0][0][0])},${f(s[0][0][1])}` + s.map(([, a, b, q]) => `C${f(a[0])},${f(a[1])} ${f(b[0])},${f(b[1])} ${f(q[0])},${f(q[1])}`).join('') + (closed ? 'Z' : '');
}
export function sample(pts, closed = false, step = 4, k) { // dense points along the same curve
  const out = [];
  for (const [p, a, b, q] of segs(pts, closed, k)) {
    const m = Math.max(4, Math.ceil(Math.hypot(q[0] - p[0], q[1] - p[1]) / step));
    for (let i = 0; i < m; i++) { const t = i / m, u = 1 - t; out.push([0, 1].map(c => u * u * u * p[c] + 3 * u * u * t * a[c] + 3 * u * t * t * b[c] + t * t * t * q[c])); }
  }
  if (!closed) out.push(pts[pts.length - 1].slice(0, 2));
  return out;
}
export const poly = (pts, closed = true) => 'M' + pts.map(p => `${f(p[0])},${f(p[1])}`).join('L') + (closed ? 'Z' : '');

// Rubbery limb, finger, strap, tail, sleeve. spine = [[x, y, halfWidth, halfWidthOtherSide?], ...]; bend it like a noodle, never like a hinge.
// Returns { d, at(t), band(t0, t1, bulge) } so stripes and cuffs can wrap around the form.
export function tube(spine, { cap0 = 1, cap1 = 1, step = 3 } = {}) {
  const s = sample(spine.map(p => [p[0], p[1]]), false, step);
  const cum = [0]; for (let i = 1; i < s.length; i++) cum.push(cum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const tot = cum[cum.length - 1], knots = []; { let j = 0; for (const p of spine) { let bd = 1e9, bi = j; for (let i = j; i < s.length; i++) { const e = Math.hypot(s[i][0] - p[0], s[i][1] - p[1]); if (e < bd - 1e-6) { bd = e; bi = i; } } knots.push(cum[bi] / tot); j = bi; } }
  const W = (u, side) => { let i = 0; while (i < knots.length - 2 && u > knots[i + 1]) i++; const t = Math.max(0, Math.min(1, (u - knots[i]) / ((knots[i + 1] - knots[i]) || 1))), e = t * t * (3 - 2 * t); const h = q => q[side ? 3 : 2] ?? q[2]; return h(spine[i]) + (h(spine[i + 1]) - h(spine[i])) * e; };
  const L = [], R = [], N = [];
  for (let i = 0; i < s.length; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, t = [(b[0] - a[0]) / l, (b[1] - a[1]) / l], u = cum[i] / tot;
    N.push(t); L.push([s[i][0] + t[1] * W(u, 0), s[i][1] - t[0] * W(u, 0)]); R.push([s[i][0] - t[1] * W(u, 1), s[i][1] + t[0] * W(u, 1)]);
  }
  const arc = (a, b, t, amt) => { if (!amt) return []; const c = [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], h = [(a[0] - b[0]) / 2, (a[1] - b[1]) / 2], r = Math.hypot(...h), o = [];
    for (let i = 1; i < 18; i++) { const q = (i / 18) * Math.PI; o.push([c[0] + h[0] * Math.cos(q) + t[0] * r * amt * Math.sin(q), c[1] + h[1] * Math.cos(q) + t[1] * r * amt * Math.sin(q)]); } return o; };
  const e = s.length - 1, out = [...L, ...arc(L[e], R[e], N[e], cap1), ...R.slice().reverse(), ...arc(R[0], L[0], [-N[0][0], -N[0][1]], cap0)];
  const at = t => { const u = Math.max(0, Math.min(1, t)) * tot; let i = 0; while (i < e - 1 && cum[i + 1] < u) i++; const w = (u - cum[i]) / ((cum[i + 1] - cum[i]) || 1), m = A => [A[i][0] + (A[i + 1][0] - A[i][0]) * w, A[i][1] + (A[i + 1][1] - A[i][1]) * w]; return { p: m(s), l: m(L), r: m(R), tan: m(N) }; };
  const cross = (t, bulge) => { const a = at(t), o = []; for (let i = 0; i <= 12; i++) { const v = i / 12, w = Math.sin(v * Math.PI) * bulge; o.push([a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]); } return o; };
  return { d: poly(out), at, cross, band: (t0, t1, bulge = 0) => poly([...cross(t0, bulge), ...cross(t1, bulge).reverse()]), len: tot };
}

// ---------- paint: flat cel colour + soft airbrushed shade + soft airbrushed glow, all clipped to the shape, then the ink line ----------
// shade: shadow colour (multiplied; use a mid-tone of the same family, e.g. skin '#E8915F'); sx, sy: how far the shadow reaches in from the lower right;
// blur: 0 gives a hard cel edge, 8-16 an airbrushed one. glow: light colour from the upper left. detail: art under the shading; over: art above it.
// w: outline width. ink: optional open path used for the line, so that joints (wrist, neck) stay seamless.
export function cel(d, { fill, shade, shadeOp = 0.55, sx = 16, sy = 18, blur = 9, glow, glowOp = 0.5, lx = 12, ly = 12, detail = '', over = '', line = INK, w = 5.5, ink, opacity = 1 } = {}) {
  sx *= LIGHT.k; lx *= LIGHT.k; const c = uid('c'), R = 'M-6000-6000H9000V9000H-6000Z'; let defs = `<clipPath id="${c}"><path d="${d}"/></clipPath>`, sh = '', li = '', fl = '';
  if (blur) { const q = uid('b'); defs += `<filter id="${q}" x="-30%" y="-30%" width="160%" height="160%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${blur}"/></filter>`; fl = ` filter="url(#${q})"`; }
  if (shade) { const m = uid('m'); defs += `<mask id="${m}" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="15000" height="15000"><g${fl}><path d="${R}" fill="#fff"/><path d="${d}" transform="translate(${-sx} ${-sy})" fill="#000"/></g></mask>`; sh = `<g style="mix-blend-mode:multiply" opacity="${shadeOp}"><path d="${d}" fill="${shade}" mask="url(#${m})"/></g>`; }
  if (glow) { const m = uid('m'); defs += `<mask id="${m}" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="15000" height="15000"><g${fl}><path d="${R}" fill="#fff"/><path d="${d}" transform="translate(${lx} ${ly})" fill="#000"/></g></mask>`; li = `<path d="${d}" fill="${glow}" opacity="${glowOp}" mask="url(#${m})"/>`; }
  return `<g${opacity < 1 ? ` opacity="${opacity}"` : ''}><defs>${defs}</defs><g clip-path="url(#${c})"><path d="${d}" fill="${fill}"/>${detail}${li}${sh}${over}</g>` +
    (line === 'none' || !w ? '' : `<path d="${ink || d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`) + `</g>`;
}
// Collects parts back to front. The whole silhouette gets one fused contour that is heavier on the lower right, like a brush line; overlaps keep the thin line of cel().
export class Fig {
  constructor({ contour = 4.5, dx = 1.6, dy = 2.4, color = INK } = {}) { Object.assign(this, { contour, dx, dy, color, under: [], body: [] }); }
  edge(d, w = this.contour) { this.under.push(`<path d="${d}" stroke-width="${2 * w}"/>`); return this; }
  part(d, o = {}) { if (o.contour !== 0) this.edge(d, o.contour); this.body.push(cel(d, o)); return this; }
  raw(...m) { this.body.push(...m); return this; }
  sub(fig, { x = 0, y = 0, rot = 0, s = 1, sx = s, sy = s } = {}) { const t = `transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${sx} ${sy})"`; this.under.push(`<g ${t}>${fig.under.join('')}</g>`); this.body.push(`<g ${t}>${fig.body.join('')}</g>`); return this; }
  toString() { return `<g fill="${this.color}" stroke="${this.color}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${this.dx * LIGHT.k} ${this.dy})">${this.under.join('')}</g>` + this.body.join(''); }
}
// Tapered ink stroke: brows, lashes, creases, smile lines, hair strands, speed lines. taper = [start, end] share of w; peak = position of full width.
export function line(pts, w = 5, { color = INK, taper = [0.15, 0.05], peak = 0.45, opacity = 1 } = {}) {
  const s = sample(pts, false, Math.max(1.5, Math.min(3.5, w * 0.35))), m = s.length, L = [], R = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (m - 1), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const e = u < peak ? taper[0] + (1 - taper[0]) * Math.sin((u / peak) * Math.PI / 2) : taper[1] + (1 - taper[1]) * Math.sin(((1 - u) / (1 - peak)) * Math.PI / 2), h = (w * e) / 2;
    L.push([s[i][0] + nx * h, s[i][1] + ny * h]); R.push([s[i][0] - nx * h, s[i][1] - ny * h]);
  }
  const caps = [[s[0], taper[0]], [s[m - 1], taper[1]]].filter(c => c[1] > 0.15).map(([p, e]) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f((w * e) / 2)}"/>`).join('');
  return `<g fill="${color}"${opacity < 1 ? ` opacity="${opacity}"` : ''}><path d="${poly([...L, ...R.reverse()])}"/>${caps}</g>`;
}
export const dab = (d, fill, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const soft = (body, sd) => { const q = uid('s'); return `<filter id="${q}" x="-60%" y="-60%" width="220%" height="220%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd}"/></filter><g filter="url(#${q})">${body}</g>`; };
export const shine = (cx, cy, rx, ry, rot = 0, op = 0.9) => `<ellipse cx="${f(cx)}" cy="${f(cy)}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${f(cx)} ${f(cy)})" fill="#fff" opacity="${op}"/>`;
export const at = (x, y, rot, s, body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${s})">${body}</g>`;

// ---------- eyes: the heart of the style ----------
// One tall egg-shaped eye. look = [-1..1, -1..1]; lid 0 (wide open) .. 0.7 (sleepy, sly); under 0..0.5 lower lid pushed up by a smile; squash widens it.
export function eye(cx, cy, w, h, { rot = 0, look = [0.2, 0.1], lid = 0, lidRot = 0, under = 0, lidColor = '#E8A06F', white = '#FFFDF6', pupil = INK, pw = 0.46, ph = 0.52, line: lw = 4.5, lash = 0 } = {}) {
  const e = C([[0, -h / 2], [w * 0.4, -h * 0.3], [w / 2, h * 0.1], [w * 0.3, h * 0.44], [0, h / 2], [-w * 0.3, h * 0.44], [-w / 2, h * 0.1], [-w * 0.4, -h * 0.3]]);
  const px = look[0] * w * 0.25, py = h * 0.06 + look[1] * h * 0.22, rx = w * pw / 2, ry = h * ph / 2, ly = -h / 2 + h * lid, uy = h / 2 - h * under, id = uid('e');
  return `<g transform="translate(${f(cx)} ${f(cy)}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="${white}"/><g clip-path="url(#${id})">` +
    `<ellipse cx="${f(px)}" cy="${f(py)}" rx="${f(rx)}" ry="${f(ry)}" fill="${pupil}"/><ellipse cx="${f(px - rx * 0.3)}" cy="${f(py - ry * 0.42)}" rx="${f(rx * 0.34)}" ry="${f(ry * 0.3)}" fill="#fff"/><circle cx="${f(px + rx * 0.34)}" cy="${f(py + ry * 0.42)}" r="${f(rx * 0.15)}" fill="#fff" opacity=".85"/>` +
    (lid ? `<g transform="rotate(${lidRot})"><path d="M${-w} ${-h}H${w}V${f(ly)}Q0 ${f(ly + h * 0.1)} ${-w} ${f(ly)}Z" fill="${lidColor}"/><path d="M${-w} ${f(ly)}Q0 ${f(ly + h * 0.1)} ${w} ${f(ly)}" transform="scale(1 1)" fill="none" stroke="${INK}" stroke-width="${lw * 1.15}"/></g>` : '') +
    (under ? `<path d="M${-w} ${h}H${w}V${f(uy)}Q0 ${f(uy - h * 0.12)} ${-w} ${f(uy)}Z" fill="${lidColor}"/><path d="M${-w} ${f(uy)}Q0 ${f(uy - h * 0.12)} ${w} ${f(uy)}" fill="none" stroke="${INK}" stroke-width="${lw * 0.8}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/>` + (lash ? [0, 1, 2].map(i => { const a = (-0.55 + i * 0.3) * lash; return line([[w * (0.18 + i * 0.13) * Math.sign(lash), -h * (0.47 - i * 0.08)], [w * (0.34 + i * 0.17) * Math.sign(lash), -h * (0.62 - i * 0.13)]], lw * 1.1, { taper: [1, 0.1], peak: 0.05 }); }).join('') : '') + `</g>`;
}
