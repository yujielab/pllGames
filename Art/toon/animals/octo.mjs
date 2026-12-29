// octo.mjs: the octopus after his prank. Same body as pranks/inky.mjs squid(): origin = middle of the ripple, the water cuts him off at y 14. Drawn large (scale OS_).
// dot(i): he paints two white eyes on the biggest blot, 0 takes aim, 1 dabs. BRUSH[i] = tip of the brush.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at, svg } from '../../lib/toon.mjs';
import { blush } from '../pranks/gull_parts.mjs';
export const SCALE = .52; const W = 6.5, D = Math.PI / 180;
export const O = { fill: '#FF6F5E', shade: '#A82455', shadeOp: .7, glow: '#FFC2A2', glowOp: .85, sx: 20, sy: 20, lx: 14, ly: 14, blur: 14, w: W }, OS = { ...O, sx: 9, sy: 10, lx: 7, ly: 7, blur: 7 }, LC = '#FFA58A';
const suckers = (t, side, a = .3, b = .92, n = 5) => Array.from({ length: n }, (_, i) => { const u = a + (b - a) * i / (n - 1), c = t.at(u), q = c[side], r = 9 - 4.5 * i / (n - 1); return `<ellipse cx="${c.p[0] + (q[0] - c.p[0]) * .5}" cy="${c.p[1] + (q[1] - c.p[1]) * .5}" rx="${r}" ry="${r * .82}" fill="#FFD9C2" stroke="#C23A56" stroke-width="3"/>`; }).join('');
export const arm = (F, sp, side, s = [.3, .92, 5]) => { const t = tube(sp); F.part(t.d, { ...OS, over: suckers(t, side, ...s) }); };
// the head, bent sideways by lean at its top; returns the place of the face: { x, y, rot }
export function head(F, { lean = 0, fat = 0 } = {}) {
  const B = ([x, y, m]) => { const v = Math.max(0, -y / 360); return [x + lean * Math.pow(v, 1.5), y, ...(m ? [m] : [])]; };
  const M = [[152, -236], [140 + fat * .5, -168], [112 + fat, -112], [102 + fat, -62], [116 + fat * .5, -16], [128, 14, 'c']], m2 = M.map(([x, y, m]) => [-x * 1.01, y, ...(m ? [m] : [])]).reverse();
  F.part(C([...[[-146, -296], [-96, -350], [-14, -368], [70, -358], [130, -310], [152, -266]], ...M, ...m2].map(B)), { ...O, sx: 22, sy: 24,
    detail: [[-74, -92], [74, -94]].map(p => { const [x, y] = B(p); return blush(x, y, 32, 25, .95); }).join('') + [[62, -288, 11], [80, -258, 7], [40, -306, 6]].map(([x, y, r]) => { const p = B([x, y]); return `<circle cx="${p[0]}" cy="${p[1]}" r="${r}" fill="#E24A57"/>`; }).join(''),
    over: line([[-126, -262], [-112, -308], [-76, -338]].map(B), 17, { color: '#fff', taper: [.5, .4], opacity: .92 }) + shine(...B([-44, -352]), 11, 6, 0, .92) });
  const [x, y] = B([6, -190]); return { x, y, rot: Math.atan(lean / 360 * 1.5 * Math.sqrt(190 / 360)) / D };
}
export const crease = '#B32C52';
// a fine brush: tip 0,0, the handle runs to the right; loaded with white
export const brush = (x, y, rot, s = 1) => at(x, y, rot, s, String(new Fig({ contour: 3, dx: 1.4, dy: 2 })
  .part(tube([[62, 0, 6], [120, 0, 8.5], [214, 0, 3.5]]).d, { fill: '#2FA9B8', shade: '#155E80', glow: '#B5F2EC', sx: 2, sy: 5, lx: 2, ly: 3, blur: 2, w: 4.4 })
  .part(C([[36, -10, 's'], [66, -8, 's'], [66, 8, 's'], [36, 10, 's']]), { fill: '#F2C14B', shade: '#B0692A', glow: '#FFF0B0', sx: 2, sy: 5, lx: 2, ly: 3, blur: 1, w: 4.4 })
  .part(C([[40, -11, 's'], [20, -14], [4, -6], [-10, 3, 's'], [4, 9], [22, 13], [40, 11, 's']]), { fill: '#FFFDF6', shade: '#9FB7D6', sx: 3, sy: 5, blur: 2, w: 4.4 })));
