// layers.mjs: the burger in side view, seen a touch from above. Every layer is about 250 wide; origin = centre of its base plane, up is negative y.
// LAYERS[name] = { h: how much it lifts the next layer, soft: how far it gives under weight, draw(covered) => Fig }
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, rng, mix, uid, clip, sample, poly } from '../../lib/toon.mjs';
import { rim, seeds, hole, BUN, LEAF, TOM, CHZ, MEAT, TAU } from './foodparts.mjs';
const W = 4.8, CO = 3.4;
const spots = (l, c, op = 1) => l.map(([x, y, a, b, r = 0]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${r} ${x} ${y})" fill="${c}" opacity="${op}"/>`).join('');

function bunBottom() {
  const F = new Fig({ contour: CO }), top = ellipse(0, -36, 113, 21);
  F.part(C([[-114, -38], [-125, -18], [-112, 4], [-66, 16], [0, 20], [66, 16], [112, 4], [125, -18], [114, -38], [70, -53], [0, -58], [-70, -53]]), { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, sx: 13, sy: 14, lx: 8, ly: 7, blur: 8, w: W,
    detail: soft('<path d="M-130 0Q0 34 130 0V30H-130Z" fill="#D9701F" opacity=".6"/>', 6),
    over: `<path d="${top}" fill="#C9742B" stroke="#C9742B" stroke-width="5"/>` + dab(ellipse(0, -37, 111, 19.5), '#FFEFC9') + soft(dab(ellipse(-20, -41, 74, 10), '#FFFBEA'), 5) + spots([[-70, -36, 6, 2.4], [-38, -28, 5, 2], [-14, -42, 5, 2], [22, -30, 6, 2.4], [48, -42, 5, 2], [76, -34, 6, 2.4], [2, -24, 4, 1.7]], '#EDBE74') +
      line([[-109, -12], [-94, 0], [-66, 7]], 8, { color: '#FFF6D2', taper: [.4, .3] }) + shine(-50, 11, 5, 3, 6) });
  return F;
}
export const PATTY = { // side, shade, glow, deep, spots, lace x3, top x3, islands x2
  done: { f: MEAT.f, s: MEAT.s, g: MEAT.g, dk: MEAT.dk, sp: '#42181A', lace: ['#C8702E', '#6A2A14', '#FFC06A'], top: ['#A9511F', '#481712', '#FFBE62'], isl: ['#6E2C15', '#F0A04A'], hi: '#FFD9A8', op: .95 },
  pale: { f: '#E08A7C', s: '#8E2E3E', g: '#FFC9B4', dk: '#C4525A', sp: '#A8384A', lace: ['#EDB46C', '#A8642E', '#FFE6B0'], top: ['#D89A78', '#94483E', '#FFDCB8'], isl: ['#B8705A', '#FFD0A8'], hi: '#FFEBDD', op: .95 },
  dark: { f: '#4A2A24', s: '#160A12', g: '#8E6254', dk: '#25121A', sp: '#120A10', lace: ['#4E2E22', '#1A0C10', '#8E6450'], top: ['#4E2C22', '#1C0E12', '#94685A'], isl: ['#23131A', '#7E5648'], hi: '#B99A8E', op: .6 } };
function patty(pal = PATTY.done) {
  const M = pal;
  const F = new Fig({ contour: CO }), lace = rim({ cy: -4, rx: 121, ry: 23, n: 27, amp: 7, seed: 24, drop: 5, irr: 1 });
  const fr = x => -4 + 23 * Math.sqrt(Math.max(0, 1 - (x / 124) ** 2));
  F.part(C(lace), { fill: M.lace[0], shade: M.lace[1], shadeOp: .8, glow: M.lace[2], glowOp: .85, sx: 2, sy: 4, lx: 3, ly: 3, blur: 2.4, w: 3.6, contour: 2.6, over: [[-98, 4, 24], [-60, 5, 12], [-14, 4, 2], [34, 5, -4], [84, 4, -18]].map(([x, r, a]) => shine(x, fr(x) + 1, r, 1.9, a, .9)).join('') });
  F.part(C([[-116, -41], [-127, -24], [-120, -6], [-100, 2, 's'], [-82, 9], [-58, 8, 's'], [-34, 14], [-6, 11, 's'], [26, 15], [54, 9, 's'], [80, 9], [102, 1, 's'], [120, -7], [127, -24], [116, -41], [70, -56], [0, -61], [-70, -56]]), { fill: M.f, shade: M.s, shadeOp: .75, glow: M.g, glowOp: .85, sx: 9, sy: 12, lx: 6, ly: 6, blur: 6, w: W,
    detail: soft(`<path d="M-130 -8Q0 18 130 -8V30H-130Z" fill="${M.dk}" opacity=".8"/>`, 5) + spots([[-104, -12, 8, 4, 30], [-70, 0, 9, 4, 12], [-24, 4, 9, 4], [30, 5, 10, 4], [76, -1, 8, 4, -14], [106, -14, 7, 4, -34]], M.sp, .7),
    over: line([[-120, -24], [-114, -11], [-100, -4]], 6, { color: M.hi, taper: [.4, .2] }) + shine(-86, -1, 7, 3, 14, .95) + shine(-44, 3, 9, 2.6, 5, .8) + shine(48, 2, 8, 2.6, -6, .75) + shine(94, -6, 6, 2.8, -22, .7) });
  const cy = -41, r = rng(5), isl = Array.from({ length: 15 }, () => { const a = r() * TAU, k = Math.sqrt(r()) * .82; return [Math.cos(a) * k * 108, cy + Math.sin(a) * k * 18, 8 + r() * 10, 2.4 + r() * 2]; });
  F.raw(cel(C(rim({ cy, rx: 112, ry: 18, n: 20, amp: 3, seed: 8 }).map(p => p.slice(0, 2))), { fill: M.top[0], shade: M.top[1], shadeOp: .65, glow: M.top[2], glowOp: .75, sx: 8, sy: 6, lx: 8, ly: 5, blur: 5, w: 3.2,
    detail: isl.map(([x, y, a, b]) => dab(ellipse(x, y, a, b), M.isl[0]) + line([[x - a * .7, y - b * .8], [x, y - b * 1.4], [x + a * .7, y - b * .8]], 2.4, { color: M.isl[1] })).join(''),
    over: line([[-94, cy + 1], [-74, cy - 9], [-40, cy - 13]], 6, { color: '#fff', taper: [.3, .3], opacity: M.op }) + shine(-24, cy - 14, 5, 2.2, -4, M.op) + shine(20, cy + 4, 6, 2.4, 0, M.op * .85) }));
  return F;
}
// m = how far it has melted: 0 = a stiff slice just laid down, 1 = the drops hang down in front. The three drops start one after the other.
export function cheddar(m = 1) {
  const F = new Fig({ contour: CO }), t = [0, .12, .3].map(late => { const k = Math.max(0, Math.min(1, m * 1.3 - late)); return k * k * (3 - 2 * k); }), up = 7 * (1 - m);
  const hang = (x, y, k) => { const edge = 11 + 11 * Math.sqrt(1 - (x / 126) ** 2); return [x, edge + (y - edge) * t[k]]; }, end = (x, y, ...o) => [x, y - up, ...o];
  const d = C([end(-126, -10, 's'), end(-127, 0), end(-112, 12 - 3 * (1 - m)), hang(-96, 17, 0), hang(-90, 30, 0), hang(-84, 46, 0), hang(-70, 55, 0), hang(-58, 45, 0), hang(-54, 28, 0), [-40, 22], [-14, 23], hang(8, 25, 1), hang(19, 40, 1), hang(24, 60, 1), hang(38, 72, 1), hang(53, 62, 1), hang(57, 40, 1), hang(66, 25, 1), hang(80, 22, 2), hang(87, 32, 2), hang(96, 37, 2), hang(105, 28, 2), end(110, 13), end(126, 0), end(127, -10, 's'), [70, -23], [0, -27], [-70, -23]]);
  F.part(d, { fill: CHZ.f, shade: CHZ.s, shadeOp: .75, glow: CHZ.g, glowOp: .9, sx: 5, sy: 8, lx: 5, ly: 5, blur: 4.5, w: W,
    over: soft(dab(C([[-112, -8], [-60, -18], [0, -21], [60, -18], [112, -8], [60, 7], [0, 12], [-60, 7]]), '#FFE273', .95), 4) + line([[-86, 3], [-40, 11], [10, 12]], 4, { color: '#fff', taper: [.2, .2], opacity: .9 }) + (t[0] < .35 ? '' : line([[-78, 20], [-79, 20 + 14 * t[0]], [-74, 20 + 24 * t[0]]], 7, { color: '#fff', taper: [.5, .5] })) + (t[1] < .35 ? '' : line([[32, 30], [34, 30 + 18 * t[1]], [39, 30 + 30 * t[1]]], 7.5, { color: '#fff', taper: [.5, .5] })) + (t[2] < .6 ? '' : shine(93, 27, 3, 4)) + shine(-66, -10, 14, 3.6, -8, .9) });
  return F;
}
// closed leaf with a frilled edge; the front half hangs down in plump waves
function leaf({ seed = 1, rx = 124, ry = 20, n = 15, amp = 8, drop = 22, fill, shade, glow, art = true, w = W }) {
  const r = rng(seed), wd = Array.from({ length: n }, (_, i) => (i % 2 ? .75 : 1.25) * (.85 + r() * .3)), tot = wd.reduce((a, b) => a + b), P = [], V = [], M = []; let a = r() * .3;
  const at = (q, k) => { const s = Math.sin(q), c = Math.cos(q), hang = s > 0 ? Math.pow(s, .5) : 0; return [c * (rx + (k > 0 ? k : 0) * .32 * c * c), s * ry + k * hang * .9 + (s < 0 ? s * k * .75 : 0)]; };
  for (const wi of wd) {
    const da = wi / tot * TAU, m = Math.sin(a + da / 2), back = m < -.05, D = back ? amp * 1.9 : drop * (wi > .9 ? 1 : .72) * (.85 + r() * .3), v = at(a, back ? 0 : D * .12);
    P.push([...v, 's'], at(a + da * .16, D * .74), at(a + da * .3, D * .98), [...at(a + da * .38, D * .82), 's'], at(a + da * .47, D * 1.1), at(a + da * .58, D * 1.1), [...at(a + da * .65, D * .84), 's'], at(a + da * .75, D * .98), at(a + da * .88, D * .7));
    if (Math.sin(a) > .12) V.push([v, at(a + .02, -7)]);
    if (m > .2) M.push([at(a + da * .4, 2), at(a + da * .36, D * .66)]);
    a += da;
  }
  const d = C(P);
  return { d, art: cel(d, { fill, shade, shadeOp: .75, glow, glowOp: .7, sx: 4, sy: 8, lx: 4, ly: 4, blur: 4, w, over: !art ? '' :
    soft(dab(ellipse(0, -2, 108, 13), '#A9E05A'), 5) + [[[-100, 2], [-84, -6], [-72, 0], [-58, -8], [-44, 0]], [[84, 4], [72, -5], [60, 2], [46, -8], [32, -3]], [[-30, -12], [-14, -17], [4, -12], [20, -17], [38, -12]]].map(q => line(q.map(p => [p[0] + 1, p[1] + 4]), 6, { color: '#4FA63C', taper: [.2, .2], opacity: .55 }) + line(q, 3.6, { color: '#EAFBB0', taper: [.2, .2] })).join('') + line([[-88, -5], [-30, -1], [40, -5], [90, -3]], 4.6, { color: '#EAFBB0', taper: [.2, .2] }) +
    M.map(([p, q]) => line([[p[0] * .62, -2], [p[0] * .86, p[1] * .45], [p[0], p[1] + 1], q], 4, { color: '#EAFBB0', taper: [.7, .12], peak: .3, opacity: .95 })).join('') +
    V.map(([p, q]) => soft(line([p, [(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], q], 13, { color: '#2F8F3A', taper: [1, .2], peak: .1, opacity: .8 }), 2.5) + line([p, [(p[0] + q[0]) / 2 + 1.5, (p[1] + q[1]) / 2], q], 4.4, { taper: [1, .05], peak: .02 })).join('') }) };
}
function lettuce() {
  const F = new Fig({ contour: 2.8 }), b = leaf({ seed: 12, rx: 121, ry: 18, n: 17, amp: 5, drop: 30, fill: '#4FA63C', shade: '#1F6B36', glow: '#8FD04A', art: false, w: 4.2 }), f = leaf({ seed: 5, ry: 18, n: 15, amp: 5, drop: 27, fill: LEAF.f, shade: LEAF.s, glow: LEAF.g });
  F.edge(b.d).edge(f.d).raw(b.art, `<g transform="translate(0 -8)">${f.art}</g>`); return F;
}
function tomato() {
  const F = new Fig({ contour: CO });
  const slice = (cx, cy, rx, ry, th, rot) => {
    const g = new Fig({ contour: 0 }), d = C([[cx - rx, cy], [cx - rx - 1, cy + th * .6], [cx - rx * .8, cy + th + ry * .5], [cx - rx * .42, cy + th + ry * .92], [cx, cy + th + ry], [cx + rx * .42, cy + th + ry * .92], [cx + rx * .8, cy + th + ry * .5], [cx + rx + 1, cy + th * .6], [cx + rx, cy], [cx + rx * .7, cy - ry * .75], [cx, cy - ry], [cx - rx * .7, cy - ry * .75]]);
    const ch = [0, 1, 2, 3, 4].map(i => { const a = rot + i * TAU / 5, p = (q, k) => [cx + Math.cos(q) * rx * k, cy + Math.sin(q) * ry * k]; return dab(C([p(a - .42, .72), p(a, .84), p(a + .42, .72), p(a + .2, .36), p(a - .2, .36)]), '#DE2F33') + [-.2, .2].map(o => { const s = p(a + o, .62); return `<ellipse cx="${s[0]}" cy="${s[1]}" rx="3.4" ry="2" fill="#FFE59A"/>`; }).join(''); }).join('');
    F.part(d, { fill: TOM.f, shade: TOM.s, shadeOp: .75, glow: TOM.g, sx: 6, sy: 6, lx: 4, ly: 4, blur: 3.5, w: W, over: dab(ellipse(cx, cy, rx - 2, ry - 1), '#FF9678') + ch + `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none" stroke="#FFD0B0" stroke-width="3"/>` + line([[cx - rx + 7, cy + th * .75], [cx - rx * .68, cy + th * .62 + ry * .66], [cx - rx * .3, cy + th * .62 + ry * .94]], 5, { color: '#fff', taper: [.3, .3] }) });
  };
  slice(-62, -14, 62, 15, 13, .3); slice(63, -13, 61, 15, 13, .9); slice(2, -7, 66, 16, 14, 1.3); return F;
}
function onion() {
  const F = new Fig({ contour: 3 });
  const ring = (cx, cy, rx, ry, th) => {
    const out = C([[cx - rx, cy], [cx - rx, cy + th * .7], [cx - rx * .66, cy + th + ry * .72], [cx, cy + th + ry], [cx + rx * .66, cy + th + ry * .72], [cx + rx, cy + th * .7], [cx + rx, cy], [cx + rx * .7, cy - ry * .74], [cx, cy - ry], [cx - rx * .7, cy - ry * .74]]) + C(Array.from({ length: 12 }, (_, i) => { const a = i / 12 * TAU; return [cx + Math.cos(a) * rx * .56, cy + 1 + Math.sin(a) * ry * .46]; }));
    F.part(out, { fill: '#C55CA8', shade: '#6A1C66', shadeOp: .7, glow: '#FFC4EC', glowOp: .8, sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, w: 4.2, over: `<path d="${ellipse(cx, cy - .5, rx - 2, ry - .5)}" fill="#FFF7FC"/>` + `<path d="${ellipse(cx, cy, rx * .81, ry * .75)}" fill="none" stroke="#C979BC" stroke-width="2.6"/>` + line([[cx - rx + 5, cy + th * .8], [cx - rx * .6, cy + th * .6 + ry * .76], [cx - rx * .2, cy + th * .6 + ry * .98]], 3.6, { color: '#fff', taper: [.3, .3] }) });
  };
  ring(-76, -11, 46, 11, 9); ring(78, -11, 45, 11, 9); ring(6, -14, 48, 11, 9); ring(-32, -4, 48, 12, 9); ring(44, -3, 46, 12, 9); return F;
}
function pickles() {
  const F = new Fig({ contour: 3 });
  const disc = (cx, cy, rx, ry, th, sd) => {
    const n = 12, e = (k, dy, da = 0) => Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU + da, m = (i % 2 ? 1 : .925) * k; return [cx + Math.cos(a) * rx * m, cy + dy + Math.sin(a) * ry * m]; });
    const t = e(1, 0, sd), half = t.length; const lo = t.map(p => [p[0], p[1] + (p[1] > cy ? th : th * .55 * (Math.abs(p[0] - cx) > rx * .9 ? 1 : 0))]);
    F.part(C(lo), { fill: '#4E9A2E', shade: '#1D4F24', shadeOp: .75, glow: '#B4DE5C', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.6, w: 4.2, over: dab(C(e(.95, -.5, sd)), '#C4DB5E') + dab(ellipse(cx, cy, rx * .62, ry * .6), '#DDEB8C') + [0, 1, 2, 3, 4, 5].map(i => { const a = sd + i * TAU / 6, x = cx + Math.cos(a) * rx * .42, y = cy + Math.sin(a) * ry * .42; return `<ellipse cx="${x}" cy="${y}" rx="3.4" ry="1.7" fill="#FBF7C4" stroke="#8DA83A" stroke-width="1"/>`; }).join('') + line([[cx - rx * .86, cy + th * .8], [cx - rx * .5, cy + th * .7 + ry * .84], [cx - rx * .1, cy + th * .7 + ry]], 3.4, { color: '#F4FFD0', taper: [.3, .3] }) });
  };
  disc(-84, -10, 39, 11, 8, .2); disc(86, -10, 39, 11, 8, .5); disc(-2, -14, 41, 11, 8, .1); disc(-44, -4, 42, 12, 9, .3); disc(44, -3, 42, 12, 9, .6); return F;
}
// The white, the yolk that wobbles on it, and the yolk that has been squashed by the next layer and runs down in front: run = 0...1.
const YOLK = { fill: '#FFAE1F', shade: '#E0620E', shadeOp: .8, glow: '#FFE873', glowOp: .95, sx: 7, sy: 8, lx: 7, ly: 6, blur: 5, w: 4.4 };
export const yolk = () => cel(C([[-26, 6], [-24, -10], [-6, -22], [14, -24], [36, -20], [52, -8], [54, 8], [40, 20], [14, 25], [-12, 20]]), { ...YOLK, over: dab(C([[-14, 2], [-10, -8], [2, -15], [12, -17], [6, -9], [-4, -2], [-8, 6]]), '#fff', .95) + shine(22, -18, 4, 2.4) });
export const yolkRun = (run) => {
  const k = q => { const v = Math.max(0, Math.min(1, run * 1.25 - q)); return v * v * (3 - 2 * v); }, a = k(0), b = k(.25), w = 1 + .5 * Math.sin(Math.min(1, run * 1.3) * Math.PI / 2);
  return cel(C([[14 - 44 * w, 5], [14 - 40 * w, -8], [14, -15], [14 + 40 * w, -8], [14 + 44 * w, 6], [14 + 34 * w, 17], [43, 22], [41, 22 + 22 * a], [36, 22 + 34 * a], [27, 22 + 39 * a], [19, 22 + 31 * a], [16, 22 + 8 * a], [6, 22], [-4, 22 + 2 * b], [-6, 21 + 12 * b], [-12, 21 + 19 * b], [-19, 20 + 12 * b], [-21, 19], [14 - 36 * w, 15]]),
    { ...YOLK, over: line([[-30, 6], [-20, 13], [-6, 16]], 5, { color: '#fff', taper: [.4, .4] }) + (a < .5 ? '' : line([[24, 28], [23, 24 + 16 * a], [26, 24 + 25 * a]], 5, { color: '#fff', taper: [.5, .5] })) + shine(60, 4, 5, 2.6, -18, .9) });
};
function egg(covered) {
  const F = eggWhite();
  F.raw(covered ? yolkRun(1) : yolk());
  return F;
}
export function eggWhite() {
  const F = new Fig({ contour: CO });
  F.part(C([[-128, -8], [-133, 4], [-118, 14], [-104, 24], [-88, 22], [-72, 14], [-52, 22], [-34, 38], [-16, 36], [-4, 24], [20, 20], [48, 22], [60, 34], [78, 38], [92, 26], [108, 13], [130, 6], [131, -7], [96, -17], [50, -22], [0, -24], [-60, -22], [-100, -16]]), { fill: '#FFFDF4', shade: '#B9A3C4', shadeOp: .7, glow: '#FFFFFF', sx: 5, sy: 8, lx: 4, ly: 4, blur: 4, w: W,
    over: soft(line([[-126, 8], [-104, 20], [-74, 13], [-34, 34], [-4, 21], [48, 19], [78, 33], [108, 12], [128, 4]], 5, { color: '#F0B45A', taper: [.6, .6], opacity: .75 }), 1.5) + shine(-92, 0, 14, 3.6, 8) + shine(84, 8, 9, 3, -14) });
  return F.raw(soft(dab(ellipse(16, 14, 46, 15), '#E8A23C', .5), 4));
}
const sauce = ({ fill, shade, glow, drips, bits = '' }) => (covered, u = 1) => { // drips = [[x, half width, length], ...] left to right; u < 1: the line is not finished yet, it grows from the right end
  const F = new Fig({ contour: 3 }), y = x => 18 * Math.sqrt(Math.max(0, 1 - (x / 116) ** 2)), x0 = 108 - 216 * u, P = u < 1 ? [[x0 + 6, -15], [x0 - 7, -8], [x0 - 8, 3], [x0 + 4, y(x0) + 5]] : [[-112, -4], [-108, 5]]; let last = u < 1 ? x0 + 8 : -104;
  const D = drips.filter(([x, w]) => u === 1 || x - w - 8 > x0 + 6);
  for (const [x, w, l] of D) { if (x - w - 9 - last > 24) P.push([(last + x - w - 9) / 2, y((last + x) / 2) - 1]); const b = y(x); P.push([x - w - 7, y(x - w - 7) + 1], [x - w, b + l * .4], [x - w * .8, b + l * .82], [x, b + l], [x + w * .8, b + l * .82], [x + w, b + l * .4], [x + w + 7, y(x + w + 7) + 1]); last = x + w + 9; }
  P.push(...[[108, 5], [112, -4], [90, -13], [50, -18], [0, -20], [-50, -18], [-90, -13]].filter(([x]) => u === 1 || x > x0 + 24 || x > 100));
  return F.part(C(P), { fill, shade, shadeOp: .7, glow, glowOp: .85, sx: 5, sy: 6, lx: 4, ly: 4, blur: 3.5, w: 4.4, detail: bits, over: soft(line([[-86, -4], [-52, -12], [-24, 2], [6, -12], [34, 2], [62, -10], [90, -2]].filter(([x], i) => u === 1 || x > x0 + 10 || i > 4), 6, { color: glow, taper: [.3, .3], opacity: .9 }), 1.2) + (u < 1 ? '' : line([[-70, -10], [-58, -12], [-48, -9]], 3.4, { color: '#fff' })) + D.map(([x, w, l]) => line([[x - w * .35, y(x) + 1], [x - w * .4, y(x) + l * .45], [x - w * .1, y(x) + l * .75]], w * .55, { color: '#fff', taper: [.5, .5], opacity: .95 })).join('') });
};
// sauce squirted in one line: zigzag (mustard) or curls (house sauce); tips hang over the front edge
const ribbon = (pts, { fill, shade, glow }, { corner = false, drips = [], bits = '' } = {}) => (covered, u = 1) => {
  const x0 = 106 - 212 * u, F = new Fig({ contour: 3 }), all = u < 1 && sample(pts, false, 4), d = u < 1 ? poly(all.slice(Math.min(all.length - 3, Math.round(all.length * (1 - u)))), false) : C(pts, false), S = (w, c, dx = 0, dy = 0, op = 1) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  const D = drips.filter(([x]) => u === 1 || x > x0 + 14), seen = u < 1 ? clip(`M${x0 + 4},-60H200V90H${x0 + 4}Z`, bits) : bits;
  F.under.push(`<path d="${d}" fill="none" stroke-width="27"/>`); F.raw(S(23, INK));
  for (const [x, y, l, w] of D) F.part(tube([[x, y - 6, w * .8], [x, y + l * .5, w * .8], [x, y + l, w]]).d, { fill, shade, shadeOp: .7, glow, sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w: 4.4 });
  F.raw(S(14.5, shade), S(12.5, fill, -.8, -1.2), S(4, glow, -2, -3.4, .95), seen, D.map(([x, y, l, w]) => line([[x - w * .3, y + 2], [x - w * .35, y + l * .6], [x - w * .1, y + l]], w * .5, { color: '#fff', taper: [.5, .5] })).join('')); return F;
};
const zig = Array.from({ length: 10 }, (_, i) => [-103 + i * 23, i % 2 ? 13 * (1 - ((-103 + i * 23) / 150) ** 2) + 3 : -13 + 6 * ((-103 + i * 23) / 110) ** 2, 's']);
const curl = [[-108, 0]]; for (let i = 0; i < 5; i++) { const x = -78 + i * 38; curl.push([x - 6, 13 - Math.abs(i - 2) * 2.4], [x + 19, 4], [x + 13, -13], [x - 9, -13], [x - 15, 0]); } curl.push([106, 4]);
function bunTop() {
  const F = new Fig({ contour: CO });
  F.part(C([[-125, -20], [-121, -52], [-98, -84], [-56, -103], [0, -110], [57, -102], [99, -82], [121, -51], [125, -19], [112, 2], [66, 14], [0, 18], [-66, 14], [-112, 2]]), { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, sx: 14, sy: 13, lx: 9, ly: 9, blur: 9, w: 5.2, detail: soft('<ellipse cx="14" cy="-86" rx="104" ry="42" fill="#DE7A22" opacity=".8"/>', 13), over: soft('<path d="M-140 -10Q0 24 140 -10V30H-140Z" fill="#FFE2A0"/>', 4) +
    seeds([[90, 78, 20], [32, 60, -10], [134, 58, 10], [82, 44, -15], [42, 32, 25], [116, 30, -12], [66, 14, 15], [142, 24, 20], [100, 6, -20]], { a: 116, b: 94, y0: -14, t: .36, L: 11.5, W: 7.4, w: 2.8 }) +
    dab(C([[-108, -30], [-103, -56], [-82, -78], [-64, -87], [-64, -77], [-84, -58], [-92, -32], [-98, -22], [-106, -22]]), '#fff', .95) + shine(-46, -92, 8, 4, -16, .95) });
  return F;
}
const HOUSE = '#FF9A66';
export const LAYERS = {
  bunBottom: { h: 36, give: .02, draw: bunBottom }, patty: { h: 40, give: .02, draw: () => patty() }, patty_pale: { h: 40, give: .02, draw: () => patty(PATTY.pale) }, patty_dark: { h: 38, give: .01, draw: () => patty(PATTY.dark) }, cheddar: { h: 9, give: .01, draw: () => cheddar() }, lettuce: { h: 20, give: .07, draw: lettuce },
  tomato: { h: 20, give: .015, draw: tomato }, onion: { h: 14, give: .02, draw: onion }, pickles: { h: 14, give: .02, draw: pickles }, egg: { h: 12, give: .03, draw: egg },
  ketchup: { h: 5, give: 0, draw: sauce({ fill: '#E52F2B', shade: '#8E0F28', glow: '#FF8A70', drips: [[-66, 9, 26], [8, 7, 15], [76, 9, 30]] }) },
  house: { h: 5, give: 0, draw: ribbon(curl, { fill: '#FF9254', shade: '#D8522A', glow: '#FFE0B8' }, { drips: [[-78, 9, 24, 8.5], [-10, 12, 31, 9], [62, 10, 23, 8]], bits: [[-96, 6], [-62, 11], [-22, 13], [20, 12], [84, 7], [-40, -12], [36, -13]].map(([x, y]) => dab(ellipse(x, y, 2.6, 1.8), '#2F8A2A')).join('') }) },
  mustard: { h: 5, give: 0, draw: ribbon(zig, { fill: '#FFD21A', shade: '#E08A08', glow: '#FFFBC0' }, { drips: [[-80, 11, 24, 8], [-34, 14, 31, 8.5], [12, 15, 21, 7.5], [58, 13, 28, 8.5]] }) },
  bbq: { h: 5, give: 0, draw: sauce({ fill: '#6B2617', shade: '#220A12', glow: '#C8683C', drips: [[-88, 8, 18], [-6, 9, 28], [52, 7, 16]] }) },
  bunTop: { h: 92, give: 0, draw: bunTop },
};
// one layer on its own, origin = centre of its base
export const layer = (name, covered = false) => { const l = LAYERS[name]; if (!l) throw new Error('unknown layer ' + name); return l.draw(covered); };
// a line of sauce of which only the part u (0..1) has been squeezed out, from the right end
export const sauceLine = (name, u) => LAYERS[name].draw(false, u);
// Height of a stack; used by the crane and the game to know where the next layer lands.
export function stackHeight(layers) { return place(layers).top; }
function place(layers) {
  const wt = { bunTop: 1.6, patty: 1.5, bunBottom: 1 }, r = rng(layers.length ? 41 : 1), P = []; let y = 0, lean = 0;
  layers.forEach((n, i) => { const l = LAYERS[n]; if (!l) throw new Error('unknown layer ' + n); const above = layers.slice(i + 1).reduce((a, m) => a + (wt[m] || .5), 0), sq = Math.max(.72, 1 - l.give * above), jx = i ? (r() - .5) * 9 : 0, rot = i ? (r() - .5) * 2.6 : 0; lean += i ? (r() - .46) * 1.4 : 0;
    P.push({ n, x: jx + lean, y: -y, rot: n === 'bunTop' ? -2.6 + rot * .4 : rot, sx: 1 + (1 - sq) * .28 + (n === 'patty' ? .01 : 0), sy: sq, covered: i < layers.length - 1 }); y += l.h * sq; });
  return { P, top: y };
}
// The burger in side view, bottom to top. Origin = centre of its base; put it at (770, 962).
export function stackAt(layers) {
  const F = new Fig({ contour: CO, dx: 1.8, dy: 2.6 }), { P } = place(layers);
  P.forEach((p, i) => {
    if (i) F.raw(`<g style="mix-blend-mode:multiply">${soft(dab(ellipse(p.x + 3, p.y + 9, 110, 19), p.n === 'cheddar' || p.n === 'lettuce' ? '#7A3A3A' : '#8A4038', .55), 4)}</g>`);
    F.sub(layer(p.n, p.covered), { x: p.x, y: p.y, rot: p.rot, sx: p.sx, sy: p.sy });
  });
  return F.toString();
}
