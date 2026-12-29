// sauces.mjs: a line of sauce. It keeps to the round plate it is squeezed on: wide in the middle, ending at x = +-95, and runs over the front edge in a few drops, so that it is seen under the next layer.
// u = how much of the line has been squeezed out (0...1); it begins at the right end.
import { C, line, poly, soft } from '../../lib/toon.mjs';
import { Layer, TINT } from './foodparts.mjs';
export const REACH = 95;
const round = (x, a = 98) => Math.sqrt(Math.max(0, 1 - (x / a) ** 2)), white = (pts, w, taper = [.3, .3], opacity = 1) => line(pts, w, { color: '#fff', taper, opacity });

// a puddle with a wavy front edge; drops = [[x, half width, length], ...] left to right
const pool = ({ fill, shade, glow, ink }, drops, { bits = [] } = {}) => (covered, u = 1) => {
  const F = new Layer(), y = x => 23 * round(x), x0 = REACH - 2 * REACH * u, whole = u === 1, D = drops.filter(([x, w]) => whole || x - w - 8 > x0 + 6);
  const P = whole ? [[-95, -3], [-90, 7]] : [[x0 + 6, -13], [x0 - 7, -7], [x0 - 8, 4], [x0 + 4, y(x0) + 2]]; let last = whole ? -86 : x0 + 8;
  for (const [x, w, l] of D) {
    if (x - w - 9 - last > 22) P.push([(last + x - w - 9) / 2, y((last + x) / 2) - 2.5]);
    const b = y(x); P.push([x - w - 7, y(x - w - 7) + 1.5], [x - w, b + l * .4], [x - w * .8, b + l * .82], [x, b + l], [x + w * .8, b + l * .82], [x + w, b + l * .4], [x + w + 7, y(x + w + 7) + 1.5]); last = x + w + 9;
  }
  P.push(...[[90, 7], [95, -3], [80, -13], [44, -20], [0, -22], [-44, -20], [-80, -13]].filter(([x]) => whole || x > x0 + 24 || x > 88));
  const light = [[-74, -4], [-44, -13], [-20, 2], [6, -13], [30, 2], [54, -11], [76, -3]].filter(([x], i) => whole || x > x0 + 10 || i > 4);
  return F.part(C(P), { contour: 1.4, fill, shade, shadeOp: .7, glow, glowOp: .85, sx: 5, sy: 6, lx: 4, ly: 4, blur: 3.5, line: ink, w: 2.8,
    over: soft(line(light, 6, { color: glow, taper: [.3, .3], opacity: .9 }), 1.2) + (whole ? white([[-62, -12], [-46, -16], [-28, -18]], 4.4) : '') + bits.filter(([x]) => whole || x > x0 + 6).map(b => b[1]).join('') + D.map(([x, w, l]) => white([[x - w * .35, y(x)], [x - w * .4, y(x) + l * .45], [x - w * .1, y(x) + l * .75]], Math.min(6.5, w * .55), [.5, .5], .95)).join('') });
};
// one strand laid down in loops, as one writes eeee; the wide front turns hang over the edge, each a little deeper or higher than the last
const strand = (pts, { fill, shade, glow, ink }, w) => (covered, u = 1) => {
  const F = new Layer(), x0 = REACH - 2 * REACH * u, d = poly(u < 1 ? pts.slice(Math.min(pts.length - 3, Math.round(pts.length * (1 - u)))) : pts, false);
  const S = (width, c, dx = 0, dy = 0, op = 1) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="none" stroke="${c}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;
  F.under.push(`<path d="${d}" fill="none" stroke-width="${w + 8}"/>`);
  return F.raw(S(w + 5.2, ink), S(w, shade), S(w - 2.4, fill, -.7, -1.1), S(w * .3, glow, -w * .13, -w * .22, .95),
    LOW.filter(([x]) => u === 1 || x > x0 + 12).map(([x, y]) => white([[x - 8, y - 6.5], [x - 4, y - 2.8], [x + 1, y - 1.8]], w * .34, [.5, .5], .95)).join(''));
};
const DEPTH = [22, 30, 25, 35, 27, 23], LOW = DEPTH.map((y, i) => [-REACH + 12 + (i + .5) * 28.4, y]);
const loops = Array.from({ length: 241 }, (_, i) => { const t = i / 240 * DEPTH.length, a = t * 2 * Math.PI, x = -REACH + 12 + t * 28.4 - 10.5 * Math.sin(a), low = DEPTH[Math.min(DEPTH.length - 1, Math.floor(t))], back = -15 * Math.max(.3, round(x)); return [x, back + (low - back) * (1 - Math.cos(a)) / 2]; });
// herbs in the house sauce: on the plate and in the lobes in front
const HERBS = [[-78, -2, 20], [-64, 26, -30], [-52, -12, 60], [-31, 3, 10], [-27, 33, 40], [-10, 28, -20], [-4, -14, 80], [19, 1, -35], [33, 25, 15], [44, -11, 30], [62, 4, 70], [70, 27, -10], [83, -2, 40]];
const herbs = HERBS.map(([x, y, a]) => `<path d="M${x - 4},${y}Q${x},${y - 4} ${x + 4},${y}Q${x},${y + 3.4} ${x - 4},${y}Z" transform="rotate(${a} ${x} ${y})" fill="#2C7F2C" stroke="#1C5A22" stroke-width=".8"/>`);

export const ketchup = pool({ fill: '#E8332B', shade: '#9A1028', glow: '#FF9A7C', ink: TINT.ketchup }, [[-60, 9, 22], [4, 7.5, 14], [57, 10, 27]]);
// a tight line of loops
export const mustard = strand(loops, { fill: '#FFD21A', shade: '#E08A08', glow: '#FFFBC0', ink: TINT.mustard }, 11);
// thick and creamy: broad lobes, no thin drops, green herbs in it
export const house = pool({ fill: '#FFAE86', shade: '#E2663C', glow: '#FFE6D2', ink: TINT.house }, [[-66, 15, 14], [-19, 20, 23], [30, 17, 13], [71, 13, 19]], { bits: HERBS.map(([x], i) => [x, herbs[i]]) });
