// The animals after the prank: last laughs, the tenant, the endings. Registration points are those of the pictures they follow (sprites/pranks.mjs):
// gull = middle of the body, facing left (feet 151 below); octopus and bathing gull = the water line; blot eyes = middle of the blot; fish = the board under his belly.
import * as gull from '../toon/animals/gull.mjs';
import { bone } from '../toon/animals/bone.mjs';
import * as octo from '../toon/animals/octo.mjs';
import * as fishes from '../toon/animals/fishes.mjs';
import * as nephew from '../toon/animals/nephew.mjs';
import { at } from '../lib/toon.mjs';
export const sprites = {};
const add = (name, draw, s, box, o = {}) => { sprites[name] = { draw: () => at(0, 0, 0, s, draw()), box, ...o }; };
const G = gull.S, P = ([x, y, tilt = 0], w = 0) => [x * G, y * G, tilt, w];
for (const i of [0, 1]) add('gull_bone_' + i, () => gull.pay(i), G, [-300, -240, 480, 420], { points: { bone: P(gull.PAY[i], 134) } });
add('bone', bone, 1, [-90, -50, 180, 100]);
add('gull_throw', gull.toss, G, [-300, -280, 480, 560], { points: { bone: P(gull.TOSS, 134) } });
for (const i of [0, 1, 2]) add('gull_hot_' + i, () => gull.hot(i), G, [-240, -330, 480, 610]);
add('gull_cool', gull.cool, G, [-280, -260, 540, 330]);
for (const i of [0, 1]) add('octo_dot_' + i, () => octo.dot(i), octo.SCALE, [-260, -240, 480, 280], { points: { brush: octo.BRUSH[i].map(v => v * octo.SCALE) } });
for (const i of [0, 1, 2, 3]) add('blot_eyes_' + i, () => octo.blotEyes(i), 1, [-90, -110, 180, 170], { points: octo.LOOK });
add('blot_pupil', octo.blotPupil, 1, [-20, -26, 40, 52]);
for (const i of [0, 1, 2]) add('roller_eyes_' + i, () => nephew.face(i), 1, [-170, -220, 340, 370]);
for (const i of [0, 1]) add('roller_arms_' + i, () => nephew.arm(i), 1, [-90, -290, 520, 460], { k: 1.6 });
for (const i of [0, 1]) add('fish_more_' + i, () => fishes.more(i), fishes.FS, [-250, -240, 460, 270], i ? { points: { pat: fishes.PAT.map(v => v * fishes.FS) } } : {});
