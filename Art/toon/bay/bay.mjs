// bay.mjs: the painted world of the match screen, plate 2350 x 1080 (the 1536 frame is x 315-1851, plate x = frame x + 315).
// Layers back to front: defs() once, far(), rivalShop({ flood }), [chef], rivalLedge(), water({ tide }), counter(), splash({ tide }), [food, tools], awningTop(), [interface], paper().
import * as B from './paint.mjs';
import { far } from './far.mjs';
import { rivalShop, rivalLedge, RIVAL_WINDOW, fish } from './shop.mjs';
import { water, splash, wavePos } from './water.mjs';
import { counter, awningTop, COUNTER_TOP } from './counter.mjs';
import { svg } from '../../lib/toon.mjs';
export const W = 2350, H = 1080, FRAME_X = 315;
export { far, rivalShop, rivalLedge, RIVAL_WINDOW, water, splash, wavePos, counter, awningTop, COUNTER_TOP };
export const defs = B.defs;                                                     // shared brushes and filters: exactly once per picture, before the first layer
export const paper = (op = 1) => B.paper(0, 0, W, H, op);                       // paper tooth over everything painted
export const plate = ({ tide = .45, flood = .5, chef = '', props = '' } = {}) => defs() + far() + rivalShop({ flood }) + chef + (chef ? rivalLedge() : '') + water({ tide }) + counter() + splash({ tide }) + paper() + props + awningTop();
/** One layer alone on transparent ground, ready to be saved as a sprite sheet: layer(rivalShop({ flood: 1 })) */
export const layer = body => svg(W, H, defs() + body);
export default () => svg(W, H, plate({ tide: +(process.env.T ?? .45), flood: +(process.env.F ?? .5) }));
