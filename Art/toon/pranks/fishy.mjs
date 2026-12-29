// fishy.mjs: the slippery fish, built on a spine that bends like a noodle. Head to the LEFT. Large drawing, about 560 wide.
// flyFish(i) origin = middle of the body. flopFish(i), slapFish(i), puffFish() lie on y = 0 around x = 0 (the middle of the board).
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, svg, poly } from '../../lib/toon.mjs';
import { blush, frame } from './gull_parts.mjs';
import { drop } from './sea.mjs';
const W = 6.4, D = Math.PI / 180;
const BLU = { fill: '#5F8CF2', shade: '#5148C4', shadeOp: .75, glow: '#C4DBFF', glowOp: .85 }, FIN = { fill: '#FF8A5E', shade: '#C62F4C', shadeOp: .7, glow: '#FFD0A0', glowOp: .85 }, BEL = '#FFF1D6', RAY = '#B9364A', LIP = { fill: '#FF7460', shade: '#C62F4C', glow: '#FFC2AE' };
const finO = (rays = []) => ({ ...FIN, sx: 7, sy: 8, lx: 6, ly: 6, blur: 6, w: W, over: rays.map(r => line(r, 4.8, { color: RAY, taper: [.5, .1], peak: .1 })).join('') });
const puffs = l => l.map(p => line(p, 5.5, { taper: [.1, .1] })).join('');

// tail fin at 0,0, streaming to the right; b bends its tips (drag), k = spread
const tailFin = (b = 0, k = 1) => { const y = (v, u) => v * k + b * u * u; const p = [[-22, y(-14, 0), 's'], [30, y(-46, .3)], [78, y(-84, .7)], [116, y(-92, 1), 's'], [120, y(-62, 1)], [92, y(-22, .8)], [80, y(0, .7), 's'], [94, y(22, .8)], [124, y(60, 1)], [118, y(90, 1), 's'], [80, y(82, .7)], [32, y(46, .3)], [-22, y(14, 0), 's']];
  return [C(p), [[[0, y(-6, 0)], [44, y(-36, .4)], [96, y(-72, .95)]], [[4, 0], [36, y(0, .3)], [66, y(0, .6)]], [[0, y(6, 0)], [44, y(36, .4)], [98, y(70, .95)]]]]; };
// little arm fin, root at 0,0, tips to the right
const armFin = (F, x, y, rot, s = 1, flip = 1) => { const G = new Fig({ contour: 4, dx: 0, dy: 0 }); G.part(C([[-4, -18, 's'], [30, -36], [66, -34], [80, -18, 's'], [70, -6], [90, 4], [86, 22, 's'], [68, 22], [66, 40], [46, 44, 's'], [22, 32], [-4, 18, 's']]), finO([[[12, -10], [38, -20], [64, -20]], [[14, 2], [44, 4], [74, 10]], [[10, 10], [30, 22], [48, 32]]])); F.sub(G, { x, y, rot, sx: s, sy: s * flip }); };

