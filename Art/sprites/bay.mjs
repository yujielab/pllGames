// The scenery of the match. Plate-wide pieces use the frame of the match picture: x -407 .. 1943, y from 0, put them at 0, 0.
import * as B from '../toon/bay/bay.mjs';
import { far, cloudSprite, shoreOnly } from '../toon/bay/far.mjs';
import { counter, awningTop } from '../toon/bay/counter.mjs';
import { splatBurger, splatSmear, splatStar, splatBun, splatTrail } from '../toon/bay/splat.mjs';
import * as G from '../toon/bay/gulper.mjs';
import * as A from '../toon/bay/gulper_acts.mjs';
import * as Z from '../toon/bay/gulper_end.mjs';
import * as S from '../toon/bay/spray.mjs';
import { shopStage, ledgeStage, shopWreck, SILL } from '../toon/bay/flood.mjs';
import { sea } from '../toon/rivals/props.mjs';
import { bold } from '../toon/rivals/ink.mjs';
import * as M from '../toon/bay/pieces.mjs';
import { highSea } from '../toon/bay/high.mjs';
import { surge, SURGES, shutter, signRope, glint } from '../toon/bay/surge.mjs';
import { splinter } from '../toon/bay/leftovers.mjs';
import { paper } from '../toon/bay/paint.mjs';
import { deck } from '../toon/bay/pier/sprites.mjs';
const one = body => () => B.defs() + body(), frame = body => one(() => `<g transform="translate(-315 0)">${body()}</g>`), seq = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
export const sprites = {
  bay_far: { draw: frame(() => far({ drift: false, boats: false, left: -92 }) + paper(-92, 0, 2350, 1080)), box: [-407, 0, 2350, 1080], k: 1, opaque: true },
  // the water from high above, for the flight at the start; y 0 = horizon, 790 = line of the shop
  sea_high: { draw: frame(() => highSea() + paper(-92, 0, 2350, 960)), box: [-407, 0, 2350, 960], at: [-407, 0], k: .75, opaque: true },
  // hills, houses and lighthouse once more, for the clouds to pass behind them
  bay_shore: { draw: frame(() => `<clipPath id="sh"><rect x="-92" y="0" width="2350" height="322"/></clipPath><g clip-path="url(#sh)">${shoreOnly(-92)}</g>`), box: [-407, 140, 2350, 184], k: 1.5 },
  ...seq(3, i => [`cloud_${i}`, { draw: one(() => cloudSprite(i)), box: [[-280, -170, 560, 250], [-180, -160, 360, 230], [-190, -90, 380, 150]][i], k: 1.5 }]),
  boat: { draw: one(M.boatSprite), box: [-60, -100, 120, 170] },
  buoy: { draw: one(M.buoy), box: [-80, -120, 170, 150] },
  ...seq(2, i => [`farbird_${i}`, { draw: one(() => M.farbird(i)), box: [-45, -40, 100, 80], k: 3 }]),
  ...seq(5, i => [`shop_${i}`, { draw: one(() => shopStage(i)), box: [740, -50, i < 2 ? 1210 : 873, 590], at: SILL, k: 1.5 }]),
  ...seq(5, i => [`shop_ledge_${i}`, { draw: one(() => ledgeStage(i)), box: [980, 280, 400, 190], at: SILL }]),
  shop_wreck: { draw: one(shopWreck), box: [740, -50, 810, 520], at: SILL, k: 1.5 },
  // water in the window for the poses of a cook that bring none of their own; same place and scale as the cook, in front of the ledge
  ...seq(2, i => [`swash_${i}`, { draw: () => bold(.66, () => sea(330, { bob: i ? 1 : -.4 })), box: [-240, -150, 480, 240] }]),
  bubble: { draw: one(S.bubble), box: [-18, -18, 36, 36], k: 3 },
  // white, from full at the top (0, 0) to nothing 128 lower, to be stretched and tinted: shade, haze, light
  fade: { draw: () => `<linearGradient id="fd" x1="0" y1="0" x2="0" y2="1">${Array.from({ length: 9 }, (_, i) => `<stop offset="${i / 8}" stop-color="#fff" stop-opacity="${(1 - (i / 8) ** 2 * (3 - i / 4)).toFixed(3)}"/>`).join('')}</linearGradient><rect x="-8" y="0" width="16" height="128" fill="url(#fd)"/>`, box: [-8, 0, 16, 128], k: 1 },
  sea_back: { draw: frame(M.seaBack), box: [-557, 424, 2650, 160], k: 1.5 },
  // the burger that the wave has spat back: how it sticks where it lands (0, 0 = its middle), and the trail it leaves when it slides down (0, 0 = lower end)
  splat_burger: { draw: splatBurger, box: [-215, -215, 430, 420], k: 1.6 }, splat_smear: { draw: splatSmear, box: [-80, -220, 160, 272], k: 1.6 },
  splat_bun: { draw: splatBun, box: [-100, -100, 200, 200], k: 1.6 },
  ...seq(4, i => [`splat_star_${i}`, { draw: () => splatStar(i), box: [-215, -215, 430, 420], k: 1.4 }]), ...seq(4, i => [`splat_trail_${i}`, { draw: () => splatTrail(i), box: [-80, -220, 160, 272], k: 1.4 }]),
  // The big wave (Gulper). 0, 0 = foot of its crest on the water line, it rolls to the right. While it rolls it is a sandwich: gulper_roll_i behind, then tongue, eyes, brows as pictures of their own, then gulper_lip_i; an act is one whole picture instead. One pixel per unit is enough for an act, the lines are broad and nothing stands still; only what the camera comes close to at the end is finer: bliss and gulp (3), roll and lip (2). 130 MB for all of them.
  ...seq(6, i => [`gulper_roll_${i}`, { draw: one(() => A.roll(i)), box: [-600, -345, 1280, 425], k: 2 }]),
  ...seq(6, i => [`gulper_lip_${i}`, { draw: one(() => A.lips(i)), box: [-200, -280, 720, 360], k: 2 }]),
  ...Object.fromEntries(Object.entries({ gape: [375, 65], open: [425, 90], gulp: [285, 75], swallow: [420, 65], bliss: [345, 65], full: [465, 65], hic: [470, 65], grin: [360, 65], pardon: [345, 65] }).map(([k, [up, down]]) => [`gulper_${k}`, { draw: one(A[k]), box: [-600, -up, 1280, up + down], k: k === 'bliss' || k === 'gulp' ? 3 : 1 }])),   // these two are the close-up at the end: up to 4.7 pixels per unit
  ...seq(2, i => [`gulper_munch_${i}`, { draw: one(() => A.munch(i)), box: [-600, -350, 1280, 415], k: 1 }]),
  ...Object.fromEntries(Object.entries({ chew: [340, 65], burp: [446, 65], bleh: [355, 120] }).flatMap(([k, [up, down]]) => [0, 1].map(i => [`gulper_${k}_${i}`, { draw: one(() => A[k](i)), box: [-600, -up, 1280, up + down], k: 1 }]))),
  // its face in pieces: eyes 0, 0 = middle of the eye; lids 0 a little, 1 half, 2 nearly shut, 3 shut, 4 sad, 5 cross, 6 joy, 7 pressed shut
  ...seq(2, i => [`gulper_eye_${i}`, { draw: one(() => G.ball(i)), box: [-56, -76, 112, 152], k: 2.2 }]), gulper_pupil: { draw: one(G.pupil), box: [-24, -33, 48, 66], k: 3 },
  ...seq(8, i => [`gulper_lid_${i}`, { draw: one(() => G.lid(0, i)), box: [-56, -76, 112, 152], k: 2.2 }]), ...seq(8, i => [`gulper_farlid_${i}`, { draw: one(() => G.lid(1, i)), box: [-56, -76, 112, 152], k: 2.2 }]),
  gulper_brow: { draw: one(() => G.brow(0, 0, 82, 0, { flip: -1 })), box: [-52, -42, 104, 74], k: 3 },
  ...seq(4, i => [`gulper_tongue_${i}`, { draw: one(() => A.tongue(['tip', 'low', 'out', 'up'][i])), box: [-36, -84, 212, 186] }]),
  // the end: the great mouth behind and in front of the shop (0, 0 = middle of the sill), a hand on the belly
  gulper_maw: { draw: one(() => Z.maw()), box: [-660, -566, 1320, 730], k: 1.1 }, gulper_maw_lip: { draw: one(() => Z.mawLip()), box: [-610, -420, 1220, 640], k: 1.1 },
  ...seq(2, i => [`gulper_pat_${i}`, { draw: one(() => Z.pat(i)), box: [-600, -430, 1280, 495], k: 1 }]),
  gulper_lump: { draw: one(A.lump), box: [-96, -76, 192, 150] }, gulper_drool: { draw: one(() => G.drool(0, 0)), box: [-15, -26, 30, 48], k: 3 },
  ...seq(3, i => [`gulper_ring_${i}`, { draw: one(() => G.ring(i)), box: [-200, -190, 320, 380], k: 1.2 }]), ...seq(2, i => [`gulper_bubble_${i}`, { draw: one(() => G.burpBubble(i)), box: [-62, -62, 124, 124] }]),
  ...seq(SURGES, i => [`surge_${i}`, { draw: one(() => surge(i)), box: [-380, -170, 760, 220] }]),
  sign_rope: { draw: one(signRope), box: [-16, -92, 32, 104], k: 3 }, ...seq(2, i => [`glint_${i}`, { draw: () => glint(i), box: [-32, -24, 64, 48], k: 2 }]),
  shutter: { draw: one(shutter), box: [-160, -192, 320, 210] },
  // bits of his house that fly off when the water breaks it; 0, 0 = the middle
  ...seq(3, i => [`splinter_${i}`, { draw: one(() => splinter(i)), box: [-84, -46, 168, 84] }]),
  sea_front: { draw: frame(M.seaFront), box: [-557, 416, 2650, 168], k: 1.5 },
  ...seq(3, i => [`foam_${i}`, { draw: one(() => M.foamPatch(i)), box: [-230, -40, 460, 110] }]),
  ...seq(6, i => [`splash_${i}`, { draw: one(() => M.splashFrame(i)), box: [-520, -260, 1040, 400], k: 1.5 }]),
  ...seq(3, i => [`drop_${i}`, { draw: one(() => S.drop(i)), box: [-24, -28, 48, 52], k: 3 }]),
  // only planks and rope: the haze that the brushes leave above the rope fades out, or its end would show as a line over the water
  counter: { draw: frame(() => `<linearGradient id="ce" gradientUnits="userSpaceOnUse" x1="0" y1="486" x2="0" y2="498"><stop offset="0" stop-color="#000"/><stop offset="1" stop-color="#fff"/></linearGradient><mask id="cm" maskUnits="userSpaceOnUse" x="-92" y="480" width="2350" height="680"><rect x="-92" y="480" width="2350" height="680" fill="url(#ce)"/></mask><g mask="url(#cm)">${counter({ foot: true })}</g>`), box: [-407, 480, 2350, 680], k: 1.5 },
  awning: { draw: frame(awningTop), box: [-407, -24, 2350, 100], k: 1.5 },
  ...deck,                                                                           // light, flood and dressing of our own pier: toon/bay/pier
};
