// caterpillar.mjs: the stowaway of one lettuce leaf in a hundred. caterpillar(0) looks out, curious; caterpillar(1) sees the lid coming and ducks: his rear end still stands out.
// Origin = the curl of the leaf he looks over, up is negative y. About 40 wide and 36 high in the units of the stack.
import { C, cel, dab, ellipse, Fig, INK, line, shine } from '../../lib/toon.mjs';
import { LEAF, TINT } from '../counter/foodparts.mjs';
const SUN = { fill: '#FFD23C', shade: '#D9780F', shadeOp: .7, glow: '#FFF3A8', glowOp: .85, sx: 11, sy: 12, lx: 9, ly: 9, blur: 7, w: 5 }, NAVY = '#24406F', CORAL = '#F2604C';

export function caterpillar(i) {
  const F = new Fig({ contour: 8.5, dx: 2, dy: 3 }), up = i === 0, hx = up ? 0 : -8, hy = up ? -112 : -34, feeler = (pts, ball) => {
    F.under.push(`<path d="${C(pts, false)}" fill="none" stroke-width="21"/>`); F.raw(line(pts, 9, { color: NAVY, taper: [1, .8] })); F.part(ellipse(...ball, 10.5, 10.5), { fill: '#FF6F5B', shade: '#B0302F', glow: '#FFC2AE', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.5, w: 4 }); };
  // the body, a row of balls with a hump in it: from the tail to the neck
  for (const [x, y, r, turn] of up ? [[112, -4, 23, 60], [92, -32, 26, 34], [60, -44, 28, 0], [30, -26, 28, -40], [2, -50, 30, 12]] : [[112, 0, 22, 60], [92, -20, 26, 30], [62, -26, 27, 0], [34, -8, 26, -30]])
    F.part(ellipse(x, y, r, r), { ...SUN, over: `<g transform="rotate(${turn} ${x} ${y})">${line([[x - 1, y - r - 2], [x - 5, y], [x - 1, y + r + 2]], 13, { color: CORAL, taper: [1, 1] })}</g>` });
  if (up) { feeler([[hx - 18, hy - 36], [hx - 30, hy - 58], [hx - 26, hy - 76]], [hx - 23, hy - 82]); feeler([[hx + 18, hy - 38], [hx + 36, hy - 54], [hx + 54, hy - 56]], [hx + 60, hy - 55]); }
  else { feeler([[hx - 22, hy - 32], [hx - 44, hy - 44], [hx - 62, hy - 36]], [hx - 67, hy - 32]); feeler([[hx + 22, hy - 32], [hx + 44, hy - 44], [hx + 62, hy - 34]], [hx + 67, hy - 30]); }
  F.part(ellipse(hx, hy, 49, 45), SUN);
  // eyes like two peas in a pod; pupils to the place that matters: down into the kitchen, or up to the lid
  for (const [x, w] of [[hx - 17, 18.5], [hx + 19, 17.5]]) {
    const h = up ? 22 : 27, y = hy - (up ? 8 : 10), px = x + (up ? -5 : 1), py = y + (up ? 6 : -13), r = up ? 9 : 5.5;
    F.raw(cel(ellipse(x, y, w, h), { fill: '#FFFDF4', shade: '#B9B4D8', sx: 4, sy: 5, blur: 3, w: 5 }), dab(ellipse(px, py, r, r * 1.2), INK), up ? shine(px - 3, py - 4, 3, 3) : '');
  }
  if (up) F.raw(dab(ellipse(hx - 36, hy + 17, 10, 6.5), '#FF8A5C', .75), dab(ellipse(hx + 39, hy + 15, 8, 6.5), '#FF8A5C', .75), line([[hx - 19, hy + 21], [hx - 2, hy + 31], [hx + 21, hy + 19]], 6.5, { taper: [.3, .3] }), shine(hx - 27, hy - 34, 9, 4.5, -32, .9));
  else F.raw(line([[hx - 35, hy - 47], [hx - 20, hy - 54], [hx - 6, hy - 48]], 7, { color: NAVY, taper: [.4, .3] }), line([[hx + 8, hy - 48], [hx + 22, hy - 54], [hx + 36, hy - 46]], 7, { color: NAVY, taper: [.3, .4] }));
  // the curl of the leaf in front of him
  const lip = C([[-66, 2], [-62, -13], [-50, -8, 's'], [-40, -21], [-25, -13, 's'], [-10, -25], [6, -15, 's'], [22, -24], [38, -12, 's'], [56, -22], [74, -11, 's'], [92, -20], [106, -9, 's'], [122, -13], [136, 0], [128, 14], [84, 23], [30, 27], [-10, 27], [-42, 21]]);
  return `<g transform="scale(.205)">${F.part(lip, { fill: LEAF.f, shade: LEAF.s, shadeOp: .7, glow: LEAF.g, glowOp: .8, sx: 5, sy: 7, lx: 5, ly: 5, blur: 4, line: TINT.leaf, w: 5, contour: 0, over: [-24, 6, 40, 76, 106].map(x => line([[x, -12], [x * .93 + 2, 2], [x * .86 + 4, 15]], 5, { color: '#EAFBB0', taper: [.8, .1] })).join('') })}</g>`;
}
