// Minnow (cook), the young cook with the big glasses. Drawings in toon/chef.
//   window poses and faces   units of windowChef() and of the porthole; duel, win, lose: the 1536 x 1080 frame of the face-off and of the result picture
import { minnowWindow, POSES, crownOf as crownAt, eyesOf, cheekOf, plateOf, loneHat } from '../toon/chef/window.mjs';
import { overflow } from '../toon/chef/spill.mjs';
import { sunk, crownSunk } from '../toon/chef/sunk.mjs';
import { flipLight } from '../toon/chef/ink.mjs';
import { minnowFace, faceCrown } from '../toon/chef/faces.mjs';
import { minnowDuel, roomBody, roomFace, crownOf, onFace, NOSE, NECK } from '../toon/chef/duel.mjs'; import { friend, EYES as FRIEND } from '../toon/keel/friend.mjs';
import { ROOM } from '../toon/chef/duelhead.mjs';
import { minnowWin, crownWin, minnowLose, crownLose } from '../toon/chef/full.mjs';
export const sprites = {};
for (const [n, p] of Object.entries(POSES)) sprites[`cook_${n}`] = { draw: () => minnowWindow(p), box: [-260, -440, 520, p.hang ? 540 : 460], points: { crown: crownAt(p), ...(/^(cook_\d|blink|empty|stunned|ouch|blown|serve)$/.test(n) ? { eyes: eyesOf(p), cheek: cheekOf(p) } : {}), ...(n === 'serve' ? { plate: plateOf(p) } : {}) } };   // stunned hangs over the front of the sill
for (const i of [0, 1]) sprites[`cook_spill_${i}`] = { draw: () => overflow(i), box: [-240, -30, 480, 90] };
// the end of a knock-out, big in the corner in front of the camera (atlas cook_end). The game shows her mirrored there, so the light comes from the other side
for (const i of [0, 1]) {
  // the window ends 195 units beside her: the arm with the spatula stays closer to her than in the bay
  const p = { ...POSES[`cheer_${i}`], nearArm: [[[-44, -86], [-110, -66], [-149, -92], [-146, -126]], [[-44, -116], [-104, -113], [-140, -148], [-138, -199]]][i], nearHand: { ...POSES[`cheer_${i}`].nearHand, turn: [-5, 1][i] } }, [x, ...crown] = crownAt(p);
  sprites[`cook_end_cheer_${i}`] = { draw: () => `<g transform="translate(12 0)">${flipLight(() => minnowWindow(p))}</g>`, box: [-206, -416, 438, 426], k: 3, points: { crown: [x + 12, ...crown] } };
  sprites[`cook_end_sunk_${i}`] = { draw: () => sunk(i), box: [-270, -430, 580, 450], k: 3, points: { crown: crownSunk(i) } };
}
sprites.cook_end_hat = { draw: loneHat, box: [-70, -90, 140, 110], k: 3 };   // her paper hat alone: it is all that is left of her
for (const m of ['calm', 'happy', 'tease', 'poked', 'panic', 'wet']) sprites[`cook_face_${m}`] = { draw: () => minnowFace(m), box: [-90, -120, 180, 190], k: 4, points: { crown: faceCrown(m) } };
sprites.cook_face_calm_blink = { draw: () => minnowFace('calm', { blink: true }), box: [-90, -120, 180, 190], k: 4, points: { crown: faceCrown('calm') } };   // happy laughs with her eyes shut
for (const i of [0, 1]) sprites[`cook_duel_${i}`] = { draw: () => minnowDuel(i), box: [-60, 60, 900, 1110], at: NOSE, points: { crown: crownOf(i ? 'glare' : 'grin') } };
// the same in two parts: the head turns on the neck
sprites.cook_duel_body = { draw: roomBody, box: [-60, 60, 900, 1110], at: NOSE, points: { neck: NECK } };
for (const m of Object.keys(ROOM)) sprites[`cook_duel_head_${m}`] = { draw: () => roomFace(m), box: [180, 40, 640, 760], at: NECK, k: /^(grin|glare|blink)$/.test(m) ? 2 : 1.5, points: { crown: crownOf(m) } };   // three are seen all the time, the others are short (memory)
sprites.cook_duel_shadow = { draw: () => friend('cook'), box: [-60, 60, 900, 1110], at: NOSE, k: 1, points: { eyes: FRIEND.cook } };
for (const i of [0, 1, 2, 3]) sprites[`cook_win_${i}`] = { draw: () => minnowWin(i), box: [[-294, -602, 500, 638], [-332, -800, 502, 832], [-386, -836, 588, 864], [-374, -660, 600, 692]][i], points: { crown: crownWin(i).map(v => +v.toFixed(1)) } };
for (const i of [0, 1]) sprites[`cook_lose_${i}`] = { draw: () => minnowLose(i), box: [-274, -452, 436, 484], at: [-22, 0], points: { crown: crownLose(i).map(v => +v.toFixed(1)) } };