// face, in a frame that looks to the RIGHT (flip -1 turns it). Eyes sit high on the head, the grin runs up into the cheek.
function face(h, H, { look = [.3, .4], mood = 'grin', open = 1, lids = [.3, .1], brow = 0, spin = 0 }) {
  let s = ''; const [e1, e2] = h([[-34, -46], [44, -52]]), f = H.flip, LC = '#A9C3FB';
  if (mood === 'laugh') s += [[-34, -40, 40, 60], [44, -46, 34, 56]].map(([x, y, a, b]) => cel(ellipse(...h([[x, y]])[0], a, b * .9), { fill: LC, shade: '#7C8CE4', glow: '#EEF3FF', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }) + line(h([[x - a * .8, y + 16], [x, y - 12], [x + a * .8, y + 16]]), 11, { taper: [.5, .5] })).join('');
  else s += eye(e1[0], e1[1], 82, 116, { rot: 6 * -f + spin, look: [look[0] * f, look[1]], lid: lids[0], lidRot: -9 * f, lidColor: LC, line: 5.6, pw: .46, ph: .46 }) + eye(e2[0], e2[1], 74, 108, { rot: 12 * -f + spin, look: [look[0] * f, look[1]], lid: lids[1], lidRot: 7 * f, lidColor: LC, line: 5.6, pw: .48, ph: .47 });
  s += line(h([[-86, -95 + brow * 7], [-42, -119 - brow * 5], [2, -103]]), 19, { taper: [.3, .6] }) + line(h([[32, -110], [69, -126 + brow * 6], [104, -100 + brow * 10]]), 18, { taper: [.6, .3] });
  if (mood === 'gasp') { const m = h([[92, 30]])[0]; return s + new Fig({ contour: 3, dx: 1.6, dy: 2.4 }).part(ellipse(m[0], m[1], 30, 36 * open), { ...LIP, sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: W, over: shine(m[0] - 10, m[1] - 26 * open, 9, 4, -20) }) + cel(ellipse(m[0] + 3 * f, m[1], 14, 19 * open), { fill: '#6B1D2E', w: 5 }); }
  const o = open, top = [[-66, 0], [-26, 20], [24, 26], [78, 14], [112, -14]], low = [[108, 26 + 10 * o], [70, 46 + 34 * o], [14, 44 + 40 * o], [-34, 30 + 20 * o]];
  const md = C(h([[...top[0], 's'], ...top.slice(1, 4), [...top[4], 's'], ...low]));
  s += `<path d="${md}" fill="none" stroke="${INK}" stroke-width="36" stroke-linejoin="round"/>` + `<path d="${md}" fill="none" stroke="${LIP.fill}" stroke-width="24.500" stroke-linejoin="round"/>` + line(h([[-50, 24 + 14 * o], [-30, 37 + 20 * o], [15, 51 + 40 * o], [70, 52 + 34 * o], [98, 38 + 17 * o]]), 7, { color: '#D4405A', taper: [.6, .6] }) + line(h([[-48, -8], [-14, 8], [30, 12]]), 6, { color: '#FFD3C4', taper: [.1, .1] });
  s += cel(md, { fill: '#6B1D2E', w: W - .6, detail: dab(C(h([[-80, -16, 'c'], [-26, 14], [24, 18], [84, 4], [126, -30, 'c'], [118, 16], [78, 40], [22, 50], [-30, 42]])), '#FFFDF6') + line(h([[-50, 26], [-24, 41], [22, 50], [78, 40], [114, 18]]), 4.6, { taper: [1, 1] }) + `<path d="${C(h([[-20, 120], [-6, 66 + 8 * o], [30, 58 + 8 * o], [66, 66 + 8 * o], [90, 120]]))}" fill="#F0656A" stroke="${INK}" stroke-width="5"/>` });
  if (mood === 'nyah') { const T = h([[2, 78], [10, 58], [40, 54], [66, 62], [80, 88], [92, 122], [90, 152, 's'], [64, 164], [36, 148], [20, 112]]); s += cel(C(T), { fill: '#F0656A', shade: '#C23A58', glow: '#FFA5A0', sx: 7, sy: 8, lx: 6, ly: 6, blur: 5, w: W - .6, ink: C([...T.slice(3), T[0]], false) }) + line(h([[38, 74], [54, 104], [62, 134]]), 5, { color: '#B82F50', taper: [.1, .1] }); }
  return s + line(h([[-78, -10], [-88, 6], [-78, 24]]), 6.5, { taper: [.2, .2] });
}

