// flight.mjs: Nabs in the air, facing LEFT. Origin = middle of the body. Drawn large (about 580 wide); the sprite sheet uses scale S.
// flying(i) 4 wing beats, hovering(i), teasing(i) after a miss, grabbing(i) with the patty, booted(i) with an old boot, dizzy(i) on his feet (origin = middle, feet at y FLOOR).
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K, svg } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, blush, tuft, frame, skull } from './parts.mjs';
import { patty } from '../pranks/food_patty.mjs';
const W = 6.6, D = Math.PI / 180, CR = '#B8402B';
const O = (o, k = 1) => ({ ...o, w: W, sx: o.sx * k, sy: o.sy * k });
const pol = (a, l) => [Math.cos(a * D) * l, Math.sin(a * D) * l];

// ---------- wing: arm spine [[x, y, halfWidth] x 3], side = which side the feathers hang (+1 right of the travel direction, -1 left) ----------
// quills: [angle, length, bend, width]; plumes: [t on the arm, angle, length, bend, width]
function wing(F, { arm, side = 1, quills = [], plumes = [], bumps = 3, amp = 12, far = false, marks = true, dot = 9 }) {
  const t = tube(arm), wr = arm[arm.length - 1], G = far ? { ...GREY, fill: '#8FA4C1', glowOp: .45 } : GREY, WH = far ? { ...WHITE, fill: '#DCE5F2', shade: '#8FA6C8' } : WHITE;
  for (const [a, l, b = 0, w = 25] of quills) { const p0 = [wr[0] - pol(a, 14)[0], wr[1] - pol(a, 14)[1]], n = pol(a + 90, b), m = pol(a, l * .55), e = pol(a, l), sp = [[...p0, w * .82], [wr[0] + m[0] + n[0] * .35, wr[1] + m[1] + n[1] * .35, w], [wr[0] + e[0] + n[0] * 1.35, wr[1] + e[1] + n[1] * 1.35, w * .68]];
    const q = tube(sp), wide = tube(sp.map(p => [p[0], p[1], p[2] + 12])), s = q.at(.86);
    F.part(q.d, { ...G, sx: 7, sy: 8, blur: 4.5, lx: 5, ly: 5, w: W, detail: dab(wide.band(.44, 1, 14), P.B) + dab(ellipse(sp[2][0], sp[2][1], w * .68 + 12), P.B), over: `<circle cx="${s.p[0]}" cy="${s.p[1]}" r="${dot * w / 25}" fill="#fff"/>` }); }
  for (const [u, a, l, b = 0, w = 30] of plumes) { const c = t.at(u), p = c.p, n = pol(a + 90, b), m = pol(a, l * .6), e = pol(a, l); F.part(tube([[p[0], p[1], w * .9], [p[0] + m[0] + n[0] * .4, p[1] + m[1] + n[1] * .4, w], [p[0] + e[0] + n[0], p[1] + e[1] + n[1], w * .74]]).d, { ...WH, sx: 8, sy: 11, blur: 7, w: W }); }
  // coverts: smooth leading edge, scalloped trailing edge
  const lead = [], trail = [], L = side > 0 ? 'l' : 'r', Rr = side > 0 ? 'r' : 'l', sg = side;
  for (let i = 0; i <= 6; i++) lead.push(t.at(i / 6)[L]);
  const e = t.at(1), s0 = t.at(0), out = (c, q, k) => [c[Rr][0] + (c[Rr][0] - c.p[0]) / Math.hypot(c[Rr][0] - c.p[0], c[Rr][1] - c.p[1]) * k + c.tan[0] * q, c[Rr][1] + (c[Rr][1] - c.p[1]) / Math.hypot(c[Rr][0] - c.p[0], c[Rr][1] - c.p[1]) * k + c.tan[1] * q];
  const w1 = wr[2], cap = [[wr[0] + e.tan[0] * w1 * .8 + (e[L][0] - wr[0]) * .55, wr[1] + e.tan[1] * w1 * .8 + (e[L][1] - wr[1]) * .55], [wr[0] + e.tan[0] * w1 * .95, wr[1] + e.tan[1] * w1 * .95], [wr[0] + e.tan[0] * w1 * .75 + (e[Rr][0] - wr[0]) * .7, wr[1] + e.tan[1] * w1 * .75 + (e[Rr][1] - wr[1]) * .7]];
  for (let i = 0; i < bumps; i++) { const u1 = 1 - i / bumps * .92, u0 = 1 - (i + 1) / bumps * .92, k = t.at(u1), a = t.at(u1 - (u1 - u0) * .36), b = t.at(u1 - (u1 - u0) * .7); if (i) trail.push([...out(k, 0, -2), 's']); trail.push(out(a, 0, amp), out(b, 0, amp)); }
  const w0 = arm[0][2], back = [[arm[0][0] - s0.tan[0] * w0 * .8, arm[0][1] - s0.tan[1] * w0 * .8]];
  const d = C([...lead, ...cap, ...trail, ...back]);
  const mk = !marks ? '' : [[.3, .1], [.5, -.42], [.55, .42], [.78, 0]].map(([u, v]) => { const c = t.at(u), x = c.p[0] + (c[Rr][0] - c.p[0]) * v, y = c.p[1] + (c[Rr][1] - c.p[1]) * v, f = [(c[Rr][0] - c.p[0]), (c[Rr][1] - c.p[1])], q = Math.hypot(...f), n = [f[0] / q, f[1] / q], g = [-n[1], n[0]]; return line([[x - g[0] * 19 - n[0] * 5, y - g[1] * 19 - n[1] * 5], [x - g[0] * 11 + n[0] * 9, y - g[1] * 11 + n[1] * 9], [x + g[0] * 5 + n[0] * 11, y + g[1] * 5 + n[1] * 11], [x + g[0] * 18 - n[0] * 5, y + g[1] * 18 - n[1] * 5]], 5.4, { color: P.GS, taper: [.15, .15] }); }).join('');
  F.part(d, { ...G, sx: 13, sy: 16, lx: 10, ly: 10, blur: 10, w: W, over: mk });
  return F;
}

