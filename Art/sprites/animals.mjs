// The animals after the prank: last laughs, the tenant, the endings. Registration points are those of the pictures they follow (sprites/pranks.mjs):
// gull = middle of the body, facing left (feet 151 below); octopus and bathing gull = the water line; blot eyes = middle of the blot; fish = the board under his belly.
import * as gull from '../toon/animals/gull.mjs';
import { bone } from '../toon/animals/bone.mjs';
import * as octo from '../toon/animals/octo.mjs';
import * as fishes from '../toon/animals/fishes.mjs';
import * as gold from '../toon/animals/goldfish.mjs';
import * as props from '../toon/animals/props.mjs';
import * as lie from '../toon/animals/card.mjs';
import * as crab from '../toon/animals/crab.mjs';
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
for (const i of [0, 1, 2]) add('roller_eyes_' + i, () => nephew.face(i), 1, [-170, -220, 340, 370], { points: { shoulder: [130, 34] } });
for (const i of [0, 1]) add('roller_arms_' + i, () => nephew.arm(i), 1, [-90, -290, 520, 460], { k: 1.6 });
for (const i of [0, 1]) add('fish_more_' + i, () => fishes.more(i), fishes.FS, [-250, -240, 460, 270], i ? { points: { pat: fishes.PAT.map(v => v * fishes.FS) } } : {});
add('goldfish_hat', gold.hat, 1, [-190, -310, 420, 360], { points: { hat: gold.HAT } });
// card B
for (const i of [0, 1]) add('gull_dine_' + i, () => gull.dine(i), G, [-240, -370, 420, 510], { k: 1.6, ...(i ? {} : { points: { pick: P(gull.PICK) } }) });
add('gull_bath', gull.bath, G, [-220, -340, 440, 410]);
add('octo_beret', octo.beret, octo.SCALE, [-260, -290, 470, 340], { points: { brush: octo.SIGNS.map(v => v * octo.SCALE) } });
add('signature', props.signature, 1, [-160, -100, 330, 230]);
add('fish_kiss', fishes.kiss, fishes.FS, [-240, -260, 460, 290], { points: { lips: fishes.LIPS.map(v => v * fishes.FS) } });
add('lip_print', props.lipPrint, 1, [-110, -70, 220, 140]);
// card C
add('octo_aim', octo.aim, octo.SCALE, [-260, -290, 520, 340], { points: { snout: [octo.SNOUT[0] * octo.SCALE, octo.SNOUT[1] * octo.SCALE, octo.SNOUT[2], 0] } });
for (const i of [0, 1, 2, 3]) add('crab_' + i, () => crab.crab(i), crab.CS, [-170, -240, 340, 290]);
add('fish_bed', fishes.bed, 1, [-330, -270, 620, 320]);
add('fish_case', fishes.leave, fishes.FS, [-240, -320, 420, 400], { at: [0, 42] });
for (const i of [0, 1]) add('gull_straw_' + i, () => gull.straw(i), G, [-240, -370, 420, 430], { k: 1.3 });
// the tenant: a goldfish looks at the flooded pier like at a flat
for (const i of [0, 1]) { add('tenant_look_' + i, () => gold.look(i), .82, [-190, -200, 380, 250]); add('tenant_case_' + i, () => gold.move(i), .82, [-190, -290, 380, 310]); }
add('tenant_huff', gold.huff, .82, [-190, -320, 380, 340]);
add('gull_salute', gull.salute, G, [-210, -260, 420, 430]);
// the lie: Nabs in wax crayon on cardboard, front and back. point knot = where the line of the rod is tied (x = 0, so it turns by xScale without a jump)
for (const i of [0, 1]) add('gull_card_' + i, () => lie.card(i), 1, [-260, -330, 520, 560], { k: 1.3, points: { knot: lie.KNOT } });
