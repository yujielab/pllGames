// bgResult(): painted stage of the result picture. 2350 x 1080, the 1536 frame is x 407..1943. No ink.
// winner 'cuven': his dry pier at the left, Keel's teal shop under water at the right. winner 'keel': the other way round.
import * as B from './spaint.mjs';
import * as S from './sea.mjs';
import { shop as cuvenShop } from './shop.mjs';
import { shop as keelShop } from './rival_shop.mjs';
import { svg } from './toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, poly } = B;
export const W = 2350, H = 1080, OFF = 407;
const DECK = ['#F6E8CB', '#EBD5B0', '#D9BD97', '#B89A7A'], POST = ['#E6D5B8', '#C8B08F', '#A0866C', '#6F5C52'];
const T0 = 772, VX = 960, VY = 452, X = (u, y) => VX + u * (y - VY) / (1080 - VY);                              // deck: back edge, vanishing point
const UEND = 560, endX = y => X(UEND, y);

function ropeLine(pts, w, seed) {
  const q = w / 10.5, s = B.sample(pts, false, 9 * q), r = rng(seed); let o = `<path d="${poly(s, false)}" fill="none" stroke="#9A7C5C" stroke-width="${w}" stroke-linecap="round"/><path d="${poly(s.map(([x, y]) => [x - .5, y - 1.5 * q]), false)}" fill="none" stroke="#DCC296" stroke-width="${7 * q}" stroke-linecap="round"/>`;
  for (let i = 1; i < s.length - 1; i++) { const [x, y] = s[i], a = Math.atan2(s[i + 1][1] - y, s[i + 1][0] - x) * 180 / Math.PI; o += P(flat(x, y, 11 * q, 2.6 * q, a + 58 + R(r, -8, 8), r, { rag: .3 }), '#8E7053', .7) + (i % 2 ? P(dab(x - 1, y - 3 * q, 6 * q, 2.4 * q, r, a), '#FBEBC6', .8) : ''); }
  return o;
}
function post(x, y, base, i, l = 2) {
  const r = rng(230 + i), w = 17; let o = surf(C([[x - w - 1, base, 'c'], [x - w + l * .4, base - 40], [x - w + l, y + 8, 's'], [x - w * .5 + l, y - 1], [x + w * .5 + l, y], [x + w + l, y + 8, 's'], [x + w + l * .3 + 1, base - 40], [x + w + 1, base, 'c'], [x, base + 5]]), POST, { n: 22, len: 60, w: 9, dir: 90, ax: .72, ay: .15, base: .02, vary: .3, seed: 240 + i, hi: .6, lo: .5 }) + dry([[x - 4 + l, y + 40], [x - 4, base - 6]], 22, '#7E6654', { op: .4, b: 4, gap: .8, seed: i });
  o += P(C([[x - w + l + 1, y + 7], [x - w * .4 + l, y], [x + w * .5 + l, y], [x + w + l - 1, y + 7], [x + w * .4 + l, y + 12], [x - w * .5 + l, y + 12]]), '#F6E9CD');
  for (const q of [0, 9]) o += `<path d="${C([[x - w - 2, y + 27 + q], [x, y + 33 + q], [x + w + 4, y + 26 + q]], false)}" fill="none" stroke="#9A7C5C" stroke-width="10.5" stroke-linecap="round"/><path d="${C([[x - w - 2, y + 26 + q], [x - 1, y + 31 + q], [x + w, y + 26 + q]], false)}" fill="none" stroke="#E0C79C" stroke-width="6.5" stroke-linecap="round"/>`;
  return o;
}
function pier() {
  const r = rng(200), dy = 0; let o = '';
  // water shadow and legs under the open end
  o += mul(blur(P(poly([[endX(T0) - 10, T0 + 20], [endX(T0) + 60, T0 + 34], [endX(1090) + 130, 1090], [1300, 1090]]), '#2A6A86', .5), 12));
  for (const [y, k] of [[822, .8], [930, 1.05], [1046, 1.35]]) { const x = endX(y); o += surf(C([[x - 34 * k, y - 10, 'c'], [x + 12 * k, y - 10, 'c'], [x + 14 * k, y + 74 * k, 'c'], [x - 30 * k, y + 78 * k, 'c']]), ['#B59A7C', '#8D7260', '#69534B', '#4A3C40'], { n: 12, len: 50, w: 9, dir: 90, ax: .7, ay: .3, seed: 40 + y }) + P(dab(x - 8, y + 78 * k, 96 * k, 11 * k, r), '#E9F8F0', .9) + P(dab(x + 6, y + 88 * k, 70 * k, 6 * k, r), '#BDE6E2', .8); }
  // end face of the deck: thick beam seen from the side
  const e0 = [endX(T0), T0], e1 = [endX(1090), 1090];
  o += surf(board([[e0[0] - 4, e0[1]], [e0[0] + 6, e0[1] + 4], [e1[0] + 26, 1090], [e1[0] - 10, 1090]], r, { j: .5, amp: 1.6 }), ['#C9A27A', '#A47F5F', '#82634F', '#5F4840'], { n: 30, len: 90, w: 8, dir: 70, seed: 300, base: .15, ax: .2, ay: .5, hi: .6, lo: .6 });
  // planks
  let u = -2300, k = 0; o += P(poly([[-10, T0], [endX(T0), T0], [endX(1090), 1090], [-10, 1090]]), '#7A5D50');
  while (u < UEND - 8) { const w = Math.min(R(r, 104, 138), UEND - u), a = u + 3, b = u + w - 3, top = T0 + R(r, -3, 3), s = r(); u += w; k++;
    if (X(b, 1090) < -40 && X(b, T0) < -40) continue;
    const d = board([[X(a, top), top], [X(b, top), top], [X(b, 1092), 1092], [X(a, 1092), 1092]], r, { j: 1.4, amp: 2, step: 60 }), ang = Math.atan2(1080 - VY, (a + b) / 2) * 180 / Math.PI;
    o += surf(d, s < .12 ? ['#E9E2D2', '#D3CABA', '#B4AA9B', '#8D8177'] : DECK, { n: 26, len: 130, w: 14, dir: ang, wob: 2, base: .02 + s * .16, ax: .06, ay: .26, vary: .34, hi: .42, lo: .45, seed: 700 + k, ew: 4.5 });
    if (r() < .5) { const m = (a + b) / 2 + R(r, -14, 14), y0 = R(r, 800, 930), y1 = y0 + R(r, 60, 120); o += dry([[X(m, y0), y0], [X(m + 3, (y0 + y1) / 2), (y0 + y1) / 2], [X(m, y1), y1]], 26, '#A58363', { op: .3, b: 5, gap: .8, seed: k }); }
    for (const q of [a + w * .22, b - w * .2]) o += P(dab(X(q, 786), 786, 5, 3.6, r), '#7C5D4E', .7); }
  // back edge, lit
  o += dry([[-10, T0], [700, T0 - 1], [endX(T0), T0]], 6, '#FFF6DF', { op: .9, b: 3, gap: .3, seed: 9 });
  return o;
}
function railing(xs) {
  let o = ''; const tops = xs.map(x => [x, 700]); const rope = (a, b, sag, s) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([a[0] + (b[0] - a[0]) * t, a[1] + 28 + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)]); } return ropeLine(p, 10, s); };
  o += rope([xs[0] - 200, 700], tops[0], 26, 1); for (let i = 1; i < tops.length; i++) o += rope(tops[i - 1], tops[i], 34, i + 2);
  xs.forEach((x, i) => { o += post(x, 698 + (i % 2) * 6, 784, i, i % 2 ? -2 : 3); }); return o;
}
// floating things from the drowned shop
function chair(x, y, s, rot, seed) {
  const r = rng(seed), wd = ['#FFD98E', '#F0B45E', '#D18B42', '#9C6034'], bar = (a, b, w, k) => { const L = Math.hypot(b[0] - a[0], b[1] - a[1]), nx = -(b[1] - a[1]) / L * w / 2, ny = (b[0] - a[0]) / L * w / 2; return surf(board([[a[0] + nx, a[1] + ny], [b[0] + nx, b[1] + ny], [b[0] - nx, b[1] - ny], [a[0] - nx, a[1] - ny]], r, { j: .8, amp: .8 }), wd, { n: 8, len: 40, w: 6, dir: Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI, seed: seed + k, base: .06 + k % 3 * .08, hi: .7, lo: .6 }); };
  let o = bar([-34, 6], [-46, 70], 11, 1) + bar([44, 2], [52, 64], 11, 2) + bar([-58, 18], [-66, 84], 12, 3) + bar([30, 22], [34, 90], 12, 4);
  o += surf(C([[-68, 4, 's'], [-36, -14], [50, -16, 's'], [60, -6], [36, 20, 's'], [-60, 24, 's']]), ['#9BE0D8', '#5FC0BE', '#3A9CA2', '#25727E'], { n: 14, len: 60, w: 8, seed: seed + 9, hi: .7, lo: .7, base: .05 });
  o += bar([-42, -8], [-58, -128], 12, 5) + bar([44, -10], [40, -132], 12, 6) + bar([-52, -112], [42, -116], 20, 7) + bar([-48, -78], [42, -82], 13, 8) + bar([-44, -46], [42, -50], 12, 9);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${o}</g>`;
}
function bucket(x, y, s, rot, seed) {
  const r = rng(seed); let o = `<path d="M-44 -46C-40 -110 44 -112 46 -46" fill="none" stroke="#6F7F90" stroke-width="7"/><path d="M-46 -48C-42 -112 42 -114 44 -48" fill="none" stroke="#C9D6DC" stroke-width="3"/>`;
  o += surf(C([[-50, -48, 's'], [50, -48, 's'], [38, 44, 's'], [0, 52], [-38, 44, 's']]), ['#FFC1AC', '#F28D76', '#D66C5C', '#9E4A4C'], { n: 18, len: 60, w: 11, dir: 90, seed, ax: .6, ay: .2, hi: .6, lo: .6 });
  o += P(C([[-51, -48], [0, -62], [51, -48], [0, -34]]), '#FFE9DC') + P(C([[-42, -48], [0, -57], [42, -48], [0, -39]]), '#6E4550') + dry([[-44, -8], [0, -1], [43, -8]], 8, '#FFE9DC', { op: .85, b: 3, gap: .1 });
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${o}</g>`;
}
const collar = (x, y, w, seed) => { const r = rng(seed); let o = ''; for (let i = 0; i < 7; i++) { const u = i / 6 - .5; o += P(dab(x + u * w, y + 5 - 9 * (1 - 4 * u * u) * .3 + R(r, -2, 2), w * .3, 10, r), '#F7FDF6', .95); } for (let i = 0; i < 5; i++) o += P(dab(x + R(r, -.5, .5) * w, y + 14 + i * 7, w * R(r, .4, .9), 5, r), i % 2 ? '#DDF3EC' : '#2F8FA3', .6); return o; };

