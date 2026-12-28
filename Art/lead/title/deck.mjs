// deck.mjs: a deep foreground pier for the chase, painted like toon/set (no ink). Frame coordinates 1536 x 1080, drawn from x -407 to 1943.
import * as B from './paint.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, strokes, flat, dab, clip, dry, board, box, mul, poly } = B;
const DECK = ['#F4E3C2', '#E6CDA6', '#CFB08A', '#AB8A69'], POST = ['#E6D5B8', '#C8B08F', '#A0866C', '#6F5C52'];
const X0 = -420, X1 = 1960, TOP = 800, BOT = 1062, VX = 768, VY = 470;
const X = (u, y) => VX + u * (y - VY) / (BOT - VY);
export function deck() {
  const r = rng(77), side = rng(78); let o = P(`M${X0},${TOP + 2}H${X1}V1090H${X0}Z`, '#6C5247'), u = -2300, k = 0;
  while (u < 2300) { const w = R(r, 84, 118), a = u + 3, b = u + w - 3; if (X(b, TOP) > X0 - 40 && X(a, TOP) < X1 + 40) {
      const q0 = r, inner = X(b, BOT) > X0 - 40 && X(a, BOT) < X1 + 40; { const r = inner ? q0 : side; // boards that only show their upper end draw from their own dice, so the others stay as approved
      const top = TOP + R(r, -2, 2), bot = BOT + R(r, -3, 3), s = r();
      const d = board([[X(a, top), top], [X(b, top), top], [X(b, bot), bot], [X(a, bot), bot]], r, { j: 1.6, amp: 1.8, step: 60 }), ang = Math.atan2(BOT - VY, (a + b) / 2) * 180 / Math.PI;
      const ramp = s < .12 ? ['#E3DCCB', '#CBC1AF', '#ABA091', '#84786E'] : DECK;
      o += surf(d, ramp, { n: 24, len: 130, w: 14, dir: ang, wob: 2, base: .02 + s * .2, ax: .08, ay: .32, vary: .4, hi: .42, lo: .48, seed: 900 + k, ew: 4 });
      if (r() < .55) { const m = (a + b) / 2 + R(r, -10, 10), y0 = R(r, 815, 900), y1 = y0 + R(r, 70, 130); o += dry([[X(m, y0), y0], [X(m + 3, (y0 + y1) / 2), (y0 + y1) / 2], [X(m, y1), y1]], 30, '#8E6A50', { op: .34, b: 6, gap: .8, seed: k }); }
      for (const y of [812, 1042]) for (const q of [a + w * .2, b - w * .2]) o += P(dab(X(q, y), y, 6, 4, r), '#6B4F45', .7); } }
    u += w; k++; }
  return o;
}
export function edge() {
  const r = rng(210); let o = P(`M${X0},1060H${X1}V1090H${X0}Z`, '#5B4338'), x = X0 - 20, k = 0;
  while (x < X1) { const l = R(r, 330, 500); o += surf(board([[x + 1, 1056], [x + l - 1, 1056], [x + l - 1, 1090], [x + 1, 1090]], r, { j: 1.6, amp: 1.8 }), ['#D6B78E', '#B4906C', '#8F6D54', '#684E45'], { n: 26, len: 130, w: 9, base: .1, seed: 40 + k }); x += l; k++; }
  return o + mul(P(`M${X0},1058H${X1}V1064H${X0}Z`, '#4B5678', .45));
}
function ropeLine(pts, w, seed) {
  const q = w / 10.5, s = B.sample(pts, false, 9 * q), r = rng(seed); let o = `<path d="${poly(s, false)}" fill="none" stroke="#9A7C5C" stroke-width="${w}" stroke-linecap="round"/><path d="${poly(s.map(([x, y]) => [x - .5, y - 1.5 * q]), false)}" fill="none" stroke="#DCC49B" stroke-width="${w * .62}" stroke-linecap="round"/>`;
  for (let i = 1; i < s.length - 1; i++) { const [x, y] = s[i], a = Math.atan2(s[i + 1][1] - y, s[i + 1][0] - x) * 180 / Math.PI; o += P(flat(x, y, 11 * q, 2.6 * q, a + 58 + R(r, -8, 8), r, { rag: .3 }), '#8E7053', .7) + (i % 2 ? P(dab(x - 1, y - 3 * q, 6 * q, 2.4 * q, r, a), '#F6E6C4', .8) : ''); }
  return o;
}
const rope = (a, b, sag, seed) => { const p = []; for (let i = 0; i <= 8; i++) { const t = i / 8; p.push([a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t + sag * 4 * t * (1 - t)]); } return ropeLine(p, 11, seed); };
export function posts(list) {
  let o = ''; const tops = list.map(([x, y, l]) => [x + l * .7, y + 32]);
  for (let i = 0; i < tops.length - 1; i++) o += rope(tops[i], tops[i + 1], 40 - (i % 2) * 8, 5 + i);
  list.forEach(([x, y, l], i) => { const w = 21, f = TOP + 14, r = rng(230 + i);
    const d = C([[x - w - 1, f, 'c'], [x - w + l * .4, f - 46], [x - w + l, y + 8, 's'], [x - w * .5 + l, y - 1], [x + w * .5 + l, y], [x + w + l, y + 8, 's'], [x + w + l * .3 + 1, f - 46], [x + w + 1, f, 'c'], [x, f + 6]]);
    o += surf(d, POST, { n: 22, len: 60, w: 9, dir: 90 + l * .5, ax: .72, ay: .15, base: .02, vary: .3, seed: 240 + i, hi: .6, lo: .5 }) + dry([[x - 4 + l, y + 40], [x - 2, f - 46], [x - 4, f - 8]], 22, '#7E6654', { op: .4, b: 4, gap: .8, seed: i });
    o += P(C([[x - w + l + 1, y + 7], [x - w * .4 + l, y], [x + w * .5 + l, y], [x + w + l - 1, y + 7], [x + w * .4 + l, y + 13], [x - w * .5 + l, y + 13]]), '#F6E9CD');
    for (const q of [0, 10]) o += `<path d="${C([[x - w + l * .7 - 3, y + 28 + q], [x + l * .7, y + 34 + q], [x + w + l * .7 + 3, y + 27 + q]], false)}" fill="none" stroke="#9A7C5C" stroke-width="11" stroke-linecap="round"/><path d="${C([[x - w + l * .7 - 3, y + 27 + q], [x + l * .7, y + 33 + q], [x + w + l * .7 + 3, y + 26 + q]], false)}" fill="none" stroke="#DCC49B" stroke-width="6" stroke-linecap="round"/>`; });
  return o;
}
