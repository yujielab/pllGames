// All pictures of Cuven that are drawn in this folder, for sprites/cuven.mjs. crown = the line above his brows on which a pile of toppings lies.
import { friend, EYES as FRIEND } from '../keel/friend.mjs';
import { headOn, crownOf, moods } from './roomhead.mjs';
import { shadowEyes } from './shadoweyes.mjs';
import { roomBody, tall, NECK, NOSE } from './roombody.mjs';
import { show } from './window.mjs';
import { sunk } from './sunk.mjs';
import { figure, mouth, MOUTH, PATCH } from './poster.mjs';
import { paperBoat } from '../rivals/cuven_head.mjs';
import { Fig, put } from '../rivals/ink.mjs';
import { act, portFace } from '../rivals/acting.mjs';
import { LAST, HS, U } from '../rivals/chefs.mjs';
import { crownLocal, MOODS } from '../rivals/cuven_head.mjs';
import { winCrown } from '../result/cuven_win.mjs';
import { loseCrown } from '../result/cuven_lose.mjs';
import { overflow } from '../chef/spill.mjs';
const move = ([x, y, ...r], [dx, dy]) => [+(x + dx).toFixed(1), +(y + dy).toFixed(1), ...r];
export const mine = {};
// ---------- the room: a body, heads that turn on its neck, one dark shape ----------
const ROOM = { box: [-130, 60, 960, 1130], at: NOSE };
mine.cuven_duel_body = { ...ROOM, draw: () => tall(() => roomBody().toString()), points: { neck: NECK } };
// the three he wears most of the time are finer than the short ones (memory)
for (const m of moods) mine[`cuven_duel_head_${m}`] = { box: [-330, -480, 680, 760], k: /^(grin|glare|blink)$/.test(m) ? 2 : 1.5, draw: () => headOn(m).toString(), points: { crown: crownOf(m) } };
mine.cuven_duel_shadow = { ...ROOM, k: 1, draw: () => friend('cuven'), points: { eyes: FRIEND.cuven, crown: move(crownOf('grin'), NECK) } };
// ---------- the window: he plays to the player ----------
// the crown follows from where the head was put when the picture was drawn
const spot = ([u, v]) => { const h = LAST.cuven, a = h.rot * Math.PI / 180, p = (u - h.px) * h.s, q = (v - h.py) * h.s; return [h.x + p * Math.cos(a) - q * Math.sin(a), h.y + p * Math.sin(a) + q * Math.cos(a)]; }, tenth = l => l.map(n => +n.toFixed(1));
const crownAfter = draw => { draw(); const h = LAST.cuven, [u, v, t, w] = crownLocal(h.mood, h.act); return tenth([...spot([u, v]), h.rot + t, w * h.s]); };
// eyes = middle between them, tilt, distance of their middles (for the rings of ink); cheek = the one on our side (for the print of the fin)
const lookAfter = draw => { draw(); const h = LAST.cuven, dy = MOODS[h.mood].eyes.dy || 0; return { eyes: tenth([...spot([355.5, 208 + dy]), h.rot - 5, 91.4 * h.s]), cheek: tenth(spot([244, 360])) }; };
const window = (name, draw, more = {}) => { mine[name] = { draw, box: [-290, -390, 580, 400], points: { crown: crownAfter(draw) }, ...more }; };
for (const i of [0, 1]) window(`cuven_gloat_${i}`, () => show('gloat', i));
window('cuven_tease', () => show('tease'));
window('cuven_whistle', () => show('whistle'));
window('cuven_stunned', () => show('stunned'), { box: [-290, -390, 580, 510] });
Object.assign(mine.cuven_stunned.points, lookAfter(() => show('stunned')));
window('cuven_empty', () => show('empty')); Object.assign(mine.cuven_empty.points, lookAfter(() => show('empty')));
// the burp of the wave in his face: he looks to the left there, the drawing is mirrored
{ const [x, y, t, w] = crownAfter(() => show('blown')); mine.cuven_blown = { draw: () => show('blown'), box: [-290, -390, 580, 400], points: { crown: tenth([-x, y, -t, w]) } }; }
// ---------- the end of a knock-out, in the corner in front of the camera (atlas cuven_end) ----------
for (const i of [0, 1]) { window(`cuven_end_cheer_${i}`, () => act('cuven', 'cheer', i), { k: 3 }); window(`cuven_end_sunk_${i}`, () => sunk(i), { k: 3, box: [-270, -390, 570, 410] }); }
// the hat alone, dry, upright, as large as on his head in the window; 0, 0 = middle of its lower rim
mine.cuven_end_hat = { draw: () => put(new Fig(), U, () => { const H = new Fig({ contour: 4 }); paperBoat(H); return H; }, { s: HS.cuven * 1.1 }).toString(), box: [-70, -80, 140, 100], k: 3 };
// ---------- the bar ----------
const onFace = (mood, o) => { const [x, y, t, w] = crownAfter(() => portFace('cuven', mood, o)); return [x * .43, y * .43 + (mood === 'wet' ? 2 : 0), t, w * .43].map(n => +n.toFixed(1)); };
for (const m of ['tease', 'poked']) mine[`cuven_face_${m}`] = { draw: () => portFace('cuven', m), box: [-80, -110, 160, 170], k: 3, points: { crown: onFace(m) } };
// ---------- marks for pictures that are drawn elsewhere ----------
export const crowns = { cuven_duel_0: move(crownOf('grin'), NECK), cuven_duel_1: move(crownOf('glare'), NECK) };
for (const [n, p, i] of [...[0, 1, 2, 3].map(i => [`cook_${i}`, 'cook', i]), ['blink', 'blink', 0], ['soaked_0', 'soaked', 0], ['soaked_1', 'soaked', 1], ['cheer_0', 'cheer', 0], ['cheer_1', 'cheer', 1], ['ouch', 'ouch', 0], ['serve', 'serve', 0], ['start', 'start', 0], ['fist_0', 'fist', 0], ['fist_1', 'fist', 1]]) crowns[`cuven_${n}`] = crownAfter(() => act('cuven', p, i));
for (const m of ['calm', 'happy', 'panic', 'wet']) crowns[`cuven_face_${m}`] = onFace(m);
for (const m of ['calm', 'happy']) crowns[`cuven_face_${m}_blink`] = onFace(m, { blink: true });
// eyes and cheek of the pictures in which he cooks
export const looks = {};
for (const [n, p, i] of [...[0, 1, 2, 3].map(i => [`cook_${i}`, 'cook', i]), ['blink', 'blink', 0], ['ouch', 'ouch', 0], ['serve', 'serve', 0], ['start', 'start', 0], ['fist_0', 'fist', 0], ['fist_1', 'fist', 1], ['cheer_0', 'cheer', 0], ['cheer_1', 'cheer', 1]]) looks[`cuven_${n}`] = lookAfter(() => act('cuven', p, i));
for (const [n, i] of [['gloat', 0], ['gloat', 1], ['tease', 0], ['whistle', 0]]) looks[n === 'gloat' ? `cuven_gloat_${i}` : `cuven_${n}`] = lookAfter(() => show(n, i));
{ const { eyes: [x, y, t, d] } = lookAfter(() => show('blown')); looks.cuven_blown = { eyes: [-x, y, -t, d], cheek: [70, -119] }; }   // the wind has pushed his cheek aside, measured on the picture
for (const i of [0, 1, 2, 3]) { const [x, y, t, w] = winCrown(i), s = .765 * .9; crowns[`cuven_win_${i}`] = tenth([(x * .765 - 10) * .9, y * s, t, w * s]); }
for (const i of [0, 1]) { const [x, y, t, w] = loseCrown(i), s = .88 * .765; crowns[`cuven_lose_${i}`] = tenth([-x * s, (y * .88 + 153) * .765, -t, w * s]); }   // mirrored: he looks to the left
// the flood over the front of his sill, one painting for all four cooks
for (const i of [0, 1]) mine[`cuven_spill_${i}`] = { draw: () => overflow(i), box: [-240, -30, 480, 90] };
// ---------- pictures of the group menus ----------
export const inMenus = {};
for (const i of [0, 1]) inMenus[`shadow_eyes_${i}`] = { draw: () => shadowEyes(i), box: [-90, -70, 180, 140] };
// his film poster: the figure alone, and the three patches that lie over it (ui: Screens/Kit/Poster.swift)
inMenus.poster_cuven = { draw: () => figure(), box: [-180, -45, 360, 540], points: { mouth: MOUTH } };
inMenus.poster_cuven_blink = { draw: () => figure({ blink: true }), box: PATCH.blink };
for (const i of [0, 1]) inMenus[`poster_cuven_talk_${i}`] = { draw: () => mouth(i), box: PATCH[`talk_${i}`] };
