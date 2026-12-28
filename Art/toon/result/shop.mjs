// shop.mjs: the old bait shack. Everything passes through warp(), so the whole house leans and bulges a little.
import * as B from './spaint.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, sample, poly } = B;
export const warp = (x, y) => { const t = (y - 60) / 840, u = (x - 770) / 470; return [x + u * 15 * Math.sin(t * Math.PI) - 9 * (1 - t), y + 5 * Math.sin(u * 2.3 + .4) + 2.5 * Math.sin(x / 97)]; };
const wb = (x, y, w, h, r, o = {}) => box(x, y, w, h, r, { warp, step: 80, ...o });
const wl = pts => pts.map(p => p[2] ? [...warp(p[0], p[1]), p[2]] : warp(p[0], p[1]));
const WHITE = ['#FFFBEE', '#F6F0E0', '#E6E4DA', '#C9D2D6'], BLUE = ['#A6CBD8', '#80B3CA', '#5F99B8', '#477F9F'], TRIM = ['#8FBBD2', '#6A9FC1', '#4F87AE', '#3D6D94'], WOOD = ['#EBCFA2', '#D3AC7C', '#B58A5F', '#8E6748'], DARKW = ['#CFA070', '#AC7B50', '#875C3E', '#5F4033'];
const nail = (x, y, c = '#6F6A70') => { const [a, b] = warp(x, y); return `<circle cx="${a.toFixed(1)}" cy="${b.toFixed(1)}" r="2.5" fill="${c}" opacity=".7"/>`; };

// ---------- opening ----------
const N = 11, AX0 = 672, AX1 = 1242, SW = (AX1 - AX0) / N;                      // awning: number of stripes, lower edge
const lip = x => 296 + 9 * Math.sin((x - AX0) / (AX1 - AX0) * Math.PI) + 2.4 * Math.sin(x / 41);   // front fold of the awning, sagging a little
const scallops = (x0, x1, off = 0) => { const o = []; for (let i = 0; i < N; i++) for (let k = 0; k <= 10; k++) { const x = AX0 + SW * (i + k / 10); if (x < x0 || x > x1) continue; o.push([x, lip(x) + 13 + 22 * Math.pow(Math.sin(k / 10 * Math.PI), .62) + off]); } return o; };
const L = [719, 1191], BOT = 690;
const side = (x, y0, y1, amp, k) => { const o = []; for (let i = 0; i <= 6; i++) { const y = y0 + (y1 - y0) * i / 6; o.push([x + amp * Math.sin(i / 6 * Math.PI) + k * Math.sin(i * 2.1), y]); } return o; };
const TOP = scallops(L[0], L[1], 1);
// The exact visible opening: follows the scallops at the top, the bowed jambs at the sides and the ledge at the bottom.
export const WINDOW = poly([...TOP, ...side(L[1], TOP[TOP.length - 1][1], BOT, 4, .8), ...side(L[0], TOP[0][1], BOT, -4, .8).reverse()]);

