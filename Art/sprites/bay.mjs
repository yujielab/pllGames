// The scenery of the match. Plate-wide pieces use the frame of the match picture: x -407 .. 1943, y from 0, put them at 0, 0.
import * as B from '../toon/bay/bay.mjs';
import { far, cloudSprite } from '../toon/bay/far.mjs';
import { counter, awningTop } from '../toon/bay/counter.mjs';
import { crest, FRAMES } from '../toon/bay/crest.mjs';
import { shopStage, ledgeStage, SILL } from '../toon/bay/flood.mjs';
import * as M from '../toon/bay/pieces.mjs';
import { surge, SURGES, shutter, signRope, glint } from '../toon/bay/surge.mjs';
import { clip, paper } from '../toon/bay/paint.mjs';
const one = body => () => B.defs() + body(), frame = body => one(() => `<g transform="translate(-315 0)">${body()}</g>`), seq = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
export const sprites = {
  bay_far: { draw: frame(() => far({ drift: false, boats: false, left: -92 }) + paper(-92, 0, 2350, 1080)), box: [-407, 0, 2350, 1080], k: 1.5, opaque: true },
  ...seq(3, i => [`cloud_${i}`, { draw: one(() => cloudSprite(i)), box: [[-280, -170, 560, 250], [-180, -160, 360, 230], [-190, -90, 380, 150]][i], k: 1.5 }]),
  boat: { draw: one(M.boatSprite), box: [-60, -100, 120, 170] },
  buoy: { draw: one(M.buoy), box: [-80, -120, 170, 150] },
  ...seq(2, i => [`farbird_${i}`, { draw: one(() => M.farbird(i)), box: [-45, -40, 100, 80], k: 3 }]),
  ...seq(5, i => [`shop_${i}`, { draw: one(() => shopStage(i)), box: [750, 10, 1200, 530], at: SILL }]),
  ...seq(5, i => [`shop_ledge_${i}`, { draw: one(() => ledgeStage(i)), box: [980, 280, 400, 190], at: SILL }]),
  sea_back: { draw: frame(M.seaBack), box: [-557, 424, 2650, 160], k: 1.5 },
  ...seq(FRAMES, i => [`wave_${i}`, { draw: one(() => crest(i)), box: [-600, -290, 1280, 370] }]),
  ...seq(SURGES, i => [`surge_${i}`, { draw: one(() => surge(i)), box: [-380, -170, 760, 220] }]),
  sign_rope: { draw: one(signRope), box: [-16, -92, 32, 104], k: 3 }, ...seq(2, i => [`glint_${i}`, { draw: () => glint(i), box: [-32, -24, 64, 48], k: 2 }]),
  shutter: { draw: one(shutter), box: [-160, -192, 320, 210] },
  sea_front: { draw: frame(M.seaFront), box: [-557, 416, 2650, 168], k: 1.5 },
  ...seq(3, i => [`foam_${i}`, { draw: one(() => M.foamPatch(i)), box: [-230, -40, 460, 110] }]),
  ...seq(6, i => [`splash_${i}`, { draw: one(() => M.splashFrame(i)), box: [-520, -260, 1040, 400] }]),
  ...seq(3, i => [`drop_${i}`, { draw: one(() => M.drop(i)), box: [-24, -28, 48, 52], k: 3 }]),
  counter: { draw: frame(() => clip('M-92,480H2258V1160H-92Z', counter({ foot: true }))), box: [-407, 480, 2350, 680], k: 1.5 },
  awning: { draw: frame(awningTop), box: [-407, -24, 2350, 100], k: 1.5 },
};
