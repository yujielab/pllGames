// flood.mjs: the rival's shop in five steps of the flood, plate coordinates of shop.mjs. shopStage(i) is the house with its water, ledgeStage(i) only what must cover the chef.
// 0 dry, 1 wet deck, 2 water at the sill and things floating, 3 half under with a tilted roof, 4 only roof and window above the water. The sill never moves (the chef stands at SILL).
import * as B from './paint.mjs';
import { parts as S, RIVAL_WINDOW, fish, foam, foamLine, ropeLine } from './shop.mjs';
import { tube } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, flat, dab, clip, dry, board, box, mul, poly, lerp, clamp } = B;
export const SILL = [1181, 376];
export const LEVEL = [472, 407, 389, 357, 334];                                // water line at the front wall
const TILT = [0, 0, -.8, 2.4, -3.2], ROOF = [[0, 0, 0], [0, 0, 0], [0, 0, 0], [5.5, 0, -6], [-10, -10, 4]];
const rot = (a, x, y, b) => a ? `<g transform="rotate(${a} ${x} ${y})">${b}</g>` : b, house = (i, b) => rot(TILT[i], ...SILL, b);

// ---------- water ----------
const surface = (i, x) => { const y = LEVEL[i], a = 846 - 74, b = 1508 + 74, q = clamp(Math.min(x - a, b - x) / 120); return y + (1 - q) * (1 - q) * (i > 2 ? 62 : 36) + 2.4 * Math.sin(x / 25 + i * 2) + 1.5 * Math.sin(x / 9.5 + i); };
function sheet(i) {                                                             // the raised water in front of the house, fades into the open sea on all sides
  const r = rng(77 + i), y = LEVEL[i], a = 772, b = 1582, bot = 520, top = []; for (let x = a; x <= b; x += 7) top.push([x, surface(i, x)]);
  const d = poly([...top, [b, bot], [a, bot]]), g = grad([[0, '#9BE6DF'], [.12, '#56C5CC'], [.42, '#2FA3B9'], [1, '#2389A6']]), mx = grad([[0, '#000'], [.17, '#fff'], [.83, '#fff'], [1, '#000']], 0, 0, 1, 0), my = grad([[0, '#fff'], [.66, '#fff'], [1, '#000']]), m = B.uid('fm'), n = B.uid('fn'); let s = '', l = '';
  for (let k = 0; k < 110; k++) { const u = Math.pow(r(), 1.1); s += P(flat(R(r, a, b), y + 8 + u * (bot - y - 6), 60 + u * 130, 5 + u * 15, R(r, -1.4, 1.4), r, { rag: 1.4, taper: .4 }), tone(['#A9EAE2', '#5EC8CE', '#2FA3B9', '#187C9C'], u * .7 + R(r, -.2, .35)), .55); }
  for (let k = 0; k < 64; k++) { const u = Math.pow(r(), 1.1); l += P(dab(R(r, a, b), y + 12 + u * (bot - y - 14), R(r, 18, 58) * (.6 + u), R(r, 2.2, 4.4) * (.7 + u * .7), r), r() < .72 ? '#F4FCF4' : '#187C9C', R(r, .5, .85)); }
  const rect = q => `x="${a}" y="280" width="${b - a}" height="250"`;
  return `${mx.def}${my.def}${g.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${rect()}><rect ${rect()} fill="${mx.fill}"/></mask><mask id="${n}" maskUnits="userSpaceOnUse" ${rect()}><rect x="${a}" y="${y - 24}" width="${b - a}" height="${bot - y + 24}" fill="${my.fill}"/></mask><g mask="url(#${m})"><g mask="url(#${n})"><g opacity=".96">${fx('e1', P(d, g.fill))}</g>${clip(d, fx('silkH', s) + fx('e1', l))}</g></g>`;
}
const line = (i, x0, x1, dy = 0) => Array.from({ length: 40 }, (_, k) => { const x = lerp(x0, x1, k / 39); return [x, surface(i, x) + dy]; });
const ring = (x, y, w, s = 1) => P(dab(x + 3, y + 7, w * 1.3, 11, rng(s)), '#146283', .5) + foamLine(Array.from({ length: 7 }, (_, i) => [x - w * .6 + i * w * 1.2 / 6, y + 4 * Math.sin(i / 6 * Math.PI)]), 7, s);
const swim = (x, y, a, w, body, s, sink = 8) => fx('e1', clip(`M${x - 110},${y - 160}H${x + 110}V${y}H${x - 110}Z`, S.put(x, y + sink, a, body))) + ring(x, y, w, s);
// red and white lifebuoy, lying in the water
const buoyRing = () => { const r = rng(8), o = C([[-30, 0], [-22, -11], [0, -16], [22, -11], [30, 0], [22, 10], [0, 14], [-22, 10]]), h = C([[-13, 0], [0, -6], [13, 0], [0, 5]]); return `<path d="${o}${h}" fill-rule="evenodd" fill="#FFF8E8"/>` + clip(o, P('M-34,-20H-16L-10,20H-34Z', '#E8664F') + P('M16,-20H34V20H10Z', '#D9553F') + P(dab(-8, -11, 26, 4, r, -8), '#FFFFFF', .9)) + `<path d="${h}" fill="#2389A6"/>`; };
const bottle = () => P(C([[-9, 0, 'c'], [-10, -24], [-4, -32], [-4, -42, 'c'], [4, -42, 'c'], [4, -32], [10, -24], [9, 0, 'c']]), '#6DB07A') + P(C([[-7, -4], [-7, -22], [-4, -27], [-4, -6]]), '#D3F2C4', .9) + P(box(-4.5, -49, 9, 9, rng(4), { j: .4, amp: .2 }), '#C98B5A') + P(box(-6, -20, 12, 11, rng(5), { j: .6, amp: .3 }), '#FFF3D6');
const plank = () => surf(board([[-44, -7], [44, -9], [45, 2], [-43, 4]], rng(6), { j: 2 }), S.WOOD, { n: 10, len: 50, w: 5, seed: 6, hi: .8, ew: 2.6 });
const barrel = () => { const r = rng(9), d = C([[-19, -52, 'c'], [19, -52, 'c'], [26, -26], [20, 0, 'c'], [-20, 0, 'c'], [-26, -26]]); return surf(d, S.WOOD, { n: 14, len: 40, w: 6, dir: 90, ax: .7, ay: .1, seed: 9, ew: 3 }) + [-42, -12].map(y => `<path d="M-24,${y}Q0,${y + 6} 24,${y}" fill="none" stroke="#5F7C94" stroke-width="6"/><path d="M-23,${y - 1}Q-12,${y + 3} 0,${y + 3}" fill="none" stroke="#C9DCE4" stroke-width="2"/>`).join('') + P(C([[-19, -52], [0, -57], [19, -52], [0, -47]]), '#8E6748'); };
const drops = (list, c = '#EAFAF6') => list.map(([x, y, q]) => P(C([[x, y - q * 2, 's'], [x + q, y], [x, y + q], [x - q, y]]), '#5FB4C9') + P(C([[x - 1, y - q * 1.7, 's'], [x + q * .7, y], [x - 1, y + q * .7], [x - q, y]]), c)).join('');
const bubbles = list => list.map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#CFF3EE" fill-opacity=".55" stroke="#F4FFFA" stroke-width="${(q * .28).toFixed(1)}"/><circle cx="${x - q * .35}" cy="${y - q * .4}" r="${(q * .25).toFixed(1)}" fill="#fff"/>`).join('');

