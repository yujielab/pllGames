// brush.mjs: brush strokes as a distance field, so that joined strokes melt into one clean contour, offsets stay round, and no seams show.
const f = n => Math.round(n * 10) / 10;
// natural cubic spline through [x, y, w] knots (x, y and pressure all curvature-smooth)
export function spline(P, step = 5) {
  const n = P.length, t = [0]; for (let i = 1; i < n; i++) t.push(t[i - 1] + Math.hypot(P[i][0] - P[i - 1][0], P[i][1] - P[i - 1][1]) ** 0.75);
  const D = c => { const h = i => t[i + 1] - t[i], a = Array(n).fill(0), b = Array(n).fill(1), cc = Array(n).fill(0), d = Array(n).fill(0);
    for (let i = 1; i < n - 1; i++) { a[i] = h(i - 1); b[i] = 2 * (h(i - 1) + h(i)); cc[i] = h(i); d[i] = 6 * ((P[i + 1][c] - P[i][c]) / h(i) - (P[i][c] - P[i - 1][c]) / h(i - 1)); }
    for (let i = 1; i < n; i++) { const m = a[i] / b[i - 1]; b[i] -= m * cc[i - 1]; d[i] -= m * d[i - 1]; }
    const M = Array(n).fill(0); M[n - 1] = d[n - 1] / b[n - 1]; for (let i = n - 2; i >= 0; i--) M[i] = (d[i] - cc[i] * M[i + 1]) / b[i]; return M; };
  const M = [D(0), D(1), D(2)], out = [];
  for (let i = 0; i < n - 1; i++) { const h = t[i + 1] - t[i], m = Math.max(4, Math.ceil(Math.hypot(P[i + 1][0] - P[i][0], P[i + 1][1] - P[i][1]) / step));
    for (let j = i ? 1 : 0; j <= m; j++) { const b = j / m, a = 1 - b; out.push([0, 1, 2].map(c => a * P[i][c] + b * P[i + 1][c] + ((a ** 3 - a) * M[c][i] + (b ** 3 - b) * M[c][i + 1]) * h * h / 6)); } }
  return out;
}
const seg = (x, y, a, b) => { const dx = b[0] - a[0], dy = b[1] - a[1], q = Math.max(0, Math.min(1, ((x - a[0]) * dx + (y - a[1]) * dy) / (dx * dx + dy * dy || 1))); return Math.hypot(x - a[0] - dx * q, y - a[1] - dy * q) - a[2] - (b[2] - a[2]) * q; };
// strokes = arrays of dense [x, y, w]; k = how far the paint creeps into the joints
export function field(strokes, { step = 3, pad = 90, k = 14 } = {}) {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; for (const s of strokes) for (const p of s) { x0 = Math.min(x0, p[0] - p[2]); x1 = Math.max(x1, p[0] + p[2]); y0 = Math.min(y0, p[1] - p[2]); y1 = Math.max(y1, p[1] + p[2]); }
  x0 -= pad; y0 -= pad; const W = Math.ceil((x1 + pad - x0) / step) + 1, H = Math.ceil((y1 + pad - y0) / step) + 1, F = new Float32Array(W * H);
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) { const x = x0 + i * step, y = y0 + j * step; let d = 1e6;
    for (const s of strokes) { let e = 1e6; for (let q = 0; q < s.length - 1; q++) { const v = seg(x, y, s[q], s[q + 1]); if (v < e) e = v; } const h = Math.max(k - Math.abs(d - e), 0) / k; d = Math.min(d, e) - h * h * k / 4; } F[j * W + i] = d; }
  return { F, W, H, x0, y0, step };
}
// contour of the field at distance off. minHole drops little counters (they fill up, like thick paint).
export function contour({ F, W, H, x0, y0, step }, off = 0, { minHole = 0, minArea = 60 } = {}) {
  const at = (i, j) => F[j * W + i] - off, next = new Map(), key = (i, j, v) => (j * W + i) * 2 + v, pt = new Map();
  const H_ = (i, j) => { const k = key(i, j, 0); if (!pt.has(k)) { const a = at(i, j), b = at(i + 1, j); pt.set(k, [x0 + (i + a / (a - b)) * step, y0 + j * step]); } return k; };
  const V_ = (i, j) => { const k = key(i, j, 1); if (!pt.has(k)) { const a = at(i, j), b = at(i, j + 1); pt.set(k, [x0 + i * step, y0 + (j + a / (a - b)) * step]); } return k; };
  for (let j = 0; j < H - 1; j++) for (let i = 0; i < W - 1; i++) {
    const c = (at(i, j) < 0 ? 1 : 0) | (at(i + 1, j) < 0 ? 2 : 0) | (at(i + 1, j + 1) < 0 ? 4 : 0) | (at(i, j + 1) < 0 ? 8 : 0); if (!c || c === 15) continue;
    const T = () => H_(i, j), Bt = () => H_(i, j + 1), L = () => V_(i, j), Rt = () => V_(i + 1, j);
    const go = (a, b) => next.set(a, b);
    // inside on the right hand side of travel
    ({ 1: () => go(L(), T()), 2: () => go(T(), Rt()), 3: () => go(L(), Rt()), 4: () => go(Rt(), Bt()), 5: () => { go(L(), T()); go(Rt(), Bt()); }, 6: () => go(T(), Bt()), 7: () => go(L(), Bt()), 8: () => go(Bt(), L()), 9: () => go(Bt(), T()), 10: () => { go(T(), Rt()); go(Bt(), L()); }, 11: () => go(Bt(), Rt()), 12: () => go(Rt(), L()), 13: () => go(Rt(), T()), 14: () => go(T(), L()) })[c]();
  }
  const seen = new Set(), loops = [];
  for (const s of next.keys()) { if (seen.has(s)) continue; const l = []; let q = s; while (q !== undefined && !seen.has(q)) { seen.add(q); l.push(pt.get(q)); q = next.get(q); } if (l.length > 6) loops.push(l); }
  const area = l => l.reduce((a, p, i) => { const q = l[(i + 1) % l.length]; return a - p[0] * q[1] + q[0] * p[1]; }, 0) / 2;
  const smoothL = l => { let o = l; for (let r = 0; r < 2; r++) o = o.map((p, i) => { const a = o[(i - 1 + o.length) % o.length], b = o[(i + 1) % o.length]; return [(a[0] + 2 * p[0] + b[0]) / 4, (a[1] + 2 * p[1] + b[1]) / 4]; }); return o; };
  return loops.filter(l => { const a = area(l); return a > minArea || a < -Math.max(minHole, 20); }).map(l => 'M' + smoothL(l).map(p => `${f(p[0])},${f(p[1])}`).join('L') + 'Z').join('');
}
// the same field swept along (dx, dy): the side of a thick cut-out letter. Union of the field with its own shadow path.
export function sweep(fl, dx, dy, n = 14) {
  const { F, W, H, x0, y0, step } = fl, G = new Float32Array(F); const smp = (x, y) => { const i = Math.floor(x), j = Math.floor(y); if (i < 0 || j < 0 || i >= W - 1 || j >= H - 1) return 1e3; const a = x - i, b = y - j, q = j * W + i; return (F[q] * (1 - a) + F[q + 1] * a) * (1 - b) + (F[q + W] * (1 - a) + F[q + W + 1] * a) * b; };
  for (let j = 0; j < H; j++) for (let i = 0; i < W; i++) for (let k = 1; k <= n; k++) { const v = smp(i - dx / step * k / n, j - dy / step * k / n); if (v < G[j * W + i]) G[j * W + i] = v; }
  return { F: G, W, H, x0, y0, step };
}
