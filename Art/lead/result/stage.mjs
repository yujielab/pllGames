// The result picture taken apart: sky and sea in evening light, the winner's dry pier, the loser's drowned shop. Cut from toon/result/bg.mjs.
// All functions draw in the coordinates of the 1536 x 1080 frame (the plate goes from x -407 to 1943).
import * as B from '../../toon/result/spaint.mjs';
import * as S from '../../toon/result/sea.mjs';
import { shop as cuvenShop } from '../../toon/result/shop.mjs';
import { shop as keelShop } from '../../toon/result/rival_shop.mjs';
import { svg } from '../../toon/result/toon.mjs'; import { grained } from '../grain.mjs';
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

// evening light: everything painted goes through the same warm filter, so that the plate and the pieces stay one picture
const F0 = `filterUnits="userSpaceOnUse" x="-440" y="-20" width="2420" height="1120" color-interpolation-filters="sRGB"`;
export const dusk = body => { const q = B.uid('dk'); return `<filter id="${q}" ${F0}><feColorMatrix values="1.03 .05 0 0 0  .02 .93 0 0 -.004  .02 0 .85 0 .03  0 0 0 1 0"/></filter><g filter="url(#${q})">${body}</g>`; };
const frame = b => `<g transform="translate(${-OFF} 0)">${b}</g>`;
const SUN = [720, 640], WEDGES = 23;
/** Light yellow wedges all around the sun, 0, 0 = sun. The picture shows the upper half; in the game the wheel turns slowly behind the clouds. */
export const fan = (all = true) => { let d = ''; for (let i = 0; i < (all ? WEDGES : 11); i++) { const a = (-168 + i * (all ? 360 / WEDGES : 15.6)) * Math.PI / 180, b = a + .12; d += P(poly([[0, 0], [Math.cos(a) * 1500, Math.sin(a) * 1500], [Math.cos(b) * 1500, Math.sin(b) * 1500]]), '#FFF8DC', .34); } return blur(d, 7, [-1520, -1520, 3040, 3040]); };
// the evening itself lies over the whole sky
const evening = () => { const g = grad([[0, '#8C9BE0', .42], [.45, '#F0A9A0', .4], [1, '#FFB070', .62]]); return g.def + mul(P(`M0,0H${W}V568H0Z`, g.fill)); };
const nightfall = () => glow(2300, 1000, 900, 560, '#7F8FC4', .36) + glow(0, 1080, 900, 420, '#7F8FC4', .3);
const FLOATS = [[1386, 700, .5, -18, 6, 'b'], [1580, 1002, .84, -20, 7, 'b'], [1784, 1046, .92, 17, 8, 'c'], [2180, 760, .8, -14, 9, 'c'], [2240, 960, 1, 18, 10, 'b']];
/** One thing from the drowned shop, cut at the water line, with its collar of foam. */
const floating = ([x, y, k, rot, n, t]) => fx('e1', clip(`M${x - 300},${y - 300}H${x + 300}V${y + 6}H${x - 300}Z`, (t === 'c' ? chair : bucket)(x, y + (t === 'c' ? -14 : -8) * k, k, rot, 50 + n)) + collar(x, y, 130 * k, n));
/** The sea with the shore and the lighthouse, without anything that moves. */
export function eveningSea() {
  let o = S.sea() + `<filter id="shoredusk" filterUnits="userSpaceOnUse" x="0" y="0" width="2350" height="1080" color-interpolation-filters="sRGB"><feColorMatrix values="1 .02 0 0 .01  .04 .8 0 0 .02  .05 .04 .74 0 .05  0 0 0 1 0"/></filter><g filter="url(#shoredusk)"><g transform="translate(930 0) scale(1.62 1) translate(-1470 0)">${S.shore()}</g>${fx('e1', S.lighthouse(2128, 541))}</g>`;
  const r = rng(321); let q = ''; for (let i = 0; i < 95; i++) { const u = r(), yy = 850 + u * 235, l = (70 + u * 130) * R(r, .5, 1.3); q += P(dab(R(r, -20, 2360), yy, l, 6 + u * 10 * R(r, .5, 1.2), r), ['#7FD0D2', '#2E8399', '#57B4C0', '#F2FBF2'][Math.floor(r() * 3.6)], R(r, .28, .6)); } o += fx('e1', q);
  // the low sun runs over the water
  const s = rng(12); let z = ''; for (let i = 0; i < 120; i++) { const u = Math.pow(s(), 1.5); z += P(dab(720 + (s() + s() - 1) * (150 + u * 420), 572 + u * 500, 22 + u * 90, 3 + u * 6, s), u < .5 ? '#FFE9B0' : '#FFCF9A', .7 - u * .42); }
  return o + fx('e1', z) + glow(720, 572, 620, 60, '#FFD59A', .7);
}
const low = () => glow(720, 470, 620, 520, '#FFF6D8', .8);
export function backdrop() {
  const o = S.sky() + S.sun() + S.clouds() + clip(`M0,0H${W}V566H0Z`, `<g transform="translate(${SUN})">${fan(false)}</g>`) + low() + evening() + eveningSea() + FLOATS.map(floating).join('') + mul(nightfall());
  return B.defs() + dusk(frame(o)) + B.paper(-OFF, 0, W, H);
}
// The same picture taken apart for the game. Everything in the coordinates of the 1536 x 1080 frame.
export const skyLayer = () => B.defs() + dusk(frame(S.sky() + S.sun() + S.banks() + S.wisps() + low() + evening() + `<rect x="0" y="560" width="${W}" height="520" fill="#7FA3AB"/>`)) + B.paper(-OFF, 0, W, H);
export const seaLayer = () => B.defs() + grained(B, dusk(frame(eveningSea() + `<clipPath id="nf"><rect x="0" y="566" width="${W}" height="514"/></clipPath><g style="mix-blend-mode:multiply" clip-path="url(#nf)">${nightfall()}</g>`)));
/** The evening on a cloud alone: the colours of the multiplied sky, taken into the paint. */
export const cloudLayer = i => B.defs() + `<filter id="cl" filterUnits="userSpaceOnUse" x="-600" y="-400" width="1200" height="800" color-interpolation-filters="sRGB"><feColorMatrix values="1 0 0 0 -.02  0 .86 0 0 0  0 0 .84 0 .02  0 0 0 1 0"/></filter><g filter="url(#cl)">${S.oneCloud(i)}</g>`;
export const FLOAT = FLOATS.map(([x, y]) => [x - OFF, y]);
export const floatLayer = i => B.defs() + dusk(frame(floating(FLOATS[i])));
// home: Cuven's white shop, otherwise the rival's teal one
export function dryPier(home = true) {
  let o = fx('e1', railing([575, 800, 1040])) + fx('e1', pier()) + mul(blur(P(poly([[-10, 796], [470, 796], [600, 836], [560, 850], [-10, 850]]), '#6E6A94', .5), 1.5)) + `<g transform="translate(-478 150) scale(.72)">${(home ? cuvenShop : keelShop)()}</g>`;
  o += mul(fx('e1', [575, 800, 1040].map(x => P(poly([[x - 17, 773], [x + 19, 773], [x + 96, 803], [x + 101, 812], [x + 88, 818], [x + 66, 817]]), '#7A6A98', .55)).join('')));          // every post throws a hard shadow that begins at its foot
  return B.defs() + dusk(frame(`<clipPath id="pierw"><path d="M0 0H1700V1080H0Z"/></clipPath><g clip-path="url(#pierw)">${o}</g>`));
}
// the drowned shop: cut at the water line, foam at the walls, its broken reflection below; nothing opaque under the surface
export function drownedShop(home = false) {
  const x = 2165, y = 232, s = .64, line = 640, r = rng(77), a = x - 1360 * s, b = x - 220 * s, wave = [];
  for (let q = a - 60; q <= b + 60; q += 34) wave.push([q, line + 5 * Math.sin(q / 37) + 4 * Math.sin(q / 91 + 1) + R(r, -1.5, 1.5)]);
  const above = C([[a - 400, -200, 'c'], [a - 400, line, 'c'], [...wave[0], 'c'], ...wave.slice(1, -1), [...wave[wave.length - 1], 'c'], [b + 400, line, 'c'], [b + 400, -200, 'c']]);
  let ref = ''; for (let i = 0; i < 90; i++) { const u = Math.pow(r(), 1.3), yy = line + 14 + u * 150; ref += P(dab(R(r, a + 60, b - 60), yy, R(r, 30, 90) * (1 + u), 4 + u * 7, r), home ? (r() < .6 ? '#EAF1EA' : '#7FB0CF') : (r() < .6 ? '#7CC9BF' : '#F3E3BC'), .5 * (1 - u * .7)); }
  let f = ''; for (const [i, p] of wave.filter(p => p[0] > a + 40 && p[0] < b - 40).entries()) f += P(dab(p[0], p[1] + 1, 46, 11 + (i % 3) * 3, r), '#FFFFF6', .96) + (i % 2 ? P(dab(p[0] + 8, p[1] + 13, 60, 5, r), '#D8F1EA', .8) : '');
  return B.defs() + dusk(frame(clip(above, `<g transform="translate(${x} ${y}) scale(${-s} ${s})">${(home ? cuvenShop : keelShop)({ sign: false })}</g>`) + fx('e1', ref + f)));
}
