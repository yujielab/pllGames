// Title, character choice, room, result, help pages. All backgrounds are the plate x -407..1943, y 0..1080 of the 1536 x 1080 frame, registration point = its middle (768, 540).
import { at, soft } from '../lib/toon.mjs';
import * as T from '../lead/title/title.mjs'; import { signpost, board, tag } from '../lead/title/signpost.mjs'; import { runCuven, cuvenTrail } from '../lead/title/run_cuven.mjs'; import { runGull, gullTrail } from '../lead/title/run_gull.mjs';
import * as GUEST from '../lead/title/wave.mjs'; import { logo } from '../toon/logo/cuven_logo.mjs';
import { figure, wall } from '../lead/roster/posters.mjs'; import * as R from '../lead/roster/sheets.mjs';
import { bgRoom, duelBurger } from '../toon/faceoff/faceoff.mjs'; import { duelSpark, ferryTicket } from '../lead/room/pieces.mjs';
import * as E from '../lead/result/stage.mjs'; import * as L from '../lead/layers.mjs'; import { farbird, boatSprite } from '../toon/bay/pieces.mjs'; import { glint } from '../toon/bay/surge.mjs'; import { defs } from '../toon/bay/paint.mjs';
const { backdrop, dryPier, drownedShop } = E; import { floatingSign, signWater, scorePost, scoreRow, feast } from '../lead/result/pieces.mjs';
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
  // the big wave as a guest behind the pier; it opens its mouth, swallows the gull and burps him out again
  ...Object.fromEntries(Object.keys(GUEST.FACES).map(n => ['title_wave_' + n, { draw: () => GUEST.wave(n), box: GUEST.BOX, k: 1.2 }])), title_wave_ring: { draw: () => defs() + GUEST.ring(1), box: [-200, -190, 320, 380], k: 1 },
  title_shadow: { draw: () => soft(`<ellipse cx="0" cy="0" rx="165" ry="12" fill="#17355E" opacity=".34"/>`, 5), box: [-220, -40, 440, 80] },
  // the score of the evening, hangs under the ticket of the last room (LastRoom.swift)
  title_score: { draw: R.score, box: [-90, -40, 180, 150], k: 1.6 },
  post: { draw: () => signpost(), box: [1160, 330, 260, 700], at: [1270, 992] },
  post_coral: arrow({ tip: 'l', color: 'coral', seed: 3 }, 278, 122), post_sea: arrow({ tip: 'r', color: 'sea', seed: 8 }, 250, 108), post_cream: arrow({ tip: 'l', color: 'cream', seed: 12 }, 194, 92),
  // the yellow board for newcomers below them: a button, not a pointer
  post_sun: arrow({ tip: 'n', color: 'sun', seed: 21, nx: 0 }, 208, 76), post_sun_down: arrow({ tip: 'n', color: 'sun', seed: 21, nx: 0, down: true }, 208, 76),
  // pressed against the wall
  post_coral_down: arrow({ tip: 'l', color: 'coral', seed: 3, down: true }, 278, 122), post_sea_down: arrow({ tip: 'r', color: 'sea', seed: 8, down: true }, 250, 108), post_cream_down: arrow({ tip: 'l', color: 'cream', seed: 12, down: true }, 194, 92), headline_coral_down: arrow({ tip: 'r', color: 'coral', seed: 5, nx: 0, down: true }, 470, 118),
  headline_coral: arrow({ tip: 'r', color: 'coral', seed: 5, nx: 0 }, 470, 118), headline_cream: arrow({ tip: 'r', color: 'cream', seed: 5, nx: 0 }, 540, 116),
  roster_bg: { draw: wall, ...PLATE },
  // the posters of the roster as sheets (Screens/Kit/Poster.swift): 0, 0 = the middle between the two nails; poster_<cook> is the figure alone, cut off below the name band at y 446
  ...Object.fromEntries(['cuven', 'keel', 'granny', 'cook'].flatMap(n => [['poster_' + n, { draw: () => figure(n), box: [-180, -45, 360, 540] }], ['poster_field_' + n, { draw: () => R.field(n), box: [-147, -6, 294, 522] }], ['poster_band_' + n, { draw: () => R.band(n), box: [-165, -56, 330, 112] }]])),
  poster_shadow: { draw: R.shadow, box: [-172, -30, 344, 740], k: 1 }, poster_paper: { draw: R.paper, box: [-172, -30, 344, 740] }, poster_frame: { draw: R.frame, box: [-54, -54, 108, 108] },
  poster_rays: { draw: R.rays, box: [-314, -314, 628, 628], k: 1.3 }, poster_sun: { draw: R.sun, box: [-140, -140, 280, 280], k: 1.5 }, poster_pin: { draw: R.pin, box: [-20, -20, 44, 48], k: 3 }, poster_flash: { draw: R.flash, box: [-50, -50, 100, 100], k: 2.5 },
  poster_mine: { draw: () => R.stamp('#C01824'), box: [-98, -40, 200, 84], k: 2.5 }, poster_his: { draw: () => R.stamp('#1F5FA8'), box: [-98, -40, 200, 84], k: 2.5 },
  room_bg: { draw: () => `<g transform="translate(-407 0)">${bgRoom()}</g>`, ...PLATE },
  duel_burger: { draw: () => duelBurger(), box: [560, 440, 420, 420], at: [768, 830] },
  ...seq(4, i => ['duel_spark_' + i, { draw: () => duelSpark(i), box: [-140, -120, 260, 240] }]),
  ferry_ticket: { draw: () => at(0, 0, 0, .6, ferryTicket()), box: [-240, -130, 490, 280] },
  result_bg: { draw: backdrop, ...PLATE },
  pier: { draw: () => dryPier(true), box: [-407, 0, 1700, 1080], at: [336, 1022], k: 1.5 }, pier_rival: { draw: () => dryPier(false), box: [-407, 0, 1700, 1080], at: [336, 1022], k: 1.5 },
  wreck: { draw: () => drownedShop(false), box: [780, 120, 1160, 900], at: [1290, 779], k: 1.5 }, wreck_home: { draw: () => drownedShop(true), box: [780, 120, 1160, 900], at: [1290, 779], k: 1.5 },
  raft: raft(false), raft_home: raft(true),
  wreck_front: { draw: () => at(1276, 848, 0, .731, signWater(false)), box: [780, 780, 1000, 200], at: [1290, 779], k: 1.5 },
  score_post: { draw: scorePost, box: [540, 610, 520, 400], at: [800, 652] },
  ...seq(2, i => ['score_row_' + i, { draw: () => scoreRow(i), box: [-270, -90, 540, 190] }]),
  ...seq(2, i => ['scoreboat_gull_' + i, { draw: () => at(0, 0, 0, .71, feast(i)), box: [-240, -300, 540, 340] }]),
  ...seq(6, i => ['help_' + i, { draw: () => help(i), box: [0, 0, 480, 384], at: [240, 192], k: 2, opaque: true }]),
};
import { inMenus as cuvenMenus } from '../toon/cuven/cast.mjs'; Object.assign(sprites, cuvenMenus);   // shadow_eyes_0/1, poster_cuven
import * as BITS from '../toon/rooms/bits.mjs'; Object.assign(sprites, { duel_question: { draw: BITS.question, box: [-90, -230, 180, 240] }, headline_dot: { draw: BITS.dot, box: [-20, -20, 44, 44] } });   // the room: question mark, bubbles of the headline
import * as GLASS from '../toon/rooms/glass.mjs'; Object.assign(sprites, { glass_drop_0: { draw: GLASS.splat, box: [-62, -62, 124, 124] }, glass_drop_1: { draw: GLASS.drop, box: [-54, -52, 108, 108] }, glass_drop_2: { draw: GLASS.run, box: [-46, -204, 92, 256] } });   // water on the front glass: room and result
import { inMenus as grannyMenus } from '../toon/granny/cast.mjs'; Object.assign(sprites, grannyMenus);   // poster_granny and its patches
import { inMenus as keelMenus } from '../toon/keel/cast.mjs'; Object.assign(sprites, keelMenus);   // poster_keel and its patches
import { inMenus as cookMenus } from '../toon/chef/poster.mjs'; Object.assign(sprites, cookMenus);   // poster_cook and its patches
