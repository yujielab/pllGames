// Cuven, the shaggy sea dog. Built by castSprites() for both rivals (keel.mjs uses it too).
import { act, spill, portFace, FRAMES } from '../toon/rivals/acting.mjs';
import { bust, NOSE } from '../toon/faceoff/bust.mjs';
import { winner, loser } from '../toon/result/cast.mjs';
import { mine, crowns, looks } from '../toon/cuven/cast.mjs';
export function castSprites(w) {
  const o = {}, seq = (n, k, box, draw, more = {}) => { for (let i = 0; i < k; i++) o[`${w}_${n}_${i}`] = { draw: () => draw(i), box, ...more }; };
  for (const [pose, k] of Object.entries(FRAMES)) { const box = [-290, -390, 580, 400]; if (k > 1) seq(pose, k, box, i => act(w, pose, i)); else o[`${w}_${pose}`] = { draw: () => act(w, pose), box }; }
  seq('spill', 2, [-240, -20, 480, 110], i => spill(w, i));
  for (const m of ['calm', 'happy', 'panic', 'wet']) o[`${w}_face_${m}`] = { draw: () => portFace(w, m), box: [-80, -110, 160, 170], k: 3 };
  for (const m of w === 'keel' ? ['calm'] : ['calm', 'happy']) o[`${w}_face_${m}_blink`] = { draw: () => portFace(w, m, { blink: true }), box: [-80, -110, 160, 170], k: 3 };   // Keel laughs with his eyes shut
  seq('duel', 2, [-130, 100, 960, 1090], i => bust(w, i), { at: NOSE[w] });
  seq('win', 4, [-420, -860, 880, 900], i => winner(w, i));
  seq('lose', 2, [-330, -620, 660, 680], i => loser(w, i));
  return o;
}
export const sprites = { ...castSprites('cuven'), ...mine };
for (const [n, crown] of Object.entries(crowns)) if (sprites[n]) sprites[n] = { ...sprites[n], points: { ...sprites[n].points, crown } };
for (const [n, p] of Object.entries(looks)) sprites[n] = { ...sprites[n], points: { ...sprites[n].points, ...p } };
sprites.cuven_serve.points.plate = [-141, -206, -4, 106];   // the burger on his hand: middle, tilt, width
