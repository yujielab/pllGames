// sun.mjs: the one light of the interface: a sun cut out of paper. It says "ready", "chosen", "here" and replaces every blurred glow.
import { INK, K, poly, cel, ellipse } from '../duelhud/parts.mjs';
const N = n => +n.toFixed(2);
/** Twelve uneven rays, tips between 0.8 and 1 times R; the disc has 0.62 R, its light middle 0.5 R. Origin = middle, it is meant to turn (8 degrees a second). w = ink line. */
export function sun(R = 120, w = 4) {
  const q = K.rng(11), n = 12, len = [1, .82, .93, .86, .98, .8, .95, .88, 1, .83, .91, .85], base = R * .62, pts = [], folds = [];
  for (let i = 0; i < n; i++) { const a = (i + (q() - .5) * .22) / n * 2 * Math.PI, half = (.112 + q() * .022) * Math.PI / 1.5, tip = a + (q() - .5) * .05, r = R * len[i], P = (t, k) => [Math.cos(t) * k, Math.sin(t) * k];
    pts.push(P(a - half, base), P(tip, r), P(a + half, base)); folds.push([P(tip, r), P(a + half, base), P(a, base * .96)]); }
  const d = poly(pts);
  return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2.3}" stroke-linejoin="round"/><path d="${d}" fill="#FFC93C"/><circle r="${N(base + 1)}" fill="#FFC93C"/>` + folds.map(f => `<path d="${poly(f)}" fill="#F7AE1F"/>`).join('') + `<circle r="${N(base * .97)}" fill="#FFC93C"/><circle r="${N(R * .5)}" fill="#FFE9A8" stroke="${INK}" stroke-width="${w}"/>`;
}