// ---------- feet ----------
// relaxed or reaching webbed foot: ankle 0,0, toes point down; spread 0..1
const footSp = (F, x, y, rot, { s = 1, spread = 1, flip = 1 } = {}) => { const k = .55 + spread * .45, X = a => a * k, G = new Fig({ contour: 4.4 }), c = CR;
  G.part(C([[-12, -12, 's'], [12, -12, 's'], [X(26), 16], [X(58), 42], [X(76), 72], [X(66), 90], [X(48), 82], [X(34), 74, 's'], [X(26), 92], [X(14), 112], [X(-6), 114], [X(-18), 94], [X(-28), 76, 's'], [X(-44), 86], [X(-64), 90], [X(-74), 72], [X(-54), 40], [X(-26), 16]]), { ...PINK, sx: 6, sy: 8, blur: 5, w: W / s, over: line([[6, 6], [X(30), 36], [X(56), 70]], 5.5, { color: c, taper: [.1, .5] }) + line([[0, 8], [1, 50], [X(4), 94]], 5.5, { color: c, taper: [.1, .5] }) + line([[-6, 6], [X(-28), 38], [X(-54), 72]], 5.5, { color: c, taper: [.1, .5] }) }); F.sub(G, { x, y, rot, sx: s * flip, sy: s }); };
// foot that holds something: toes curl down over an edge
const clutch = (F, x, y, rot, s = 1) => { const G = new Fig({ contour: 4.6 });
  G.part(C([[-15, -16, 's'], [15, -16, 's'], [26, 14], [52, 40], [70, 66], [66, 92], [48, 92], [34, 70, 's'], [28, 84], [22, 108], [2, 116], [-16, 104], [-24, 74, 's'], [-34, 88], [-54, 94], [-70, 80], [-60, 48], [-32, 18]]), { ...PINK, sx: 6, sy: 8, blur: 5, w: W / s, over: line([[8, 8], [30, 38], [54, 74]], 6, { color: CR, taper: [.1, .5] }) + line([[0, 10], [4, 50], [3, 92]], 6, { color: CR, taper: [.1, .5] }) + line([[-8, 10], [-32, 42], [-52, 74]], 6, { color: CR, taper: [.1, .5] }) + shine(-50, 58, 5, 8, 30, .75) + shine(-9, 84, 5, 9, 6, .75) }); F.sub(G, { x, y, rot, s }); };
const leg = (F, sp) => F.part(tube(sp).d, { ...PINK, sx: 4, w: W });