// spine = [[x, y, up, down] ...] from the snout to the root of the tail
function fish({ spine, turn = 0, tail = 0, tailK = 1, arm = [30, 1], head = .2, tilt = 0, lift = 0, ...fc }) {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 }), t = tube(spine, { cap0: .8, cap1: .3 }), e = t.at(1), ang = q => Math.atan2(q.tan[1], q.tan[0]) / D;
  { const [d, r] = tailFin(tail, tailK), G = new Fig({ contour: 4.4, dx: 0, dy: 0 }); G.part(d, finO(r)); F.sub(G, { x: e.p[0], y: e.p[1], rot: ang(e) + turn }); }
  // back fin: a row of soft spikes that lean towards the tail
  { const up = [], a = .42, b = .88, n = 4, base = [], rays = [], sp = (u, k) => { const c = t.at(u), l = Math.hypot(c.l[0] - c.p[0], c.l[1] - c.p[1]) || 1, v = [(c.l[0] - c.p[0]) / l, (c.l[1] - c.p[1]) / l]; return [c.l[0] + v[0] * k, c.l[1] + v[1] * k]; };
    up.push([...sp(a, -14), 'c']); for (let i = 0; i < n; i++) { const u0 = a + (b - a) * (i + .62) / n, cr = Math.min(1, Math.hypot(sp(u0 + .05, 30)[0] - sp(u0 - .05, 30)[0], sp(u0 + .05, 30)[1] - sp(u0 - .05, 30)[1]) / (t.len * .1)), H = [46, 54, 46, 32][i] * (.35 + .65 * cr), v = sp(Math.min(.97, u0 + .045), H); up.push([...v, 's']); if (i < n - 1) up.push([...sp(a + (b - a) * (i + 1.05) / n, 8), 's']); rays.push([sp(u0 + .03, H * .7), sp(u0 - .01, 4)]); } up.push([...sp(b + .02, -10), 'c']); for (let i = 5; i >= 0; i--) base.push(sp(a + (b - a) * i / 5, -26)); F.part(C([...up, ...base]), finO(rays)); }
  const belly = [], n = 14; for (let i = 0; i <= n; i++) { const c = t.at(i / n), k = .2 + .1 * Math.sin(i / n * Math.PI) + .42 * Math.max(0, 1 - i / 3); belly.push([c.p[0] + (c.r[0] - c.p[0]) * k, c.p[1] + (c.r[1] - c.p[1]) * k]); } for (let i = n; i >= 0; i--) { const c = t.at(i / n); belly.push([c.p[0] + (c.r[0] - c.p[0]) * 1.5, c.p[1] + (c.r[1] - c.p[1]) * 1.5]); } const s0 = t.at(0), sv = (k, b) => [s0.p[0] + (s0.r[0] - s0.p[0]) * k - s0.tan[0] * b, s0.p[1] + (s0.r[1] - s0.p[1]) * k - s0.tan[1] * b]; belly.push(sv(1.6, 160), sv(.62, 160));
  const hp = t.at(head), H = frame(hp.p[0] + (hp.l[0] - hp.p[0]) * .12, hp.p[1] + (hp.l[1] - hp.p[1]) * .12, ang(hp) + tilt, 1, -1), h = p => H.pts(p), bl = h([[-66, 34]])[0];
  const spots = [[.52, .5, 11, 7], [.62, .28, 9, 6], [.7, .55, 8, 5], [.8, .3, 6, 4]].map(([u, v, a, b]) => { const c = t.at(u); return `<ellipse cx="${c.p[0] + (c.l[0] - c.p[0]) * v}" cy="${c.p[1] + (c.l[1] - c.p[1]) * v}" rx="${a}" ry="${b}" transform="rotate(${ang(c)} ${c.p[0] + (c.l[0] - c.p[0]) * v} ${c.p[1] + (c.l[1] - c.p[1]) * v})" fill="#3F5BD0"/>`; }).join('');
  const gl = [.5, .62, .74].map(u => { const c = t.at(u); return [c.p[0] + (c.l[0] - c.p[0]) * .74, c.p[1] + (c.l[1] - c.p[1]) * .74]; });
  F.part(t.d, { ...BLU, sx: 18, sy: 20, lx: 13, ly: 13, blur: 12, w: W, detail: dab(poly(belly), BEL) + spots + blush(bl[0], bl[1], 24, 17, .85), over: line(gl, 9, { color: '#fff', taper: [.2, .1], opacity: .85 }) });
  { const c = t.at(.47), q = [c.p[0] + (c.r[0] - c.p[0]) * .34, c.p[1] + (c.r[1] - c.p[1]) * .34], G = new Fig({ contour: 4, dx: 2, dy: 3 }); armFin(G, q[0], q[1], ang(c) + arm[0], .94, arm[1]); F.raw(String(G)); }
  F.raw(face(h, H, fc));
  return at(0, -lift, 0, 1, F);
}
const wet = l => l.map(a => drop(...a)).join('');
const FL = [
  { spine: [[-196, 34, 74], [-130, 8, 112], [-20, -34, 104], [90, -20, 66], [172, 40, 26]], tail: 46, turn: 24, arm: [-34, 1], tilt: 6, mood: 'nyah', open: .9, lids: [.34, .06], brow: 1 },
  { spine: [[-190, -36, 74], [-126, -20, 112], [-20, 26, 104], [90, 24, 66], [176, -40, 26]], tail: -46, turn: -26, arm: [40, 1], tilt: -6, mood: 'grin', open: 1.15, lids: [.34, .06], brow: 1 }];
