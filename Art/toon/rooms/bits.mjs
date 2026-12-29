// bits.mjs: small things of the room that are drawn and not set in type.
import { Fig, tube, ellipse, soft, shine } from '../../lib/toon.mjs';
const BONE = { fill: '#FFF6E0', shade: '#D98F63', shadeOp: .62, sx: 9, sy: 9, blur: 5, glow: '#FFFFFF', glowOp: .7, lx: 7, ly: 7 };
/** Who will it be? The fat question mark that hops about on the friend's empty name plate. Origin = foot of its dot. */
export const question = () => {
  const F = new Fig({ contour: 5, dx: 2, dy: 3 });
  F.part(tube([[-47, -122, 19], [-40, -163, 21.5], [2, -188, 23], [45, -166, 24.5], [50, -128, 25], [33, -102, 23.5], [12, -84, 21], [3, -66, 18]]).d, { ...BONE, w: 5.5, over: shine(-22, -172, 15, 5, -34, .95) + shine(-44, -148, 5, 4, 0, .95) });
  F.part(ellipse(3, -19, 20.5, 19.5), { ...BONE, w: 5.5, over: shine(-4, -27, 6, 4, -24, .95) });
  return F + '';
};
/** One of the three bubbles on the headline that hop while something is awaited; colour and shadow of the lettering beside them. Origin = middle. */
export const dot = () => `<circle cx="5" cy="5" r="13" fill="#8E2B3B"/><circle r="13" fill="#FFF9EC"/>` + soft(`<path d="M-11 6A13 13 0 0 0 12.500 -3A15 15 0 0 1 -11 6Z" fill="#F0B79A" opacity=".8"/>`, 1.2) + shine(-4.500, -5.500, 3.800, 2.500, -34, 1);
