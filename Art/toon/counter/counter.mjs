// counter.mjs: everything that stands on the player's counter in the match screen, drawn at its place on the 1536 x 1080 frame.
import { svg, rrect } from '../../lib/toon.mjs';
import { paintDefs, painted, paper } from '../../lib/paint.mjs';
import { griddle, SPOTS, IRON } from './griddle.mjs';
import { pattyTop, squash, steam as wisps } from './hot.mjs';
import { LAYERS, layer, stackAt, stackHeight } from './layers.mjs';
import { crates, crate, bottle, CELL, CRATES, FOOD } from './crates.mjs';
import { flag, flagY, NOTCH, plate, PLATE, stackShadow, crane, rail, cargo, RAIL, bell, BELL } from './gear.mjs';
import { put, pops } from './bits.mjs';
export { griddle, SPOTS, IRON, pattyTop, flag, flagY, NOTCH, crates, crate, bottle, CELL, CRATES, FOOD, plate, PLATE, LAYERS, layer, stackAt, stackHeight, crane, rail, cargo, RAIL, bell, BELL, put, pops };
export const steam = (seed = 1, o = {}) => wisps(seed, { h: 110, op: .9, ...o });          // origin = top of the meat
export const pressing = (spot = SPOTS[2], o) => put(spot, squash(o), .96);
export const FLAGS = [[300, 700], [534, 700], [302, 874], [532, 878]];                       // foot of the flagpole that belongs to each spot
export const stack = (layers, [x, y] = PLATE) => stackShadow([x, y]) + put([x, y], stackAt(layers));
export function counter({ load = 'tomato', burger = ['bunBottom', 'patty', 'cheddar', 'lettuce'] } = {}) {
  return bellAndCrates(load) + plate() + stack(burger) + crane(770, load, { withRail: false }) +
    griddle() + put(SPOTS[0], pattyTop('raw')) + put(SPOTS[1], pattyTop('done')) + put(SPOTS[3], pattyTop('crust')) + pops(SPOTS[3][0], SPOTS[3][1] - 8, 106, 130, [205, 222, 240, 262, 283, 302, 320], 7, .66, '#FFF3C4') +
    put(FLAGS[0], flag(.42, 2)) + put(FLAGS[3], flag(.66, 2, { hit: true })) +
    put([SPOTS[0][0], SPOTS[0][1] - 34], steam(3, { h: 70 })) + put([SPOTS[1][0] - 8, SPOTS[1][1] - 38], steam(8, { h: 66, op: .8 })) + pressing();
}
const bellAndCrates = () => rail() + crates() + bell();
const planks = () => [[-20, 270], [250, 272], [522, 190], [712, 186], [898, 200]].map(([y, h], i) => painted(rrect(-20, y, 1576, h - 4, 4), { hi: i < 2 ? '#EAC493' : '#DDAA70', mid: i < 2 ? '#E0B580' : '#CF9860', lo: i < 2 ? '#D3A570' : '#C08650', n: 46, len: 420, w: 26, wob: 2, seed: 11 + i, op: [.12, .3], edge: .6 })).join('');
export default () => svg(1536, 1080, paintDefs(), '<rect width="1536" height="1080" fill="#A56F42"/>', planks(), counter());
