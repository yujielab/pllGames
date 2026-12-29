// shop.mjs: the rival's burger shack on the opposite pier. Plate coordinates, shop centre x 1175, deck line y 396, window about 1040-1310 x 213-378.
import * as B from './paint.mjs';
import { seaAt, SEA } from './far.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, sample, poly, lerp, clamp } = B;
const TEAL = ['#9BDAD0', '#5FBDB8', '#3A9DA0', '#2A7C86'], CREAM = ['#FFFBEA', '#F8ECD0', '#E8D8BA', '#C6BDB4'], WOOD = ['#F2D5A6', '#D9B07E', '#B98B5E', '#8E6748'], DECK = ['#F3DFB8', '#DFC096', '#BF9A72', '#93735A'], POST = ['#D9BF98', '#B4946F', '#8A6C54', '#5F4A44'], RUST = ['#F29A7E', '#DC7158', '#BE5648', '#93424A'];
const CX = 1175, DK = 396;
// the house is a little wider at the top and leans to the right, like a sailor on shore leave
export const warp = (x, y) => { const t = (DK - y) / 300, u = (x - CX) / 270; return [x + u * 16 * t + 7 * t * t + 4 * Math.sin(t * 3) * u, y + 3 * Math.sin(u * 2.4 + .5) * t]; };
const wb = (x, y, w, h, r, o = {}) => box(x, y, w, h, r, { warp, step: 60, j: 1.1, amp: .9, ...o }), wl = pts => pts.map(p => p[2] ? [...warp(p[0], p[1]), p[2]] : warp(p[0], p[1]));
const nail = (x, y, c = '#5B5560') => { const [a, b] = warp(x, y); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="1.9" fill="${c}" opacity=".7"/>`; };

// ---------- opening ----------
const N = 9, AX0 = 1006, AX1 = 1350, SW = (AX1 - AX0) / N, L = 1040, RR = 1311, BOT = 379;
const lip = x => 199 + 7 * Math.sin((x - AX0) / (AX1 - AX0) * Math.PI) + 1.6 * Math.sin(x / 31);
const scallops = (x0, x1, off = 0) => { const o = []; for (let i = 0; i < N; i++) for (let k = 0; k <= 10; k++) { const x = AX0 + SW * (i + k / 10); if (x < x0 || x > x1) continue; o.push([x, lip(x) + 7 + 13 * Math.pow(Math.sin(k / 10 * Math.PI), .62) + off]); } return o; };
const TOP = scallops(L, RR, .5), jamb = (x, y0, y1, a) => { const o = []; for (let i = 0; i <= 5; i++) o.push([x + a * Math.sin(i / 5 * Math.PI), y0 + (y1 - y0) * i / 5]); return o; };
/** The exact visible opening (path string, plate coordinates): clip the chef's lower and side parts to it, or let him lean out over rivalLedge(). */
export const RIVAL_WINDOW = poly([...TOP, ...jamb(RR, TOP[TOP.length - 1][1], BOT, 3), ...jamb(L, TOP[0][1], BOT, -3).reverse()]);

/** `lit`: seen by the light of its lamp, without the shadow of the awning (the picture for the storm). */
function interior(lit = false) {
  const r = rng(88), D = 'M1020,195H1330V390H1020Z', g = grad([[0, '#6E4438'], [.45, '#A5704A'], [1, '#6B4334']]); let o = g.def + P(D, g.fill), t = '';
  for (let i = 0; i < 10; i++) { const x = 1026 + i * 31, k = Math.abs(x + 15 - 1180) / 170; t += surf(box(x, 190, 30, 172, r, { j: .8, amp: .6 }), k < .55 ? ['#E3B07A', '#C48C5B', '#A06C48'] : ['#C28E62', '#9C6B49', '#7B5140'], { n: 9, len: 60, w: 7, dir: 90, seed: 10 + i, hi: .22, lo: .4, ew: 2.4 }); }
  o += fx('e1', t);
  // shelf with jars, a pan, a back bench: all quiet
  const jar = (x, y, w, h, c) => P(C([[x, y, 'c'], [x - 1, y - h * .7], [x + w * .22, y - h, 'c'], [x + w * .78, y - h, 'c'], [x + w + 1, y - h * .7], [x + w, y, 'c']]), c) + P(dab(x + w * .3, y - h * .5, h * .5, w * .2, r, 88), mix(c, '#FFE2AE', .5), .7);
  o += fx('e1', P(box(1050, 272, 74, 7, r), '#6B4334') + P(box(1050, 271, 74, 3, r), '#C48C5B', .8) + jar(1056, 271, 15, 23, '#8E5A3C') + jar(1077, 271, 13, 17, '#6F8078') + jar(1097, 271, 17, 27, '#A4573F') +
    P(C([[1232, 236, 'c'], [1306, 233, 'c'], [1306, 238, 'c'], [1232, 241, 'c']]), '#54342C') + P(C([[1268, 238, 'c'], [1273, 238, 'c'], [1274, 270, 'c'], [1268, 270, 'c']]), '#54342C') + P(B.C([[1271, 266], [1291, 274], [1296, 290], [1286, 306], [1270, 310], [1253, 304], [1246, 289], [1253, 273]]), '#9C5236') + P(C([[1270, 272], [1286, 279], [1289, 290], [1282, 301], [1269, 304], [1257, 299], [1252, 289], [1258, 278]]), '#C77A4C') + P(C([[1258, 288], [1262, 278], [1274, 274], [1268, 281]]), '#FFD39A', .8) +
    surf(box(1024, 352, 310, 12, r), ['#B98058', '#93613F', '#6E4637'], { n: 14, w: 6, hi: .3, seed: 2 }) + P(box(1024, 363, 310, 30, r), '#4C2E2C'));
  // lamp
  o += P(poly([[1187, 200], [1189, 200], [1190, 226], [1188, 226]]), '#3F2A2C') + glow(1189, 246, 150, 118, '#FFD88E', .75) + fx('e1', P(C([[1172, 238, 'c'], [1181, 226], [1197, 226], [1206, 238, 'c'], [1189, 241]]), '#3F6F74') + P(C([[1176, 235], [1183, 228], [1190, 227], [1183, 234]]), '#8CC4C0', .8) + P(dab(1189, 241, 18, 8, r), '#FFF6D2'));
  if (lit) return clip(RIVAL_WINDOW, o);
  o += mul(glow(1032, 310, 60, 150, '#5B3A44', .8) + glow(1322, 330, 66, 160, '#5B3A44', .75));
  const s = grad([[0, '#3A2636', .8], [.4, '#4A3040', .42], [1, '#4A3040', 0]]); o += s.def + `<rect x="1020" y="200" width="310" height="86" fill="${s.fill}"/>`;
  o += fx('e1', P(poly([[1311, 205], [1303, 216], [1304, 372], [1316, 384]]), '#7E6650', .95) + P(poly([[1040, 205], [1047, 218], [1046, 372], [1034, 384]]), '#36242E', .75));
  return clip(RIVAL_WINDOW, o);
}

// ---------- house ----------
function wall() {
  const r = rng(20), x0 = 914, x1 = 1436; let o = P(wb(x0, 140, x1 - x0, 262, r, { j: 0 }), '#2C7480'), y = 146, k = 0;
  while (y < 330) { const h = R(r, 20, 26), cut = [x0, ...(k % 3 === 0 ? [R(r, 945, 1000)] : k % 3 === 1 ? [R(r, 1360, 1400)] : []), x1];
    for (let i = 0; i < cut.length - 1; i++) { const s = r() * .2; o += surf(wb(cut[i] + (i ? 1 : 0), y, cut[i + 1] - cut[i], h + 2, r), r() < .1 ? ['#B8E3D8', '#86CDC4', '#5FB1AE', '#3D8C92'] : TEAL, { n: Math.round((cut[i + 1] - cut[i]) / 13), len: 80, w: 8, wob: 1.5, base: s, ax: .25, ay: .3, vary: .42, hi: .55, lo: .6, seed: 100 + k * 5 + i, op: [.35, .75], ew: 3 }); if (i) o += nail(cut[i] + 6, y + h * .5, '#1F5860') + nail(cut[i] - 6, y + h * .5, '#1F5860'); }
    y += h; k++; }
  // cream base boards
  let x = x0; k = 0; while (x < x1 - 5) { const w = Math.min(R(r, 24, 34), x1 - x); o += surf(wb(x, 330, w + 1, 72, r), CREAM, { n: 9, len: 50, w: 7, dir: 90, wob: 2, base: r() * .22, ax: .2, ay: .5, hi: .4, lo: .65, seed: 300 + k, ew: 3 }); o += nail(x + w / 2, 340); x += w; k++; }
  o += surf(wb(x0, 322, x1 - x0, 11, r), CREAM, { n: 30, len: 70, w: 5, ay: .5, seed: 403, lo: .6, ew: 3 }) + surf(wb(x0 - 8, 142, 19, 260, r), CREAM, { n: 26, len: 60, w: 7, dir: 90, ax: .3, ay: .3, seed: 401, ew: 3 }) + surf(wb(x1 - 11, 142, 19, 260, r), CREAM, { n: 26, len: 60, w: 7, dir: 90, base: .3, ax: .3, ay: .3, seed: 402, ew: 3 });
  const worn = (a, b, l, w, s) => dry(wl([[a, b], [a + l / 2, b + 1], [a + l, b]]), w, '#D8C8A4', { op: .6, b: 4, gap: 1.4, seed: s });
  o += worn(930, 178, 44, 8, 1) + worn(1382, 250, 40, 8, 3) + worn(940, 306, 50, 8, 4) + worn(1376, 306, 44, 9, 6);
  o += dry(wl([[916, 396], [1170, 394], [1434, 396]]), 14, '#A9BFA6', { op: .5, b: 5, gap: 1.6, seed: 9 });
  // a driftwood plank nailed on by somebody in a hurry
  const [px, py] = warp(944, 284); o += `<g transform="translate(${px} ${py}) rotate(-7)">` + P(box(-33, -8, 72, 22, r), '#1F5860', .4) + surf(box(-36, -11, 72, 21, r, { j: 2 }), WOOD, { n: 12, len: 50, w: 6, seed: 31, hi: .7, ew: 3 }) + [[-28, -4], [28, -4], [-28, 4], [28, 4]].map(([a, b]) => `<circle cx="${a}" cy="${b}" r="1.9" fill="#6B5148"/>`).join('') + '</g>';
  return o;
}
function shutter(x, w, seed, flip) {                                            // cream shutters with a little fish cut out
  const r = rng(seed), y = 214, h = 156; let o = P(wb(x + 5, y + 7, w, h, r), '#1F5860', .45) + surf(wb(x, y, w, h, r), CREAM, { n: 16, len: 70, w: 8, dir: 90, base: flip ? .22 : .02, ax: .25, ay: .3, seed, ew: 3, lo: .6 });
  for (let i = 1; i < 3; i++) o += `<path d="${C(wl([[x + w * i / 3, y + 4], [x + w * i / 3 + 1, y + h / 2], [x + w * i / 3, y + h - 4]]), false)}" fill="none" stroke="#A79C94" stroke-width="2.2" opacity=".75"/>`;
  for (const q of [y + 12, y + h - 26]) o += surf(wb(x + 2, q, w - 4, 12, r), ['#FFFDF0', '#F3E4C6', '#D9C5A5', '#B5A595'], { n: 7, w: 5, len: 40, seed: seed + q, hi: .6, lo: .7, ew: 2.6 });
  const [fx0, fy0] = warp(x + w / 2, y + 66), m = flip ? -1 : 1, d = (a, b) => [fx0 + a * m, fy0 + b];
  return o + P(C([[...d(-17, 0), 's'], d(-6, -9), d(8, -4), [...d(19, -10), 's'], d(15, 0), [...d(19, 10), 's'], d(8, 4), d(-6, 9)]), '#2C7480') + P(C([d(-15, -1), d(-5, -7), d(7, -3), d(-4, -3)]), '#174B57', .8);
}
function roof() {
  const r = rng(120), SL = ['#8FA9C0', '#6886A6', '#4C688C', '#38507A']; let o = '';
  const ridge = x => 104 + 10 * Math.sin((x - 930) / 500 * Math.PI) + 2 * Math.sin(x / 40), eave = x => 152 + 6 * Math.sin((x - 890) / 580 * Math.PI) + 1.6 * Math.sin(x / 33), X = (x, t) => lerp(CX + (x - CX) * .88 + 10, x + 6, t);
  // stovepipe with a tin hat
  o += surf(C([[1383, 116, 'c'], [1386, 74], [1390, 52, 'c'], [1408, 54, 'c'], [1405, 80], [1407, 118, 'c']]), ['#D9CFC4', '#A79C98', '#7C7480', '#565468'], { n: 10, len: 40, w: 6, dir: 90, ax: .8, ay: 0, seed: 7, ew: 3 }) + P(C([[1380, 52, 'c'], [1399, 36, 's'], [1420, 55, 'c'], [1400, 57]]), '#7C7480') + P(C([[1384, 51], [1398, 40], [1400, 48]]), '#D9CFC4', .9);
  o += P(poly([[X(892, .02), 104], [X(1462, .02), 104], [1470, 156], [886, 156]]), '#3A5478');
  for (let j = 0; j < 4; j++) { let x = 888 + (j % 2) * 12 - 8, k = 0; while (x < 1462) { const w = R(r, 22, 34), x2 = Math.min(x + w, 1466), t0 = Math.max(0, j / 4 - .06), t1 = (j + 1) / 4, Y = (q, t) => lerp(ridge(q), eave(q), t), dy = R(r, -2.5, 2.5), s = j * .1 + r() * .35;
      o += surf(C([[X(x, t0), Y(x, t0), 'c'], [X(x2 - 1, t0), Y(x2, t0), 'c'], [X(x2 - 1, t1), Y(x2, t1) - 3 + dy, 's'], [X((x + x2) / 2, t1), Y(x, t1) + 3 + dy], [X(x + 1, t1), Y(x, t1) - 3 + dy, 's']]), r() < .1 ? ['#E4C9A0', '#C4A27C', '#9C7F68', '#766270'] : SL, { n: 6, len: 24, w: 7, dir: 88, base: s * .8, ax: .15, ay: .25, seed: 1200 + k + j * 60, hi: .45, lo: .7, ew: 3 }); x += w; k++; } }
  o += surf(board([[X(890, 0) - 4, 100], [X(1180, 0), 110], [X(1462, 0) + 4, 101], [X(1462, 0) + 5, 110], [X(1180, 0), 120], [X(890, 0) - 4, 110]].filter((_, i) => i !== 1 && i !== 4), r, { amp: 1, warp: (x, y) => [x, y + 9 * Math.sin((x - 930) / 500 * Math.PI)] }), ['#C9D6DC', '#93AEC4', '#6886A6', '#4C688C'], { n: 24, len: 60, w: 5, seed: 121, ew: 3 });
  o += surf(board([[884, 152], [1474, 154], [1472, 163], [886, 161]], r, { amp: 1.2, warp: (x, y) => [x, y + 5 * Math.sin((x - 890) / 580 * Math.PI)] }), CREAM, { n: 40, len: 70, w: 5, base: .1, ay: .4, seed: 122, ew: 3, lo: .6 });
  return o;
}
function awning() {                                                             // an old sail: rust red and cream, patched, laced to a boat hook
  const r = rng(90), T0 = 1022, T1 = 1336, top = x => 156 + 2 * Math.sin(x / 50) + 4 * Math.sin((x - T0) / (T1 - T0) * Math.PI); let o = '';
  const edge = i => { const a = T0 + (T1 - T0) * i / N, b = AX0 + SW * i; return [[a, top(a)], [(a + b) / 2 + (i / N - .5) * 8, 178 + 2 * Math.sin(i * 1.7)], [b, lip(b)]]; };
  for (let i = 0; i < N; i++) { const l = edge(i), q = edge(i + 1), mx = (l[2][0] + q[2][0]) / 2, d = C([[...l[0], 'c'], [...q[0], 'c'], q[1], [...q[2], 'c'], [mx, lip(mx) + 2], [...l[2], 'c'], l[1]]), ang = Math.atan2(l[2][1] - l[0][1], l[2][0] - l[0][0]) * 180 / Math.PI;
    o += surf(d, i % 2 ? CREAM : RUST, { n: 11, len: 50, w: 9, dir: ang, wob: 4, base: .03 + i * .016, ax: .22, ay: .3, vary: .38, hi: .3, lo: .25, seed: 900 + i, ew: 3 }); }
  let fold = ''; for (const [i, w] of [[1.4, 10], [3.5, 14], [5.5, 11], [7.6, 13]]) { const l = edge(i); fold += P(C([[l[0][0], l[0][1] + 6, 'c'], [l[1][0] + w * .5, l[1][1]], [l[2][0] + w, l[2][1], 'c'], [l[2][0] - w * .4, l[2][1], 'c'], [l[1][0] - w * .1, l[1][1]]]), '#5A4A78', .38); }
  const face = poly([...Array.from({ length: 24 }, (_, i) => { const x = T0 + (T1 - T0) * i / 23; return [x, top(x)]; }), ...Array.from({ length: 24 }, (_, i) => { const x = AX1 - (AX1 - AX0) * i / 23; return [x, lip(x)]; })]);
  o += blur(fold, 2.6) + clip(face, mul(glow(1180, 158, 220, 14, '#6A6AA0', .6) + glow(1350, 200, 120, 60, '#7D86B4', .5)) + glow(1090, 178, 130, 26, '#FFFBE6', .4));
  const patch = (x, y, rot, w, h, c) => `<g transform="rotate(${rot} ${x} ${y})">` + surf(box(x - w / 2, y - h / 2, w, h, r, { j: 1.5 }), c, { n: 6, len: 24, w: 6, seed: 5 + x, hi: .5, ew: 2.4 }) + `<rect x="${x - w / 2 + 3.2}" y="${y - h / 2 + 3}" width="${w - 6.4}" height="${h - 6}" fill="none" stroke="#7A4A48" stroke-width="1.6" stroke-dasharray="3.6 3.6" stroke-linecap="round" opacity=".85"/></g>`;
  o += patch(1107, 184, 9, 26, 22, ['#BDE0D6', '#8CC6BF', '#62A6A8', '#478792']) + patch(1262, 180, -8, 22, 20, ['#FFE7B4', '#F2CB82', '#D2A663', '#A98152']);
  const V = scallops(AX0, AX1), up = []; for (let x = AX1; x >= AX0; x -= 8) up.push([x, lip(x) - 1.5]);
  o += mul(blur(P(poly([...V.map(([x, y]) => [x + 3, y + 7]), ...up]), '#3E3A68', .55), 4));
  for (let i = 0; i < N; i++) { const a = AX0 + SW * i, b = a + SW, pts = V.slice(i * 11, i * 11 + 11), u = []; for (let x = b; x >= a - .1; x -= SW / 4) u.push([x, lip(x) - 1.5]);
    o += surf(poly([...pts, ...u]), i % 2 ? CREAM : RUST, { n: 9, len: 20, w: 6, dir: 85, wob: 10, base: .1 + i * .02, ax: .35, ay: .35, seed: 95 + i, hi: .2, lo: .6, ew: 2.8 }); }
  o += dry(up.slice().reverse().map(([x, y]) => [x, y + .5]), 3.5, '#FFF7E0', { op: .85, b: 3, gap: .3, seed: 4 });
  o += surf(board([[1008, 150], [1350, 152], [1351, 160], [1007, 158]], r, { amp: 1.2, j: .8 }), WOOD, { n: 18, len: 50, w: 4, ay: .5, seed: 96, ew: 3 });
  for (let i = 0; i <= N; i++) { const x = T0 + (T1 - T0) * i / N; o += P(flat(x, 156, 17, 4, 78, r, { rag: .2 }), '#F6E6C2') + P(flat(x + 2, 157, 15, 1.4, 78, r, { rag: .2 }), '#A9875F', .7); }
  return o;
}
// The sign: a carved, once brightly painted fish. It hangs from two ropes, one of them has slipped.
export function fish(x = 1392, y = 128, rot = 9, s = 1) {
  const r = rng(66), p = (...q) => C(q), body = p([-78, 3, 's'], [-66, -14], [-34, -29], [4, -29], [36, -15], [54, -7], [74, -25, 's'], [88, -27, 's'], [81, -4], [90, 21, 's'], [75, 21, 's'], [54, 5], [30, 18], [-6, 27], [-42, 23], [-66, 14]);
  const G = ['#FFE08A', '#F3BC52', '#D9943F', '#A7683C'];
  let o = `<g transform="translate(6 8)">${blur(P(body, '#22315C', .5), 3.5)}</g>`;
  o += surf(p([-12, -26], [-2, -46], [22, -44, 's'], [26, -18]), RUST, { n: 10, len: 26, w: 6, dir: -50, seed: 3, ew: 3 }) + surf(p([-18, 22], [-8, 40], [10, 42, 's'], [12, 20]), RUST, { n: 8, len: 22, w: 6, dir: 50, base: .25, seed: 4, ew: 3 });
  o += surf(body, G, { n: 60, len: 50, w: 8, dir: (a, b) => a > 40 ? (b < -2 ? -40 : 40) : 0, base: .02, ax: .2, ay: .55, vary: .35, seed: 5, hi: .7, lo: .6, ew: 4 });
  const inner = P(p([-90, -40], [-38, -36], [-31, -12], [-38, 12], [-34, 34], [-90, 40]), '#FFF0C4', .75) + P(p([-90, 6], [-40, 14], [0, 18], [40, 8], [40, 40], [-90, 40]), '#A7683C', .28);
  let sc = ''; for (let j = 0; j < 3; j++) for (let i = 0; i < 4 - (j === 2 ? 1 : 0); i++) { const a = -18 + i * 17 + (j % 2) * 8, b = -14 + j * 13; sc += `<path d="M${a},${b - 6}Q${a + 11},${b} ${a},${b + 7}" fill="none" stroke="#A7683C" stroke-width="3" stroke-linecap="round" opacity=".7"/><path d="M${a - 2},${b - 6}Q${a + 8},${b} ${a - 2},${b + 6}" fill="none" stroke="#FFF0BE" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`; }
  o += clip(body, inner + sc + dry([[58, -4], [70, -14], [84, -24]], 14, '#A7683C', { op: .6, b: 4, gap: .4, seed: 2 }) + dry([[58, 2], [70, 10], [84, 20]], 14, '#A7683C', { op: .6, b: 4, gap: .4, seed: 3 }) + dry([[-60, 16], [-10, 21], [36, 10]], 8, '#7A4A34', { op: .4, b: 4, gap: 1, seed: 4 }));
  // round worried eye and a sulky carved mouth
  o += P(p([-52, -20], [-40, -16], [-37, -5], [-43, 5], [-54, 6], [-63, -1], [-63, -13]), '#8A5434') + P(p([-51, -18], [-42, -14], [-39, -5], [-44, 3], [-53, 4], [-61, -2], [-61, -12]), '#FFFBEA') + P(dab(-49, -4, 9, 11, r), '#2A2440') + P(dab(-51, -7, 4, 4, r), '#FFFFFF') + `<path d="M-68,-18Q-56,-30 -40,-24" fill="none" stroke="#8A5434" stroke-width="4" stroke-linecap="round"/><path d="M-77,6Q-66,5 -58,13" fill="none" stroke="#8A4A38" stroke-width="3.6" stroke-linecap="round"/>`;
  o += `<g fill="none" stroke="#8A5434" stroke-width="2.6" opacity=".7" stroke-linecap="round"><path d="M-34,-24Q-24,-2 -34,20"/></g>`;
  const eyelet = [[-30, -27], [34, -14]].map(([a, b]) => P(dab(a, b, 8, 8, r), '#5F4A44')).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${o}${eyelet}</g>`;
}
function fishRopes(x, y, rot) { const a = rot * Math.PI / 180, q = (u, v) => [x + u * Math.cos(a) - v * Math.sin(a), y + u * Math.sin(a) + v * Math.cos(a)], r = rng(5); return [[-28, -26, x - 34, 108], [32, -14, x + 26, 107]].map(([u, v, X, Y]) => { const b = q(u, v); return `<path d="M${X},${Y}L${b[0]},${b[1]}" stroke="#8E7053" stroke-width="5" fill="none" stroke-linecap="round"/><path d="M${X - .8},${Y}L${b[0] - .8},${b[1]}" stroke="#E6CEA0" stroke-width="2.6" stroke-dasharray="4 2.4" fill="none"/>` + P(dab(X, Y, 12, 10, r), '#C9AC82'); }).join(''); }

