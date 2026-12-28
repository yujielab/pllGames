// logo.mjs: the brand mark "Cuven / HAMBURGER". Origin = middle of the mark; 1722 wide, 1022 high (x -861..861, y -511..511).
import { INK, C, cel, Fig, line, dab, soft, shine, tube, clip, poly, uid, mix } from '../../lib/toon.mjs';
import * as P from './paths.mjs';
import { hat } from './hat.mjs';
const CORAL = '#FF6B57', CREAM = '#FFF8E6', BLUE = '#2F86D6', DEEP = '#1B5FA8';

// ---------- HAMBURGER: chunky capitals, drawn as flared brush strokes in a box 100 high, then bent along the ribbon ----------
const G = {  // [width, strokes]; stroke point = [x, y, half width]
  H: [66, [[[13, -100, 14.5], [13, -50, 12], [14, 0, 14.5]], [[53, -101, 14.5], [53, -50, 12], [53, 1, 14.5]], [[12, -50, 10], [54, -53, 10]]]],
  A: [80, [[[40, -96, 14], [27, -50, 12.5], [11, 0, 14.5]], [[40, -96, 14], [54, -50, 12.5], [68, 1, 15]], [[24, -31, 9.5], [56, -33, 9.5]]]],
  M: [96, [[[17, -98, 13], [14, -50, 12], [11, 0, 14.5]], [[18, -97, 13], [32, -62, 12], [47, -28, 11.5], 'r'], [[78, -98, 13], [62, -62, 12], [47, -28, 11.5], 'r'], [[78, -98, 13], [82, -50, 12.5], [85, 1, 14.5]]]],
  B: [66, [[[13, -99, 13.5], [13, -50, 12.5], [13, -1, 13.5]], [[12, -90, 10], [34, -91, 10.5], [47, -74, 12.5], [34, -54, 10], [14, -53, 9]], [[14, -52, 9], [38, -52, 10.5], [53, -31, 13.5], [38, -10, 11], [12, -9, 10]]]],
  U: [68, [[[13, -101, 14.5], [12, -60, 12.5], [14, -26, 13], [34, -9, 12.5], [54, -26, 13], [55, -60, 12.5], [54, -100, 14.5]]]],
  R: [70, [[[13, -99, 13.5], [13, -50, 12.5], [14, 1, 14.5]], [[12, -90, 10], [36, -91, 10.5], [51, -70, 13], [36, -47, 10.5], [14, -46, 9.5]], [[34, -46, 11], [46, -24, 12], [58, 0, 15]]]],
  G: [76, [[[62, -80, 14], [42, -91, 12], [20, -76, 13], [12, -48, 14], [22, -19, 13], [42, -9, 12], [60, -20, 12.5], [61, -44, 11.5]], [[42, -46, 9.5], [63, -46, 10]]]],
  E: [58, [[[13, -99, 13.5], [13, -50, 12.5], [13, -1, 13.5]], [[12, -90, 10], [50, -91, 12]], [[13, -51, 9.5], [44, -52, 10.5]], [[12, -10, 10], [51, -9, 12]]]],
};
// the ribbon's own wave
const rib = { x0: -500, x1: 600, h: 80 };
const ry = x => 160 - 0.066 * x + 27 * Math.sin((x + 250) / 178);
const on = (x, y) => { const s = (ry(x + 1) - ry(x - 1)) / 2, l = Math.hypot(1, s); return [x - y * s / l, ry(x) + y / l]; };
function caps(word = 'HAMBURGER', { h = 113, gap = 20 } = {}) {
  const k = h / 100, tot = [...word].reduce((a, c) => a + G[c][0] * k, 0) + gap * (word.length - 1), out = [];
  let x = (rib.x0 + rib.x1) / 2 - tot / 2;
  [...word].forEach((c, i) => {
    const b = i % 2 ? -2.5 : 2.5, kk = k * (i % 2 ? 1.03 : 0.99);
    for (const s of G[c][1]) { const rd = s[s.length - 1] === 'r', q = s.filter(p => p !== 'r').map(([a, y, w]) => [...on(x + a * k, h / 2 + b + y * kk), w * k]); out.push(tube(q, { cap0: 0.32, cap1: rd ? 1 : 0.32, step: 3 }).d); }
    x += G[c][0] * k + gap;
  });
  return out.join('');
}
const edge = (a, b, y, n = 26) => Array.from({ length: n + 1 }, (_, i) => on(a + (b - a) * i / n, y));

