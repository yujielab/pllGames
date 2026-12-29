// bursts.mjs: what lies behind a shouted word. Every kind of news has its own shape, so that it is understood before the word is read. Origin = middle of the free field in it.
import { INK, C, line, shine, ellipse, at, uid, piece, drop, bubbles, FOAM } from './bits.mjs';
import { liquid } from './ink.mjs';
const N = n => +n.toFixed(2), TAU = Math.PI * 2;
// rays with hollow sides: n of them, jag = their lengths in turn, k = depth of the notches
const rays = (rx, ry, k, n, off, jag) => { const p = []; for (let i = 0; i < 2 * n; i++) { const a = -Math.PI / 2 + (i / 2 + off) * TAU / n, q = i % 2 ? k : jag[(i / 2) % jag.length]; p.push([Math.cos(a) * rx * q, Math.sin(a) * ry * q]); }
  return `M${p[0].map(N)}` + p.map((a, i) => { const b = p[(i + 1) % p.length], c = [(a[0] + b[0]) / 2 * .955, (a[1] + b[1]) / 2 * .955]; return `Q${c.map(N)} ${b.map(N)}`; }).join('') + 'Z'; };
// praise that shines: 24 rays in two lengths, gold on gold, a pale field for the word
export function gold() {
  return at(0, 0, -3, 1, piece(rays(300, 214, .66, 24, 0, [1, .82, .94, .8]), { fill: '#FFB625', shade: '#EE7F12', glow: '#FFE48A', w: 5, c: 3, sx: 5, sy: 6, lx: 4, ly: 4 }) + piece(rays(232, 160, .84, 24, .5, [1, .93, 1.03, .9]), { fill: '#FFDF6B', w: 0, c: 0, shade: '#FFC636', glow: '#FFF3B8', sx: 5, sy: 6, lx: 4, ly: 4 }) + `<path d="${ellipse(-4, -4, 168, 106)}" fill="#FFF6C8"/>`);
}
/** Touch something, now: a coral plate with a white line inside; little lines in its cut corners say that it trembles. long = for wide words, t = 0, 1: two drawings that take turns (on twos). Free field: short 300 x 150, long 420 x 150. */
export function warn(long = false, t = 0) {
  const W = long ? 258 : 198, S = W - 52, j = (x, y, i) => [x + (t ? [3, -4, 2, -3, 4, -2, 3, -3][i % 8] : 0), y + (t ? [-3, 2, 4, -2, -4, 3, -2, 4][i % 8] : 0)];
  const pts = [[-W, 0, 's'], [-W + 24, -52], [-S, -98, 's'], [-S / 2, -107], [0, -110], [S / 2, -107], [S, -98, 's'], [W - 24, -52], [W, 0, 's'], [W - 24, 54], [S, 100, 's'], [S / 2, 108], [0, 111], [-S / 2, 108], [-S, 100, 's'], [-W + 24, 54]].map(([x, y, s], i) => [...j(x, y, i), ...(s ? [s] : [])]), d = C(pts);
  const shake = (sx, sy) => { const u = t ? 7 : 0; return line([[sx * (S + 24 + u), sy * (98 + u * .4)], [sx * (W - 6 + u), sy * (62 + u * .4)]], 8, { taper: [.15, .25] }) + line([[sx * (S + 46 + u), sy * (106 + u * .4)], [sx * (W + 8 + u), sy * (80 + u * .4)]], 7, { taper: [.15, .25] }); };
  const inner = `<path d="${d}" fill="none" stroke="#FFFDF6" stroke-width="36" stroke-linejoin="round"/><path d="${d}" fill="none" stroke="#FF5C48" stroke-width="22" stroke-linejoin="round"/>`;
  return at(0, 0, t ? 1 : -2, 1, piece(d, { fill: '#FF5C48', shade: '#C42440', glow: '#FFA58C', w: 5.2, c: 3, sx: 6, sy: 7, lx: 4, ly: 4, detail: inner }) + shake(-1, -1) + shake(1, -1) + shake(-1, 1) + shake(1, 1));
}
/** The sea is coming: a splash, white where it breaks. No finger is like the other, or it looks like a crown. Free field 400 x 130. */
export function tide() {
  const F = [[[-150, 50, 54], [-206, 16, 32], [-250, -26, 17], [-286, -52, 11]], [[-110, 30, 56], [-150, -40, 34], [-190, -100, 19], [-232, -136, 11]], [[-50, 14, 56], [-78, -62, 30], [-98, -108, 16], [-124, -134, 10]], [[30, 6, 60], [36, -84, 32], [52, -148, 18], [84, -186, 11]], [[100, 24, 54], [138, -44, 28], [172, -86, 15], [206, -106, 10]], [[150, 50, 54], [208, 14, 30], [254, -34, 17], [276, -78, 11]]];
  const base = [[-190, 70, 30], [-90, 76, 40], [0, 78, 42], [90, 76, 40], [190, 70, 30]], all = [...F, base], d = liquid(all, { k: 40 }), sea = liquid(all, { k: 40, grow: -11 }), deep = C([[-196, 70, 's'], [-190, 14], [-172, -22], [-138, -8, 's'], [-112, -44], [-70, -14, 's'], [-34, -34], [4, -8, 's'], [38, -76], [66, -60], [92, -4, 's'], [134, -32], [158, 2, 's'], [188, -6], [198, 70, 's'], [100, 88], [0, 92], [-100, 88]]);
  return piece(d, { fill: '#FFFDF6', shade: '#17498F', w: 5, c: 3, sx: 5, sy: 7, over: `<path d="${sea}" fill="#A5DCEC" transform="translate(0 7)"/><path d="${sea}" fill="#2F86D6" transform="translate(1 15)"/><path d="${deep}" fill="#4DB4E6" transform="translate(-2 8)"/>` + line([[-206, 74], [-176, 30], [-164, -14]], 10, { color: '#D4F6FB', taper: [.2, .2] }) }) +
    [[-258, -158, 10, -46], [-146, -166, 8.5, -30], [104, -214, 11, 34], [228, -132, 8.5, 48], [286, -112, 9, 20], [-14, -96, 8, -8]].map(([x, y, r, a]) => drop(x, y, r, a, 1.9)).join('') + bubbles([[-236, 84, 13], [-214, 92, 19], [-186, 98, 15], [-160, 104, 20], [-132, 106, 13], [-112, 110, 9]]) + bubbles([[232, 86, 12], [212, 92, 17], [184, 98, 21], [154, 105, 14], [130, 109, 17], [106, 111, 10]]);
}
// not so good: a tired puff that sags, three curls, a drop of sweat
export function meh() {
  const d = C([[-196, 6], [-190, -34], [-150, -52, 's'], [-128, -82], [-78, -84, 's'], [-40, -104], [14, -98], [38, -82, 's'], [92, -88], [132, -56, 's'], [178, -48], [196, -8], [184, 26, 's'], [176, 60], [130, 66, 's'], [96, 92], [40, 82, 's'], [-6, 104], [-62, 82, 's'], [-112, 92], [-150, 58, 's'], [-186, 50]]);
  const curl = (x, y, s, f = 1) => `<g transform="translate(${x} ${y}) scale(${s * f} ${s})">${line([[-26, 4], [-12, -14], [10, -12], [15, 4], [4, 12], [-5, 5], [0, -3]], 6.4 / s, { color: '#6A5A8C', taper: [.3, .3] })}</g>`;
  return at(0, 0, 2, 1, piece(d, { fill: '#B9A9C9', shade: '#8E7BA9', glow: '#E2D7EC', w: 4.8, c: 2.8, sx: 7, sy: 9, lx: 5, ly: 5 }) + curl(-148, -14, 1) + curl(150, 18, .95, -1) + curl(60, 70, .8)) + drop(178, -84, 11, 24, 2);
}
export const BURSTS = { burst_gold: gold, burst_warn_short_0: () => warn(false, 0), burst_warn_short_1: () => warn(false, 1), burst_warn_long_0: () => warn(true, 0), burst_warn_long_1: () => warn(true, 1), burst_tide: tide, burst_meh: meh };
