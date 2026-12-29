// roller.mjs: a wave breaks over our counter. roller(0..4) one action. y = 0 is the back edge of the counter (the rope), x = 0 the middle; about 1690 wide, painted like the sea in the bay.
import * as B from './gouache.mjs';
import { tube, svg, soft as softly } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, clip, sample, poly, lerp, clamp, foam, foamLine, uid, dab, mul } = B;
const HWID = 842;
const env = (x, q = 3) => Math.max(0, 1 - Math.pow(Math.abs(x / HWID), q));
const xs = (n, a = -HWID, b = HWID) => Array.from({ length: n + 1 }, (_, i) => a + (b - a) * i / n);
const wob = (x, s, a = 1) => (Math.sin(x * .0093 + s) * .55 + Math.sin(x * .021 + s * 2.3) * .3 + Math.sin(x * .047 + s * 4.1) * .15) * a;
// foam finger with a round tip, like the ones on the big wave
const finger = (x, y, ang, len, w, curl) => { const S = []; let px = x, py = y, q = ang * Math.PI / 180; for (let i = 0; i <= 5; i++) { S.push([px, py, w * [1.7, 1.25, .98, .88, .84, .7][i]]); px += Math.cos(q) * len / 5; py += Math.sin(q) * len / 5; q += curl * (.5 + i * .35) * Math.PI / 180; } return S; };
export const fingers = list => { const T = list.map(a => finger(...a)), D = T.map(s => tube(s).d).join(''), hi = T.map(s => tube(s.slice(0, 6).map(([x, y, w]) => [x - w * .34, y - w * .36, w * .34])).d).join(''); return `<g transform="translate(5 9)">${fx('e1', P(D, '#7CC3D2'))}</g>` + fx('e1', P(D, '#F2FBF6')) + P(hi, '#FFFFFF', .95); };
export const drops = (l, c = '#EAFAF6') => { let a = '', b = ''; for (const [x, y, q, k = 1.15] of l) { a += C([[x - q, y], [x, y - q * k], [x + q, y], [x, y + q]]); b += C([[x - q * .6, y - q * .2], [x - q * .1, y - q * .75], [x + q * .2, y - q * .2], [x - q * .2, y + q * .2]]); } return `<g transform="translate(2.500 4)">${P(a, '#5FAFC6', .9)}</g>` + P(a, c) + P(b, '#FFFFFF'); };
// clumps of foam along a line; q = biggest radius
export const clumps = (line, q, seed, { step = 9, up = 0, dn = 0, body = {} } = {}) => { const r = rng(seed), s = sample(line, false, step), o = []; s.forEach(([x, y], i) => { const e = clamp(Math.min(i, s.length - 1 - i) / (s.length * .05), .25), k = .3 + .7 * Math.pow(Math.abs(Math.sin(i * .11 + seed) * Math.cos(i * .043 + seed * 2)), .5); o.push([x + R(r, -6, 6), y + R(r, -up, dn), q * e * k * R(r, .5, 1.1)]); }); return foam(o.sort((a, b) => a[1] - b[1]), seed + 3, body); };
// broken strings of small foam that follow the front edge
function strings(top, bot, rows, seed, k = 6, op = .9) { const r = rng(seed); let o = '';
  rows.forEach((v, i) => { let x = -HWID + 60 + R(r, 0, 120); while (x < HWID - 120) { const l = Math.min(R(r, 120, 330), HWID - 50 - x), pts = Array.from({ length: 9 }, (_, j) => { const X = x + l * j / 8; return [X, lerp(top(X), bot(X), v) + 11 * Math.sin(X * .031 + i * 2) + 13 * Math.sin(j / 8 * Math.PI)]; }); o += foamLine(pts, k * (.6 + v * .55) * R(r, .7, 1.15), Math.floor(r() * 90) + 1); x += l + R(r, 50, 210); } });
  return `<g opacity="${op}">${o}</g>`; }
const water = (d, y0, y1, stops) => { const g = grad(stops.map(([o, c, a]) => [o, c, a]), 0, y0, 0, y1, true); return g.def + fx('e1', P(d, g.fill)); };
const flowLines = (n, seed, top, bot, colors, op = [.35, .7], lean = 0) => { const r = rng(seed); let o = ''; for (let i = 0; i < n; i++) { const x = R(r, -HWID + 40, HWID - 40), a = top(x), b = bot(x), v0 = R(r, 0, .5), v1 = Math.min(.98, v0 + R(r, .3, .6)), w = R(r, 2, 8), sp = 1 + .16 * lean; o += P(tube([[x, lerp(a, b, v0), .5], [x * lerp(1, sp, .35) + R(r, -5, 5), lerp(a, b, lerp(v0, v1, .35)), w * .8], [x * lerp(1, sp, .7) + R(r, -7, 7), lerp(a, b, lerp(v0, v1, .7)), w], [x * sp, lerp(a, b, v1), .6]]).d, colors[Math.floor(r() * colors.length)], R(r, ...op)); } return o; };
const cut = (d, body) => clip(d, body);

