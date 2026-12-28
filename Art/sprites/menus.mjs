// Title, character choice, room, result, help pages. All backgrounds are the plate x -407..1943, y 0..1080 of the 1536 x 1080 frame, registration point = its middle (768, 540).
import { at, soft } from '../lib/toon.mjs';
import * as T from '../lead/title/title.mjs'; import { signpost, board, tag } from '../lead/title/signpost.mjs'; import { runCuven } from '../lead/title/run_cuven.mjs'; import { runGull } from '../lead/title/run_gull.mjs';
import { logo } from '../toon/logo/cuven_logo.mjs';
import { poster, posterGlow, wall } from '../lead/roster/posters.mjs';
import { bgRoom, duelBurger } from '../toon/faceoff/faceoff.mjs'; import { duelSpark, ferryTicket } from '../lead/room/pieces.mjs';
import { backdrop, dryPier, drownedShop } from '../lead/result/stage.mjs'; import { floatingSign, signWater, scorePost, scoreBoard, feast } from '../lead/result/pieces.mjs';
import { help } from '../lead/comic/help.mjs';
const PLATE = { box: [-407, 0, 2350, 1080], at: [768, 540], k: 1.5, opaque: true }, seq = (n, f) => Object.fromEntries(Array.from({ length: n }, (_, i) => f(i)));
const wash = `<rect x="-407" y="800" width="2350" height="262" fill="#FFE9C7" opacity=".16"/>`;
const raft = home => ({ draw: () => at(1276, 848, 0, .731, floatingSign(home)), box: [780, 560, 1000, 420], at: [1290, 779] });
const arrow = (o, w, h) => ({ draw: () => board({ x: 0, y: 0, rot: 0, label: '', size: 10, ...o, w, h }), box: [-w / 2 - 40, -h / 2 - 30, w + 90, h + 90] });
export const sprites = {
  title_bg: { draw: () => T.scene() + wash, ...PLATE },
  logo: { draw: () => at(0, 0, 0, .45, logo()), box: [-420, -260, 840, 520], k: 2 },
  logo_tag: { draw: () => tag({ x: 0, y: 0, label: '' }), box: [-160, -110, 330, 190] },
  ...seq(4, i => ['title_cuven_' + i, { draw: () => at(0, 0, 0, .55, runCuven(i)), box: [-460, -560, 840, 600] }]),
  ...seq(4, i => ['title_gull_' + i, { draw: () => at(0, 0, 0, .81, runGull(i)), box: [-420, -470, 660, 520] }]),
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
  ...seq(2, i => ['scoreboat_gull_' + i, { draw: () => at(0, 0, 0, .71, feast(i)), box: [-240, -300, 540, 340] }]),
  ...seq(6, i => ['help_' + i, { draw: () => help(i), box: [0, 0, 480, 384], at: [240, 192], k: 2, opaque: true }]),
};
