// scene.mjs: crane, burger and shelf put together exactly as the game does it (KitchenPlan, CraneView, Larder), for still pictures such as the help pages.
// k = size in units of the picture per unit of the drawings. y points down.
import { box, flask, shelfBack, shelfFront } from './boxes.mjs';
import { ROPE_Y, SURFACE, crank, hook, hookFront, ropePiece, spokes, trolley } from './ship.mjs';
import { plate, rail, stackShadow, PLATE } from './gear.mjs';
import { stackAt } from './layers.mjs';
import { load } from '../food/loads.mjs';
const put = (x, y, k, body, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k})">${body}</g>`;
const CRATES = [['lettuce', 'tomato', 'onion'], ['pickles', 'cheddar', 'egg']], BOTTLES = ['ketchup', 'house', 'mustard'], WIDE = 133, HIGH = 123;

/** The six crates and three bottles; x = middle, y = foot of the lower crates. Three crates are 399 k wide. */
export const larder = (x, y, k = 1) => put(x, y, k, CRATES.map((row, j) => row.map((f, i) => put((i - 1) * WIDE, (j - 1) * HIGH, 1, box(f, (i + j) % 2 === 0))).join('')).join('')
  + put(0, 88, 1.19, shelfBack()) + BOTTLES.map((b, i) => put((i - 1) * WIDE, 100, .93, flask(b))).join('') + put(0, 90, 1.19, shelfFront()));

/** The board with a burger on it; x, y = middle of its foot. */
export const board = (x, y, k, layers) => put(x, y, k, `<g transform="translate(${-PLATE[0]} ${-PLATE[1]})">${plate()}${stackShadow()}</g>` + stackAt(layers));

/** Rail and trolley at x, y; the food hangs `low` units below the rail (its own underside), `swing` = tilt of the rope in degrees, `ends` = left and right end of the rail. */
export const crane = (x, y, k, food, { low = 300, swing = 0, ends = [-340, 340] } = {}) => {
  const a = swing * Math.PI / 180, long = low - ROPE_Y - SURFACE + 10, ring = [-Math.sin(a) * long, ROPE_Y - 10 + Math.cos(a) * long];
  return put(x, y, k, rail({ x0: ends[0], x1: ends[1], y: 0 }) + `<g transform="translate(0 ${ROPE_Y - 10}) rotate(${swing}) scale(1 ${long / 200})">${ropePiece()}</g>` + trolley() + spokes(-34, -22) + spokes(34, -22) + put(0, 33, 1, crank(1))
    + put(...ring, 1, hook() + `<g transform="translate(0 ${SURFACE})">${load(food)}</g>` + hookFront(), swing));
};
