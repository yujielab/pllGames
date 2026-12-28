// gen.mjs: run once after changing script.mjs; writes the finished contours to paths.mjs so that logo.mjs loads at once.
import fs from 'fs'; import { F, strokes } from './script.mjs'; import { contour, sweep } from './brush.mjs';
const X = sweep(F, 15, 25), O = { face: contour(F, 0, { minHole: 60 }), edge: contour(F, 4.5, { minHole: 60 }), cream: contour(F, 20, { minHole: 2500 }), ink: contour(F, 27, { minHole: 900 }), side: contour(X, 27, { minHole: 4000 }), out: contour(X, 33.5, { minHole: 4000 }) };
const sp = Object.fromEntries(Object.entries(strokes).map(([k, s]) => [k, s.map(p => p.map(v => Math.round(v * 10) / 10))]));
fs.writeFileSync(new URL('./paths.mjs', import.meta.url), Object.entries(O).map(([k, v]) => `export const ${k} = '${v}';\n`).join('') + `export const spines = ${JSON.stringify(sp)};\n`);
