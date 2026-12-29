// spin.mjs: everything that turns, tumbles and sails. Real 3D models (three/src), rendered with a toon shader and ink lines into three/frames.
//   Change a model:  cd Art/three && npm i && node render.mjs <name>     then    cd .. && node export.mjs spin --sheet
// Registration = centre of the object; bell_swing = hinge; fall_* = the point of layer_* in food.mjs, so frame 5 can be swapped for the layer at the same position. Loops (last frame leads back to 0): bun_turn, burger_spin, fish_turn, star_turn,
// coin_burger, buoy_turn, boot_turn, spatula_turn. Once: patty_turn (raw side up to crust up), fall_* (frame 5 lies flat), bell_swing (left to right, play back and forth).
import { at } from '../lib/toon.mjs'; import { TS, turnFish } from '../toon/pranks/fishy.mjs';
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../three/frames');
if (!fs.existsSync(path.join(dir, 'index.json'))) throw new Error('spin: render the frames first (they are not in git): cd Art/three && npm i && node render.mjs');
const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json')));
export const sprites = Object.fromEntries(Object.entries(index).map(([name, { box: [x, y, w, h], hash }]) => [name, { box: [x, y, w, h], at: [0, /^fall_patty/.test(name) ? 24 : /^fall/.test(name) ? 4 : 0], k: /^burger_spin/.test(name) ? 1 : 2,                   // a burger that flies turns so fast and so small that half the pixels are enough
  draw: () => `<image href="${pathToFileURL(path.join(dir, name + '.png')).href}" x="${x}" y="${y}" width="${w}" height="${h}" data-v="${hash}"/>` }]));
// The fish is painted, not modelled: in the air he is the one who lands on the board (toon/pranks/fishy.mjs).
for (let i = 0; i < 8; i++) sprites['fish_turn_' + i] = { draw: () => at(0, 0, 0, TS, turnFish(i)), box: [-135, -135, 270, 270], at: [0, 0], k: 2.5 };