// The wall stands in the sea: clumps of foam of very different size lie around its foot, loose strings float in front of them, and the water below shows it once more, short and broken.
const foot = (base, i) => { const r = rng(61 + i), X = xs(60, -HWID + 26, HWID - 26); let o = foamLine(X.map(x => [x, base(x) - 7]), 13, 4);
  for (let x = -HWID + 40; x < HWID - 60;) { const l = Math.min(R(r, 70, 250), HWID - 40 - x), q = R(r, 15, 34) * (.45 + .55 * env(x, 5)), y = R(r, -4, 13); o += clumps(Array.from({ length: 8 }, (_, j) => { const a = x + l * j / 7; return [a, base(a) + y + 9 * Math.sin(j / 7 * Math.PI)]; }), q, Math.floor(r() * 900), { step: 9, up: 9, dn: 8 }); x += l + R(r, -14, 46); }
  for (let k = 0; k < 9; k++) { const x = R(r, -700, 620), l = R(r, 60, 190), y = R(r, 30, 52); o += foamLine(Array.from({ length: 6 }, (_, j) => [x + l * j / 5, base(x + l * j / 5) + y + 5 * Math.sin(j * 1.3)]), R(r, 3.5, 6.5), Math.floor(r() * 90) + 1); } return o; };
const mirror = (base, i) => { const r = rng(71 + i); let o = ''; for (let k = 0; k < 74; k++) { const v = r(), x = R(r, -720, 720) * (1 - .22 * v), l = R(r, 60, 210) * (1 - .5 * v), y = base(x) + 12 + 66 * v; o += P(dab(x, y, l, R(r, 5, 11) * (1 - .45 * v), r), ['#1B7D9E', '#2FA7BD', '#8FE6DC', '#DDF8EF'][Math.floor(r() * 3.6)], .74 - .46 * v); } return fx('e1', o); };
function rising(i) {                                     // 0: wall of water stands up behind the counter; 1: its lip folds over towards us
  const H = [268, 372][i], sd = [2.2, 3.1][i], cr = x => -H * Math.pow(env(x, 2.4), .72) * (1 + .13 * wob(x, sd)) - 6, base = x => 6 + 10 * wob(x, 5.5) + 26 * Math.pow(env(x, 2.4), .8), X = xs(46), top = X.map(x => [x, cr(x)]), bot = X.map(x => [x, base(x)]).reverse(), d = C([...top, ...bot]);
  let o = `<g transform="translate(6 10)">${mul(blur(P(C([...X.map(x => [x, base(x) - 26]), ...X.map(x => [x, base(x) + 18]).reverse()]), '#2A5C80', .55), 9))}</g>`;
  o += water(d, -H, 16, i ? [[0, '#7FE3CF', 1], [.3, '#2CA9B8', 1], [.62, '#145F88', 1], [.9, '#1D83A2', 1], [1, '#45BBC6', .96]] : [[0, '#A6EFDC', 1], [.34, '#4EC6CC', 1], [.72, '#1F89A8', 1], [1, '#2FA7BD', .96]]);
  o += cut(d, fx('e1', flowLines(150, 21, cr, base, ['#A4EEDB', '#49C8CB', '#0F5F86', '#7FDDD6', '#D2F8EA'], [.3, .62], -.5)) + glow(-240, -H * .72, 420, H * .4, '#D8FFE6', .55));
  if (i) { // the lip: sunlit sheet, hangs forward over the dark hollow
    const lp = x => cr(x) + (178 + 30 * wob(x, 8)) * Math.pow(env(x, 4), .5), lipD = C([...X.map(x => [x, cr(x) - 2]), ...X.map(x => [x, lp(x)]).reverse()]);
    o += cut(d, mul(blur(P(C([...X.map(x => [x, lp(x) - 30]), ...X.map(x => [x, lp(x) + 54]).reverse()]), '#0E4F7C', .7), 14)));
    o += water(lipD, -H, -H + 190, [[0, '#E4FCF0', 1], [.4, '#8FE6DC', 1], [1, '#35B2C4', 1]]) + cut(lipD, fx('e1', flowLines(110, 33, cr, lp, ['#F4FFF6', '#C9F6EA', '#3FB2C4', '#8FE0DA'], [.4, .75], .3)));
    const r = rng(8), L = []; for (let x = -740; x < 740; x += R(r, 34, 62)) { const e = Math.pow(env(x, 4), .5); L.push([x, lp(x) - 14, 90 - x / 18 + R(r, -12, 12), R(r, 90, 230) * e, R(r, 16, 27) * (.45 + .55 * e), R(r, -9, 9)]); }
    o += fingers(L) + clumps(X.map(x => [x, lp(x) - 6]), 34, 11, { step: 11, up: 26, dn: 12 });
    o += clumps(X.map(x => [x, cr(x)]), 30, 5, { step: 11, up: 20, dn: 18 });
    const dr = []; for (let k = 0; k < 40; k++) { const x = R(r, -720, 720); dr.push(r() < .5 ? [x, cr(x) - R(r, 26, 90), R(r, 4, 12)] : [x, lp(x) + R(r, 90, 230) * env(x), R(r, 4, 11), 1.6]); } o += drops(dr);
  } else {
    const r = rng(6), L = []; for (let x = -720; x < 720; x += R(r, 40, 78)) { const e = Math.pow(env(x, 4), .5); L.push([x, cr(x) + 12, 90 - x / 20 + R(r, -14, 14), R(r, 34, 92) * e, R(r, 12, 20) * (.5 + .5 * e), R(r, -8, 8)]); }
    o += fingers(L) + clumps(X.map(x => [x, cr(x)]), 32, 7, { step: 10, up: 22, dn: 18 });
    const dr = []; for (let k = 0; k < 26; k++) { const x = R(r, -700, 700); dr.push([x, cr(x) - R(r, 24, 84), R(r, 4, 11)]); } o += drops(dr);
  }
  return mirror(base, i) + o + foot(base, i);
}
function slam() {                                        // 2: it lands. Crown of spray at the back, glove-like foam front
  const X = xs(50), back = x => -96 * Math.pow(env(x, 3), .7) * (1 + .35 * wob(x, 4.4)), front = x => (292 + 46 * wob(x, 1.7) + 20 * Math.sin(x * .034)) * Math.pow(env(x, 4.5), .55), d = C([...X.map(x => [x, back(x)]), ...X.map(x => [x, front(x)]).reverse()]), r = rng(17);
  // crown: jets of water thrown up and out
  const J = [], tips = []; for (let x = -700; x <= 700; x += R(r, 58, 96)) { const e = Math.pow(env(x, 3), .6), a = -90 + x / 15 + R(r, -8, 8), l = R(r, 130, 300) * e, w = R(r, 20, 34) * (.5 + .5 * e), q = finger(x, back(x) + 40, a, l, w, x > 0 ? 5 : -5); J.push(tube(q.map((p, k) => [p[0], p[1], p[2] * [1.2, 1, .8, .62, .5, .62][k]])).d); const t = q[5]; tips.push([t[0] + x / 40, t[1] - 26 * e, w * .42], [t[0] + x / 26, t[1] - 52 * e, w * .24]); }
  const g = grad([[0, '#F4FFFA', 1], [.5, '#B9F0E6', 1], [1, '#5CC6CC', 1]], 0, -340, 0, 20, true); let o = `<g transform="translate(6 9)">${fx('e1', P(J.join(''), '#3FA3BC'))}</g>` + g.def + fx('e1', P(J.join(''), g.fill)) + drops(tips);
  o += `<g transform="translate(8 16)">${mul(blur(P(d, '#2A4C70', .5), 12))}</g>` + water(d, -90, 320, [[0, '#BFF3E6', 1], [.28, '#52C6CE', .97], [.65, '#2C9FBB', .88], [1, '#6FD3D6', .66]]);
  o += cut(d, fx('e1', flowLines(170, 41, back, front, ['#E4FCF0', '#8FE6DC', '#1C7FA0', '#49C8CB', '#FFFFFF'], [.35, .75], 1)));
  o += strings(back, x => 290 * Math.pow(env(x, 4.5), .4), [.42, .66], 9, 8);
  const L = []; for (let x = -760; x < 760; x += R(r, 40, 70)) { const e = Math.pow(env(x, 5), .5); L.push([x, front(x) - 26, 90 - x / 13 + R(r, -12, 12), R(r, 60, 130) * e, R(r, 17, 28) * (.4 + .6 * e), R(r, -8, 8)]); }
  o += fingers(L) + clumps(X.map(x => [x, front(x) - 10]), 34, 13, { step: 10, up: 30, dn: 10 }) + clumps(X.map(x => [x, back(x) + 20]), 36, 19, { step: 11, up: 22, dn: 26 });
  const dr = []; for (let k = 0; k < 46; k++) { const x = R(r, -740, 740); dr.push(r() < .55 ? [x, front(x) + R(r, 40, 130), R(r, 4, 11), 1] : [x, back(x) - R(r, 60, 270) * env(x), R(r, 4, 12)]); } return o + drops(dr);
}
const runFront = (x, y, a, s) => (y + a * wob(x, s) + a * .4 * Math.sin(x * .04 + s)) * Math.pow(env(x, 5), .5);
function sheet() {                                       // 3: it runs down over the counter, thin and see-through
  const X = xs(56), back = x => -10 * env(x) + 6 * wob(x, 2), front = x => runFront(x, 470, 62, 3.4), d = C([...X.map(x => [x, back(x)]), ...X.map(x => [x, front(x)]).reverse()]), r = rng(27);
  let o = `<g transform="translate(6 10)">${mul(blur(P(d, '#2A4C70', .3), 9))}</g>` + water(d, 0, 520, [[0, '#8FE3DC', .8], [.3, '#4FBFCB', .56], [.7, '#4DB9C9', .36], [1, '#A6E9E2', .46]]);
  o += cut(d, fx('e1', flowLines(130, 51, back, front, ['#E4FCF0', '#FFFFFF', '#2C9FBB', '#8FE6DC'], [.3, .62], .8)));
  o += strings(back, x => (470 + 14 * wob(x, 3.4)) * Math.pow(env(x, 5), .4), [.3, .53, .74], 15, 8, .85);
  const L = []; for (let x = -770; x < 770; x += R(r, 74, 130)) { const e = Math.pow(env(x, 5), .5); L.push([x, front(x) - 18, 90 - x / 22 + R(r, -8, 8), R(r, 30, 84) * e, R(r, 13, 20) * (.4 + .6 * e), R(r, -6, 6)]); }
  o += fingers(L) + clumps(X.map(x => [x, front(x) - 6]), 24, 23, { step: 9, up: 18, dn: 5 })  + foamLine(X.map(x => [x, back(x) + 4]), 13, 8);
  const dr = []; for (let k = 0; k < 22; k++) { const x = R(r, -720, 720); dr.push([x, front(x) + R(r, 26, 80), R(r, 3, 8), .9]); } return o + drops(dr);
}
function runoff() {                                      // 4: only films, lace and trickles are left
  const r = rng(37), X = xs(56); let o = '', D = '';
  const pool = (cx, cy, a, b, s) => { const p = [], n = 15; for (let j = 0; j < n; j++) { const t = j / n * 6.283, k = 1 + .15 * Math.sin(t * 2 + s) + .1 * Math.sin(t * 5 + s * 2.7); p.push([cx + Math.cos(t) * a * k, cy + Math.sin(t) * b * k + (Math.sin(t) > 0 ? b * .3 * Math.abs(Math.sin(t * 4 + s)) : 0)]); } return C(p); };
  const PL = [[-560, 118, 200, 30, 1], [-180, 210, 180, 32, 2.4], [230, 120, 240, 30, 4], [570, 232, 190, 34, 5.2], [-470, 372, 210, 36, 3.1], [20, 404, 170, 34, .6], [410, 430, 220, 36, 2], [-745, 262, 70, 20, 2.8], [745, 390, 70, 20, 1.2]];
  for (const q of PL) D += pool(...q);
  let tr = ''; for (const [cx, cy, a, b] of PL.slice(0, 7)) { const x = cx + R(r, -.55, .55) * a, y = cy + b * .7, l = R(r, 56, 110), w = R(r, 7, 11); tr += tube([[x, y, w * 2.6], [x + R(r, -4, 4), y + l * .4, w * .8], [x + R(r, -6, 6), y + l * .75, w * .7], [x + R(r, -4, 4), y + l, w * 1.3]]).d; }
  D += tr;
  o += `<g transform="translate(4 7)">${mul(blur(P(D, '#2A4C70', .34), 5))}</g>` + `<g opacity=".6">${fx('e1', P(D, '#7FD6DC'))}</g>` + cut(D, fx('e1', PL.map(([cx, cy, a, b]) => P(dab(cx + a * .1, cy + b * .55, a * 1.5, b * .5, r), '#2A9CBA', .42) + P(dab(cx - a * .34, cy - b * .5, a * .8, b * .2, r), '#FFFFFF', .95) + P(dab(cx + a * .3, cy - b * .22, a * .5, b * .14, r), '#FFFFFF', .75)).join('')));
  o += strings(() => 0, x => 500 + 12 * wob(x, 3.4), [.36, .97], 77, 7, .85);
  o += foamLine(X.filter(x => Math.abs(x) < 800).map(x => [x, 6 + 5 * wob(x, 3)]), 10, 12);
  const dr = []; for (let k = 0; k < 34; k++) dr.push([R(r, -780, 780), R(r, 40, 540), R(r, 4, 9), .8]); return o + drops(dr);
}
export const roller = i => B.defs() + [() => rising(0), () => rising(1), slam, sheet, runoff][i]();
export default () => svg(1800, 4200, '<rect width="1800" height="4200" fill="#A9C2C6"/>', ...[0, 1, 2, 3, 4].map(i => `<rect y="${460 + i * 840 - 60}" width="1800" height="440" fill="#8FA9B4"/><g transform="translate(900 ${460 + i * 840 - 60})">${roller(i)}</g>`));