function flooded(fn, x, y, s, line, flip) {
  const at = b => `<g transform="translate(${x} ${y}) scale(${flip ? -s : s} ${s})">${b}</g>`, r = rng(77), a = flip ? x - 1360 * s : x + 220 * s, b = flip ? x - 220 * s : x + 1360 * s;
  const wave = []; for (let q = a - 60; q <= b + 60; q += 34) wave.push([q, line + 5 * Math.sin(q / 37) + 4 * Math.sin(q / 91 + 1) + R(r, -1.5, 1.5)]);
  const d = C([[a - 60, 1100, 'c'], [...wave[0], 'c'], ...wave.slice(1, -1), [...wave[wave.length - 1], 'c'], [b + 60, 1100, 'c']]);
  let o = at(fn({ sign: false })) + clip(d, `<g opacity=".94">${S.sea()}</g>`);
  // reflection of the shop, broken by ripples
  let ref = ''; for (let i = 0; i < 90; i++) { const u = Math.pow(r(), 1.3), yy = line + 14 + u * 150; ref += P(dab(R(r, a + 60, b - 60), yy, R(r, 30, 90) * (1 + u), 4 + u * 7, r), flip ? (r() < .6 ? '#7CC9BF' : '#F3E3BC') : (r() < .6 ? '#EAF1EA' : '#7FB0CF'), .5 * (1 - u * .7)); }
  // foam where the sea laps at the wall
  let f = ''; const wl = wave.filter(p => p[0] > a + 40 && p[0] < b - 40); for (const [i, p] of wl.entries()) f += P(dab(p[0], p[1] + 1, 46, 11 + (i % 3) * 3, r), '#FFFFF6', .96) + (i % 2 ? P(dab(p[0] + 8, p[1] + 13, 60, 5, r), '#D8F1EA', .8) : '');
  return o + fx('e1', ref + f) + mul(glow((a + b) / 2, line - 60, (b - a) * .55, 110, '#5E8FA6', .3));
}
export function confettiPaint(seed = 5, n = 120, area = [430, 196, 1800, 700]) {
  const r = rng(seed); let o = '';
  for (let i = 0; i < n; i++) { const x = R(r, area[0], area[2]), y = area[1] + Math.pow(r(), 1.25) * (area[3] - area[1]), a = R(r, 0, 360), k = R(r, .9, 1.55) * (i % 5 < 2 ? .86 : 1);
    if (i % 5 < 2) { const g = ['#7FCB55', '#9BDB67', '#5DB04A'][i % 3], p = []; for (let j = 0; j < 14; j++) { const q = j / 14 * Math.PI * 2, m = (j % 2 ? 1.14 : .9) * R(r, .95, 1.05); p.push([Math.cos(q) * 16 * m, Math.sin(q) * 12 * m]); }
      o += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)}) scale(${k.toFixed(2)} ${(k * R(r, .7, 1)).toFixed(2)})">${P(C(p), mix(g, '#2F7A3A', .3))}<g transform="translate(-1.5 -2)">${P(C(p), g)}</g>${P(C([[-11, 0], [0, -2], [11, 1], [0, 1.5]]), '#E4F7B8', .9)}</g>`; }
    else o += `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${a.toFixed(0)}) scale(${k.toFixed(2)})">${P(C([[-8, 0, 's'], [0, 5], [7, 2.6], [7, -2.6], [0, -5]]), '#D9A251')}${P(C([[-8.4, -1, 's'], [-.4, 3.4], [6, 1.4], [6, -3.2], [-.4, -5.6]]), '#FFF6DA')}</g>`; }
  return o;
}
export function bgResult({ winner = 'cuven', confetti = true } = {}) {
  const c = winner === 'cuven', dryShop = c ? cuvenShop : keelShop, wetShop = c ? keelShop : cuvenShop;
  let o = B.defs() + S.sky() + S.sun() + S.clouds();
  // sun fan behind the winner
  let fan = ''; for (let i = 0; i < 11; i++) { const a = (-168 + i * 15.6) * Math.PI / 180, b = a + .12; fan += P(poly([[720, 640], [720 + Math.cos(a) * 1500, 640 + Math.sin(a) * 1500], [720 + Math.cos(b) * 1500, 640 + Math.sin(b) * 1500]]), '#FFF8DC', .34); }
  o += clip(`M0,0H${W}V566H0Z`, blur(fan, 7, [-50, -50, 2450, 760])) + glow(720, 470, 620, 520, '#FFF6D8', .8);
  o += S.sea() + `<g transform="translate(930 0) scale(1.62 1) translate(-1470 0)">${S.shore()}</g>` + fx('e1', S.lighthouse(2128, 541));
  if (c) o += flooded(wetShop, 2165, 232, .64, 640, true); else o += flooded(wetShop, 1080, 232, .64, 640, false);
  // near water: long lazy strokes and glints, so that the front does not go empty
  { const r = rng(321); let q = ''; for (let i = 0; i < 95; i++) { const u = r(), yy = 850 + u * 235, l = (70 + u * 130) * R(r, .5, 1.3); q += P(dab(R(r, 1330, 2360), yy, l, 6 + u * 10 * R(r, .5, 1.2), r), ['#7FD0D2', '#2E8399', '#57B4C0', '#F2FBF2'][Math.floor(r() * 3.6)], R(r, .28, .6)); } o += fx('e1', q); }
  const fl = [[1912, 706, .6, 24, 5, 'c'], [1386, 700, .5, -18, 6, 'b'], [1580, 1002, .84, -20, 7, 'b'], [1784, 1046, .92, 17, 8, 'c'], [2180, 760, .8, -14, 9, 'c'], [2240, 960, 1, 18, 10, 'b']];
  for (const [x, y, s, rot, k, t] of fl) { const w = clip(`M${x - 300},${y - 300}H${x + 300}V${y + 6}H${x - 300}Z`, (t === 'c' ? chair : bucket)(x, y + (t === 'c' ? -14 : -8) * s, s, rot, 50 + k)); o += fx('e1', w + collar(x, y, 130 * s, k)); }
  // dry pier
  const sh = c ? `<g transform="translate(-478 150) scale(.72)">${dryShop()}</g>` : `<g transform="translate(-478 150) scale(.72)">${dryShop()}</g>`;
  o += fx('e1', railing([575, 800, 1040])) + fx('e1', pier()) + mul(blur(P(poly([[-10, 796], [470, 796], [600, 836], [560, 850], [-10, 850]]), '#6E6A94', .5), 7)) + sh;
  o += mul(blur([575, 800, 1040].map(x => P(poly([[x - 16, 782], [x + 6, 778], [x + 90, 806], [x + 70, 814]]), '#6E6A94', .5)).join(''), 5));
  o += glow(720, 960, 760, 200, '#FFF6DA', .75) + mul(glow(2300, 1000, 900, 560, '#7FA0C4', .34) + glow(2000, 300, 700, 320, '#A9BBD4', .25));
  if (confetti) o += fx('e1', confettiPaint());
  return o + B.paper(0, 0, W, H);
}
export default () => svg(W, H, bgResult());
