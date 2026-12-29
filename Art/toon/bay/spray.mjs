// Water in the air and a small thing that falls into the sea, painted like the foam of the bay: no ink. Only a drop that sits on a face has an outline, because it belongs to the actor.
import * as K from './gulper.mjs';
const { C, P, tube, puffs, drops, clip, rng } = K, WHITE = '#FFFDF6', SHADE = '#8FD3DC', UNDER = '#4FAEC2', CORE = '#35AFC2';

/** A torn blob of foam: `out` = its outline, light from the upper left, so the shade lies at the lower right. */
const blob = (out, [sx, sy] = [3, 3.4], under = 1) => {
  const d = C(out), hi = C(out.map(([x, y]) => [x - sx, y - sy]));
  return `<g transform="translate(${1.1 * under} ${1.7 * under})">${P(d, UNDER)}</g>` + P(d, SHADE) + clip(d, P(hi, WHITE));
};
/** Round, but torn: `n` corners, every one a little nearer or farther. */
const round = (x, y, rx, ry, id, n = 9) => { const r = rng(id); return Array.from({ length: n }, (_, i) => { const t = i / n * 6.283 + .3, k = .9 + .2 * r(); return [x + Math.cos(t) * rx * k, y + Math.sin(t) * ry * k]; }); };

/** 0 = a drop in flight with a torn tail, it flies to the right. 1 = a round one. */
export const drip = i => i ? blob(round(0, 0, 10.4, 10, 31)) : blob([[17, .4], [13, 8], [5, 11.4], [-5, 9.4], [-13, 5], [-22, 3.8], [-35, .6], [-23, -2], [-14, -3.4], [-6, -7.6], [4, -11], [12.6, -8]]);
/** Drops of the bay: one that hangs, one that falls, one that lands. */
export const drop = i => [
  () => blob(round(0, 0, 10, 10.8, 12)),
  () => blob([[0, -19], [2.8, -9.4], [9, -1.4], [9.8, 6.4], [5, 12.4], [-1.8, 13.4], [-8.4, 9.8], [-10, 2.6], [-6, -4.6], [-2.2, -11.4]]),
  () => blob([[-14, 1.4], [-10.4, -5.4], [-3, -8.2], [5.4, -7], [11.6, -3], [12.8, 3], [6, 7.4], [-3, 8.2], [-10.6, 6.6]]),
][i]();
/** Air under water: a skin of light, nothing in it. */
export const bubble = () => `<circle r="13" fill="#BFF1F0" opacity=".26"/><circle r="12.4" fill="none" stroke="#E9FCFA" stroke-width="2.6" opacity=".9"/>` + P(C([[-7.4, -1], [-6, -5.8], [-1.4, -8.2], [-3.4, -5], [-5.2, -2]]), '#FFFFFF') + P(C(round(4.6, 5, 1.7, 1.5, 4, 6)), '#FFFFFF', .8);

/** A tongue of water that leans outwards, thick at the foot, with a torn tip of foam. */
const tongue = (x, h, lean, w, id) => { const T = [[x, 4, w * 1.6], [x + lean * .14, -h * .34, w * 1.02], [x + lean * .5, -h * .72, w * .56], [x + lean * 1.08, -h, w * .2]]; return { d: tube(T).d, hi: tube(T.slice(0, 3).map(([a, b, c]) => [a - c * .34, b, c * .26])).d, tip: [x + lean * 1.08, -h, w * .46, id] }; };
const crown = (rx, h, spread) => {
  const row = (list, body, shade, lit) => {
    const L = list.map(([u, s, w], i) => tongue(u * rx * .74, h * s, u * (spread + rx * .12), w, 40 + i * 3 + (lit ? 9 : 0))), d = L.map(t => t.d).join('') + C([[-rx, 2], [-rx * .5, -12], [0, -14], [rx * .5, -12], [rx, 2], [rx * .6, 11], [0, 15], [-rx * .6, 11]]);
    return P(d, shade) + clip(d, `<g transform="translate(-3.4 -3)">${P(d, body)}</g>`) + (lit ? P(L.map(t => t.hi).join(''), '#E6FBF5', .95) : '') + puffs(L.map(t => t.tip)) + drops(L.map(({ tip: [x, y, q] }, i) => [x + (i % 2 ? 3.4 : -2.6) + Math.sign(x) * 4, y - 6 - 3 * (i % 3), Math.max(1.8, q * .5)]));
  };
  return row([[-.6, .74, 10], [.12, .92, 12], [.68, .66, 9]], '#4FBFCB', '#1F86A6', false) + row([[-1, .6, 10], [-.3, 1, 13], [.42, .72, 11], [1, .84, 11]], '#86E0DD', CORE, true);
};
/** A ring of foam on the water: a band, broad in front and thin at the back, with some puffs on it. `part` = only puffs, and only in front. */
const ring = (rx, ry, w, id, part = 0) => {
  const r = rng(id), n = 40, L = [], band = [1, -1].map(s => Array.from({ length: n }, (_, i) => { const t = s * i / n * 6.283, q = w * (.5 + .34 * Math.sin(t)) * (.7 + .6 * r()) * s; return [Math.cos(t) * (rx + q), Math.sin(t) * (ry + q * .62)]; })).map(q => C(q)).join('');
  for (let i = 0; i < Math.round(rx / (part ? 2.1 : 4)); i++) { const t = i / Math.round(rx / (part ? 2.1 : 4)) * 6.283; if (part && Math.sin(t) < 0 || !part && r() < .35) continue; L.push([Math.cos(t) * rx, Math.sin(t) * ry, w * (.6 + .3 * Math.sin(t)) * (.6 + .75 * r()), 60 + i % 13]); }
  return (part ? '' : `<g transform="translate(.8 2)">${P(band, '#7FC3D3')}</g>` + P(band, '#F3FBF7')) + puffs(L);
};
/** A small thing has fallen into the water, five drawings. 0, 0 = the surface. */
export const plop = i => [
  () => ring(48, 11, 4.2, 5) + crown(26, 58, 14) + ring(34, 9, 5.4, 6, 1),
  () => ring(68, 15, 4.8, 7) + crown(42, 104, 34) + ring(50, 13, 6.4, 8, 1) + drops([[-84, -92, 6], [88, -84, 7], [14, -132, 7.6], [-58, -112, 3.4], [54, -120, 4]]),
  () => ring(90, 21, 4.8, 9) + crown(54, 58, 40) + ring(62, 16, 6.8, 10, 1) + drops([[-104, -96, 6.6], [106, -84, 6], [26, -144, 7.4], [-34, -118, 5], [72, -112, 3.6], [-78, -124, 3]]),
  () => ring(100, 23, 4.2, 11) + ring(52, 12, 3.8, 12) + drops([[-100, -40, 5.8], [98, -30, 5.8], [30, -84, 5.4], [-46, -58, 3.2]]),
  () => `<g opacity=".85">${ring(114, 27, 2.7, 13)}${ring(74, 17, 2.4, 14)}${ring(30, 7, 2.1, 15)}</g>`,
][i]();