// ---------- faces, in the head frame (facing right, the frame flips them) ----------
const TONGUE = { fill: P.TON };
const brows = (h, a, b, w = 22) => line(h(a), w, { taper: [.3, .5] }) + line(h(b), w - 1, { taper: [.5, .3] });
const upper = (h, d = 0) => cel(C(h([[-62, 30, 's'], [-30, 18], [20, 2 - d * .3], [78, -6 - d * .7], [134, -16 - d], [172, -10 - d], [186, 16 - d, 's'], [174, 26 - d, 's'], [152, 20 - d], [78, 36 - d * .5], [0, 50]])), { ...YEL, sx: 10, sy: 12, blur: 8, w: W, over: shine(...h([[52, 12 - d * .5]])[0], 28, 8, -10, .9) });
// open beak: o = how far the lower half hangs down (0.5 .. 1.25)
function open(h, { o = 1, d = 0, tongue = 'in', drool = 0 } = {}) {
  const Y = y => 26 + (y - 26) * o; let s = '';
  s += cel(C(h([[-54, 26, 'c'], [0, 44], [70, 30 - d * .4], [160, 12 - d, 'c'], [158, Y(70)], [132, Y(144)], [62, Y(172)], [-10, Y(144)], [-46, Y(86)]])), { fill: P.RED, w: W, detail: dab(C(h([[-60, 20, 'c'], [0, 36], [70, 20 - d * .4], [170, -d, 'c'], [168, 42 - d * .9, 'c'], [76, 60 - d * .4], [2, 66], [-44, 48]])), P.W) + line(h([[-46, 49], [2, 66], [76, 60 - d * .4], [168, 42 - d * .9]]), 5, { taper: [1, 1] }) + `<path d="${C(h([[-50, Y(190)], [-34, Y(128)], [6, Y(98)], [50, Y(94)], [90, Y(104)], [120, Y(140)], [130, Y(190)]]))}" fill="${P.TON}" stroke="${INK}" stroke-width="5.4"/>` });
  s += cel(C(h([[-46, Y(62), 's'], [-26, Y(108)], [14, Y(138)], [64, Y(146)], [112, Y(130)], [157, Y(82), 's'], [152, Y(134)], [112, Y(176)], [48, Y(190)], [-14, Y(170)], [-46, Y(118)]])), { ...YEL, sx: 10, sy: 13, blur: 8, w: W, over: dab(ellipse(...h([[106, Y(162)]])[0], 18, 10), P.COR) });
  s += upper(h, d);
  const tng = { // tongue shapes, root melts into the floor of the mouth
    out: [[24, 130], [10, 112], [36, 92], [70, 88], [106, 98], [134, 122], [160, 156], [192, 166], [214, 156, 's'], [222, 172], [204, 200], [166, 206], [128, 182], [100, 158], [72, 144], [48, 138]],
    up: [[24, 130], [10, 112], [36, 92], [70, 86], [106, 94], [136, 104], [166, 98], [190, 76], [210, 66, 's'], [226, 76], [220, 106], [190, 136], [150, 148], [108, 146], [72, 144], [48, 138]],
    down: [[24, 130], [10, 112], [36, 92], [70, 90], [106, 104], [128, 134], [138, 174], [146, 206], [150, 226, 's'], [136, 238], [112, 228], [98, 196], [92, 166], [84, 152], [66, 146], [48, 138]],
    lick: [[24, 130], [10, 112], [36, 92], [72, 90], [112, 96], [146, 82], [160, 48], [158, 10], [152, -18, 's'], [166, -38], [190, -22], [196, 24], [186, 76], [156, 120], [112, 142], [60, 142]] }[tongue];
  if (tng) { const T = h(tng.map(([x, y, m]) => m ? [x, tongue === 'lick' ? y : Y(y), m] : [x, tongue === 'lick' ? y : Y(y)])); s += cel(C(T), { ...TONGUE, shade: '#C23A58', shadeOp: .8, glow: '#FFA5A0', sx: 8, sy: 9, lx: 7, ly: 7, blur: 6, w: W - .6, ink: C(T.slice(2, -2), false) });
    const mid = { out: [[60, 116], [104, 128], [140, 162], [176, 184]], up: [[60, 114], [110, 120], [156, 120], [192, 98]], down: [[60, 116], [98, 136], [114, 172], [126, 206]], lick: [[64, 116], [116, 118], [158, 88], [172, 40]] }[tongue].map(([x, y]) => [x, tongue === 'lick' ? y : Y(y)]); s += line(h(mid), 5.5, { color: '#B82F50', taper: [.1, .1] }); }
  if (drool) s += h(tongue === 'out' ? [[198, Y(214)], [200, Y(262)]] : [[146, Y(158)], [150, Y(200 + drool * 30)]]).map(([x, y], i) => cel(C([[x, y - (i ? 20 : 12) * (1 + drool * .3), 's'], [x + 9, y + 2], [x + 6, y + 12], [x, y + 15], [x - 6, y + 12], [x - 9, y + 2]]), { fill: '#CFF3FA', shade: '#5FB4DD', glow: '#fff', sx: 3, sy: 3, lx: 2, ly: 2, blur: 2, w: 4.4 })).join('');
  return s + line(h([[-54, 8], [-70, 20], [-66, 42]]), 7, { taper: [.2, .2] });
}
const eyes = (h, { look = [-.72, .7], pw = .52, ph = .47, sz = 1, lid = 0, lr = 0 } = {}) => { const [e1, e2] = h([[-26, -50 - (sz - 1) * 60], [56, -56 - (sz - 1) * 60]]); return eye(e1[0], e1[1], 98 * sz, 152 * sz, { rot: -10, look, pw, ph, line: 6.2, lid, lidRot: lr, lidColor: P.LID }) + eye(e2[0], e2[1], 86 * sz, 140 * sz, { rot: -20, look, pw: pw + .04, ph: ph + .01, line: 6.2, lid, lidRot: -lr, lidColor: P.LID }); };
// laughing eyes: squeezed shut into two arches, with a crease
const shut = h => [[-26, -46, 44, 58], [58, -52, 38, 54]].map(([x, y, a, b]) => line(h([[x - a, y + b * .42], [x - a * .72, y - b * .3], [x, y - b * .62], [x + a * .72, y - b * .3], [x + a, y + b * .42]]), 13, { taper: [.35, .35] }) + line(h([[x - a * .5, y + b * .5], [x, y + b * .22], [x + a * .5, y + b * .5]]), 5, { color: '#9DB0CC', taper: [.1, .1] })).join('');