// a shell for a palette, white and black paint on it
const shell = (x, y, rot, s = 1) => at(x, y, rot, s, String(new Fig({ contour: 3.4, dx: 1.6, dy: 2.4 })
  .part(C([[-14, 34, 's'], [-46, 18], [-68, -14], [-62, -40], [-48, -46, 's'], [-34, -62], [-20, -58, 's'], [-2, -70], [14, -60, 's'], [32, -62], [44, -46, 's'], [62, -40], [66, -14], [46, 18], [14, 34, 's'], [20, 46, 's'], [-20, 46, 's']]), { fill: '#FFE9CF', shade: '#D98F7A', glow: '#FFFFFF', sx: 7, sy: 9, lx: 5, ly: 5, blur: 5, w: 5.4,
    over: [[-10, 30, -46, -38], [-5, 30, -18, -56], [2, 30, 14, -56], [8, 30, 46, -38]].map(([a, b, c, d]) => line([[a, b], [c, d]], 4, { color: '#D98F7A', taper: [.5, .2] })).join('') + dab(C([[-44, -14], [-30, -34], [-8, -30], [-2, -14], [-14, 0], [-34, 0]]), '#FFFFFF') + line([[-42, -8], [-26, 4], [-6, -6]], 4, { color: '#A9BFDD', taper: [.2, .2] }) + dab(ellipse(22, -18, 13, 10), INK) + shine(18, -22, 4, 2.6) })));
