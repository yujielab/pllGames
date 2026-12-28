// kitchen.mjs: the griddle station (Frame B without interface and flagpoles). Every prop returns markup already placed in frame coordinates;
// patty(state) and steam(seed) are drawn around (0, 0) and go to a spot with put().
import { svg } from '../../lib/toon.mjs';
import { paintDefs, glow } from '../../lib/paint.mjs';
import { bg as plate, BGW, BGH } from './bg.mjs';
import { griddle, icebox, bin, spatula, lamp, onions, bottles } from './props.mjs';
import { patty, steam } from './food.mjs';
export { griddle, icebox, bin, spatula, lamp, onions, bottles, patty, steam, BGW, BGH };
export const bg = plate;                                              // 2350 x 1080, needs paintDefs() once in the same svg
export const SPOTS = [[738, 514], [1036, 514], [716, 672], [1050, 672]]; // back left, back right, front left, front right
export const FRAME_B = ['raw', 'crust', 'pressed', 'done'];           // what lies on the four spots in Frame B
export const SHELF = [[790, 252], [905, 252], [1040, 252]];           // patties waiting under the lamp
export const put = ([x, y], body, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
export const STEAM = [[0, 3, 115, .85], [1, 8, 138, 1]]; // [spot, seed, height, opacity]
export function station({ states = FRAME_B, steams = STEAM } = {}) {
  const order = [0, 1, 2, 3].sort((a, b) => (states[a] === 'pressed') - (states[b] === 'pressed')); // the pressed one last, so its hand is on top
  return bg() + onions() + bottles() + put(SHELF[2], patty('done', { pool: false }), .8) + lamp() + icebox() + griddle() + glow(1040, 430, 330, 120, "#FFC46A", .5, "soft-light") + bin() +
    order.map(i => states[i] ? put(SPOTS[i], patty(states[i])) : '').join('') +
    steams.map(([i, s, h, op]) => put([SPOTS[i][0], SPOTS[i][1] - 40], steam(s, { h, op }))).join('');
}
export default () => svg(1536, 1080, paintDefs(), station());
