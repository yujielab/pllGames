// parts.mjs: small building blocks for the HUD: rope, brass, card, tiny food. Light from the upper left.
import { eye, INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, sample, poly, uid, at, clip, text, svg } from '../../lib/toon.mjs';
export { eye, INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, sample, poly, uid, at, clip, text, svg };
export const COL = { sea: '#2F86D6', turq: '#35C6CF', foam: '#FFFDF6', sand: '#FFE9C7', coral: '#FF6B57', yellow: '#FFC93C', navy: '#17355E', wood: '#C98B5A' };
export const WOOD = { fill: '#D9975C', shade: '#8E4F2A', glow: '#FFDDA6' };
export const BRASS = { fill: '#FFC43A', shade: '#C26A12', glow: '#FFF0A6' };
export const CARD = { fill: '#FFF4D9', shade: '#DDB273', glow: '#FFFFFF' };
export const CORAL = { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A' };
export const SEA = { fill: '#2F86D6', shade: '#163B86', glow: '#8CCBFA' };
export const BUN = { fill: '#F6A83C', shade: '#C9561A', glow: '#FFE08A' };
export const LEAF = { fill: '#7CCB3F', shade: '#2F8F3A', glow: '#D6F47A' };
export const TOM = { fill: '#F2453A', shade: '#A8152F', glow: '#FF9A78' };
export const CHZ = { fill: '#FFC22E', shade: '#EE7A14', glow: '#FFEE8C' };
export const SAU = { fill: '#FFB48A', shade: '#E8693C', glow: '#FFE9CC' };
export const MEAT = { fill: '#A2542B', shade: '#4A1A16', glow: '#E89A55' };
export const S = (s, k = 1) => ({ shadeOp: .65, glowOp: .75, sx: 5 * k, sy: 6 * k, lx: 4 * k, ly: 4 * k, blur: 4 * k, w: 4, ...s }); // shading preset for small props
export const drop = (body, dx = 4, dy = 8, op = .24, sd = 5) => soft(`<g transform="translate(${dx} ${dy})" opacity="${op}">${body}</g>`, sd); // soft shadow on the scene
export const sh = (d, dx = 5, dy = 9, op = .26, sd = 6) => soft(`<path d="${d}" transform="translate(${dx} ${dy})" fill="#17355E" opacity="${op}"/>`, sd);

// Laid mooring rope along a spine: ink edge, warm hemp, fat S-strands.
export function rope(pts, w = 15, { gap = w * .78, fill = '#F0CB8B', shade = '#B5733A', contour = 3.4 } = {}) {
  const t = tube(pts.map(p => [p[0], p[1], w / 2]), { cap0: .5, cap1: .5 }), n = Math.max(1, Math.round(t.len / gap)); let s = '';
  for (let i = 0; i <= n + 1; i++) {
    const a = t.at((i - .55) / n), b = t.at((i + .55) / n), m = t.at(i / n);
    s += line([a.l, [m.p[0] + (a.l[0] - m.p[0]) * .2, m.p[1] + (a.l[1] - m.p[1]) * .2], b.r].map((p, j) => j === 1 ? m.p : p), w * .17, { color: '#A8662F', taper: [.6, .6] });
  }
  const F = new Fig({ contour, dx: 1.2, dy: 1.6 });
  return F.part(t.d, { fill, shade, shadeOp: .7, glow: '#FFF3CF', glowOp: .7, sx: w * .28, sy: w * .28, lx: w * .2, ly: w * .2, blur: 2, w: 3.4, over: s }).toString();
}
// Fat stopper knot, about 2.6 rope widths wide: a bundle of two turns with one turn crossing over
export function knot(x, y, w = 15, rot = 0) {
  const F = new Fig({ contour: 3.4, dx: 1.4, dy: 2 }), o = { fill: '#F0CB8B', shade: '#B5733A', shadeOp: .7, glow: '#FFF3CF', glowOp: .8, sx: 4, sy: 5, lx: 3, ly: 3, blur: 2.5, w: 3.2 };
  const st = (x0, y0, x1, y1) => line([[x0, y0], [(x0 + x1) / 2 + 1.5, (y0 + y1) / 2 - 1.5], [x1, y1]], w * .15, { color: '#A8662F', taper: [.5, .5] });
  const all = C([[-w * 1.3, 0], [-w * 1.1, -w * .7], [-w * .3, -w * 1.02], [w * .6, -w * .92], [w * 1.25, -w * .35], [w * 1.25, w * .4], [w * .7, w * .95], [-w * .3, w * 1.02], [-w * 1.1, w * .65]]);
  const over = tube([[-w * .95, -w * .62, w * .42], [0, 0, w * .56], [w * .95, w * .62, w * .42]]);
  F.part(all, { ...o, over: st(-w * 1.1, w * .3, -w * .6, -w * .05) + st(-w * .75, w * .75, -w * .2, w * .4) + st(w * .3, -w * .4, w * .75, -w * .85) + st(w * .75, 0, w * 1.15, -w * .4) + line([[w * 1.2, -w * .1], [w * .5, -w * .45], [-w * .1, -w * .95]], 3, { taper: [.8, .3] }) + line([[-w * 1.2, w * .1], [-w * .5, w * .5], [w * .1, w * .98]], 3, { taper: [.8, .3] }) });
  F.raw(cel(clipTube(over.d), { ...o, w: 3.4, over: [-.62, -.2, .22, .64].map(u => st(w * u - w * .22, w * u * .65 + w * .5, w * u + w * .24, w * u * .65 - w * .5)).join('') }));
  return at(x, y, rot, 1, F.toString());
}
const clipTube = d => d;
export const screw = (x, y, r = 6, rot = 30) => cel(ellipse(x, y, r), { ...S(BRASS, .4), w: 2.8 }) + at(x, y, rot, 1, `<path d="M${-r * .55} 0H${r * .55}" stroke="${INK}" stroke-width="2.4" stroke-linecap="round"/>`);
export const eyelet = (x, y, r = 11) => cel(ellipse(x, y, r), { ...S(BRASS, .5), w: 3.2 }) + `<circle cx="${x}" cy="${y}" r="${r * .5}" fill="${INK}"/>` + shine(x - r * .55, y - r * .55, r * .22, r * .16, -40);
export function starPath(cx, cy, r, k = .52, rot = -90) { const p = []; for (let i = 0; i < 10; i++) { const a = (rot + i * 36) * Math.PI / 180, q = i % 2 ? r * k : r; p.push([cx + Math.cos(a) * q, cy + Math.sin(a) * q, i % 2 ? r * .06 : r * .16]); } return rpoly(p, 2); }
export const star = (cx, cy, r, w = 3.4) => new Fig({ contour: w * .7, dx: 1, dy: 1.4 }).part(starPath(cx, cy, r), { ...S(BRASS, r / 26), w }).toString() + shine(cx - r * .24, cy - r * .3, r * .14, r * .2, 30);
// short tapered ink rays around a point, for "look here!"
export const pops = (cx, cy, r0, r1, angs, w = 5, color = INK) => angs.map((a, i) => { const q = a * Math.PI / 180, k = i % 2 ? .82 : 1; return line([[cx + Math.cos(q) * r0, cy + Math.sin(q) * r0], [cx + Math.cos(q) * (r0 + (r1 - r0) * k), cy + Math.sin(q) * (r0 + (r1 - r0) * k)]], w, { color, taper: [.5, .9], peak: .75 }); }).join('');

// ---------- burger layers in side view. x centred on 0, y from 0 (top) to h (bottom), 184 wide. d = outline for the dotted preview ----------
const W = 92, part = (d, o, more = '') => ({ d, art: () => new Fig({ contour: 2.4, dx: 1.2, dy: 1.6 }).part(d, { w: 3.8, ...o }).toString() + more });
const seed = (x, y, r) => at(x, y, r, 1, `<path d="M-6.4 0C-3 -4.6 4 -4.4 6.4 0C4 4.4 -3 4.6 -6.4 0Z" fill="#FFF3CF" stroke="#8A3A12" stroke-width="2.2"/>`);
const wavy = (hw, y0, y1, n, a, seedv = 1) => { const p = [], q = K.rng(seedv); for (let i = 0; i <= n; i++) { const x = hw - i * 2 * hw / n; if (i) p.push([x + hw / n, y1 + a * (.7 + q() * .6)]); if (i < n) p.push([x, y1 - a * .6, 's']); } return p; };
export const LAYERS = {
  bunTop: { h: 54, ...part(C([[-W + 1, 44], [-W + 5, 29], [-68, 12], [-36, 3], [0, 0], [36, 3], [68, 12], [W - 5, 29], [W - 1, 44], [W - 8, 52, 's'], [44, 54], [0, 54.500], [-44, 54], [-W + 8, 52, 's']]), { ...S(BUN, 1.2), over: '<path d="M-100 45Q0 49 100 45V80H-100Z" fill="#FFEFC9"/><path d="M-100 45Q0 49 100 45" fill="none" stroke="#C9742B" stroke-width="2.6"/>' },
    line([[-79, 33], [-69, 20], [-51, 12]], 7, { color: '#fff', taper: [.6, .5] }) + [[-30, 13, -14], [2, 8, 4], [34, 14, 16], [-14, 26, 8], [20, 27, -8], [54, 27, 24], [-46, 30, -20]].map(a => seed(...a)).join('')) },
  lettuce: { h: 25, ...part(C([[-W - 3, 7, 's'], [-46, 3], [0, 2], [46, 3], [W + 3, 7, 's'], [W + 6, 15], [82, 23], [69, 14, 's'], [62, 24], [44, 26], [33, 14, 's'], [24, 25], [3, 27], [-8, 14, 's'], [-17, 25], [-37, 26], [-48, 14, 's'], [-57, 24], [-77, 23], [-W - 6, 15]]), { ...S(LEAF, .8) },
    [[69, 15, 64, 7], [33, 15, 30, 7], [-8, 15, -9, 7], [-48, 15, -46, 7]].map(([a, b, c, d]) => line([[a, b], [c, d]], 3, { taper: [1, .1], peak: .05 })).join('') + line([[-86, 11], [-74, 15], [-62, 12]], 4, { color: '#F6FFD2' }) + line([[-36, 12], [-28, 16]], 4, { color: '#F6FFD2' })) },
  tomato: { h: 23, ...part(C([[-W + 5, 9], [-W + 12, 3], [-52, 0], [0, -1], [52, 0], [W - 12, 3], [W - 5, 9], [W - 6, 15], [W - 20, 20], [46, 23], [0, 23.500], [-46, 23], [-W + 20, 20], [-W + 6, 15]]), { ...S(TOM, .6), detail: dab(ellipse(0, 7.5, 84, 6.6), '#FF9A7C') + [-52, -18, 18, 52].map(x => dab(ellipse(x, 7.5, 13, 3.7), '#D9283A') + dab(ellipse(x - 4, 7.5, 2.8, 1.7), '#FFE08A') + dab(ellipse(x + 4, 7.8, 2.8, 1.7), '#FFE08A')).join('') }, line([[-76, 15.500], [-60, 18.500], [-40, 19.500]], 3.4, { color: '#fff', taper: [.4, .3] })) },
  cheddar: { h: 29, ...part(C([[-W - 3, 1, 's'], [0, 0], [W + 3, 1, 's'], [W + 3, 8, 's'], [66, 12], [50, 19], [38, 29, 's'], [25, 19], [8, 12], [-18, 11], [-40, 15], [-56, 23, 's'], [-70, 14], [-W - 3, 8, 's']]), { ...S(CHZ, .8) }, line([[-84, 6], [-60, 7], [-30, 5.500]], 3.4, { color: '#fff', taper: [.4, .2] }) + line([[34, 12], [37, 21]], 4, { color: '#fff', taper: [.5, .5] })) },
  houseSauce: { h: 24, ...part(C([[-78, 6], [-64, 1], [-30, 1], [6, 0], [44, 1], [68, 1], [80, 6], [79, 13], [70, 15], [61, 12, 's'], [53, 14], [50, 22], [41, 23], [36, 14], [24, 11, 's'], [4, 12], [-9, 12, 's'], [-17, 13], [-20, 18], [-29, 18], [-33, 12], [-44, 11, 's'], [-54, 14], [-58, 25], [-68, 25], [-71, 14]]), { ...S({ fill: '#FF9660', shade: '#D8482E', glow: '#FFD9B0' }, .7), detail: [[-44, 6], [-8, 8], [22, 5], [56, 7]].map(([x, y]) => dab(ellipse(x, y, 2.6, 2), '#5FA83A')).join('') }, line([[-68, 6], [-60, 4.500], [-50, 4.500]], 3.4, { color: '#fff', taper: [.5, .5] }) + line([[-65, 14], [-64, 20]], 3.2, { color: '#fff', taper: [.6, .6] }) + line([[43, 14], [44, 19]], 3, { color: '#fff', taper: [.6, .6] })) },
  bunBottom: { h: 32, ...part(C([[-W + 3, 5, 's'], [-48, 1], [0, 0], [48, 1], [W - 3, 5, 's'], [W - 2, 16], [W - 14, 27], [50, 32], [0, 33], [-50, 32], [-W + 14, 27], [-W + 2, 16]]), { ...S(BUN, .9), detail: '<path d="M-110 -5H110V10Q0 17 -110 10Z" fill="#FFEFC9"/><path d="M-110 10Q0 17 110 10" fill="none" stroke="#C9742B" stroke-width="3"/>' + [-60, -34, -4, 24, 58].map((x, i) => dab(ellipse(x, 7 + i % 2 * 2, 4, 1.8), '#F0C274')).join('') }, line([[-76, 20], [-66, 25], [-46, 28]], 4, { color: '#FFF3C8', taper: [.4, .3] })) },
};
// smashed patty: flat dark body on a ragged golden crust
const crustD = C([[-W + 6, 20, 's'], [-W - 2, 23], [-W - 6, 30], [-W + 3, 34, 's'], [-82, 40], [-70, 37, 's'], [-58, 43], [-44, 39, 's'], [-32, 42], [-20, 40, 's'], [-4, 45], [10, 40, 's'], [24, 43], [36, 40, 's'], [50, 44], [62, 38, 's'], [74, 41], [W - 8, 34, 's'], [W + 5, 32], [W + 3, 24], [W - 6, 20, 's'], [0, 14]]);
const bodyD = C([[-W + 6, 3, 's'], [-66, 2], [-40, 0, 's'], [-14, 2], [14, 0, 's'], [44, 2], [W - 6, 3, 's'], [W - 2, 11], [W - 6, 18], [W - 3, 28, 's'], [70, 31], [34, 32], [0, 32], [-34, 32], [-70, 31], [-W + 3, 28, 's'], [-W + 6, 19], [-W + 2, 11]]);
const char = (l, op = .55) => l.map(([x, y, a, b, r]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="#3E1614" opacity="${op}"/>`).join(''); // crust spots
const pattyD = C([[-W + 6, 3, 's'], [-40, 0], [0, 1], [40, 0], [W - 6, 3, 's'], [W - 3, 17], [W + 5, 28], [W - 8, 34, 's'], [74, 41], [62, 38, 's'], [50, 44], [36, 40, 's'], [24, 43], [10, 40, 's'], [-4, 45], [-20, 40, 's'], [-32, 42], [-44, 39, 's'], [-58, 43], [-70, 37, 's'], [-82, 40], [-W + 3, 34, 's'], [-W - 6, 28], [-W + 4, 17]]);
[1, 2, 3].forEach(n => { LAYERS['patty' + n] = { h: 42, d: pattyD, art: () => new Fig({ contour: 2.4, dx: 1.2, dy: 1.6 }).part(crustD, { ...S({ fill: '#E08A3A', shade: '#9A431B', glow: '#FFD584' }, .5), w: 3.6 }).part(bodyD, { ...S(MEAT, .8), w: 3.8, detail: char([[-74, 22, 8, 3.4, 10], [-52, 12, 5, 2.6, -8], [76, 20, 7, 3.4, -12], [52, 11, 6, 2.6, 6], [2, 24, 5, 2.4, 0]]) + Array.from({ length: n }, (_, i) => { const x = (i - (n - 1) / 2) * 46; return `<path d="M${x + 13} -6L${x - 8} 44" stroke="#F6AE66" stroke-width="22"/><path d="M${x + 13} -6L${x - 8} 44" stroke="#2A0E14" stroke-width="14"/>`; }).join('') }).toString() +
  line([[-79, 14], [-70, 8], [-56, 6]], 4.4, { color: '#FFE3BE', taper: [.5, .4] }) + shine(72, 9, 5, 2.4, 10, .8) }; });
LAYERS.patty = LAYERS.patty2;

// Exploded stack. Fits height H; the bottom `filled` layers are stamped, the rest are dotted.
export function exploded(layers, cx, y, H, filled = layers.length) {
  const L = layers.map(n => { if (!LAYERS[n]) throw new Error('unknown layer ' + n); return LAYERS[n]; }), sum = L.reduce((a, l) => a + l.h, 0), gap = Math.max(7, Math.min(16, (H - sum) / Math.max(1, L.length - 1)));
  const tot = sum + gap * (L.length - 1), s = Math.min(1.06, H / tot); let yy = y + (H - tot * s) / 2, o = '';
  L.forEach((l, i) => { const on = L.length - i <= filled; o += at(cx, yy, 0, s, on ? l.art() : `<path d="${l.d}" fill="#EBCF9C" fill-opacity=".3" stroke="#A9783F" stroke-width="3.4" stroke-linecap="round" stroke-dasharray=".1 8.4"/>`); yy += (l.h + gap) * s; });
  return o;
}
// Closed little burger for signs and folded tickets, 100 wide, origin centre.
export function miniBurger(w = 4) {
  const F = new Fig({ contour: w * .6, dx: 1, dy: 1.6 }), o = (s, k = .8) => ({ ...S(s, k), w });
  F.part(C([[-44, 20], [-46, 32], [-34, 41], [0, 43], [34, 41], [46, 32], [44, 20]]), o(BUN));
  F.part(C([[-46, 8, 's'], [-51, 17], [-44, 26], [0, 28], [44, 26], [51, 17], [46, 8, 's']]), o(MEAT));
  F.part(C([[-50, 2, 's'], [50, 2, 's'], [50, 9], [34, 14], [22, 25, 's'], [8, 13], [-20, 13], [-30, 20, 's'], [-40, 12], [-50, 9]]), o(CHZ, .6));
  F.part(C([[-51, -8, 's'], [51, -8, 's'], [54, 1], [42, 7], [33, 1, 's'], [22, 9], [6, 8], [-2, 1, 's'], [-14, 9], [-28, 8], [-36, 1, 's'], [-46, 7], [-54, 0]]), o(LEAF, .6));
  F.part(C([[-49, -11], [-46, -26], [-30, -40], [0, -46], [30, -40], [46, -26], [49, -11], [40, -4], [0, -2], [-40, -4]]), { ...o(BUN, 1), over: soft('<path d="M-60 -9Q0 1 60 -9V10H-60Z" fill="#FFE3A0"/>', 2) });
  return F.toString() + line([[-38, -20], [-31, -29], [-19, -36]], 5.5, { color: '#fff', taper: [.6, .5] }) + [[-6, -33, 0], [14, -34, 14], [-14, -20, -10], [8, -19, 8], [28, -23, 24]].map(a => at(a[0], a[1], a[2], .8, seed(0, 0, 0))).join('');
}
// Slush cup, clear plastic with two syrups. h = body height; origin bottom centre.
export function cup({ bottom = '#FF4B5E', top = '#FFD23C', h = 84, straw = true, w = 3.8, blend = 'smooth' } = {}) {
  const a = h * .27, b = h * .39, F = new Fig({ contour: w * .6, dx: 1.2, dy: 1.6 }), md = -h * .5, dk = c => mix(c, '#7A1030', .35), lt = c => mix(c, '#FFFFFF', .6);
  if (straw) { const t = tube([[b * .22, -h * .9, h * .055], [b * .5, -h * 1.34, h * .055], [b * .95, -h * 1.5, h * .055]], { cap1: .2 }); F.part(t.d, { ...S(CORAL, .4), fill: '#FFFDF6', w: w * .9, detail: [0, .16, .32, .48, .64, .8, .96].map(u => dab(t.band(u, u + .08, 2), '#FF6B57')).join('') }); }
  const dome = C([[-b, -h, 's'], [-b * .86, -h * 1.17], [-b * .42, -h * 1.31], [0, -h * 1.36], [b * .5, -h * 1.27], [b * .88, -h * 1.14], [b, -h, 's']]);
  F.part(dome, { ...S({ fill: top, shade: mix(top, '#E05A10', .6), glow: lt(top) }, .8), w });
  const body = C([[-b, -h, 'c'], [b, -h, 'c'], [a, -5, 's'], [a * .8, 0], [-a * .8, 0], [-a, -5, 's']]);
  const wv = C([[-b * 1.2, md, 'c'], [-b * .5, md - 5], [0, md + 1], [b * .5, md + 6], [b * 1.2, md - 1, 'c'], [b * 1.2, 20, 'c'], [-b * 1.2, 20, 'c']]);
  F.part(body, { fill: top, shade: '#7A2350', shadeOp: .35, sx: 7, sy: 4, blur: 4, w, detail: soft(`<rect x="${-b * 1.2}" y="${md - 11}" width="${b * 2.4}" height="16" fill="${mix(top, bottom, .5)}"/>`, 3) + dab(wv, bottom) + (blend === 'chunky' ? [[-.3, -.7, 20], [.25, -.8, -10], [.1, -.38, 30], [-.25, -.22, 5], [.3, -.2, -20]].map(([x, y, r]) => at(x * b, y * h, r, h / 84, `<path d="M-7 -5L5 -7L8 4L-4 7Z" fill="#fff" opacity=".55"/>`)).join('') : ''),
    over: line([[-b * .72, -h * .88], [-a * .82, -h * .4], [-a * .7, -h * .16]], h * .085, { color: '#fff', taper: [.6, .4], opacity: .85 }) });
  F.part(rrect(-b - h * .06, -h - h * .05, (b + h * .06) * 2, h * .12, h * .05), { ...S({ fill: '#FFFDF6', shade: '#8FB4D8' }, .5), w });
  return F.toString() + shine(-b * .5, -h * 1.17, h * .06, h * .035, -30);
}
export const cupGhost = h => { const a = h * .27, b = h * .39; return C([[-b * 1.1, -h * 1.04, 's'], [-b * .8, -h * 1.2], [0, -h * 1.36], [b * .8, -h * 1.2], [b * 1.1, -h * 1.04, 's'], [b, -h * .9, 's'], [a, -5, 's'], [a * .8, 0], [-a * .8, 0], [-a, -5, 's'], [-b, -h * .9, 's']]); };
// Texture icon: a whirl. smooth = long even spiral, medium = looser, chunky = ice cubes riding on it.
export function swirl(r = 28, { color = COL.turq, blend = 'smooth' } = {}) {
  const turns = blend === 'smooth' ? 1.75 : blend === 'medium' ? 1.5 : 1.25, n = 26, p = Array.from({ length: n }, (_, i) => { const u = i / (n - 1), a = u * turns * 2 * Math.PI - .6, q = r * (1 - u * .96); return [Math.cos(a) * q, Math.sin(a) * q * .92]; });
  const cube = (x, y, a, k) => at(x, y, a, k, cel(rrect(-8, -8, 16, 16, 4), { ...S({ fill: '#DDF6FF', shade: '#5CA8DC', glow: '#fff' }, .4), w: 3 }));
  return line(p, r * .23 + 5.500, { taper: [.7, .75], peak: .35 }) + line(p, r * .23, { color, taper: [.3, .5], peak: .35 }) + (blend === 'smooth' ? '' : cube(-r * .55, r * .6, -14, 1) + (blend === 'chunky' ? cube(r * .62, -r * .5, 20, 1.15) + cube(r * .5, r * .66, 8, .85) : ''));
}
// Uneven crisp rim: list of lobes as [share of the turn, height], valleys between them are tight.
export function crisp(cx, cy, rx, ry, n, amp, sd = 1, irr = .9) {
  const r = K.rng(sd), sz = Array.from({ length: n }, () => 1 + (r() - .5) * irr), tot = sz.reduce((a, b) => a + b), p = []; let a = r();
  sz.forEach(q => { const da = q / tot * 2 * Math.PI, h = amp * (.35 + r() * 1.1) * q, f = (u, k) => [cx + Math.cos(a + da * u) * (rx + k), cy + Math.sin(a + da * u) * (ry + k * .7)]; p.push([...f(0, -amp * .3 * r()), 's'], f(.3, h), f(.74, h * (.7 + r() * .35))); a += da; });
  return C(p);
}
// Smashed patty with grill marks, three-quarter view (speech bubbles, signs). About 236 wide, origin centre. small: fewer, bigger shapes for icons.
export function bigPatty(marks = 2, { small = false } = {}) {
  const w = small ? 9 : 5, F = new Fig({ contour: small ? 5 : 3.8 }), lace = small ? crisp(0, 18, 112, 40, 13, 9, 4, .5) : crisp(0, 15, 114, 43, 19, 10, 12, 1.1);
  const wall = C([[-102, -8], [-99, 8], [-80, 24], [-42, 34], [0, 37], [42, 34], [80, 24], [99, 8], [102, -8], [0, -30]]), top = small ? ellipse(0, -10, 101, 39) : crisp(0, -10, 100, 39, 13, 3, 8, .9);
  const bead = (x, y, r) => dab(ellipse(x + 1, y + 2, r, r * .62), '#2A0D12', .35) + dab(ellipse(x, y, r, r * .62), '#F6B25E') + shine(x - r * .3, y - r * .2, r * .4, r * .22, -10, 1);
  const m = Array.from({ length: marks }, (_, i) => { const x = (i - (marks - 1) / 2) * 54, p = [[x + 32, -66], [x + 3, -12], [x - 25, 42]]; return line(p.map(q => [q[0] + 2.500, q[1] + 2.500]), small ? 30 : 27, { color: '#F6AE66', taper: [.8, .8] }) + line(p, small ? 21 : 18, { color: '#2A0E14', taper: [.8, .8] }); }).join('');
  F.part(lace, { fill: '#C8702E', shade: '#7A3016', shadeOp: .7, glow: '#FFC978', glowOp: .8, sx: 2, sy: 5, lx: 4, ly: 4, blur: 3, w: w * .85 });
  F.raw(small ? '' : [[-92, 33, 7, 2.6, 28], [-40, 48, 9, 2.600, 8], [30, 49, 8, 2.600, -4], [92, 33, 7, 2.600, -28]].map(([x, y, a, b, r]) => shine(x, y, a, b, r, .85)).join(''));
  F.raw(cel(wall, { fill: '#6E3019', shade: '#2A0C10', shadeOp: .7, sx: 6, sy: 6, blur: 5, w: w * .85 }), cel(top, { fill: '#A04F27', shade: '#4A1814', shadeOp: .65, glow: '#F7A55C', glowOp: .85, sx: 12, sy: 9, lx: 9, ly: 7, blur: 7, w: w * .85, detail: (small ? '' : char([[-66, 8, 15, 6, 12], [-34, -30, 13, 4.500, -8], [-18, 14, 12, 5, 6], [18, -4, 11, 5, -10], [66, 14, 14, 5, -14], [74, -22, 12, 5, 20], [-82, -8, 6, 3, 0], [44, -36, 9, 3.500, 6]], .6)) + m }));
  return F.toString() + line([[-84, -12], [-74, -27], [-50, -37]], small ? 11 : 9, { color: '#fff', taper: [.5, .4] }) + (small ? '' : shine(-31, -42, 5, 3.2, -8) + bead(-52, 2, 7) + bead(72, -6, 7.5) + bead(6, 15, 6) + bead(58, 12, 4.5) + bead(-74, -2, 4));
}

// ---------- added for the versus game ----------
const sauce = (fill, shade, glow, specks = '') => ({ h: 24, d: LAYERS.houseSauce.d, art: () => new Fig({ contour: 2.4, dx: 1.2, dy: 1.6 }).part(LAYERS.houseSauce.d, { ...S({ fill, shade, glow }, .7), w: 3.8, detail: specks }).toString() + line([[-68, 6], [-60, 4.5], [-50, 4.5]], 3.4, { color: '#fff', taper: [.5, .5] }) + line([[-65, 14], [-64, 20]], 3.2, { color: '#fff', taper: [.6, .6] }) + line([[43, 14], [44, 19]], 3, { color: '#fff', taper: [.6, .6] }) });
LAYERS.ketchup = sauce('#E8322E', '#8E1028', '#FF9A84'); LAYERS.mustard = sauce('#FFD02E', '#DB8A10', '#FFF4A8'); LAYERS.barbecue = sauce('#7A2E1E', '#33100F', '#D07A50');
LAYERS.onion = { h: 22, ...part(C([[-W + 3, 8], [-70, 1], [-30, 3], [4, 0], [44, 3], [72, 1], [W - 3, 8], [W - 5, 15], [66, 21], [30, 19], [-6, 22], [-40, 19], [-70, 21], [-W + 5, 15]]), { ...S({ fill: '#FBF3FF', shade: '#A77BC0', glow: '#fff' }, .6), detail: '<path d="M-100 14Q-60 20 -30 14T40 14T100 13V40H-100Z" fill="#C9529B"/>' + [-62, -6, 54].map(x => `<ellipse cx="${x}" cy="8" rx="17" ry="4" fill="none" stroke="#C084C9" stroke-width="2.8"/>`).join('') }) };
LAYERS.pickles = { h: 22, d: C([[-W + 6, 10], [-60, 0], [0, 2], [60, 0], [W - 6, 10], [60, 21], [0, 19], [-60, 21]]), art: () => { const F = new Fig({ contour: 2.4, dx: 1.2, dy: 1.6 }); [[-57, 11, -3], [57, 11, 3], [0, 10, 0]].forEach(([x, y, r]) => F.part(rrect(x - 34, y - 10, 68, 20, 9), { ...S({ fill: '#5E9E2E', shade: '#255E2A', glow: '#B6DD5A' }, .6), w: 3.6, detail: `<ellipse cx="${x}" cy="${y - 6}" rx="31" ry="6" fill="#CBE36A"/>` + [-14, 0, 14].map(q => dab(ellipse(x + q, y - 6, 3.4, 1.9), '#F7F6C0')).join('') })); return F.toString() + [-80, -23, 34].map(x => line([[x, 13], [x + 12, 16]], 3.2, { color: '#F1FFC8' })).join(''); } };
LAYERS.egg = { h: 33, d: C([[-W, 22], [-60, 14], [-30, 14], [-22, 3], [6, 0], [30, 5], [36, 15], [64, 14], [W, 22], [80, 32], [40, 29], [0, 33], [-44, 29], [-80, 32]]), art: () => { const F = new Fig({ contour: 2.4, dx: 1.2, dy: 1.6 });
  F.part(C([[-28, 20], [-23, 5], [4, -1], [32, 6], [38, 20], [4, 26]]), { ...S({ fill: '#FFB81F', shade: '#F06F10', glow: '#FFF08A' }, .8), w: 3.8 }).part(C([[-W - 2, 22], [-70, 14, 's'], [-30, 17], [4, 19], [40, 17], [72, 14, 's'], [W + 2, 22], [W - 6, 31], [62, 28], [46, 34], [20, 29], [-10, 34], [-34, 29], [-60, 33], [-W + 8, 30]]), { ...S({ fill: '#FFFDF6', shade: '#A9BCDD', glow: '#fff' }, .7), w: 3.8 }); return F.toString() + line([[-18, 11], [-10, 5], [2, 3]], 4.4, { color: '#fff', taper: [.5, .4] }); } };
Object.assign(LAYERS, { bottomBun: LAYERS.bunBottom, topBun: LAYERS.bunTop, bbq: LAYERS.barbecue });

// Exact stack from top to bottom. gap < 0 closes the burger. Returns art and the middle of every layer, so ticks can sit beside them.
export function stack(names, { cx = 0, y = 0, H = 300, gap = 12, max = .84, tall = 1 } = {}) {
  const L = names.map(n => { if (!LAYERS[n]) throw new Error('unknown layer ' + n); return LAYERS[n]; }), sum = L.reduce((a, l) => a + l.h, 0) + gap * (L.length - 1), s = Math.min(max, H / sum / tall), v = s * tall, pos = [];
  let yy = y + (H - sum * v) / 2; const parts = L.map(l => { const o = at(cx, yy, 0, `${s} ${v}`, l.art()); pos.push(yy + l.h * v / 2); yy += (l.h + gap) * v; return o; });
  return { art: (gap < 0 ? parts.reverse() : parts).join(''), pos, s, bottom: yy };
}
// cel() for lettering: same airbrush, on live text. rims = [[colour, width], ...] from the outermost to the innermost.
export function ctext(str, x, y, size, { font = 'KuaiLe', fill = '#FF6B57', shade, glow, sx = size * .05, sy = size * .06, lx = size * .035, ly = size * .04, blur = size * .035, shadeOp = .7, glowOp = .75, rims = [], anchor = 'middle', spacing = 0, dx = 0, dy = 0, depth, over = '' } = {}) {
  const T = (a = '') => `<text x="${x}" y="${y}" font-family="${font}, KuaiLe, NotoBlack" font-size="${size}" text-anchor="${anchor}" letter-spacing="${spacing}" ${a}>${str}</text>`, c = uid('tc'), q = uid('tb'), a = uid('tm'), b = uid('tm'), all = 'x="-3000" y="-3000" width="6000" height="6000"';
  const M = (id, mx, my) => `<mask id="${id}" maskUnits="userSpaceOnUse" ${all}><g filter="url(#${q})"><rect ${all} fill="#fff"/><g transform="translate(${mx} ${my})">${T('fill="#000"')}</g></g></mask>`;
  const st = (col, w) => T(`fill="${col}" stroke="${col}" stroke-width="${w}" stroke-linejoin="round"`), n = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 3)), R0 = rims[0];
  let o = `<defs><clipPath id="${c}">${T()}</clipPath><filter id="${q}" filterUnits="userSpaceOnUse" ${all}><feGaussianBlur stdDeviation="${blur}"/></filter>${shade ? M(a, -sx, -sy) : ''}${glow ? M(b, lx, ly) : ''}</defs>`;
  if (depth && R0) { const run = (col, w) => Array.from({ length: n + 1 }, (_, i) => `<g transform="translate(${dx * i / n} ${dy * i / n})">${st(col, w)}</g>`).join(''); o += run(R0[0], R0[1]) + run(depth, (rims[1] || R0)[1]); }
  o += rims.map(r => st(...r)).join('') + T(`fill="${fill}"`) + `<g clip-path="url(#${c})">` + (glow ? `<g mask="url(#${b})">${T(`fill="${glow}" opacity="${glowOp}"`)}</g>` : '') + (shade ? `<g style="mix-blend-mode:multiply" opacity="${shadeOp}"><g mask="url(#${a})">${T(`fill="${shade}"`)}</g></g>` : '') + over + '</g>';
  return o;
}
