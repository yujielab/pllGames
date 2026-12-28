// flutter.mjs: cloth, hair and tails in the wind. A travelling wave runs from the root of a shape to its tip, so four phases (0, 1, 2, 3) make a loop.
//   wave(pts, { from, dir, amp, len, ph, grow }) moves every point sideways to dir; the root stays where it is, the tip swings most.
export const wave = (pts, { from, dir = [-1, 0], amp = 20, len = 300, ph = 0, grow = 300, pow = 1 }) => {
  const l = Math.hypot(...dir), d = [dir[0] / l, dir[1] / l], n = [-d[1], d[0]];
  return pts.map(p => { const s = (p[0] - from[0]) * d[0] + (p[1] - from[1]) * d[1]; if (s <= 0) return p;
    const q = amp * Math.pow(Math.min(1.3, s / grow), pow) * Math.sin(ph * Math.PI / 2 - s / len * 2 * Math.PI); return [p[0] + n[0] * q, p[1] + n[1] * q, ...p.slice(2)]; });
};
export const turn = (pts, [cx, cy], deg, [dx, dy] = [0, 0]) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return pts.map(p => [cx + (p[0] - cx) * c - (p[1] - cy) * s + dx, cy + (p[0] - cx) * s + (p[1] - cy) * c + dy, ...p.slice(2)]); };
export const mixPts = (a, b, t) => a.map((p, i) => p.map((v, j) => typeof v === 'number' ? v + (b[i][j] - v) * t : v));
