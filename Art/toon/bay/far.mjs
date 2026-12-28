// far.mjs: late-morning sky, cumulus, far hills with lighthouse and houses, sea from the horizon (y 318) to y 580. Brushes from the pier plate (toon/set).
import * as B from './paint.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, box, cloud } = B;
export const W = 2350, H = 1080, HZ = 318, END = 580;

let XL = 0;                                                                     // left edge; the game plate starts 92 units further left than the picture
function sky() {
  const g = grad([[0, '#6DB9DA'], [.35, '#93CFE2'], [.68, '#C6E6E6'], [.9, '#F0EFDB'], [1, '#FCE7C8']]), ramp = ['#62B2D8', '#7FC5DF', '#A6D8E5', '#CDE8E5', '#EEEEDC', '#FBE8CB'], d = `M${XL},0H${W}V${HZ + 8}H${XL}Z`;
  const band = (seed, n, len, w, op, v) => strokes(d, (x, y, r) => tone(ramp, y / HZ * .98 + R(r, -v, v)), { n, len, w, op, wob: 6, seed, area: [XL - 60, 0, W + 60, HZ + 4], dir: (x, y) => -4 + 6 * Math.sin(x / 420 + y / 110), rag: 1.2 });
  return g.def + P(d, g.fill) + fx('silkH', band(5, 110, 400, 46, [.25, .6], .15)) + fx('e1', band(8, 70, 260, 34, [.16, .4], .18)) + fx('dryH', band(6, 70, 260, 26, [.2, .5], .18));
}
const sun = () => glow(230, -80, 980, 540, '#FFFBEE', .95) + glow(300, HZ, 700, 170, '#FFE9CC', .55) + glow(1500, HZ, 700, 110, '#FFEBCB', .5);
export const CLOUD = {};                                        // lobes of the big clouds, filled by clouds(); cloudSprite() draws one alone
function clouds(drift = true) {
  const big = [[.62, -1.12, .5], [-.2, -1.16, .74], [1.02, -.66, .62], [-.98, -.6, .6], [-1.32, -.16, .5], [1.55, -.2, .56], [.3, -.5, .92], [-1.95, .2, .42], [2.2, .22, .44], [-.62, .02, .8], [1, .12, .74], [-1.35, .34, .56], [-2.5, .42, .24], [.2, .42, .66]];
  const tall = [[.3, -1.35, .52], [-.3, -.98, .66], [.78, -.8, .5], [1.05, -.2, .56], [-.95, -.1, .52], [.12, -.38, .86], [-1.45, .3, .34], [1.6, .3, .36], [-.55, .28, .6], [.72, .3, .56]];
  const low = [[-.55, -.5, .56], [.4, -.42, .44], [-1.25, -.12, .46], [1.1, -.14, .54], [-1.95, .16, .3], [1.9, .14, .34], [-.05, .05, .74], [2.45, .3, .18]];
  Object.assign(CLOUD, { big, tall, low });
  const bank = (x, y, s, seed, op) => cloud(x, y, s, low, { seed, op, light: '#FFF6E2', mid: '#F2F0E2', shade: '#CFE0E2', deep: '#C3D9DE', base: .5 });
  let o = bank(1560, 272, 34, 21, .7) + bank(1120, 262, 40, 27, .6) + bank(2160, 268, 36, 23, .7) + bank(60, 270, 40, 24, .8) + bank(560, 276, 30, 25, .7);
  if (drift) o += cloud(200, 178, 62, tall, { seed: 31, op: .95 }) + cloud(2230, 196, 62, big, { seed: 33 }) + cloud(1600, 178, 78, big, { seed: 32 }) + cloud(790, 178, 70, big, { seed: 40 }) + cloud(1930, 84, 44, low, { seed: 35, op: .85 }) + cloud(470, 70, 46, low, { seed: 36, op: .85 });
  const r = rng(77); let w = ''; for (const [x, y, l] of [[1400, 96, 200], [1930, 214, 240], [2130, 60, 180], [480, 200, 180], [1000, 92, 200]]) for (let i = 0; i < 5; i++) w += P(flat(x + R(r, -60, 60), y + R(r, -9, 9), l * R(r, .5, 1), R(r, 5, 11), R(r, -4, 3), r, { rag: 2 }), '#FFFBEE', .34);
  return o + fx('dryH', w);
}
export function house(x, y, w, h, wall, roof, seed) {
  const r = rng(seed), a = w * R(r, .42, .55), k = R(r, -2, 2), rise = a * R(r, .75, 1), p = (...q) => C(q.map(v => [...v, 'c']));
  const gb = [x + a / 2 + k, y - h - rise], e = [x + w + k, y - h + 1], top = [x + w - a * .32 + k, y - h - rise + 1.5];
  return P(p([x + a - 1 + k * .6, y - h], [e[0] - 2, e[1]], [x + w, y], [x + a, y]), mix(wall, '#9DB0C4', .35)) + P(p([x + k * .6, y - h], gb, [x + a + k * .6, y - h], [x + a, y], [x, y]), wall) +
    P(p([gb[0] - 1, gb[1] - 2], top, [e[0] + 3, e[1] + 2], [x + a + 1 + k * .6, y - h + 3]), roof) + P(p([gb[0], gb[1] - 3], [gb[0] - 1.5, gb[1] + 2.5], [x - 3 + k * .6, y - h + 3], [x - 4 + k * .6, y - h]), mix(roof, '#FFF0DC', .35)) +
    (seed % 2 ? P(p([top[0] - 9, top[1] - 6], [top[0] - 4, top[1] - 6], [top[0] - 4, top[1] + 3], [top[0] - 9, top[1] + 3]), '#D9B7A2') : '') +
    P(dab(x + a * .5, y - h * .6, a * .34, h * .34, r), '#6F95AB', .95) + P(box(x + a + (w - a) * .25, y - h * .7, (w - a) * .22, h * .36, r, { j: .3, amp: 0 }), '#6286A0', .9) + P(box(x + a + (w - a) * .62, y - h * .66, (w - a) * .22, h * .64, r, { j: .3, amp: 0 }), mix(roof, '#6A5A72', .35), .8);
}
export function lighthouse(x, y, s = 1) {
  const r = rng(3), h = 118 * s, half = t => (15.5 - 6.6 * t - 2.2 * Math.sin(t * Math.PI)) * s, lean = t => 4 * t * t * s, pt = (t, q) => [x + lean(t) + q * half(t), y - h * t];
  const body = [...[0, .25, .5, .75, 1].map(t => pt(t, -1)), ...[1, .75, .5, .25, 0].map(t => pt(t, 1))].map((p, i) => i % 5 === 0 || i % 5 === 4 ? [...p, 'c'] : p), D = C(body);
  const ring = (a, b) => { const o = []; for (let i = 0; i <= 6; i++) { const q = -1 + i / 3; o.push([pt(a, q)[0], pt(a, q)[1] + 3 * (1 - q * q)]); } for (let i = 6; i >= 0; i--) { const q = -1 + i / 3; o.push([pt(b, q)[0], pt(b, q)[1] + 3 * (1 - q * q)]); } return B.poly(o); };
  const sh = grad([[0, '#fff', .5], [.35, '#fff', 0], [.55, '#7F9CB8', 0], [1, '#7F9CB8', .6]], 0, 0, 1, 0), tx = x + lean(1), ty = y - h;
  return P(D, '#FCF6E8') + P(ring(.2, .42), '#EC7F68') + P(ring(.62, .82), '#EC7F68') + sh.def + P(D, sh.fill) + P(box(x - 4, y - 20, 8, 19, r, { j: .5, amp: 0 }), '#6E93AB') + P(dab(x + 1, y - 62, 5, 8, r), '#6E93AB') +
    P(C([[tx - 13, ty + 2, 'c'], [tx - 12, ty - 4, 'c'], [tx + 12, ty - 5, 'c'], [tx + 13, ty + 1, 'c'], [tx, ty + 4]]), '#5F87A3') + P(box(tx - 6.5, ty - 19, 13, 15, r, { j: .5, amp: 0 }), '#FFE9AE') + P(box(tx - 1, ty - 19, 2, 15, r, { j: .2, amp: 0 }), '#8FA9B4') + P(C([[tx - 10, ty - 18, 'c'], [tx - 6, ty - 26], [tx, ty - 31, 's'], [tx + 6, ty - 26], [tx + 10, ty - 18, 'c'], [tx, ty - 16]]), '#E2745D') + P(dab(tx, ty - 33, 5, 6, r), '#E2745D') + glow(tx, ty - 11, 40, 32, '#FFF2C4', .7);
}
function shore() {
  const Z = HZ + 4;
  const hill = (pts, ramp, seed, o = {}) => { const top = pts.slice(1, -1), sl = x => { let i = 0; while (i < top.length - 2 && x > top[i + 1][0]) i++; const a = top[i], b = top[i + 1]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI * .8; };
    return surf(C(pts), ramp, { n: 70, len: 80, w: 12, dir: x => sl(x), wob: 10, seed, ax: .1, ay: .65, vary: .5, base: .05, hi: .4, lo: 0, ew: 4, ...o }); };
  const BL = ['#CFE1DC', '#B8D6D8', '#A6CBD4'];
  let o = fx('e1', hill([[1360, Z, 'c'], [1470, 294], [1580, 268], [1690, 252], [1810, 262], [1930, 236], [2060, 250], [2200, 226], [2400, 244], [2400, Z, 'c']], BL, 41, { op: [.25, .5] }) + hill([[XL - 50, Z, 'c'], [XL - 50, 272], [90, 258], [240, 274], [380, 262], [520, 286], [640, 306], [700, Z, 'c']], BL, 47, { op: [.25, .5] }));
  const G = ['#DDEAB8', '#BCDAA8', '#9ECAA4', '#86B9A8'], N = ['#E6EBB2', '#C6DD9E', '#A3CB93', '#83B393'];
  o += fx('e2', hill([[430, Z, 'c'], [560, 294], [680, 280], [790, 274], [880, 282], [1000, 298], [1130, Z, 'c']], G, 42) + hill([[1380, Z, 'c'], [1500, 292], [1620, 274], [1750, 262], [1880, 278], [2020, 262], [2170, 274], [2290, 258], [2400, 268], [2400, Z, 'c']], G, 44) + hill([[XL - 50, Z, 'c'], [XL - 50, 286], [80, 292], [190, 304], [300, Z, 'c']], G, 45, { n: 30 }));
  o += fx('e2', hill([[590, Z, 'c'], [680, 303], [760, 294], [840, 295], [930, 305], [1040, Z, 'c']], N, 43, { ay: .5, n: 40 }) + hill([[1590, Z, 'c'], [1690, 302], [1800, 296], [1930, 302], [2080, 290], [2230, 300], [2400, 292], [2400, Z, 'c']], N, 46, { ay: .5 }));
  const r = rng(9), T = ['#CBE29F', '#98C489', '#7BAE8E']; let t = '';
  const wood = (x0, x1, y0, y1, n, s) => { const q = Array.from({ length: n }, () => [R(r, x0, x1), R(r, y0, y1), s * R(r, .7, 1.45)]); for (const [x, y, k] of q) t += P(dab(x + k * .2, y + k * .3, k * 2.4, k * 1.9, r), T[2]); for (const [x, y, k] of q) t += P(dab(x - k * .1, y - k * .05, k * 1.8, k * 1.35, r), T[1], .8); for (const [x, y, k] of q) if (r() < .75) t += P(dab(x - k * .35, y - k * .35, k * 1.1, k * .6, r, -20), T[0], .75); };
  wood(690, 740, 284, 296, 9, 7); wood(856, 905, 286, 298, 9, 7); wood(610, 650, 294, 304, 6, 6); wood(1530, 1580, 284, 298, 8, 7); wood(1700, 1760, 268, 288, 10, 8); wood(1850, 1900, 282, 296, 9, 7); wood(2090, 2150, 270, 288, 11, 8); wood(2270, 2340, 266, 286, 11, 8); wood(10, 70, 286, 298, 8, 7);
  const hs = [[744, 306, 25, 20, '#FBF1DD', '#DE826B', 1], [846, 307, 22, 25, '#E4EDEA', '#7AA2BC', 2], [876, 309, 27, 18, '#F9E7C0', '#D98A78', 3], [656, 310, 22, 17, '#F7EBDC', '#7AA2BC', 9], [1502, 308, 25, 21, '#FBF1DD', '#DE826B', 11], [1624, 309, 26, 21, '#F9E7C0', '#7AA2BC', 6], [1664, 307, 22, 27, '#FBF2E0', '#DE826B', 5], [1790, 306, 28, 20, '#F7EBDC', '#7AA2BC', 4], [1916, 307, 26, 24, '#F8E6C6', '#DB7F6B', 7], [1956, 309, 22, 19, '#E4EDEA', '#7AA2BC', 8], [2170, 305, 28, 24, '#FBF1DD', '#DE826B', 13], [2210, 307, 24, 19, '#F9E7C0', '#8FB0BC', 10], [100, 308, 26, 20, '#FBF1DD', '#DE826B', 15]].map(([x, y, w, h, a, b, s]) => house(x, y, w * 1.4, h * .95, a, b, s)).join('');
  let k = ''; for (let i = 0; i < 70; i++) { const l = r() < .35, x = l ? R(r, 600, 1030) : R(r, 1560, 2350); k += P(dab(x, HZ + R(r, 0, 4), R(r, 10, 30), R(r, 4, 8), r), r() < .5 ? '#E0D3B4' : '#AEB5B0', .9); }
  return o + fx('e1', t + k + hs + P(C([[772, 306, 'c'], [786, 296], [806, 293], [830, 298], [840, 307, 'c']]), '#A8C59A') + lighthouse(806, 300, .98)) + glow(1900, HZ, 620, 26, '#FFF3DC', .5) + glow(800, HZ, 330, 24, '#FFF3DC', .5);
}
export const SEA = ['#D2ECE0', '#A2DDD9', '#74CCD1', '#4FBAC6', '#37A5B9', '#2C93AC'];
export const seaAt = y => tone(SEA, Math.pow(B.clamp((y - HZ) / (END - HZ)), .75));
function sea() {
  const h = END - HZ, g = grad([0, .06, .15, .3, .5, .75, 1].map(u => [u, seaAt(HZ + u * h)])), r = rng(15);
  let o = g.def + P(`M${XL},${HZ}H${W}V${END}H${XL}Z`, g.fill), a = '';
  for (let i = 0; i < 170; i++) { const u = Math.pow(r(), 1.2), y = HZ + 4 + u * 240; a += P(flat(R(r, XL - 60, W + 60), y, R(r, 90, 200) + u * 240, 3 + u * 24, R(r, -1, 1), r, { rag: 1.6 }), tone(SEA, Math.pow(u, .75) + R(r, -.2, .17)), .55); }
  o += fx('silkH', a); let q = '';
  const col = (x, w, y0, y1, n, c, op) => { for (let i = 0; i < n; i++) { const u = i / n, y = HZ + y0 + (y1 - y0) * u, k = 1 + u * 1.2; q += P(dab(x + R(r, -w, w) * .45 * k, y, w * R(r, .5, 1.1) * k, 2.5 + u * 7, r), typeof c === 'string' ? c : tone(c, r()), op * (1 - u * .75) * R(r, .6, 1)); } };
  const GR = ['#BBDDA8', '#9DCDAC', '#8BC4BC'];
  for (let x = 610; x < 1010; x += 40) col(x, 80, 3, 40, 7, GR, .5); for (let x = 1590; x < 2380; x += 44) col(x, 88, 3, 44, 8, GR, .5);
  col(790, 330, 8, 130, 26, ['#FFFBEC', '#E8F3EA'], .4); col(1620, 360, 10, 130, 26, ['#FFFBEC', '#E8F3EA'], .4); col(2230, 280, 10, 130, 20, ['#FFFBEC', '#E8F3EA'], .35); col(200, 340, 8, 140, 26, ['#FFFBEC', '#E8F3EA'], .5); col(808, 22, 4, 70, 12, '#FFF8E8', .85); col(808, 22, 22, 40, 3, '#EC7F68', .6);
  o += fx('e1', q); let s = '', l = '';
  for (let i = 0; i < 330; i++) { const u = Math.pow(r(), 1.25), y = HZ + 5 + u * 230, x = R(r, XL - 30, W + 30), len = (12 + u * 100) * R(r, .5, 1.4), t = 1.5 + u * 6.5 * R(r, .6, 1.2); if (r() < .56) s += P(dab(x, y, len, t, r), tone(['#7CC8D0', '#46A9BC', '#2788A4'], u + R(r, -.1, .3)), R(r, .35, .7)); else l += P(dab(x, y, len * .8, t * .75, r), '#F2FAF0', R(r, .35, .8)); }
  o += fx('e1', s + l); let k = '';
  for (const [cx, wd, n] of [[330, 420, 90], [1620, 260, 40]]) for (let i = 0; i < n; i++) { const u = Math.pow(r(), 1.5); k += P(flat(cx + (r() + r() - 1) * wd * (.4 + u * .6), HZ + 4 + u * 180, 16 + u * 56, 1.8 + u * 3.2, 0, r, { rag: 2.6, taper: .6 }), '#FFF9E4', .75); }
  return o + fx('dryH', k) + glow(330, HZ + 24, 560, 110, '#FFF3D6', .5);
}
export function boat(x, y, s, hull, sail, seed) {
  const r = rng(seed), p = (a, b) => [x + a * s, y + b * s], c = (...q) => C(q.map(([a, b, k]) => k ? [...p(a, b), k] : p(a, b)));
  let ref = ''; for (let i = 0; i < 8; i++) ref += P(dab(x + R(r, -7, 9) * s, y + (16 + i * 6.5) * s, R(r, 20, 46) * s * (1 - i * .06), 4 * s, r), i < 3 ? hull : '#FFF9EA', .62 - i * .04);
  return ref + P(c([-3, 4, 'c'], [-1, -88, 'c'], [2, -88, 'c'], [3, 4, 'c']), '#A98562') + P(c([5, -84, 'c'], [30, -52], [42, -8, 'c'], [22, -4], [6, -5, 'c'], [10, -44]), '#FFFBEF') + P(c([22, -62], [36, -30], [42, -8, 'c'], [28, -5], [26, -34]), '#CFDFE2', .8) + P(c([8, -30, 'c'], [24, -33], [39, -27, 'c'], [41, -19, 'c'], [26, -24], [8, -20, 'c']), sail, .85) +
    P(c([-5, -76, 'c'], [-20, -44], [-34, -8, 'c'], [-18, -5], [-6, -8, 'c'], [-3, -40]), '#EEF1E8') + P(c([-38, -1, 'c'], [-20, 4], [10, 4], [44, -4, 'c'], [34, 12], [18, 18], [-18, 18], [-31, 11]), hull) + P(c([-38, -1, 'c'], [-20, 4], [10, 4], [44, -4, 'c'], [42, 0, 'c'], [10, 9], [-20, 9], [-36, 4, 'c']), '#FFF6E4', .9);
}
/** drift: false leaves out the big clouds, boats: false the two sailing boats (both are sprites of their own in the game). */
export const far = ({ drift = true, boats = true, left = 0 } = {}) => (XL = left, left ? P(`M${left},${END - 2}H${W}V${H}H${left}Z`, seaAt(END)) : '') + sky() + sun() + clouds(drift) + sea() + shore() + (boats ? fx('e1', boat(430, 350, .62, '#E07A62', '#8FB9CC', 5) + boat(2060, 352, .66, '#6F93BA', '#EFA592', 6)) : '');
/** Only hills, houses and lighthouse, to lie in front of the clouds. */
export const shoreOnly = (left = 0) => (XL = left, shore());
export const cloudSprite = i => { clouds(false); return [cloud(0, 0, 78, CLOUD.big, { seed: 32 }), cloud(0, 0, 66, CLOUD.tall, { seed: 31 }), cloud(0, 0, 52, CLOUD.low, { seed: 35 })][i]; };
