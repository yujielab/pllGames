// kit.mjs: small cartoon-vector toolkit. Every function returns SVG markup or an SVG path string.
let _n = 0;
export const uid = (p = 'u') => `${p}${(++_n).toString(36)}`;
const f = n => +n.toFixed(2);

// ---------- randomness (seeded, so output is reproducible) ----------
export function rng(seed = 1) {
  let a = seed >>> 0;
  return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}

// ---------- path builders (return "d" strings) ----------
// Smooth curve through points. Mark a point as a hard corner with [x, y, 'c'].
export function smooth(pts, { closed = true, k = 1 } = {}) {
  const n = pts.length, at = i => closed ? pts[(i + n) % n] : pts[Math.max(0, Math.min(n - 1, i))];
  let d = `M${f(pts[0][0])},${f(pts[0][1])}`;
  for (let i = 0; i < (closed ? n : n - 1); i++) {
    const p0 = at(i - 1), p1 = at(i), p2 = at(i + 1), p3 = at(i + 2);
    const c1 = p1[2] === 'c' ? [p1[0] + (p2[0] - p1[0]) / 3, p1[1] + (p2[1] - p1[1]) / 3]
                             : [p1[0] + ((p2[0] - p0[0]) / 6) * k, p1[1] + ((p2[1] - p0[1]) / 6) * k];
    const c2 = p2[2] === 'c' ? [p2[0] - (p2[0] - p1[0]) / 3, p2[1] - (p2[1] - p1[1]) / 3]
                             : [p2[0] - ((p3[0] - p1[0]) / 6) * k, p2[1] - ((p3[1] - p1[1]) / 6) * k];
    d += `C${f(c1[0])},${f(c1[1])} ${f(c2[0])},${f(c2[1])} ${f(p2[0])},${f(p2[1])}`;
  }
  return d + (closed ? 'Z' : '');
}
// Polygon with rounded corners. Points [x, y] use radius r; [x, y, 12] overrides it for that corner.
export function rpoly(pts, r = 0) {
  const n = pts.length; let d = '';
  for (let i = 0; i < n; i++) {
    const a = pts[(i - 1 + n) % n], b = pts[i], c = pts[(i + 1) % n];
    const v1 = [a[0] - b[0], a[1] - b[1]], v2 = [c[0] - b[0], c[1] - b[1]];
    const l1 = Math.hypot(...v1), l2 = Math.hypot(...v2), q = Math.min(b[2] ?? r, l1 / 2, l2 / 2);
    const s = [b[0] + (v1[0] / l1) * q, b[1] + (v1[1] / l1) * q], e = [b[0] + (v2[0] / l2) * q, b[1] + (v2[1] / l2) * q];
    d += `${i ? 'L' : 'M'}${f(s[0])},${f(s[1])}Q${f(b[0])},${f(b[1])} ${f(e[0])},${f(e[1])}`;
  }
  return d + 'Z';
}
export const ellipse = (cx, cy, rx, ry = rx) =>
  `M${f(cx - rx)},${f(cy)}A${f(rx)},${f(ry)} 0 1 1 ${f(cx + rx)},${f(cy)}A${f(rx)},${f(ry)} 0 1 1 ${f(cx - rx)},${f(cy)}Z`;
