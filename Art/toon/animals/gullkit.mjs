// gullkit.mjs: the parts Nabs is made of when he acts for a last laugh. Same numbers as gull/flight.mjs (that file keeps its helpers for itself), so that the
// new pictures can be swapped with the flying ones without a jump. Drawn large, facing LEFT; the sprite sheet uses scale S.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, blush, tuft, frame, skull } from '../gull/parts.mjs';
export { P, WHITE, GREY, YEL, PINK, blush, tuft, frame, skull };
export const S = .575, FLOOR = 262, W = 6.6, D = Math.PI / 180, CR = '#B8402B';
export const pol = (a, l) => [Math.cos(a * D) * l, Math.sin(a * D) * l];
export const fig = () => new Fig({ contour: 4.6, dx: 2.2, dy: 3.2 });

// arm = [[x, y, halfWidth] x 3], side = where the feathers hang (+1 right of the direction, -1 left); quills [angle, length, bend, width]; plumes [t, angle, length, bend, width]
export function wing(F, { arm, side = 1, quills = [], plumes = [], bumps = 3, amp = 12, far = false, marks = true, dot = 9 }) {
  const t = tube(arm), wr = arm[arm.length - 1], G = far ? { ...GREY, fill: '#8FA4C1', glowOp: .45 } : GREY, WH = far ? { ...WHITE, fill: '#DCE5F2', shade: '#8FA6C8' } : WHITE;
  for (const [a, l, b = 0, w = 25] of quills) quill(F, wr, a, l, b, w, { G, dot });
  for (const [u, a, l, b = 0, w = 30] of plumes) { const p = t.at(u).p, n = pol(a + 90, b), m = pol(a, l * .6), e = pol(a, l); F.part(tube([[p[0], p[1], w * .9], [p[0] + m[0] + n[0] * .4, p[1] + m[1] + n[1] * .4, w], [p[0] + e[0] + n[0], p[1] + e[1] + n[1], w * .74]]).d, { ...WH, sx: 8, sy: 11, blur: 7, w: W }); }
  const lead = [], trail = [], L = side > 0 ? 'l' : 'r', R = side > 0 ? 'r' : 'l';
  for (let i = 0; i <= 6; i++) lead.push(t.at(i / 6)[L]);
  const e = t.at(1), s0 = t.at(0), out = (c, k) => { const q = Math.hypot(c[R][0] - c.p[0], c[R][1] - c.p[1]); return [c[R][0] + (c[R][0] - c.p[0]) / q * k, c[R][1] + (c[R][1] - c.p[1]) / q * k]; };
  const w1 = wr[2], cap = [[wr[0] + e.tan[0] * w1 * .8 + (e[L][0] - wr[0]) * .55, wr[1] + e.tan[1] * w1 * .8 + (e[L][1] - wr[1]) * .55], [wr[0] + e.tan[0] * w1 * .95, wr[1] + e.tan[1] * w1 * .95], [wr[0] + e.tan[0] * w1 * .75 + (e[R][0] - wr[0]) * .7, wr[1] + e.tan[1] * w1 * .75 + (e[R][1] - wr[1]) * .7]];
  for (let i = 0; i < bumps; i++) { const u1 = 1 - i / bumps * .92, u0 = 1 - (i + 1) / bumps * .92; if (i) trail.push([...out(t.at(u1), -2), 's']); trail.push(out(t.at(u1 - (u1 - u0) * .36), amp), out(t.at(u1 - (u1 - u0) * .7), amp)); }
  const w0 = arm[0][2], d = C([...lead, ...cap, ...trail, [arm[0][0] - s0.tan[0] * w0 * .8, arm[0][1] - s0.tan[1] * w0 * .8]]);
  const mk = !marks ? '' : [[.3, .1], [.5, -.42], [.55, .42], [.78, 0]].map(([u, v]) => { const c = t.at(u), f = [c[R][0] - c.p[0], c[R][1] - c.p[1]], x = c.p[0] + f[0] * v, y = c.p[1] + f[1] * v, q = Math.hypot(...f), n = [f[0] / q, f[1] / q], g = [-n[1], n[0]]; return line([[x - g[0] * 19 - n[0] * 5, y - g[1] * 19 - n[1] * 5], [x - g[0] * 11 + n[0] * 9, y - g[1] * 11 + n[1] * 9], [x + g[0] * 5 + n[0] * 11, y + g[1] * 5 + n[1] * 11], [x + g[0] * 18 - n[0] * 5, y + g[1] * 18 - n[1] * 5]], 5.4, { color: P.GS, taper: [.15, .15] }); }).join('');
  F.part(d, { ...G, sx: 13, sy: 16, lx: 10, ly: 10, blur: 10, w: W, over: mk });
  return F;
}
// one black flight feather with a white spot, from the wrist wr outwards; used as a finger
export function quill(F, wr, a, l, b = 0, w = 25, { G = GREY, dot = 9, root = 14 } = {}) {
  const p0 = [wr[0] - pol(a, root)[0], wr[1] - pol(a, root)[1]], n = pol(a + 90, b), m = pol(a, l * .55), e = pol(a, l), sp = [[...p0, w * .82], [wr[0] + m[0] + n[0] * .35, wr[1] + m[1] + n[1] * .35, w], [wr[0] + e[0] + n[0] * 1.35, wr[1] + e[1] + n[1] * 1.35, w * .68]];
  return finger(F, sp, { G, dot });
}
// the same feather along any spine of three points
export function finger(F, sp, { G = GREY, dot = 9, from = .44 } = {}) {
  const w = sp[1][2], q = tube(sp), wide = tube(sp.map(p => [p[0], p[1], p[2] + 12])), s = q.at(.86);
  F.part(q.d, { ...G, sx: 7, sy: 8, blur: 4.5, lx: 5, ly: 5, w: W, detail: dab(wide.band(from, 1, 14), P.B) + dab(ellipse(sp[2][0], sp[2][1], sp[2][2] + 12), P.B), over: `<circle cx="${s.p[0]}" cy="${s.p[1]}" r="${dot * w / 25}" fill="#fff"/>` });
  return F;
}

