// griddle.mjs: black iron in a riveted steel frame, x 40-585, y 545-1010 on the 1536 x 1080 frame. Seen slightly from above.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, soft } from '../../lib/toon.mjs';
import { STEEL, shadow, rivet, L, paw } from './bits.mjs';
export const SPOTS = [[184, 666], [424, 664], [184, 834], [426, 840]];   // back left, back right, front left, front right
export const IRON = [[92, 580, 20], [533, 580, 20], [553, 906, 26], [72, 906, 26]];
export function griddle({ fire = true } = {}) { // fire: false = cold fire box, the flames come as their own sprites
  const F = new Fig({ contour: 4.5 }), iron = rpoly(IRON), hole = rpoly([[86, 570, 24], [539, 570, 24], [560, 911, 30], [65, 911, 30]]);
  const frame = rpoly([[68, 548, 26], [557, 548, 26], [585, 922, 30], [585, 938, 16], [40, 938, 16], [40, 922, 30]]);
  for (const x of [92, 533]) F.part(C([[x - 30, 984, 'c'], [x + 30, 984, 'c'], [x + 25, 996], [x + 34, 1006, 's'], [x, 1010], [x - 34, 1006, 's'], [x - 25, 996]]), { fill: '#5B6880', shade: '#262A44', glow: '#B8C6D8', blur: 5, sx: 8, sy: 8, w: 5 });
  F.part(C([[46, 930, 'c'], [579, 930, 'c'], [576, 968], [562, 990, 's'], [440, 997], [312, 998], [185, 997], [63, 990, 's'], [49, 968]]), { ...STEEL, fill: '#B3C1CF', shadeOp: .8, glowOp: .5, sx: 14, sy: 18, blur: 9, w: 5.5, detail: soft(dab('M36,924H590V946H36Z', '#5F7391', .75), 6) });
  // fire box: a mail-slot window with cartoon flames
  const flame = (x, h, w, c, s = 0) => dab(C([[x - w, 998], [x - w * .9, 988 - h * .2], [x - w * .1 + s, 990 - h, 's'], [x + w * .45, 988 - h * .42], [x + w, 998]]), c);
  let fl = ''; for (const [x, h, s] of [[236, 24, -3], [260, 30, 3], [286, 25, -2], [312, 32, 4], [338, 26, -3], [362, 31, 3], [386, 24, 2]]) fl += flame(x, h, 16, '#FF7A3C', s) + flame(x, h * .72, 11, '#FFC93C', s * .7) + flame(x + 1, h * .42, 6.5, '#FFF6CF', s * .4);
  F.raw(cel(rrect(222, 950, 178, 38, 18), { fill: '#3B1B2C', detail: fire ? soft(dab(ellipse(311, 992, 90, 26), '#FF5A2C', .9), 8) + fl : soft(dab(ellipse(311, 996, 84, 12), '#7A2E3A', .8), 6), over: soft(dab('M210,944H410V956H210Z', INK, .7), 4), w: 5 }), L('M238,993H384', '#F2F6F9', 3, .75));
  for (const [x, rot] of [[430, -38], [470, 20]]) F.raw(cel(ellipse(x, 968, 16), { fill: '#FF6B57', shade: '#B22B44', glow: '#FFC2A8', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.4 }), `<g transform="rotate(${rot} ${x} 968)">` + cel(rrect(x - 4.5, 951, 9, 33, 4.5), { fill: '#FFF7E8', shade: '#C9A998', sx: 3, sy: 2, blur: 1.5, w: 3.2 }) + '</g>');
  // round brass badge with a paw
  F.raw(cel(ellipse(526, 967, 22, 21), { fill: '#F6C552', shade: '#B06A1E', glow: '#FFF3B8', glowOp: .9, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.4 }), paw(526, 968, .72, '#7A3E14'));
  // steel frame
  F.part(frame, { ...STEEL, shadeOp: .75, glowOp: .9, sx: 12, sy: 14, lx: 8, ly: 8, blur: 7, w: 5.5, over: L('M56,914L66,680L76,572Q79,558 94,557L330,556', '#FFFFFF', 5, .95) + L('M372,556H440', '#FFFFFF', 5, .9) + L('M54,926H570', '#EFF5F9', 4, .8) });
  F.raw(cel(hole, { fill: '#55617C', shade: '#1E1C33', shadeOp: .9, sx: -6, sy: -14, blur: 5, w: 5 }));
  const sheen = (x, y, rx, ry, rot, op, sd, c = '#C9D6EC') => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${c}" opacity="${op}"/>`, sd);
  const slick = pts => dab(C(pts), '#E9A45A', .26) + `<path d="${C(pts)}" fill="none" stroke="#FFD9A0" stroke-width="2" opacity=".22"/>`;
  F.raw(cel(iron, { fill: '#454960', shade: '#161226', shadeOp: .85, sx: 30, sy: 24, blur: 24, glow: '#7C87A6', glowOp: .75, lx: 18, ly: 16, w: 4.5, line: '#17121F',
    detail: sheen(200, 612, 200, 36, -9, .34, 20) + sheen(400, 760, 170, 28, -9, .24, 18) + soft(dab('M150,560L250,560L120,930L20,930ZM285,560L318,560L180,930L148,930ZM460,560L545,560L420,930L320,930Z', '#C4D4F2', .16), 6) + sheen(312, 750, 260, 130, 0, .13, 36, '#FF9A5A') +
      [[[110, 612], [200, 600], [300, 598], 5], [[126, 628], [180, 621], [230, 619], 3], [[270, 752], [350, 744], [440, 746], 4], [[88, 752], [130, 746], [180, 745], 4], [[430, 760], [480, 755], [530, 756], 3]].map(q => line(q.slice(0, 3), q[3], { color: '#AEBBD4', opacity: .42, taper: [.05, .05] })).join('') +
      slick([[262, 742], [292, 730], [322, 738], [330, 752], [306, 760], [282, 754], [264, 756]]) + slick([[338, 720], [350, 716], [358, 723], [346, 729]]) + slick([[300, 890], [330, 880], [356, 888], [344, 898], [314, 900]]) + slick([[500, 764], [524, 752], [544, 762], [540, 782], [516, 786], [504, 778]]),
    over: line([[272, 742], [290, 735], [308, 737]], 4, { color: '#fff', opacity: .85, taper: [.3, .1] }) + line([[310, 889], [326, 884], [338, 886]], 3.6, { color: '#fff', opacity: .8, taper: [.3, .1] }) + line([[510, 764], [522, 757], [532, 759]], 3.6, { color: '#fff', opacity: .85, taper: [.3, .1] }) + line([[106, 616], [109, 602], [122, 596], [160, 594]], 6, { color: '#E8EFFA', opacity: .9, taper: [.2, .05] }) }));
  for (const [x, y] of [[70, 640], [62, 740], [54, 850], [555, 640], [563, 740], [571, 850], [180, 559], [312, 559], [445, 559], [110, 925], [240, 925], [385, 925], [515, 925]]) F.raw(rivet(x, y, 5.4));
  return shadow(rpoly([[56, 984, 10], [596, 940, 20], [606, 1006, 20], [560, 1016, 14], [70, 1016, 10]]), 7, .5) + F;
}
