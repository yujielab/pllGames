// gull.mjs: the thief gull looks out of the brass porthole of a question card. Crest, brow and tip of the beak break over the ring, below and on the left everything ends at the glass.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, uid, soft } from '../../lib/toon.mjs';
import { WHITE, YEL, P } from '../gull/parts.mjs';
const GLASS = 41;
/** Origin = middle of the porthole (ring 114 wide). Looks to the right, at the sentence. Lies ABOVE the ring. */
export function portGull({ shut = false } = {}) {
  const id = uid('pg'), W = { ...WHITE, sx: 7, sy: 8, blur: 5, w: 4.4 }, Y = { ...YEL, sx: 4, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.4 };
  const neck = new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C([[-39, -6], [-37, -30], [-20, -46], [2, -50], [24, -44], [36, -26], [37, 2], [32, 30], [36, 70], [-46, 70], [-42, 30]]), W);
  const head = new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C([[-39, -4], [-38, -24], [-32, -38, 's'], [-42, -44], [-54, -45, 's'], [-43, -52], [-27, -52, 's'], [-33, -63], [-36, -77, 's'], [-24, -70], [-11, -57, 's'], [-9, -70], [-1, -85, 's'], [3, -70], [5, -52, 's'], [23, -45], [35, -28], [37, -4], [30, 16], [-30, 16]]), W).raw(line([[-22, -47], [-19, -54], [-20, -60]], 3, { taper: [.2, .6] }), line([[-3, -49], [-1, -57], [-1, -64]], 3, { taper: [.2, .6] }));
  const upper = C([[-20, 6], [-6, -5], [18, -9], [44, -7], [63, -1], [74, 10], [75, 21, 's'], [66, 23], [56, 15], [36, 15], [10, 18], [-8, 18], [-20, 13]]), lower = C([[-16, 14], [4, 18], [30, 15], [51, 15, 's'], [46, 28], [28, 38], [6, 36], [-10, 27]]);
  const brow = pts => line(pts, 7.4, { taper: [.35, .5], peak: .6 });
  const over = new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(upper, { ...Y, over: dab(ellipse(64, 11, 4.6, 5.4), P.COR, .95) + line([[-4, 5], [18, 0], [40, 1]], 4.6, { color: '#fff', taper: [.4, .4], opacity: .9 }) }).toString() + line([[2, 6], [8, 4]], 3, { taper: [.2, .2] });
  return `<clipPath id="${id}"><circle r="${GLASS}"/></clipPath><clipPath id="${id}u"><path d="M-90 -100H90V-6H-90Z"/></clipPath>` +
    `<g clip-path="url(#${id})">${neck}${soft(`<ellipse cx="-24" cy="17" rx="10" ry="6.500" fill="#FF7F6B" opacity=".55"/>`, 2.4)}</g><g clip-path="url(#${id}u)">${head}</g>` +
    (shut ? line([[-29, -10], [-15, -19], [-2, -10]], 5.4, { taper: [.4, .4] }) + line([[3, -11], [18, -21], [32, -12]], 5.4, { taper: [.4, .4] }) : eye(-15, -19, 29, 39, { rot: -4, look: [.55, .15], line: 4.2, pw: .5, ph: .48 }) + eye(16, -21, 32, 42, { rot: 3, look: [.55, .15], line: 4.2, pw: .5, ph: .48 })) +
    brow([[-33, -37], [-22, -45], [-8, -42]]) + brow([[5, -47], [24, -60], [48, -50]]) + `<g clip-path="url(#${id})">${new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(lower, { ...Y, fill: '#F9A31E' })}</g>` + over;
}
