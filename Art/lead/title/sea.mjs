// sea.mjs: sky, clouds, far shore, water, boats. Pale and airy.
import * as B from './paint.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, cloud, mul } = B;
export const W = 2350, H = 1080, HZ = 560;

export function sky() {
  const g = grad([[0, '#86C3DB'], [.3, '#A6D5E1'], [.62, '#CDE7E4'], [.86, '#F0EEDA'], [1, '#FBE8CB']]);
  const ramp = ['#7DBDD8', '#95CCDE', '#B4DCE4', '#D3E9E4', '#EEEEDC', '#FAE9CE'], d = `M0,0H${W}V${HZ + 8}H0Z`;
  const band = (seed, n, len, w, op, v) => strokes(d, (x, y, r) => tone(ramp, y / HZ * .98 + R(r, -v, v)), { n, len, w, op, wob: 7, seed, area: [-60, 0, W + 60, HZ + 4], dir: (x, y) => -5 + 7 * Math.sin(x / 420 + y / 160), rag: 1.2 });
  return g.def + P(d, g.fill) + fx('silkH', band(5, 120, 430, 74, [.25, .6], .17)) + fx('e1', band(8, 64, 300, 52, [.16, .4], .2)) + fx('dryH', band(6, 70, 300, 40, [.2, .5], .2));
}
const BIG = [[.62, -1.12, .5], [-.2, -1.16, .74], [1.02, -.66, .62], [-.98, -.6, .6], [-1.32, -.16, .5], [1.55, -.2, .56], [.3, -.5, .92], [-1.95, .2, .42], [2.2, .22, .44], [-.62, .02, .8], [1, .12, .74], [-1.35, .34, .56], [-2.5, .42, .24], [.2, .42, .66]];
const TALL = [[.3, -1.35, .52], [-.3, -.98, .66], [.78, -.8, .5], [1.05, -.2, .56], [-.95, -.1, .52], [.12, -.38, .86], [-1.45, .3, .34], [1.6, .3, .36], [-.55, .28, .6], [.72, .3, .56]];
const LOW = [[-.55, -.5, .56], [.4, -.42, .44], [-1.25, -.12, .46], [1.1, -.14, .54], [-1.95, .16, .3], [1.9, .14, .34], [-.05, .05, .74], [2.45, .3, .18]];
const bank = (x, y, s, seed, op) => cloud(x, y, s, LOW, { seed, op, light: '#FFF6E2', mid: '#F2F0E2', shade: '#CFE0E2', deep: '#C3D9DE', base: .5 });
/** The low clouds right above the horizon and the torn wisps: they stay where they are. */
export const banks = () => bank(1395, 505, 52, 21, .75) + bank(1880, 470, 62, 22, .7) + bank(2215, 500, 50, 23, .7) + bank(40, 500, 56, 24, .8);
export function wisps() {
  const r = rng(77); let w = ''; for (const [x, y, l] of [[1440, 404, 240], [1980, 412, 300], [2010, 132, 210], [1340, 232, 150], [240, 420, 190]]) for (let i = 0; i < 5; i++) w += P(flat(x + R(r, -60, 60), y + R(r, -12, 12), l * R(r, .5, 1), R(r, 7, 16), R(r, -4, 3), r, { rag: 2 }), '#FFFBEE', .34);
  return fx('dryH', w);
}
/** The big clouds, [x, y, size, shape]. Each one can be drawn alone around 0, 0: in the game they drift. */
export const DRIFT = [[140, 270, 104, TALL, { seed: 31 }], [2215, 330, 84, LOW, { seed: 33, op: .85 }], [1690, 268, 134, BIG, { seed: 32 }], [1395, 96, 66, LOW, { seed: 35, op: .85 }], [2290, 96, 84, BIG, { seed: 36, op: .9 }]];
export const oneCloud = i => { const [, , s, shape, o] = DRIFT[i]; return cloud(0, 0, s, shape, o); };
export const clouds = () => banks() + DRIFT.map(([x, y, s, shape, o]) => cloud(x, y, s, shape, o)).join('') + wisps();
export const sun = () => glow(120, -60, 1000, 700, '#FFF4E2', .85) + glow(200, 470, 620, 300, '#FFE9D2', .5) + glow(1330, 560, 620, 190, '#FFEBCB', .5);