export const flyFish = i => wet([[[-232, -70, 14, 70], [-120, -170, 11, 30], [60, -140, 12, 70], [40, 116, 12, 120]], [[-222, 66, 13, 100], [-60, -152, 13, 40], [96, -84, 11, 60], [110, 118, 13, 130]]][i]) + fish(FL[i]) +
  [[260, -86, 190, 10], [288, 66, 150, 8], [214, -140, 110, 7]].map(([x, y, l, w]) => line([[x, y + (i ? 14 : 0)], [x + l / 2, y + (i ? 14 : 0) - 3], [x + l, y + (i ? 14 : 0)]], w, { color: '#fff', taper: [.3, 0], peak: .2 })).join('');
// He tumbles through the air, eight pictures for one turn, each 45 degrees further against the clock (0 head left, 2 head down, 4 on his back, 6 head up). The very fish that lands afterwards: the same line, the same grin; the game shows him 1.5 times as large, so he is drawn smaller here.
export const TS = .39;
const TP = [
  { spine: [[-190, -10, 78], [-128, -12, 107], [-16, -12, 101], [92, 10, 68], [162, 62, 26]], tail: 40, turn: 22, arm: [-30, 1] },
  { spine: [[-186, 12, 78], [-126, 0, 105], [-16, -16, 101], [90, 0, 68], [156, 58, 26]], tail: 52, turn: 34, arm: [26, 1] }];
export function turnFish(i) {
  const a = -45 * i * D, c = Math.cos(a), n = Math.sin(a), { spine, ...o } = TP[i % 2], grin = i < 4;
  return fish({ ...o, spine: spine.map(([x, y, w]) => [x * c - y * n, x * n + y * c, w]), spin: -45 * i, tilt: 4, mood: grin ? 'grin' : 'nyah', open: grin ? 1.12 : 1, lids: grin ? [.06, .06] : [.3, .05], look: [.1, .3], brow: 1 });
}
// four beats: belly down with both ends up, S, arched like a bridge, S the other way
const FP = [
  { spine: [[-178, -196, 70], [-138, -146, 104], [-34, -92, 92], [92, -88, 60], [176, -158, 24]], tail: 40, turn: -14, arm: [-10, 1], tilt: -12, mood: 'nyah', open: .95, lids: [.32, .05], brow: 1 },
  { spine: [[-196, -84, 72], [-132, -108, 104], [-16, -134, 88], [92, -58, 56], [186, -86, 24]], tail: -56, turn: -36, arm: [26, 1], tilt: 0, mood: 'grin', open: 1.1, lids: [.06, .06], brow: 0, look: [.1, -.3], lift: 0 },
  { spine: [[-184, -92, 72], [-128, -140, 104], [-10, -196, 92], [104, -142, 58], [168, -52, 24]], tail: -44, turn: 26, arm: [60, 1], tilt: 14, mood: 'laugh', open: 1.2, lift: 6 },
  { spine: [[-182, -186, 72], [-130, -148, 104], [-26, -88, 88], [84, -132, 58], [178, -104, 24]], tail: 56, turn: 30, arm: [-34, 1], tilt: -6, mood: 'grin', open: .8, lids: [.05, .34], look: [.3, .5], brow: 1 }];
