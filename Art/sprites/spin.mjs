// spin.mjs: everything that turns, tumbles and sails. Real 3D models (three/src), rendered with a toon shader and ink lines into three/frames.
//   Change a model:  cd Art/three && npm i && node render.mjs <name>     then    cd .. && node export.mjs spin --sheet
// Registration = centre of the object; bell_swing = hinge. Loops (last frame leads back to 0): bun_turn, burger_spin, fish_turn, star_turn,
// coin_burger, buoy_turn, boot_turn, spatula_turn. Once: patty_turn (raw side up to crust up), fall_* (frame 5 lies flat), bell_swing (left to right, play back and forth).
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
const dir = path.join(path.dirname(fileURLToPath(import.meta.url)), '../three/frames'), index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json')));
export const sprites = Object.fromEntries(Object.entries(index).map(([name, { box: [x, y, w, h], hash }]) => [name, { box: [x, y, w, h], at: [0, 0], k: 2,
  draw: () => `<image href="${pathToFileURL(path.join(dir, name + '.png')).href}" x="${x}" y="${y}" width="${w}" height="${h}" data-v="${hash}"/>` }]));
