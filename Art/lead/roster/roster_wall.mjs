// The harbour wall behind the posters, painted without ink. x -407..1943, y 0..1080. Same painting as in roster.mjs.
import * as B from './paint.mjs';
import { rng } from '../../lib/toon.mjs';
const { P, fx, glow, mul, surf, dry, board, R } = B;
function planks() {
  const r = rng(31); let o = P('M-420,-10H1960V1090H-420Z', '#7C97B0'), y = -20, k = 0;
  while (y < 1090) { const h = R(r, 84, 104); let x = -440 + R(r, -200, 0); while (x < 1960) { const l = R(r, 520, 900); o += surf(board([[x + 2, y + 2], [x + l - 2, y + 1], [x + l - 2, y + h - 3], [x + 2, y + h - 2]], r, { j: 1.5, amp: 1.6, step: 80 }), ['#8CC4E6', '#6FAFDA', '#5698CB', '#3F7DB3'], { n: 30, len: 190, w: 13, wob: 2, base: .06 + r() * .16, ax: .06, ay: .5, vary: .32, hi: .4, lo: .42, seed: 60 + k, ew: 4 });
      if (r() < .5) { const u = x + R(r, 60, l - 160), v = y + R(r, 18, h - 22); o += dry([[u, v], [u + 70, v + 2], [u + R(r, 120, 260), v]], 20, '#DDEFF6', { op: .4, b: 5, gap: .8, seed: k }); }
      for (const q of [x + 16, x + l - 16]) o += P(B.dab(q, y + h * .3, 7, 5, r), '#2F628F', .75) + P(B.dab(q, y + h * .72, 7, 5, r), '#2F628F', .75); x += l; k++; }
    y += h; }
  return o;
}
export const wall = () => B.defs() + fx('e1', planks()) + glow(300, 60, 1000, 700, '#FFF6D8', .4) + mul(glow(1500, 1100, 900, 500, '#8A8FC4', .5)) + B.paper(-407, 0, 2350, 1080);
