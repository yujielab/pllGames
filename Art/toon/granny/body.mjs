// Costume and limbs of Granny Swell, the chef: wetsuit with hibiscus, striped beach-towel poncho with fringe, white kitchen gloves, apron with a sun-yellow wave pocket.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, sample, sw, at, put, bold } from './ink.mjs';
import { SKIN, SKIN_S, SKIN_G, CORAL, CORAL_S, YEL, YEL_S, FOAM, TEAL, TEAL_S, TEAL_G, G } from './head.mjs';
import { GLOVE, union, fused, cuff, openTube } from './hands.mjs';
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
export const wet = { fill: TEAL, shade: TEAL_S, shadeOp: .85, glow: TEAL_G, glowOp: .55, sx: 13, sy: 13, blur: 9, lx: 9, ly: 9, w: 5.5 };
export const APR = { fill: '#FFF1D4', shade: '#D9A873', shadeOp: .6, glow: '#fff', glowOp: .8, sx: 9, sy: 9, blur: 7, lx: 6, ly: 6, w: 5 }, FOLD = '#C9955C';
export function hibiscus(x, y, r, rot, col = CORAL, deep = '#C4224E') {
  let s = ''; for (let i = 0; i < 5; i++) s += `<g transform="rotate(${i * 72})"><path d="${C([[0, 0], [-r * .36, -r * .42], [-r * .48, -r * .84], [-r * .2, -r * 1.02], [0, -r * .94], [r * .22, -r * 1.04], [r * .48, -r * .8], [r * .34, -r * .4]])}" fill="${col}"/>` + line([[0, -r * .16], [0, -r * .62]], r * .11, { color: deep, taper: [1, .1], peak: .1 }) + `</g>`;
  return G(x, y, rot, 1, s + `<circle r="${r * .2}" fill="${deep}"/>` + line([[0, 0], [r * .24, -r * .34], [r * .3, -r * .72]], r * .13, { color: YEL, taper: [.8, .8] }) + `<circle cx="${r * .3}" cy="${-r * .74}" r="${r * .12}" fill="${YEL}"/>`);
}
// poncho: neck line N and hem H (five points each), Bu = how much every column bulges, n fringe threads of length h, sw swings them sideways (one number, or per side [left, right])
export function poncho(F, { N, H, Bu = [[-8, -26], [-12, 0], [-14, 4], [16, 0], [28, -20]], n = 23, h = 30, k = 1, sway = 0, drip = 0 }) {
  const pt = (t, i) => { const p = lerp(N[i], H[i], t), s = Math.sin(Math.PI * Math.min(1, t)); return [p[0] + Bu[i][0] * s, p[1] + Bu[i][1] * s]; }, seg = t => sample([0, 1, 2, 3, 4].map(i => pt(t, i)), false, 4 * k);
  const band = (a, b, c) => dab(poly([...seg(a), ...seg(b).reverse()]), c), hem = seg(1), edge = i => [.2, .4, .6, .8].map(t => pt(t, i)), W = v => Array.isArray(sway) ? sway[0] + (sway[1] - sway[0]) * v : sway;
  for (let i = 0; i <= n; i++) { const q = Math.round((.012 + .976 * i / n) * (hem.length - 1)), p = hem[q], v = i / n, dx = -.25 + .75 * v + W(v), l = Math.hypot(dx, 1), u = [dx / l, 1 / l], L = h + h / 6 * Math.sin(i * 2.4), c = W(v) * 6 * k;
    F.part(tube([[p[0] - u[0] * 8 * k, p[1] - u[1] * 8 * k, 5.5 * k], [p[0] + u[0] * L * .5 - c, p[1] + u[1] * L * .5, 7.5 * k], [p[0] + u[0] * L + 4 * k, p[1] + u[1] * L - 2 * k, 6.5 * k]]).d, { fill: i % 2 ? '#FFF6DC' : YEL, shade: YEL_S, sx: 3 * k, sy: 4 * k, blur: 2, w: 3.4, contour: 2.5 }); }
  F.part(poly([...sample([N[0], ...edge(0), H[0]], false, 4 * k), ...hem, ...sample([H[4], ...edge(4).reverse(), N[4]], false, 4 * k), ...seg(0).reverse()]), { fill: FOAM, shade: '#D9793F', shadeOp: .5, glow: '#fff', sx: 16 * k, sy: 16 * k, blur: 10 * k, lx: 12 * k, ly: 12 * k, w: 5.5, detail: band(0, .2, YEL) + band(.3, .42, CORAL) + band(.52, .72, YEL) + band(.82, .92, CORAL) });
}
// pocket patch: a rolling wave under a little sun
export const pocket = (x, y, r, s) => at(x, y, r, s, cel(C([[-34, -27, 'c'], [0, -23], [34, -27, 'c'], [32, 10], [22, 24], [0, 28], [-22, 24], [-32, 10]]), { fill: YEL, shade: '#D97A17', glow: '#FFF0A6', sx: 5, sy: 5, blur: 4, lx: 4, ly: 4, w: 4.8 }) + `<path d="M-29 -18Q0 -14 29 -18" fill="none" stroke="#fff" stroke-opacity=".8" stroke-width="2" stroke-dasharray="5 4"/>` +
  `<path d="${C([[-22, 14, 'c'], [-20, 0], [-8, -10], [8, -8], [14, 0], [8, 5], [3, 1, 'c'], [2, 8], [10, 13], [22, 14, 'c'], [0, 18]])}" fill="${FOAM}" stroke="${INK}" stroke-width="${sw(3)}" stroke-linejoin="round"/>`);
