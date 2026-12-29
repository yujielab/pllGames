// hud.mjs: measuring instruments, tickets, boards, buttons and icons. How they fit together: see barParts() in toon/duelhud/test_hud.mjs.
import * as P from '../toon/duelhud/pieces.mjs';
import * as U from '../toon/duelhud/duelhud.mjs';
import { star } from '../toon/duelhud/parts.mjs';
import { at } from '../lib/toon.mjs';
import { SET } from '../toon/duelhud/iconset.mjs';
import * as T from '../toon/duelhud/speech.mjs';
import * as X from '../toon/duelhud/extras.mjs';
import { lastTicket, cord } from '../toon/duelhud/lastticket.mjs';
import { HUD as PROPS } from '../toon/props/register.mjs';
import { ticketGold } from '../toon/words/cards.mjs';
import { duck } from '../toon/counter/duck.mjs';
const box = (w, h = w, x = 0, y = 0) => [x - w / 2, y - h / 2, w, h], one = (draw, b, o = {}) => ({ draw, box: b, ...o });
const seq = (name, n, draw, b, o) => Object.fromEntries(Array.from({ length: n }, (_, i) => [`${name}_${i}`, one(() => draw(i), b, o)]));
const BTN = box(480, 180);
export const sprites = {
  // the lucky duck: crane rail, name plate, result. Origin = middle of what it sits on, looks to the right
  ...seq('duck', 3, duck, [-62, -112, 126, 122], { k: 2.5 }),
  // the bar
  bar_glass: one(P.barGlass, box(690, 120)), bar_left: one(() => P.water('left'), box(220, 80)), bar_right: one(() => P.water('right'), box(220, 80)),
  ...seq('bar_wave', 4, i => P.barWave(i / 4), box(250, 130)), ...seq('bar_wave_his', 4, i => P.barWave(i / 4, { his: true }), box(250, 130)),
  bar_bulge: one(() => P.barBulge(), box(200, 130)), bar_bulge_his: one(() => P.barBulge({ his: true }), box(200, 130)),
  bar_collar: one(P.barCollar, box(50, 100)), bar_rope: one(P.barRope, box(50, 130)),
  porthole: one(() => P.portholeRing(), box(150)), porthole_sea: one(() => P.portholeSea(), box(110)), porthole_glow: one(() => P.portholeGlow(), box(190)), star_lead: one(() => star(0, 0, 17, 3.6), box(60), { k: 3 }),
  lifebuoy: one(() => P.lifebuoy(), box(170)), lifebuoy_red: one(() => P.lifebuoy({ urgent: true }), box(170)),
  tag_mine: one(() => P.nameTag(true), box(140, 90)), tag_his: one(() => P.nameTag(false), box(140, 90)),
  // tickets, at = middle of the upper edge
  ticket: one(() => P.ticketCard(), [-150, -40, 300, 480], { cast: .5 }), ticket_gold: one(ticketGold, [-150, -40, 300, 480], { cast: .5 }), ticket_small: one(() => P.ticketSmall(), [-90, -30, 180, 220]),
  ticket_rope: one(P.ticketRope, [-30, -40, 500, 90]), peg: one(() => U.peg(0, 0), box(60, 90), { k: 2.5 }), tick: one(() => U.tick(0, 0), box(60), { k: 3 }), cross: one(P.cross, box(60), { k: 3 }), arrow: one(P.pointer, box(60), { k: 3 }),
  cog: one(() => P.roundButton('cog'), box(120), { k: 3 }), pause: one(() => P.roundButton('pause'), box(120), { k: 3 }),
  // line, floats and points: hook at = eye, post at = knot, the others at = middle
  line_rope: one(X.lineRope, [0, -16, 88, 32]), line_tie: one(X.lineTie, box(60, 80), { k: 3 }), ...seq('float_foam', 4, X.floatFoam, box(140, 50)), float_hook: one(X.brassHook, box(60, 150), { k: 3 }), float_lit: one(X.floatLit, box(180)), praise_gold: one(X.praiseGold, box(760, 340), { k: 1.2 }), praise_good: one(X.praiseGood, box(760, 340), { k: 1.2 }), praise_meh: one(X.praiseMeh, box(640, 300), { k: 1.2 }), float_cap: one(X.floatCap, box(80, 90, 0, -80)), line_post: one(X.linePost, box(120, 520)), armed: one(() => X.smallFloat(true), box(80, 90), { k: 4 }), unarmed: one(() => X.smallFloat(false), box(80, 90), { k: 4 }),
  ...Object.fromEntries(Object.entries(X.COST).map(([n, draw]) => [`cost_${n}`, one(draw, box(180, 140), { k: 3 })])), gold_coin: one(X.goldCoin, box(90), { k: 3 }),
  // boards
  ...Object.fromEntries(['coral', 'sea', 'cream'].flatMap(c => [[`sign_${c}`, one(() => P.signBoard(c), BTN)], [`sign_${c}_down`, one(() => P.signBoard(c, true), BTN)]])),
  paper: one(() => P.paperSheet(), box(780, 580)), card: one(() => P.plainCard(), box(480, 360)),
  // the ticket of the last room hangs on the title screen (its name puts it into that atlas): (0, 0) = its hole
  title_ticket: one(lastTicket, [-180, -60, 370, 340]), cord: one(cord, [-12, 0, 24, 200]),
  // paper that talks: balloon (caps 60) with a loose tail, page dots
  balloon: one(() => T.balloon(), box(380, 260)), balloon_tail: one(() => T.tail(), box(180, 180)), balloon_tail_up: one(() => T.tail(true), box(180, 180)), underline: one(T.underline, box(220, 24), { k: 3 }), start_flag: one(T.startFlag, [-30, -152, 250, 180], { k: 2.5 }), dot_on: one(() => T.dot(true), box(60), { k: 3 }), dot_off: one(() => T.dot(false), box(60), { k: 3 }),
  field: one(() => P.digitField(), box(150, 170)), field_on: one(() => P.digitField(true), box(150, 170)), key: one(() => P.roundKey(), box(160)), key_down: one(() => P.roundKey(true), box(160)),
  plate_mine: one(() => P.namePlate(true), box(250, 140)), plate_his: one(() => P.namePlate(false), box(250, 140)), switch_on: one(() => P.slider(true), box(140, 90)), switch_off: one(() => P.slider(false), box(140, 90)), track_on: one(() => P.slider(true, 'track'), box(140, 90)), track_off: one(() => P.slider(false, 'track'), box(140, 90)), ball_on: one(() => P.slider(true, 'ball'), box(70)), ball_off: one(() => P.slider(false, 'ball'), box(70)),
  // icons
  ...Object.fromEntries(Object.entries(SET).map(([n, draw]) => [`icon_${n}`, one(draw, box(110), { k: 2.5 })])),
  // prizes and paper
  stamp_ready: one(() => at(0, 0, 0, .66, P.stampFrame()), box(240, 100), { k: 3 }), stamp_red: one(() => at(0, 0, 0, .66, P.stampFrame('#D93636')), box(240, 100), { k: 3 }), stamp_blue: one(() => at(0, 0, 0, .66, P.stampFrame('#1F5FA8')), box(240, 100), { k: 3 }),
  ribbon: one(() => at(0, 0, 0, .66, P.ribbon()), box(680, 380), { k: 2.4 }), ribbon_grey: one(() => at(0, 0, 0, .66, P.ribbon(true)), box(680, 380), { k: 2.4 }),
  medal: one(P.medal, box(160, 240)), ...seq('confetti', 6, P.confetti, box(80)), ray_burst: one(() => P.rayBurst(715), box(1240), { k: 1.25 }),
};
Object.assign(sprites, PROPS); // the props of the interface (Art/toon/props) lie over the older pictures of the same name
