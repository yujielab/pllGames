// set.mjs: puts letters in a row like a sign painter: tight, by eye (the narrowest gap between two neighbours is the same everywhere), each one turned a little and hopping on its line.
import { HAN } from './han.mjs';
import { LATIN } from './latin.mjs';
export const glyph = c => HAN[c] ?? LATIN[c] ?? (() => { throw new Error(`no letter ${c}`); })();
// the exclamation mark with another dot: a star for praise, a drop for water
const bang = { h: 11.5, k: 3, w: 46 };
export const STAR = { ...bang, w: 54, hi: [0], s: [[[34, 0, 1.2], [31, 24, 1.06], [27, 51, .62], 'e'], ...[0, 1, 2, 3, 4].map(i => { const a = -Math.PI / 2 + i * 1.2566 + .14; return [[23, 86, .86], [23 + Math.cos(a) * 9, 86 + Math.sin(a) * 9, .6], [23 + Math.cos(a) * 20, 86 + Math.sin(a) * 20, .2], 'e']; })] };
export const DROP = { ...bang, k: 0, hi: [0, 1], s: [[[31, 0, 1.22], [28, 21, 1.08], [24, 43, .68], 'e'], [[21.5, 61, .03], [18.5, 88, 1.14], 'e']] };
const TURN = [-4, 3, -3, 4, -2.5, 3.5, -4, 3, -3, 3.5, -3], HOP = [.02, -.03, .025, -.02, .03, -.025, .02, -.03, .02, -.02, .03];
/** One line. arc = a gentle arch (> 0: the middle is higher), every letter leans with it. em = size of a letter in units; gap = narrowest gap in em; r, dy, s = turn (degrees), hop (em) and size of every letter, or a function of its number; last = size of the last letter; wide < 1 = narrow letters. */
export function line(text, { em = 130, gap = .062, space = .3, r, dy, s, last = 1.1, x = 0, y = 0, mark = 'dot', f = 1, turn = 1, hop = 1, arc = 0, wide = 1 } = {}) {
  if (arc) { const o = arguments[1], flat = line(text, { ...o, arc: 0, x: 0, y: 0 }), w = Math.max(...flat.map(l => Math.abs(l.x))) || 1, lean = flat.map(l => [l.r + Math.atan(2 * arc * l.x / w / w) * 180 / Math.PI, (l.y + arc * ((l.x / w) ** 2 - .5)) / em]); return line(text, { ...o, arc: 0, r: lean.map(l => l[0]), dy: lean.map(l => l[1]) }); }
  const chars = [...text], n = chars.filter(c => c !== ' ').length, pick = (v, i, d) => typeof v === 'function' ? v(i, n) : v?.[i] ?? d, out = []; let i = 0, wall = null, wait = 0;
  for (const c of chars) {
    if (c === ' ') { wait = space * em; continue; }
    const g = '!！'.includes(c) && mark !== 'dot' ? (mark === 'star' ? STAR : DROP) : glyph(c), z = em * pick(s, i, i === n - 1 ? last : 1), a = pick(r, i, TURN[i % 11] * turn) * Math.PI / 180, oy = pick(dy, i, HOP[i % 11] * hop) * em, q = z / 100, co = Math.cos(a), si = Math.sin(a), pts = [];
    for (const st of g.s) { const p = st.filter(v => typeof v !== 'string'); for (let j = 0; j < p.length - 1; j++) for (let t = 0; t <= 1; t += .125) { const u = (p[j][0] + (p[j + 1][0] - p[j][0]) * t - g.w / 2) * q * wide, v = (p[j][1] + (p[j + 1][1] - p[j][1]) * t - 50) * q, w = ((p[j][2] ?? 1) * (1 - t) + (p[j + 1][2] ?? 1) * t) * g.h * f * q * .92; pts.push([u * co - v * si, u * si + v * co + oy, w]); } }
    const bin = 5, L = new Map(), R = new Map(); for (const [u, v, w] of pts) for (let k = Math.floor((v - w) / bin); k <= Math.floor((v + w) / bin); k++) { const d = Math.sqrt(Math.max(0, w * w - (Math.max(Math.abs((k + .5) * bin - v) - bin / 2, 0)) ** 2)); L.set(k, Math.min(L.get(k) ?? 1e9, u - d)); R.set(k, Math.max(R.get(k) ?? -1e9, u + d)); }
    let at = 0; if (wall) { at = -1e9; for (const [k, l] of L) for (const o of [-2, -1, 0, 1, 2]) { const v = wall.get(k + o); if (v !== undefined) at = Math.max(at, v - l - Math.abs(o) * bin * .6); } const lo = Math.min(...L.values()), hi = Math.max(...wall.values()); at = Math.max(at, hi - lo - em * .2) + gap * em + wait; }
    wait = 0; const nw = new Map(); for (const [k, v] of R) nw.set(k, v + at); for (const [k, v] of wall ?? []) if (!nw.has(k)) nw.set(k, v - em * .02); wall = nw;
    out.push({ g, x: at, y: oy, s: z, r: a * 180 / Math.PI, f, ...(wide === 1 ? {} : { sx: wide }), lo: at + Math.min(...L.values()), hi: at + Math.max(...R.values()) }); i++;
  }
  const lo = Math.min(...out.map(o => o.lo)), hi = Math.max(...out.map(o => o.hi)), m = (lo + hi) / 2; return out.map(o => ({ ...o, x: o.x - m + x, y: o.y + y, lo: o.lo - m + x, hi: o.hi - m + x, t: (o.x - m) / (hi - lo) * 2 }));
}
