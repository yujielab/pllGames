// firebox.mjs: the flames of the griddle, four frames of one loop, in the coordinates of griddle.mjs (window x 222-400, y 950-988).
import { C, dab, soft, ellipse, rrect, clip } from '../../lib/toon.mjs';
const HOT = ['#FF5A2C', '#FF6A2C', '#FFC21F', '#FFF9DC'], BLUE = ['#3A4CFF', '#2F6BFF', '#4FD2FF', '#F1FDFF'];   // glow, outer, middle, core
export function fire(i, isBlue = false) {
  const P = isBlue ? BLUE : HOT;
  const f = i / 4 * Math.PI * 2, one = (x, h, w, c, s) => dab(C([[x - w, 999], [x - w * .95, 988 - h * .2], [x - w * .15 + s * .4, 990 - h * .62], [x + s, 989 - h, 's'], [x + w * .4 + s * .3, 988 - h * .5], [x + w, 988 - h * .16], [x + w, 999]]), c);
  let a = '', b = '', c = '', sp = ''; [230, 252, 275, 299, 324, 348, 372, 394].forEach((x, j) => { const p = f + j * 2.3, h = 26 + 8.5 * Math.sin(p), s = 6 * Math.cos(p + .6); a += one(x, h, 16, P[1], s); b += one(x, h * .72, 11, P[2], s * .75); c += one(x + 1, h * .42, 6.6, P[3], s * .4); if ((j + i) % 4 === 0) sp += dab(ellipse(x + 9, 962 - (j % 3) * 3, 2.6, 3.4), P[2]); });
  return clip(rrect(224.5, 952.5, 173, 33, 16), soft(dab(ellipse(311, 990, 96, 30), P[0], .95), 7) + a + b + c + sp);
}