export const rrect = (x, y, w, h, r = 0) => rpoly([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r);
// Organic closed blob. p = 2 is an ellipse, 2.6-4 is boxier. jitter 0.02-0.12 roughens the edge.
export function blob({ cx, cy, rx, ry = rx, n = 14, jitter = 0.05, seed = 1, p = 2, rot = 0 }) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rot, c = Math.cos(a), s = Math.sin(a), j = 1 + (r() - 0.5) * 2 * jitter;
    pts.push([cx + Math.sign(c) * Math.abs(c) ** (2 / p) * rx * j, cy + Math.sign(s) * Math.abs(s) ** (2 / p) * ry * j]);
  }
  return smooth(pts);
}
// Ruffled closed edge (lettuce, cloth, foam). waves = number of ruffles, amp = depth as a fraction of the radius.
export function frill({ cx, cy, rx, ry = rx, waves = 18, amp = 0.1, seed = 1, irregular = 0.5, p = 2 }) {
  const r = rng(seed), pts = [];
  for (let i = 0; i < waves * 2; i++) {
    const a = ((i + (r() - 0.5) * irregular) / (waves * 2)) * Math.PI * 2, c = Math.cos(a), s = Math.sin(a);
    const m = (i % 2 ? 1 + amp * (0.6 + r() * 0.8) : 1 - amp * (0.4 + r() * 0.6));
    pts.push([cx + Math.sign(c) * Math.abs(c) ** (2 / p) * rx * m, cy + Math.sign(s) * Math.abs(s) ** (2 / p) * ry * m]);
  }
  return smooth(pts);
}
// Points spread evenly at random inside a test function; good for seeds, speckles, bubbles.
export function scatter({ x, y, w, h, count, min = 10, seed = 1, inside = () => true }) {
  const r = rng(seed), out = []; let guard = count * 60;
  while (out.length < count && guard--) {
    const p = [x + r() * w, y + r() * h];
    if (inside(p[0], p[1]) && out.every(q => Math.hypot(q[0] - p[0], q[1] - p[1]) > min)) out.push([...p, r()]);
  }
  return out;
}

// ---------- ink ----------
// Tapered brush line through points, returned as a filled shape. This is what makes line art look hand-inked:
// use it for mouths, brows, creases, folds, hair strands, wood grain. taper = [start, end] 0..1 of full width.
export function brush(pts, w = 6, { color = '#17355E', taper = [0, 0], peak = 0.5, opacity = 1 } = {}) {
  const s = [], n = pts.length;
  for (let i = 0; i < n - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(n - 1, i + 2)];
    const steps = Math.max(6, Math.ceil(Math.hypot(p2[0] - p1[0], p2[1] - p1[1]) / 8));
    for (let j = 0; j < steps + (i === n - 2 ? 1 : 0); j++) {
      const t = j / steps, t2 = t * t, t3 = t2 * t;
      s.push([0, 1].map(k => 0.5 * (2 * p1[k] + (p2[k] - p0[k]) * t + (2 * p0[k] - 5 * p1[k] + 4 * p2[k] - p3[k]) * t2 + (3 * p1[k] - p0[k] - 3 * p2[k] + p3[k]) * t3)));
    }
  }
  const m = s.length, L = [], R = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l, u = i / (m - 1);
    const e = u < peak ? taper[0] + (1 - taper[0]) * Math.sin((u / peak) * Math.PI / 2) : taper[1] + (1 - taper[1]) * Math.sin(((1 - u) / (1 - peak)) * Math.PI / 2);
    const h = (w * e) / 2; L.push([s[i][0] + nx * h, s[i][1] + ny * h]); R.push([s[i][0] - nx * h, s[i][1] - ny * h]);
  }
  const d = 'M' + L.concat(R.reverse()).map(p => `${f(p[0])},${f(p[1])}`).join('L') + 'Z';
  const caps = [[s[0], taper[0]], [s[m - 1], taper[1]]].filter(c => c[1] > 0.15).map(([p, e]) => `<circle cx="${f(p[0])}" cy="${f(p[1])}" r="${f((w * e) / 2)}"/>`).join('');
  return `<g fill="${color}" opacity="${opacity}"><path d="${d}"/>${caps}</g>`;
}

