// labels.mjs: the round emblem of each bottle once more, for the rows of sauce on the order. Drawn for 14 pt: 60 across, so 1 pt is 4.3 units; bold shapes, few lines.
import { INK, Fig, cel, dab, shine, ellipse, line } from '../duelhud/parts.mjs';
import { C } from '../../lib/toon.mjs';
import { paw } from '../counter/bits.mjs';
const PIC = {
  ketchup: cel(C([[-17.500, 3], [-14.500, -9.500], [-3, -12.500], [3, -12.500], [15, -9], [18, 3.500], [11.500, 15.500], [0, 18.500], [-11, 15.500]]), { fill: '#EE3630', shade: '#B01C2C', glow: '#FF8A72', sx: 3.500, sy: 4, lx: 2, ly: 2, blur: 1.200, w: 0 }) + dab(C([[0, -8.500, 's'], [-11.500, -4.500, 'c'], [-7, -12.500], [-13, -18.500, 'c'], [-2, -16.500], [3, -23.500, 'c'], [5.500, -15.500], [14.500, -17, 'c'], [8.500, -10], [11.500, -3.500, 'c']]), '#4E9A2E') + shine(-9, 1, 2.800, 4.800, 20),
  house: paw(0, 0, 1.13, '#17355E'),
  mustard: [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-11.600" rx="6.900" ry="8.900" transform="rotate(${a})" fill="#FFC825" stroke="#B8620A" stroke-width="2.600"/>`).join('') + dab(ellipse(0, 0, 5.600), '#B8620A'),
};
/** Origin = middle, 56 across with its line: as large as the ticks on the other side of the row. */
export const label = name => new Fig({ contour: 1.6, dx: 1, dy: 1.5 }).part(ellipse(0, 0, 25.500), { fill: '#FFFDF4', shade: '#E3BE86', shadeOp: .8, sx: 2.6, sy: 3, blur: 1, w: 4.4, detail: PIC[name] }).toString();