// ---------- the bird ----------
function bird({ head = {}, tail = 0, belly = 0, near, far, legs, face, top = '', load = '' }) {
  const F = new Fig({ contour: 4.6, dx: 2.2, dy: 3.2 }), { x = -118, y = -92, rot = -8, s = 1.04, tuftRot = 60 } = head, H = frame(x, y, rot, s, -1), h = p => H.pts(p);
  if (far) wing(F, { far: true, marks: false, ...far });
  const T = a => a.map(([px, py, m]) => { const q = tail * D, dx = px - 120, dy = py + 10; return [120 + dx * Math.cos(q) - dy * Math.sin(q), -10 + dx * Math.sin(q) + dy * Math.cos(q), ...(m ? [m] : [])]; });
  F.part(C(T([[108, -52, 's'], [170, -72], [222, -92], [250, -84], [244, -62, 's'], [262, -58], [276, -40], [262, -24, 's'], [262, 0], [236, 12], [206, 4], [120, 32, 's']])), { ...WHITE, sx: 9, sy: 12, blur: 8, w: W, over: line(T([[244, -62], [210, -54], [180, -44]]), 5, { taper: [1, .1], peak: .05 }) + line(T([[262, -24], [222, -24], [188, -22]]), 5, { taper: [1, .1], peak: .05 }) });
  legs?.(F, 0);
  if (load) F.raw(load);
  const body = C([...h(skull), [-196, 22], [-168, 84 + belly], [-84, 116 + belly * 1.2], [20, 112 + belly], [104, 74], [150, 14], [146, -34], [96, -74], [24, -92]]);
  const back = C([[26, -130, 'c'], [12, -62], [22, -22, 's'], [44, -10], [66, 6, 's'], [98, 8], [118, 24, 's'], [150, 22], [190, 6, 'c'], [190, -120, 'c']]);
  F.part(body, { ...WHITE, sx: 26, sy: 26, blur: 16, w: W, detail: cel(back, { ...GREY, w: W - 1 }) + (p => blush(p[0], p[1], 30, 21, .75))(h([[-58, 56]])[0]) });
  { const [t] = h([[-52, -78]]); tuft(F, t[0], t[1], tuftRot, .82); }
  if (near && !near.over) wing(F, near);
  F.raw(face(h));
  if (near?.over) wing(F, near);
  legs?.(F, 1);
  return F + top;
}
const trail = (dy = 0, k = 0) => (F, layer) => { if (layer) return; leg(F, [[20, 90, 12], [84, 126 + dy, 12], [150, 132 + dy * 1.6, 12]]); footSp(F, 158, 132 + dy * 1.6, -78 + k, { s: .74, spread: .15 }); leg(F, [[-10, 98, 13], [40, 146 + dy, 13], [104, 162 + dy * 1.8, 13]]); footSp(F, 112, 163 + dy * 1.8, -72 + k * 1.4, { s: .82, spread: .25 }); };
const WINGS = [
  { near: { arm: [[26, -24, 56], [78, -128, 56], [92, -226, 44]], quills: [[-34, 148, 14], [-62, 168, 10], [-90, 172, -6], [-118, 150, -16]], plumes: [[.08, 14, 122, 14, 35], [.42, -2, 126, 14, 36], [.76, -16, 118, 14, 34]] },
    far: { arm: [[-40, -80, 44], [-34, -200, 44], [-66, -290, 32]], side: -1, quills: [[-70, 110, 8, 20], [-98, 126, -4, 21], [-126, 126, -8, 21], [-152, 108, -16, 20]], plumes: [], bumps: 3, amp: 9 } },
  { near: { arm: [[14, -46, 58], [98, -60, 62], [186, -76, 50]], quills: [[-46, 142, -18], [-18, 162, -26], [8, 162, -28], [34, 142, -26]], plumes: [[.16, 98, 112, 10, 37], [.5, 86, 118, 10, 38], [.86, 72, 112, 8, 36]] },
    far: { arm: [[-60, -120, 40], [-150, -196, 42], [-236, -206, 32]], side: -1, quills: [[-140, 108, 12, 20], [-164, 122, 16, 21], [172, 122, 18, 21], [148, 104, 18, 20]], plumes: [], bumps: 3, amp: 9 } },
  { near: { arm: [[14, -40, 56], [44, 46, 60], [46, 134, 48]], side: -1, quills: [[132, 130, 22], [106, 154, 18], [80, 154, 12], [54, 134, 8]], plumes: [[.08, 20, 126, -14, 35], [.42, 32, 126, -12, 36], [.76, 46, 116, -8, 34]] },
    far: { arm: [[-96, 20, 38], [-130, 110, 40], [-164, 170, 30]], quills: [[160, 92, 14, 19], [136, 112, 10, 20], [110, 112, 4, 20], [86, 96, 0, 19]], plumes: [], bumps: 3, amp: 9, side: -1 } },
  { near: { arm: [[10, -22, 56], [76, -92, 58], [150, -146, 48]], quills: [[-8, 128, 26], [18, 150, 28], [44, 148, 24], [70, 128, 20]], plumes: [[.2, 88, 112, -8, 35], [.55, 78, 122, -10, 36], [.88, 72, 116, -10, 34]] },
    far: { arm: [[-30, -90, 40], [6, -190, 42], [80, -216, 32]], quills: [[-14, 100, 18, 20], [8, 114, 18, 21], [30, 110, 16, 21], [54, 92, 14, 20]], plumes: [], bumps: 3, amp: 9 } },
];
const TN = ['out', 'up', 'out', 'down'], OP = [1, .94, .84, .94], BOB = [6, -4, -12, -2];
const BR = [[[-86, -128], [-44, -166], [6, -142]], [[44, -146], [84, -168], [122, -134]]];
export const flying = i => at(0, BOB[i], 0, 1, bird({ head: { rot: [-9, -7, -3, -7][i], tuftRot: [66, 52, 30, 54][i] }, tail: [10, 2, -10, -2][i], ...WINGS[i], legs: trail([8, 0, -8, 0][i], [6, -4, -12, 0][i]),
  face: h => eyes(h) + brows(h, ...BR) + open(h, { o: OP[i], tongue: TN[i] }) }));