const MK = [[[[-268, -250], [-286, -220], [-282, -186]], [[-248, -262], [-262, -244], [-264, -226]], [[296, -250], [316, -216], [306, -180]]], [[[268, -20], [292, -34], [302, -60]], [[-262, -40], [-282, -56], [-288, -82]]], [[[-240, -14], [-214, 4], [-180, 8]], [[236, 0], [262, -14], [274, -40]], [[-60, -30], [-20, -16], [24, -26]]], [[[296, -170], [312, -136], [304, -100]], [[-270, -190], [-286, -160], [-282, -128]]]];
const WT = [[[-60, -232, 13, 20], [40, -196, 11, -14], [-262, -140, 11, -60]], [[70, -178, 13, 30], [-240, -210, 12, -40], [150, -140, 10, 40]], [[-232, -196, 13, -50], [80, -268, 12, 24], [210, -150, 13, 60], [-90, -10, 9, 180]], [[60, -206, 12, 14], [-200, -254, 12, -30], [140, -186, 10, 30]]];
export const flopFish = i => wet(WT[i]) + fish(FP[i]) + puffs(MK[i]);
// reared up: 0 = tail drawn back over the head, 1 = smack
const SL = [
  { spine: [[-150, -232, 70], [-122, -166, 102], [-50, -92, 92], [70, -96, 58], [116, -204, 25]], tail: 46, turn: -26, tailK: 1.1, arm: [-40, 1], tilt: -20, mood: 'grin', open: .7, lids: [.4, .16], look: [-.5, .2], brow: 1 },
  { spine: [[-184, -250, 70], [-140, -188, 102], [-62, -110, 92], [54, -66, 58], [150, -52, 26]], tail: 12, turn: 4, tailK: 1.24, arm: [-60, 1], tilt: -24, mood: 'nyah', open: 1.05, lids: [.05, .4], look: [.2, .4], brow: 1 }];