function ribbon() {
  const { x0, x1, h } = rib, F = new Fig({ contour: 7, dx: 2, dy: 4 }), W = 7;
  // tails: they come out from behind, swing down and end in a swallow cut
  const tail = (s, x, o) => { const a = on(x, 0), T = o.map(p => [a[0] + p[0] * s, a[1] + p[1], p[2]]); return C(T); };
  const L = tail(-1, x0 + 74, [[0, -34, 'c'], [80, -14], [176, -34, 'c'], [150, 32, 'c'], [186, 92, 'c'], [90, 108], [0, 96, 'c']]);
  const R = tail(1, x1 - 74, [[0, -26, 'c'], [80, -20], [172, -62, 'c'], [154, 6, 'c'], [196, 58, 'c'], [96, 96], [0, 104, 'c']]);
  for (const [d, s] of [[L, -1], [R, 1]]) F.part(d, { fill: BLUE, shade: '#123F80', shadeOp: 0.75, glow: '#7CC4F5', glowOp: 0.7, blur: 10, w: W, detail: soft(s < 0 ? `<ellipse cx="${x0 + 40}" cy="${on(x0, 40)[1]}" rx="60" ry="110" fill="#0F3B78" opacity=".75"/>` : `<ellipse cx="${x1 - 40}" cy="${on(x1, 40)[1]}" rx="60" ry="110" fill="#0F3B78" opacity=".75"/>`, 14) });
  // folds
  const fL = poly([on(x0, h - 4), on(x0 + 74, h - 4), on(x0 + 74, h + 32)]), fR = poly([on(x1, h - 4), on(x1 - 74, h - 4), on(x1 - 74, h + 32)]);
  F.part(fL, { fill: '#123F80', w: W }); F.part(fR, { fill: '#0F3570', w: W });
  const body = poly([...edge(x0, x1, -h), ...edge(x1, x0, h)]);
  const mid = (y, w, c, op, a = x0 + 16, b = x1 - 16) => `<path d="${poly(edge(a, b, y), false)}" fill="none" stroke="${c}" stroke-width="${w}" opacity="${op}" stroke-linecap="round"/>`;
  F.part(body, { fill: BLUE, shade: '#16509A', shadeOp: 0.8, glow: '#8FD0FA', glowOp: 0.85, sx: 6, sy: 18, lx: 6, ly: 12, blur: 9, w: W, over: mid(-h + 13, 3.5, '#EAF7FF', 0.95) + mid(h - 13, 3.5, '#EAF7FF', 0.6) });
  const t = caps();
  F.raw(`<g transform="translate(3.5 5)"><path d="${t}" fill="#0E3263" stroke="#0E3263" stroke-width="5" stroke-linejoin="round"/></g><path d="${t}" fill="${CREAM}"/>` + clip(t, soft(`<path d="${poly([...edge(x0, x1, 22), ...edge(x1, x0, 60)])}" fill="#F3C98B" opacity=".75"/>`, 7)));
  return F;
}

// ---------- shines that follow the brush ----------
const run = (key, t0, t1, w, off = 0.42, color = '#fff', opacity = 1, taper = [0.3, 0.15]) => {
  const s = P.spines[key], n = s.length - 1, a = Math.round(t0 * n), b = Math.round(t1 * n), pts = [], nor = i => { const q = s[Math.min(n, i + 2)], r = s[Math.max(0, i - 2)], l = Math.hypot(q[0] - r[0], q[1] - r[1]) || 1; return [-(q[1] - r[1]) / l, (q[0] - r[0]) / l]; };
  const m = nor(Math.round((a + b) / 2)), side = m[0] * 0.8 + m[1] * 0.6 > 0 ? -1 : 1;
  for (let k = 0; k <= 4; k++) { const i = Math.round(a + (b - a) * k / 4), p = s[i], v = nor(i); pts.push([p[0] + side * v[0] * p[2] * off, p[1] + side * v[1] * p[2] * off]); }
  return line(pts, w, { color, opacity, taper, peak: 0.4 });
};
const dot = (key, t, r, off = 0.42) => { const s = P.spines[key], i = Math.round(t * (s.length - 1)), p = s[i], q = s[Math.min(s.length - 1, i + 1)], b = s[Math.max(0, i - 1)], l = Math.hypot(q[0] - b[0], q[1] - b[1]) || 1; let nx = -(q[1] - b[1]) / l, ny = (q[0] - b[0]) / l; if (nx * 0.8 + ny * 0.6 > 0) { nx = -nx; ny = -ny; } return shine(p[0] + nx * p[2] * off, p[1] + ny * p[2] * off, r, r, 0, 1); };

