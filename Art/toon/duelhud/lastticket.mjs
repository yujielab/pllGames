// The ticket of the last room on the title screen: hung up by its hole, coral head for the headline, cream paper for the number, a line to tear along, a torn edge below.
import { INK, Fig, cel, ellipse, soft, shine, at } from '../../lib/toon.mjs';
import { wavePath } from './duelhud.mjs';
import { ICONS } from './icons.mjs';
import { CARD, COL } from './parts.mjs';
const f = v => +v.toFixed(2);

/** 300 x 268. (0, 0) = the hole. Free for words: head y 22 ... 64, number y 76 ... 150, sentence y 166 ... 232; x -128 ... 128 everywhere. */
export function lastTicket() {
  const x = 150, top = -32, cut = 44, head = 70, low = 232, teeth = 10, gap = 4, w = (2 * x - gap * (teeth - 1)) / teeth;
  let d = `M${-x + cut},${top}H${x - cut}Q${x - cut + 9},${top} ${x - cut + 15},${top + 7}L${x - 6},${top + cut + 5}Q${x},${top + cut + 12} ${x},${top + cut + 21}V${low}`;
  for (let i = 0; i < teeth; i++) d += `A${f(w / 2)},${f(w * .5)} 0 0 1 ${f(x - w * (i + 1) - gap * i)},${low}` + (i < teeth - 1 ? `L${f(x - (w + gap) * (i + 1))},${low}` : '');
  d += `V${top + cut + 21}Q${-x},${top + cut + 12} ${-x + 6},${top + cut + 5}L${-x + cut - 15},${top + 7}Q${-x + cut - 9},${top} ${-x + cut},${top}Z`;
  const hole = `M-11,0a11,11 0 1 0 22,0a11,11 0 1 0 -22,0Z`, body = d + hole;
  const sheet = new Fig({ contour: 5, dx: 2.2, dy: 3.8 }).part(body, { ...CARD, shadeOp: .55, sx: 9, sy: 11, lx: 7, ly: 7, blur: 9, w: 5.4, detail:
    `<path d="M${-x - 9} ${top - 9}H${x + 9}V${head}H${-x - 9}Z" fill="${COL.coral}"/><path d="${wavePath(330, 5, 10, head).replace(/^M[^ ]+/, `M${-x - 14}`)}" fill="none" stroke="#FFFDF6" stroke-width="5.5" stroke-linecap="round"/>` +
    [-1, 1].map(s => at(s * 92, 2, s * -7, .5, ICONS.boat())).join('') });
  const tear = `<path d="M-128 157H128" stroke="#C99A55" stroke-width="4" stroke-dasharray="11 9" stroke-linecap="round" opacity=".9"/>`;
  const ring = `<path d="M-19,0a19,19 0 1 0 38,0a19,19 0 1 0 -38,0ZM-10.5,0a10.500,10.500 0 1 1 21,0a10.500,10.500 0 1 1 -21,0Z" fill="#FFC93C" fill-rule="evenodd" stroke="${INK}" stroke-width="4.4"/>` + shine(-10, -10, 4.4, 2.6);
  return soft(`<path d="${d}" transform="translate(7 13)" fill="#17355E" opacity=".3"/>`, 7) + sheet + tear + ring;
}
/** The cord on which sheets, boards and the ticket hang: 14 x 200, upper end at y = 0. It may be stretched in length. */
export const cord = () => {
  let o = ''; for (let y = -4; y < 200; y += 10) o += `<path d="M-5 ${y + 7}C-2 ${y + 7} 1 ${y + 2.5} 3.600 ${y + 2.5}" stroke="#A56A32" stroke-width="2.4" fill="none"/>`;
  return `<rect x="-7" y="0" width="14" height="200" fill="${INK}"/><rect x="-4.600" y="0" width="8.2" height="200" fill="#E3BE82"/><rect x="-4.600" y="0" width="3" height="200" fill="#F7E2B4"/>` + o;
};
