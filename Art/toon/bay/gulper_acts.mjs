// The big wave acts: every function returns the whole wave in one pose.
import * as K from './gulper.mjs';
const { W, INK, line, tube, soft, shine, puffs, fingers, drops, string, wrap, hash, C, P, fx, blur, glow, grad, clip, mul, sample, lerp, clamp, egg } = K;
export const E0 = [{ x: -58, y: -222, w: 88, h: 128, rot: 1 }, { x: 25, y: -226, w: 74, h: 114, rot: 8 }];
// the line of the back: a tail that sweeps up into the bulge of the near eye
const sweep = (E, tail, grow = 17) => { const n = egg(E[0], grow, -3); return [...tail, [n[6][0] - 12, n[6][1] - 26], [n[7][0] - 2, n[7][1]], n[0]]; };
const slope = (E, end, grow = [17, 15]) => { const n = egg(E[0], grow[0], -3), f = egg(E[1], grow[1], -3); return [n[1], [f[0][0] - 12, f[0][1] + 12], f[0], f[1], f[2], ...end]; };
const TAIL = [[-560, 14, 'c'], [-450, 1], [-350, -26], [-268, -66], [-204, -118], [-160, -178]];

/** Where the two eyes sit in each of the six rolling frames, near one first: the head nods with the roll. The game keeps the same table (Gulper/Face.swift). */
export const NOD = [[3, 3, 1.2], [-1, -2, -.4], [-5, -7, -1.8], [-4, -5, -1.4], [2, 2, .8], [5, 6, 1.8]];
export const eyesAt = f => { const [dx, dy, a] = NOD[f % 6]; return E0.map(e => { const [[x, y]] = K.place([[e.x + 16, e.y + 110]], -16 + dx, -110 + dy, a); return { ...e, x: +x.toFixed(1), y: +y.toFixed(1), rot: +(e.rot + a).toFixed(1) }; }); };
/** The rolling wave behind the living face: back, swelling round the eyes, barrel, foam at the foot. */
export function roll(f, E = eyesAt(f)) {
  const p = f / 6, b = K.body(sweep(E, TAIL), slope(E, [[E[1].x + 72, -168], [150, -112]]), p), h = K.hollow(p);
  return b.open + K.mounds(E) + W.hood(f) + h.art + b.close + fx('e1', P(tube([[-34, -118, .5], [-66, -84, 3.4], [-70, -42, 5], [-38, 0, 5], [28, 28, 3.4], [120, 40, .5]]).d, '#C6F8E8', .9)) + K.shoulderFoam(p) + K.backFoam(b.S, p) + K.footFoam(p);
}
/** What lies in front of the face: the lip that breaks, its shadow in the barrel, the foam under the eyes. */
export function lips(f) {
  const p = f / 6, h = K.hollow(p); let o = '';
  for (const row of f === 0 ? [6, 0] : [f]) { const l = W.lipSheet(row, 5); o += (row ? clip(h.d, blur(P(tube(W.LIP[row].map(([x, y, w]) => [x - 12, y + 20, w * 1.1])).d, '#0C4C7C', row === 6 ? .3 : .55), 8)) : '') + l.body + W.lipFoam(row, l.t); }
  const [dx, dy] = NOD[f], D = []; for (let i = 0; i < 13; i++) { const t = wrap(p + hash(i + 200)) / .8; if (t > 1) continue; const vx = lerp(-60, 170, hash(i + 210)), vy = -(70 + 70 * hash(i + 220)); D.push([110 + 90 * hash(i + 230) + vx * t, -160 + vy * t + 120 * t * t, (3 + 5 * hash(i + 240)) * (1 - .4 * t)]); }
  return o + K.garland([[-128 + dx * .5, -156 + dy * .5], [-60 + dx, -148 + dy], [20 + dx, -156 + dy], [78 + dx * .5, -168 + dy * .5]], 15, p) + W.burst((f + 2) % 6) + drops(D);
}
/** Both with a face between them, as the game puts them together. */
export function calm(f, { eyes = {}, brows, tongue } = {}) { const E = eyesAt(f); return roll(f, E) + (tongue ? K.tongue(...TONGUE[tongue]) : '') + K.eyes(E, eyes) + lips(f) + K.brows(E, brows); }
/** The tongue in the barrel while it rolls: lying, lolling, licking upwards. */
export const TONGUE = {
  tip: [[[-20, 8], [-22, -18], [4, -34], [40, -34], [72, -22], [100, -6], [116, 18], [104, 40], [78, 44], [56, 32], [28, 26], [4, 22]], [[8, -8], [44, -8], [74, 8], [90, 24]]],
  low: [[[-20, 8], [-22, -20], [4, -38], [44, -40], [80, -30], [110, -10], [126, 20], [122, 50], [100, 62], [78, 52], [60, 34], [30, 26], [4, 22]], [[8, -10], [48, -12], [80, 6], [98, 32]]],
  out: [[[-24, 6], [-26, -24], [4, -42], [46, -42], [86, -28], [116, -2], [128, 34], [126, 70], [106, 88], [82, 78], [72, 50], [54, 32], [26, 26], [2, 20]], [[6, -12], [50, -12], [84, 8], [100, 40], [104, 62]]],
  up: [[[-22, 10], [-24, -16], [2, -30], [40, -26], [74, -20], [104, -36], [122, -62], [142, -70], [158, -54], [150, -22], [128, 6], [96, 22], [58, 28], [24, 28], [2, 24]], [[8, -4], [48, -2], [90, -8], [118, -26], [138, -50]]],
};
export const tongue = k => K.tongue(...TONGUE[k]);
/** Wide open, thrown back: here it comes. */
export function open({ p = .3, look = [.75, .75] } = {}) {
  const E = [{ x: -118, y: -272, w: 92, h: 134, rot: -13 }, { x: -34, y: -294, w: 78, h: 120, rot: -5 }];
  const b = K.body(sweep(E, [[-560, 14, 'c'], [-460, 3], [-376, -16], [-306, -50], [-250, -104], [-212, -180]]), slope(E, [[60, -240], [150, -204], [190, -114]]), p), h = K.hollow(p); let o = b.open + K.mounds(E, { melt: 70 }) + h.art + b.close + K.shoulderFoam(p) + K.backFoam(b.S, p, { b: .62 }), r = '';
  // cheek and lower lip: a thick rim of water round the mouth
  r += K.melt(K.lip([[-122, -206, 16], [-142, -130, 25], [-132, -54, 28], [-76, 12, 26], [28, 40, 20], [130, 34, 17], [202, 4, 13], [238, -52, 6]], { fade: [0, 0], seed: 9 }).art, [[-196, -170, 60, 70], [-206, -60, 46, 80]]);
  r += K.mouth([[-84, -152], [-44, -194], [28, -220], [112, -222], [180, -200], [218, -152], [228, -88], [210, -26], [162, 14], [84, 30], [4, 26], [-54, -2], [-92, -54], [-100, -108]], K.uvula(24, -156, 1.15) + soft(`<ellipse cx="60" cy="-44" rx="120" ry="46" fill="#3A0D1C" opacity=".6"/>`, 12), { roof: [[-110, -126], [-60, -206], [60, -246], [200, -226], [240, -136], [170, -156], [80, -166], [-20, -146], [-80, -96]] });
  o += K.sunk(r, 46) + K.footFoam(p) + K.garland([[-128, 6], [-84, 40], [0, 56], [90, 52]], 13, p, { id: 460 });
  o += K.tongue([[-40, 16], [-44, -28], [-8, -72], [50, -80], [104, -64], [152, -58], [206, -56], [256, -36], [284, 4], [286, 46], [262, 74], [226, 66], [206, 38], [166, 20], [110, 24], [40, 28], [-10, 26]], [[0, -28], [60, -38], [120, -24], [186, -18], [236, 4], [254, 40]], { root: [2, 1] });
  o += K.eyes(E, { look, pw: .42, ph: .4 });
  const l = K.lip([[-160, -174, 8], [-86, -210, 28], [10, -246, 37], [108, -258, 36], [186, -238, 28], [236, -188, 15]], { fade: [0, .24] }); o += l.art + K.fringe(l.t, { grow: 1.1, len: 34, w: 10 }) + K.garland([[-178, -204], [-112, -206], [-30, -228], [28, -246]], 15, p);
  return o + drops([[250, -256, 6], [280, -222, 4], [214, -292, 5], [300, -176, 3.4]]) + K.brows(E, [[-14, -8], [-16, -8]]);
}
/** Mouth shut: the lip lies on the jaw, whose upper edge is the line of the mouth. jaw = [[x, y], ...] from the left corner to the right one; `up` = how much higher the whole mouth sits, so that the water in front does not cover it. */
function shut(b, E, { p, squash = 1, lift = 0, up = 0, jaw: drawn, face, cheeks = [], over = '', hand = '', tip = 0, len = 26 }) {
  const Y = y => y * squash + lift, h = K.hollow(p), jaw = drawn.map(([x, y]) => [x, y - up]), n = jaw.length, sp = [[-168, Y(-100), 14], [-96, Y(-100), 48], [16, Y(-90), 68], [122, Y(-64), 62], [204, Y(-26), 42], [240, Y(12) + tip, 20]];
  let o = b.open + K.mounds(E, { melt: 40 }) + h.art + b.close + K.shoulderFoam(p) + K.backFoam(b.S, p, { b: .66 }) + K.eyes(E, face), r = '';
  // the puffed upper lip: from the middle of the sheet down to the line of the mouth, with lines of flow in between
  const low = (k, y1 = 66) => jaw.map(([x, y], i) => [lerp(x, lerp(-120, 190, i / (n - 1)), Math.abs(k) * .4), k > 0 ? lerp(y, y1, k) : lerp(y, K.lineY(sp, x) + 10, -k)]);
  r += K.mass(C([[...jaw[0], 'c'], ...jaw.slice(1, -1), [...jaw[n - 1], 'c'], [206, Y(-60)], [120, Y(-100)], [0, Y(-124)], [-100, Y(-124)], [jaw[0][0] - 6, Y(-104)]]), { ribs: [low(-.18), low(-.36), low(-.55), low(-.72)], light: '#B6F4E8', mid: '#74DAD8', dark: '#2F9FBA' });
  const l = K.lip(sp, { fade: [0, .2], n: 14 }); r += l.art + K.fringe(l.t, { grow: 1.05, len, w: 10, droop: -40, from: .34 });
  // the jaw, with two or three lines of flow that follow the smile
  const bot = [[jaw[n - 1][0] + 18, jaw[n - 1][1] + 40], [150, 62], [10, 70], [-110, 56], [jaw[0][0] - 18, jaw[0][1] + 40]];
  r += K.melt(K.mass(C([[...jaw[0], 'c'], ...jaw.slice(1, -1), [...jaw[n - 1], 'c'], ...bot]), { ribs: [low(.2), low(.42), low(.64)], light: '#BFF6E8', mid: '#58CBD1', dark: '#2590B0' }), [[jaw[0][0] - 16, 34, 56, 60]]);
  o += K.sunk(r, 44); for (const [x, y, s = 1] of cheeks) o += K.blush(x, y, 36 * s, 24 * s, .72);                                    // the blush lies in the water, the ink of the mouth over it
  o += line(jaw, 9, { taper: [.35, .35], peak: .5 }) + [[0, 1], [n - 1, -1]].map(([i, s]) => { const [x, y] = jaw[i]; return line([[x + 6 * s, y - 22], [x - 9 * s, y - 6], [x - 5 * s, y + 15]], 7.5, { taper: [.2, .2] }); }).join('');
  return o + over + (hand ? K.sunk(hand, 46) : '') + K.footFoam(p) + K.garland([[-172, Y(-132)], [-96, Y(-146)], [0, Y(-156)], [86, Y(-138)]], 14, p);
}
const LOW = [[-560, 14, 'c'], [-466, -4], [-376, -38], [-296, -82], [-230, -118], [-184, -150]];
/** Half open, the breath drawn in: it has seen the burger. */
export function gape({ p = .1, look = [.7, .55] } = {}) {
  const E = [{ x: -84, y: -248, w: 92, h: 136, rot: -6 }, { x: 0, y: -258, w: 78, h: 122, rot: 2 }], b = K.body(sweep(E, [[-560, 14, 'c'], [-456, 2], [-362, -22], [-286, -60], [-226, -112], [-184, -180]]), slope(E, [[90, -200], [160, -136]]), p), h = K.hollow(p);
  let o = b.open + K.mounds(E, { melt: 60 }) + h.art + b.close + K.shoulderFoam(p) + K.backFoam(b.S, p, { b: .64 });
  let r = K.melt(K.lip([[-100, -170, 14], [-116, -100, 22], [-108, -34, 24], [-60, 22, 22], [20, 44, 18], [110, 42, 15], [172, 14, 12], [206, -36, 6]], { fade: [0, 0], seed: 9 }).art, [[-166, -130, 66, 60], [-170, -50, 42, 60]]);
  r += K.mouth([[-64, -110], [-36, -146], [30, -164], [100, -164], [158, -146], [190, -102], [194, -50], [172, 0], [126, 26], [60, 34], [0, 26], [-46, 0], [-72, -48]], K.uvula(30, -112, .95) + soft(`<ellipse cx="60" cy="-20" rx="100" ry="36" fill="#3A0D1C" opacity=".6"/>`, 12), { roof: [[-90, -80], [-50, -160], [60, -190], [180, -160], [200, -90], [140, -112], [60, -118], [-30, -100], [-70, -60]] });
  o += K.sunk(r + K.tongue([[-24, 24], [-30, -8], [0, -36], [46, -40], [90, -28], [128, -22], [168, -22], [196, -2], [192, 24], [162, 34], [124, 24], [80, 28], [20, 36]], [[8, -8], [54, -12], [100, 0], [160, 4]]), 46);
  o += K.eyes(E, { look, pw: .4, ph: .37 });
  const l = K.lip([[-144, -148, 8], [-76, -172, 25], [10, -194, 32], [98, -200, 31], [164, -180, 25], [204, -136, 13]], { fade: [0, .24] });
  return o + l.art + K.fringe(l.t, { grow: 1, len: 34, w: 10 }) + K.garland([[-156, -176], [-90, -176], [-10, -186], [48, -204]], 14, p) + K.footFoam(p) + K.brows(E, [[-14, -10], [-16, -10]]);
}
/** The lip has slammed shut. */
export function gulp({ p = .5 } = {}) {
  const E = [{ x: -86, y: -164, w: 112, h: 90, rot: 0 }, { x: 26, y: -170, w: 97, h: 82, rot: 7 }], b = K.body(sweep(E, LOW), slope(E, [[122, -134], [190, -90]]), p);
  return shut(b, E, { p, squash: .8, up: 26, jaw: [[-160, -34], [-128, -6], [-50, 10], [50, 16], [150, 12], [214, -6]], face: { shut: 'tight' }, cheeks: [[-146, -42, 1]], over: `<g transform="translate(60 14)">${W.burst(1)}</g>`, len: 40 }) + K.brows(E, [[0, 14], [-2, 14]]);
}
/** Up it goes: the neck stretches while the lump goes down. */
export function swallow({ p = .62 } = {}) {
  const E = [{ x: -50, y: -296, w: 86, h: 128, rot: 3 }, { x: 30, y: -300, w: 73, h: 114, rot: 9 }], b = K.body(sweep(E, [[-560, 14, 'c'], [-450, 4], [-350, -16], [-262, -52], [-196, -112], [-150, -200]]), slope(E, [[98, -230], [160, -150]]), p);
  const o = shut(b, E, { p, lift: -46, squash: 1.04, jaw: [[-128, -100], [-104, -70], [-40, -52], [40, -46], [112, -58], [160, -92]], face: { shut: 'joy' }, cheeks: [[-112, -72, .9]] });
  return o + K.brows(E, [[-8, -6], [-10, -6]]);
}
/** What it has just swallowed: a hill that runs down its back. */
export function lump() { return K.melt(K.mass(C([[-78, 40], [-70, -6], [-40, -38], [4, -46], [44, -30], [70, 4], [78, 44], [0, 60]]), { ribs: [[[-56, 6], [-10, -22], [44, -8]], [[-60, 26], [-6, 2], [54, 18]]], rim: [[-68, 4], [-40, -32], [2, -42], [36, -30]], light: '#D6FBEF', mid: '#6BD6D6', dark: '#3BB6C6' }), [[0, 62, 110, 34], [-84, 40, 24, 30], [84, 44, 24, 30]]) + K.garland([[-66, -8], [-36, -42], [6, -50], [44, -36]], 10, .3, { id: 620, reps: 2, m: 7 }); }
export function chew(i, { p = .2 } = {}) {
  const E = [{ x: -72, y: i ? -206 : -194, w: i ? 94 : 100, h: i ? 116 : 104, rot: i ? 2 : -5 }, { x: 20, y: i ? -210 : -198, w: i ? 80 : 86, h: i ? 104 : 94, rot: i ? 9 : 2 }], b = K.body(sweep(E, TAIL), slope(E, [[104, -170], [180, -110]]), p);
  const J = i ? [[-134, -44], [-96, -2], [-20, 6], [60, -10], [140, -12], [206, -56]] : [[-162, -72], [-126, -26], [-54, 4], [40, 12], [120, 16], [186, -6]];
  return shut(b, E, { p, up: 42, jaw: J, face: { shut: 'joy' }, cheeks: [i ? [186, -66, .9] : [-150, -70, 1.1]] }) + K.brows(E, i ? [[-14, -8], [-8, -8]] : [[-6, -8], [-14, -8]]);
}
/** Two burgers at once: it thinks with both cheeks full, and the jaw goes from one side to the other. Without eyes: the game puts the living ones there. `look` = with eyes, for a sheet. */
export function munch(i, { p = .2, look } = {}) {
  const l = i ? 0 : 1, r = 1 - l, E = [{ x: -66, y: -250 - 6 * i, w: 90, h: 130, rot: i ? 1 : -3 }, { x: 20, y: -255 - 6 * i, w: 76, h: 116, rot: i ? 9 : 5 }], b = K.body(sweep(E, TAIL), slope(E, [[112, -190], [196, -120]]), p), h = K.hollow(p);
  // two cheeks like a hamster, the lip in between
  const ball = [[-236 - 26 * l, -50], [-216 - 24 * l, -118 - 20 * l], [-160 - 6 * l, -160 - 24 * l], [-92, -150 - 14 * l], [-20, -146], [48, -146], [118, -150 - 14 * r], [180 + 8 * r, -154 - 26 * r], [236 + 26 * r, -108 - 18 * r], [250 + 28 * r, -42], [228, 18], [160, 40], [66, 34], [-4, 38], [-92, 46], [-178, 44], [-228, 8]];
  const m = [[-30, -40], [-12, -56], [14, -34], [40, -54], [66, -34], [92, -52], [112, -38]].map(([x, y]) => [x + (i ? 30 : -22), y - 46 + (i ? -14 : 8)]), A = m[0], Z = m[m.length - 1];
  const ribs = [[-200, -150], [-236, -84], [-240, -16], [-190, 36], [-110, 44]].map(([x, y]) => [[x, y], [lerp(x, A[0], .5), lerp(y, A[1], .5) + (y < A[1] ? -24 : 22)], [lerp(x, A[0], .84), lerp(y, A[1], .84)]]).concat([[204, -154], [250, -92], [252, -20], [200, 32], [120, 38]].map(([x, y]) => [[x, y], [lerp(x, Z[0], .5), lerp(y, Z[1], .5) + (y < Z[1] ? -24 : 22)], [lerp(x, Z[0], .84), lerp(y, Z[1], .84)]])).concat([[[-60, -150], [-16, -112], [10, -76]], [[90, -152], [66, -112], [54, -76]]]);
  let o = b.open + K.mounds(E, { melt: 40 }) + h.art + b.close + K.shoulderFoam(p) + (look ? K.eyes(E, { look, pw: .36, ph: .33 }) : '');
  o += K.sunk(K.melt(K.mass(C(ball), { ribs, rim: [[-228 - 26 * l, -68], [-206 - 24 * l, -126 - 20 * l], [-156 - 6 * l, -152 - 24 * l], [-96, -142 - 14 * l]], glowAt: [-120, -110, 90, 60] }), [[-246, 8, 70, 80], [-170, 62, 120, 40]]), 44);
  o += K.blush(-172, -50, 58 + 8 * l, 40 + 6 * l, .7) + K.blush(202, -56, 54 + 8 * r, 38 + 6 * r, .7) + shine(-190 - 16 * l, -120 - 20 * l, 26, 13, -38, .85) + shine(-218 - 22 * l, -82 - 14 * l, 8, 6, 0, .8) + shine(150 + 6 * r, -130 - 24 * r, 20, 9, -20, .6);
  o += line(m, 9, { taper: [.4, .4], peak: .5 }) + [[A, 1], [Z, -1]].map(([[x, y], s]) => line([[x + 8 * s, y - 24], [x - 9 * s, y - 4], [x - 4 * s, y + 20]], 7.5, { taper: [.2, .2] })).join('');
  return o + K.footFoam(p) + K.garland([[-190, -164 - 24 * l], [-120, -172 - 12 * l], [-30, -166], [62, -166], [150, -170 - 22 * r]], 14, p) + (look ? K.brows(E, [[-10, -8], [-12, -8]]) : '');
}
/** Blissful. */
export function bliss({ p = .4, lick = true } = {}) {
  const E = [{ x: -70, y: -208, w: 98, h: 116, rot: -4 }, { x: 22, y: -213, w: 84, h: 104, rot: 5 }], b = K.body(sweep(E, TAIL), slope(E, [[104, -174], [180, -112]]), p);
  const T = K.tongue([[92, 26], [84, 4], [108, -8], [138, -26], [160, -54], [168, -84], [186, -96], [206, -80], [204, -42], [184, -8], [152, 18], [120, 32]], [[112, 10], [146, -8], [172, -40], [182, -72]]);
  return shut(b, E, { p, jaw: [[-154, -74], [-124, -26], [-60, 8], [30, 20], [120, 8], [180, -30], [206, -76]], up: 50, face: { shut: 'joy' }, cheeks: [[-152, -84, 1.1]], over: lick ? `<g transform="translate(0 -50)">${T}</g>` : '' }) + K.brows(E, [[-12, -8], [-14, -8]]);
}
/** Cheeks full, eyes wide: it holds, it holds ... */
export function full({ p = .7, wob = 0 } = {}) {
  const E = [{ x: -40, y: -312, w: 98, h: 142, rot: -4 }, { x: 54, y: -318, w: 86, h: 130, rot: 7 }];
  const b = K.body([[-560, 14, 'c'], [-450, 6], [-360, -8], [-290, -34], [-244, -78], [-220, -140], [-176, -220], [-130, -270], [-100, -326], [-86, -376], [-40, -400]], [[10, -392], [54, -400], [100, -384], [122, -320], [186, -244], [236, -150], [226, -60]], p), h = K.hollow(p); let o = b.open + h.art + b.close + K.shoulderFoam(p);
  const ball = [[-216, -120], [-190, -198], [-126, -258], [-30, -286], [70, -284], [166, -246], [232, -172], [250, -84], [212, -4], [116, 40], [-20, 50], [-140, 30], [-202, -34]], V = [142, -92];
  const ribs = [[-150, -240], [-200, -160], [-212, -80], [-180, 0], [-90, 40], [20, 48], [200, -210], [246, -110], [220, -10], [120, 40]].map(([x, y]) => [[x, y], [lerp(x, V[0], .35) - 14, lerp(y, V[1], .35) + (y < V[1] ? -26 : 24)], [lerp(x, V[0], .85), lerp(y, V[1], .85)]]);
  o += K.mounds(E, { melt: 40 }) + K.sunk(K.melt(K.mass(C(ball), { ribs, rim: [[-206, -110], [-184, -188], [-122, -248], [-40, -274]], glowAt: [-90, -170, 90, 60] }), [[-226, 0, 76, 90], [-150, 62, 120, 44]]), 44) + K.blush(-60, -70, 70, 44, .62) + K.blush(214, -120, 30, 40, .55) + shine(-128, -196, 30, 15, -42, .85) + shine(-164, -150, 9, 7, 0, .8);
  o += [[-52, -26], [-58, 8], [-42, 38], [0, -52], [38, -34], [52, 4], [36, 34], [0, 50]].map(([x, y]) => line([[V[0] + x * .42, V[1] + y * .42], [V[0] + x, V[1] + y]], 6, { color: '#1B80A2', taper: [1, .1], peak: .05 })).join('');
  o += K.mouth([[V[0] - 18, V[1] - 2], [V[0] - 8, V[1] - 18], [V[0] + 4, V[1] - 12], [V[0] + 16, V[1] - 14], [V[0] + 20, V[1] + 4], [V[0] + 8, V[1] + 18], [V[0] - 8, V[1] + 14]], '', { w: 6 });
  o += K.garland([[46, -116], [96, -140], [142, -126], [188, -142], [232, -118]], 21, p, { id: 500, reps: 2 }) + K.footFoam(p);
  return o + K.eyes(E, { look: [.35, .1], pw: .26, ph: .22 }) + K.garland([[-122, -258], [-50, -248], [40, -248], [118, -264]], 13, p) + K.brows(E, [[-18, -14], [-20, -14]]);
}
/** BUUURP, two drawings of flapping lips. The ring that flies out is a picture of its own. */
export function burp(i = 0, { p = .1 } = {}) {
  const j = i ? -1 : 1, E = [{ x: -160, y: -234 + 3 * j, w: 106, h: 94, rot: -16 }, { x: -64, y: -268 - 3 * j, w: 93, h: 87, rot: -10 }];
  const b = K.body(sweep(E, [[-560, 14, 'c'], [-490, -2], [-420, -30], [-360, -72], [-312, -122], [-270, -174]]), slope(E, [[40, -256], [120, -180], [190, -100]]), p), h = K.hollow(p);
  let o = K.wisps([[[-176, -262], [-226, -286], [-286, -296], [-344, -286], [-392, -262]], [[-150, -296], [-206, -330], [-272, -346], [-336, -340], [-384, -322]], [[-96, -318], [-150, -358], [-210, -378], [-276, -380], [-330, -366]], [[-40, -330], [-84, -368], [-136, -390], [-190, -398], [-236, -392]]].map((q, n) => q.map(([x, y], m) => [x + 4 * j * m * (n % 2 ? 1 : -1), y + 5 * j * m * (n % 2 ? -1 : 1)]))) + b.open + K.mounds(E, { melt: 40 }) + h.art + b.close + K.shoulderFoam(p) + K.backFoam(b.S, p, { b: .6 });
  const O = [160, -132], ring = (rx, ry, k = 0, rot = 14) => Array.from({ length: 20 }, (_, n) => { const a = n / 20 * Math.PI * 2, q = 1 + k * Math.sin(a * 5 + 1 + i * 2.6); return K.place([[Math.cos(a) * rx * q, Math.sin(a) * ry * q]], O[0], O[1], rot)[0]; });
  o += K.sunk(K.melt(K.mass(C([[-236, -120], [-176, -180], [-70, -214], [30, -256], [130, -306], [200, -300], [120, -120], [130, 34], [60, 52], [-60, 46], [-180, 24], [-240, -40]]), { ribs: [[[-190, -120], [-60, -156 - 5 * j], [60, -200], [160, -276]], [[-200, -60], [-60, -80 + 5 * j], [50, -92], [90, -104]], [[-180, 0], [-60, -10 - 5 * j], [40, 2], [110, 26]], [[-200, -90], [-60, -118 + 5 * j], [50, -142], [110, -174]], [[-190, -30], [-60, -44 - 5 * j], [50, -44], [96, -40]]], rim: [[-200, -160], [-90, -200], [20, -244], [120, -296]] }), [[-262, -40, 80, 110], [-150, 66, 130, 46]]), 44);
  o += K.sunk(K.mass(C(ring(120, 178, .05)), { light: '#E9FFF8', mid: '#7FDEDA', dark: '#2A9DB8' }), 50) + K.footFoam(p);
  o += K.mouth(ring(88, 140, .045), soft(`<ellipse cx="146" cy="-134" rx="52" ry="86" fill="#24070F" opacity=".95"/>`, 14) + K.uvula(136 + 7 * j, -186, 1.25), { w: 6.5 });
  o += i ? K.tongue([[104, -20], [92, -62], [126, -92], [176, -80], [214, -60], [256, -74], [288, -104], [316, -100], [320, -62], [292, -26], [250, -4], [206, 6], [158, 6]], [[124, -48], [170, -44], [214, -32], [256, -44], [292, -76]]) : K.tongue([[104, -20], [92, -62], [126, -98], [176, -94], [218, -58], [266, -46], [306, -62], [332, -48], [328, -12], [296, 10], [250, 10], [206, 8], [158, 6]], [[124, -50], [170, -50], [218, -26], [266, -16], [304, -30]]);
  const R1 = ring(122, 182, .04), R2 = ring(118, 178, .04); o += K.garland([...R1.slice(10, 20), R1[0], R1[1]], 24, p, { id: 520, reps: 2 }) + K.garland(R2.slice(2, 7), 18, p, { id: 540, reps: 1 });
  return o + K.eyes(E, { shut: 'tight' }) + K.garland([[-240, -170], [-160, -180], [-70, -212], [6, -248]], 14, p) + K.brows(E, [[-26 - 6 * j, 26, -26], [-22 + 6 * j, -10, -22]]);
}
/** No. Just no. Two drawings: the tongue flaps. */
export function bleh(i = 0, { p = .9 } = {}) {
  const E = [{ x: -76, y: -226, w: 94, h: 122, rot: -4 }, { x: 14, y: -230, w: 80, h: 110, rot: 4 }], G = { light: '#ECF9C0', mid: '#A9D873', dark: '#46A07A' };
  const b = K.body(sweep(E, TAIL), slope(E, [[98, -196], [170, -134]]), p), h = K.hollow(p); let o = b.open + K.mounds(E) + h.art + b.close + K.shoulderFoam(p) + K.backFoam(b.S, p);
  // lower lip with the corners pulled down, sick green
  let r = clip(b.hullD, soft(`<ellipse cx="-170" cy="-60" rx="80" ry="96" fill="#A9D873" opacity=".9"/><ellipse cx="-40" cy="-172" rx="150" ry="44" fill="#C5E58C" opacity=".85"/>`, 16)) + K.lip([[-96, -160, 20], [-152, -112, 26], [-164, -36, 32], [-106, 22, 30], [10, 38, 28], [130, 38, 28], [204, 12, 22], [228, -46, 10]], { fade: [0, 0], seed: 9, ...G }).art;
  r += K.mouth([[-136, -8], [-126, -66], [-80, -104], [-10, -108], [54, -120], [120, -108], [168, -68], [194, -10], [184, 14], [146, 0], [84, -8], [10, -6], [-60, 2], [-112, 14]], '', { roof: [[-140, -56], [-76, -126], [60, -136], [190, -76], [150, -62], [60, -90], [-10, -78], [-86, -72]] });
  o += K.sunk(r, 46) + K.eyes(E, i ? [{ shut: 'tight' }, { lid: .3, lidRot: -14, look: [-.3, .7], pw: .28, ph: .24, under: .2 }] : [{ lid: .5, lidRot: -14, look: [.45, .75], pw: .3, ph: .26, under: .14 }, { lid: .34, lidRot: -14, look: [-.25, .75], pw: .32, ph: .27, under: .14 }]);
  const l = K.lip([[-196, -140, 8], [-110, -150, 26], [-10, -146, 32], [84, -152, 32], [160, -122, 27], [206, -64, 20], [214, -10, 12]], { fade: [0, .26], ...G }); o += l.art + K.fringe(l.t, { grow: .95, len: 20, w: 9, from: .5 });
  o += line([[-150, -48], [-158, -8], [-136, 24]], 7.5, { taper: [.2, .2] }) + line([[200, -24], [218, 4], [206, 30]], 7.5, { taper: [.2, .2] }) + K.garland([[-172, -170], [-80, -168], [16, -176], [96, -182]], 14, p) + K.footFoam(p);
  o += i ? K.tongue([[-34, -14], [-42, -46], [0, -72], [60, -74], [114, -60], [154, -34], [196, -26], [222, -6], [212, 28], [178, 36], [138, 18], [104, 0], [60, 4], [12, 2]], [[0, -42], [50, -48], [104, -30], [150, -4], [186, 6]]) : K.tongue([[-34, -14], [-42, -46], [0, -72], [60, -72], [110, -52], [138, -14], [146, 28], [140, 66], [112, 82], [78, 70], [62, 34], [42, 8], [8, 0]], [[0, -42], [50, -46], [90, -22], [106, 14], [108, 52]]) + K.drool(150, 92, 1);
  return o + K.brows(E, i ? [[4, 10], [-6, -28]] : [[20, -26], [4, -28]]);
}
/** Hic! Everything jumps up. */
export function hic({ p = .8 } = {}) {
  const E = [{ x: -52, y: -304, w: 92, h: 142, rot: 1 }, { x: 34, y: -308, w: 79, h: 128, rot: 9 }], b = K.body(sweep(E, [[-560, 14, 'c'], [-450, 4], [-350, -16], [-262, -52], [-196, -112], [-152, -208]]), slope(E, [[100, -236], [160, -154]]), p);
  return shut(b, E, { p, lift: -42, squash: .98, jaw: [[-118, -88], [-92, -98], [-62, -72], [-28, -92], [8, -66], [44, -88], [80, -66], [116, -84], [146, -78]], face: { look: [.25, -.25], pw: .24, ph: .2 }, cheeks: [[-124, -66, .8]] }) + K.brows(E, [[-34, -12], [-36, -12]]);
}
/** Proud of itself: a row of foam white teeth, one brow up. */
export function grin({ p = .35 } = {}) {
  const E = [{ x: -70, y: -212, w: 94, h: 122, rot: -2 }, { x: 18, y: -217, w: 80, h: 110, rot: 6 }], b = K.body(sweep(E, TAIL), slope(E, [[104, -180], [180, -114]]), p);
  const UP = 44, J = [[-162, -84], [-128, -26], [-64, 6], [28, 18], [120, 4], [186, -36], [214, -88]], up = [[214, -88], [180, -66], [116, -40], [28, -30], [-60, -38], [-122, -58], [-162, -84]], d = C([[...J[0], 'c'], ...J.slice(1, -1), [...J[6], 'c'], ...up.slice(1, -1)]);
  const teeth = `<path d="${d}" fill="#FFFDF6"/>` + clip(d, blur(`<path d="${C(up, false)}" fill="none" stroke="#9FC4DA" stroke-width="16"/>`, 5) + [-116, -78, -38, 4, 46, 88, 128, 164, 194].map(x => line([[x, -90], [x + (x - 24) * .03, 24]], 3.6, { color: '#4C6C8C' })).join('')) + `<path d="${d}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`;
  return shut(b, E, { p, up: UP, jaw: J, face: [{ lid: .36, lidRot: 8, look: [.1, .35], under: .16 }, { lid: .22, lidRot: 4, look: [-.1, .3], under: .14 }], cheeks: [[-160, -46 - UP, .9]], over: `<g transform="translate(0 ${-UP})">${teeth}${K.shine(-86, -26, 8, 5, 20, .9)}</g>` }) + K.brows(E, [[8, 14], [-26, -14]]);
}
/** Pardon me: a hand before the mouth, the eyes far away. */
export function pardon({ p = .55 } = {}) {
  const E = [{ x: -70, y: -210, w: 94, h: 118, rot: -4 }, { x: 18, y: -215, w: 80, h: 106, rot: 5 }], b = K.body(sweep(E, TAIL), slope(E, [[104, -176], [180, -112]]), p);
  const hand = K.glove(132, 34, { rot: -20, palm: [[-26, -6], [-38, -46], [-30, -84], [4, -96], [36, -82], [42, -44], [26, -6]], fingers: [[[-20, -76, 17], [-34, -112, 17], [-40, -142, 15]], [[2, -84, 17], [-4, -124, 17], [-6, -158, 15]], [[24, -76, 16], [28, -114, 16], [32, -142, 14]], [[30, -50, 15], [54, -76, 14], [70, -108, 12]]], lines: [[[-12, -84], [-16, -104], [-20, -122]], [[13, -86], [13, -104], [14, -124]]] });
  return shut(b, E, { p, jaw: [[-150, -52], [-120, -22], [-60, -4], [10, -2], [80, -14], [128, -40]], face: [{ lid: .46, lidRot: -8, look: [-.7, -.1], pw: .46, ph: .42 }, { lid: .4, lidRot: -8, look: [-.7, -.1], pw: .46, ph: .42 }], cheeks: [[-140, -26, 1.2], [76, -52, 1]], hand }) + K.brows(E, [[-10, -20], [-12, -20]]);
}
