// M: the match screen. 1536 x 1080 (or the full 2350 plate with WIDE=1). Every layer comes from the artists' folders.
import { svg, at } from '../../lib/toon.mjs';
import * as B from '../../toon/bay/bay.mjs';
import * as K from '../../toon/counter/counter.mjs';
import * as P from '../../toon/pranks/pranks.mjs';
import * as U from '../../toon/duelhud/duelhud.mjs';
import { windowChef } from '../../toon/rivals/rivals.mjs';
import { cog } from '../title/signpost.mjs';
import { cuvenPortrait, keelPortrait } from '../../toon/duelhud/portraits.mjs';
export const FX = 315, DX = 88;            // plate x of the frame, and how far the rival's shop moves right to keep clear of the clock
export const frame = b => `<g transform="translate(${-FX} 0)">${b}</g>`, shift = (b, dx = DX) => `<g transform="translate(${dx} 0)">${b}</g>`;
export const worldStages = ({ tide = .62, flood = .9, chef = '' } = {}) => [
  () => B.defs() + frame(B.far()), () => B.defs() + frame(shift(B.rivalShop({ flood }))), () => B.defs() + chef + frame(shift(B.rivalLedge())), () => B.defs() + frame(B.water({ tide })), () => B.defs() + frame(B.counter()), () => B.defs() + frame(B.splash({ tide }) + B.awningTop() + B.paper())];
export const world = o => worldStages(o).map(f => f()).join('');
export function kitchen({ meats = ['raw', null, 'pressing', 'crust'], flags = [[.2, 2], null, null, [.98, 3, true]], burger = ['bunBottom', 'patty', 'cheddar', 'lettuce'], load = 'tomato', cx = 800, ring = 0, bare = false } = {}) {
  let o = (bare ? '' : K.rail() + K.crates() + K.bell({ ring })) + K.plate() + K.stack(burger) + (load ? K.crane(cx, load, { withRail: false }) : '') + K.griddle();
  meats.forEach((m, i) => { if (m && m !== 'pressing') o += K.put(K.SPOTS[i], K.pattyTop(m)); });
  flags.forEach((f, i) => { if (f) o += (f[2] ? K.pops(...K.SPOTS[i], 104, 124, [200, 222, 244, 266, 288, 310, 332], 6, .55) : '') + K.put(K.FLAGS[i], K.flag(f[0], f[1], { hit: !!f[2] })); });
  meats.forEach((m, i) => { if (m && m !== 'pressing') o += K.put([K.SPOTS[i][0], K.SPOTS[i][1] - 36], K.steam(i + 1, { h: i < 2 ? 66 : 80, op: .8 })); });
  const p = meats.indexOf('pressing'); return o + (p >= 0 ? K.pressing(K.SPOTS[p]) : '');
}
const T1 = { layers: ['bunTop', 'tomato', 'lettuce', 'cheddar', 'patty2', 'bunBottom'], done: 4 }, T2 = { layers: ['bunTop', 'onion', 'egg', 'patty1', 'barbecue', 'bunBottom'] }, T3 = { layers: ['bunTop', 'pickles', 'cheddar', 'patty3', 'cheddar', 'patty3', 'bunBottom'] };
export const hud = ({ tide = .62, time = '0:47', left = cuvenPortrait('happy'), right = keelPortrait('melting'), a = P.token('ink', 1), b = P.token('wave', .45), list = [T1, T2, T3], urgent = false } = {}) => U.tickets(list) + U.duelBar({ tide, left, right, time, urgent }) + U.floatSlots({ a, b });
export const chefAt = (who, mood, { x = 860 + DX + 6, y = 376, s = .76, water = 0 } = {}) => at(x, y, 0, s, windowChef(who, mood, { water }));
export const W = 1536, H = 1080;
export const stages = [...worldStages({ chef: chefAt('keel', 'soaked', { water: 330 }) }), () => K.rail() + K.crates() + K.bell(), () => kitchen({ meats: ['raw', null, null, 'crust'], bare: true }), () => K.pressing(K.SPOTS[2]), () => at(446, 632, 0, .84, P.swoop()), () => hud() + cog({ x: 1252, y: 60, r: 35 }), () => at(540, 262, 0, 1, P.burst('拍它！', { size: 60, seed: 3 }))];
export default () => svg(W, H, stages.map(f => f()).join(''));