// Laid rope: dark core, fat slanting strands, each one lit on its upper left
export function ropeLine(pts, w, seed) {
  const h = w / 2, s = sample(pts, false, w * .8), r = rng(seed); let o = `<path d="${poly(s, false)}" fill="none" stroke="#80603F" stroke-width="${w * 1.04}" stroke-linecap="round"/>`, a = '', b = '';
  for (let i = 0; i < s.length; i++) { const p = s[Math.max(0, i - 1)], n = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(n[0] - p[0], n[1] - p[1]) || 1, t = [(n[0] - p[0]) / l, (n[1] - p[1]) / l], j = R(r, -.06, .06), T = ([u, v, c]) => [s[i][0] + (u + j) * w * t[0] - v * h * t[1], s[i][1] + (u + j) * w * t[1] + v * h * t[0], ...(c ? [c] : [])];
    a += P(C([[-.62, .86, 's'], [-.36, .2], [-.02, -.72], [.5, -1.04, 's'], [.76, -.7], [.42, .06], [.1, .8], [-.3, 1.04]].map(T)), mix('#EBCF9C', '#D9B27C', r())); b += `<path d="${C([[-.32, .5], [-.02, -.3], [.4, -.76]].map(T), false)}"/>`; }
  return o + a + `<g fill="none" stroke="#FFF4D2" stroke-width="${w * .13}" stroke-linecap="round" opacity=".85">${b}</g>`;
}
const post = (x, y0, y1, w, seed, o = {}) => surf(C([[x - w, y1, 'c'], [x - w * .95, (y0 + y1) / 2], [x - w + 1, y0 + 4, 's'], [x - w * .4, y0], [x + w * .5, y0], [x + w, y0 + 4, 's'], [x + w * .9, (y0 + y1) / 2], [x + w, y1, 'c']]), POST, { n: 12, len: 34, w: 6, dir: 90, ax: .75, ay: .1, base: .04, vary: .3, seed, hi: .5, lo: .5, ew: 3, ...o });
const X0 = 846, X1 = 1508, FR = 429;                                           // front corners of the deck and its front edge
function pierBack() {                                                          // the boardwalk that leads back to the village
  const r = rng(33); let o = ''; const a = [1470, 402], b = [1932, 322];
  const at = t => { const k = 1 - Math.pow(1 - t, 1.55); return [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(1, .16, k)]; };
  for (let i = 15; i >= 0; i--) { const [x, y, s] = at(i / 15.5 + .02); o += surf(board([[x - 7 * s, y], [x + 7 * s, y], [x + 7 * s, y + 52 * s], [x - 7 * s, y + 52 * s]], r, { j: .5, amp: .3 }), POST, { n: 5, len: 20, w: 4 * s + 1, dir: 90, ax: .7, seed: i, ew: 2 * s, base: .2 }) + P(dab(x + 5 * s, y + 51 * s, 44 * s, 5 * s, r), '#E7F6EE', .8) + P(dab(x + 3 * s, y + 60 * s, 26 * s, 8 * s, r), '#2F8497', .4); }
  const T = [], U = []; for (let i = 0; i <= 20; i++) { const [x, y, s] = at(i / 20); T.push([x, y - 6 * s]); U.push([x + 6 * s, y + 15 * s]); }
  o += P(poly([...U.map(([x, y], i) => [x, y + 10 * at(i / 20)[2]]), ...U.slice().reverse()]), '#7A6152');
  const top = poly([...T, ...U.slice().reverse()]); o += surf(top, DECK, { n: 60, len: 40, w: 6, dir: 28, seed: 8, ax: .1, ay: .2, hi: .4, lo: .4, ew: 2.5 });
  for (let i = 0; i < 44; i++) { const [x, y, s] = at(i / 44); o += `<path d="M${x},${y - 6 * s}L${x + 6 * s},${y + 15 * s}" stroke="#8E6A50" stroke-width="${2 * s}" opacity=".7"/>`; }
  for (let i = 9; i >= 0; i--) { const [x, y, s] = at(i / 10 + .06); o += post(x + 6 * s, y - 32 * s, y + 13 * s, 5.5 * s, 50 + i, { ew: 2 * s, w: 4 * s + 1 }); }
  return o;
}
function deckTop() {
  const r = rng(200), vy = 40, X = (u, y) => CX + u * (y - vy) / (FR - vy); let o = P(poly([[X(-331, 386), 386], [X(331, 386), 386], [X1, FR + 1], [X0, FR + 1]]), '#6C5247'), u = -331, k = 0;
  while (u < 329) { const w = Math.min(R(r, 24, 36), 331 - u), a = u + .8, b = u + w - .8, y0 = 386 + R(r, -1, 1), y1 = FR + R(r, -1.5, 2); o += surf(board([[X(a, y0), y0], [X(b, y0), y0], [X(b, y1), y1], [X(a, y1), y1]], r, { j: .7, amp: .6, step: 30 }), r() < .14 ? ['#E3DCCB', '#CBC1AF', '#ABA091', '#84786E'] : DECK, { n: 9, len: 36, w: 6, dir: Math.atan2(389, (a + b) / 2) * 180 / Math.PI, wob: 2, base: r() * .24, ax: .08, ay: .3, hi: .4, lo: .5, seed: 700 + k, ew: 2.6 }); u += w; k++; }
  return o;
}
function deckFront(wet) {
  const r = rng(210); let o = mul(blur(P(poly([[X0 + 4, FR + 8], [X1 - 4, FR + 8], [X1 + 10, 486], [X0 + 10, 486]]), '#1E5676', .75), 6)) + P(poly([[X0 + 6, FR + 6], [X1 - 6, FR + 6], [X1 - 12, 455], [X0 + 12, 455]]), '#1F5A72', .75);
  for (const [x, w, y1] of [[914, 8, 452], [1040, 8, 450], [1168, 8, 452], [1296, 8, 450], [1424, 8, 452]]) o += surf(board([[x - w, FR], [x + w, FR], [x + w, y1], [x - w, y1]], r), ['#8A705E', '#6A5450', '#4C4050', '#393650'], { n: 6, len: 20, w: 5, dir: 90, ax: .7, seed: x, ew: 2 });
  // cross braces
  o += [[866, 976], [1168, 1060], [1186, 1290], [1488, 1378]].map(([a, b]) => `<path d="M${a},444L${b},472" stroke="#5F4A48" stroke-width="8" opacity=".9"/><path d="M${a},442L${b},470" stroke="#8A6C58" stroke-width="3" opacity=".9"/>`).join('');
  for (const [x, w] of [[862, 12], [978, 11], [1106, 11], [1236, 11], [1364, 11], [1492, 12]]) o += surf(board([[x - w, FR], [x + w, FR], [x + w + 1, 486], [x - w - 1, 486]], r), POST, { n: 12, len: 30, w: 6, dir: 90, ax: .75, ay: .15, base: .1, seed: x, ew: 3, lo: .5 }) + dry([[x - w * .6, 474], [x + w * .8, 476]], 12, '#5E8C74', { op: .75, b: 5, gap: .3, seed: x }) + (wet ? '' :
    P(dab(x + 5, 485, 66, 7, r), '#E9F8F0', .9) + P(dab(x - 4, 490, 44, 4, r), '#E9F8F0', .7) + P(dab(x + 6, 497, 34, 8, r), '#226D87', .45) + P(dab(x + 2, 508, 24, 6, r), '#226D87', .3));
  let x = X0 - 4, k = 0; while (x < X1) { const l = Math.min(R(r, 150, 230), X1 + 4 - x); o += surf(board([[x + .6, FR - 2], [x + l - .6, FR - 2], [x + l - .6, FR + 14], [x + .6, FR + 13]], r, { j: 1, amp: 1.1 }), WOOD, { n: 16, len: 60, w: 5, base: .12, ax: .05, ay: .6, seed: 220 + k, hi: .85, lo: .65, ew: 3 }) + [x + 8, x + l - 8].map(q => `<circle cx="${q}" cy="${FR + 6}" r="2.2" fill="#5F4A44"/>`).join(''); x += l; k++; }
  return o;
}
const crate = (w, h, s) => { const r = rng(s); let q = P(box(-w / 2, -h, w, h, r), '#5E463E'); for (let i = 0; i < 3; i++) q += surf(box(-w / 2 - 1, -h + 1 + i * h / 3, w + 2, h / 3 - 3, r, { j: 1 }), WOOD, { n: 7, len: 34, w: 5, seed: s + i, base: .08, ew: 2.4 }); for (const a of [-w / 2 - 2, w / 2 - 7]) q += surf(box(a, -h - 2, 9, h + 3, r, { j: 1 }), ['#F6DEB2', '#DDB889', '#BB9068', '#8A664C'], { n: 5, len: 30, w: 5, dir: 90, seed: s + 9, hi: .6, ew: 2.4, base: a > 0 ? .25 : 0 }); return q; };
const put = (x, y, rot, body, s = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${body}</g>`;
function bucket(s = 1) { const r = rng(12), d = C([[-17, -26, 'c'], [17, -26, 'c'], [13, 0, 's'], [0, 3], [-13, 0, 's']]); return surf(d, RUST, { n: 10, len: 24, w: 6, dir: 86, ax: .7, ay: .1, seed: 3, ew: 2.6 }) + `<path d="M-15.5,-15Q0,-11 15.5,-15" stroke="#FFF3DC" stroke-width="4" fill="none" opacity=".9"/>` + P(C([[-17, -26], [0, -31], [17, -26], [0, -21]]), '#7A3440') + `<path d="M-17,-26Q0,-31.5 17,-26" stroke="#FFD9C4" stroke-width="2.4" fill="none"/><path d="M-17,-26C-20,-46 14,-50 17,-27" stroke="#6E6A7C" stroke-width="2.6" fill="none"/>`; }
function chair() { const r = rng(21), leg = (a, b, c, d, w = 7) => surf(board([[a, b], [a + w, b], [c + w, d], [c, d]], r, { j: .8, amp: .4 }), CREAM, { n: 6, len: 26, w: 4, dir: 90, ax: .5, seed: a + 60, ew: 2.4 });
  return leg(20, -20, 25, 14) + leg(-24, -22, -27, 14) + leg(-22, -80, -24, -18) + leg(12, -78, 13, -18) + [-72, -56, -40].map((y, i) => surf(box(-20, y, 38, 9, r, { j: 1 }), RUST, { n: 6, len: 26, w: 4, seed: 70 + i, ew: 2.2, base: i * .1 })).join('') + surf(board([[-28, -24], [24, -24], [32, -12], [-32, -12]], r, { j: 1 }), RUST, { n: 9, len: 34, w: 5, seed: 75, ew: 2.6, base: 0, ay: .2 }) + surf(board([[-32, -13], [32, -13], [31, -6], [-31, -6]], r, { j: .6 }), CREAM, { n: 8, len: 34, w: 4, seed: 76, ew: 2.2, base: .2 }); }
function net() {                                                               // fishing net hung over the right corner, with cork floats
  const r = rng(140), T = [[1384, 262], [1410, 282], [1440, 268], [1476, 312], [1500, 352]], B0 = [[1382, 386], [1406, 396], [1440, 392], [1482, 402], [1512, 396]]; const a = sample(T, false, 11), b = sample(B0, false, 11), n = 13, m = 8, G = [];
  for (let j = 0; j <= m; j++) { G.push([]); for (let i = 0; i <= n; i++) { const p = a[Math.round(i / n * (a.length - 1))], q = b[Math.round(i / n * (b.length - 1))], t = j / m; G[j].push([lerp(p[0], q[0], t) + 5 * Math.sin(t * 5 + i), lerp(p[1], q[1], t) + 7 * Math.sin(i / n * Math.PI * 3) * t]); } }
  let o = '', d = ''; for (let j = 0; j < m; j++) for (let i = 0; i <= n; i++) { if ((i + j) % 2) continue; for (const e of [-1, 1]) { const q = G[j + 1][i + e]; if (q) { const p = G[j][i]; d += `M${p[0].toFixed(1)},${p[1].toFixed(1)}Q${((p[0] + q[0]) / 2).toFixed(1)},${((p[1] + q[1]) / 2 + 3).toFixed(1)} ${q[0].toFixed(1)},${q[1].toFixed(1)}`; } } }
  o += mul(blur(P(poly([...T.map(p => [p[0] + 5, p[1] + 6]), ...B0.slice().reverse()]), '#2C5F74', .35), 5)) + `<path d="${d}" fill="none" stroke="#6B5A54" stroke-width="2.6" opacity=".75" transform="translate(1 1.6)"/><path d="${d}" fill="none" stroke="#EAD9B0" stroke-width="1.9"/>` + ropeLine(T, 6, 4);
  for (const t of [.06, .24, .42, .6, .78, .94]) { const p = a[Math.round(t * (a.length - 1))]; o += P(dab(p[0] + 1, p[1] + 3, 19, 14, r), '#7A3440') + P(dab(p[0], p[1], 18, 13, r), '#E58058') + P(dab(p[0] - 3, p[1] - 3, 9, 5, r), '#FFD2B4', .9); }
  return o;
}

// ---------- flood ----------
// 0: dry deck, water at the posts. .35: the first tongues run over the planks. .5: deck awash. 1: up to the window sill.
export const floodLine = f => f < .35 ? lerp(472, 428, f / .35) : lerp(398, 379, (f - .35) / .65);
function floodWater(f) {
  if (f < .02) return '';
  const r = rng(77), y = floodLine(f), over = f >= .35, a0 = over ? X0 - 64 : X0 - 40, a1 = over ? X1 + 60 : X1 + 40, e = x => { const q = clamp(Math.min(x - a0, a1 - x) / 90); return y + (1 - q) * (1 - q) * 34 + 2.2 * Math.sin(x / 23 + f * 6) + 1.6 * Math.sin(x / 9.5); };
  const top = []; for (let x = a0; x <= a1; x += 7) top.push([x, e(x)]);
  const bot = 516, d = poly([...top, [a1, bot], [a0, bot]]), k = over ? lerp(.8, .97, (f - .35) / .65) : .86;
  const g = grad([[0, '#8FE0DC'], [.16, '#58C4CC'], [.5, '#36A7BB'], [1, '#2B92AB']]), mx = grad([[0, '#000'], [.09, '#fff'], [.91, '#fff'], [1, '#000']], 0, 0, 1, 0), my = grad([[0, '#fff'], [.66, '#fff'], [1, '#000']]);
  const id = B.uid('fm'), id2 = B.uid('fn'); let s = '', l = '';
  for (let i = 0; i < 90; i++) { const u = Math.pow(r(), 1.1), yy = y + 6 + u * (bot - y - 6), x = R(r, a0, a1); s += P(flat(x, yy, 60 + u * 130, 5 + u * 14, R(r, -1.4, 1.4), r, { rag: 1.4, taper: .4 }), tone(['#A9EAE2', '#5EC8CE', '#36A7BB', '#1F86A4'], u * .7 + R(r, -.2, .35)), .55); }
  for (let i = 0; i < 60; i++) { const u = Math.pow(r(), 1.1), yy = y + 8 + u * (bot - y - 10), x = R(r, a0, a1); l += P(dab(x, yy, R(r, 16, 50) * (.6 + u), R(r, 2, 4) * (.7 + u * .7), r), r() < .72 ? '#F4FCF4' : '#1F7E9C', R(r, .5, .85)); }
  let o = `${mx.def}${my.def}<mask id="${id}" maskUnits="userSpaceOnUse" x="${a0}" y="300" width="${a1 - a0}" height="230"><rect x="${a0}" y="300" width="${a1 - a0}" height="230" fill="${mx.fill}"/></mask><mask id="${id2}" maskUnits="userSpaceOnUse" x="${a0}" y="${y - 20}" width="${a1 - a0}" height="${bot - y + 20}"><rect x="${a0}" y="${y - 20}" width="${a1 - a0}" height="${bot - y + 20}" fill="${my.fill}"/></mask>`;
  o += `<g mask="url(#${id})"><g mask="url(#${id2})">${g.def}<g opacity="${k}">${fx('e1', P(d, g.fill))}</g>${clip(d, fx('silkH', s) + fx('e1', l))}</g></g>`;
  // foam where the water meets the wall and runs round the posts
  return o + foamLine(Array.from({ length: 60 }, (_, i) => { const x = lerp(a0 + 30, a1 - 66, i / 59); return [x, e(x)]; }), over ? 7 : 5, 5);
}
// Painted foam: a string of puffs with one common cool shade. pts = [x, y, radius]
export function foam(pts, seed = 1, { shade = '#8CC9D6', body = '#F2FBF6', hi = '#FFFFFF', under = '' } = {}) {
  const r = rng(seed); let a = '', b = under, c = '';
  for (const [x, y, q] of pts) { const e = (k, dx, dy) => { const o = [], n = 8, ph = r() * 6; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + ph, j = R(r, .88, 1.1); o.push([x + dx * q + Math.cos(t) * q * k * 1.12 * j, y + dy * q + Math.sin(t) * q * k * .92 * j]); } return C(o); }; a += e(1.1, .16, .3); b += e(1, 0, 0); if (q > 2.6) c += e(.5, -.26, -.3); }
  return fx('e1', P(a, shade) + P(b, body)) + P(c, hi, .95);
}
// A foam edge along a line: thin ribbon, clumps of big and small puffs, lace hanging off the lower side.
export function foamLine(line, k = 7, seed = 1, o = {}) {
  const r = rng(seed), s = sample(line, false, 5), n = s.length, P1 = []; let up = [], dn = [], lace = '', next = 0;
  const amp = i => .35 + .65 * Math.pow(Math.abs(Math.sin(i * .047 + seed) * Math.sin(i * .019 + seed * 2)), .6), end = i => clamp(Math.min(i, n - 1 - i) / (n * .06));
  for (let i = 0; i < n; i++) { const a = amp(i) * end(i); up.push([s[i][0], s[i][1] - k * .45 * a - .6]); dn.push([s[i][0], s[i][1] + k * (.5 + .35 * Math.sin(i * .5 + Math.sin(i * .21) * 2)) * a + .8]); if (i >= next) { const q = k * R(r, .45, 1.15) * a; if (q > 1.6) P1.push([s[i][0], s[i][1] - q * .15, q]); next = i + Math.max(1, q * R(r, .16, .5)); if (r() < .3) lace += P(dab(s[i][0] + R(r, -8, 8), s[i][1] + k * R(r, 1.2, 2.6), k * R(r, 2, 5), k * R(r, .25, .5), r), '#F2FBF6', .75); } }
  const rib = poly([...up, ...dn.reverse()]); return fx('e1', lace) + foam(P1, seed, { ...o, under: rib });
}
function floaters(f) {
  if (f < .3) return '';
  const u = clamp((f - .3) / .7), y = floodLine(Math.max(f, .36)), r = rng(31), ring = (x, yy, w) => P(dab(x + 3, yy + 6, w * 1.25, 9, r), '#1B6E8C', .5) + foamLine(Array.from({ length: 7 }, (_, i) => [x - w * .58 + i * w * 1.16 / 6, yy + 3.5 * Math.sin(i / 6 * Math.PI)]), 5.5, x % 17);
  const cut = (x, yy, rot, body) => clip(`M${x - 90},${yy - 140}H${x + 90}V${yy}H${x - 90}Z`, put(x, yy + 8, rot, body));
  const yc = y + 36 - u * 3, yb = y + 17, yk = y + 32;
  return fx('e1', cut(1376, yk, 14, crate(50, 38, 7))) + ring(1376, yk, 58) + fx('e1', cut(1290, yb, -13, bucket())) + ring(1290, yb, 40) + fx('e1', cut(1466, yc, 17, chair())) + ring(1466, yc, 78);
}

/** The opposite pier with the rival's shack. flood 0..1. Needs defs() once in the picture. */
export function rivalShop({ flood = 0 } = {}) {
  const f = clamp(flood), r = rng(1), W0 = wb(906, 140, 538, 262, rng(1), { j: 0 }); let o = fx('e1', pierBack()) + fx('e1', deckTop() + deckFront(f > .3));
  o += mul(blur(P(poly([[912, 392], [1440, 392], [1500, 408], [1506, 420], [1300, 416], [960, 414], [925, 408]]), '#5F6496', .6), 4));
  o += fx('e1', wall()) + clip(W0, mul(blur(P(poly([[880, 140], [1470, 140], [1472, 178], [1200, 184], [880, 176]]), '#3E5A92', .5) + P(poly([[1010, 180], [1372, 180], [1376, 240], [1010, 226]]), '#3E5A92', .5), 5) + glow(1500, 400, 330, 200, '#6F8FB4', .5)) + glow(930, 200, 190, 170, '#FFF1C4', .5));
  o += fx('e1', shutter(976, 52, 501) + shutter(1324, 52, 502, 1) + surf(wb(1028, 200, 15, 190, r), CREAM, { n: 14, len: 50, w: 5, dir: 90, seed: 81, ew: 3 }) + surf(wb(1310, 200, 14, 190, r), CREAM, { n: 14, len: 50, w: 5, dir: 90, base: .25, seed: 82, ew: 3 }));
  o += interior() + fx('e1', roof()) + fx('e1', awning()) + fx('e1', fishRopes(1412, 144, 9) + fish(1412, 144, 9, .92));
  o += fx('e1', brackets()) + ledgeArt();
  // things on the deck
  const dry0 = f < .3, sh = (x, y, w) => mul(blur(P(dab(x + 8, y, w, 11, r), '#5F6496', .6), 3));
  o += fx('e1', net()) + sh(944, 406, 66) + fx('e1', (dry0 ? '' : '') + put(944, 408, 1, crate(48, 40, 3)) + (dry0 ? put(938, 367, -4, crate(40, 32, 7)) + put(1016, 412, 0, bucket(), .9) : ''));
  o += fx('e1', post(859, 358, 428, 11, 61) + post(1496, 356, 428, 11, 62) + ropeLine([[851, 380], [860, 384], [868, 380]], 8, 1) + ropeLine([[1488, 378], [1497, 382], [1505, 378]], 8, 2));
  return `<g>${o}${floodWater(f)}${floaters(f)}</g>`;
}
const brackets = () => mul(blur(P(poly([[1016, 384], [1344, 384], [1350, 398], [1022, 398]]), '#5A5C80', .6), 3));
const ledgeArt = () => { const r = rng(140), x0 = 1012, x1 = 1342; return fx('e1', surf(board([[x0 + 9, 370], [x1 - 9, 371], [x1, 380], [x0, 379]], r, { j: .8, amp: .7 }), ['#FFECC8', '#F6D6A6', '#E0B783', '#C3935F'], { n: 26, len: 80, w: 5, wob: 1, base: .02, ax: .3, ay: .1, seed: 141, hi: .4, lo: 0, ew: 3 }) + surf(board([[x0, 378], [x1, 379], [x1 - 1, 393], [x0 + 1, 392]], r, { j: 1.2, amp: 1.2, step: 44 }), WOOD, { n: 30, len: 80, w: 6, wob: 1.5, base: .1, ax: .25, ay: .45, seed: 142, hi: .8, lo: .65, ew: 3.4 }) + dry([[1024, 385], [1170, 387], [1330, 385]], 8, '#7A4F38', { op: .45, b: 4, gap: 1, seed: 5 })); };
/** The counter ledge as a loose piece, drawn over a chef who stands behind it. */
export const rivalLedge = () => ledgeArt();
/** The single pieces, for the flood stages in flood.mjs. */
export const parts = { pierBack, deckTop, deckFront, wall, shutter, interior, roof, awning, fishRopes, brackets, ledgeArt, net, put, crate, bucket, chair, post, wb, X0, X1, FR, CREAM, WOOD, RUST, POST, TEAL };
