// register.mjs: the props of the interface, laid over the older pictures of the same name (last line of sprites/hud.mjs, pranks.mjs, kitchen.mjs, menus.mjs).
import * as B from './bar.mjs';
import * as A from './brass.mjs';
import * as Y from './crayon.mjs';
import * as M from './medallion.mjs';
import { sun } from './sun.mjs';
import * as F from './flag.mjs';
import * as Q from './keys.mjs';
import { portGull } from './gull.mjs';
import * as T from './traces.mjs';
import { bubble } from './bubble.mjs';
import { label } from './labels.mjs';
import { water as clockWater } from './clockwater.mjs';
import { parasol } from './parasol.mjs';
import { hitRays, hitStar } from './hits.mjs';
import { goldBoard } from './goldboard.mjs';
const box = (w, h = w, x = 0, y = 0) => [x - w / 2, y - h / 2, w, h], one = (draw, b, o = {}) => ({ draw, box: b, ...o });
const seq = (name, n, draw, b, o) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${name}_${i}`, one(() => draw(i), b, o)]));
export const HUD = {
  // the tide bar. Rows of waves: lay them end to end, back to front 0 1 2; a wave of row 0, 1, 2 is 48, 44, 40 long. Crest and runner stand on the lower rim of the glass (31 below the middle)
  bar_glass: one(B.glass, [-320, -50, 640, 100], { k: 1.6 }), bar_left: one(() => B.water('mine'), [-110, -40, 220, 80], { k: 1 }), bar_right: one(() => B.water('his'), [-110, -40, 220, 80], { k: 1 }),
  ...Object.fromEntries(['mine', 'his'].flatMap(s => [0, 1, 2].map(i => [`bar_waves_${s}_${i}`, one(() => B.waves(s, i), [-10, -40, B.ROWS[i].l + 20, 80])]))),
  ...seq('bar_wave', 4, i => B.crest(i / 4), [-125, -85, 260, 125], { k: 1.6 }), ...seq('bar_wave_his', 4, i => B.crest(i / 4, { his: true }), [-135, -85, 260, 125], { k: 1.6 }),
  bar_bulge: one(() => B.runner(), [-90, -65, 180, 105], { k: 1.6 }), bar_bulge_his: one(() => B.runner({ his: true }), [-90, -65, 180, 105], { k: 1.6 }),
  ...seq('bar_fish_mine', 3, B.fishMine, box(90, 70)), ...seq('bar_fish_his', 3, B.fishHis, box(90, 70)), ...seq('bar_fleck', 3, B.fleck, box(40, 30)),
  bar_collar: one(B.clamp, box(50, 100)), bar_notch: one(B.notch, box(50, 130)),
  // name tags under the portholes: base 104 x 56, only the middle between the caps of 30 is stretched
  tag_mine: one(() => A.tag(true), box(130, 80)), tag_his: one(() => A.tag(false), box(130, 80)),
  // wheel and pegs: origin = hub, may be turned; _down = pushed in
  cog: one(() => A.wheel(), box(110)), cog_down: one(() => A.wheel(true), box(110)), pause: one(() => A.pegs(), box(110)), pause_down: one(() => A.pegs(true), box(110)),
  // wax crayon on the order. done_* = the small pictures of the ticket as a pale print
  ticket_band: one(Y.band, box(270, 90), { k: 1.6 }), tick: one(Y.tick, box(60)), cross: one(Y.cross, box(60)), arrow: one(Y.arrow, box(60)), cross_tag: one(Y.tagged, box(70)),
  // how well a layer lies, 60 across: star, tick, shaky tick, cross
  mark_gold: one(Y.markGold, box(90)), mark_good: one(Y.markGood, box(90)), mark_flaw: one(Y.markFlaw, box(90)), mark_wrong: one(Y.markWrong, box(90)),
  ...Object.fromEntries(Object.entries(Y.PRINT).map(([n, draw]) => [`done_${n}`, one(draw, [-75, -40, 150, 80])])),
  // keys of the number pad: up, pushed in, not to be used (sand, opaque); box of a digit, _on = the next one; the red clock without a halo
  key: one(() => Q.key('up'), box(130)), key_down: one(() => Q.key('down'), box(130)), key_off: one(() => Q.key('off'), box(130)), field: one(() => Q.field(), box(130, 150)), field_on: one(() => Q.field(true), box(130, 150)), lifebuoy_red: one(Q.buoyRed, box(150)),
  // the gull of the question cards: origin = middle of the porthole, lies ABOVE the ring
  porthole_gull: one(() => portGull(), [-80, -110, 180, 170]), porthole_gull_blink: one(() => portGull({ shut: true }), [-80, -110, 180, 170]),
  // the emblem of the bottle in a row of sauce: as large as the marks
  ...Object.fromEntries(['ketchup', 'house', 'mustard'].map(n => [`label_${n}`, one(() => label(n), box(70))])),
  // the sea in the life ring of the clock, 0 = empty, 10 = full: origin = middle of the ring, over it and under the digits
  ...seq('clock_water', 11, clockWater, box(90)),
  // the bubble at the nose of the sleeping wave: radius 138, origin = middle; the digit lies BELOW it
  count_bubble: one(() => bubble(), box(310)),
  // the light of the interface; the wave of foam in a medallion; its hook: origin = middle of the thick rope
  glow_sun: one(() => sun(112), box(260), { k: 1.6 }), ...seq('float_foam', 4, M.foam, box(150, 60)), float_hook: one(M.hook, box(70, 100)),
};
/** Group pranks. Origin = middle of the disc (radius 62.5). icon_<prank>_off = the sticker still to be earned, _full = water and picture in one. */
export const PRANKS = {
  // a hit, two pictures of 50 ms: white, coloured by the code; origin = point of contact
  hit_rays: one(() => hitRays(), box(1440), { k: .5 }), hit_star: one(() => hitStar(), box(340), { k: 1 }),
  ring_panda: one(T.panda, box(160, 150)), fin_print: one(T.finPrint, box(120)), // traces on a cook: on the mark eyes (scale = distance of the eyes / 40), on his cheek
  float: one(M.ring, box(200, 260)), float_back: one(M.back, box(140), { cast: .5 }),
  ...Object.fromEntries(['gull', 'ink', 'wave', 'fish'].flatMap(k => [[`icon_${k}_off`, one(() => M.empty(k), box(140))], [`icon_${k}_full`, one(() => M.medal(k), box(140))]])),
};
/** Group kitchen: the flags of the griddle, in units of the iron. flag_pole: origin = foot, mark star = middle of the star; pennants: origin = middle of the collar. */
export const KITCHEN = {
  // the board of the golden order: place and size of board; a paper umbrella instead of the flag in the lid, or over a slice that sails down: origin, stick and height of pin_paw
  board_gold: { draw: () => goldBoard(), box: [580, 880, 390, 180], at: [770, 957], cast: 1 }, parasol: one(parasol, [-60, -110, 120, 125]),
  flag_pole: one(F.pole, [-40, -130, 80, 160], { points: { star: [0, F.TIP] } }), flag_star_off: one(() => F.star(false), box(60)), flag_star_on: one(() => F.star(true), box(60)), flag_rays: one(F.rays, box(110)),
  ...Object.fromEntries(['cream', 'coral', 'late'].flatMap(k => [0, 1, 2, 3].map(i => [`flag_${k}_${i}`, one(() => F.pennant(i, k), [-25, -35, 90, 70])]))),
};