// ---------- feet ----------
// hanging webbed foot: ankle 0,0, toes point down; spread 0..1
export const footSp = (F, x, y, rot, { s = 1, spread = 1, flip = 1, O = PINK, ink = CR } = {}) => { const k = .55 + spread * .45, X = a => a * k, G = new Fig({ contour: 4.4 });
  G.part(C([[-12, -12, 's'], [12, -12, 's'], [X(26), 16], [X(58), 42], [X(76), 72], [X(66), 90], [X(48), 82], [X(34), 74, 's'], [X(26), 92], [X(14), 112], [X(-6), 114], [X(-18), 94], [X(-28), 76, 's'], [X(-44), 86], [X(-64), 90], [X(-74), 72], [X(-54), 40], [X(-26), 16]]), { ...O, sx: 6, sy: 8, blur: 5, w: W / s, over: [[[6, 6], [X(30), 36], [X(56), 70]], [[0, 8], [1, 50], [X(4), 94]], [[-6, 6], [X(-28), 38], [X(-54), 72]]].map(p => line(p, 5.5, { color: ink, taper: [.1, .5] })).join('') }); F.sub(G, { x, y, rot, sx: s * flip, sy: s }); };
// toes curl over an edge: holds something
export const clutch = (F, x, y, rot, s = 1) => { const G = new Fig({ contour: 4.6 });
  G.part(C([[-15, -16, 's'], [15, -16, 's'], [26, 14], [52, 40], [70, 66], [66, 92], [48, 92], [34, 70, 's'], [28, 84], [22, 108], [2, 116], [-16, 104], [-24, 74, 's'], [-34, 88], [-54, 94], [-70, 80], [-60, 48], [-32, 18]]), { ...PINK, sx: 6, sy: 8, blur: 5, w: W / s, over: line([[8, 8], [30, 38], [54, 74]], 6, { color: CR, taper: [.1, .5] }) + line([[0, 10], [4, 50], [3, 92]], 6, { color: CR, taper: [.1, .5] }) + line([[-8, 10], [-32, 42], [-52, 74]], 6, { color: CR, taper: [.1, .5] }) + shine(-50, 58, 5, 8, 30, .75) + shine(-9, 84, 5, 9, 6, .75) }); F.sub(G, { x, y, rot, s }); };
