// fishkit.mjs: the slippery fish, the same parts and numbers as in pranks/fishy.mjs (that file keeps its helpers for itself), with more moods and a fin that can point.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, svg, poly } from '../../lib/toon.mjs';
import { blush, frame } from '../pranks/gull_parts.mjs';
import { drop } from '../pranks/sea.mjs';
export { blush, frame, drop };
export const FS = .54;
export const W = 6.4, D = Math.PI / 180;
export const BLU = { fill: '#5F8CF2', shade: '#5148C4', shadeOp: .75, glow: '#C4DBFF', glowOp: .85 }, FIN = { fill: '#FF8A5E', shade: '#C62F4C', shadeOp: .7, glow: '#FFD0A0', glowOp: .85 }, BEL = '#FFF1D6', RAY = '#B9364A', LIP = { fill: '#FF7460', shade: '#C62F4C', glow: '#FFC2AE' };
export const finO = (rays = []) => ({ ...FIN, sx: 7, sy: 8, lx: 6, ly: 6, blur: 6, w: W, over: rays.map(r => line(r, 4.8, { color: RAY, taper: [.5, .1], peak: .1 })).join('') });
export const puffs = l => l.map(p => line(p, 5.5, { taper: [.1, .1] })).join('');

// tail fin at 0,0, streaming to the right; b bends its tips (drag), k = spread
export const tailFin = (b = 0, k = 1) => { const y = (v, u) => v * k + b * u * u; const p = [[-22, y(-14, 0), 's'], [30, y(-46, .3)], [78, y(-84, .7)], [116, y(-92, 1), 's'], [120, y(-62, 1)], [92, y(-22, .8)], [80, y(0, .7), 's'], [94, y(22, .8)], [124, y(60, 1)], [118, y(90, 1), 's'], [80, y(82, .7)], [32, y(46, .3)], [-22, y(14, 0), 's']];
  return [C(p), [[[0, y(-6, 0)], [44, y(-36, .4)], [96, y(-72, .95)]], [[4, 0], [36, y(0, .3)], [66, y(0, .6)]], [[0, y(6, 0)], [44, y(36, .4)], [98, y(70, .95)]]]]; };
// little arm fin, root at 0,0, tips to the right
export const armFin = (F, x, y, rot, s = 1, flip = 1) => { const G = new Fig({ contour: 4, dx: 0, dy: 0 }); G.part(C([[-4, -18, 's'], [30, -36], [66, -34], [80, -18, 's'], [70, -6], [90, 4], [86, 22, 's'], [68, 22], [66, 40], [46, 44, 's'], [22, 32], [-4, 18, 's']]), finO([[[12, -10], [38, -20], [64, -20]], [[14, 2], [44, 4], [74, 10]], [[10, 10], [30, 22], [48, 32]]])); F.sub(G, { x, y, rot, sx: s, sy: s * flip }); };