// hanging in the air over the prey: eyes huge, feet stretched down, toes working
export const hovering = i => at(0, [4, -6][i], 0, 1, bird({ head: { x: -104, y: -108, rot: -18, s: 1.08, tuftRot: [96, 40][i] }, tail: [30, 20][i], belly: 6, ...[
  { ...WINGS[0], near: { ...WINGS[0].near, arm: [[36, -30, 56], [104, -118, 56], [140, -206, 44]], quills: [[-14, 142, 14], [-42, 164, 10], [-70, 168, -6], [-98, 148, -16]], plumes: [[.08, 34, 118, 14, 35], [.42, 18, 122, 14, 36], [.76, 2, 116, 14, 34]] } }, WINGS[1]][i],
  legs: (F, l) => { if (!l) { leg(F, i ? [[34, 88, 12], [58, 126, 12], [34, 168, 13]] : [[34, 88, 12], [66, 130, 12], [58, 180, 13]]); footSp(F, i ? 34 : 58, i ? 170 : 182, i ? 18 : -10, { s: .92, spread: i ? .5 : 1 }); leg(F, i ? [[-60, 96, 13], [-70, 146, 13], [-92, 196, 14]] : [[-60, 96, 13], [-48, 138, 13], [-72, 172, 14]]); footSp(F, i ? -92 : -72, i ? 198 : 174, i ? 4 : 24, { s: 1, spread: i ? 1 : .5 }); } },
  face: h => eyes(h, { sz: 1.12, look: [[-.55, .95], [-.75, .95]][i], pw: .4, ph: .36 }) + brows(h, [[-92, -162], [-46, -200], [8, -178]], [[48, -182], [90, -202], [130, -166]]) + open(h, { o: [.86, .98][i], tongue: ['lick', 'out'][i], drool: i ? 1 : .2 }) }));