export const leg = (F, sp, O = PINK) => F.part(tube(sp).d, { ...O, sx: 4, w: W });
// flat on the ground, ankle 0,0, sole about 40 lower; dir -1 = toes to the left. lift = how far the toes are raised
export const flat = (F, x, y, { dir = -1, s = .86, rot = 0, lift = 0, O = PINK, ink = CR } = {}) => { const G = new Fig({ contour: 4 }), u = lift;
  G.part(C([[-14, -12, 's'], [14, -12, 's'], [28, -2], [70, 2 - u * .5], [104, 10 - u], [112, 24 - u], [94, 31 - u, 's'], [86, 41 - u * .7], [56, 43 - u * .2], [20, 38], [-8, 36], [-24, 22], [-18, 0]]), { ...O, w: W, over: line([[10, 6], [50, 12 - u * .3], [92, 20 - u]], 5, { color: ink }) + line([[4, 14], [36, 26], [70, 34 - u * .5]], 5, { color: ink }) }); F.sub(G, { x, y, rot, sx: dir * s, sy: s }); };

// ---------- faces, in the head frame (facing right, the frame flips them) ----------
export const brows = (h, a, b, w = 22) => line(h(a), w, { taper: [.3, .5] }) + line(h(b), w - 1, { taper: [.5, .3] });
export const upper = (h, d = 0) => cel(C(h([[-62, 30, 's'], [-30, 18], [20, 2 - d * .3], [78, -6 - d * .7], [134, -16 - d], [172, -10 - d], [186, 16 - d, 's'], [174, 26 - d, 's'], [152, 20 - d], [78, 36 - d * .5], [0, 50]])), { ...YEL, sx: 10, sy: 12, blur: 8, w: W, over: shine(...h([[52, 12 - d * .5]])[0], 28, 8, -10, .9) });
// open beak: o = how far the lower half hangs down (0.5 .. 1.25); tongue 'in' | 'out' | 'down' | 'up' (stands stiff in a scream)
export function open(h, { o = 1, d = 0, tongue = 'in' } = {}) {
  const Y = y => 26 + (y - 26) * o; let s = '';
  s += cel(C(h([[-54, 26, 'c'], [0, 44], [70, 30 - d * .4], [160, 12 - d, 'c'], [158, Y(70)], [132, Y(144)], [62, Y(172)], [-10, Y(144)], [-46, Y(86)]])), { fill: P.RED, w: W, detail: dab(C(h([[-60, 20, 'c'], [0, 36], [70, 20 - d * .4], [170, -d, 'c'], [168, 42 - d * .9, 'c'], [76, 60 - d * .4], [2, 66], [-44, 48]])), P.W) + line(h([[-46, 49], [2, 66], [76, 60 - d * .4], [168, 42 - d * .9]]), 5, { taper: [1, 1] }) + `<path d="${C(h([[-50, Y(190)], [-34, Y(128)], [6, Y(98)], [50, Y(94)], [90, Y(104)], [120, Y(140)], [130, Y(190)]]))}" fill="${P.TON}" stroke="${INK}" stroke-width="5.4"/>` });
  s += cel(C(h([[-46, Y(62), 's'], [-26, Y(108)], [14, Y(138)], [64, Y(146)], [112, Y(130)], [157, Y(82), 's'], [152, Y(134)], [112, Y(176)], [48, Y(190)], [-14, Y(170)], [-46, Y(118)]])), { ...YEL, sx: 10, sy: 13, blur: 8, w: W, over: dab(ellipse(...h([[106, Y(162)]])[0], 18, 10), P.COR) });
  s += upper(h, d);
  const tng = { out: [[24, 130], [10, 112], [36, 92], [70, 88], [106, 98], [134, 122], [160, 156], [192, 166], [214, 156, 's'], [222, 172], [204, 200], [166, 206], [128, 182], [100, 158], [72, 144], [48, 138]],
    down: [[24, 130], [10, 112], [36, 92], [70, 90], [106, 104], [128, 134], [138, 174], [146, 206], [150, 226, 's'], [136, 238], [112, 228], [98, 196], [92, 166], [84, 152], [66, 146], [48, 138]],
    up: [[24, 130], [10, 112], [36, 92], [70, 86], [106, 94], [136, 104], [166, 98], [190, 76], [210, 66, 's'], [226, 76], [220, 106], [190, 136], [150, 148], [108, 146], [72, 144], [48, 138]] }[tongue];
  if (tng) { const T = h(tng.map(([x, y, m]) => m ? [x, Y(y), m] : [x, Y(y)])); s += cel(C(T), { fill: P.TON, shade: '#C23A58', shadeOp: .8, glow: '#FFA5A0', sx: 8, sy: 9, lx: 7, ly: 7, blur: 6, w: W - .6, ink: C(T.slice(2, -2), false) });
    s += line(h({ out: [[60, 116], [104, 128], [140, 162], [176, 184]], down: [[60, 116], [98, 136], [114, 172], [126, 206]], up: [[60, 114], [110, 120], [156, 120], [192, 98]] }[tongue].map(([x, y]) => [x, Y(y)])), 5.5, { color: '#B82F50', taper: [.1, .1] }); }
  return s + line(h([[-54, 8], [-70, 20], [-66, 42]]), 7, { taper: [.2, .2] });
}
export const eyes = (h, { look = [-.72, .7], look2 = look, pw = .52, ph = .47, sz = 1, lid = 0, lid2 = lid, lr = 0, under = 0 } = {}) => { const [e1, e2] = h([[-26, -50 - (sz - 1) * 60], [56, -56 - (sz - 1) * 60]]); return eye(e1[0], e1[1], 98 * sz, 152 * sz, { rot: -10, look, pw, ph, line: 6.2, lid, lidRot: lr, lidColor: P.LID, under }) + eye(e2[0], e2[1], 86 * sz, 140 * sz, { rot: -20, look: look2, pw: pw + .04, ph: ph + .01, line: 6.2, lid: lid2, lidRot: -lr, lidColor: P.LID, under }); };
// laughing or straining: both eyes squeezed into arches
export const shut = h => [[-26, -46, 44, 58], [58, -52, 38, 54]].map(([x, y, a, b]) => line(h([[x - a, y + b * .42], [x - a * .72, y - b * .3], [x, y - b * .62], [x + a * .72, y - b * .3], [x + a, y + b * .42]]), 13, { taper: [.35, .35] }) + line(h([[x - a * .5, y + b * .5], [x, y + b * .22], [x + a * .5, y + b * .5]]), 5, { color: '#9DB0CC', taper: [.1, .1] })).join('');
// eyes shut in bliss: the whole lid is down, the lashes hang like two smiles
export const bliss = h => [[-26, -44, 98, 140, -10], [56, -50, 86, 128, -20]].map(([x, y, w, ht, r]) => { const [e] = h([[x, y]]), a = r * D, q = (px, py) => [e[0] + px * Math.cos(a) - py * Math.sin(a), e[1] + px * Math.sin(a) + py * Math.cos(a)];
  return cel(C([[0, -ht / 2], [w * .4, -ht * .3], [w / 2, ht * .1], [w * .3, ht * .44], [0, ht / 2], [-w * .3, ht * .44], [-w / 2, ht * .1], [-w * .4, -ht * .3]].map(p => q(...p))), { fill: P.LID, shade: '#7F93B4', glow: '#EEF3F9', sx: 9, sy: 12, lx: 8, ly: 8, blur: 7, w: 6.2 }) + line([q(-w * .47, ht * .16), q(-w * .24, ht * .33), q(w * .04, ht * .36), q(w * .3, ht * .28), q(w * .47, ht * .12)], 11, { taper: [.5, .5] }); }).join('');
