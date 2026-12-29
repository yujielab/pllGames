// The six pictures of the help pages, 480 x 384, without frame, number and words. help(i) draws panel i into the box 0 0 480 384.
import { at } from '../../lib/toon.mjs';
import * as M from '../match/match.mjs';
import * as B from '../../toon/bay/bay.mjs'; import * as K from '../../toon/counter/counter.mjs'; import * as P from '../../toon/pranks/pranks.mjs';
import { seaBack, seaFront } from '../../toon/bay/pieces.mjs'; import * as G from '../../toon/bay/gulper_acts.mjs'; import { ring } from '../../toon/bay/gulper.mjs';
import { windowChef } from '../../toon/rivals/rivals.mjs'; import { act } from '../../toon/rivals/acting.mjs'; import { board, crane, larder } from '../../toon/counter/scene.mjs'; import { meat } from '../../toon/food/states.mjs';
const D = B.defs, V = { grill: [16, 516, 600], build: [584, 530, 582], push: [446, 66, 660], raid: [480, 2, 640], swat: [560, 536, 556], flood: [470, 70, 640] };
const view = ([x, y, w], body) => `<svg x="0" y="0" width="480" height="384" viewBox="${x} ${y} ${w} ${w * .8}" preserveAspectRatio="none">${body}</svg>`;
const shop = flood => M.frame(M.shift(B.rivalShop({ flood })));
const chef = b => at(M.DX + 868, 376, 0, .8, b), sill = () => M.frame(M.shift(B.rivalLedge()));
// the big wave lies between the far and the near swell
const sea = body => M.frame(seaBack()) + body + M.frame(seaFront());
export const PANELS = [
  () => view(V.grill, D() + M.frame(B.counter()) + K.griddle() + K.put(K.SPOTS[0], meat('sear')) + K.put(K.SPOTS[1], meat('turned')) + K.put(K.SPOTS[3], meat('done')) + K.pops(K.SPOTS[1][0], K.SPOTS[1][1] - 8, 106, 132, [205, 222, 240, 262, 283, 302, 320], 7, .66, '#FFF3C4') + K.put(K.FLAGS[0], K.flag(.4, 2)) + K.put(K.FLAGS[1], K.flag(.66, 2, { hit: true })) + K.put([K.SPOTS[0][0], K.SPOTS[0][1] - 34], K.steam(3, { h: 70 })) + K.put([K.SPOTS[3][0], K.SPOTS[3][1] - 36], K.steam(8, { h: 90 })) + K.pressing(K.SPOTS[2])),
  () => view(V.build, D() + M.frame(B.counter()) + larder(1003, 868, .78) + board(722, 926, .7, ['bunBottom', 'patty', 'cheddar', 'lettuce']) + crane(722, 566, .7, 'tomato', { low: 312, swing: 7, ends: [-170, 700] })),
  () => view(V.push, D() + M.frame(B.far()) + shop(.45) + chef(act('keel', 'ouch')) + sill() + sea(at(660, 480, 0, .74, G.burp(0)) + at(850, 372, 0, .42, ring(0)) + at(930, 366, 0, .62, ring(1))) + M.frame(B.counter()) + `<g transform="translate(1030 490) scale(1.4) translate(-918 -590)">${K.bell({ ring: 16 })}</g>`),
  () => view(V.raid, D() + M.frame(B.far()) + shop(.15) + chef(windowChef('keel', 'cook')) + sill() + sea(at(650, 496, 0, .8, G.calm(2, { eyes: { look: [.3, -.8] }, tongue: 'out' }))) + M.frame(B.counter()) + `<g transform="translate(832 176) rotate(-34) scale(-.62 .62)">${P.swoop()}</g>`),
  () => view(V.swat, D() + M.frame(B.counter()) + larder(1046, 868, .78) + K.pops(790, 900, 262, 306, [192, 206, 220], 8, .62) + at(790, 902, -3, .56, P.swatted())),
  () => view(V.flood, D() + M.frame(B.far()) + shop(1) + M.chefAt('keel', 'soaked', { water: 330, s: .8 }) + sill() + sea(at(652, 470, 0, .8, G.grin())) + M.frame(B.counter()) + at(948, 640, 3, .86, windowChef('cuven', 'cheer')))];
export const help = i => PANELS[i]();
