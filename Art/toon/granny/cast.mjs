// Granny Swell, everything that was drawn anew or came later. sprites/granny.mjs lays this list over the older one.
import { roomBody, roomHead, roomShadow, onHead, crownOf, MOOD, NECK } from './room.mjs';
export const cast = {};
// ---------- the room: body, eleven heads (registration point = the neck they turn on), the shadow ----------
const neck = [-NECK[0], NECK[1]], big = [-830, -460, 860, 1150], eyes = onHead('grin', -40, -16);
cast.granny_duel_body = { draw: roomBody, box: big, points: { neck } };
for (const m of Object.keys(MOOD)) cast[`granny_duel_head_${m}`] = { draw: () => roomHead(m), box: [-480, -470, 540, 780], at: neck, points: { crown: crownOf(m) } };
cast.granny_duel_shadow = { draw: roomShadow, box: big, k: 1, points: { eyes } };
for (const [i, m] of [[0, 'grin'], [1, 'glare']]) cast[`granny_duel_${i}`] = { draw: () => roomBody() + roomHead(m), box: big, points: { crown: crownOf(m) } };   // both in one piece, until nobody uses them any more
