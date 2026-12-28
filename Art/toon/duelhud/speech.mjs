// Paper that talks: speech balloon with a loose tail, the yellow note for newcomers, the dots of a page row. Used by the menus.
import { C, cel, Fig, INK, soft, line, shine, ellipse, rrect, dab, clip, at } from '../../lib/toon.mjs';
const SKY = { fill: '#FFFDF6', shade: '#C9B8D8', glow: '#FFFFFF' }, f = v => +v.toFixed(2);

/** Balloon 300 x 170, stretchable, caps 60. The edges run dead straight through the middle, the corners are fat and a little uneven. */
export function balloon(w = 300, h = 170) {
  const x = w / 2, y = h / 2, r = 52, q = r * .5, k = [0, 3, -2, 2];                              // k = unevenness of the four corners
  const d = `M${-x + r + 6},${-y}H${x - r - 6}C${x - q},${-y} ${x + k[1]},${-y + q - 4} ${x},${-y + r + 6}V${y - r - 6}C${x + k[2]},${y - q} ${x - q + 2},${y} ${x - r - 6},${y}H${-x + r + 6}C${-x + q - 4},${y} ${-x - k[3]},${y - q + 4} ${-x},${y - r - 6}V${-y + r + 6}C${-x},${-y + q} ${-x + q},${-y + k[0]} ${-x + r + 6},${-y}Z`;
  return soft(`<path d="${d}" transform="translate(5 10)" fill="#17355E" opacity=".3"/>`, 6) + new Fig({ contour: 4, dx: 2, dy: 3.4 }).part(d, { ...SKY, shadeOp: .5, sx: 7, sy: 9, lx: 5, ly: 6, blur: 7, w: 5 }) + line([[-x + 17, -y + 46], [-x + 23, -y + 26], [-x + 44, -y + 16]], 7, { color: '#fff', taper: [.4, .4] });
}
/** Tail below the balloon, tip to the left. (0, 0) = middle of its root on the lower line of the balloon; the open top covers that line. */
export function tail() {
  const side = [[-26, -3], [-25, 14], [-38, 38], [-56, 54, 'c'], [-20, 48], [10, 28], [24, -3]], d = C([[-26, -9, 'c'], ...side, [24, -9, 'c']]), ink = C(side, false);
  return `<path d="${ink}" transform="translate(2 3.4)" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round" stroke-linecap="butt"/>` + cel(d, { ...SKY, shadeOp: .45, sx: 5, sy: 3, blur: 5, w: 5, ink });
}
/** Yellow note on a brass nail, 216 x 132, lower edge torn, corner curled. (0, 0) = the nail. */
export function note() {
  const x = 108, d = C([[-x, -16, 'c'], [-40, -19], [40, -16], [x - 2, -20, 'c'], [x + 1, 40], [x - 3, 92, 'c'], [x - 26, 115, 'c'], [60, 112], [38, 117, 's'], [16, 111], [-8, 116, 's'], [-34, 111], [-60, 117, 's'], [-84, 112], [-x + 3, 114, 'c'], [-x - 2, 50]]);
  const curl = C([[x - 26, 115, 'c'], [x - 24, 100], [x - 27, 88, 'c'], [x - 14, 93], [x - 3, 92, 'c']]);
  return soft(`<path d="${d}" transform="translate(6 11)" fill="#17355E" opacity=".34"/>`, 6) + new Fig({ contour: 3.8, dx: 1.8, dy: 3 })
    .part(d, { fill: '#FFD34F', shade: '#D98B1F', glow: '#FFF0A8', shadeOp: .5, sx: 7, sy: 9, lx: 6, ly: 6, blur: 8, w: 4.8, detail: `<path d="M-${x} 96H${x}" stroke="#F0B32E" stroke-width="3" opacity=".6"/><path d="M-${x} 2H${x}" stroke="#F0B32E" stroke-width="3" opacity=".6"/>` })
    .part(curl, { fill: '#FFF0A8', shade: '#D98B1F', sx: 3, sy: 4, blur: 3, w: 4, contour: 1 }) +
    `<ellipse cx="3" cy="5" rx="12" ry="10" fill="${INK}" opacity=".3"/>` + cel(ellipse(0, 0, 12), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 4 }) + shine(-3.6, -4, 3.6, 2.6);
}
/** One dot of a page row. */
export const dot = on => soft(`<ellipse cx="2" cy="4" rx="12" ry="12" fill="#17355E" opacity=".3"/>`, 2) + cel(ellipse(0, 0, on ? 13 : 9.5), on ? { fill: '#FF6B57', shade: '#B4263C', glow: '#FFC0A6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 4 } : { fill: '#E9CF9E', shade: '#B9824A', sx: 2.5, sy: 3, blur: 2, w: 3.6 }) + (on ? shine(-4, -5, 3.4, 2.4, -30) : '');
