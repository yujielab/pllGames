// hits.mjs: the two hard pictures of a hit, 50 ms each. Plain white, because the code gives them their colours (white takes the colour, ink stays ink).
import { INK } from '../duelhud/parts.mjs';
const N = n => +n.toFixed(1), T = Math.PI / 180;
// 22 wedges and the 22 gaps between them, in parts of the circle: a broad one is always followed by a thin one, so that it never looks like the rays of a sun
const RAY = [11, 3, 7, 2.2, 9, 5, 12.5, 2.6, 6.5, 10, 3.4, 8, 2, 12, 5.5, 7.5, 2.8, 10.5, 4, 9, 2.4, 6], GAP = [6, 9, 4, 11, 7, 3, 10, 8, 12, 5, 9, 7, 3.5, 11, 6, 9, 4, 8, 12, 5, 10, 7], sum = l => l.reduce((a, b) => a + b, 0);
/** A square of 2 S with hard wedges from its middle, half of it white. */
export function hitRays(S = 700) {
  const kr = 180 / sum(RAY), kg = 180 / sum(GAP); let a = -4, d = ''; for (let i = 0; i < RAY.length; i++) { const b = a + RAY[i] * kr; d += `M0 0L${N(Math.cos(a * T) * S * 1.5)} ${N(Math.sin(a * T) * S * 1.5)}L${N(Math.cos(b * T) * S * 1.5)} ${N(Math.sin(b * T) * S * 1.5)}Z`; a = b + GAP[i] * kg; }
  return `<clipPath id="hr"><rect x="${-S}" y="${-S}" width="${2 * S}" height="${2 * S}"/></clipPath><g clip-path="url(#hr)"><path d="${d}" fill="#fff"/></g>`;
}
const TIP = [138, 112, 146, 118, 132, 106, 144, 121, 150, 110, 136, 124], DENT = [70, 82, 66, 80, 74, 84, 68, 78, 72, 86, 68, 76], TURN = [0, 4, -5, 3, 6, -3, 0, 5, -4, 2, -6, 3];
/** Twelve uneven jags round the point of contact; ink edge, heavier at the lower right. */
export function hitStar() {
  const p = []; TIP.forEach((r, i) => { const a = -97 + i * 30 + TURN[i], b = -97 + i * 30 + 15 + TURN[(i + 5) % 12] * .5; p.push([Math.cos(a * T) * r, Math.sin(a * T) * r], [Math.cos(b * T) * DENT[i], Math.sin(b * T) * DENT[i]]); });
  const d = 'M' + p.map(q => q.map(N).join(' ')).join('L') + 'Z';
  return `<path d="${d}" transform="translate(1.800 2.800)" fill="${INK}" stroke="${INK}" stroke-width="7.500" stroke-linejoin="round"/><path d="${d}" fill="#FFFFFF" stroke="${INK}" stroke-width="6.500" stroke-linejoin="round"/><path d="${d}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width=".6"/>`;
}
