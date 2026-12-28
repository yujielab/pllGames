// Title, character choice, room, result, help pages. All backgrounds are the plate x -407..1943, y 0..1080 of the 1536 x 1080 frame, registration point = its middle (768, 540).
import { at, soft } from '../lib/toon.mjs';
import * as T from '../lead/title/title.mjs'; import { signpost, board, tag } from '../lead/title/signpost.mjs'; import { runCuven, cuvenTrail } from '../lead/title/run_cuven.mjs'; import { runGull, gullTrail } from '../lead/title/run_gull.mjs';
import { logo } from '../toon/logo/cuven_logo.mjs';
import { poster, posterGlow, wall } from '../lead/roster/posters.mjs';
import { bgRoom, duelBurger } from '../toon/faceoff/faceoff.mjs'; import { duelSpark, ferryTicket } from '../lead/room/pieces.mjs';
import * as E from '../lead/result/stage.mjs'; import * as L from '../lead/layers.mjs'; import { farbird, boatSprite } from '../toon/bay/pieces.mjs'; import { glint } from '../toon/bay/surge.mjs'; import { defs } from '../toon/bay/paint.mjs';
const { backdrop, dryPier, drownedShop } = E; import { floatingSign, signWater, scorePost, scoreBoard, scoreRow, feast } from '../lead/result/pieces.mjs';
import { help } from '../lead/comic/help.mjs';
const PLATE = { box: [-407, 0, 2350, 1080], at: [768, 540], k: 1.5, opaque: true }, SHEET = { at: [768, 540], k: 1.5 }, CLOUD = [[-290, -260, 580, 440], [-460, -340, 920, 580], [-290, -140, 580, 260]], seq = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
const wash = `<rect x="-407" y="800" width="2350" height="262" fill="#FFE9C7" opacity=".16"/>`;
const raft = home => ({ draw: () => at(1276, 848, 0, .731, floatingSign(home)), box: [780, 560, 1000, 420], at: [1290, 779] });
const arrow = (o, w, h) => ({ draw: () => board({ x: 0, y: 0, rot: 0, label: '', size: 10, ...o, w, h }), box: [-w / 2 - 40, -h / 2 - 30, w + 90, h + 90] });
export const sprites = {
  title_bg: { draw: () => T.scene() + wash, ...PLATE },
  // the backgrounds as sheets at different depths (Stage/Backdrop.swift); the registration point is always the middle of the frame, clouds and floating things have their own
  title_sky: { draw: L.titleSky, ...PLATE }, room_sky: { draw: L.roomSky, ...PLATE }, result_sky: { draw: E.skyLayer, ...PLATE },
  title_shore: { ...SHEET, draw: L.titleShore, box: [900, 330, 1043, 240] }, title_house: { ...SHEET, draw: L.titleShop, box: [-200, 120, 900, 760] }, title_deck: { ...SHEET, draw: L.titlePier, box: [-407, 660, 2350, 420] },
  ...seq(3, i => ['title_cloud_' + i, { draw: () => L.titleCloud(i), box: CLOUD[i], k: 1.5 }]),
  room_sea: { ...SHEET, draw: L.roomSea, box: [-407, 500, 2350, 580] }, room_piers: { ...SHEET, draw: L.roomPiers, box: [-407, 240, 2350, 760] }, room_barrel: { ...SHEET, draw: L.roomBarrel, box: [500, 780, 536, 300] },
  ...seq(3, i => ['room_cloud_' + i, { draw: () => L.roomCloud(i), box: [[-420, -320, 840, 560], [-420, -320, 840, 560], [-290, -140, 580, 260]][i], k: 1.5 }]),
  result_sea: { ...SHEET, draw: E.seaLayer, box: [-407, 330, 2350, 750] },
  ...seq(3, i => ['result_cloud_' + i, { draw: () => E.cloudLayer([0, 2, 3][i]), box: CLOUD[i], k: 1.5 }]),
  ...seq(5, i => ['result_float_' + i, { draw: () => E.floatLayer(i), box: [E.FLOAT[i][0] - 130, E.FLOAT[i][1] - 170, 260, 230], at: E.FLOAT[i] }]),
  // the air of all screens: white, to be tinted. air_rays has 23 wedges around 0, 0 and turns
  air_rays: { draw: () => E.fan().replaceAll('#FFF8DC', '#fff').replaceAll('opacity="0.34"', ''), box: [-1500, -1500, 3000, 3000], k: .34 },
  air_beam: { draw: L.beam, box: [-240, 0, 480, 1000], k: .8 }, air_web: { draw: L.caustics, box: [0, 0, 1200, 640], at: [600, 320], k: .8 }, air_mote: { draw: L.mote, box: [-12, -12, 24, 24], k: 3 },
  air_boat: { draw: () => defs() + boatSprite(), box: [-60, -100, 120, 170] }, ...seq(2, i => ['air_gull_' + i, { draw: () => defs() + farbird(i), box: [-45, -40, 100, 80], k: 3 }]), ...seq(2, i => ['air_glint_' + i, { draw: () => glint(i), box: [-32, -24, 64, 48], k: 2 }]),
  logo: { draw: () => at(0, 0, 0, .45, logo()), box: [-420, -260, 840, 520], k: 2 },
  logo_tag: { draw: () => tag({ x: 0, y: 0, label: '' }), box: [-160, -110, 330, 190] },
  // the two runners; what they leave behind lies on the ground, so it is a picture of its own (they jump). flee = he is chased, cross = the gull does the chasing
  ...seq(4, i => ['title_cuven_' + i, { draw: () => at(0, 0, 0, .55, runCuven(i, { trail: false })), box: [-460, -560, 840, 600] }]),
  ...seq(4, i => ['title_cuven_flee_' + i, { draw: () => at(0, 0, 0, .55, runCuven(i, { trail: false, scared: true })), box: [-500, -590, 840, 630] }]),
  ...seq(4, i => ['title_cuven_trail_' + i, { draw: () => at(0, 0, 0, .55, cuvenTrail(i)), box: [-480, -560, 600, 600] }]),
  ...seq(4, i => ['title_gull_' + i, { draw: () => at(0, 0, 0, .81, runGull(i, { trail: false })), box: [-420, -470, 660, 520] }]),
  ...seq(4, i => ['title_gull_cross_' + i, { draw: () => at(0, 0, 0, .81, runGull(i, { trail: false, cross: true })), box: [-420, -470, 660, 520] }]),
  ...seq(4, i => ['title_gull_trail_' + i, { draw: () => at(0, 0, 0, .81, gullTrail(i)), box: [-520, -470, 660, 520] }]),
  title_shadow: { draw: () => soft(`<ellipse cx="0" cy="0" rx="165" ry="12" fill="#17355E" opacity=".34"/>`, 5), box: [-220, -40, 440, 80] },
  post: { draw: () => signpost(), box: [1160, 330, 260, 700], at: [1270, 992] },
  post_coral: arrow({ tip: 'l', color: 'coral', seed: 3 }, 278, 122), post_sea: arrow({ tip: 'r', color: 'sea', seed: 8 }, 250, 108), post_cream: arrow({ tip: 'l', color: 'cream', seed: 12 }, 194, 92),
  headline_coral: arrow({ tip: 'r', color: 'coral', seed: 5, nx: 0 }, 470, 118), headline_cream: arrow({ tip: 'r', color: 'cream', seed: 5, nx: 0 }, 540, 116),
  roster_bg: { draw: wall, ...PLATE },
  ...Object.fromEntries(['cuven', 'keel', 'granny', 'cook'].map(n => ['poster_' + n, { draw: () => poster(n), box: [-200, -60, 420, 810] }])),
  poster_glow: { draw: posterGlow, box: [-240, -100, 480, 880] },
  room_bg: { draw: () => `<g transform="translate(-407 0)">${bgRoom()}</g>`, ...PLATE },
  duel_burger: { draw: () => duelBurger(), box: [560, 440, 420, 420], at: [768, 830] },
  ...seq(4, i => ['duel_spark_' + i, { draw: () => duelSpark(i), box: [-140, -120, 260, 240] }]),
  ferry_ticket: { draw: () => at(0, 0, 0, .6, ferryTicket()), box: [-240, -130, 490, 280] },
  result_bg: { draw: backdrop, ...PLATE },
  pier: { draw: () => dryPier(true), box: [-407, 0, 1700, 1080], at: [336, 1022], k: 1.5 }, pier_rival: { draw: () => dryPier(false), box: [-407, 0, 1700, 1080], at: [336, 1022], k: 1.5 },
  wreck: { draw: () => drownedShop(false), box: [780, 120, 1160, 900], at: [1290, 779], k: 1.5 }, wreck_home: { draw: () => drownedShop(true), box: [780, 120, 1160, 900], at: [1290, 779], k: 1.5 },
  raft: raft(false), raft_home: raft(true),
  wreck_front: { draw: () => at(1276, 848, 0, .731, signWater(false)), box: [780, 780, 1000, 200], at: [1290, 779], k: 1.5 },
  score_post: { draw: scorePost, box: [540, 610, 520, 400], at: [800, 652] }, score_board: { draw: scoreBoard, box: [-270, -90, 540, 190] },
  ...seq(2, i => ['score_row_' + i, { draw: () => scoreRow(i), box: [-270, -90, 540, 190] }]),
  ...seq(2, i => ['scoreboat_gull_' + i, { draw: () => at(0, 0, 0, .71, feast(i)), box: [-240, -300, 540, 340] }]),
  ...seq(6, i => ['help_' + i, { draw: () => help(i), box: [0, 0, 480, 384], at: [240, 192], k: 2, opaque: true }]),
};
