// (copy of chef/swell_parts.mjs with weighted ink) Gloves, boots, spatula and patty for Cuven.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, sample, tube, soft, uid } from './ink.mjs';
// ---------- one seamless shape made of several overlapping ones (same winding, so the union has no holes) ----------
const wind = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a < 0 ? p.slice().reverse() : p; };
const toPts = s => typeof s === 'string' ? s.slice(1, -1).split('L').map(q => q.split(',').map(Number)) : sample(s, true, 3);
export const union = (...shapes) => shapes.map(s => poly(wind(toPts(s)))).join('');
export function fused(F, shapes, o, w = 5.5) { // ink edge of the whole group first, then the paint on top without inner lines
  const d = union(...shapes); F.edge(d, w * 0.5 + 3.4);
  F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2 - 2}" stroke-linejoin="round"/>`, cel(d, { ...o, w: 0 })); return F;
}
const GLOVE = { fill: '#FFFEFA', shade: '#8FA6D6', shadeOp: 0.62, sx: 7, sy: 8, blur: 5 };
const cuff = () => tube([[-27, 0, 15], [0, -5, 16], [27, 0, 15]], { cap0: 0.9, cap1: 0.9 }).d;
// wrist at (0,0), hand points up. A light dancer's flourish: fingers fanned, thumb out to the left.
export function openHand() {
  const F = new Fig({ contour: 3.4 });
  const f3 = tube([[22, -52, 15], [52, -84, 14], [90, -98, 14.5]]).d, f2 = tube([[10, -70, 16], [30, -116, 15], [62, -146, 15.5]]).d, f1 = tube([[-8, -72, 16], [-10, -122, 15.5], [6, -164, 16]]).d;
  const th = tube([[-18, -36, 17], [-52, -58, 15], [-74, -94, 15.5]]).d, palm = C([[-24, -10], [-38, -44], [-26, -82], [8, -92], [36, -72], [38, -36], [24, -8]]);
  const palmP = [[-24, -10], [-38, -44], [-26, -82], [8, -92], [36, -72], [38, -36], [24, -8]];
  fused(F, [f3, f2, f1, th, palmP], GLOVE);
  F.raw(line([[-10, -36], [-7, -52], [-6, -66]], 4), line([[6, -34], [11, -50], [15, -63]], 4), line([[20, -29], [27, -42], [33, -51]], 4));
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
// outline of a tube left open at its start, so that it grows out of the form behind it. a, b = samples skipped on each side
export function openTube(t, a, b = a, startCap = 0) { const p = toPts(t.d), arcs = startCap ? p.slice(-17) : []; const body = startCap ? p.slice(0, -17) : p;
  return poly(startCap === 1 ? [...arcs.slice(a), ...body.slice(0, body.length - b)] : body.slice(a, body.length - b), false); }
// wrist at (0,0), hand points up; the fist holds a bar that runs along `bar` (drawn between palm and fingers).
export function fist(bar = '') {
  const F = new Fig({ contour: 3.4 }), fg = [[-34, 14, -22], [-59, 15, -27], [-85, 15.5, -24]];
  fused(F, [[[-14, -8], [-18, -40], [-24, -78], [-4, -92], [30, -88], [40, -48], [26, -8]], ...fg.map(([y, w]) => ellipse16(33, y - 3, w + 1))], GLOVE);
  F.raw(bar);
  for (const [y, w, l] of fg) { const t = tube([[33, y - 3, w], [6, y - 6, w], [l, y + 1, w * 0.95]]); F.part(t.d, { ...GLOVE, sx: 3, sy: 5, blur: 3, shadeOp: 0.5, w: 4.6, contour: 0, ink: openTube(t, 4, 4, 2) }); }
  F.part(tube([[-24, -44, 14], [-40, -76, 14], [-26, -106, 14]]).d, { ...GLOVE, sx: 4, sy: 5, blur: 3, w: 4.6 });
  F.part(cuff(), { ...GLOVE, w: 5 });
  return F;
}
const ellipse16 = (x, y, r) => Array.from({ length: 12 }, (_, i) => [x + r * Math.cos(i * Math.PI / 6), y + r * Math.sin(i * Math.PI / 6)]);
// origin = grip centre, blade points up
export function spatula() {
  const F = new Fig({ contour: 3.2 });
  F.part(tube([[0, 62, 11], [0, 20, 12], [0, -44, 9.5]]).d, { fill: '#FF6B57', shade: '#B22E33', glow: '#FFC0A8', sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(tube([[0, -44, 5.5], [2, -96, 5], [0, -142, 7]], { cap0: 0, cap1: 0 }).d, { fill: '#D3DEEA', shade: '#6E84A8', sx: 3, sy: 3, blur: 1.5, w: 4.6 });
  const b = C([[-34, -140, 's'], [34, -140, 's'], [52, -246, 's'], [0, -254], [-52, -246, 's']]);
  const slot = x => tube([[x * 0.8, -164, 4], [x * 1.12, -222, 5]]).d;
  F.part(b, { fill: '#E3EBF4', shade: '#7389AE', glow: '#fff', glowOp: 0.9, sx: 10, sy: 10, blur: 6, w: 5.5, over: [-20, 0, 20].map(x => dab(slot(x), INK)).join('') });
  return F;
}
export function patty() {
  const F = new Fig({ contour: 3.8 });
  const rim = C([[-82, -12], [-58, -40], [-6, -52], [48, -46], [82, -20], [86, 14], [62, 38], [30, 50], [-8, 52], [-48, 44], [-78, 22]]);
  const top = C([[-77, -12], [-54, -36], [-4, -47], [46, -41], [77, -17], [58, 8], [18, 20], [-28, 17], [-62, 5]]);
  const id = uid('p');
  F.part(rim, { fill: '#7E3B20', shade: '#3E130E', shadeOp: 0.7, sx: 8, sy: 9, blur: 5, w: 5.5,
    detail: dab(top, '#B4643A') + `<clipPath id="${id}"><path d="${top}"/></clipPath><g clip-path="url(#${id})">` + [-58, -22, 14, 50].map(x => `<path d="M${x - 22} 24L${x + 26} -54" stroke="#5E2612" stroke-width="8"/>`).join('') + `</g>` + line([[-74, -4], [-30, 18], [20, 21], [66, 3]], 4, { color: '#D98A4C', taper: [0.1, 0.1] }),
    over: shine(-44, -25, 13, 6, -28, 0.9) + shine(-23, -34, 5, 3.4, -20, 0.85) + [[-52, 27, 5], [-12, 37, 6], [34, 35, 5]].map(([x, y, r]) => dab(ellipse(x, y, r, r * 0.7), '#4A190F')).join('') });
  return F;
}
// heel at (0,0) on the ground, toe to the right, shaft opening centred on (4,-125). Too big for him, on purpose.
export function boot({ squash = 0 } = {}) {
  const F = new Fig({ contour: 4 });
  const Y = '#FFC93C', YS = '#E08A12', YG = '#FFF0A8';
  const body = C([[-46, -116, 'c'], [48, -116, 'c'], [47, -98], [76, -84], [128, -90], [166, -62], [170, -20], [150, -6], [60, -8], [-20, -6], [-46, -12], [-52, -50], [-42, -88]]);
  F.part(body, { fill: Y, shade: YS, glow: YG, sx: 12, sy: 14, blur: 9, w: 5.5, over: shine(126, -68, 20, 9, 14) + shine(96, -74, 6, 5, 0) + line([[-28, -104], [-28, -84], [-36, -54]], 10, { color: '#FFF7CF', opacity: 0.85, taper: [0.3, 0.2] }) + line([[42, -100], [30, -84], [8, -80]], 4.5, { color: '#B4660C', taper: [0.5, 0.05] }) + line([[56, -90], [46, -72], [26, -66]], 4, { color: '#B4660C', taper: [0.5, 0.05] }) });
  F.part(C([[-54, -22, 's'], [-10, -16], [40, -20, 's'], [58, -18, 's'], [120, -14], [176, -26, 's'], [172, 0], [150, 6], [62, 5, 's'], [54, -3, 's'], [36, -3, 's'], [28, 5, 's'], [-40, 5], [-54, -4]]), { fill: '#F2A51F', shade: '#B4560C', sx: 6, sy: 7, blur: 4, w: 5 });
  F.part(tube([[-46, -126, 14], [3, -118, 14], [52, -126, 14]]).d, { fill: '#FFD85E', shade: YS, glow: YG, sx: 5, sy: 7, blur: 4, w: 5 });
  return F;
}
