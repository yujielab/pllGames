// gouache.mjs: copy of toon/bay/paint.mjs plus the painted foam of toon/bay/shop.mjs, so that the wave prank does not depend on the bay folder. No ink. Light from the UPPER LEFT. Everything returns SVG markup or a path string.
import { rng, uid as kitUid, C, sample, poly, mix } from '../../lib/toon.mjs';
const uid = p => kitUid(`prk_${p}_`);                                      // own prefix, so ids never meet those of the characters
const FX = id => `prk_${id}`;
export { rng, uid, C, sample, poly, mix };
const f = n => +(+n).toFixed(1);
export const R = (r, a, b) => a + r() * (b - a);
export const lerp = (a, b, t) => a + (b - a) * t;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const bb = d => { const n = d.match(/-?\d*\.?\d+/g).map(Number); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (let i = 0; i + 1 < n.length; i += 2) { x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]); y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]); } return [x0, y0, x1, y1]; };
// colour from a ramp (light to dark), t = 0..1
export const tone = (ramp, t) => { const u = clamp(t) * (ramp.length - 1), i = Math.min(ramp.length - 2, Math.floor(u)); return ramp.length < 2 ? ramp[0] : mix(ramp[i], ramp[i + 1], u - i); };

// ---------- shared filters ----------
// e1..e3: hand-cut, slightly dry edges (small / medium / large shapes). dryH / dryV: bristle streaks break the paint open. silkH / silkV: the same, gentler.
export const defs = () => {
  const edge = (id, q, s, o, sd) => `<filter id="${FX(id)}" x="-4%" y="-4%" width="108%" height="108%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${q}" numOctaves="${o}" seed="${sd}" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${s}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".6"/></filter>`;
  const dry = (id, q, a, b, s) => `<filter id="${FX(id)}" x="-3%" y="-3%" width="106%" height="106%" color-interpolation-filters="sRGB"><feTurbulence type="fractalNoise" baseFrequency="${q}" numOctaves="3" seed="${s}" result="n"/><feColorMatrix in="n" values="0 0 0 0 1  0 0 0 0 1  0 0 0 0 1  ${a} 0 0 0 ${b}" result="m"/><feDisplacementMap in="SourceGraphic" in2="n" scale="5" xChannelSelector="G" yChannelSelector="B" result="d"/><feComposite in="d" in2="m" operator="in"/></filter>`;
  return '<defs>' + edge('e1', .03, 5.5, 2, 7) + edge('e2', .022, 9, 3, 11) + edge('e3', .014, 20, 4, 5) +
    dry('dryH', '.007 .16', 9, -3.9, 3) + dry('dryV', '.16 .007', 9, -3.9, 8) + dry('silkH', '.006 .09', 3.4, -.95, 13) + dry('silkV', '.09 .006', 3.4, -.95, 17) +
    `<filter id="prk_tooth" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".75 .6" numOctaves="2" seed="4"/><feColorMatrix values="0 0 0 0 .42  0 0 0 0 .36  0 0 0 0 .38  0 0 0 -2 1.15"/></filter>` +
    `<filter id="prk_toothL" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".5 .42" numOctaves="2" seed="21"/><feColorMatrix values="0 0 0 0 1  0 0 0 0 .98  0 0 0 0 .92  0 0 0 -2.6 1.2"/></filter>` +
    `<filter id="prk_wash" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency=".0045 .007" numOctaves="4" seed="9"/><feColorMatrix values="0 0 0 0 .4  0 0 0 0 .38  0 0 0 0 .5  0 0 0 -2.2 1.2"/></filter></defs>`;
};
export const fx = (id, body, op = 1) => `<g filter="url(#${FX(id)})"${op < 1 ? ` opacity="${op}"` : ''}>${body}</g>`;
export const grp = (body, a = '') => `<g ${a}>${body}</g>`;
export const mul = (body, op = 1) => `<g style="mix-blend-mode:multiply" opacity="${op}">${body}</g>`;
export const clip = (d, body) => { const c = uid('k'); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${body}</g>`; };
export const blur = (body, sd, a) => { const q = uid('q'); return `<filter id="${q}" ${a ? `filterUnits="userSpaceOnUse" x="${a[0]}" y="${a[1]}" width="${a[2]}" height="${a[3]}"` : 'x="-50%" y="-50%" width="200%" height="200%"'} color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="${sd}"/></filter><g filter="url(#${q})">${body}</g>`; };
export const P = (d, fill, op = 1) => `<path d="${d}" fill="${fill}"${op < 1 ? ` opacity="${op}"` : ''}/>`;
export const grad = (stops, x1 = 0, y1 = 0, x2 = 0, y2 = 1, abs) => { const q = uid('g'); return { def: `<linearGradient id="${q}" ${abs ? 'gradientUnits="userSpaceOnUse" ' : ''}x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`, fill: `url(#${q})` }; };
export const glow = (cx, cy, rx, ry, color, op = .6, rot = 0) => { const q = uid('gl'); return `<radialGradient id="${q}"><stop offset="0" stop-color="${color}" stop-opacity="${op}"/><stop offset=".3" stop-color="${color}" stop-opacity="${f(op * 720) / 1000}"/><stop offset=".65" stop-color="${color}" stop-opacity="${f(op * 220) / 1000}"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient><ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" fill="url(#${q})"${rot ? ` transform="rotate(${rot} ${cx} ${cy})"` : ''}/>`; };
// paper tooth, light specks and uneven pigment over a finished picture
export const paper = (x, y, w, h, op = 1) => { const r = (id, o) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" filter="url(#${FX(id)})" opacity="${f(o * op * 100) / 100}"/>`; return `<g style="mix-blend-mode:multiply">${r('wash', .15)}${r('tooth', .24)}</g>${r('toothL', .13)}`; };

// ---------- brush marks ----------
// One flat-brush stroke: belly of paint with combed, broken ends. ang in degrees.
export function flat(x, y, len, w, ang, r, { bend = 0, rag = .8, taper = 0 } = {}) {
  const k = Math.max(3, Math.min(8, Math.round(w / 4))), l = len / 2, a = ang * Math.PI / 180, ca = Math.cos(a), sa = Math.sin(a), out = [];
  const at = (u, v) => { const s = u / l, h = v * (1 - taper * s * s) + bend * (1 - s * s); out.push([x + u * ca - h * sa, y + u * sa + h * ca]); };
  const nb = Math.max(2, Math.round(len / 60)), edge = (sg) => { for (let i = 1; i < nb; i++) at(sg * (-l + len * i / nb), -sg * w / 2 * R(r, .9, 1.08)); };
  const end = sg => { for (let i = 0; i < k; i++) { const e = l - R(r, 0, rag) * Math.min(w * 1.2, l * .7), v0 = -w / 2 + w * i / k, v1 = -w / 2 + w * (i + 1) / k; at(sg * e, sg * v0); at(sg * (e - R(r, 0, w * .12)), sg * v1); } };
  edge(1); end(1); edge(-1); end(-1); return poly(out);
}
// Soft lens-shaped dab, for water, leaves and cloud bellies
export function dab(x, y, len, w, r, ang = 0) { const l = len / 2, h = w / 2, a = ang * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), q = [[-l, R(r, -.2, .2) * h], [-l * .45, -h * R(r, .7, 1.1)], [l * .4, -h * R(r, .6, 1)], [l, R(r, -.3, .3) * h], [l * .5, h * R(r, .5, 1)], [-l * .4, h * R(r, .7, 1.1)]]; return C(q.map(([u, v]) => [x + u * c - v * s, y + u * s + v * c])); }
// Many marks inside a shape. col(x, y, r) returns a colour (or null). dir: angle or (x, y) => angle.
export function strokes(d, col, { n = 60, len = 120, w = 24, dir = 0, wob = 5, op = [.35, .8], seed = 1, area, bend = .05, rag, taper, noclip } = {}) {
  const r = rng(seed), [x0, y0, x1, y1] = area || bb(d); let o = '';
  for (let i = 0; i < n; i++) { const x = R(r, x0, x1), y = R(r, y0, y1), c = col(x, y, r); if (!c) continue; const L = len * R(r, .55, 1.35); o += P(flat(x, y, L, w * R(r, .55, 1.35), (typeof dir === 'function' ? dir(x, y) : dir) + R(r, -wob, wob), r, { bend: L * R(r, -bend, bend), rag, taper }), c, f(R(r, ...op) * 100) / 100); }
  return noclip ? o : clip(d, o);
}
// A painted surface: flat ground, brush marks that turn from light (upper left) to shade (lower right), a lit edge and a cool shaded edge. ramp = light .. dark.
export function surf(d, ramp, { n = 24, len = 110, w = 16, dir = 0, wob = 3, op = [.35, .8], seed = 1, ax = .3, ay = .5, base = .12, vary = .4, hi = .55, lo = .4, ew = 4, over = '', rag } = {}) {
  const [x0, y0, x1, y1] = bb(d), T = (x, y) => base + ax * (x - x0) / (x1 - x0 || 1) + ay * (y - y0) / (y1 - y0 || 1), g = grad([[0, tone(ramp, base + vary * .2)], [1, tone(ramp, base + (ax + ay) * .8 + vary * .2)]], 0, 0, ax > ay ? 1 : .4, 1);
  return g.def + P(d, g.fill) + clip(d, strokes(d, (x, y, r) => tone(ramp, T(x, y) + R(r, -vary / 2, vary / 2)), { n, len, w, dir, wob, op, seed, rag, noclip: 1 }) + over +
    (hi ? `<path d="${d}" transform="translate(${ew * .5} ${ew * .5})" fill="none" stroke="${mix(ramp[0], '#FFFDF2', .6)}" stroke-width="${ew}" opacity="${hi}"/>` : '') + (lo ? `<path d="${d}" transform="translate(${-ew * .5} ${-ew * .5})" fill="none" stroke="${mix(ramp[ramp.length - 1], '#3B3560', .35)}" stroke-width="${ew}" opacity="${lo}"/>` : ''));
}
// Bristle lines along a path: wood grain, worn paint, glints on an edge
export function dry(pts, w, color, { op = .6, b = 6, gap = .6, seed = 1, wob = .7 } = {}) {
  const r = rng(seed), s = sample(pts, false, 16); let o = '';
  for (let i = 0; i < b; i++) { const off = (b > 1 ? i / (b - 1) - .5 : 0) * w, q = s.map((p, j) => { const n = s[Math.min(s.length - 1, j + 1)], a = s[Math.max(0, j - 1)], l = Math.hypot(n[0] - a[0], n[1] - a[1]) || 1; return [p[0] - (n[1] - a[1]) / l * off + R(r, -wob, wob), p[1] + (n[0] - a[0]) / l * off + R(r, -wob, wob)]; });
    const D = Array.from({ length: 6 }, (_, k) => f(k % 2 ? R(r, 8, 90) * gap : R(r, 14, 110))).join(' ');
    o += `<path d="${poly(q, false)}" stroke-width="${f(w / b * R(r, .4, 1.3))}" stroke-dasharray="${D}" stroke-dashoffset="${f(R(r, 0, 200))}" opacity="${f(R(r, .4, 1) * 100) / 100}"/>`; }
  return `<g fill="none" stroke="${color}" stroke-linecap="round" opacity="${op}">${o}</g>`;
}
// Hand-cut board: four corners, each a little off, edges bow. warp bends the whole building.
export function board([a, b, c, d], r, { j = 1.6, amp = 1.1, step = 90, warp = (x, y) => [x, y] } = {}) {
  const K = [a, b, c, d].map(p => [p[0] + R(r, -j, j), p[1] + R(r, -j, j)]), out = [];
  for (let i = 0; i < 4; i++) { const p = K[i], q = K[(i + 1) % 4], L = Math.hypot(q[0] - p[0], q[1] - p[1]), n = Math.max(1, Math.round(L / step)), nx = -(q[1] - p[1]) / L, ny = (q[0] - p[0]) / L; out.push([...warp(...p), 'c']); for (let k = 1; k < n; k++) { const o = R(r, -amp, amp), t = k / n; out.push(warp(p[0] + (q[0] - p[0]) * t + nx * o, p[1] + (q[1] - p[1]) * t + ny * o)); } }
  return C(out);
}
export const box = (x, y, w, h, r, o) => board([[x, y], [x + w, y], [x + w, y + h], [x, y + h]], r, o);

// ---------- cumulus ----------
// lobes = [[x, y, radius], ...] back to front, in cloud units. One silhouette in cool shade; every puff catches the sun on its upper left with a firm edge
// and loses itself in the shade on the lower right, the way it is done with an airbrush over a frisket.
export function cloud(cx, cy, s, lobes, { seed = 1, op = 1, light = '#FFFCEF', mid = '#EEF0E8', shade = '#C3D8E1', deep = '#A9C8D7', base = .55, flatten = 1 } = {}) {
  const r = rng(seed), q = uid('cl'), m = uid('cm'), k0 = uid('ck'); let o = '', sil = '', hi = '', wh = '';
  const top = cy + Math.min(...lobes.map(l => l[1] - l[2])) * s, bot = cy + Math.max(...lobes.map(l => l[1] + l[2])) * s, x0 = cx + Math.min(...lobes.map(l => l[0] - l[2])) * s, x1 = cx + Math.max(...lobes.map(l => l[0] + l[2])) * s;
  for (const [x, y, k] of lobes) { const X = cx + x * s, Y = cy + y * s, K = k * s, pts = [], n = 9, ph = r() * 6; for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + ph, j = R(r, .92, 1.07); pts.push([X + Math.cos(a) * K * 1.1 * j, Y + Math.sin(a) * K * .9 * flatten * j]); }
    const d = C(pts), dim = clamp((Y - top) / (bot - top)); sil += d; o += `<path d="${d}" fill="url(#${q})" opacity="${f((1 - dim * .55) * 100) / 100}"/>`;
    for (let i = 0; i < 3; i++) { const a = R(r, 195, 285) * Math.PI / 180, e = K * R(r, .5, .78); hi += P(flat(X + Math.cos(a) * e, Y + Math.sin(a) * e * .88, K * R(r, .45, .85), K * R(r, .12, .22), a * 180 / Math.PI + 90, r, { bend: -K * .08, rag: 1.4 }), light, f((.75 - dim * .5) * 100) / 100); } }
  for (let i = 0; i < 12; i++) wh += P(flat(R(r, x0, x1), lerp(top, bot, R(r, .66, .9)), s * R(r, .9, 2.2), s * R(r, .1, .24), R(r, -3, 3), r, { rag: 2 }), i % 2 ? mid : light, .4);
  const g = grad([[0, '#fff'], [base, '#fff'], [.84, '#666'], [1, '#000']]), b = grad([[0, mix(mid, light, .4)], [.45, mix(mid, shade, .35)], [1, shade]], x0, top, lerp(x0, x1, .45), bot, 1);
  return `<linearGradient id="${q}" x1=".12" y1=".02" x2=".8" y2=".95"><stop offset="0" stop-color="${light}"/><stop offset=".3" stop-color="${light}" stop-opacity=".92"/><stop offset=".62" stop-color="${mix(light, mid, .6)}" stop-opacity=".45"/><stop offset="1" stop-color="${mid}" stop-opacity="0"/></linearGradient>${g.def}${b.def}` +
    `<mask id="${m}" maskUnits="userSpaceOnUse" x="${f(x0 - s)}" y="${f(top - 60)}" width="${f(x1 - x0 + 2 * s)}" height="${f(bot - top + 120)}"><rect x="${f(x0 - s)}" y="${f(top - 20)}" width="${f(x1 - x0 + 2 * s)}" height="${f(bot - top + 20)}" fill="${g.fill}"/></mask>` +
    `<g mask="url(#${m})" opacity="${op}">${fx('e3', `<path d="${sil}" fill="${b.fill}"/><clipPath id="${k0}"><path d="${sil}"/></clipPath><g clip-path="url(#${k0})">${glow(lerp(x0, x1, .74), lerp(top, bot, .74), (x1 - x0) * .42, (bot - top) * .5, deep, .7)}${o}${glow(lerp(x0, x1, .38), bot - (bot - top) * .1, (x1 - x0) * .46, (bot - top) * .46, mix(mid, shade, .55), .92)}${glow(lerp(x0, x1, .8), bot - (bot - top) * .12, (x1 - x0) * .4, (bot - top) * .42, shade, .9)}</g>`)}${fx('e2', hi, .8)}${fx('silkH', wh)}</g>`;
}

// ---------- painted foam ----------
export function foam(pts, seed = 1, { shade = '#8CC9D6', body = '#F2FBF6', hi = '#FFFFFF', under = '' } = {}) {
  const r = rng(seed); let a = '', b = under, c = '';
  for (const [x, y, q] of pts) { const e = (k, dx, dy) => { const o = [], n = 8, ph = r() * 6; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + ph, j = R(r, .88, 1.1); o.push([x + dx * q + Math.cos(t) * q * k * 1.12 * j, y + dy * q + Math.sin(t) * q * k * .92 * j]); } return C(o); }; a += e(1.1, .16, .3); b += e(1, 0, 0); if (q > 2.6) c += e(.5, -.26, -.3); }
  return fx('e1', P(a, shade) + P(b, body)) + P(c, hi, .95);
}
// A foam edge along a line: thin ribbon, clumps of big and small puffs, lace hanging off the lower side.
export function foamLine(line, k = 7, seed = 1, o = {}) {
  const r = rng(seed), s = sample(line, false, 5), n = s.length, P1 = []; let up = [], dn = [], lace = '', next = 0;
  const amp = i => .35 + .65 * Math.pow(Math.abs(Math.sin(i * .047 + seed) * Math.sin(i * .019 + seed * 2)), .6), end = i => clamp(Math.min(i, n - 1 - i) / (n * .06));
  for (let i = 0; i < n; i++) { const a = amp(i) * end(i); up.push([s[i][0], s[i][1] - k * .45 * a - .6]); dn.push([s[i][0], s[i][1] + k * (.5 + .35 * Math.sin(i * .5 + Math.sin(i * .21) * 2)) * a + .8]); if (i >= next) { const q = k * R(r, .45, 1.15) * a; if (q > 1.6) P1.push([s[i][0], s[i][1] - q * .15, q]); next = i + Math.max(1, q * R(r, .16, .5)); if (r() < .3) lace += P(dab(s[i][0] + R(r, -8, 8), s[i][1] + k * R(r, 1.2, 2.6), k * R(r, 2, 5), k * R(r, .25, .5), r), '#F2FBF6', .75); } }
  const rib = poly([...up, ...dn.reverse()]); return fx('e1', lace) + foam(P1, seed, { ...o, under: rib });
}
