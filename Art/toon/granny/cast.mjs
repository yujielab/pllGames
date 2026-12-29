// Granny Swell, everything that was drawn anew or came later. sprites/granny.mjs lays this list over the older one.
import { roomBody, roomHead, onHead, crownOf, MOOD, NECK } from './room.mjs'; import { friend, EYES as FRIEND } from '../keel/friend.mjs';
import { shopGranny } from './shop.mjs'; import { windowGranny, placed, crownAt, eyesAt, cheekAt, lids, FRAMES } from './window.mjs'; import { faceGranny, PLACE, FS } from './faces.mjs'; import { MOODS } from './moods.mjs'; import { grannyWins, winHead, SW } from './win.mjs'; import { grannyLoses, loseHead, SL } from './lose.mjs'; import { sunkGranny, sunkHead, hat } from './end.mjs'; import { posterGranny, posterTalk } from './poster.mjs'; import { overflow } from '../chef/spill.mjs'; import { squeezedNabs } from '../gull/squeezed.mjs'; import { roomBurger } from '../faceoff/juicy.mjs';
export const cast = {};
// the mark is only worked out when somebody asks for it, because the head has to be drawn for it
const marked = (o, draw, more = {}) => Object.defineProperty(o, 'points', { enumerable: true, get() { draw(); return { crown: crownAt(placed), eyes: eyesAt(placed), cheek: cheekAt(placed), ...more }; } });
// ---------- the room: body, eleven heads (registration point = the neck they turn on), the shadow ----------
const neck = [-NECK[0], NECK[1]], big = [-830, -460, 860, 1150];
cast.granny_duel_body = { draw: roomBody, box: big, points: { neck } };
for (const m of Object.keys(MOOD)) cast[`granny_duel_head_${m}`] = { draw: () => roomHead(m), box: [-480, -470, 540, 780], at: neck, ...(/grin|glare|blink/.test(m) ? {} : { k: 1.5 }), points: { crown: crownOf(m) } };   // the three heads one sees all the time are finer than the rest
cast.granny_duel_shadow = { draw: () => `<g transform="translate(-744 -480)">${friend('granny')}</g>`, box: [-830, -460, 900, 1150], k: 1, points: { eyes: [FRIEND.granny[0] - 744, FRIEND.granny[1] - 480] } };
for (const [i, m] of [[0, 'grin'], [1, 'glare']]) cast[`granny_duel_${i}`] = { draw: () => roomBody() + roomHead(m), box: big, k: .5, points: { crown: crownOf(m) } };   // both in one piece: nobody shows them any more, only Looks.duel in Chef.swift still names them, therefore tiny. Take the line out together with that entry
// ---------- the shop window: she talks to you (shop.mjs), and the marks for the older pictures (window.mjs) ----------
const pane = [-330, -440, 660, 450];
for (const [p, n] of [['gloat', 2], ['tease', 1], ['whistle', 1], ['serve', 1], ['stunned', 1], ['blown', 1], ['empty', 1]]) for (let i = 0; i < n; i++) { const draw = () => shopGranny(p, i);
  cast[`granny_${p}${n > 1 ? '_' + i : ''}`] = marked({ draw, box: p === 'stunned' ? [-330, -440, 660, 540] : pane }, draw, p === 'serve' ? { plate: [-153, -228, -4, 107] } : {}); }      // plate = the burger on her hand: middle, tilt, width
for (const [p, n] of Object.entries(FRAMES)) for (let i = 0; i < n; i++) { const draw = () => windowGranny(p, i); cast[`granny_${p}${n > 1 ? '_' + i : ''}`] = marked({ draw, box: pane }, draw); }
for (const i of [0, 1]) cast[`granny_spill_${i}`] = { draw: () => overflow(i, { flip: true }), box: [-240, -30, 480, 90] };      // the flood over the sill, one painting for all four cooks (minnow)
// ---------- portraits in the brass portholes ----------
for (const m of Object.keys(PLACE)) for (const b of ['', '_blink']) if (!b || m === 'calm' || m === 'happy') cast[`granny_face_${m}${b}`] = { draw: () => faceGranny(m, { blink: !!b }), box: [-80, -90, 160, 180], k: 4, points: { crown: crownAt({ x: 0, ...PLACE[m], s: FS, top: lids(MOODS[m]) }) } };
// ---------- the result: winner (mirrored) and loser ----------
for (const i of [0, 1, 2, 3]) { const [x, y, a, w] = crownAt(winHead(i)); cast[`granny_win_${i}`] = { draw: () => grannyWins(i), box: [-500, -1080, 760, 1160], points: { crown: [-x * SW, y * SW, -a, w * SW] } }; }
for (const i of [0, 1]) { const [x, y, a, w] = crownAt(loseHead(i)); cast[`granny_lose_${i}`] = { draw: () => grannyLoses(i), box: [-480, -720, 900, 820], points: { crown: [x * SL, y * SL, a, w * SL] } }; }
// ---------- the end of a knock-out, big in the corner in front of the camera (atlas granny_end) ----------
for (const i of [0, 1]) { const draw = () => windowGranny('cheer', i); cast[`granny_end_cheer_${i}`] = marked({ draw, box: pane, k: 3 }, draw); cast[`granny_end_sunk_${i}`] = { draw: () => sunkGranny(i), box: [-300, -380, 560, 440], k: 3, points: { crown: crownAt(sunkHead(i)) } }; }
cast.granny_end_hat = { draw: hat, box: [-110, -140, 220, 190], k: 3 };
// ---------- pictures of the group menus ----------
export const inMenus = {
  // the film poster: the figure alone, and the three patches that lie over it (mouth = lower edge of the lower lip)
  poster_granny: { draw: () => posterGranny(), box: [-180, -45, 360, 540], points: { mouth: [5, 241.5] } },
  poster_granny_blink: { draw: () => posterGranny({ blink: true }), box: [-81, 53, 145, 135] },
  poster_granny_talk_0: { draw: () => posterTalk(0), box: [-83, 142, 171, 115] }, poster_granny_talk_1: { draw: () => posterTalk(1), box: [-83, 145, 174, 121] },
  // the burger of the room, alone; 0,0 = the middle of its lower edge = (768, 830) in the picture of 1536 x 1080, gull = where the thief stands on it
  duel_burger: { draw: roomBurger, box: [-190, -260, 380, 300], points: { gull: [3, -218] } },
  // the thief on the burger of the room, between the two noses: 0,0 = between his feet on the bun = (771, 612) in the picture of 1536 x 1080; pinch = where the noses touch him
  ...Object.fromEntries([0, 1, 2].map(i => ['duel_gull_' + i, { draw: () => squeezedNabs(i), box: [-160, -270, 330, 340], points: { pinch: [0, -130] } }])),
};
