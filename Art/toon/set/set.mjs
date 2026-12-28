// set.mjs: painted background, the pier in front of the shop. 2350 x 1080, middle 1440 (x 455-1895) works alone.
import * as B from './paint.mjs';
import * as S from './sea.mjs';
import { shop, ledge as ledgeArt, WINDOW } from './shop.mjs';
import { svg } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, poly } = B;
const W = 2350, H = 1080;
export { WINDOW };
const DECK = ['#F2E2C2', '#E4CCA6', '#CDAF8A', '#A88969'], POST = ['#E6D5B8', '#C8B08F', '#A0866C', '#6F5C52'];

function deck() {
  const r = rng(200), vx = 1175, vy = 380, X = (u, y) => vx + u * (y - vy) / (1040 - vy); let o = P(`M-10,882H2360V1050H-10Z`, '#6C5247'), u = -1660, k = 0;
  while (u < 1660) { const w = R(r, 60, 84), a = u + 2, b = u + w - 2, top = 880 + R(r, -2.5, 2.5), bot = 1044 + R(r, -2, 3), s = r();
    const d = board([[X(a, top), top], [X(b, top), top], [X(b, bot), bot], [X(a, bot), bot]], r, { j: 1.4, amp: 1.6, step: 60 }), ang = Math.atan2(660, (a + b) / 2) * 180 / Math.PI;
    const ramp = s < .14 ? ['#E3DCCB', '#CBC1AF', '#ABA091', '#84786E'] : DECK;
    o += surf(d, ramp, { n: 20, len: 100, w: 11, dir: ang, wob: 2, base: .02 + s * .22, ax: .08, ay: .35, vary: .42, hi: .4, lo: .5, seed: 700 + k, ew: 4 });
    if (r() < .6) { const m = (a + b) / 2 + R(r, -10, 10), y0 = R(r, 890, 950), y1 = y0 + R(r, 50, 90); o += dry([[X(m, y0), y0], [X(m + 3, (y0 + y1) / 2), (y0 + y1) / 2], [X(m, y1), y1]], 26, '#8E6A50', { op: .38, b: 5, gap: .8, seed: k }); }
    for (const y of [890, 1028]) for (const q of [a + w * .2, b - w * .2]) o += P(dab(X(q, y), y, 5, 3.6, r), '#6B4F45', .75);
    u += w; k++; }
  // knot holes
  for (const [x, y] of [[1452, 962], [2010, 1002], [640, 990]]) o += P(dab(x, y, 24, 9, r), '#8E6A50', .7) + P(dab(x + 1, y + 1, 12, 5, r), '#5C433B', .8);
  return o;
}
function front() {                                                             // front edge of the deck, posts and the water below
  const r = rng(210); let o = '';
  const g = grad([[0, '#2F6E80'], [1, '#4C9FAE']]); o += g.def + `<rect y="1048" width="${W}" height="34" fill="${g.fill}"/>`;
  let w = ''; for (let i = 0; i < 90; i++) w += P(dab(R(r, 0, W), R(r, 1064, 1080), R(r, 40, 150), R(r, 3, 7), r), r() < .5 ? '#2A6577' : '#7CC3C8', R(r, .35, .7)); o += fx('e1', w);
  for (const x of [80, 392, 716, 1042, 1370, 1694, 2020, 2300]) o += surf(board([[x - 21, 1040], [x + 21, 1040], [x + 23, 1092], [x - 22, 1092]], r), ['#B59A7C', '#8D7260', '#69534B', '#4A3C40'], { n: 10, len: 40, w: 9, dir: 90, ax: .7, ay: .3, seed: x }) + P(dab(x + 6, 1077, 84, 6, r), '#CFE9E2', .75);
  let b = '', x = -10, k = 0; while (x < W) { const l = R(r, 300, 460); b += surf(board([[x + 1, 1041], [x + l - 1, 1041], [x + l - 1, 1064], [x + 1, 1063]], r, { j: 1.6, amp: 1.8 }), ['#D6B78E', '#B4906C', '#8F6D54', '#684E45'], { n: 26, len: 110, w: 7, base: .15, ax: .05, ay: .6, seed: 220 + k, hi: .8, lo: .6 }) + P(dab(x + 14, 1052, 6, 6, r), '#4E3A38', .8) + P(dab(x + l - 14, 1052, 6, 6, r), '#4E3A38', .8); x += l; k++; }
  o += mul(P(`M0,1062H${W}V1070H0Z`, '#4B5678', .5)); return o + b;
}
const POSTS = [[62, 786, -2], [236, 794, 3], [1398, 788, 2.5], [1622, 796, -2.5], [1856, 786, 2], [2096, 796, -3], [2316, 788, 2]];
function rope(a, b, sag, seed) {
  const pts = []; for (let i = 0; i <= 8; i++) { const t = i / 8; pts.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)]); }
  return ropeLine(pts, 10.5, seed);
}
function ropeLine(pts, w, seed) {                                              // laid rope: dark core, lit top, slanting strands that follow the curve
  const q = w / 10.5, s = B.sample(pts, false, 9 * q), r = rng(seed); let o = `<path d="${poly(s, false)}" fill="none" stroke="#9A7C5C" stroke-width="${w}" stroke-linecap="round"/><path d="${poly(s.map(([x, y]) => [x - .5, y - 1.5 * q]), false)}" fill="none" stroke="#DCC296" stroke-width="${7 * q}" stroke-linecap="round"/>`;
  for (let i = 1; i < s.length - 1; i++) { const [x, y] = s[i], a = Math.atan2(s[i + 1][1] - y, s[i + 1][0] - x) * 180 / Math.PI; o += P(flat(x, y, 11 * q, 2.6 * q, a + 58 + R(r, -8, 8), r, { rag: .3 }), '#8E7053', .7) + (i % 2 ? P(dab(x - 1, y - 3 * q, 6 * q, 2.4 * q, r, a), '#FBEBC6', .8) : ''); }
  return o;
}
function posts() {
  let o = ''; const tops = POSTS.map(([x, y, l]) => [x + l * .7, y + 30]);
  o += rope([-60, 812], tops[0], 26, 1) + rope(tops[0], tops[1], 34, 2) + rope(tops[1], [330, 806], 16, 3) + rope([1262, 800], tops[2], 26, 4); for (let i = 2; i < 6; i++) o += rope(tops[i], tops[i + 1], 40 - (i % 2) * 6, 5 + i); o += rope(tops[6], [2420, 812], 16, 12);
  POSTS.forEach(([x, y, l], i) => { const r = rng(230 + i), w = 19;
    const d = C([[x - w - 1, 893, 'c'], [x - w + l * .4, 850], [x - w + l, y + 8, 's'], [x - w * .5 + l, y - 1], [x + w * .5 + l, y], [x + w + l, y + 8, 's'], [x + w + l * .3 + 1, 850], [x + w + 1, 893, 'c'], [x, 898]]);
    o += surf(d, POST, { n: 22, len: 60, w: 9, dir: 90 + l * .5, ax: .72, ay: .15, base: .02, vary: .3, seed: 240 + i, hi: .6, lo: .5 }) + dry([[x - 4 + l, y + 40], [x - 2, 850], [x - 4, 886]], 22, '#7E6654', { op: .4, b: 4, gap: .8, seed: i });
    // sawn top, bleached by the sun, a trace of old white paint
    o += P(C([[x - w + l + 1, y + 7], [x - w * .4 + l, y], [x + w * .5 + l, y], [x + w + l - 1, y + 7], [x + w * .4 + l, y + 12], [x - w * .5 + l, y + 12]]), '#F6E9CD') + P(C([[x - 3 + l, y + 6], [x + 5 + l, y + 4], [x + 11 + l, y + 7], [x + 3 + l, y + 9]]), '#CDB48F', .8) + dry([[x - w + l + 2, y + 17], [x + l, y + 21], [x + w + l - 4, y + 16]], 9, '#FFF9EA', { op: .75, b: 4, gap: .6, seed: i + 3 });
    for (const q of [0, 9]) o += `<path d="${C([[x - w + l * .7 - 3, y + 27 + q], [x + l * .7, y + 33 + q], [x + w + l * .7 + 3, y + 26 + q]], false)}" fill="none" stroke="#9A7C5C" stroke-width="10.5" stroke-linecap="round"/><path d="${C([[x - w + l * .7 - 3, y + 26 + q], [x + l * .7 - 2, y + 31 + q], [x + w + l * .7 - 2, y + 26 + q]], false)}" fill="none" stroke="#E0C79C" stroke-width="6.5" stroke-linecap="round"/>`; });
  return o;
}
const deckShadows = () => { let s = ''; for (const [x] of POSTS) s += P(poly([[x - 20, 890], [x + 4, 886], [x + 62, 904], [x + 118, 921], [x + 112, 931], [x + 60, 922], [x + 6, 902]]), '#6E6A94', .55); 
  s += P(poly([[296, 890], [1264, 890], [1440, 926], [1452, 938], [1330, 936], [900, 934], [640, 931], [400, 934], [322, 928]]), '#6E6A94', .62); return mul(blur(s, 6)); };