// off with the loot, head thrown back, roaring with laughter
export const grabbing = i => at(0, [6, -10][i], 0, 1, bird({ head: { x: -112, y: -112, rot: [14, 6][i], s: 1.04, tuftRot: [80, 40][i] }, tail: [12, -8][i], ...WINGS[i ? 2 : 0], ...(i ? { near: { ...WINGS[1].near, arm: [[12, -48, 58], [94, -34, 62], [172, -4, 50]], quills: [[-14, 136, -18], [14, 158, -24], [40, 158, -26], [66, 136, -24]], plumes: [[.16, 112, 96, 10, 37], [.5, 102, 102, 10, 38], [.86, 88, 96, 8, 36]] }, far: WINGS[1].far } : {}),
  load: '', legs: (F, l) => { if (l) return; leg(F, [[44, 90, 13], [78, 126, 13], [58, 166, 14]]); leg(F, [[-76, 100, 13], [-104, 130, 13], [-98, 168, 14]]); F.raw(at(-22, [338, 332][i], [-7, 7][i], 1.28, patty('done'))); clutch(F, -104, [170, 158][i], [16, 20][i], .84); clutch(F, 60, [156, 166][i], [-16, -10][i], .84); },
  face: h => shut(h) + brows(h, [[-88, -110], [-44, -140], [4, -118]], [[46, -122], [84, -142], [120, -112]], 20) + open(h, { o: [1.16, .8][i], d: [14, 2][i], tongue: 'in' }) }));

// missed! He hangs there out of reach, one eye shut, tongue out, both wings at his ears, feathers wiggling: nyah, nyah
export const teasing = i => at(0, [6, -8][i], 0, 1, bird({ head: { x: -98, y: -112, rot: [5, -5][i], s: 1.08, tuftRot: [84, 48][i] }, tail: [22, 6][i], belly: 6,
  far: { arm: [[-40, -120, 38], [-150, -196, 38], [-196, -232, 30]], quills: [[[-206, -194][i], 92, 8, 18], [[-178, -164][i], 112, 8, 20], [[-150, -134][i], 116, 6, 20], [[-122, -104][i], 104, 2, 19]], plumes: [], bumps: 3, amp: 8 },
  near: { over: true, arm: [[60, -8, 52], [132, -78, 50], [70, -178, 36]], side: 1, bumps: 3, amp: 10, quills: [[[14, 28][i], 100, -8, 19], [[-14, 0][i], 120, -6, 21], [[-42, -28][i], 124, -4, 21], [[-70, -56][i], 110, 2, 20]], plumes: [[.14, 40, 92, 8, 32], [.46, 14, 92, 6, 32]] },
  legs: (F, l) => { if (l) return; leg(F, [[52, 92, 13], [[96, 118, 13], [78, 128, 13]][i], [[104, 160, 14], [64, 178, 14]][i]]); footSp(F, i ? 64 : 104, i ? 180 : 162, i ? 8 : -26, { s: .96, spread: i ? .6 : 1 }); leg(F, [[-40, 100, 13], [[-64, 140, 13], [-28, 146, 13]][i], [[-96, 176, 14], [-54, 192, 14]][i]]); footSp(F, i ? -54 : -96, i ? 194 : 178, i ? 10 : 24, { s: 1, spread: i ? 1 : .6 }); },
  face: h => { const [e1] = h([[-26, -54]]), wink = [[58, -56, 40, 50]].map(([x, y, a, b]) => line(h([[x - a, y + b * .42], [x - a * .72, y - b * .3], [x, y - b * .62], [x + a * .72, y - b * .3], [x + a, y + b * .42]]), 13, { taper: [.35, .35] })).join('');
    return eye(e1[0], e1[1], 106, 160, { rot: -8, look: [-.5, .62], pw: .4, ph: .36, line: 6.2 }) + wink + brows(h, [[-92, -150], [-46, -184], [8, -160]], [[44, -96], [84, -112], [122, -88]]) + open(h, { o: [.74, .9][i], tongue: ['out', 'down'][i] }); } }));

