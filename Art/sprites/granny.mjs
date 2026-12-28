// Granny Swell (浪花婆婆): shop window, porthole, duel, winner, loser. Drawings in toon/granny.
import { windowGranny, spillGranny, FRAMES } from '../toon/granny/window.mjs';
import { faceGranny } from '../toon/granny/faces.mjs';
import { grannyDuel } from '../toon/granny/duel.mjs';
import { grannyWins } from '../toon/granny/win.mjs';
import { grannyLoses } from '../toon/granny/lose.mjs';
export const sprites = {};
for (const [pose, n] of Object.entries(FRAMES)) for (let i = 0; i < n; i++) sprites[n > 1 ? `granny_${pose}_${i}` : `granny_${pose}`] = { draw: () => windowGranny(pose, i), box: [-330, -440, 660, 450] };
for (const i of [0, 1]) sprites[`granny_spill_${i}`] = { draw: () => spillGranny(i), box: [-240, -20, 480, 110] };
for (const m of ['calm', 'happy', 'panic', 'wet']) sprites[`granny_face_${m}`] = { draw: () => faceGranny(m), box: [-80, -90, 160, 180], k: 4 };
for (const m of ['calm', 'happy']) sprites[`granny_face_${m}_blink`] = { draw: () => faceGranny(m, { blink: true }), box: [-80, -90, 160, 180], k: 4 };
for (const i of [0, 1]) sprites[`granny_duel_${i}`] = { draw: () => grannyDuel(i), box: [-830, -460, 860, 1150] };
for (const i of [0, 1, 2, 3]) sprites[`granny_win_${i}`] = { draw: () => grannyWins(i), box: [-620, -1080, 1240, 1160] };
for (const i of [0, 1]) sprites[`granny_lose_${i}`] = { draw: () => grannyLoses(i), box: [-480, -720, 900, 820] };
import { cast } from '../toon/granny/cast.mjs'; Object.assign(sprites, cast);
