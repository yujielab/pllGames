// The other side of the match: you are behind, the wave slaps over your counter, ink on the screen, a golden order on the rope.
import { svg, at, uid, C } from '../../lib/toon.mjs';
import { openHand } from '../../toon/rivals/hands.mjs';
import * as M from './match.mjs';
import * as K from '../../toon/counter/counter.mjs'; import * as P from '../../toon/pranks/pranks.mjs';
import { cuvenPortrait, keelPortrait } from '../../toon/duelhud/portraits.mjs'; import { cog } from '../title/signpost.mjs';
export const W = 1536, H = 1080;
const tide = -.78;
const G = { layers: ['bunTop', 'onion', 'pickles', 'cheddar', 'patty3', 'barbecue', 'bunBottom'], done: 3, golden: true }, T2 = { layers: ['bunTop', 'tomato', 'egg', 'patty1', 'mustard', 'bunBottom'] }, T3 = { layers: ['bunTop', 'lettuce', 'cheddar', 'patty2', 'ketchup', 'bunBottom'] };
// ink with the smooth track of a wiping hand rubbed out of it; a thin film and a few streaks stay behind
function wiped(body, pts, w = 92) { const m = uid('wipe'), d = C(pts, false); const st = [-.3, -.08, .17, .34].map((k, i) => `<path d="${d}" transform="translate(${k * w} ${k * w * .8})" fill="none" stroke="#fff" stroke-opacity="${[.35, .22, .3, .2][i]}" stroke-width="${[5, 9, 4, 7][i]}" stroke-linecap="round"/>`).join('');
  return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-600" y="-600" width="1200" height="1200"><rect x="-600" y="-600" width="1200" height="1200" fill="#fff"/><path d="${d}" fill="none" stroke="#1c1c1c" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"/>${st}</mask><g mask="url(#${m})">${body}</g>`; }
const hand = (x, y, rot, s) => at(x, y, rot, s, String(openHand()));
export const stages = [...M.worldStages({ tide, flood: 0, chef: M.chefAt('keel', 'gloat', { x: 860 + M.DX + 6, y: 372, s: .78 }) }),
  () => K.rail() + K.crates() + K.bell(), () => M.kitchen({ meats: ['crust', 'done', 'raw', null], flags: [[.5, 3], null, [.24, 1], null], burger: ['bunBottom', 'bbq', 'patty', 'cheddar'], load: 'pickles', cx: 790, bare: true }),
  () => at(612, 742, -12, 1.02, wiped(P.ink(4, { k: 1 }), [[-270, 60], [-150, -40], [-50, -110], [-20, -30], [-60, 60], [30, 40], [110, -60], [150, -10], [130, 70]])) + hand(806, 868, -24, 1.42) + at(1130, 560, 30, .56, P.ink(9)) + at(150, 610, 80, .4, P.ink(14)),
  () => M.hud({ tide, time: '0:12', left: cuvenPortrait('surprised'), right: keelPortrait('melting'), a: P.token('gull', .85), b: P.token('fish', .3), list: [G, T2, T3], urgent: true }) + cog({ x: 1252, y: 60, r: 35 }),
  () => at(586, 480, 0, 1, P.burst('擦掉！', { size: 64, seed: 6 }))];
export default () => svg(W, H, stages.map(f => f()).join(''));