function word() {
  const q = uid('lg'), q2 = uid('lg');
  let o = `<defs><linearGradient id="${q}" gradientUnits="userSpaceOnUse" x1="0" y1="-500" x2="40" y2="110"><stop offset="0" stop-color="#FF9A72"/><stop offset=".38" stop-color="${CORAL}"/><stop offset=".72" stop-color="#F8503F"/><stop offset="1" stop-color="#E23A3C"/></linearGradient>
  <linearGradient id="${q2}" gradientUnits="userSpaceOnUse" x1="0" y1="-480" x2="0" y2="150"><stop offset="0" stop-color="#4FA9EC"/><stop offset=".6" stop-color="${BLUE}"/><stop offset="1" stop-color="${DEEP}"/></linearGradient></defs>`;
  o += `<path d="${P.out}" fill="${INK}" fill-rule="evenodd"/><path d="${P.side}" fill="url(#${q2})" fill-rule="evenodd"/>`;
  o += `<path d="${P.ink}" fill="${INK}" stroke="${INK}" stroke-width="4" fill-rule="evenodd"/><path d="${P.cream}" fill="${CREAM}" fill-rule="evenodd"/>`;
  o += clip(P.cream, soft(`<path d="${P.edge}" transform="translate(7 10)" fill="#E9B77C" opacity=".9"/>`, 5));
  o += `<path d="${P.edge}" fill="#8E1B32"/>`;
  const g = [run('C', 0.32, 0.62, 21), run('C', 0.215, 0.285, 15), dot('C', 0.66, 8), run('C', 0.03, 0.09, 12), run('u1', 0.17, 0.46, 15), dot('u1', 0.52, 6), run('u2', 0.13, 0.42, 15), dot('u2', 0.48, 6), run('v1', 0.3, 0.64, 15), dot('v1', 0.7, 6), run('e', 0.44, 0.67, 17), dot('e', 0.72, 6.5), run('n1', 0.2, 0.6, 15), dot('n1', 0.7, 6), run('n2', 0.34, 0.54, 15), dot('n2', 0.57, 6), run('n2', 0.9, 0.98, 9)];
  o += cel(P.face, { fill: `url(#${q})`, shade: '#C2203A', shadeOp: 0.75, sx: 13, sy: 14, blur: 9, glow: '#FFD3A6', glowOp: 0.95, lx: 8, ly: 9, w: 0, over: g.join('') });
  return o;
}

// ---------- the boat on its little bow wave ----------
function boat() {
  const F = new Fig({ contour: 6, dx: 2, dy: 4 }), foam = '#FFFDF6';
  F.sub(hat(), { s: 1.6, y: -6 });
  const wave = C([[-196, 104, 'c'], [-216, 50], [-202, 2], [-164, -26], [-124, -18], [-114, 8], [-128, 20, 's'], [-104, 20], [-78, 4], [-46, 22, 's'], [-14, 6], [20, 24, 's'], [54, 8], [88, 26, 's'], [126, 14], [160, 34], [186, 92, 'c'], [150, 96], [120, 74, 's'], [84, 76], [54, 58, 's'], [10, 62], [-24, 52, 's'], [-66, 72], [-100, 66, 's'], [-138, 100], [-160, 88, 's']]);
  F.part(wave, { fill: foam, shade: '#5FBFE0', shadeOp: 0.8, sx: 3, sy: 15, blur: 6, w: 6, over: line([[-190, 40], [-178, 8], [-156, -4], [-136, 6]], 6, { color: '#5FBFE0', taper: [0.2, 0.4] }) + line([[-70, 42], [-30, 30], [6, 40]], 5, { color: '#7CCBE6', taper: [0.1, 0.1] }) + line([[60, 40], [96, 38], [134, 54]], 5, { color: '#7CCBE6', taper: [0.1, 0.1] }) });
  const drop = (x, y, r, a) => { const c = Math.cos(a), s = Math.sin(a), p = [[0, -r * 1.9, 's'], [r * 0.9, 0], [0, r], [-r * 0.9, 0]].map(([u, v, t]) => [x + u * c - v * s, y + u * s + v * c, t]); return C(p); };
  for (const [x, y, r, a] of [[-246, -36, 18, -0.95], [-222, -92, 13, -0.6], [-264, 16, 10, -1.3], [214, 22, 12, 0.9]]) F.part(drop(x, y, r, a), { fill: foam, shade: '#5FBFE0', shadeOp: 0.8, sx: 3, sy: 5, blur: 2.5, w: 5, contour: 4 });
  return F;
}
export function logo() {
  const F = new Fig({ contour: 7 });
  const rb = ribbon();
  return `<g transform="translate(-25 222)">${word()}${rb}<g transform="translate(-552 -508) rotate(-13)">${boat()}</g></g>`;
}
