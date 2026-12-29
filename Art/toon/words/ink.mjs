// ink.mjs: the brush of the sign painter. A letter is a handful of swollen strokes; a word is a row of letters that dance, and one coat of paint.
// Letters are drawn in a box of 100 x 100 (y down). A stroke is [[x, y, w?], ...], w = share of the letter's own half width; a last string says how it is pressed:
//   (none) sausage, full in the middle | 't' runs out to a point | 'd' a drop, fat at its end | 'h' ends in a small hook | 'e' the same width all the way
// Everything is computed as a distance field, so that joints melt, offsets stay round and rims of neighbours grow together (see ../logo/brush.mjs).
import { INK, line, shine, uid, mix } from '../../lib/toon.mjs';
import { spline, contour, sweep } from '../logo/brush.mjs';
import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url';
const N = n => +n.toFixed(2);

export const PAINT = {
  gold:  { top: '#FFEB92', mid: '#FFCB36', low: '#F79A18', dark: '#74300A', rim: '#FFF8E2', edge: '#2F86D6', edgeLow: '#174F9C', shade: '#D9620C', glow: '#FFFAD0' },
  coral: { top: '#FF9474', mid: '#FF5C48', low: '#DB2F3E', dark: '#6E1228', rim: '#FFF6E0', edge: '#2F86D6', edgeLow: '#174F9C', shade: '#B21C38', glow: '#FFD0AE' },
  water: { top: '#86F2EA', mid: '#35C6CF', low: '#1580C2', dark: '#0A3668', rim: '#FFFDF6', edge: '#2F6FC0', edgeLow: '#17355E', shade: '#0E5AA4', glow: '#E2FFFA' },
  navy:  { top: '#86AEEC', mid: '#3D66BC', low: '#1B3576', dark: '#0C1740', rim: '#FFFDF6', edge: '#2F6FC0', edgeLow: '#17355E', shade: '#122659', glow: '#D6E6FF' },
  snow:  { top: '#FFFFFF', mid: '#FFF8E4', low: '#FFDFA0', dark: INK, rim: null, edge: '#9C2036', edgeLow: '#5E1024', shade: '#EDB45E', glow: '#FFFFFF' },
  foam:  { top: '#FFFFFF', mid: '#F2FCFF', low: '#9FE3F1', dark: INK, rim: null, edge: '#1D63B8', edgeLow: '#123B7A', shade: '#4FB9DC', glow: '#FFFFFF' },
  meh:   { top: '#8C74C4', mid: '#65509E', low: '#3E2D6C', dark: '#1F1538', rim: '#FFFFFF', edge: '#5B4980', edgeLow: '#3A2C58', shade: '#4A3876', glow: '#EFE6FA' },
};

// ---------- strokes ----------
const press = (u, tag) => tag === 't' ? (u < .3 ? .86 + .14 * Math.sin(u / .3 * Math.PI / 2) : 1 - .52 * ((u - .3) / .7) ** 1.6)
  : tag === 'd' ? .62 + .52 * Math.sin(Math.min(1, u / .8) * Math.PI / 2) ** 1.4
  : tag === 'h' ? (u < .7 ? .84 + .16 * Math.sin(Math.min(1, u / .35) * Math.PI / 2) : 1 - .42 * ((u - .7) / .3) ** 1.3)
  : tag === 'e' ? 1 : .8 + .2 * Math.sin(Math.PI * u) ** .7;