function interior() {
  const r = rng(88), D = `M700,300H1215V705H700Z`;
  const g = grad([[0, '#7A5040'], [.4, '#B0805A'], [.75, '#93644A'], [1, '#684438']]);
  let o = g.def + P(D, g.fill);
  // tiles, quietly
  let t = ''; for (let j = 0; j < 6; j++) for (let i = -1; i < 11; i++) { const x = 716 + i * 47, y = 334 + j * 45, k = Math.hypot((x - 940) / 290, (y - 440) / 190); const q = k * .85 + R(r, -.1, .1); t += P(box(x + 1.5, y + 1.5, 43.5, 41.5, r, { j: 1, amp: .5 }), tone(['#F6DFB4', '#DFBE92', '#B58D6C', '#8A6453'], q), .7); if (q < .75) t += P(flat(x + 13, y + 9, 17, 4, -8, r), '#FFF0CC', .5 - q * .5); }
  o += fx('e1', t) + fx('silkH', strokes(D, (x, y, q) => tone(['#E8C08A', '#B88760', '#7C5243'], Math.hypot((x - 940) / 300, (y - 440) / 230) + R(q, -.15, .15)), { n: 60, len: 130, w: 30, op: [.12, .34], seed: 4, wob: 14 }));
  // back bench and shelf, only silhouettes
  o += fx('e1', surf(box(690, 604, 540, 26, r, { amp: 2 }), ['#B98058', '#93613F', '#6E4637'], { n: 24, w: 9, hi: .35, seed: 2 }) + P(box(690, 630, 540, 80, r), '#573730') + strokes('M690,632H1230V710H690Z', () => r() < .5 ? '#6B4437' : '#4B2F2C', { n: 26, len: 90, w: 18, dir: 90, seed: 3, op: [.3, .6] }) +
    surf(box(736, 440, 128, 12, r), ['#A8724C', '#80543C', '#5E3D33'], { n: 8, w: 6, hi: .3, seed: 6 }) + jar(756, 440, 26, 38, '#C99A62', 1) + jar(790, 440, 22, 28, '#8F9C90', 2) + jar(820, 440, 28, 44, '#B5734F', 3));
  // rail with the copper pan
  const pan = `<g transform="rotate(5 1128 392)">` + P(C([[1124, 384, 'c'], [1132, 384, 'c'], [1133, 446, 'c'], [1123, 446, 'c']]), '#6B3A2C') + P(C([[1128, 440], [1162, 452], [1172, 484], [1158, 514], [1128, 524], [1098, 514], [1084, 484], [1094, 452]]), '#B4613A') + P(C([[1128, 450], [1154, 459], [1162, 484], [1151, 508], [1128, 515], [1105, 508], [1094, 484], [1102, 459]]), '#D98652') + P(C([[1102, 476], [1110, 460], [1130, 453], [1142, 457], [1122, 466], [1111, 484]]), '#FFD9A0', .85) + P(C([[1158, 484], [1150, 505], [1130, 513], [1112, 509], [1134, 503], [1148, 486]]), '#8F452F', .7) + `</g>`;
  o += fx('e1', P(C([[1040, 380, 'c'], [1120, 385], [1212, 381, 'c'], [1212, 387, 'c'], [1120, 391], [1040, 386, 'c']]), '#53332C') + pan + P(C([[1066, 384, 'c'], [1071, 384, 'c'], [1072, 436, 'c'], [1067, 436, 'c']]), '#6B4636') + P(C([[1056, 434, 'c'], [1083, 434, 'c'], [1080, 450], [1069, 456], [1058, 449]]), '#8A6350') + P(C([[1059, 437, 'c'], [1070, 437, 'c'], [1064, 448]]), '#C89F78', .8));
  // warm lamp light from inside, cool shade under the awning and at the jambs
  o += glow(945, 450, 270, 190, '#FFD08A', .5) + mul(glow(700, 520, 110, 330, '#5B3A44', .85) + glow(1212, 560, 120, 330, '#5B3A44', .8) + glow(955, 700, 420, 90, '#4A2F38', .7));
  const s = grad([[0, '#3E2A3A', .85], [.35, '#4A3040', .5], [1, '#4A3040', 0]]);
  o += s.def + `<rect x="690" y="300" width="540" height="150" fill="${s.fill}"/>`;
  // jamb thickness on the right catches a little sun
  o += fx('e1', P(poly([[1191, 310], [1177, 330], [1178, 676], [1196, 690]]), '#7E6A62', .9) + P(poly([[719, 310], [731, 334], [730, 676], [714, 690]]), '#3F2C34', .75) + dry([[1184, 372], [1186, 520], [1186, 668]], 9, '#D9B68E', { op: .55, b: 4, seed: 7 }));
  return clip(WINDOW, o);
}
const jar = (x, y, w, h, c, s) => { const r = rng(s + 50); return P(C([[x, y, 'c'], [x - 1, y - h * .7], [x + w * .22, y - h, 'c'], [x + w * .78, y - h, 'c'], [x + w + 1, y - h * .7], [x + w, y, 'c']]), mix(c, '#5F3F38', .35)) + P(dab(x + w * .3, y - h * .5, h * .5, w * .2, r, 88), mix(c, '#FFE2AE', .45), .7); };