// ---------- the old boot: opening at the top, sole y = 0, toe to the left, centred ----------
export function boot(flap = 0) {
  const L = { fill: '#8A7B57', shade: '#3F3B46', shadeOp: .8, glow: '#D9CB97', glowOp: .7, sx: 13, sy: 13, lx: 9, ly: 9, blur: 9, w: W }, F = new Fig({ contour: 4.6, dx: 2.2, dy: 3.2 });
  F.part(C([[-8, -196, 's'], [40, -206], [94, -192, 's'], [92, -182], [44, -172], [-4, -184, 's']]), { fill: '#3A2630', w: W });
  // mouth of the torn toe with two nails like teeth
  F.part(C([[-120, -44, 's'], [-40, -42], [30, -34, 's'], [30, -12], [-60, 4 + flap * 8], [-128, 4 + flap * 16, 's'], [-112, -16]]), { fill: '#3A1A2A', w: W });
  F.part(C([[-134, 6 + flap * 20, 's'], [-70, 6 + flap * 10], [10, -14], [98, -18, 's'], [104, 2], [92, 14, 's'], [40, 14], [32, 6, 's'], [-10, 12 + flap * 2], [-80, 24 + flap * 12], [-130, 24 + flap * 20, 's']]), { fill: '#5B4A55', shade: '#2A1C30', glow: '#A897A0', sx: 5, sy: 6, lx: 4, ly: 4, blur: 4, w: W });
  F.part(C([[-10, -190, 's'], [40, -178], [94, -188, 's'], [90, -130], [98, -70], [102, -16, 's'], [40, -18], [-20, -28], [-80, -34], [-128, -34, 's'], [-142, -62], [-122, -92], [-76, -106], [-34, -118], [-12, -146]]), { ...L,
    over: line([[-54, -108], [-34, -84], [-30, -46]], 5, { color: '#4A4250' }) + line([[60, -170], [58, -100], [70, -30]], 5, { color: '#4A4250' }) + line([[-118, -76], [-104, -88], [-84, -92]], 9, { color: '#fff', taper: [.4, .3], opacity: .8 }) });
  F.raw(at(32, -66, 14, 1, cel(C([[-24, -22, 's'], [24, -24, 's'], [26, 20, 's'], [-22, 24, 's']]), { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A', sx: 5, sy: 6, blur: 4, w: 5 }) + [[-24, -8, -34, -9], [-23, 10, -33, 11], [25, -8, 35, -9], [26, 8, 36, 9], [-6, -23, -7, -33], [10, -24, 11, -34], [-4, 23, -4, 33], [12, 22, 13, 32]].map(a => line([[a[0], a[1]], [a[2], a[3]]], 4.6, { taper: [1, 1] })).join('')));
  for (const [x, y] of [[-20, -142], [-34, -120]]) F.raw(line([[x - 8, y - 6], [x + 16, y + 2], [x + 38, y - 4]], 7, { color: '#F0CB8B', taper: [.8, .8] }), `<circle cx="${x + 40}" cy="${y - 4}" r="5" fill="${INK}"/>`);
  F.raw(line([[-24, -148], [-54, -150], [-72, -132 + flap * 6], [-64, -118 + flap * 10]], 7, { color: INK }), line([[-24, -148], [-54, -150], [-72, -132 + flap * 6], [-64, -118 + flap * 10]], 3.4, { color: '#F0CB8B', taper: [1, 1] }));
  return F;
}
const drip = (x, y, r = 10) => cel(C([[x, y - r * 1.8, 's'], [x + r * .8, y], [x, y + r], [x - r * .8, y]]), { fill: '#8FE3F5', shade: '#2F86D6', glow: '#fff', sx: 3, sy: 3, lx: 2, ly: 2, blur: 2, w: 4.4 });
// closed beak pulled into a long sour line
const sour = h => { let s = cel(C(h([[-52, 58], [0, 60], [60, 52], [112, 60], [140, 82, 's'], [118, 100], [60, 104], [0, 98], [-40, 84]])), { ...YEL, sx: 8, sy: 9, blur: 7, w: W, over: dab(ellipse(...h([[84, 92]])[0], 16, 8), P.COR) });
  s += cel(C(h([[-58, 40, 's'], [-24, 22], [22, 6], [78, 2], [128, 10], [160, 34], [168, 74, 's'], [152, 80, 's'], [126, 60], [70, 58], [10, 72], [-40, 74, 's']])), { ...YEL, sx: 9, sy: 11, blur: 8, w: W, over: shine(...h([[48, 22]])[0], 26, 7, -6, .9) });
  return s + line(h([[-46, 82], [-62, 92], [-62, 112]]), 7, { taper: [.2, .2] }); };
export const booted = (i = 0) => at(0, [6, -10][i], 0, 1, bird({ head: { x: -112, y: -92, rot: [-12, -8][i], s: 1.04, tuftRot: [74, 40][i] }, tail: [-22, -14][i], ...WINGS[i ? 1 : 0],
  legs: (F, l) => { if (l) return; leg(F, [[36, 92, 13], [46, 124, 13], [18, 156, 14]]); leg(F, [[-66, 102, 13], [-84, 130, 13], [-72, 160, 14]]); F.raw(at(-42, [342, 336][i], [-14, -8][i], .98, String(boot(i)))); clutch(F, -64, 158, 14, .78); clutch(F, 22, 156, -14, .78); F.raw(drip(-126, [384, 394][i], 9) + drip(40, [366, 380][i], 7)); },
  face: h => eyes(h, { lid: .42, lr: 4, look: [.1, .5], pw: .4, ph: .4 }) + brows(h, [[-88, -92], [-44, -100], [6, -92]], [[44, -118], [86, -150], [124, -122]], 21) + sour(h) }));

// ---------- on his feet again, more or less: squeezed like an accordion, eyes rolling two ways ----------
export const FLOOR = 262;
export function dizzy(i = 0) {
  const m = i ? 1 : -1, F = new Fig({ contour: 4.6, dx: 2.2, dy: 3.2 }), H = frame(-6 + 30 * m, -150, 11 * m, 1.06, -1), h = p => H.pts(p);
  // legs knock against each other, feet point inwards
  for (const q of [1, -1]) { const lift = q === m ? 26 : 0; leg(F, [[52 * q, 120, 12], [22 * q + 8 * m, 176 - lift * .5, 12], [58 * q, 232 - lift, 13]]);
    const G = new Fig({ contour: 4 }); G.part(C([[-14, -12, 's'], [14, -12, 's'], [28, -2], [70, 2], [104, 10], [110, 24], [92, 30, 's'], [84, 40], [56, 42], [20, 36], [-8, 34], [-24, 20], [-18, 0]]), { ...PINK, w: W, over: line([[10, 6], [50, 12], [92, 20]], 5, { color: CR }) + line([[4, 14], [36, 26], [70, 34]], 5, { color: CR }) }); F.sub(G, { x: 62 * q, y: 236 - lift, rot: q === m ? (q > 0 ? 16 : -16) : 0, sx: -q * .86, sy: .86 }); }
  // tail
  F.part(C([[96, 84, 's'], [150, 66], [178, 78, 's'], [172, 96], [186, 112, 's'], [160, 122], [100, 130, 's']]), { ...WHITE, sx: 7, sy: 9, blur: 6, w: W });
  // wings hang down like wet laundry
  for (const q of [-1, 1]) wing(F, { arm: [[92 * q + 12 * m, -6, 32], [146 * q + 8 * m, 44, 36], [150 * q + 2 * m, 106, 32]], side: q > 0 ? -1 : 1, quills: [[90 - 34 * q, 76, 10 * q, 19], [90 - 12 * q, 92, 8 * q, 20], [90 + 12 * q, 92, 2 * q, 20], [90 + 34 * q, 76, -4 * q, 19]], amp: 8, marks: false, dot: 8 });
  // the pleats, from the bottom to the top, each one shifted
  const pl = [[0, 132, 116, 40], [6 * m, 78, 124, 38], [18 * m, 26, 112, 36]];
  for (const [x, y, w, r] of pl) F.part(C([[x - w, y, 's'], [x - w + 10, y - r * .62], [x - w * .5, y - r], [x, y - r * 1.05], [x + w * .5, y - r], [x + w - 10, y - r * .62], [x + w, y, 's'], [x + w - 12, y + r * .6], [x + w * .5, y + r], [x, y + r * 1.12], [x - w * .5, y + r], [x - w + 12, y + r * .6]]), { ...WHITE, sx: 14, sy: 15, blur: 9, w: W, over: line([[x - w * .8, y + 2], [x - w * .4, y + r * .5], [x, y + r * .6]], 5, { color: '#9DB0CC', taper: [.1, .1] }) });
  { const [t] = h([[-52, -78]]); tuft(F, t[0], t[1], 40 + 40 * m, .82); }
  F.part(C([...h(skull), [-46 + 24 * m, 22], [54 + 24 * m, 22]]), { ...WHITE, sx: 22, sy: 22, blur: 14, w: W, detail: (p => blush(p[0], p[1], 30, 21, .75))(h([[-58, 56]])[0]) });
  const [e1, e2] = h([[-28, -48], [56, -54]]);
  F.raw(eye(e1[0], e1[1], 104, 140, { rot: -8, look: [[-.8, .7], [.7, -.8]][i], pw: .3, ph: .3, line: 6.2, lid: .2, lidRot: -8, lidColor: P.LID }), eye(e2[0], e2[1], 84, 118, { rot: -16, look: [[.8, -.7], [-.8, .7]][i], pw: .42, ph: .4, line: 6.2 }),
    line(h([[-90, -112], [-46, -134], [4, -140]]), 21, { taper: [.3, .5] }), line(h([[46, -146], [84, -136], [122, -150]]), 20, { taper: [.5, .3] }), open(h, { o: [.72, .8][i], d: -4, tongue: 'down' }));
  return String(F);
}
export const S = .575;
export const POSE = { fly: flying, hover: hovering, grab: grabbing, boot: booted };
export default () => svg(2600, 2300, '<rect width="2600" height="2300" fill="#8FC9D2"/>', ...[0, 1, 2, 3].map(i => at(330 + i * 650, 440, 0, .9, flying(i))), ...[0, 1].map(i => at(330 + i * 650, 1120, 0, .9, hovering(i))), ...[0, 1].map(i => at(1630 + i * 650, 1120, 0, .9, grabbing(i))), ...[0, 1].map(i => at(330 + i * 650, 1840, 0, .9, booted(i))), ...[0, 1].map(i => at(1630 + i * 650, 1840, 0, .9, dizzy(i))));