let seed = 1; const rnd = () => { seed = (seed * 16807) % 2147483647; return seed / 2147483647; };
// one stroke as dense [x, y, half width]; straight ones get a slight bow, because no hand draws a ruler line
export function ink(stroke, h, bow = 1) {
  const tag = typeof stroke[stroke.length - 1] === 'string' ? stroke[stroke.length - 1] : '', q = stroke.filter(p => typeof p !== 'string').map(p => [p[0], p[1], p[2] ?? 1]);
  const l = Math.hypot(q[q.length - 1][0] - q[0][0], q[q.length - 1][1] - q[0][1]) || 1;
  if (q.length === 2) { const b = (rnd() - .35) * .055 * l * bow, [a, c] = q; q.splice(1, 0, [(a[0] + c[0]) / 2 + (c[1] - a[1]) / l * b, (a[1] + c[1]) / 2 - (c[0] - a[0]) / l * b, (a[2] + c[2]) / 2]); }
  const s = spline(q, 3.2), cum = [0]; for (let i = 1; i < s.length; i++) cum.push(cum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const t = cum[cum.length - 1] || 1, v = 1 + (rnd() - .5) * .08; return s.map((p, i) => [p[0], p[1], Math.max(.04, p[2]) * h * press(cum[i] / t, tag) * v]);
}
// ---------- fields ----------
const grid = (x0, y0, x1, y1, step) => { const W = Math.ceil((x1 - x0) / step) + 1, H = Math.ceil((y1 - y0) / step) + 1; return { F: new Float32Array(W * H).fill(1e3), W, H, x0, y0, step }; };
// adds strokes to a field; k = how far the paint creeps into the joints of these strokes, far = how far around a stroke distances are needed
function lay(g, strokes, k, far) {
  const { W, H, x0, y0, step } = g, L = new Float32Array(W * H).fill(1e3), E = new Float32Array(W * H);
  for (const s of strokes) {
    let a = 1e9, b = 1e9, c = -1e9, d = -1e9; for (const p of s) { a = Math.min(a, p[0] - p[2]); c = Math.max(c, p[0] + p[2]); b = Math.min(b, p[1] - p[2]); d = Math.max(d, p[1] + p[2]); }
    const i0 = Math.max(0, Math.floor((a - far - x0) / step)), i1 = Math.min(W - 1, Math.ceil((c + far - x0) / step)), j0 = Math.max(0, Math.floor((b - far - y0) / step)), j1 = Math.min(H - 1, Math.ceil((d + far - y0) / step));
    for (let j = j0; j <= j1; j++) E.fill(1e3, j * W + i0, j * W + i1 + 1);
    for (let q = 0; q < s.length - 1; q++) { const A = s[q], B = s[q + 1], dx = B[0] - A[0], dy = B[1] - A[1], dw = B[2] - A[2], l2 = dx * dx + dy * dy || 1, m = Math.max(A[2], B[2]) + far;
      const u0 = Math.max(0, Math.floor((Math.min(A[0], B[0]) - m - x0) / step)), u1 = Math.min(W - 1, Math.ceil((Math.max(A[0], B[0]) + m - x0) / step)), v0 = Math.max(0, Math.floor((Math.min(A[1], B[1]) - m - y0) / step)), v1 = Math.min(H - 1, Math.ceil((Math.max(A[1], B[1]) + m - y0) / step));
      for (let j = v0; j <= v1; j++) { const y = y0 + j * step - A[1]; for (let i = u0; i <= u1; i++) { const x = x0 + i * step - A[0]; let t = (x * dx + y * dy) / l2; t = t < 0 ? 0 : t > 1 ? 1 : t; const e = Math.hypot(x - dx * t, y - dy * t) - A[2] - dw * t, z = j * W + i; if (e < E[z]) E[z] = e; } } }
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const z = j * W + i, e = E[z], o = L[z], q = k > 0 ? Math.max(k - Math.abs(o - e), 0) / k : 0; L[z] = Math.min(o, e) - q * q * k / 4; }
  }
  for (let z = 0; z < L.length; z++) if (L[z] < g.F[z]) g.F[z] = L[z];
}
// the shape grown by R and shrunk again: narrow bays and gaps are filled, corners stay round. Value = distance from that smooth outline of the letters.
function close(g, R, fill = null) {
  const { W, H, step } = g, F = fill ? g.F.map((v, z) => Math.min(v, fill[z])) : g.F, D = new Float32Array(W * H).fill(1e3), far = R + 30;
  for (let j = 1; j < H - 1; j++) for (let i = 1; i < W - 1; i++) { const z = j * W + i, a = R - F[z]; if (a > 0 && (F[z - 1] >= R || F[z + 1] >= R || F[z - W] >= R || F[z + W] >= R)) D[z] = Math.max(0, a); }
  const up = (i, j) => { const z = j * W + i; if (F[z] >= R) return; const a = Math.min(i ? D[z - 1] : 1e3, i < W - 1 ? D[z + 1] : 1e3), b = Math.min(j ? D[z - W] : 1e3, j < H - 1 ? D[z + W] : 1e3), d = Math.abs(a - b) >= step ? Math.min(a, b) + step : (a + b + Math.sqrt(2 * step * step - (a - b) ** 2)) / 2; if (d < D[z]) D[z] = d; };
  for (let r = 0; r < 2; r++) { for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) up(i, j); for (let j = 0; j < H; j++) for (let i = W - 1; i >= 0; i--) up(i, j); for (let j = H - 1; j >= 0; j--) for (let i = W - 1; i >= 0; i--) up(i, j); for (let j = H - 1; j >= 0; j--) for (let i = 0; i < W; i++) up(i, j); }
  const G = new Float32Array(W * H); for (let z = 0; z < G.length; z++) G[z] = F[z] >= R ? F[z] : R - Math.min(D[z], far); return { ...g, F: G };
}

