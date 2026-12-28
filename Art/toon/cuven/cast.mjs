// All pictures of Cuven that are drawn in this folder, for sprites/cuven.mjs. crown = the line above his brows on which a pile of toppings lies.
import { headOn, crownOf, moods } from './roomhead.mjs';
import { roomBody, roomShadow, tall, NECK, NOSE, EYES } from './roombody.mjs';
const move = ([x, y, ...r], [dx, dy]) => [+(x + dx).toFixed(1), +(y + dy).toFixed(1), ...r];
export const mine = {};
// ---------- the room: a body, heads that turn on its neck, one dark shape ----------
const ROOM = { box: [-130, 60, 960, 1130], at: NOSE };
mine.cuven_duel_body = { ...ROOM, draw: () => tall(() => roomBody().toString()), points: { neck: NECK } };
for (const m of moods) mine[`cuven_duel_head_${m}`] = { box: [-330, -480, 680, 760], draw: () => headOn(m).toString(), points: { crown: crownOf(m) } };
mine.cuven_duel_shadow = { ...ROOM, k: 1, draw: () => roomShadow(headOn('grin')), points: { eyes: EYES, crown: move(crownOf('grin'), NECK) } };
// ---------- marks for pictures that are drawn elsewhere ----------
export const crowns = { cuven_duel_0: move(crownOf('grin'), NECK), cuven_duel_1: move(crownOf('glare'), NECK) };