export const BRUSH = [[-296, -334], [-364, -262]];
export function dot(i = 0) {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 }), [tx, ty] = BRUSH[i], a = i ? 34 : 66, gx = tx + Math.cos(a * D) * 118, gy = ty + Math.sin(a * D) * 118;
  // the arm that paints lies behind the brush, its tip winds round the handle
  arm(F, i ? [[-104, 16, 27], [-190, 0, 25], [-236, -64, 22], [-232, -132, 18], [gx + 14, gy + 14, 13]] : [[-104, 16, 27], [-200, -6, 25], [-262, -80, 22], [-262, -158, 18], [gx + 12, gy + 14, 13]], 'l', [.24, .78, 5]);
  F.raw(brush(tx, ty, a));
  F.part(tube([[gx + 20, gy + 18, 12], [gx - 8, gy + 14, 12], [gx - 16, gy - 8, 11], [gx + 6, gy - 20, 10], [gx + 22, gy - 10, 7]]).d, { ...OS, sx: 4, sy: 5, lx: 4, ly: 4, blur: 3 });
  // the other one holds the shell
  arm(F, i ? [[104, 16, 28], [214, 0, 26], [262, -66, 22], [250, -118, 17], [214, -132, 11]] : [[104, 16, 28], [216, -4, 26], [276, -76, 22], [264, -136, 17], [230, -150, 11]], 'r', [.2, .66, 4]);
  F.raw(shell(i ? 206 : 226, i ? -162 : -182, i ? 14 : 12, .96));
  F.part(tube(i ? [[232, -122, 11], [208, -114, 12], [192, -128, 9]] : [[250, -140, 11], [226, -132, 12], [210, -146, 9]]).d, { ...OS, sx: 4, sy: 5, lx: 4, ly: 4, blur: 3 });
  const f = head(F, { lean: i ? -64 : 34 }), T = new Fig({ contour: 3, dx: 1.4, dy: 2 });
  // face round 0,0 = between the eyes. Everything looks at the tip of the brush
  let s = i ? eye(-46, -14, 96, 128, { rot: -4, look: [-1, -.55], lid: .34, lidRot: 9, under: .12, lidColor: LC, line: 5.6, pw: .36, ph: .36 }) + eye(48, -16, 92, 124, { rot: 5, look: [-1, -.5], lid: .4, lidRot: -9, under: .12, lidColor: LC, line: 5.6, pw: .38, ph: .38 })
    : eye(-46, -16, 98, 134, { rot: -4, look: [-.8, -.9], lidColor: LC, line: 5.6, pw: .38, ph: .38 }) + cel(C([[4, -34], [20, -66], [50, -72], [80, -58], [90, -18], [80, 24], [48, 36], [16, 24]]), { fill: LC, shade: '#C23A56', glow: '#FFD9C2', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }) + line([[8, -14], [28, 4], [52, 8], [74, 0], [88, -18]], 11, { taper: [.6, .6] });
  s += i ? line([[-108, -86], [-62, -96], [-14, -74]], 20, { taper: [.3, .7], peak: .7 }) + line([[16, -76], [62, -100], [108, -92]], 20, { taper: [.7, .3], peak: .3 }) : line([[-110, -106], [-66, -146], [-16, -124]], 20, { taper: [.3, .6] }) + line([[14, -84], [58, -92], [104, -72]], 20, { taper: [.7, .3], peak: .3 });
  // small tight mouth, the tongue in its corner works along
  T.part(C(i ? [[-22, 98, 's'], [-46, 104], [-74, 94], [-88, 70], [-84, 50], [-68, 50], [-58, 68], [-44, 80], [-24, 82, 's']] : [[-22, 98, 's'], [-44, 108], [-72, 112], [-94, 98], [-98, 80], [-84, 74], [-68, 84], [-46, 88], [-24, 82, 's']]), { fill: '#F0405A', shade: '#9C1C40', glow: '#FFA5A0', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 5, over: line(i ? [[-34, 92], [-58, 88], [-74, 66]] : [[-34, 94], [-62, 98], [-84, 88]], 4, { color: '#A3203F', taper: [.1, .1] }) });
  s += String(T) + line([[-34, 86], [-6, 96], [28, 88], [52, 70]], 10, { taper: [.7, .4], peak: .4 }) + line([[44, 60], [60, 66], [64, 82]], 6.4, { taper: [.2, .2] });
  F.raw(at(f.x, f.y, f.rot, 1, s));
  return String(F) + (i ? [[[-394, -300], [-412, -318]], [[-404, -258], [-430, -256]], [[-386, -222], [-404, -204]]].map(p => line(p, 8, { taper: [.1, .1] })).join('') : '');
}
// ---------- the eyes on the blot: units of the sheet, origin = middle of the blot (as ink_a_0, ink_b_0, ink_c_0) ----------
// 0 open, 1 half shut, 2 shut, 3 frightened. The pupils of 0 and 3 are a picture of their own (pupil), LOOK = their places: they may wander 11 to the sides and 15 up and down.
export const LOOK = { left: [-33, -13], right: [35, -17] };
const INKLID = { lidColor: '#6A58C4', line: 4 };
const white = (x, y, w, h, rot) => { const c = Math.cos(rot * D), n = Math.sin(rot * D), q = (u, v) => [x + u * c - v * n, y + u * n + v * c]; return C([q(0, -h / 2), q(w * .4, -h * .3), q(w / 2, h * .1), q(w * .3, h * .44), q(0, h / 2), q(-w * .3, h * .44), q(-w / 2, h * .1), q(-w * .4, -h * .3)]); };
export function blotEyes(i = 0) {
  const [lx, ly] = LOOK.left, [rx, ry] = LOOK.right, big = i === 3 ? 1.14 : 1, L = [lx - (i === 3 ? 4 : 0), ly - 6, 62 * big, 90 * big, -4], R = [rx + (i === 3 ? 4 : 0), ry - 5, 57 * big, 84 * big, 6];
  const ball = e => cel(white(...e), { fill: '#FFFDF6', shade: '#B9AFE8', shadeOp: .8, sx: 5, sy: 6, blur: 0, w: 4.4 });
  let s = '';
  if (i === 0) s = ball(L) + ball(R);
  if (i === 1) s = eye(L[0], L[1], L[2], L[3], { rot: L[4], look: [0, .2], lid: .5, lidRot: 5, pw: .44, ph: .42, ...INKLID }) + eye(R[0], R[1], R[2], R[3], { rot: R[4], look: [0, .2], lid: .5, lidRot: -5, pw: .46, ph: .43, ...INKLID });
  if (i === 2) s = [L, R].map(e => cel(white(...e), { fill: '#5A49B4', shade: '#1E1348', glow: '#8F7FE0', sx: 5, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.4 }) + line([[e[0] - e[2] * .47, e[1] + e[3] * .12], [e[0] - e[2] * .2, e[1] + e[3] * .3], [e[0] + e[2] * .2, e[1] + e[3] * .3], [e[0] + e[2] * .47, e[1] + e[3] * .1]], 7.5, { taper: [.6, .6] })).join('');
  if (i === 3) s = ball(L) + ball(R) + [[[-72, -70], [-50, -86], [-24, -92]], [[26, -94], [54, -90], [76, -74]]].map((q, k) => line(q, 15, { taper: k ? [.7, .35] : [.35, .7], peak: k ? .3 : .7 }) + line(q, 9, { color: '#A796F5', taper: k ? [.7, .35] : [.35, .7], peak: k ? .3 : .7 })).join('');
  return s;
}
export const blotPupil = () => `<ellipse rx="13.5" ry="19" fill="${INK}"/><ellipse cx="-4" cy="-8" rx="4.8" ry="6" fill="#fff"/><circle cx="4.8" cy="8" r="2.3" fill="#fff" opacity=".9"/>`;
export default () => svg(1500, 560, '<rect width="1500" height="560" fill="#8FC9D2"/>', at(430, 460, 0, 1, dot(0)), at(1130, 460, 0, 1, dot(1)));