// ---------- what stands behind the water ----------
function railTips(i) {                                                          // the boardwalk has gone under, its posts still show the way
  const a = [1470, 402], b = [1932, 322]; let o = ''; const up = [0, 0, 30, 21, 12][i];
  for (let k = 9; k >= 0; k--) { const t = k / 10 + .06, q = 1 - Math.pow(1 - t, 1.55), x = lerp(a[0], b[0], q), s = lerp(1, .16, q), y = lerp(a[1], b[1], q) - (32 - up) * s * .8; o += S.post(x + 6 * s, y - up * s, y + 3 * s, 5.5 * s, 50 + k, { ew: 2 * s, w: 4 * s + 1 }) + P(dab(x + 6 * s, y + 3 * s, 34 * s, 7 * s, rng(k)), '#F2FBF6', .95) + P(dab(x + 9 * s, y + 10 * s, 30 * s, 6 * s, rng(k + 20)), '#1C6D92', .35); }
  return o;
}
function wetDeck() {                                                            // a first sheet of water runs over the front half of the planks
  const r = rng(61), top = []; for (let x = 838; x <= 1516; x += 13) { const u = (x - 838) / 678, e = Math.sin(u * Math.PI); top.push([x, 414 - 9 * Math.pow(Math.abs(Math.sin(x / 47)), .7) * e - 5 * Math.sin(x / 113 + 1) * e + (1 - e) * 10]); }
  const d = C([...top, [1540, 440], [1500, 500, 's'], [850, 500, 's'], [812, 440]]), g = grad([[0, '#BDF0E6', .72], [.2, '#5CC6CE', .86], [.42, '#34A5BA', .93], [.62, '#2C97B0', .6], [1, '#2C97B0', 0]]); let o = mul(clip(poly([[X(-331, 386), 386], [X(331, 386), 386], [1508, 430], [846, 430]]), glow(1180, 408, 420, 34, '#4E7C92', .55))), s = '';
  for (let k = 0; k < 9; k++) { const x = 930 + k * 62 + R(r, -12, 12), w = R(r, 34, 62); s += P(dab(x, 398 + (k % 3) * 2, w, 7, r), '#7FD3D6', .85) + P(dab(x - w * .1, 397 + (k % 3) * 2, w * .5, 2.4, r), '#F6FFFA', .95); }
  for (let k = 0; k < 16; k++) s += P(dab(R(r, 870, 1490), R(r, 418, 446), R(r, 24, 70), R(r, 2.4, 4.4), r), k % 3 ? '#F4FFFA' : '#1F86A4', .8);
  return o + g.def + fx('e1', P(d, g.fill) + s) + foamLine(top, 8.5, 5) + foamLine([[838, 440], [1000, 446], [1180, 443], [1360, 447], [1516, 441]], 8, 8);
}
const X = (u, y) => 1175 + u * (y - 40) / (S.FR - 40);
const spill = [[880, 12], [962, 17], [1052, 11], [1146, 16], [1262, 13], [1338, 18], [1446, 12]].map(([x, w]) => { const y0 = 430, n = 40 + (x % 9) * 2; return P(poly([[x - w, y0], [x + w, y0], [x + w * .7, y0 + n], [x - w * .75, y0 + n]]), '#BFF1E8', .75) + P(poly([[x - w * .5, y0], [x - w * .1, y0], [x - w * .1, y0 + n], [x - w * .45, y0 + n]]), '#FFFFFF', .85); }).join('');
// the dark under a roof that has come loose
const attic = i => P(C(i === 3 ? [[910, 152, 'c'], [908, 112, 'c'], [1190, 122, 'c'], [1440, 150, 'c'], [1440, 178, 'c'], [910, 176, 'c']] : [[1120, 160, 'c'], [1240, 132, 'c'], [1450, 96, 'c'], [1446, 176, 'c'], [1120, 178, 'c']]), '#3B3048') + (i === 3 ? [0, 1, 2, 3, 4] : [3, 4, 5]).map(k => P(box(930 + k * 98, i === 3 ? 122 : 116, 9, 54, rng(k)), '#6E5148')).join('');
function building(i) {
  const W0 = S.wb(906, 140, 538, 262, rng(1), { j: 0 }), r = rng(1), [ra, dx, dy] = ROOF[i];
  let o = fx('e1', S.wall()) + clip(W0, mul(blur(P(poly([[880, 140], [1470, 140], [1472, 178], [1200, 184], [880, 176]]), '#3E5A92', .5) + P(poly([[1010, 180], [1372, 180], [1376, 240], [1010, 226]]), '#3E5A92', .5), 5) + glow(1500, 400, 330, 200, '#6F8FB4', .5)) + glow(930, 200, 190, 170, '#FFF1C4', .5) +
    (i > 1 ? mul(blur(P(poly([[880, LEVEL[i] - 46], [1470, LEVEL[i] - 46], [1470, 420], [880, 420]]), '#2B7F9C', .55), 7)) + fx('e1', [920, 958, 1392, 1424].map((x, k) => P(poly([[x, LEVEL[i] - 66 + k * 5], [x + 5, LEVEL[i] - 66 + k * 5], [x + 4, LEVEL[i] - 20], [x + 1, LEVEL[i] - 20]]), '#DDF7EF', .7)).join('')) : ''));
  if (i === 4) o = clip(poly([[780, 203], [1480, 78], [1480, 420], [780, 420]]), o);
  const L = S.shutter(976, 52, 501), RR = S.shutter(1324, 52, 502, 1);
  o += fx('e1', (i === 3 ? rot(-9, 1026, 222, L) : i === 4 ? '' : L) + (i === 4 ? rot(11, 1326, 220, RR) : RR) + surf(S.wb(1028, 200, 15, 190, r), S.CREAM, { n: 14, len: 50, w: 5, dir: 90, seed: 81, ew: 3 }) + surf(S.wb(1310, 200, 14, 190, r), S.CREAM, { n: 14, len: 50, w: 5, dir: 90, base: .25, seed: 82, ew: 3 })) + S.interior();
  const sign = i < 2 ? S.fishRopes(1430, 212, 9) + fish(1430, 212, 9, .92) : i === 2 ? hang(1438, 107, 1440, 176, 74) : i === 3 ? hang(1440, 118, 1452, 190, 84) : '';
  return o + (i > 2 ? fx('e1', attic(i)) : '') + (i === 4 ? fx('e1', S.awning()) : '') + rot(ra, 1180 + dx, 140, `<g transform="translate(${dx} ${dy})">${fx('e1', S.roof())}</g>`) + (i === 4 ? '' : fx('e1', S.awning())) + fx('e1', sign);
}
// one rope of the sign has torn: the fish dangles by its tail
const hang = (x, y, fx0, fy0, a) => { const q = a * Math.PI / 180, ex = fx0 - Math.cos(q) * -30 * .92, k = [fx0 + 34 * .8 * Math.cos(q + Math.PI) , fy0 + 34 * .8 * Math.sin(q + Math.PI)]; return `<path d="M${x},${y}Q${x + 4},${(y + k[1]) / 2} ${k[0]},${k[1]}" stroke="#8E7053" stroke-width="5" fill="none"/><path d="M${x - 1},${y}Q${x + 3},${(y + k[1]) / 2} ${k[0] - 1},${k[1]}" stroke="#E6CEA0" stroke-width="2.6" stroke-dasharray="4 2.4" fill="none"/>` + fish(fx0, fy0, a, .84); };