// face, in a frame that looks to the RIGHT (flip -1 turns it). Eyes sit high on the head, the grin runs up into the cheek.
export function face(h, H, { look = [.3, .4], mood = 'grin', open = 1, lids = [.3, .1], brow = 0, spin = 0 }) {
  let s = ''; const [e1, e2] = h([[-34, -46], [44, -52]]), f = H.flip, LC = '#A9C3FB';
  if (mood === 'laugh' || mood === 'kiss') s += [[-34, -40, 40, 60], [44, -46, 34, 56]].map(([x, y, a, b]) => cel(ellipse(...h([[x, y]])[0], a, b * .9), { fill: LC, shade: '#7C8CE4', glow: '#EEF3FF', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }) + line(h([[x - a * .8, y + 16], [x, y - 12], [x + a * .8, y + 16]]), 11, { taper: [.5, .5] })).join('');
  else if (mood === 'sleep') s += [[-34, -44, 82, 112], [44, -50, 74, 104]].map(([x, y, a, b]) => cel(ellipse(...h([[x, y]])[0], a / 2, b / 2), { fill: LC, shade: '#7C8CE4', glow: '#EEF3FF', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }) + line(h([[x - a * .46, y + 6], [x - a * .2, y + 28], [x + a * .2, y + 28], [x + a * .46, y + 4]]), 11, { taper: [.5, .5] })).join('');
  else s += eye(e1[0], e1[1], 82, 116, { rot: 6 * -f + spin, look: [look[0] * f, look[1]], lid: lids[0], lidRot: -9 * f, lidColor: LC, line: 5.6, pw: .46, ph: .46 }) + eye(e2[0], e2[1], 74, 108, { rot: 12 * -f + spin, look: [look[0] * f, look[1]], lid: lids[1], lidRot: 7 * f, lidColor: LC, line: 5.6, pw: .48, ph: .47 });
  s += line(h([[-86, -95 + brow * 7], [-42, -119 - brow * 5], [2, -103]]), 19, { taper: [.3, .6] }) + line(h([[32, -110], [69, -126 + brow * 6], [104, -100 + brow * 10]]), 18, { taper: [.6, .3] });
  if (mood === 'kiss') return s;
  if (mood === 'huffy') { const q = h([[-26, 70], [4, 44], [50, 32], [92, 42], [112, 66]]), t = tube(q.map((p, i) => [...p, [7, 15, 19, 16, 7][i]])); return s + cel(t.d, { ...LIP, sx: 5, sy: 7, lx: 5, ly: 5, blur: 4, w: 6, over: line(h([[10, 32], [44, 22], [74, 26]]), 5, { color: '#FFE0D6', taper: [.3, .3] }) }) + line(q, 6, { taper: [.5, .5] }) + line(h([[-46, 60], [-46, 78], [-32, 86]]), 6.5, { taper: [.2, .2] }) + line(h([[24, 78], [48, 70], [70, 76]]), 5.5, { taper: [.3, .3] }); }
  if (mood === 'sleep') { const q = h([[-52, 0], [-16, 34], [34, 42], [84, 28]]); return s + `<path d="${C(q, false)}" fill="none" stroke="${INK}" stroke-width="31" stroke-linecap="round"/><path d="${C(q, false)}" fill="none" stroke="${LIP.fill}" stroke-width="19" stroke-linecap="round"/>` + line(h([[-50, 2], [-16, 36], [34, 44], [84, 30]]), 5.6, { taper: [.6, .6] }) + line(h([[-66, 12], [-60, -6], [-44, -12]]), 6.5, { taper: [.2, .2] }); }
  if (mood === 'gasp') { const m = h([[92, 30]])[0]; return s + new Fig({ contour: 3, dx: 1.6, dy: 2.4 }).part(ellipse(m[0], m[1], 30, 36 * open), { ...LIP, sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: W, over: shine(m[0] - 10, m[1] - 26 * open, 9, 4, -20) }) + cel(ellipse(m[0] + 3 * f, m[1], 14, 19 * open), { fill: '#6B1D2E', w: 5 }); }
  const lipLine = (q, w = 30) => `<path d="${C(q, false)}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linecap="round"/><path d="${C(q, false)}" fill="none" stroke="${LIP.fill}" stroke-width="${w - 11}" stroke-linecap="round"/>`;
  if (mood === 'smirk') { const q = h([[-58, 22], [-18, 46], [36, 48], [88, 26], [122, -8]]); return s + lipLine(q, 34) + line(h([[-52, 16], [-16, 38], [34, 40]]), 5, { color: '#FFC8BA', taper: [.1, .1] }) + line(h([[-54, 25], [-16, 49], [38, 51], [90, 28], [122, -5]]), 5.6, { taper: [.7, .7] }) + line(h([[-74, 2], [-84, 18], [-72, 34]]), 6.5, { taper: [.2, .2] }) + line(h([[124, -30], [138, -16], [136, 4]]), 6.5, { taper: [.2, .2] }); }
  const o = open, top = [[-66, 0], [-26, 20], [24, 26], [78, 14], [112, -14]], low = [[108, 26 + 10 * o], [70, 46 + 34 * o], [14, 44 + 40 * o], [-34, 30 + 20 * o]];
  const md = C(h([[...top[0], 's'], ...top.slice(1, 4), [...top[4], 's'], ...low]));
  s += `<path d="${md}" fill="none" stroke="${INK}" stroke-width="36" stroke-linejoin="round"/>` + `<path d="${md}" fill="none" stroke="${LIP.fill}" stroke-width="24.500" stroke-linejoin="round"/>` + line(h([[-50, 24 + 14 * o], [-30, 37 + 20 * o], [15, 51 + 40 * o], [70, 52 + 34 * o], [98, 38 + 17 * o]]), 7, { color: '#D4405A', taper: [.6, .6] }) + line(h([[-48, -8], [-14, 8], [30, 12]]), 6, { color: '#FFD3C4', taper: [.1, .1] });
  s += cel(md, { fill: '#6B1D2E', w: W - .6, detail: dab(C(h([[-80, -16, 'c'], [-26, 14], [24, 18], [84, 4], [126, -30, 'c'], [118, 16], [78, 40], [22, 50], [-30, 42]])), '#FFFDF6') + line(h([[-50, 26], [-24, 41], [22, 50], [78, 40], [114, 18]]), 4.6, { taper: [1, 1] }) + `<path d="${C(h([[-20, 120], [-6, 66 + 8 * o], [30, 58 + 8 * o], [66, 66 + 8 * o], [90, 120]]))}" fill="#F0656A" stroke="${INK}" stroke-width="5"/>` });
  if (mood === 'nyah') { const T = h([[2, 78], [10, 58], [40, 54], [66, 62], [80, 88], [92, 122], [90, 152, 's'], [64, 164], [36, 148], [20, 112]]); s += cel(C(T), { fill: '#F0656A', shade: '#C23A58', glow: '#FFA5A0', sx: 7, sy: 8, lx: 6, ly: 6, blur: 5, w: W - .6, ink: C([...T.slice(3), T[0]], false) }) + line(h([[38, 74], [54, 104], [62, 134]]), 5, { color: '#B82F50', taper: [.1, .1] }); }
  return s + line(h([[-78, -10], [-88, 6], [-78, 24]]), 6.5, { taper: [.2, .2] });
}

