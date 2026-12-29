// loads.mjs: food as it travels on the swing platform. Origin = middle of its underside on the platform (hook.mjs: SURFACE).
import { dab, ellipse, soft } from '../../lib/toon.mjs';
import { layer } from '../counter/layers.mjs';
import { cheddar, egg } from '../counter/melt.mjs';
import { bottle, SAUCE } from '../counter/crates.mjs';
import { rope } from '../counter/bits.mjs';
import { drop } from './states.mjs';
// the bottle stands on its head in a rope collar in the middle of the platform, nozzle below, one drop ready to fall
function hanging(n) {
  const s = .74, c = SAUCE[n], ring = rope([[-26, -1], [-14, 6], [2, 8], [16, 6], [27, -1]], 9, { contour: 2 });
  const back = rope([[-26, -2], [0, -9], [27, -2]], 8, { contour: 1.8 });
  return soft(dab(ellipse(2, 3, 38, 8), '#6E3423', .6), 3) + back + `<g transform="translate(0 -70) rotate(180) scale(${s})">${bottle(n)}</g>` + ring + drop(0, 47, 0, .5, c.fill);
}
export const load = (n, two) => ['ketchup', 'house', 'mustard'].includes(n) ? hanging(n) : soft(dab(ellipse(3, 4, 92, 12), '#6E3423', .55), 3) + `<g transform="translate(0 ${n === 'cheddar' || n === 'egg' ? -2 : 0}) scale(.84)">${n === 'cheddar' ? cheddar(0, { hangs: true }) : two ? egg(false, true) : layer(n)}</g>`; // the cheese is still cold and stiff