function house(x, y, w, h, wall, roof, seed) {                                // little gabled box: lit gable end on the left, long roof side running to the right
  const r = rng(seed), a = w * R(r, .42, .55), k = R(r, -2, 2), rise = a * R(r, .75, 1), o = [], p = (...q) => C(q.map(v => [...v, 'c']));
  const gb = [x + a / 2 + k, y - h - rise], e = [x + w + k, y - h + 1], top = [x + w - a * .32 + k, y - h - rise + 1.5];
  return P(p([x + a - 1 + k * .6, y - h], [e[0] - 2, e[1]], [x + w, y], [x + a, y]), mix(wall, '#9DB0C4', .35)) + P(p([x + k * .6, y - h], gb, [x + a + k * .6, y - h], [x + a, y], [x, y]), wall) +
    P(p([gb[0] - 1, gb[1] - 2], top, [e[0] + 3, e[1] + 2], [x + a + 1 + k * .6, y - h + 3]), roof) + P(p([gb[0], gb[1] - 3], [gb[0] - 1.5, gb[1] + 2.5], [x - 3 + k * .6, y - h + 3], [x - 4 + k * .6, y - h]), mix(roof, '#FFF0DC', .3)) + P(flat((gb[0] + top[0]) / 2 + 2, y - h - rise * .62, w * .5, 2.4, 2, r), mix(roof, '#FFF0DC', .45), .8) +
    (seed % 2 ? P(p([top[0] - 9, top[1] - 6], [top[0] - 4, top[1] - 6], [top[0] - 4, top[1] + 3], [top[0] - 9, top[1] + 3]), '#D9B7A2') : '') +
    P(dab(x + a * .5, y - h * .6, a * .3, h * .3, r), '#7D9FB2', .9) + P(box(x + a + (w - a) * .25, y - h * .68, (w - a) * .2, h * .34, r, { j: .3, amp: 0 }), '#6F8FA6', .85) + P(box(x + a + (w - a) * .62, y - h * .66, (w - a) * .22, h * .64, r, { j: .3, amp: 0 }), mix(roof, '#6A5A72', .35), .7);
}
export function shore() {
  const hill = (pts, ramp, seed, o = {}) => { const top = pts.slice(1, -1), sl = (x) => { let i = 0; while (i < top.length - 2 && x > top[i + 1][0]) i++; const a = top[i], b = top[i + 1]; return Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI * .8; };
    return surf(C(pts), ramp, { n: 70, len: 90, w: 15, dir: x => sl(x), wob: 10, seed, ax: .15, ay: .6, vary: .5, base: .05, hi: .4, lo: 0, ew: 5, ...o }); };
  const Z = HZ + 5;
  const far = hill([[1690, Z, 'c'], [1790, 520], [1900, 478], [1990, 452], [2090, 470], [2190, 438], [2290, 456], [2400, 430], [2400, Z, 'c']], ['#CFE1DC', '#BDD8D8', '#AECFD6'], 41, { op: [.25, .55] }) + hill([[1470, Z, 'c'], [1540, 543], [1640, 522], [1730, 528], [1830, 512], [1920, Z, 'c']], ['#D3E3DA', '#C3DBD6', '#B7D3D6'], 47, { op: [.25, .5], n: 30 });
  const mid = hill([[1590, Z, 'c'], [1650, 536], [1730, 508], [1830, 484], [1930, 500], [2030, 486], [2130, 498], [2240, 474], [2400, 492], [2400, Z, 'c']], ['#D9E7BD', '#BFDAB2', '#A5CBAE', '#94BFB0'], 42);
  const near = hill([[1548, Z, 'c'], [1566, 551], [1604, 539], [1680, 535], [1770, 527], [1880, 533], [1990, 518], [2110, 532], [2230, 516], [2400, 526], [2400, Z, 'c']], ['#E2E8B4', '#C6DCA6', '#A9CC9C', '#90BB9C'], 43, { ay: .5 });
  // trees: little cotton dabs
  const r = rng(9); let t = '';
  const wood = (x0, x1, y0, y1, n, s, ramp) => { const q = Array.from({ length: n }, () => [R(r, x0, x1), R(r, y0, y1), s * R(r, .7, 1.45)]); for (const [x, y, k] of q) t += P(dab(x + k * .2, y + k * .3, k * 2.4, k * 1.9, r), ramp[2]); for (const [x, y, k] of q) t += P(dab(x - k * .1, y - k * .05, k * 1.8, k * 1.35, r), ramp[1], .8); for (const [x, y, k] of q) if (r() < .7) t += P(dab(x - k * .35, y - k * .35, k * 1.1, k * .6, r, -20), ramp[0], .7); };
  const T = ['#C4DCA4', '#9DC59B', '#83B09A'];
  wood(1688, 1730, 520, 530, 7, 8, T); wood(1850, 1925, 502, 516, 12, 8, T); wood(2060, 2110, 505, 522, 9, 9, T); wood(2170, 2215, 498, 515, 8, 9, T); wood(2280, 2350, 500, 520, 12, 9, T); wood(1800, 1836, 498, 508, 5, 6, T);
  // houses along the water
  const hs = [[1716, 543, 25, 22, '#FBF1DD', '#E0917C', 1], [1748, 546, 21, 28, '#E4EDEA', '#86A9BE', 2], [1778, 543, 31, 20, '#F9E7C0', '#D98A78', 3], [1948, 541, 27, 24, '#F7EBDC', '#86A9BE', 4], [1982, 545, 22, 30, '#FBF2E0', '#E0917C', 5], [2140, 543, 30, 23, '#F8E6C6', '#8FB0BC', 6], [2262, 541, 27, 27, '#F9EFE2', '#DB8D7C', 7]].map(([x, y, w, h, a, b, s]) => house(x, y, w * 1.5, h * .95, a, b, s)).join('');
  // rocks and sand rim
  let k = ''; for (let i = 0; i < 46; i++) { const x = 1545 + Math.pow(r(), 1.1) * 810; k += P(dab(x, HZ + R(r, -3, 3), R(r, 12, 34), R(r, 5, 9), r), r() < .5 ? '#DCD2B8' : '#B3B7B0', .85); }
  for (const [x, y, w, h] of [[1546, 557, 30, 13], [1572, 556, 26, 17], [1524, 561, 20, 8], [1602, 558, 28, 12]]) k += P(dab(x, y, w, h, r), '#A9B2B2') + P(dab(x - w * .12, y - h * .2, w * .7, h * .5, r), '#DDD9C8');
  return fx('e1', far) + fx('e2', mid) + fx('e2', near) + fx('e1', t + k + hs + lighthouse(1612, 540)) + glow(1950, HZ, 620, 34, '#FFF3DC', .55);
}
function lighthouse(x, y) {
  const r = rng(3), h = 142, half = t => 17.5 - 7.5 * t - 2.2 * Math.sin(t * Math.PI), lean = t => -2.6 * t * t, pt = (t, s) => [x + lean(t) + s * half(t), y - h * t];
  const body = [...[0, .25, .5, .75, 1].map(t => pt(t, -1)), ...[1, .75, .5, .25, 0].map(t => pt(t, 1))].map((p, i) => i % 5 === 0 || i % 5 === 4 ? [...p, 'c'] : p), D = C(body);
  const ring = (a, b) => { const o = []; for (let i = 0; i <= 6; i++) { const s = -1 + i / 3; o.push([pt(a, s)[0], pt(a, s)[1] + 3 * (1 - s * s)]); } for (let i = 6; i >= 0; i--) { const s = -1 + i / 3; o.push([pt(b, s)[0], pt(b, s)[1] + 3 * (1 - s * s)]); } return B.poly(o); };
  const sh = grad([[0, '#fff', .5], [.35, '#fff', 0], [.55, '#7F9CB8', 0], [1, '#7F9CB8', .55]], 0, 0, 1, 0), tx = x + lean(1), ty = y - h;
  return P(C([[x - 34, y + 6, 'c'], [x - 26, y - 4], [x, y - 8], [x + 30, y - 3], [x + 40, y + 6, 'c']]), '#A8C59A') + P(D, '#FCF6E8') + P(ring(.26, .46), '#EE8A74') + P(ring(.66, .84), '#EE8A74') + sh.def + P(D, sh.fill) +
    P(box(x - 5, y - 24, 9, 22, r, { j: .5, amp: 0 }), '#7C9DB2') + P(dab(x - 1, y - 82, 6, 9, r), '#7C9DB2') +
    P(C([[tx - 15, ty + 2, 'c'], [tx - 14, ty - 4, 'c'], [tx + 14, ty - 5, 'c'], [tx + 15, ty + 1, 'c'], [tx, ty + 4]]), '#6F93AB') + P(box(tx - 7.5, ty - 21, 15, 17, r, { j: .5, amp: 0 }), '#FFE9AE') + P(box(tx - 1, ty - 21, 2, 17, r, { j: .2, amp: 0 }), '#8FA9B4') + P(C([[tx - 11.5, ty - 20, 'c'], [tx - 7, ty - 29], [tx - 1, ty - 34, 's'], [tx + 6, ty - 29], [tx + 11, ty - 20, 'c'], [tx, ty - 18]]), '#E67F69') + P(dab(tx - 1, ty - 37, 5, 6, r), '#E67F69') + glow(tx, ty - 12, 40, 32, '#FFF2C4', .6);
}
function boat(x, y, s, hull, sail, seed) {
  const r = rng(seed), p = (a, b) => [x + a * s, y + b * s], c = (...q) => C(q.map(([a, b, k]) => k ? [...p(a, b), k] : p(a, b)));
  let ref = ''; for (let i = 0; i < 9; i++) ref += P(dab(x + R(r, -7, 9) * s, y + (16 + i * 6.5) * s, R(r, 20, 46) * s * (1 - i * .06), 4 * s, r), i < 3 ? hull : '#FFF9EA', .62 - i * .04);
  return ref + P(c([-3, 4, 'c'], [-1, -88, 'c'], [2, -88, 'c'], [3, 4, 'c']), '#A98562') + P(c([5, -84, 'c'], [30, -52], [42, -8, 'c'], [22, -4], [6, -5, 'c'], [10, -44]), '#FFFBEF') + P(c([22, -62], [36, -30], [42, -8, 'c'], [28, -5], [26, -34]), '#CFDFE2', .8) + P(c([8, -30, 'c'], [24, -33], [39, -27, 'c'], [41, -19, 'c'], [26, -24], [8, -20, 'c']), sail, .85) +
    P(c([-5, -76, 'c'], [-20, -44], [-34, -8, 'c'], [-18, -5], [-6, -8, 'c'], [-3, -40]), '#EEF1E8') + P(c([-38, -1, 'c'], [-20, 4], [10, 4], [44, -4, 'c'], [34, 12], [18, 18], [-18, 18], [-31, 11]), hull) + P(c([-38, -1, 'c'], [-20, 4], [10, 4], [44, -4, 'c'], [42, 0, 'c'], [10, 9], [-20, 9], [-36, 4, 'c']), '#FFF6E4', .9) + P(c([10, 8], [40, 2], [32, 12], [18, 18], [-10, 18]), mix(hull, '#3E5478', .4), .5);
}
export function sea() {
  const h = 1080 - HZ, g = grad([[0, '#D3EADF'], [.1, '#AEDDD8'], [.32, '#7CC8CC'], [.66, '#55B1BD'], [1, '#3E97A9']]), r = rng(15);
  let o = g.def + P(`M0,${HZ}H${W}V1080H0Z`, g.fill);
  // broad washes
  let a = ''; for (let i = 0; i < 150; i++) { const u = Math.pow(r(), 1.2), y = HZ + 6 + u * 370; a += P(flat(R(r, -60, W + 60), y, R(r, 120, 260) + u * 260, 5 + u * 30, R(r, -1.2, 1.2), r, { rag: 1.6 }), r() < .5 ? tone(['#CFEBE2', '#A5DAD8', '#84CDD0', '#6DC0C8'], u + R(r, -.2, .2)) : tone(['#B5DEDC', '#86CBD0', '#58B0BF', '#4AA2B6'], u + R(r, -.15, .2)), .5); }
  o += fx('silkH', a);
  // painted reflections: columns of flat dabs
  let q = ''; const col = (x, w, y0, y1, n, c, op) => { for (let i = 0; i < n; i++) { const u = i / n, y = HZ + y0 + (y1 - y0) * u, k = 1 + u * 1.2; q += P(dab(x + R(r, -w, w) * .45 * k, y, w * R(r, .5, 1.1) * k, 4 + u * 9, r), typeof c === 'string' ? c : tone(c, r()), op * (1 - u * .75) * R(r, .6, 1)); } };
  col(1690, 420, 14, 250, 46, ['#FFFBEC', '#E8F3EA'], .5); col(140, 330, 14, 240, 30, ['#FFFBEC', '#E8F3EA'], .5); col(2170, 280, 20, 220, 24, ['#FFFBEC', '#E8F3EA'], .4);
  for (let x = 1580; x < 2380; x += 46) col(x, 90, 4, 74, 9, ['#C3DDB2', '#A6CFB4', '#93C4B6'], .55);
  col(1609, 26, 6, 120, 15, '#FFF8E8', .85); col(1609, 24, 34, 60, 4, '#EE9A84', .7);
  o += fx('e1', q);
  // quiet ripples
  let s = '', l = ''; for (let i = 0; i < 240; i++) { const u = Math.pow(r(), 1.35), y = HZ + 8 + u * 330, x = R(r, -30, W + 30), len = (14 + u * 105) * R(r, .5, 1.4), t = 1.8 + u * 7.5 * R(r, .6, 1.2); if (r() < .56) s += P(dab(x, y, len, t, r), tone(['#8ACBD0', '#5EB2C0', '#3C94AA'], u + R(r, -.1, .3)), R(r, .3, .65)); else l += P(dab(x, y, len * .8, t * .75, r), '#F2FAF0', R(r, .35, .75)); }
  o += fx('e1', s + l);
  // sun glitter at the left and in the open gap
  let k = ''; for (const [cx, wd, n] of [[150, 330, 60], [1400, 260, 50]]) for (let i = 0; i < n; i++) { const u = Math.pow(r(), 1.6); k += P(flat(cx + (r() + r() - 1) * wd * (.35 + u * .6), HZ + 6 + u * 250, 18 + u * 62, 2.2 + u * 3.6, 0, r, { rag: 2.6, taper: .6 }), '#FFF9E4', .72); }
  o += fx('dryH', k) + glow(1400, HZ + 30, 420, 110, '#FFF3D6', .45) + glow(130, HZ + 40, 460, 150, '#FFF3D6', .5);
  return o;
}
export const boats = () => fx('e1', boat(1430, 588, .72, '#7E9DBF', '#EFA592', 5) + boat(2068, 622, 1.02, '#E58C76', '#8FB9CC', 6));