// spine = [[x, y, up, down] ...] from the snout to the root of the tail
export function fish({ spine, turn = 0, tail = 0, tailK = 1, arm = [30, 1], head = .2, tilt = 0, lift = 0, over, ...fc }) {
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
  { const c = t.at(.47), q = [c.p[0] + (c.r[0] - c.p[0]) * .34, c.p[1] + (c.r[1] - c.p[1]) * .34], G = new Fig({ contour: 4, dx: 2, dy: 3 }); typeof arm === 'function' ? arm(G, q, ang(c)) : armFin(G, q[0], q[1], ang(c) + arm[0], .94, arm[1]); F.raw(String(G)); }
  F.raw(face(h, H, fc)); over?.(F, h);
  return at(0, -lift, 0, 1, F);
}
export const wet = l => l.map(a => drop(...a)).join('');
// the fin as a hand: a sleeve of fin that ends in three folded rays and one that points. Root 0,0, points to the right
export const pointFin = (F, x, y, rot, s = 1, flip = 1, bend = 0) => { const G = new Fig({ contour: 4, dx: 0, dy: 0 });
  G.part(C([[-10, -20, 's'], [30, -30], [66, -36], [98, -34 - bend * .4], [136, -30 - bend], [166, -20 - bend * 1.4], [168, -4 - bend * 1.4], [140, 2 - bend], [106, 0 - bend * .3, 's'], [112, 12], [100, 22, 's'], [100, 36], [82, 40, 's'], [76, 50], [54, 48], [24, 30], [-10, 20, 's']]), finO([[[20, -12], [70, -20], [142, -16 - bend]], [[20, 2], [56, 6], [94, 12]], [[16, 12], [46, 24], [78, 32]]])); F.sub(G, { x, y, rot, sx: s, sy: s * flip }); };
