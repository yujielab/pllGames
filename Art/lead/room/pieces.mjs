// Pieces of the room screen that move: the sparks between the two noses (four drawings) and the ferry ticket without words.
import { INK, C, cel, Fig, line, soft, at } from '../../lib/toon.mjs';
import { wavePath, doubleWave, MINE } from '../../toon/duelhud/duelhud.mjs';
import { ICONS } from '../../toon/duelhud/icons.mjs';
import { CARD, COL } from '../../toon/duelhud/parts.mjs';
const zig = p => { const d = 'M' + p.map(q => q.map(v => v.toFixed(1)).join(' ')).join('L') + 'Z'; return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="miter" stroke-miterlimit="3"/><path d="${d}" fill="#FFD23F" stroke="#FFD23F" stroke-width="1" stroke-linejoin="round"/>`; };
const star = (r, k, n, o = 0, alt = .7) => 'M' + Array.from({ length: n * 2 }, (_, i) => { const a = o + i * Math.PI / n, q = i % 2 ? k : r * (i % 4 ? alt : 1); return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z';
// a bolt = its middle line [x, y] from the eye to the star and the half width there
const bolt = p => { const L = [], R = []; p.forEach(([x, y, w], i) => { const a = p[Math.max(0, i - 1)], b = p[Math.min(p.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1, nx = -(b[1] - a[1]) / l, ny = (b[0] - a[0]) / l; L.push([x + nx * w, y + ny * w]); R.push([x - nx * w, y - ny * w]); }); return zig([...L, ...R.reverse()]); };
const ZL = [[[-108, 14], [-64, -16], [-66, 1], [-8, -13], [-8, 8], [-59, 20], [-56, 4]], null, null, null], ZR = [[[88, 44], [59, 4], [58, 19], [8, -8], [6, 12], [50, 38], [51, 25]], null, null, null];
const BL = [null, [[-110, 16, .3], [-76, 24, 8], [-62, -6, 5], [-26, 12, 12], [-4, 0, 9]], [[-110, 12, .3], [-84, -16, 7], [-54, 14, 7], [-32, -14, 12], [-4, 0, 9]], [[-110, 14, .3], [-72, -2, 8], [-50, 20, 6], [-26, -8, 12], [-4, 0, 9]]];
const BR = [null, [[90, 46, .3], [70, 12, 8], [46, 32, 6], [28, 2, 12], [4, 0, 9]], [[92, 40, .3], [58, 40, 7], [54, 10, 6], [22, 18, 12], [4, 0, 9]], [[90, 46, .3], [76, 20, 7], [46, 20, 6], [30, -4, 12], [4, 0, 9]]];
const ST = [[50, 21, 8, -1.45, 1], [62, 20, 8, -1.2, .62], [44, 24, 9, -1.62, .8], [58, 18, 7, -1.36, .7]];
export function duelSpark(i = 0) {
  const [r, k, n, a, al] = ST[i], bits = [[], [[-34, -58, 7], [44, -46, 5], [18, 60, 6]], [[-52, -76, 5], [66, -62, 4], [30, 84, 5], [-40, 62, 4]], [[4, -80, 4], [-62, 52, 5]]][i];
  return (i ? bolt(BL[i]) + bolt(BR[i]) : zig(ZL[0]) + zig(ZR[0])) + `<path d="${star(r, k, n, a, i ? al : .7)}" fill="#FFC93C" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/><path d="${star(r * .62, k * .62, n, a, i ? al : .7)}" fill="#FFFDEE"/>` +
    bits.map(([x, y, s]) => `<path d="M${x} ${y - s * 1.6}L${x + s * .5} ${y - s * .5}L${x + s * 1.6} ${y}L${x + s * .5} ${y + s * .5}L${x} ${y + s * 1.6}L${x - s * .5} ${y + s * .5}L${x - s * 1.6} ${y}L${x - s * .5} ${y - s * .5}Z" fill="#FFE27A" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/>`).join('');
}
const N = n => +n.toFixed(2);
const cusp = (x, y, sx, sy, r, flip) => { const a = [[x + sx * (r + 5), y], [x + sx * r, y], [x + sx * (r - .8), y + sy * 5]], b = [[x + sx * 5, y + sy * (r - .8)], [x, y + sy * r], [x, y + sy * (r + 5)]], q = flip ? [b.slice().reverse(), a.slice().reverse()] : [a, b]; return `L${q[0][0]}Q${q[0][1]} ${q[0][2]}A${r - 3},${r - 3} 0 0 0 ${q[1][0]}Q${q[1][1]} ${q[1][2]}`; };
// origin = middle, drawn 700 x 340; the free paper is x -334..190, middle -74; label line y -97, digits y -30..+85 (all times the scale)
export function ferryTicket() {
  const w = 700, h = 340, tear = 552, r = 24, z = 9, step = (h - 24) / z; let p = `M${r + 6},0L${tear - 13},0A13,13 0 0 0 ${tear + 13},0L${w - 8},0`;
  for (let i = 0; i < z; i++) p += `L${w - 8},${N(12 + step * i)}A${N(step * .36)},${N(step * .5)} 0 0 0 ${w - 8},${N(12 + step * (i + 1))}`;
  p += `L${w - 8},${h}L${tear + 13},${h}A13,13 0 0 0 ${tear - 13},${h}L${r + 6},${h}` + cusp(0, h, 1, -1, r, 0) + `L0,${r + 5}` + cusp(0, 0, 1, 1, r, 1) + 'Z'; const d = p + `M606,288a15,15 0 1 0 30,0a15,15 0 1 0 -30,0Z`;
  const F = new Fig({ contour: 5, dx: 2.4, dy: 4 }).part(d, { ...CARD, shadeOp: .55, sx: 13, sy: 15, lx: 9, ly: 9, blur: 11, w: 5.6, detail: `<path d="M${tear} -9H${w + 9}V${h + 9}H${tear}Z" fill="${COL.coral}"/><path d="M-9 -9H${tear}V30H-9ZM-9 ${h - 30}H${tear}V${h + 9}H-9Z" fill="${MINE.fill}"/><path d="M-9 30H${tear}M-9 ${h - 30}H${tear}" stroke="#0E86A8" stroke-width="3.4"/>` +
    [16, h - 14].map(yy => `<path d="${wavePath(540, 6, 12, yy + 5).replace(/^M[^ ]+/, 'M-10')}" fill="none" stroke="#FFFDF6" stroke-width="6" stroke-linecap="round"/>`).join('') });
  let o = F + `<path d="M${tear} 24V${h - 18}" stroke="${INK}" stroke-width="5" stroke-dasharray="1 14" stroke-linecap="round"/>` + [1, -1].map(q => at(276 + q * 156, 73, 0, 1, `<path d="M0 0H${q * 42}" stroke="${COL.coral}" stroke-width="6" stroke-linecap="round"/><circle cx="${q * 58}" r="4.5" fill="${COL.coral}"/>`)).join('') + `<path d="M44 268H508" stroke="#DDB273" stroke-width="4" stroke-dasharray="14 10" stroke-linecap="round"/>`;
  o += at(616, 118, 6, 1.02, ICONS.boat()) + at(620, 226, 0, 1, doubleWave(82, '#FFFDF6', 11));
  return at(-w / 2, -h / 2, 0, 1, soft(`<path d="${d}" transform="translate(8 15)" fill="#17355E" opacity=".28"/>`, 9) + o);
}
