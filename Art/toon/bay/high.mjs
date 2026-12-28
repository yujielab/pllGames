// high.mjs: the bay between the horizon and the rival's shop as it looks from high above, for the flight at the start of a match.
// y 0 = horizon, y 790 = the line of the shop. Same colours at the same distances as in far.mjs, so that both can lie on top of each other.
import * as B from './paint.mjs';
import { SEA, seaAt, HZ } from './far.mjs';
const { rng, R, P, tone, fx, blur, grad, flat, dab } = B;
export const LINE = 790, W0 = -92, W1 = 2258, DEEP = 960;
/** Row of the level picture that shows the same water. */
const level = y => HZ - 5 + y / LINE * 150;

export function highSea() {
  const r = rng(61), g = grad(Array.from({ length: 13 }, (_, i) => [i / 12, seaAt(level(i / 12 * DEEP))]));
  let o = g.def + P(`M${W0},0H${W1}V${DEEP}H${W0}Z`, g.fill), a = '', c = '', s = '', l = '', k = '';
  const shade = (u, v = 0) => tone(SEA, Math.pow(B.clamp((level(u * DEEP) - HZ) / 262), .75) + v);
  // long, soft bands of current
  for (let i = 0; i < 330; i++) { const u = Math.pow(r(), .9); a += P(flat(R(r, W0 - 60, W1 + 60), u * DEEP, R(r, 120, 260) + u * 260, 7 + u * 30, R(r, -2.5, 2.5), r, { rag: 1.8, bend: R(r, -6, 6) }), shade(u, R(r, -.16, .15)), .5); }
  o += fx('silkH', a);
  // shadows of the clouds: they make the water a plane that lies there
  for (const [x, y, w, h] of [[250, 215, 620, 60], [1160, 330, 760, 84], [1900, 190, 560, 52], [520, 600, 820, 120], [1700, 640, 900, 130]]) for (let i = 0; i < 9; i++) c += P(flat(x + R(r, -.42, .42) * w, y + R(r, -.42, .42) * h, w * R(r, .3, .62), h * R(r, .3, .6), R(r, -2, 2), r, { rag: 3, taper: .5 }), '#2690AC', .1);
  o += blur(c, 7, [W0 - 80, -40, W1 - W0 + 160, DEEP + 80]);
  // the sky and the houses in the water below the shore, as in far.mjs
  const col = (x, w, y0, y1, n, tint, op) => { for (let i = 0; i < n; i++) { const u = i / n; k += P(dab(x + R(r, -w, w) * .45 * (1 + u), y0 + (y1 - y0) * (u + R(r, -.07, .07)), w * R(r, .4, .9) * (1 + u), 4 + u * 11, r), typeof tint === 'string' ? tint : tone(tint, r()), op * (1 - u * .8) * R(r, .6, 1)); } };
  const GR = ['#BBDDA8', '#9DCDAC', '#8BC4BC']; for (let x = 610; x < 1010; x += 40) col(x, 80, 4, 150, 8, GR, .42); for (let x = 1590; x < 2300; x += 44) col(x, 88, 4, 160, 9, GR, .42);
  col(790, 330, 30, 520, 30, ['#FFFBEC', '#E8F3EA'], .3); col(1620, 360, 30, 520, 30, ['#FFFBEC', '#E8F3EA'], .3); col(200, 340, 30, 560, 32, ['#FFFBEC', '#E8F3EA'], .4); col(808, 22, 10, 300, 14, '#FFF8E8', .7); col(808, 22, 80, 170, 4, '#EC7F68', .5);
  o += fx('e1', k);
  // ripples: small and close together far away, longer and wider apart near by
  for (let i = 0; i < 1500; i++) {
    const u = Math.pow(r(), .72), y = 8 + u * (DEEP - 8), x = R(r, W0 - 30, W1 + 30), len = (14 + u * 92) * R(r, .5, 1.35), t = 2 + u * 7.5 * R(r, .6, 1.2), q = R(r, -2.5, 2.5);
    if (r() < .55) s += P(dab(x, y, len, t, r, q), shade(u, R(r, .04, .26)), R(r, .35, .75)); else l += P(dab(x, y, len * .8, t * .62, r, q), r() < .5 ? '#F2FAF0' : shade(u, -R(r, .2, .45)), R(r, .35, .8));
  }
  o += fx('e1', s + l);
  // the sun lies on the water on the left
  let d = ''; for (let i = 0; i < 190; i++) { const u = Math.pow(r(), 1.2); d += P(flat(330 + (r() + r() - 1) * 520 * (.4 + u * .7), 12 + u * 760, 18 + u * 64, 2.4 + u * 5, 0, r, { rag: 2.6, taper: .6 }), '#FFF9E4', .7); }
  return o + fx('dryH', d);
}