// ---------- walls ----------
function wall() {
  const r = rng(20); let o = '';
  const x0 = 306, x1 = 1262; o += P(wb(x0, 30, x1 - x0, 872, r, { j: 0 }), '#B9C3C8');
  let y = 34, k = 0;
  while (y < 744) { const h = R(r, 33, 41), cut = [x0, ...(k % 3 === 0 ? [R(r, 380, 470)] : k % 3 === 1 ? [R(r, 660, 700)] : []), x1]; const s = r() * .22;
    for (let i = 0; i < cut.length - 1; i++) { if (cut[i] > 720 && cut[i + 1] < 1190) continue; o += surf(wb(cut[i] + (i ? 1.5 : 0), y, cut[i + 1] - cut[i] - (i ? 1.5 : 0), h + 3, r, { j: 1.3, amp: 1.2, step: 110 }), WHITE, { n: Math.round((cut[i + 1] - cut[i]) / 24), len: 120, w: 11, wob: 1.5, base: s, ax: .22, ay: .32, vary: .42, hi: .6, lo: .5, ew: 4.5, seed: 100 + k * 5 + i, op: [.35, .75] });
      if (i) o += nail(cut[i] + 9, y + h * .5) + nail(cut[i] - 9, y + h * .5); }
    y += h; k++; }
  // worn paint: bare wood shows through in a few places
  const worn = (x, y, l, w, s) => dry(wl([[x, y], [x + l / 2, y + 1], [x + l, y]]), w, '#BF9B78', { op: .55, b: 4, gap: 1.4, seed: s });
  o += worn(338, 262, 90, 12, 1) + worn(405, 700, 80, 14, 2) + worn(330, 640, 70, 10, 3) + worn(1216, 250, 34, 12, 4) + worn(560, 226, 100, 10, 5) + worn(345, 420, 50, 8, 6) + worn(1214, 640, 34, 12, 8);
  // patched planks, nailed on by somebody in a hurry
  const patch = (x, y, w, h, rot, ramp, s) => { const [a, b] = warp(x + w / 2, y + h / 2), q = rng(s), d = box(-w / 2, -h / 2, w, h, q, { j: 3, amp: 1.5 }); return `<g transform="translate(${a} ${b}) rotate(${rot})">` + P(box(-w / 2 + 4, -h / 2 + 6, w, h, q, { j: 2 }), '#7E8FA5', .45) + surf(d, ramp, { n: 16, len: 80, w: 8, wob: 2, seed: s, hi: .7, lo: .5, vary: .5 }) + dry([[-w * .42, 1], [0, -h * .12], [w * .4, h * .06]], h * .5, mix(ramp[3], '#5B4033', .3), { op: .4, b: 4, seed: s }) + [[-1, -1], [-1, 1], [1, -1], [1, 1]].map(([i, j]) => `<circle cx="${i * (w / 2 - 10)}" cy="${j * (h / 2 - 9)}" r="2.8" fill="#6B5148"/>`).join('') + `</g>`; };
  o += patch(318, 318, 132, 40, -4, WOOD, 31) + patch(524, 176, 124, 37, 3, ['#F2DEBA', '#E0C096', '#C6A078', '#A47E5E'], 32) + patch(1202, 196, 52, 36, -6, WOOD, 33);
  // sea-blue base boards
  let x = x0; k = 0; while (x < x1 - 8) { const w = Math.min(R(r, 42, 56), x1 - x), s = r(); o += surf(wb(x, 742, w + 1, 160, r, { j: 1.5 }), s < .16 ? ['#A5CBDA', '#83B4CD', '#619CBF', '#4B82A8'] : BLUE, { n: 14, len: 90, w: 10, dir: 90, wob: 2, base: .02 + s * .2, ax: .15, ay: .45, hi: .4, lo: .65, seed: 300 + k, ew: 4 }); o += nail(x + w / 2, 758, '#2E5478'); x += w; k++; }
  o += dry(wl([[310, 892], [700, 890], [1258, 893]]), 20, '#D9D7C4', { op: .5, b: 5, gap: 2, seed: 9 }) + dry(wl([[500, 862], [900, 868], [1250, 860]]), 40, '#A9CEDB', { op: .3, b: 5, gap: 3, seed: 10 });
  // corner boards and the rail between white and blue
  o += surf(wb(296, 30, 30, 874, r), TRIM, { n: 40, len: 80, w: 9, dir: 90, ax: .2, ay: .4, seed: 401 }) + surf(wb(1236, 30, 30, 874, r), TRIM, { n: 40, len: 80, w: 9, dir: 90, base: .25, ax: .3, ay: .35, seed: 402 }) + surf(wb(326, 730, 910, 17, r, { amp: 1.6 }), WHITE, { n: 44, len: 90, w: 6, base: .1, ay: .5, seed: 403, lo: .6 });
  return o;
}
function door() {
  const r = rng(60), X = 500, Y = 330, w = 144, h = 572; let o = '';
  o += surf(wb(X - 22, Y - 24, w + 44, h + 26, r), WHITE, { n: 40, len: 90, w: 9, dir: 90, ax: .4, ay: .3, seed: 61, base: .02 }) + P(wb(X - 3, Y - 3, w + 6, h + 6, r), '#2F5272');
  const AQ = ['#AFD6D2', '#8FC2C3', '#71A9B1', '#558896'];
  for (let i = 0; i < 4; i++) for (const [a, b] of [[Y, 296], [Y + 300, 270]]) o += surf(wb(X + 1 + i * w / 4, a, w / 4 - 1, b, r, { j: 1 }), AQ, { n: 12, len: 90, w: 9, dir: 90, base: .05 + r() * .15, ax: .15, ay: .35, seed: 620 + i * 3 + (a | 0), hi: .35, lo: .5, ew: 3.5 });
  o += surf(wb(X + 2, Y + 292, w - 4, 15, r), AQ, { n: 10, w: 6, base: .0, seed: 64, hi: .7 }) + surf(wb(X + 4, Y + 536, w - 8, 22, r), AQ, { n: 10, w: 7, seed: 65, base: .1 });
  const [px, py] = warp(X + w / 2, Y + 112);
  const e = (k, dx = 0, dy = 0) => { const q = []; for (let i = 0; i < 10; i++) { const a = i / 10 * Math.PI * 2; q.push([px + dx + Math.cos(a) * k * (1 + .02 * Math.sin(i * 5)), py + dy + Math.sin(a) * k]); } return C(q); };
  o += P(e(47, 4, 6), '#2E6072', .5) + P(e(46), '#D8A95A') + P(e(45, -2, -2), '#F3D28A') + P(e(41, 1, 1), '#B98542') + P(e(36), '#5A7F8E') + clip(e(36), P(e(36, 7, 9), '#7FA7AE') + P(flat(px - 10, py - 6, 74, 13, -48, r), '#E9F4EC', .75) + P(flat(px + 12, py + 8, 60, 6, -48, r), '#E9F4EC', .55)) + [0, 1, 2, 3, 4, 5].map(i => `<circle cx="${px + Math.cos(i * 1.047 + .3) * 41}" cy="${py + Math.sin(i * 1.047 + .3) * 41}" r="2.6" fill="#8C6134"/>`).join('');
  const [hx, hy] = warp(X + w - 20, Y + 340); o += P(dab(hx + 2, hy + 4, 15, 15, r), '#2E6072', .5) + P(dab(hx, hy, 15, 15, r), '#D8A24C') + P(dab(hx - 2, hy - 3, 7, 5, r), '#FFE7A8');
  o += surf(box(X - 28, 899, w + 56, 20, r, { j: 2 }), WOOD, { n: 14, w: 7, seed: 66 });
  return o;
}
function lifebuoy(cx, cy, k) {
  const r = rng(71), ring = (a, b, k0) => { const o = [], n = 26; for (let i = 0; i <= n; i++) { const q = a + (b - a) * i / n; o.push([cx + Math.cos(q) * k * 1.0, cy + Math.sin(q) * k * 1.03]); } for (let i = n; i >= 0; i--) { const q = a + (b - a) * i / n; o.push([cx + Math.cos(q) * k0, cy + Math.sin(q) * k0 * 1.03]); } return poly(o); };
  const full = ring(0, Math.PI * 1.9999, k * .52); let o = `<g transform="translate(7 10)">${P(full, '#7E8FA5', .5)}</g>` + dry([[cx - 30, cy - k + 6], [cx + 2, cy - k - 34], [cx + 32, cy - k + 6]], 7, '#A98A62', { op: 1, b: 4, gap: .1 }) + P(full, '#FBF4E2');
  for (let i = 0; i < 4; i++) o += P(ring(i * Math.PI / 2 + .52, i * Math.PI / 2 + 1.02, k * .52), '#E98770');
  const g = grad([[0, '#FFFDF0', .75], [.45, '#FFFDF0', 0], [.6, '#8C93B4', 0], [1, '#7C86AC', .6]], 0, 0, 1, 1); o += g.def + P(full, g.fill) + `<path d="${full}" fill="none" stroke="#8C93B4" stroke-width="3" opacity=".25"/>`;
  return o + P(dab(cx, cy - k - 32, 9, 9, r), '#7A6B66');
}
function trim() {                                                            // blue frame round the opening
  const r = rng(80);
  return surf(board([[694, 292], [730, 292], [728, 706], [692, 706]], r, { j: 1 }), TRIM, { n: 24, len: 80, w: 9, dir: 90, ax: .2, ay: .3, seed: 81 }) + surf(board([[1178, 292], [1217, 292], [1220, 706], [1180, 706]], r, { j: 1 }), TRIM, { n: 24, len: 80, w: 9, dir: 90, base: .2, ax: .2, ay: .3, seed: 82 });
}
function awning() {
  const r = rng(90), T0 = 712, T1 = 1204, top = x => 184 + 3 * Math.sin(x / 70) + 4 * Math.sin((x - T0) / 492 * Math.PI); let o = '';
  const cream = ['#FFFAEA', '#F6EDDA', '#E3DDD2', '#BFC5D0'], blue = ['#86B8D8', '#5E9BC9', '#4681B4', '#345F94'];
  const edge = i => { const a = T0 + (T1 - T0) * i / N, b = AX0 + SW * i, bow = (i / N - .5) * 10; return [[a, top(a)], [(a + b) / 2 + bow, 236 + 3 * Math.sin(i)], [b, lip(b)]]; };
  for (let i = 0; i < N; i++) { const l = edge(i), q = edge(i + 1), mx = (l[2][0] + q[2][0]) / 2, d = C([[...l[0], 'c'], [...q[0], 'c'], q[1], [...q[2], 'c'], [mx, lip(mx) + 3], [...l[2], 'c'], l[1]]);
    const ramp = i % 2 ? blue : cream, ang = Math.atan2(l[2][1] - l[0][1], l[2][0] - l[0][0]) * 180 / Math.PI;
    o += surf(d, ramp, { n: 14, len: 90, w: 12, dir: ang, wob: 3, base: .04 + i * .012, ax: .22, ay: .3, vary: .35, hi: i % 2 ? .25 : .4, lo: .25, seed: 900 + i, ew: 4 }); }
  // folds of the slack cloth, one square patch
  let fold = ''; for (const [i, w] of [[1.5, 18], [3.6, 24], [5.4, 18], [7.5, 26], [9.4, 20]]) { const l = edge(i); fold += P(C([[l[0][0], l[0][1] + 14, 'c'], [l[1][0] + w * .5, l[1][1]], [l[2][0] + w, l[2][1], 'c'], [l[2][0] - w * .4, l[2][1], 'c'], [l[1][0] - w * .1, l[1][1]]]), '#44598C', .36); }
  o += blur(fold, 4);
  const face = poly([...Array.from({ length: 30 }, (_, i) => { const x = T0 + (T1 - T0) * i / 29; return [x, top(x)]; }), ...Array.from({ length: 30 }, (_, i) => { const x = AX1 - (AX1 - AX0) * i / 29; return [x, lip(x)]; })]);
  const band = (y, h, c, op) => { const p = []; for (let i = 0; i <= 12; i++) p.push([660 + 50 * i, y + 8 * Math.sin(i / 12 * Math.PI)]); return `<path d="${C(p, false)}" fill="none" stroke="${c}" stroke-width="${h}" opacity="${op}"/>`; };
  o += clip(face, mul(blur(band(188, 16, '#6A79AE', .55) + band(292, 26, '#7D86B4', .5), 6, [640, 150, 640, 200]) + glow(1240, 280, 210, 120, '#7D86B4', .5)) + blur(band(236, 26, '#FFFBE6', .34), 9, [640, 180, 640, 130]));
  const p = `<g transform="rotate(7 838 250)">` + surf(box(817, 230, 44, 38, r, { j: 2 }), ['#FFF0CB', '#F3D9A4', '#D9B982', '#B8966A'], { n: 8, len: 40, w: 9, seed: 5, hi: .5 }) + `<path d="M822,236L856,235L856,263L823,264Z" fill="none" stroke="#B5705A" stroke-width="2.6" stroke-dasharray="6 6" stroke-linecap="round"/></g>`;
  o += p;
  // valance
  const V = scallops(AX0, AX1), up = []; for (let x = AX1; x >= AX0; x -= 12) up.push([x, lip(x) - 2]);
  const cor = ['#FFB39C', '#F28C76', '#DE715E', '#B85652'];
  o += mul(blur(P(poly([...V.map(([x, y]) => [x + 5, y + 9]), ...up]), '#4C4A78', .5), 5));
  const vd = poly([...V, ...up]);
  o += surf(vd, cor, { n: 54, len: 40, w: 9, dir: 80, wob: 14, base: .05, ax: .4, ay: .35, seed: 95, hi: 0, lo: .55, ew: 4 });
  for (let i = 0; i < N; i++) { const x = AX0 + SW * i; if (i) o += dry([[x, lip(x) + 1], [x, lip(x) + 13]], 4, '#94424A', { op: .7, b: 2, gap: .1 }); o += P(dab(x + SW * .36, lip(x) + 9, SW * .5, 6, r, -3), '#FFD5C0', .6); }
  o += dry(up.slice().reverse().map(([x, y]) => [x, y + 1]), 5, '#FFF7E0', { op: .8, b: 3, gap: .3, seed: 4 });
  // batten that holds the cloth
  o += surf(board([[704, 172], [1212, 174], [1213, 189], [703, 187]], r, { amp: 1.6 }), WOOD, { n: 24, len: 70, w: 6, ay: .5, seed: 96 });
  return o;
}
function sign() {
  const r = rng(110), c = [955, 116]; let o = '';
  const w = 446, h = 92, d = board([[c[0] - w / 2, c[1] - h / 2], [c[0] + w / 2, c[1] - h / 2 + 3], [c[0] + w / 2 - 5, c[1] + h / 2], [c[0] - w / 2 + 6, c[1] + h / 2 - 2]], r, { j: 3, amp: 2.2, step: 70 });
  const rope = (x, x2) => P(poly([[x - 4, 40], [x + 5, 40], [x2 + 5, 78], [x2 - 5, 78]]), '#A08058') + P(poly([[x - 4, 40], [x + 1, 40], [x2 + 1, 78], [x2 - 5, 78]]), '#E0C598') + P(dab(x2, 76, 17, 12, r), '#D3B384');
  o += `<g transform="translate(8 12)">${blur(P(d, '#5C6488', .5), 5)}</g>` + rope(782, 776) + rope(1130, 1136);
  o += surf(d, DARKW, { n: 60, len: 110, w: 9, base: .05, ax: .25, ay: .4, seed: 111, hi: .6, ew: 5 });
  const e = (k, y0, y1) => [[c[0] - w / 2 + k, y0], [c[0] + w / 2 - k, y0 + 2], [c[0] + w / 2 - k - 3, y1], [c[0] - w / 2 + k + 3, y1]];
  for (const [y0, y1, b, s] of [[c[1] - 35, c[1] - 1, 0, 1], [c[1] + .5, c[1] + 34, .12, 2]]) o += surf(board(e(12, y0, y1), r, { j: 1.4, amp: 1.2 }), ['#FFF2D2', '#F4DFB6', '#E3C594', '#C9A173'], { n: 34, len: 130, w: 10, wob: 1.5, base: b, ax: .25, ay: .3, vary: .4, seed: 113 + s, hi: .5, lo: .35, ew: 3.5 }) + dry([[c[0] - 200, (y0 + y1) / 2 - 4], [c[0], (y0 + y1) / 2 + 2], [c[0] + 200, (y0 + y1) / 2]], 24, '#BF976B', { op: .38, b: 5, gap: 1.6, seed: s });
  for (const [x, y] of [[-1, -1], [1, -1], [-1, 1], [1, 1]]) o += P(dab(c[0] + x * 208, c[1] + y * 32, 8, 8, r), '#7C5A48') + P(dab(c[0] + x * 208 - 1, c[1] + y * 32 - 2, 4, 3, r), '#FFEBC4', .8);
  return `<g transform="rotate(-1.1 ${c[0]} ${c[1]})">${o}</g>`;
}
function roof() {
  const r = rng(120); let o = ''; const SL = ['#A9BECB', '#8AA5B8', '#6C88A0', '#536C88'], y = x => 22 - 7 * (x - 790) / 540 + 8 * Math.sin((x - 250) / 1080 * Math.PI) + 2.5 * Math.sin(x / 60);
  o += P(poly([[250, -10], [1330, -10], [1322, 30], [262, 30]]), '#5B7490');
  for (const [row, dy] of [[0, -26], [1, 0]]) { let x = 246 + row * 14; let k = 0; while (x < 1318) { const w = Math.min(R(r, 34, 52), 1326 - x), b = y(x) + dy + R(r, -4, 4), s = r() * .4; o += surf(C([[x, -40, 'c'], [x + w - 2, -40, 'c'], [x + w - 2, b - 4, 's'], [x + w * .5, b + 5], [x + 1, b - 3, 's']]), r() < .1 ? ['#D8CBB4', '#B9AB99', '#978C84', '#766E70'] : SL, { n: 7, len: 40, w: 9, dir: 90, base: s, ax: .2, ay: .2, seed: 1200 + k + row * 60, hi: .4, lo: .7, ew: 4 }); x += w; k++; } }
  o += surf(board([[270, 32], [1308, 35], [1306, 50], [272, 47]], r, { amp: 2, warp: (x, q) => [x, q - 7 * (x - 790) / 540 + 6 * Math.sin((x - 250) / 1080 * Math.PI)] }), TRIM, { n: 50, len: 90, w: 6, base: .1, ay: .4, seed: 121 });
  return o;
}
function bell() {
  const r = rng(130), x = 1318, y = 392; let o = '';
  o += P(C([[1251, 350, 'c'], [1270, 351, 'c'], [1269, 424, 'c'], [1252, 423, 'c']]), '#5B6E86') + P(C([[1253, 352, 'c'], [1259, 352, 'c'], [1258, 420, 'c'], [1254, 420, 'c']]), '#90A6B8') +
    P(C([[1262, 360, 'c'], [1290, 353], [1322, 362], [1329, 372, 's'], [1322, 378], [1312, 371], [1290, 363], [1262, 370, 'c']]), '#5B6E86') + P(C([[1262, 414, 'c'], [1282, 396], [1296, 361, 'c'], [1304, 363, 'c'], [1290, 402], [1262, 422, 'c']]), '#5B6E86') + dry([[1266, 362], [1292, 356], [1318, 363]], 3, '#A9BBC8', { op: .8, b: 2, gap: .2 }) + P(dab(x, y - 14, 12, 18, r), '#B98744');
  const d = C([[x - 11, y - 8], [x, y - 14], [x + 11, y - 8], [x + 17, y + 12], [x + 20, y + 32], [x + 31, y + 46, 's'], [x + 24, y + 51], [x, y + 54], [x - 24, y + 51], [x - 31, y + 46, 's'], [x - 20, y + 32], [x - 17, y + 12]]);
  o += P(dab(x + 1, y + 58, 14, 14, r), '#8E6034') + surf(d, ['#FBE3A0', '#E9BF69', '#C6914A', '#8F6038'], { n: 16, len: 40, w: 8, dir: 80, ax: .75, ay: .12, vary: .2, base: .05, seed: 131, hi: .5, lo: .4 }) + P(C([[x - 9, y - 4], [x - 4, y - 3], [x - 9, y + 26], [x - 15, y + 34], [x - 13, y + 10]]), '#FFF8DC', .85) + dry([[x - 25, y + 44], [x, y + 47], [x + 25, y + 44]], 4, '#8F6038', { op: .7, b: 2, gap: .1 });
  o += dry([[x + 1, y + 62], [x + 4, y + 84], [x + 1, y + 104]], 5, '#C9AC82', { op: 1, b: 3, gap: .08 }) + P(dab(x + 1, y + 108, 9, 13, r), '#E98770');
  return o;
}
// ---------- counter ledge ----------
function ledgeArt(alone) {
  const r = rng(140), x0 = 668, x1 = 1246, W2 = ['#F0CD9A', '#D6A874', '#B27F52', '#80573E']; let o = '';
  const br = x => surf(C([[x - 13, 734, 'c'], [x + 13, 734, 'c'], [x + 12, 768], [x + 7, 800, 's'], [x - 6, 802, 's'], [x - 11, 770]]), TRIM, { n: 10, len: 40, w: 8, dir: 90, base: .1, seed: x, hi: .5, lo: .6 });
  if (!alone) o += mul(blur(P(poly([[x0 + 10, 730], [x1 + 14, 730], [x1 + 18, 768], [x0 + 26, 764]]), '#42557F', .6), 7)) + br(730) + br(1190) + br(960);
  o += surf(board([[x0 + 14, 684], [x1 - 14, 685], [x1, 705], [x0, 704]], r, { j: 1.5, amp: 1.2 }), ['#FFE9C2', '#F0CF9E', '#DDB37F', '#C3935F'], { n: 46, len: 130, w: 6, wob: 1, base: .02, ax: .3, ay: .1, seed: 141, hi: .4, lo: 0 });
  o += surf(board([[x0, 700], [x1, 702], [x1 - 2, 738], [x0 + 3, 736]], r, { j: 2, amp: 2.2, step: 60 }), W2, { n: 60, len: 130, w: 9, wob: 1.5, base: .08, ax: .25, ay: .45, seed: 142, hi: .75, lo: .6, ew: 5 });
  o += dry([[690, 716], [900, 721], [1100, 716], [1230, 720]], 18, '#7A4F38', { op: .42, b: 5, gap: 1, seed: 5 }) + dry([[684, 692], [950, 695], [1226, 693]], 10, '#B98A5C', { op: .45, b: 3, gap: 1.4, seed: 6 });
  o += P(C([[1040, 714], [1056, 710], [1072, 716], [1058, 724], [1042, 721]]), '#7A4F38', .5) + P(C([[1049, 716], [1057, 714], [1064, 717], [1056, 720]]), '#5C3A30', .6) + P(poly([[800, 705], [812, 704], [808, 713]]), '#80573E', .8);
  return o;
}
// alone = true: only the wooden shelf, with the paper grain of the plate, to lay over a cook. Brackets and cast shadow stay in the plate.
export const ledge = (alone = false) => fx('e1', ledgeArt(alone)) + (alone ? clip(poly([[684, 687], [1231, 688], [1244, 706], [1242, 736], [672, 734], [670, 705]]), B.paper(660, 676, 600, 70)) : '');