// closed beak with a small, very polite smile: k = how much the corner goes up
export function smirk(h, { k = 1, tip = 0 } = {}) {
  let s = cel(C(h([[-34, 56], [10, 66], [62, 60], [112, 58], [146, 66 + tip, 's'], [128, 88 + tip], [78, 100], [18, 98], [-24, 82]])), { ...YEL, sx: 8, sy: 9, blur: 7, w: W, over: dab(ellipse(...h([[92, 86]])[0], 17, 8), P.COR) });
  s += cel(C(h([[-60, 26, 's'], [-28, 16], [18, 2], [74, -6], [130, 0], [164, 22 + tip * .6], [174, 66 + tip, 's'], [158, 74 + tip, 's'], [132, 58 + tip * .5], [84, 60], [26, 70], [-26, 60], [-58, 42, 's']])), { ...YEL, sx: 9, sy: 11, blur: 8, w: W, over: shine(...h([[50, 16]])[0], 27, 8, -6, .9) });
  return s + line(h([[-46, 54], [-62, 44 - 6 * k], [-74, 24 - 12 * k]]), 7, { taper: [.6, .15], peak: .3 }) + line(h([[-84, 30 - 12 * k], [-76, 18 - 12 * k], [-62, 14 - 12 * k]]), 6.4, { taper: [.2, .2] });
}
// ---------- the bird in the air (same body as in gull/flight.mjs) ----------
export const tailAt = (F, x, y, rot, s = 1) => { const q = rot * D, T = a => a.map(([u, v, m]) => [x + (u * Math.cos(q) - v * Math.sin(q)) * s, y + (u * Math.sin(q) + v * Math.cos(q)) * s, ...(m ? [m] : [])]);
  F.part(C(T([[-16, -36, 's'], [40, -38], [96, -46], [122, -36], [114, -18, 's'], [130, -10], [136, 6], [120, 18, 's'], [116, 36], [90, 44], [44, 40], [-16, 38, 's']])), { ...WHITE, sx: 9, sy: 12, blur: 8, w: W, over: line(T([[114, -18], [82, -12], [52, -8]]), 5, { taper: [1, .1], peak: .05 }) + line(T([[120, 18], [86, 16], [54, 14]]), 5, { taper: [1, .1], peak: .05 }) }); };
