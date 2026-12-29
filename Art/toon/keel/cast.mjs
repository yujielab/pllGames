// All pictures of Captain Keel that this folder draws. sprites/keel.mjs lays them over the older ones of the same name.
import { friend, EYES as FRIEND } from './friend.mjs';
import * as D from './duel.mjs';
import { MOODS } from './duel_head.mjs';
import { pose, face, hat, crown, looks, crowns as worn } from './window.mjs';
import { sunk, crownSunk } from './sunk.mjs';
import { act } from '../rivals/acting.mjs';
import { winCrown, loseCrown } from '../result/keel_chef.mjs';
import { overflow } from '../chef/spill.mjs';
import { posterKeel, MOUTH } from './poster.mjs';
// the three heads that are seen all the time are exported at 2, the short moods at 1.5 (memory)
const heads = Object.fromEntries(Object.keys(MOODS).map(m => [`keel_duel_head_${m}`, { box: [120, -60, 1000, 980], at: D.NECK, k: /^(grin|glare|blink)$/.test(m) ? 2 : 1.5, points: { crown: D.crown(m) }, draw: () => D.head(m) }]));
const win = (n, i, box = [-290, -390, 580, 400]) => ({ box, points: { crown: crown(n, i) }, draw: () => pose(n, i) }), port = m => ({ box: [-80, -110, 160, 170], k: 3, draw: () => face(m) });
const crowns = { ...worn, ...Object.fromEntries([0, 1, 2, 3].map(i => [`keel_win_${i}`, winCrown(i)])), ...Object.fromEntries([0, 1].map(i => [`keel_lose_${i}`, loseCrown(i)])) };      // marks for the pictures that come from castSprites()
// marks of all pictures: crown, eyes (rings of ink), cheek (print of a fin), plate (the burger on his hand: middle, tilt, width)
export const marks = {};
const lay = (n, o) => { marks[n] = { ...marks[n], ...o }; };
for (const [n, c] of Object.entries(crowns)) lay(n, { crown: c });
for (const [n, l] of Object.entries(looks)) lay(n, l);
lay('keel_serve', { plate: [141, -206, 4, 106] });
export const pictures = {
  // ---------- at his window
  keel_gloat_0: win('gloat', 0), keel_gloat_1: win('gloat', 1), keel_tease: win('tease'), keel_whistle: win('whistle'), keel_stunned: win('stunned', 0, [-290, -300, 580, 400]),
  keel_blown: win('blown'), keel_empty: win('empty'),
  keel_face_tease: port('tease'), keel_face_poked: port('poked'),
  // foam that runs over his sill, mirrored because his wave leans to the other side
  ...Object.fromEntries([0, 1].map(i => [`keel_spill_${i}`, { box: [-240, -30, 480, 90], draw: () => overflow(i, { flip: true }) }])),
  // ---------- the end of a knock-out, big in the corner: he cheers, or he is up to the shoulders in the foam (k 3)
  ...Object.fromEntries([0, 1].flatMap(i => [[`keel_end_cheer_${i}`, { box: [-290, -390, 580, 400], k: 3, points: { crown: worn[`keel_cheer_${i}`] }, draw: () => act('keel', 'cheer', i) }], [`keel_end_sunk_${i}`, { box: [-300, -385, 590, 400], k: 3, points: { crown: crownSunk(i) }, draw: () => sunk(i) }]])),
  keel_end_hat: { box: [-90, -110, 180, 140], k: 3, draw: hat },
  // ---------- the big Keel of the room: trunk, heads, both together (until the room takes them apart), silhouette
  keel_duel_body: { box: [-130, 100, 960, 1090], at: D.NOSE, points: { neck: D.NECK }, draw: () => D.body() },
  ...heads,
  keel_duel_0: { box: [-130, 40, 1000, 1150], at: D.NOSE, points: { crown: D.crown('grin') }, draw: () => D.bust('grin') },
  keel_duel_1: { box: [-130, 40, 1000, 1150], at: D.NOSE, points: { crown: D.crown('glare') }, draw: () => D.bust('glare', {}, { t: 1 }) },
  keel_duel_shadow: { box: [-130, 40, 1000, 1150], at: D.NOSE, k: 1, points: { eyes: FRIEND.keel }, draw: () => friend('keel') },
};
// sprites of the group menus: the film poster (figure alone) and the three patches that lie over it (the talking ones begin below the eyes, so he can blink while he talks)
export const inMenus = {
  poster_keel: { draw: () => posterKeel(), box: [-180, -45, 360, 540], points: { mouth: MOUTH } },
  poster_keel_blink: { draw: () => posterKeel({ blink: true }), box: [-120, 57, 194, 119] },
  poster_keel_talk_0: { draw: () => posterKeel({ talk: 0 }), box: [-97, 176, 198, 86] }, poster_keel_talk_1: { draw: () => posterKeel({ talk: 1 }), box: [-97, 176, 200, 98] },
};