export function shop({ sign: hasSign = true } = {}) {
  const r = rng(150); let o = '';
  const W0 = wb(296, 30, 970, 874, rng(1), { j: 0 });
  o += fx('e1', wall());
  o += fx('silkH', clip(poly([[326, 60], [1232, 60], [1232, 738], [326, 738]].map(p => warp(...p))), strokes(W0, (x, y, q) => q() < .5 + (x - 700) / 1400 ? (q() < .5 ? '#C9D6E2' : '#D9DDE2') : '#FFE9C4', { n: 90, len: 170, w: 24, wob: 5, op: [.16, .42], seed: 151, area: [330, 60, 1230, 730] })));
  o += fx('e1', `<g transform="rotate(-.9 572 900)">${door()}</g>` + lifebuoy(394, 520, 52));
  // light and shade on the front: eave shadow, awning shadow, cool lower right
  const eave = []; for (let x = 296; x <= 1268; x += 40) eave.push([x, 82 + 8 * Math.sin((x - 250) / 1080 * Math.PI) + R(r, -3, 3)]);
  let sh = P(poly([[296, 30], [1268, 30], ...eave.reverse()]), '#7C88B4', .62) + P(poly([[700, 200], [1262, 200], [1266, 372], [1218, 366], [690, 352]]), '#7C88B4', .5);
  o += clip(W0, mul(blur(sh, 6) + glow(1330, 900, 620, 520, '#9FB4CC', .5) + glow(700, 930, 700, 90, '#6B7FA6', .5)) + glow(330, 260, 460, 440, '#FFF1C4', .55));
  o += fx('e1', trim()) + interior() + (hasSign ? fx('e1', sign()) : fx('e1', brackets())) + fx('e1', awning()) + fx('e1', roof()) + fx('e1', bell());
  return o;
}

// where the roof sign used to be: two torn chains and a paler patch of paint
function brackets() { const r = rng(501); let o = P(box(800, 96, 330, 56, r, { j: 6, amp: 3 }), '#FFFDF2', .5) + dry([[806, 104], [960, 100], [1124, 106]], 14, '#FFFDF2', { op: .6, b: 4 });
  for (const [x, n, q] of [[782, 3, 4], [1138, 4, -5]]) for (let i = 0; i < n; i++) o += `<ellipse cx="${x + i * q}" cy="${62 + i * 17}" rx="${i % 2 ? 3.5 : 7}" ry="10" fill="none" stroke="#6F6A70" stroke-width="4.5"/>`; return o; }