export function flyer({ head = {}, tail = 0, belly = 0, near, far, legs, face, top = '' }) {
  const F = fig(), { x = -118, y = -92, rot = -8, s = 1.04, tuftRot = 60 } = head, H = frame(x, y, rot, s, -1), h = p => H.pts(p);
  far?.(F); tailAt(F, 132, -14, -14 + tail); legs?.(F);
  const body = C([...h(skull), [-196, 22], [-168, 84 + belly], [-84, 116 + belly * 1.2], [20, 112 + belly], [104, 74], [150, 14], [146, -34], [96, -74], [24, -92]]);
  const back = C([[26, -130, 'c'], [12, -62], [22, -22, 's'], [44, -10], [66, 6, 's'], [98, 8], [118, 24, 's'], [150, 22], [190, 6, 'c'], [190, -120, 'c']]);
  F.part(body, { ...WHITE, sx: 26, sy: 26, blur: 16, w: W, detail: cel(back, { ...GREY, w: W - 1 }) + (p => blush(p[0], p[1], 30, 21, .75))(h([[-58, 56]])[0]) });
  { const [t] = h([[-52, -78]]); tuft(F, t[0], t[1], tuftRot, .82); }
  near?.(F); F.raw(face(h));
  return F + top;
}
// one eye shut in a wink: n = 0 the eye at the beak, 1 the one behind it
export const wink = (h, n = 0) => { const [x, y, a, b] = n ? [58, -56, 40, 50] : [-28, -50, 46, 56]; return line(h([[x - a, y + b * .42], [x - a * .72, y - b * .3], [x, y - b * .62], [x + a * .72, y - b * .3], [x + a, y + b * .42]]), 13, { taper: [.35, .35] }); };