// ---------- the main fill: flat colour + clipped detail + crescent shadow + crescent light + outline ----------
// shade / light are painted over the detail, so texture sits inside the lighting.
// sx, sy move the shadow edge (light comes from the upper left by default). heavy thickens the lower-right outline.
export function cel(d, { fill, shade = '#17355E', shadeOp = 0.2, sx = 14, sy = 16, light = '#fff', lightOp = 0.35, lx = 7, ly = 8,
  line = '#17355E', w = 7, heavy = 0, detail = '', over = '', opacity = 1 } = {}) {
  const c = uid('c'), m1 = uid('m'), m2 = uid('m');
  return `<g opacity="${opacity}"><defs><clipPath id="${c}"><path d="${d}"/></clipPath>` +
    `<mask id="${m1}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19998" height="19998"><rect x="-9999" y="-9999" width="19998" height="19998" fill="#fff"/><path d="${d}" transform="translate(${-sx},${-sy})" fill="#000"/></mask>` +
    `<mask id="${m2}" maskUnits="userSpaceOnUse" x="-9999" y="-9999" width="19998" height="19998"><rect x="-9999" y="-9999" width="19998" height="19998" fill="#fff"/><path d="${d}" transform="translate(${lx},${ly})" fill="#000"/></mask></defs>` +
    (heavy && line !== 'none' ? `<path d="${d}" transform="translate(${heavy * 0.45},${heavy})" fill="${line}" stroke="${line}" stroke-width="${w}" stroke-linejoin="round"/>` : '') +
    `<path d="${d}" fill="${fill}"/><g clip-path="url(#${c})">${detail}` +
    (shadeOp ? `<g mask="url(#${m1})"><path d="${d}" fill="${shade}" opacity="${shadeOp}"/></g>` : '') +
    (lightOp ? `<g mask="url(#${m2})"><path d="${d}" fill="${light}" opacity="${lightOp}"/></g>` : '') + `${over}</g>` +
    (line === 'none' || !w ? '' : `<path d="${d}" fill="none" stroke="${line}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`) + `</g>`;
}
export const clip = (d, body) => { const c = uid('k'); return `<defs><clipPath id="${c}"><path d="${d}"/></clipPath></defs><g clip-path="url(#${c})">${body}</g>`; };
export const path = (d, a = {}) => `<path d="${d}" ${Object.entries({ fill: 'none', ...a }).map(([k, v]) => `${k}="${v}"`).join(' ')}/>`;
export const stroke = (d, color = '#17355E', w = 6, a = {}) => path(d, { stroke: color, 'stroke-width': w, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a });
export const gloss = (cx, cy, rx, ry, rot = 0, op = 0.75, color = '#fff') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${cx} ${cy})" fill="${color}" opacity="${op}"/>`;
export const contact = (cx, cy, rx, ry, op = 0.22, color = '#17355E') => `<ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="${color}" opacity="${op}"/>`;
export const g = ({ x = 0, y = 0, rot = 0, s = 1, sx = s, sy = s, op = 1 } = {}, ...body) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(rot)}) scale(${f(sx * 1000) / 1000} ${f(sy * 1000) / 1000})" opacity="${op}">${body.join('')}</g>`;
export function linear(stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) { const id = uid('l'); return { id, url: `url(#${id})`, def: `<defs><linearGradient id="${id}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient></defs>` }; }
export function radial(stops, { cx = 0.5, cy = 0.5, r = 0.5 } = {}) { const id = uid('r'); return { id, url: `url(#${id})`, def: `<defs><radialGradient id="${id}" cx="${cx}" cy="${cy}" r="${r}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</radialGradient></defs>` }; }

// ---------- lettering ----------
// Fonts: KuaiLe (rounded playful Chinese), HuangYou (bold condensed Chinese signage), Lilita, Titan, Chango, Baloo, Fredoka (Latin), NotoBlack (fallback).
export function text(str, x, y, { size = 48, font = 'KuaiLe', fill = '#17355E', stroke: st = 'none', sw = 0, anchor = 'middle', rot = 0, spacing = 0, extra = '' } = {}) {
  const esc = String(str).replace(/&/g, '&amp;').replace(/</g, '&lt;');
  return `<text x="${x}" y="${y}" font-family="${font}, KuaiLe, NotoBlack" font-size="${size}" fill="${fill}" text-anchor="${anchor}" letter-spacing="${spacing}" ${st !== 'none' ? `stroke="${st}" stroke-width="${sw}" stroke-linejoin="round" paint-order="stroke"` : ''} transform="rotate(${rot} ${x} ${y})" ${extra}>${esc}</text>`;
}
export const svg = (w, h, ...body) => `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${body.join('')}</svg>`;
