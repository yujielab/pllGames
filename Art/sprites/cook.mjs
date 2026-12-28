// Minnow (cook), the young cook with the big glasses. Drawings in toon/chef.
//   window poses and faces   units of windowChef() and of the porthole; duel, win, lose: the 1536 x 1080 frame of the face-off and of the result picture
import { minnowWindow, minnowSpill, POSES } from '../toon/chef/window.mjs';
import { minnowFace } from '../toon/chef/faces.mjs';
import { minnowDuel, NOSE } from '../toon/chef/duel.mjs';
import { minnowWin, minnowLose } from '../toon/chef/full.mjs';
export const sprites = {};
for (const [n, p] of Object.entries(POSES)) sprites[`cook_${n}`] = { draw: () => minnowWindow(p), box: [-260, -440, 520, 460] };
for (const i of [0, 1]) sprites[`cook_spill_${i}`] = { draw: () => minnowSpill(i), box: [-240, -20, 480, 120] };
for (const m of ['calm', 'happy', 'panic', 'wet']) sprites[`cook_face_${m}`] = { draw: () => minnowFace(m), box: [-90, -120, 180, 190], k: 4 };
sprites.cook_face_calm_blink = { draw: () => minnowFace('calm', { blink: true }), box: [-90, -120, 180, 190], k: 4 };   // happy laughs with his eyes shut
for (const i of [0, 1]) sprites[`cook_duel_${i}`] = { draw: () => minnowDuel(i), box: [-60, 60, 900, 1110], at: NOSE };
for (const i of [0, 1, 2, 3]) sprites[`cook_win_${i}`] = { draw: () => minnowWin(i), box: [-400, -870, 820, 910] };
for (const i of [0, 1]) sprites[`cook_lose_${i}`] = { draw: () => minnowLose(i), box: [-280, -480, 560, 520] };