// ---------- heat: feet that glow, steam without blur ----------
export const HOT = { fill: '#FF4328', shade: '#B3142F', shadeOp: .7, glow: '#FFD257', glowOp: .95, sx: 4, sy: 6, lx: 6, ly: 6, blur: 4 };
const ST = { fill: '#FFFFFF', shade: '#9CC6DC', shadeOp: .8, sx: 5, sy: 7, blur: 0, line: '#6E9DBB', w: 4.6 };
// a small ball of steam, about 60 wide
export const puff = (x, y, s = 1, rot = 0) => at(x, y, rot, s, cel(C([[-28, 14, 's'], [-34, -2], [-22, -16, 's'], [-14, -30], [6, -30], [14, -18, 's'], [30, -18], [34, 0], [24, 12, 's'], [16, 24], [-4, 24], [-12, 14, 's'], [-20, 20]]), ST));
// a wisp that rises and curls: from the foot x, y upwards, h high
export const wisp = (x, y, h, { s = 1, flip = 1 } = {}) => { const t = tube([[0, 0, 3], [16, -.2 * h, 11], [-12, -.46 * h, 13], [12, -.72 * h, 10], [-4, -.9 * h, 6], [-20, -.86 * h, 3]].map(([a, b, w]) => [x + a * s * flip, y + b, w * s])); return cel(t.d, { ...ST, sx: 4, sy: 4 }); };
// closed beak with a line that trembles: he keeps the scream in
export function clench(h) {
  const z = [[158, 64, 's'], [140, 52], [118, 66], [94, 52], [68, 68], [42, 54], [14, 70], [-12, 56], [-40, 62, 's']];
  let s = cel(C(h([...z.slice().reverse(), [150, 88], [110, 102], [40, 106], [-20, 92]])), { ...YEL, sx: 8, sy: 9, blur: 7, w: W, over: dab(ellipse(...h([[92, 90]])[0], 17, 8), P.COR) });
  s += cel(C(h([[-60, 28, 's'], [-28, 14], [18, 0], [76, -8], [132, -2], [168, 20], [174, 54, 's'], ...z])), { ...YEL, sx: 9, sy: 11, blur: 8, w: W, over: shine(...h([[52, 14]])[0], 27, 8, -6, .9) });
  return s + line(h([[-40, 62], [-60, 66], [-72, 80]]), 7, { taper: [.5, .2] });
}
// ---------- water round somebody who sits in it: back lies behind him, front in front; r = half width ----------
const zig = (r, n, a, y) => Array.from({ length: n + 1 }, (_, i) => { const u = i / n * 2 - 1; return i % 2 ? [u * r, y - a - 5 * (1 - u * u)] : [u * r, y + 12 * Math.sqrt(1 - Math.min(1, u * u)) + 4, 's']; });
export const pondBack = (r = 262) => String(new Fig({ contour: 3.8, dx: 1.6, dy: 2.6 }).part(C([[-r, 14, 's'], [-r * .9, -20], [-r * .78, -14, 's'], [-r * .66, -38], [-r * .5, -30, 's'], [-r * .34, -50], [r * .34, -50], [r * .5, -30, 's'], [r * .66, -40], [r * .79, -14, 's'], [r * .9, -22], [r, 12, 's'], [r * .46, 38], [-r * .46, 38]]), { fill: '#FFFDF6', shade: '#7FC8DC', sx: 6, sy: 10, blur: 7, w: 6 }));
export const pondFront = (r = 262) => { const top = zig(r, 12, 12, 0);
  return String(new Fig({ contour: 3.8, dx: 1.6, dy: 2.6 }).part(C([...top, [r * .93, 32], [r * .77, 38, 's'], [r * .57, 52], [r * .32, 44, 's'], [r * .07, 58], [-r * .23, 47, 's'], [-r * .52, 54], [-r * .75, 38, 's'], [-r * .94, 32]]), { fill: '#35C0CE', shade: '#1B6FA0', shadeOp: .8, glow: '#A6F0EE', sx: 8, sy: 16, blur: 9, w: 6,
    detail: `<path d="${C(top, false)}" fill="none" stroke="#FFFDF6" stroke-width="30" stroke-linejoin="round"/>`, over: line([[-r * .57, 37], [-r * .38, 33], [-r * .15, 37]], 5, { color: '#B9F6F0' }) + line([[r * .23, 34], [r * .42, 36], [r * .61, 31]], 5, { color: '#B9F6F0' }) })); };