// wetsuit arm: spine shoulder -> wrist, yellow cuff at the end
export function arm(F, spine, w = 15, o = {}) { const n = spine.length - 1, t = tube(spine.map(([x, y, q], i) => [x, y, q ?? w - 1.5 * i / n]), { cap0: 0, cap1: .25 }), k = w / 27; F.part(t.d, { ...wet, sx: 9 * k, sy: 11 * k, lx: 7 * k, ly: 7 * k, blur: 6 * k, w: 5, over: dab(t.band(.84, 1.2, 8 * k), YEL) + `<path d="${t.band(.84, .845, 8 * k)}" fill="none" stroke="${INK}" stroke-width="${sw(3.4)}"/>`, ...o }); return t; }

// ---------- more gloves in the size of hands.mjs: wrist at 0,0, hand pointing up, about 110 tall ----------
const T = p => tube(p).d, PALM = [[-24, -10], [-40, -44], [-34, -84], [6, -94], [38, -80], [42, -40], [24, -8]];
// shaka: thumb out to the left, little finger out to the right, the rest curled in front. Back of the hand to us
export function shaka() {
  const F = new Fig({ contour: 3.4 });
  fused(F, [PALM, T([[-20, -30, 17], [-58, -44, 17], [-92, -66, 16.5]]), T([[24, -70, 16], [54, -98, 15.5], [78, -130, 15]])]);
  for (const [x, y] of [[-24, -84], [0, -92], [23, -88]]) { const t = tube([[x - 1, y + 2, 14.5], [x, y - 12, 15.5], [x + 1, y + 18, 13.5]]); F.edge(T([[x, y + 4, 14], [x, y - 8, 15.5]]), 4.6); F.part(T([[x, y + 16, 13.5], [x, y - 8, 15.5]]), { ...GLOVE, sx: 4, sy: 5, blur: 3, w: 4.6, contour: 0 }); }
  F.raw(line([[-14, -46], [-13, -36], [-10, -28]], 5), line([[4, -47], [4, -37], [4, -28]], 5), line([[22, -44], [20, -35], [16, -27]], 5));
  F.part(cuff(), { ...GLOVE, w: 5 }); return F;
}
// flat palm up, like a waiter's: thumb left, fingers right, something stands on y = -46
export function palmUp(load = '') {
  const F = new Fig({ contour: 3.4 });
  F.raw(''); fused(F, [T([[20, -40, 15], [60, -54, 16], [92, -74, 15]]), T([[24, -30, 15], [70, -38, 16], [108, -52, 15]])]);
  F.raw(load);
  fused(F, [[[-26, -8], [-46, -26], [-40, -46], [0, -50], [40, -46], [44, -26], [24, -8]], T([[-18, -30, 17], [-60, -40, 16], [-88, -62, 15]]), T([[24, -26, 15], [66, -24, 16.5], [100, -30, 15.5]])]);
  F.raw(line([[-8, -20], [4, -17], [16, -20]], 4.4), line([[52, -34], [66, -34], [80, -37]], 4, { color: '#8F98C4' }));
  F.part(cuff(), { ...GLOVE, w: 5 }); return F;
}
// round, rosy big toe and friends: bare foot, toes to the left. Ball of the foot around 0,0. up lifts the heel (0 flat, 1 tiptoe)
export function foot(F, x, y, s = 1, up = 1, rot = 0) {
  const B = new Fig(), P = ([a, b, c]) => { const k = Math.max(0, -b - 30) / 82 * (up - .55); return [a - k * 10 + (1 - up) * Math.max(0, -b - 30) * .25, b - k * 30, c]; }, o = { fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 7, sy: 8, blur: 6, lx: 5, ly: 5, w: 5 };
  B.part(C([[14, -112], [50, -112], [74, -88], [70, -62], [44 + (1 - up) * 26, -42 + (1 - up) * 22], [22 + (1 - up) * 30, -10], [-8, 0], [-50, 0], [-66, -14], [-52, -36], [-22, -52], [2, -82]].map(P)), o);
  for (const [a, b, r, q] of [[8, -10, 12, 10.5], [-12, -12, 14, 12.5], [-35, -14, 16, 14.5], [-67, -19, 24, 20]]) B.part(ellipse(a, b, r, q), { ...o, w: 4.4, sx: 4, sy: 5, blur: 3 });
  B.raw(shine(-75, -27, 7, 4.5, -25, .8)); F.sub(B, { x, y, rot, s });
}
