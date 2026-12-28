// The six pictures of the help pages, 480 x 384, without frame, number and words. help(i) draws panel i into the box 0 0 480 384.
import { at } from '../../lib/toon.mjs';
import * as M from '../match/match.mjs';
import * as B from '../../toon/bay/bay.mjs'; import * as K from '../../toon/counter/counter.mjs'; import * as P from '../../toon/pranks/pranks.mjs';
import { windowChef } from '../../toon/rivals/rivals.mjs';
const D = B.defs, V = { grill: [16, 516, 600], build: [584, 530, 582], push: [520, 84, 620], raid: [500, 2, 640], swat: [560, 536, 556], flood: [526, 84, 622] };
const view = ([x, y, w], body) => `<svg x="0" y="0" width="480" height="384" viewBox="${x} ${y} ${w} ${w * .8}" preserveAspectRatio="none">${body}</svg>`;
const shop = flood => M.frame(M.shift(B.rivalShop({ flood })));
const chef = (mood, o) => at(M.DX + 868, 376, 0, .8, windowChef('keel', mood, o));
export const PANELS = [
  () => view(V.grill, D() + M.frame(B.counter()) + K.griddle() + K.put(K.SPOTS[0], K.pattyTop('raw')) + K.put(K.SPOTS[1], K.pattyTop('crust')) + K.put(K.SPOTS[3], K.pattyTop('done')) + K.pops(K.SPOTS[1][0], K.SPOTS[1][1] - 8, 106, 132, [205, 222, 240, 262, 283, 302, 320], 7, .66, '#FFF3C4') + K.put(K.FLAGS[0], K.flag(.4, 2)) + K.put(K.FLAGS[1], K.flag(.66, 2, { hit: true })) + K.put([K.SPOTS[0][0], K.SPOTS[0][1] - 34], K.steam(3, { h: 70 })) + K.put([K.SPOTS[3][0], K.SPOTS[3][1] - 36], K.steam(8, { h: 90 })) + K.pressing(K.SPOTS[2])),
  () => view(V.build, D() + M.frame(B.counter()) + K.rail() + K.crates() + K.plate() + K.stack(['bunBottom', 'patty', 'cheddar', 'lettuce']) + K.crane(812, 'tomato', { withRail: false, swing: -9 })),
  () => view(V.push, D() + M.frame(B.far()) + shop(.45) + chef('gloat') + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: .5 })) + M.frame(B.counter()) + `<g transform="translate(1046 486) scale(1.5) translate(-918 -590)">${K.bell({ ring: 16 })}</g>`),
  () => view(V.raid, D() + M.frame(B.far()) + shop(.15) + chef('cook') + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: .1 })) + M.frame(B.counter()) + `<g transform="translate(842 176) rotate(-34) scale(-.62 .62)">${P.swoop()}</g>`),
  () => view(V.swat, D() + M.frame(B.counter()) + K.crates() + K.pops(842, 900, 262, 306, [192, 206, 220], 8, .62) + at(842, 902, -3, .56, P.swatted())),
  () => view(V.flood, D() + M.frame(B.far()) + shop(1) + M.chefAt('keel', 'soaked', { water: 330, s: .8 }) + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: 1 })) + M.frame(B.counter()) + at(716, 640, 0, 1, windowChef('cuven', 'cheer')))];
export const help = i => PANELS[i]();
