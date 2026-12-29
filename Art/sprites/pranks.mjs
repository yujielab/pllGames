// pranks: gull, ink, wave, fish, the floats that arm them, and the comic effects around them.
import { at, uid } from '../lib/toon.mjs';
import { boot, S, flying, hovering, teasing, grabbing, booted, dizzy } from '../toon/gull/flight.mjs';
import { swatted } from '../toon/pranks/swatted.mjs';
import { FS, flyFish, flopFish, slapFish, puffFish } from '../toon/pranks/fishy.mjs';
import { squid, inkball, splat, boom } from '../toon/pranks/inky.mjs';
import { roller } from '../toon/pranks/roller.mjs';
import * as B from '../toon/pranks/bits.mjs';
import { more as wiping } from '../toon/pranks/wiper.mjs';
import { PRANKS as PROPS } from '../toon/props/register.mjs';
export const sprites = {};
// draw at scale s around the origin; box is given in final units
const add = (name, fn, s, box, o = {}) => { sprites[name] = { draw: () => at(0, 0, 0, s, fn()), box, ...o }; };
const frames = (name, n, fn, s, box, o) => { for (let i = 0; i < n; i++) add(`${name}_${i}`, () => fn(i), s, box, o); };

// ---------- gull: at = middle of the body, facing left ----------
const GB = [-300, -300, 600, 600];
frames('gull_fly', 4, flying, S, GB);
frames('gull_hover', 2, hovering, S, GB);
frames('gull_grab', 2, grabbing, S, GB);
frames('gull_tease', 2, teasing, S, GB); add('boot', () => at(0, 70, 0, 1, String(boot(0))), S, [-150, -130, 300, 260]);                     // missed him!
add('gull_flat', () => at(0, 60, 0, 1, swatted({ spat: false, stars: false })), .5, GB);
frames('gull_dizzy', 2, i => dizzy(i) + at(20, -345, i ? 5 : -5, 1.3, B.dizzyStars(i * 2)), S, [-300, -360, 600, 660]);
add('gull_boot', () => booted(0), S, GB);
frames('gull_sulk', 2, booted, S, GB);                       // the same joke with flapping wings
add('gull_shadow', B.softShadow, 1, [-160, -60, 320, 120]);
frames('feather', 2, B.plume, 1, [-80, -80, 160, 160]);
// ---------- spatula: at = middle of the target ----------
frames('swat', 3, B.slapper, .9, [-420, -420, 840, 840]);
// ---------- ink ----------
frames('octopus', 3, i => squid(i, 'body'), .52, [-260, -300, 520, 440]);    // at = middle of the ripple, which lies behind and in front of him
add('ripple_back', () => squid(0, 'back'), .52, [-260, -300, 520, 440]); add('ripple_front', () => squid(0, 'front'), .52, [-260, -300, 520, 440]);
Object.assign(sprites, wiping);                              // my glove with a tea towel, soap bubbles
add('inkball', inkball, .42, [-100, -100, 260, 200]);
for (const k of ['a', 'b', 'c']) frames(`ink_${k}`, 4, i => splat(k, i), .6, [-300, -260, 600, 520]);
// ---------- wave: at = middle of the back edge of the counter ----------
frames('roller', 5, roller, 1, [-900, -480, 1800, 1100], { k: 1.6 });
add('hold_ring', B.holdRing, 1, [-160, -160, 320, 320]);
add('hands_hold', B.holdHands, 1, [-340, -140, 680, 280]);   // at = middle of the board
// ---------- fish: flying at = middle of the body; on the board at = the board under its belly ----------
const FB = [-320, -320, 640, 440];
frames('fish_fly', 2, flyFish, FS, FB);
frames('fish_flop', 4, flopFish, FS, FB);
frames('fish_slap', 2, slapFish, FS, FB);
add('fish_puffed', puffFish, FS, FB);
add('puddle', B.puddle, 1, [-220, -80, 440, 160]);
// ---------- float: all pieces at = middle of the glass; order: glow, back, water (cut at the level), icon, float ----------
const RB = [-170, -170, 340, 340];
add('float', B.floatShell, 1, RB); add('float_back', B.floatBack, 1, RB); add('float_glow', B.floatGlow, 1, RB); add('float_water', B.floatWater, 1, RB);
const round = body => { const c = uid('ic'); return `<clipPath id="${c}"><circle r="61"/></clipPath><g clip-path="url(#${c})">${body}</g>`; };
const grey = body => { const q = uid('ig'); return `<filter id="${q}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix values=".22 .30 .10 0 .30  .20 .32 .10 0 .36  .18 .30 .14 0 .42  0 0 0 .8 0"/></filter><g filter="url(#${q})">${body}</g>`; };
for (const k of ['gull', 'ink', 'wave', 'fish']) { const pic = () => at(0, 1, 0, .92, B.icon(k)); add(`float_water_${k}`, () => B.floatWater(k), 1, RB); add(`icon_${k}`, () => round(pic()), 1, RB); add(`icon_${k}_off`, () => grey(round(pic())), 1, RB); }
// ---------- comic effects ----------
[.93, 1, 1.04].forEach((s, i) => add(`burst_${i}`, () => boom(i), s, [-340, -240, 680, 480]));
frames('stars', 4, B.dizzyStars, .85, [-200, -100, 400, 200]);
frames('cloud_dust', 4, B.dust, .8, [-180, -160, 360, 240]);
Object.assign(sprites, PROPS); // the props of the interface (Art/toon/props) lie over the older pictures of the same name