// cells that are cut off from the outside at a level: the holes of the finished block. big = holes larger than this stay open
function holes({ F, W, H, step }, level, big = 1e9) {
  const M = new Uint8Array(W * H), q = [0]; M[0] = 1; const flow = (start, mark) => { const s = [start], all = []; M[start] = mark; while (s.length) { const z = s.pop(), i = z % W; all.push(z); for (const [ok, n] of [[i > 0, z - 1], [i < W - 1, z + 1], [z >= W, z - W], [z < W * (H - 1), z + W]]) if (ok && !M[n] && F[n] >= level) { M[n] = mark; s.push(n); } } return all; };
  flow(q[0], 1); const out = new Uint8Array(W * H); let any = false;
  for (let z = 0; z < M.length; z++) if (!M[z] && F[z] >= level) { const a = flow(z, 2); if (a.length * step * step < big) { any = true; for (const n of a) out[n] = 1; } }
  if (!any) return null;
  const D = new Float32Array(W * H).fill(1e3), dg = Math.SQRT2 * step; for (let z = 0; z < D.length; z++) if (out[z]) D[z] = 0;
  for (let j = 1; j < H; j++) for (let i = 1; i < W - 1; i++) { const z = j * W + i; D[z] = Math.min(D[z], D[z - 1] + step, D[z - W] + step, D[z - W - 1] + dg, D[z - W + 1] + dg); }
  for (let j = H - 2; j >= 0; j--) for (let i = W - 2; i > 0; i--) { const z = j * W + i; D[z] = Math.min(D[z], D[z + 1] + step, D[z + W] + step, D[z + W + 1] + dg, D[z + W - 1] + dg); }
  return D;
}

/** One liquid shape from strokes [[x, y, half width], ...]: joints flow together (k), grow = moved outwards. For splashes and puddles. */
export function liquid(strokes, { k = 24, step = 2, grow = 0 } = {}) {
  const st = strokes.map(s => spline(s, 6)); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of st) for (const p of s) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
  const m = 14 + Math.abs(grow), g = grid(x0 - m, y0 - m, x1 + m, y1 + m, step); lay(g, st, k, m + k); return contour(g, grow, { minHole: 200 });
}
// contours are worth keeping: the same letters in the same places give the same lines (Art/out is never committed, everything in it can be thrown away)
const STORE = path.join(path.dirname(fileURLToPath(import.meta.url)), '../../out/.words'), SELF = fs.readFileSync(fileURLToPath(import.meta.url), 'utf8').replace(/export const PAINT = [\s\S]*?\n};/, '') + // colours are not part of a contour
  fs.readFileSync(new URL('../logo/brush.mjs', import.meta.url), 'utf8');
function kept(key, make) {
  const f = path.join(STORE, crypto.createHash('sha1').update(SELF + JSON.stringify(key)).digest('hex').slice(0, 16) + '.json');
  try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { const v = make(); try { fs.mkdirSync(STORE, { recursive: true }); fs.writeFileSync(f + process.pid, JSON.stringify(v)); fs.renameSync(f + process.pid, f); } catch {} return v; }
}

