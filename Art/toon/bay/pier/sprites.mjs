// sprites.mjs: everything that lies on our own pier, for sprites/bay.mjs. Names begin with deck_. Units of the counter.
import * as B from '../paint.mjs';
import * as L from './light.mjs';
import * as F from './flood.mjs';
const one = body => () => B.defs() + body(), seq = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i))), pixel = 1 / 1.75;
/** Strips repeat every LAP units: LAP is a whole number of pixels at this scale, and one pixel more hides the joint. */
const strip = (draw, y, h) => ({ draw: one(() => `<clipPath id="lap"><rect x="0" y="-60" width="${F.LAP + pixel}" height="420"/></clipPath><g clip-path="url(#lap)">${draw()}</g>`), box: [0, y, F.LAP + pixel, h], k: 1.75 });
export const deck = {
  // white masks, coloured by PierLight for the three keys
  deck_sun: { draw: one(L.sun), box: [-480, -2, 1000, 640], k: .75, mask: true }, deck_rim: { draw: one(L.fringe), box: [140, -2, 380, 640], k: .75, mask: true },
  deck_shade: { draw: one(() => L.shade()), box: [-1300, -14, 2600, 110], k: .75, mask: true }, deck_pool: { draw: () => L.pool(), box: [-128, -128, 256, 256], k: .5, mask: true },
  // the flood
  deck_wet: { draw: one(() => F.wet()), box: [-420, 490, 2360, 620], at: [768, 500], k: .5, mask: true },
  deck_water: strip(F.water, -18, 220), deck_trace: strip(F.trace, 30, 170),
  ...seq(F.PUDDLES, i => [`deck_puddle_${i}`, { draw: one(() => F.puddle(i)), box: [-96, -44, 192, 90] }]),
  deck_run: { draw: one(F.run), box: [-10, -2, 20, 206] }, deck_ring: { draw: one(F.ring), box: [-34, -18, 68, 36] },
};
