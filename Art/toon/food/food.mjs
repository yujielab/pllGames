// food.mjs: all the food of Cuven Hamburger. Every function returns SVG markup, origin at the bottom centre, up is negative y.
import { soft, svg } from './parts.mjs';
import { heroBurger, burger } from './burger.mjs';
import { patty } from './patty.mjs';
import { fries, slush, tray, flag, FLAG_NOTCH } from './sides.mjs';
export { heroBurger, burger, patty, fries, slush, tray, flag, FLAG_NOTCH };
export const PATTY_STATES = ['ball', 'raw', 'cooking', 'done', 'burnt'];
// soft contact shadow, falling a little to the lower right
export const shadow = (rx, ry = rx * 0.2, op = 0.42, color = '#1D6C86') => soft(`<ellipse cx="${rx * 0.1}" cy="${-ry * 0.42}" rx="${rx * 1.08}" ry="${ry}" fill="${color}" opacity="${op * 0.55}"/>`, Math.max(6, rx * 0.07)) + soft(`<ellipse cx="${rx * 0.04}" cy="${-ry * 0.5}" rx="${rx}" ry="${ry * 0.72}" fill="${color}" opacity="${op}"/>`, 5);
export const place = (x, y, s, ...b) => `<g transform="translate(${x} ${y}) scale(${s})">${b.join('')}</g>`;
export default svg(1800, 1200, '<rect width="1800" height="1200" fill="#C9EEEF"/>',
  place(250, 752, 1.42, shadow(92, 20), fries()),
  place(1548, 762, 1.36, shadow(74, 18), slush()),
  place(900, 838, 1.2, shadow(372, 30), tray()),
  place(900, 742, 1.12, shadow(282, 42, 0.5, '#7A2E22'), heroBurger()),
  place(392, 888, 1, shadow(112, 24), burger(236)),
  place(1408, 868, 1, shadow(74, 16), burger(150)),
  place(104, 1132, 1.12, shadow(50, 11), flag(0.08, 2)),
  place(352, 1130, 1, shadow(88, 20), patty('ball')),
  place(616, 1130, 1, shadow(110, 26), patty('raw')),
  place(886, 1130, 1, shadow(114, 27), patty('cooking')),
  place(1156, 1130, 1, shadow(114, 27), patty('done')),
  place(1426, 1130, 1, shadow(114, 27), patty('burnt')),
  place(1652, 1132, 1.12, shadow(50, 11), flag(0.64, 2)));
