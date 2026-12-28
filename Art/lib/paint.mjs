// paint.mjs: gouache backgrounds for the Harbour Matinee look. No ink lines here. Light comes from the UPPER LEFT.
// Everything returns SVG markup. d = path string (use C(), ellipse(), rrect(), poly() from toon.mjs / kit.mjs). Seeds keep pictures identical from run to run.
import { rng, uid, C, sample, poly, mix } from './toon.mjs';
export { mix };
const f = n => +(+n).toFixed(1), R = (r, a, b) => a + r() * (b - a);
const box = d => { const n = d.match(/-?\d*\.?\d+(?:e-?\d+)?/g).map(Number); let X = [], Y = []; for (let i = 0; i + 1 < n.length; i += 2) { X.push(n[i]); Y.push(n[i + 1]); } return [Math.min(...X), Math.min(...Y), Math.max(...X), Math.max(...Y)]; };

// One brush mark: a flat bristle stroke with a slightly ragged start and end. pts = spine, w = width.
export function mark(pts, w, r, flat = 0.75) {
  const s = sample(pts, false, Math.max(6, w * 0.6)), m = s.length, L = [], Q = [];
  for (let i = 0; i < m; i++) {
    const a = s[Math.max(0, i - 1)], b = s[Math.min(m - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, u = i / (m - 1), nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l;
    const e = Math.min(1, Math.min(u, 1 - u) * 8 + flat), h = w / 2 * e;
    L.push([s[i][0] + nx * h * R(r, .88, 1.08), s[i][1] + ny * h * R(r, .88, 1.08)]); Q.push([s[i][0] - nx * h * R(r, .88, 1.08), s[i][1] - ny * h * R(r, .88, 1.08)]);
  }
  return poly([...L, ...Q.reverse()]);
}
// Many overlapping brush marks, clipped to a shape. dir = angle in degrees, or (x, y) => angle for strokes that follow a form. colors = palette; where(x, y, r) may return a colour or null.
export function strokes(d, colors, { n = 60, len = 120, w = 26, dir = 0, wob = 10, op = [.25, .6], seed = 1, where, area } = {}) {
  const r = rng(seed), [x0, y0, x1, y1] = area || box(d), c = uid('k'); let out = '';
  for (let i = 0; i < n; i++) {
    const x = R(r, x0 - len * .3, x1 + len * .3), y = R(r, y0, y1), a = ((typeof dir === 'function' ? dir(x, y) : dir) + R(r, -wob, wob)) * Math.PI / 180, l = len * R(r, .55, 1.3) / 2, dx = Math.cos(a) * l, dy = Math.sin(a) * l, b = R(r, -.12, .12) * l;
    const col = where ? where(x, y, r) : colors[Math.floor(r() * colors.length)]; if (!col) continue;
    out += `<path d="${mark([[x - dx, y - dy], [x - dy * b / l, y + dx * b / l], [x + dx, y + dy]], w * R(r, .6, 1.35), r)}" fill="${col}" opacity="${f(R(r, ...op) * 100) / 100}"/>`;
  }
  return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${out}</g>`;
}
// Shared filters. Put paintDefs() once at the top of the picture, then use rough(body, amount 1..3) for hand-painted edges and blur(body, sd) for airbrushed parts.
export const paintDefs = () => '<defs>' + [[1, 3, .035], [2, 6, .022], [3, 12, .014]].map(([i, s, q]) => `<filter id="rough${i}" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="${q}" numOctaves="3" seed="${i * 7}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${s}" xChannelSelector="R" yChannelSelector="G"/></filter>`).join('') +
  `<filter id="tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".8 .55" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .5  0 0 0 0 .45  0 0 0 0 .4  0 0 0 -1.6 1.05"/></filter>` +
  `<filter id="wash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".004 .007" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .32  0 0 0 0 .3  0 0 0 0 .45  0 0 0 -2.2 1.2"/></filter></defs>`;
export const rough = (body, k = 1) => `<g filter="url(#rough${k})">${body}</g>`;
export const blur = (body, sd) => { const q = uid('q'); return `<filter id="${q}" x="-40%" y="-40%" width="180%" height="180%" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd}"/></filter><g filter="url(#${q})">${body}</g>`; };
// Paper tooth and uneven pigment over the finished plate (last layer). Subtle on purpose.
export const paper = (x, y, w, h, op = .16) => `<g style="mix-blend-mode:multiply"><rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#wash)" opacity="${op}"/><rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#tooth)" opacity="${op * 1.1}"/></g>`;
// Cheap soft light or shadow without a filter.
export const glow = (cx, cy, rx, ry, color = '#FFF3CF', op = .6, blend) => { const q = uid('gl'); return `<radialGradient id="${q}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset=".55" stop-color="${color}" stop-opacity="${f(op * 36) / 100}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${q})"${blend ? ` style="mix-blend-mode:${blend}"` : ''}/>`; };
export const grad = (stops, { x1 = 0, y1 = 0, x2 = 0, y2 = 1 } = {}) => { const q = uid('gr'); return { def: `<linearGradient id="${q}" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a]) => `<stop offset="${o}" stop-color="${c}"${a != null ? ` stop-opacity="${a}"` : ''}/>`).join('')}</linearGradient>`, fill: `url(#${q})` }; };
// A painted surface in one call: gradient from hi (upper left) to lo (lower right), brush marks in between, a lit edge and a shaded edge, ragged outline.
export function painted(d, { hi, mid, lo, dir = 0, n = 50, len = 110, w = 24, seed = 1, op = [.2, .5], edge = 1, k = 1, extra = '', angle = [0, 0, .5, 1] } = {}) {
  const q = grad([[0, hi], [.5, mid], [1, lo]], { x1: angle[0], y1: angle[1], x2: angle[2], y2: angle[3] }), c = uid('pd');
  return rough(`${q.def}<path d="${d}" fill="${q.fill}"/>${strokes(d, [hi, mid, lo, mix(hi, mid, .5), mix(mid, lo, .5)], { n, len, w, dir, seed, op })}${extra}` +
    (edge ? `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})" fill="none"><path d="${d}" transform="translate(3 3)" stroke="${mix(hi, '#FFFFFF', .45)}" stroke-width="${5 * edge}" opacity=".55"/><path d="${d}" transform="translate(-3 -4)" stroke="${mix(lo, '#2B2350', .3)}" stroke-width="${7 * edge}" opacity=".4"/></g>` : ''), k);
}
// Dry brush: a bundle of broken bristle lines. Wood grain, water glints, worn paint, light on an edge.
export function dry(pts, w, color, { op = .6, bristles = 7, gap = .5, seed = 1 } = {}) {
  const r = rng(seed), s = sample(pts, false, 14); let out = '';
  for (let b = 0; b < bristles; b++) {
    const o = (b / (bristles - 1 || 1) - .5) * w, P = s.map((p, i) => { const q = s[Math.min(s.length - 1, i + 1)], a = s[Math.max(0, i - 1)], l = Math.hypot(q[0] - a[0], q[1] - a[1]) || 1; return [p[0] - (q[1] - a[1]) / l * o + R(r, -.6, .6), p[1] + (q[0] - a[0]) / l * o + R(r, -.6, .6)]; });
    const dash = Array.from({ length: 6 }, (_, i) => f(i % 2 ? R(r, 4, 60) * gap : R(r, 20, 130))).join(' ');
    out += `<path d="${poly(P, false)}" stroke-width="${f(w / bristles * R(r, .5, 1.5))}" stroke-dasharray="${dash}" stroke-dashoffset="${f(R(r, 0, 90))}" opacity="${f(R(r, .4, 1) * 100) / 100}"/>`;
  }
  return `<g fill="none" stroke="${color}" stroke-linecap="round" opacity="${op}">${out}</g>`;
}
// Big soft cumulus: lit top left, cool shade lower right, bottom melting into the sky.
export function cloud(cx, cy, w, h, { seed = 1, light = '#FFFDF4', mid = '#EAF3F4', shade = '#B9D5E2', op = 1 } = {}) {
  const r = rng(seed), n = 7, P = []; let lob = '';
  for (let i = 0; i < n; i++) { const u = i / (n - 1), rr = h * (.26 + .3 * Math.sin(Math.PI * (.12 + u * .76))) * R(r, .85, 1.2), x = cx - w / 2 + rr * .6 + u * (w - rr * 1.2), y = cy - rr * .35 - Math.sin(Math.PI * u) * h * .22 * R(r, .7, 1.2); P.push([x, y, rr]); }
  const c = (k, dx, dy, s, col, o) => P.map(([x, y, q]) => `<ellipse cx="${f(x + dx * q)}" cy="${f(y + dy * q)}" rx="${f(q * s * 1.12)}" ry="${f(q * s)}" fill="${col}" opacity="${o}"/>`).join('');
  const m = uid('cm'), g = grad([[0, '#fff'], [.72, '#fff'], [1, '#000']]);
  lob = rough(c(0, 0, 0, 1, shade, 1) + c(1, -.08, -.1, .92, mid, 1), 3) + blur(c(2, -.2, -.24, .66, light, .95), h * .035) + rough(c(3, -.3, -.36, .38, light, .8), 2);
  return `<mask id="${m}" maskUnits="userSpaceOnUse" x="${f(cx - w)}" y="${f(cy - h * 1.6)}" width="${f(w * 2)}" height="${f(h * 2.1)}">${g.def}<rect x="${f(cx - w)}" y="${f(cy - h * 1.6)}" width="${f(w * 2)}" height="${f(h * 1.92)}" fill="${g.fill}"/></mask><g mask="url(#${m})" opacity="${op}">${lob}</g>`;
}
// Calm water in perspective: horizon at y, front edge at y + h. Marks get longer and further apart towards the viewer.
export function water(x, y, w, h, { far = '#A9DCE2', mid = '#5FC3CD', near = '#2F9DB4', light = '#EAFBF7', seed = 1, n = 260 } = {}) {
  const r = rng(seed), g = grad([[0, far], [.35, mid], [1, near]]); let m = '';
  for (let i = 0; i < n; i++) { const u = Math.pow(r(), 1.5), yy = y + u * h, l = 16 + u * 150 * R(r, .5, 1.4), t = 1.6 + u * 13 * R(r, .5, 1.2), xx = R(r, x - 40, x + w + 40), c = r() < .4 ? mix(near, '#1D6F93', .5) : r() < .55 ? light : mid; m += `<path d="${mark([[xx - l / 2, yy], [xx, yy + R(r, -.25, .25) * t], [xx + l / 2, yy]], t, r, .15)}" fill="${c}" opacity="${f(R(r, .18, .6) * 100) / 100}"/>`; }
  return `${g.def}<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${g.fill}"/>${rough(m, 1)}`;
}