function paperBoat(x, y, k) {
  const r = rng(260), p = (...q) => C(q.map(([a, b, c = 'c']) => [x + a * k, y + b * k, c])), PA = '#FBF0D2';
  const hull = p([-46, -17], [-20, -9, 0], [0, -8], [22, -10, 0], [47, -20], [28, 10, 's'], [0, 13, 0], [-27, 10, 's']), sail = p([-24, -9], [0, -44], [25, -10], [0, -7]);
  const chart = `<g fill="none" stroke="#8CC3D2" stroke-width="${2.1 * k}" opacity=".9"><path d="M${x - 50 * k},${y - 2 * k}q${25 * k},${-12 * k} ${50 * k},0t${50 * k},${-3 * k}"/><path d="M${x - 40 * k},${y + 7 * k}q${22 * k},${-9 * k} ${44 * k},0t${40 * k},${-4 * k}"/><path d="M${x - 22 * k},${y - 20 * k}q${14 * k},${-8 * k} ${26 * k},0t${20 * k},0"/></g><path d="M${x - 36 * k},${y - 5 * k}Q${x},${y + 8 * k} ${x + 34 * k},${y - 8 * k}" fill="none" stroke="#EE806B" stroke-width="${2.6 * k}" stroke-dasharray="${2 * k} ${6 * k}" stroke-linecap="round"/>`;
  let ref = ''; for (let i = 0; i < 6; i++) ref += P(dab(x + R(r, -8, 8), y + (15 + i * 5) * k, (72 - i * 9) * k, 5, r), '#FFF7E0', .6 - i * .08);
  return P(dab(x + 4, y + 13 * k, 104 * k, 12 * k, r), '#2F8296', .5) + ref + `<g transform="rotate(-5 ${x} ${y})">` + P(sail, PA) + clip(sail, chart + P(p([0, -46], [28, -8], [2, -6]), '#C9A978', .5)) + P(hull, PA) + clip(hull, chart + P(p([4, -9], [48, -21], [28, 14], [0, 14]), '#C9A978', .42)) + P(p([-46, -17], [-20, -9, 0], [0, -8], [22, -10, 0], [47, -20], [22, -6, 0], [0, -4], [-20, -5, 0]), '#FFFDF2') + '</g>' + P(dab(x - 20 * k, y + 13 * k, 56 * k, 4, r), '#F4FBF2', .8);
}
function clutter() {                                                            // left of the door, only seen on long phones
  const r = rng(270); let o = mul(blur(P(dab(398, 914, 156, 24, r), '#6E6A94', .6), 5));
  const cr = (x, y, w, h, s) => { let q = P(box(x, y, w, h, r), '#5E463E'); for (let i = 0; i < 3; i++) q += surf(box(x - 2, y + 2 + i * h / 3, w + 4, h / 3 - 5, r, { j: 1.5 }), ['#EBCFA2', '#D0A97B', '#AF8460', '#86624A'], { n: 10, len: 60, w: 7, seed: s + i, base: .08 }); for (const a of [x - 3, x + w - 13]) q += surf(box(a, y - 3, 16, h + 5, r, { j: 1.5 }), ['#F0D7AC', '#D6B184', '#B48A64', '#8A664C'], { n: 6, len: 40, w: 7, dir: 90, seed: s + 9 + a, hi: .6 }); return q; };
  o += cr(338, 838, 122, 76, 280);
  // a coil of rope on top
  for (let i = 0; i < 4; i++) { const h = 46 - i * 3, y = 832 - i * 10, a = []; for (let k = 0; k <= 12; k++) { const t = Math.PI * (1.06 - k / 12 * 1.12); a.push([398 + (i % 2 ? 3 : -2) + Math.cos(t) * h, y + Math.sin(t) * 9]); } if (i === 3) for (let k = 1; k < 12; k++) { const t = -Math.PI * k / 12; a.push([401 + Math.cos(t) * h, y + Math.sin(t) * 8]); } o += ropeLine(a, 12, 90 + i); }
  o += P(dab(400, 799, 60, 9, r), '#5E463E', .75) + ropeLine([[440, 806], [452, 822], [450, 846], [456, 866]], 9, 99);
  return o;
}
export function plate() {
  let o = B.defs() + S.sky() + S.sun() + S.clouds() + S.sea() + S.shore() + S.boats();
  o += fx('e1', paperBoat(1712, 806, .92)) + fx('e1', deck()) + fx('e1', posts()) + deckShadows() + shop() + `<g transform="translate(-16 0)">${fx('e1', clutter())}</g>` + ledgeArt() + fx('e1', front());
  // airbrushed light over the whole stage
  o += glow(380, 120, 1100, 700, '#FFF3CC', .22) + mul(glow(2500, 1150, 1100, 520, '#A9A6CC', .4) + glow(-80, 1180, 700, 360, '#A9A6CC', .35)) + glow(1760, 965, 700, 120, '#FFF6DC', .46);
  return o + B.paper(0, 0, W, H);
}
// The counter ledge as a separate foreground piece: plate(), then the cook clipped to WINDOW, then ledge(). Needs plate() (its filters) in the same picture; ledge(true) brings its own.
export const ledge = (withDefs = false) => (withDefs ? B.defs() : '') + ledgeArt(true);
export default () => svg(W, H, plate());