export function slapFish(i) {
  if (!i) return wet([[-226, -310, 12, -40], [10, -290, 11, 10]]) + fish(SL[0]) + puffs([[[262, -300], [280, -262], [278, -222]], [[286, -314], [308, -268], [304, -214]]]);
  const st = []; for (let j = 0; j < 26; j++) { const a = j / 26 * Math.PI * 2 + .1, r = j % 2 ? 88 : 140 + (j % 4 ? 22 : -8); st.push([232 + Math.cos(a) * r * 1.08, -40 + Math.sin(a) * r * .74, 's']); }
  const sw = [[[[206, -372], [262, -292], [276, -196]], 26, .9], [[[284, -376], [334, -300], [344, -214]], 18, .75], [[[150, -338], [198, -268], [210, -186]], 14, .7]].map(([q, w, o]) => line(q, w, { color: '#fff', taper: [.9, .25], peak: .8, opacity: o })).join('');
  return sw + new Fig({ contour: 3.6, dx: 2, dy: 3 }).part(poly(st), { fill: '#FFD23F', shade: '#F58A1F', glow: '#FFF6B8', sx: 10, sy: 10, blur: 7, w: W }) + fish(SL[1]) + wet([[380, -170, 13, 50], [410, -40, 12, 90], [130, -190, 11, 20], [-250, -320, 11, -40], [340, 60, 11, 140]]);
}
// blown up like a balloon, cheeks full, about to go pop
export function puffFish() {
  const F = new Fig({ contour: 4.6, dx: 2, dy: 3 }), y0 = -176, R = 172, SK = { fill: '#8E7BEE', shade: '#A23C94', shadeOp: .7, glow: '#E6D4FF', glowOp: .85 };
  { const [d, r] = tailFin(10, .8), G = new Fig({ contour: 4.4, dx: 0, dy: 0 }); G.part(d, finO(r)); F.sub(G, { x: 160, y: y0 - 6, rot: -16, s: .86 }); }
  for (const a of [-128, -104, -82, -58, -36, 28, 50, 74, 100, 126, 148, 172, 196, 214]) { const c = Math.cos(a * D), s = Math.sin(a * D), n = [-s, c], p = (r, q) => [c * r * 1.06 + n[0] * q, y0 + s * r + n[1] * q]; F.part(C([[...p(R - 14, -15), 'c'], p(R + 12, -7), [...p(R + 34, 0), 's'], p(R + 12, 7), [...p(R - 14, 15), 'c']]), { ...FIN, sx: 4, sy: 4, blur: 3, w: W - .6 }); }
  F.part(ellipse(0, y0, R * 1.06, R), { ...SK, sx: 30, sy: 30, lx: 18, ly: 18, blur: 18, w: W, detail: dab(C([[-220, y0 + 36], [-120, y0 + 62], [0, y0 + 74], [120, y0 + 56], [220, y0 + 20], [220, 80, 'c'], [-220, 80, 'c']]), BEL) + blush(-124, y0 + 30, 40, 30, 1) + blush(76, y0 + 34, 40, 30, 1),
    over: line([[-132, y0 - 38], [-106, y0 - 92], [-58, y0 - 126]], 19, { color: '#fff', taper: [.5, .4], opacity: .95 }) + shine(-28, y0 - 142, 12, 7, -8, .95) + line([[134, y0 + 60], [112, y0 + 98], [78, y0 + 124]], 9, { color: '#F4C8FF', taper: [.2, .2], opacity: .8 }) });
  { const G = new Fig({ contour: 4, dx: 2, dy: 3 }); armFin(G, 118, y0 + 26, -18, .8); F.raw(String(G)); const Q = new Fig({ contour: 4, dx: 2, dy: 3 }); armFin(Q, -160, y0 + 34, 194, .74, -1); F.sub(Q); }
  // eyes pop and meet over the nose, cheeks press against a tiny knot of a mouth
  F.raw(eye(-76, y0 - 34, 96, 116, { rot: -4, look: [.75, .35], pw: .3, ph: .3, line: 5.8 }), eye(14, y0 - 38, 88, 110, { rot: 5, look: [-.75, .35], pw: .3, ph: .3, line: 5.8 }), line([[-136, y0 - 88], [-92, y0 - 116], [-46, y0 - 104]], 20, { taper: [.3, .6] }), line([[-12, y0 - 108], [34, y0 - 122], [72, y0 - 92]], 19, { taper: [.6, .3] }));
  F.raw(at(-34, y0 + 52, 0, 1, String(new Fig({ contour: 3, dx: 1.6, dy: 2.4 }).part(C([[-28, 2, 's'], [-24, -16], [-8, -22, 's'], [8, -22, 's'], [24, -14], [28, 4, 's'], [20, 20], [0, 26], [-20, 20]]), { ...LIP, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: W, over: line([[-14, 0], [0, 4], [14, 0]], 7, { taper: [.5, .5] }) + [[-8, -16, -5, -7], [6, -16, 4, -7], [-7, 18, -4, 10], [8, 18, 5, 10]].map(a => line([[a[0], a[1]], [a[2], a[3]]], 3.6, { taper: [.6, .2] })).join('') }))) + line([[-84, y0 + 34], [-72, y0 + 54], [-82, y0 + 78]], 6, { color: '#9C2F68', taper: [.1, .1] }) + line([[20, y0 + 32], [8, y0 + 54], [20, y0 + 76]], 6, { color: '#9C2F68', taper: [.1, .1] }));
  return soft(`<ellipse cx="6" cy="2" rx="140" ry="16" fill="#17355E" opacity=".3"/>`, 6) + F + puffs([[[-214, -320], [-240, -346]], [[-150, -372], [-166, -404]], [[196, -330], [222, -356]], [[128, -372], [144, -404]], [[-236, -262], [-268, -274]]]) + wet([[-206, -376, 13, -30], [180, -392, 13, 24], [250, -300, 11, 50]]);
}
export const FS = .54;
export default () => svg(2600, 1900, '<rect width="2600" height="1900" fill="#8FC9D2"/>', ...[0, 1].map(i => at(360 + i * 700, 300, 0, 1, flyFish(i))), ...[0, 1, 2, 3].map(i => at(330 + i * 640, 1010, 0, 1, flopFish(i))), ...[0, 1].map(i => at(400 + i * 760, 1700, 0, 1, slapFish(i))), at(2100, 1700, 0, 1, puffFish()));
