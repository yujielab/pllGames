// Pieces of the full figure: pear body, legs with bare feet, apron skirt, poncho hung on a neck point.
import { INK, C, cel, Fig, line, dab, tube, bold } from './ink.mjs';
import { FOAM, YEL, CORAL } from './head.mjs';
import { wet, APR, FOLD, hibiscus, poncho, pocket, foot } from './body.mjs';
import { fused } from './hands.mjs';
export const rot2 = (p, a) => { const r = a * Math.PI / 180; return [p[0] * Math.cos(r) - p[1] * Math.sin(r), p[0] * Math.sin(r) + p[1] * Math.cos(r)]; };
const PN = [[-57, 8], [-25, 10], [9, 10], [41, -2], [59, -16]], PH = [[-141, 38], [-95, 130], [-1, 162], [125, 138], [223, 68]];
// shoulder cape: neck point, rotation, and how far the hem corners fly: fl, fr = [dx, dy]
export function cape(F, x, y, rot, { fl = [0, 0], fr = [0, 0], mid = 0, sway = 0, w = 1, hs = 1, h = 30, n = 23 } = {}) {
  const m = (p, dx = 0, dy = 0) => { const q = rot2([p[0] * w, p[1] > 30 ? p[1] * hs : p[1]], rot); return [q[0] + x + dx, q[1] + y + dy]; };
  poncho(F, { N: PN.map(p => m(p)), H: PH.map((p, i) => m(p, i === 0 ? fl[0] : i === 1 ? fl[0] * .5 : i === 3 ? fr[0] * .5 + mid : i === 4 ? fr[0] : mid, i === 0 ? fl[1] : i === 1 ? fl[1] * .4 : i === 3 ? fr[1] * .4 : i === 4 ? fr[1] : 0)), sway, h, n });
}
export const trunk = (F, neck, hip) => { const [nx, ny] = neck, [hx, hy] = hip; F.part(tube([[nx, ny, 58], [nx * .55 + hx * .45 - (hx - nx) * .1, ny * .5 + hy * .5, 104], [hx, hy, 114]], { cap0: .6, cap1: .62 }).d, { ...wet, sx: 22, sy: 20, blur: 14 }); };
export function leg(F, hip, knee, ftx, fty, { up = 1, rot = 0, s = 1.02, flower, w = 48, fold } = {}) {
  const a = rot2([(32 + (1 - up) * 18) * s, (-116 + (1 - up) * 14) * s], rot), an = [ftx + a[0], fty + a[1]]; foot(F, ftx, fty, s, up, rot);
  const l = tube([[...hip, w], ...(Array.isArray(knee[0]) ? knee : [knee]).map(k => [...k, w * .92]), [an[0] + rot2([2, -8], rot)[0], an[1] + rot2([2, -8], rot)[1], w * .62]], { cap1: .25 });
  const over = (flower ? hibiscus(...l.at(.42).p, w * .75, ...flower) : '') + dab(l.band(.86, 1.2, 7), YEL) + `<path d="${l.band(.86, .864, 7)}" fill="none" stroke="${INK}" stroke-width="3.6"/>`;
  if (fold) fused(F, [l.d], { ...wet, over: over + line(fold, 13, { taper: [1, .04], peak: .04 }) }, 5.2);                    // knee bent so far that the hose touches itself: one clean outline and a crease
  else F.part(l.d, { ...wet, over });
}
// apron below the poncho, swinging: hip point, sw = sideways swing of the hem, len
export function skirt(F, x, y, { rot = 0, sw = 0, len = 78, w = 1, lift = 0, pk = 0 } = {}) {
  const m = ([a, b, c]) => { const q = rot2([a * w, b], rot); return [q[0] + x, q[1] + y, c]; };
  F.part(C([[-84, -96, 'c'], [0, -80], [88, -98, 'c'], [104, -40], [118 + sw, len - 26 - lift, 'c'], [70 + sw, len - 6 - lift * .4], [10 + sw, len], [-60 + sw, len + 2], [-120 + sw * .8, len - 14, 'c'], [-104, -30]].map(m)), { ...APR, sx: 16, sy: 18, blur: 11, w: 5.5, over: line([[-112 + sw * .8, len - 28], [-58 + sw, len - 13], [10 + sw, len - 15], [68 + sw, len - 21 - lift * .4], [112 + sw, len - 40 - lift]].map(m), 3, { color: FOLD, taper: [1, 1] }) + line([[-76, -30], [-90, 6], [-98 + sw * .6, 32]].map(m), 6, { color: FOLD }) + line([[82, -34], [92, 0], [90 + sw * .6, 28]].map(m), 6, { color: FOLD }) });
  const p = m([4 + sw * .35 + pk, 8]); F.raw(bold(.76, () => pocket(p[0], p[1], rot - sw * .12, 1.42)));
}
