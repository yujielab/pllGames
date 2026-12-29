// Kitchen: griddle, flagpole timer, crates and bottles, crane, board, ship's bell, the hand with the turner.
import { griddle } from '../toon/counter/griddle.mjs'; import { fire } from '../toon/counter/firebox.mjs';
import { starHit, tray } from '../toon/counter/pole.mjs';
import { box, flask, shelfFront, shelfBack } from '../toon/counter/boxes.mjs';
import { rail, trolley, spokes, crank, hook, hookFront, ropePiece, bell, bellCord, bellArm, bellRing } from '../toon/counter/ship.mjs';
import { plate, napkin, sideShelf, PLATE } from '../toon/counter/gear.mjs'; import { parcel } from '../toon/counter/parcel.mjs'; import { soul } from '../toon/counter/soul.mjs'; import { pin } from '../toon/counter/pin.mjs';
import { spatulaPress, spatulaFlip } from '../toon/counter/turner.mjs';
import { KITCHEN as PROPS } from '../toon/props/register.mjs';
const IRON = [312, 743], sprites = {}, add = (n, draw, box, o = {}) => { sprites[n] = { draw: () => String(draw()), box, ...o }; }, seq = (n, k, f, box, o) => { for (let i = 0; i < k; i++) add(`${n}_${i}`, () => f(i), box, o); };
add('griddle', () => griddle({ fire: false }), [0, 510, 660, 540], { at: IRON, cast: 1 }); seq('fire', 4, i => fire(i), [200, 930, 230, 80], { at: IRON }); seq('fire_blue', 4, i => fire(i, true), [200, 930, 230, 80], { at: IRON });
add('star_hit', starHit, [-90, -90, 180, 180]); add('tray', tray, [-110, -60, 220, 130], { cast: 1 });
['lettuce', 'tomato', 'onion', 'pickles', 'cheddar', 'egg'].forEach((f, i) => { const blue = i % 2 === 0; add('crate_' + f, () => box(f, blue), [-90, -190, 180, 220], { cast: 1 }); add(`crate_${f}_on`, () => box(f, blue, { on: true }), [-110, -210, 220, 240]); });
for (const b of ['ketchup', 'house', 'mustard']) { add('bottle_' + b, () => flask(b), [-80, -160, 160, 190]); add(`bottle_${b}_on`, () => flask(b, { on: true }), [-90, -200, 180, 230]); }
add('shelf', () => shelfFront(), [-200, -30, 400, 110], { cast: 1 }); add('shelf_low', () => shelfFront(true), [-200, -30, 400, 110], { cast: 1 }); add('shelf_back', shelfBack, [-200, -60, 400, 100]);
add('rail', rail, [-380, -40, 760, 90], { cast: 1 }); add('trolley', trolley, [-130, -80, 260, 190], { cast: 1 }); add('spokes', () => spokes(), [-24, -24, 48, 48]); seq('crank', 8, crank, [-80, -80, 160, 160]); add('hook', hook, [-160, -40, 320, 260], { cast: 1 }); add('hook_front', hookFront, [-160, -40, 320, 260]); add('rope', ropePiece, [-20, -10, 40, 220]);
add('board', () => plate(), [580, 880, 390, 180], { at: PLATE, cast: 1 }); add('napkin', napkin, [580, 880, 390, 180], { at: PLATE, cast: 1 }); add('side_shelf', () => sideShelf(), [590, 900, 360, 170], { at: PLATE, cast: 1, k: .8 }); add('board_gold', () => plate(true), [580, 880, 390, 180], { at: PLATE });
add('parcel', parcel, [-100, -120, 200, 150], { cast: 1 }); add('bell', bell, [-110, -40, 220, 250], { cast: 1 }); add('bell_cord', bellCord, [-60, 60, 120, 140]); add('bell_arm', bellArm, [-60, -70, 220, 290], { cast: 1 }); seq('bell_ring', 3, bellRing, [-190, -130, 380, 380]);
seq('spatula_press', 4, spatulaPress, [-230, -190, 460, 380]); seq('spatula_flip', 5, spatulaFlip, [-280, -250, 480, 460]);
seq('soul', 3, soul, [-130, -90, 260, 170]); add('pin_paw', () => pin(), [-40, -100, 130, 120]); add('pin_star', () => pin(true), [-40, -100, 130, 120]);
// where a patty should lie, on the bare iron
add('place_outline', () => '<ellipse cx="0" cy="2" rx="100" ry="58" fill="none" stroke="#FFF1CF" stroke-width="7.5" stroke-dasharray="23 15.85" stroke-linecap="round"/>', [-110, -66, 220, 136]);
Object.assign(sprites, PROPS); // the props of the interface (Art/toon/props)
export { sprites };
