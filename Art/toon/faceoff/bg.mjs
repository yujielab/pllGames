// bgRoom(): painted plate 2350 x 1080 for the face-off. No ink. The middle 1536 (x 407-1943) works alone. Sun behind the two noses.
import * as B from './brush.mjs'; import { svg } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, poly, clamp } = B;
export const W = 2350, H = 1080, HZ = 652, SX = 1175, SY = 510;
const ang = (x, y) => Math.atan2(y - SY, x - SX) * 180 / Math.PI;
const NR = 15, ray = (x, y) => { const a = (ang(x, y) + 360 + 6) % 360 / 360 * NR * 2, k = a % 2; return k < 1 ? 1 : 0; };
export function sky() {
  const D = `M0,0H${W}V${HZ + 6}H0Z`, ramp = ['#FFF0B8', '#FFDB97', '#FFC088', '#FBA98C', '#D9B7A6', '#8FC3C0', '#4FADBD', '#3596B1'], T = (x, y) => Math.hypot((x - SX) * .72, (y - SY) * 1.08) / 780;
  const q = B.uid('sk'), g = `<radialGradient id="${q}" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="780" gradientTransform="translate(${SX} ${SY}) scale(1.39 .926)">${ramp.map((c, i) => `<stop offset="${i / 7}" stop-color="${c}"/>`).join('')}</radialGradient>`;
  let o = g + P(D, `url(#${q})`);
  // speed rays: soft wedges, then brush marks that all run away from the sun
  let w = ''; for (let i = 0; i < NR; i++) { const a = (i * 2 / (NR * 2) * 360 - 6) * Math.PI / 180, b = ((i * 2 + 1) / (NR * 2) * 360 - 6) * Math.PI / 180, L = 1700; w += `M${SX} ${SY}L${(SX + Math.cos(a) * L).toFixed(0)} ${(SY + Math.sin(a) * L).toFixed(0)}L${(SX + Math.cos(b) * L).toFixed(0)} ${(SY + Math.sin(b) * L).toFixed(0)}Z`; }
  o += clip(D, blur(P(w, '#FFF3C4', .3), 7));
  const col = v => (x, y, r) => { const t = T(x, y) + R(r, -v, v), k = ray(x, y); return mix(tone(ramp, clamp(t)), k ? '#FFF4CC' : tone(['#FF9C7C', '#F08C80', '#2F86A4'], clamp(t)), k ? .22 : .16); };
  o += fx('silkH', strokes(D, col(.05), { n: 520, len: 260, w: 34, dir: ang, wob: 2, op: [.25, .6], seed: 4, rag: 1.4 })) + fx('e1', strokes(D, col(.07), { n: 260, len: 200, w: 20, dir: ang, wob: 2, op: [.2, .5], seed: 9, rag: 1.6 }));
  return o + glow(SX, SY, 560, 420, '#FFF2B8', .75);
}
export const sun = () => glow(SX, SY, 330, 330, '#FFF6CE', .95) + fx('e1', P(B.C([[0, -1], [.71, -.71], [1, 0], [.71, .71], [0, 1], [-.71, .71], [-1, 0], [-.71, -.71]].map(([a, b]) => [SX + a * 176, SY + b * 176])), '#FFEDA6') + P(C([[0, -1], [.71, -.71], [1, 0], [.71, .71], [0, 1], [-.71, .71], [-1, 0], [-.71, -.71]].map(([a, b]) => [SX - 6 + a * 158, SY - 8 + b * 158])), '#FFF1B4')) + blur(P(B.poly([[SX - 170, SY + 60], [SX + 170, SY + 60], [SX + 190, HZ], [SX - 190, HZ]]), '#FFB27A', .55), 26);
// long evening clouds, lit from the sun's side
const LOW = [[-.55, -.5, .56], [.4, -.42, .44], [-1.25, -.12, .46], [1.1, -.14, .54], [-1.95, .16, .3], [1.9, .14, .34], [-.05, .05, .74], [2.45, .3, .18]], TALL = [[.3, -1.35, .52], [-.3, -.98, .66], [.78, -.8, .5], [1.05, -.2, .56], [-.95, -.1, .52], [.12, -.38, .86], [-1.45, .3, .34], [1.6, .3, .36], [-.55, .28, .6], [.72, .3, .56]], FOOT = [[-2, .5, .5], [2, .5, .5], [-1.1, .75, .6], [1.1, .75, .6], [0, .8, .7]];
const evening = (x, y, s, lobes, seed, op) => B.cloud(x, y, s, lobes, { seed, op, light: '#FFF0C8', mid: '#FFD3AE', shade: '#E9A7A0', deep: '#C58DA4', base: seed < 6 ? .42 : .6 });
/** [x, y, size, shape, seed, opacity]; the first two are the big ones at the sides. */
export const CLOUDS = [[150, 350, 120, TALL.concat(FOOT), 3, .9], [2215, 330, 120, TALL.map(([a, b, k]) => [-a, b, k]).concat(FOOT), 5, .9], [560, 190, 66, LOW, 7, .8], [1830, 210, 70, LOW, 8, .8], [1120, 92, 46, LOW, 9, .55]];
/** One cloud around 0, 0, for the game, where they drift. The two big ones dissolve in the haze above the hills. */
export const oneCloud = i => { const [, , s, shape, seed, op] = CLOUDS[i], q = B.uid('oc'); const c = evening(0, 0, s, shape, seed, op); return i > 1 ? c : `<linearGradient id="${q}g" gradientUnits="userSpaceOnUse" x1="0" y1="66" x2="0" y2="170"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${q}" maskUnits="userSpaceOnUse" x="-420" y="-320" width="840" height="560"><rect x="-420" y="-320" width="840" height="560" fill="url(#${q}g)"/></mask><g mask="url(#${q})">${c}</g>`; };
export const haze = () => blur(P('M-40,440H420V560H-40ZM1960,420H2390V560H1960Z', '#7FBCC2', .75), 26);
function bankClouds() { const c = CLOUDS.map(a => evening(...a)); return c[0] + c[1] + haze() + c[2] + c[3] + c[4]; }
export function hills() {
  const h = (p, ramp, s) => fx('e2', surf(C(p), ramp, { n: 50, len: 100, w: 14, seed: s, hi: .3, lo: 0, vary: .4 })), Z = HZ + 6;
  return h([[-20, Z, 'c'], [-20, 560], [120, 540], [300, 566], [480, 586], [640, 604], [800, 634], [880, Z, 'c']], ['#D9A5A6', '#BC8FA6', '#9F83A8'], 2) + h([[1470, Z, 'c'], [1560, 634], [1720, 600], [1880, 580], [2060, 548], [2220, 560], [2370, 536], [2370, Z, 'c']], ['#D9A5A6', '#BC8FA6', '#9F83A8'], 3);
}
export function sea() {
  const r = rng(15), g = grad([[0, '#FFC58E'], [.1, '#E9A98F'], [.26, '#7FAFB2'], [.55, '#3C96A8'], [1, '#22708C']]); let o = g.def + P(`M0,${HZ}H${W}V1080H0Z`, g.fill), a = '', q = '';
  for (let i = 0; i < 260; i++) { const u = Math.pow(r(), 1.2), y = HZ + 5 + u * 430, x = R(r, -60, W + 60), near = Math.exp(-Math.pow((x - SX) / (180 + u * 330), 2)); a += P(flat(x, y, R(r, 90, 220) + u * 240, 5 + u * 24, R(r, -1.2, 1.2), r, { rag: 1.6 }), r() < near * .8 ? tone(['#FFE0A2', '#FFC08C', '#F0A58E', '#B9A6A2'], u + R(r, -.2, .2)) : tone(['#D3A79C', '#7DB3B5', '#4A9FAE', '#2B829B', '#24708C'], u * 1.1 + R(r, -.14, .16)), .55); }
  o += fx('silkH', a);
  for (let i = 0; i < 150; i++) { const u = Math.pow(r(), 1.5); q += P(flat(SX + (r() + r() - 1) * (170 + u * 330), HZ + 6 + u * 420, 24 + u * 90, 3 + u * 7, 0, r, { rag: 2.4, taper: .5 }), u < .5 ? '#FFF3C4' : '#FFDCA6', .75 - u * .45); }
  return o + fx('dryH', q) + glow(SX, HZ + 10, 460, 60, '#FFF1BC', .8);
}
// shop silhouettes. dir = side on which the sun strikes. Local origin: middle of the deck line.
function shop(x, y, s, m, kind) {
  const p = (...q) => C(q.map(([a, b, c]) => [x + a * s * m, y + b * s, c === 0 ? undefined : 'c'].filter(v => v !== undefined))), A = '#7A5C8C', D = '#5B4A7E', L = '#C98D9B', rim = '#FFD9A0'; let o = '';
  // pier: posts, deck
  for (let i = -9; i < 6; i++) { const a = i * 74 + 20; if (a > 330) continue; o += P(p([a, 10], [a + 18, 10], [a + 20, 150], [a - 3, 150]), i % 2 ? D : A); }
  o += P(p([-900, -2], [330, -6], [336, 20], [-900, 26]), D) + P(p([-900, -4], [332, -8], [332, -1], [-900, 4]), L);
  if (kind === 'dog') {
    o += P(p([-150, 0], [-156, -190], [152, -196], [148, 0]), A) + P(p([-190, -176], [-120, -290], [-20, -298], [118, -286], [192, -182]), D) + P(p([70, -286], [72, -330], [100, -330], [100, -284]), D);
    o += P(p([-96, -152], [100, -156], [100, -64], [-96, -62]), '#FFE08A') + P(p([-6, -154], [2, -154], [2, -62], [-6, -62]), D) + P(p([-118, -172], [120, -178], [134, -138], [-132, -132]), '#D98A94') + [-118, -52, 14, 80].map(a => P(p([a, -172], [a + 32, -173], [a + 34, -137], [a - 1, -135]), '#F4C3A8')).join('') + P(p([-116, -62], [118, -64], [120, -50], [-118, -48]), L);
    o += P(p([124, -190], [150, -196], [147, 0], [134, 0]), rim, .75) + P(p([112, -284], [120, -286], [194, -184], [180, -182]), rim, .85);
    // paper-boat sign on the roof
    o += P(p([-24, -296], [-18, -296], [-18, -330], [-24, -330]), D) + P(p([-86, -372], [-22, -346], [44, -374], [20, -326], [-62, -324]), '#8E6593') + P(p([-22, -414], [10, -352], [-22, -344], [-52, -352]), '#C98D9B');
  } else {
    o += P(p([-140, 0], [-148, -204], [150, -200], [150, 0]), A) + P(C([[x - 176 * s * m, y - 192 * s, 'c'], [x - 130 * s * m, y - 262 * s], [x, y - 292 * s], [x + 132 * s * m, y - 258 * s], [x + 180 * s * m, y - 188 * s, 'c']]), D) + P(p([-90, -270], [-88, -336], [-44, -342], [-44, -278]), A) + P(p([-94, -334], [-92, -350], [-40, -356], [-40, -338]), D);
    o += P(p([-90, -156], [96, -152], [96, -60], [-90, -60]), '#FFE08A') + P(p([0, -156], [8, -156], [8, -60], [0, -60]), D) + P(p([-112, -178], [122, -174], [138, -134], [-124, -136]), '#5FA7AE') + [-112, -46, 20, 86].map(a => P(p([a, -177], [a + 32, -176], [a + 34, -138], [a - 1, -138]), '#F1D2B4')).join('') + P(p([-112, -60], [116, -62], [118, -48], [-114, -46]), L);
    o += P(p([126, -198], [150, -200], [149, 0], [136, 0]), rim, .75) + P(C([[x + 60 * s * m, y - 282 * s, 'c'], [x + 136 * s * m, y - 256 * s], [x + 182 * s * m, y - 188 * s, 'c'], [x + 166 * s * m, y - 190 * s, 'c'], [x + 124 * s * m, y - 244 * s]]), rim, .85);
    // fish weather vane
    o += P(p([28, -288], [34, -288], [34, -346], [28, -346]), D) + P(C([[x - 24 * s * m, y - 362 * s, 'c'], [x - 6 * s * m, y - 366 * s], [x + 30 * s * m, y - 386 * s], [x + 76 * s * m, y - 364 * s], [x + 32 * s * m, y - 342 * s], [x - 6 * s * m, y - 358 * s], [x - 26 * s * m, y - 340 * s, 'c'], [x - 18 * s * m, y - 362 * s]]), '#5B4A7E');
  }
  return o + '';
}
const lamps = (x, y, s, m) => glow(x, y - 108 * s, 170 * s, 110 * s, '#FFE29A', .55);
export function piers() {
  const a = shop(646, 690, 1.0, 1, 'dog') + lamps(646, 690, 1), b = shop(1700, 690, 1.0, -1, 'cat') + lamps(1700, 690, 1);
  // reflections of the lit windows
  const r = rng(6); let q = ''; for (const x of [646, 1700]) for (let i = 0; i < 16; i++) q += P(dab(x + R(r, -70, 70), 740 + i * 13, R(r, 50, 130), 5 + i * .5, r), '#FFDFA0', .5 - i * .026);
  return fx('e1', `<g opacity=".95">${a}${b}</g>` + q);
}
export function barrel(shade = true) { // the round table of honour: calm dark staves, so that a ticket and a button can sit on it
  const x0 = 545, x1 = 991, cx = SX, r = rng(31), hw = t => 196 + 38 * Math.sin((.12 + t * .7) * Math.PI), Y = t => 828 + t * 290; let o = '';
  const N = 9, X = (u, t) => cx + Math.sin((u - .5) * Math.PI) * hw(t), pt = (u, t) => [X(u, t), Y(t) + 20 * Math.cos((u - .5) * Math.PI)], ramp = ['#C98A62', '#A9694F', '#7E4A48', '#573444'];
  for (let i = 0; i < N; i++) { const a = i / N, b = (i + 1) / N, d = C([[...pt(a, 0), 'c'], [...pt(b, 0), 'c'], pt(b, .3), pt(b, .6), [...pt(b, 1), 'c'], [...pt(a, 1), 'c'], pt(a, .6), pt(a, .3)]); const e = Math.abs((a + b) / 2 - .42) * 1.5; o += surf(d, ramp, { n: 14, len: 120, w: 12, dir: 90, wob: 3, seed: 40 + i, base: .1 + e * .8, ax: .1, ay: .3, vary: .22, hi: .3, lo: .55, ew: 4 }); }
  const hoop = (t0, t1) => { const p = []; for (let i = 0; i <= 14; i++) p.push(pt(i / 14, t0)); for (let i = 14; i >= 0; i--) p.push(pt(i / 14, t1)); const g = grad([[0, '#5B5878'], [.3, '#B9A7B4'], [.5, '#7C7494'], [1, '#3C3656']], 0, 0, 1, 0); return g.def + P(poly(p), g.fill); };
  o += hoop(.07, .16) + hoop(.62, .72);
  const top = t => { const p = []; for (let i = 0; i < 40; i++) { const a = i / 20 * Math.PI; p.push([cx + Math.cos(a) * hw(0) * t, 830 + Math.sin(a) * 24 * t]); } return poly(p); };
  o += P(top(1.03), '#6B4048') + surf(top(1), ['#F2C08C', '#D99A6C', '#B0705A'], { n: 24, len: 160, w: 9, seed: 6, hi: .7, lo: .3 }) + dry([[cx - 160, 826], [cx, 832], [cx + 160, 826]], 26, '#8E5548', { op: .45, b: 4, seed: 3 });
  return fx('e1', o) + (shade ? mul(glow(cx + 60, 1010, 330, 200, '#7C5F86', .5)) : '');
}
/** Evening in both lower corners. */
export const shades = () => glow(-40, 1120, 760, 420, '#8E86B8', .6) + glow(2390, 1120, 760, 420, '#8E86B8', .6);
export function bgRoom({ table = true } = {}) {
  let o = B.defs() + sky() + bankClouds() + sun() + hills() + sea() + piers() + (table ? barrel() : '');
  o += mul(shades());
  return o + B.paper(0, 0, W, H);
}
export default () => svg(W, H, bgRoom());