// ---------- the stages ----------
const sill = i => house(i, fx('e1', S.brackets()) + S.ledgeArt());
function front(i) {                                                             // everything in front of the wall from the water line down
  if (i < 2) return '';
  const y = LEVEL[i], W = [0, 0, [898, 1452], [904, 1450], [900, 1446]][i];
  let o = sheet(i) + foamLine(line(i, W[0], W[1], 1), i > 2 ? 10 : 8.5, 5) + P(dab(W[0] - 10, y + 12, 70, 6, rng(2)), '#F2FBF6', .8) + P(dab(W[1] + 14, y + 14, 80, 6, rng(3)), '#F2FBF6', .8);
  if (i === 2) o += swim(962, y + 34, -12, 60, S.crate(50, 40, 3), 3, 11) + swim(1398, y + 27, 16, 46, S.crate(42, 34, 7), 7, 9) + swim(1296, y + 42, -20, 42, bucket(), 5, 7) + swim(1474, y + 46, 15, 80, S.chair(), 6, 6) + swim(1080, y + 44, 0, 62, buoyRing(), 9, 5) + fx('e1', S.put(1186, y + 60, 4, plank()));
  if (i === 3) o += swim(950, y + 48, 13, 60, S.crate(50, 40, 3), 3, 14) + swim(1424, y + 40, -16, 62, barrel(), 7, 14) + swim(1060, y + 66, 22, 24, bottle(), 5, 6) + swim(1500, y + 74, 20, 80, S.chair(), 6, -2) + swim(1326, y + 72, 0, 64, buoyRing(), 9, 5) + fx('e1', S.put(1192, y + 78, -5, plank()));
  if (i === 4) o += swim(1500, y + 60, 14, 62, barrel(), 7, 16) + swim(950, y + 74, -7, 64, buoyRing(), 9, 5) + fx('e1', S.put(1190, y + 104, -6, plank())) + swim(1046, y + 96, -18, 24, bottle(), 5, 6) + fx('e1', clip(`M1220,${y - 60}H1480V${y + 58}H1220Z`, fish(1340, y + 44, 10, .84))) + ring(1346, y + 58, 112, 4) + bubbles([[870, y + 34, 7], [886, y + 18, 4.6], [861, y + 14, 3.4], [1180, y + 52, 6.5], [1197, y + 38, 4], [1520, y + 30, 5]]);
  return o;
}
const bucket = () => S.bucket();
export function shopStage(i = 0) {
  let o = i < 2 ? fx('e1', S.pierBack()) + fx('e1', S.deckTop() + S.deckFront(i > 0)) + mul(blur(P(poly([[912, 392], [1440, 392], [1500, 408], [1506, 420], [1300, 416], [960, 414], [925, 408]]), '#5F6496', .6), 4)) : fx('e1', railTips(i));
  if (i === 1) o += fx('e1', spill);
  o += house(i, building(i));
  if (i < 2) { const sh = (x, y, w) => mul(blur(P(dab(x + 8, y, w, 11, rng(1)), '#5F6496', .6), 3)); if (i === 1) o += wetDeck();
    o += sill(i) + fx('e1', S.net()) + (i ? swim(948, 414, -7, 58, S.crate(48, 40, 3), 3, 4) + swim(1026, 424, 74, 36, S.put(-6, 8, 0, bucket()), 5, 8) : sh(944, 406, 66) + fx('e1', S.put(944, 408, 1, S.crate(48, 40, 3)) + S.put(938, 367, -4, S.crate(40, 32, 7)) + S.put(1016, 412, 0, bucket(), .9))) +
      fx('e1', S.post(859, 358, 428, 11, 61) + S.post(1496, 356, 428, 11, 62) + ropeLine([[851, 380], [860, 384], [868, 380]], 8, 1) + ropeLine([[1488, 378], [1497, 382], [1505, 378]], 8, 2)) + (i ? ring(859, 428, 40, 3) + ring(1496, 428, 40, 6) + fx('e1', drops([[1040, 402, 4], [1322, 404, 4.6], [1160, 403, 3.4]])) : ''); }
  if (i === 2) o += front(2) + sill(2) + under2() + fx('e1', S.post(859, 356, 412, 11, 61) + S.post(1496, 354, 412, 11, 62)) + ring(859, 412, 40, 3) + ring(1496, 412, 40, 6);
  if (i > 2) o += (i === 3 ? fx('e1', rot(TILT[3], ...SILL, S.net())) : '') + sill(i) + front(i);
  return `<g>${o}</g>`;
}
const under2 = () => foamLine([[1014, 397], [1090, 399], [1180, 397], [1270, 399], [1344, 396]], 9, 12) + fx('e1', drops([[1062, 396, 0.1]]));
/** Drawn over the chef: the sill, and from stage 3 on the water that stands in front of it (the same picture as in shopStage, with soft sides, so no seam shows). */
export function ledgeStage(i = 0) {
  if (i < 2) return sill(i); if (i === 2) return sill(2) + under2();
  const y = LEVEL[i], m = B.uid('lx'), n = B.uid('ly'), gx = grad([[0, '#000'], [.1, '#fff'], [.9, '#fff'], [1, '#000']], 0, 0, 1, 0), gy = grad([[0, '#fff'], [.55, '#fff'], [1, '#000']]), a = 996, b = 1366, box0 = `x="${a}" y="${y - 40}" width="${b - a}" height="150"`;
  return `${gx.def}${gy.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${box0}><rect ${box0} fill="${gx.fill}"/></mask><mask id="${n}" maskUnits="userSpaceOnUse" ${box0}><rect ${box0} fill="${gy.fill}"/></mask><g mask="url(#${m})"><g mask="url(#${n})">${front(i)}</g></g>`;
}
/** Stage 4 in two parts, for the end of a match: the whole house without any water, and the water with everything that floats in it. */
export const shopWreck = () => house(4, building(4)) + sill(4), shopFlood = () => fx('e1', railTips(4)) + front(4);
export const bubble = () => bubbles([[0, 0, 13]]);