// ---------- a word ----------
// row = [{ g: glyph, x, y, s, r }, ...]: letter boxes with their middle at x, y, size s (units per letter of 100), turned by r degrees. glyph = { w, h, k, s: strokes, hi: [strokes that shine] }.
export function word(row, { paint = 'coral', em = 100, step = .9, rim = .052, dark = .024, inkw = .036, side = [.052, .066], bay = .145, gloss = 1, bend = null } = {}) {
  const P = typeof paint === 'string' ? PAINT[paint] : paint, edges = !!P.rim, q = kept([row.map(({ g, x, y, s, r, sx, sy, f }) => [g, x, y, s, r, sx, sy, f]), em, step, rim, dark, inkw, side, bay, gloss, String(bend), bend && [-200, -100, 0, 50, 150, 220].map(x => bend(x, 0)), edges], () => shape(row, { P, em, step, rim, dark, inkw, side, bay, gloss, bend }));
  const { face, line0, cream, inkd, sided, out, shines, box, full: [x0, y0, x1, y1] } = q, a = uid('w'), b = uid('w'), c = uid('w'), sx = .02 * em, sy = .03 * em;
  const lin = (id, stops) => `<linearGradient id="${id}" gradientUnits="userSpaceOnUse" x1="${N(x0)}" y1="${N(y0)}" x2="${N(x0 + (y1 - y0) * .12)}" y2="${N(y1)}">${stops.map(([o, q]) => `<stop offset="${o}" stop-color="${q}"/>`).join('')}</linearGradient>`;
  const big = `M${N(x0 - 99)} ${N(y0 - 99)}H${N(x1 + 99)}V${N(y1 + 99)}H${N(x0 - 99)}Z`;
  const defs = `<defs>${lin(a, [[0, P.top], [.46, P.mid], [1, P.low]])}${lin(b, [[0, P.edge], [1, P.edgeLow]])}<clipPath id="${c}"><path d="${face}" clip-rule="evenodd"/></clipPath></defs>`;
  const block = `<path d="${out}" fill="${INK}"/><path d="${sided}" fill="url(#${b})"/><path d="${inkd}" fill="${INK}"/>` + (P.rim ? `<path d="${cream}" fill="${P.rim}"/>` : '');
  const body = `<path d="${line0}" fill="${P.dark}" fill-rule="evenodd"/><path d="${face}" fill="url(#${a})" fill-rule="evenodd"/><g clip-path="url(#${c})">` +
    `<path d="${big}${face}" transform="translate(${N(-sx)} ${N(-sy)})" fill="${P.shade}" fill-rule="evenodd" opacity=".5"/><path d="${big}${face}" transform="translate(${N(sx * .62)} ${N(sy * .56)})" fill="${P.glow}" fill-rule="evenodd" opacity=".8"/></g>${shines}`;
  // outline of the plate (0), of the line around it (1) and of the letters themselves (-1), seen from above or below at a place x
  const edge = (dir, lev) => x => q.edges[`${dir}${lev}`][Math.max(0, Math.min(q.edges.n - 1, Math.round((x - q.edges.x0) / step)))];
  return { defs, block, body, face, box, mid: [(box[0] + box[2]) / 2, (box[1] + box[3]) / 2], top: (lev = 1) => edge(-1, lev), low: (lev = 1) => edge(1, lev), em, svg: ({ under = '', between = '', over = '' } = {}) => defs + under + block + between + body + over };
}
function shape(row, { P, em, step, rim, dark, inkw, side, bay, gloss, bend }) {
  const all = [], letters = row.map((l, n) => {
    seed = 7 + n * 131 + Math.round(l.g.h * 97) + l.g.s.length * 17; const c = Math.cos((l.r ?? 0) * Math.PI / 180), s = Math.sin((l.r ?? 0) * Math.PI / 180), z = l.s / 100, zx = z * (l.sx ?? 1), zy = z * (l.sy ?? 1);
    const put = ([x, y, w]) => { let u = (x - l.g.w / 2) * zx, v = (y - 50) * zy, X = l.x + u * c - v * s, Y = l.y + u * s + v * c; if (bend) [X, Y] = bend(X, Y); return [X, Y, w * z]; };
    const st = l.g.s.map(q => ink(q, l.g.h * (l.f ?? 1), l.g.bow ?? 1).map(put)); all.push(...st); return { st, k: (l.g.k ?? 6) * z, hi: l.g.hi };
  });
  const box = [1e9, 1e9, -1e9, -1e9]; for (const s of all) for (const p of s) { box[0] = Math.min(box[0], p[0] - p[2]); box[2] = Math.max(box[2], p[0] + p[2]); box[1] = Math.min(box[1], p[1] - p[2]); box[3] = Math.max(box[3], p[1] + p[2]); }
  const R = (rim + inkw + .01) * em, B = Math.max(R, bay * em), pad = B + 12 + Math.max(...side) * em, [x0, y0, x1, y1] = box;
  const g = grid(x0 - pad, y0 - pad, x1 + pad, y1 + pad, step); for (const l of letters) lay(g, l.st, l.k, B + 6 + l.k);
  const all1 = { minHole: 1e9 }, r0 = P.rim ? rim * em : dark * em, r1 = r0 + inkw * em, rs = P.rim ? r1 : r0; let G = close(g, B), X = sweep(G, side[0] * em, side[1] * em, 10);
  const pits = holes(X, rs + inkw * .86 * em); if (pits) { G = close(g, B, pits); X = sweep(G, side[0] * em, side[1] * em, 10); }
  const see = (dir, lev) => Array.from({ length: g.W }, (_, i) => { const f = lev < 0 ? g.F : G.F, r = lev < 0 ? 0 : lev ? r1 : r0; for (let q = 0; q < g.H; q++) { const j = dir < 0 ? q : g.H - 1 - q; if (f[j * g.W + i] < r) return N(g.y0 + j * step); } return null; });
  return { face: contour(g, 0, { minHole: 6 }), line0: contour(g, dark * em, { minHole: 10 }), cream: P.rim ? contour(G, r0, all1) : '', inkd: contour(G, P.rim ? r1 : r0 + .006 * em, all1), sided: contour(X, rs, all1), out: contour(X, rs + inkw * .86 * em, all1),
    shines: gloss ? letters.map(l => glints(l.st, l.hi, g, em, gloss)).join('') : '', box: box.map(N), full: [x0, y0, x1, y1].map(N), edges: { x0: g.x0, n: g.W, ...Object.fromEntries([-1, 1].flatMap(d => [-1, 0, 1].map(l => [`${d}${l}`, see(d, l)]))) } };
}
// White sickles and their dots: along the upper left side of the strokes, only where that side is an edge of the melted letter (not inside a joint) and never across another one.
export function glints(strokes, only, F, em, k = 1, color = '#fff') {
  const look = (x, y) => { const i = Math.round((x - F.x0) / F.step), j = Math.round((y - F.y0) / F.step); return i < 0 || j < 0 || i >= F.W || j >= F.H ? 9 : F.F[j * F.W + i]; }, used = []; let o = '';
  const order = strokes.map((s, i) => { let l = 0; for (let q = 1; q < s.length; q++) l += Math.hypot(s[q][0] - s[q - 1][0], s[q][1] - s[q - 1][1]); return { s, i, l }; }).filter(q => !only || only.includes(q.i)).sort((a, b) => b.l - a.l);
  for (const { s } of order) {
    const n = s.length - 1, cum = [0]; for (let i = 1; i <= n; i++) cum.push(cum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1])); const tot = cum[n], w = s[Math.round(n * .4)][2]; if (tot < 1.7 * w || w < .034 * em) continue;
    const at = u => { let i = 0; while (i < n - 1 && cum[i + 1] < u * tot) i++; const p = s[i], q = s[Math.min(n, i + 2)], r = s[Math.max(0, i - 1)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return { p, t: [(q[0] - r[0]) / l, (q[1] - r[1]) / l] }; };
    const pt = u => { const { p, t } = at(u), side = -t[1] * .62 + t[0] * .8 > 0 ? -1 : 1; return [p[0] + side * -t[1] * p[2] * .46, p[1] + side * t[0] * p[2] * .46, p[2]]; };
    const good = u => { const [x, y, r] = pt(u), v = -look(x, y); return v > .3 * r && v < .82 * r && used.every(q => Math.hypot(q[0] - x, q[1] - y) > .55 * w + .5 * q[2]); };
    let hit = null; for (const len of [Math.min(.46, 3.4 * w / tot), .3, .2]) { if (len * tot < 1.05 * w) continue; for (let a = .07; a + len < .94 && !hit; a += .05) if ([0, .25, .5, .75, 1].every(v => good(a + len * v))) hit = [a, a + len]; if (hit) break; }
    if (!hit) continue; const [a, b] = hit, pts = [0, .33, .66, 1].map(v => pt(a + (b - a) * v)), r = w * .165 * k, d = b + 2.4 * r / tot + .035;
    o += line(pts.map(p => [p[0], p[1]]), w * .4 * k, { color, taper: [.35, .2], peak: .4 }); used.push(...[0, .2, .4, .6, .8, 1].map(v => pt(a + (b - a) * v)));
    if (d < .95 && good(d)) { const e = pt(d); o += shine(e[0], e[1], N(r), N(r), 0, 1); used.push(e); }
  }
  return o;
}
