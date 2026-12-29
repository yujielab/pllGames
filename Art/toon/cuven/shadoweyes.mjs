// The two white eyes in the dark shape of a cook who has not come yet. Middle between the eyes at 0, 0; they look to the right, to the other cook. 0 open, 1 shut.
import { C, dab, line } from '../../lib/toon.mjs';
const DARK = '#2A1F52', LIGHT = '#FFFDF0', EGG = (w, h) => C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]);
const EYES = [[-40, 3, 62, 96, -3], [38, -3, 54, 88, 4]];
export const shadowEyes = i => EYES.map(([x, y, w, h, r]) => `<g transform="translate(${x} ${y}) rotate(${r})">` + (i ? line([[-w * .46, 0], [-w * .22, h * .13], [w * .12, h * .15], [w * .48, 0]], 11, { color: LIGHT, taper: [.5, .5], peak: .5 })
  : dab(EGG(w, h), LIGHT) + `<ellipse cx="${w * .17}" cy="${h * .1}" rx="${w * .23}" ry="${h * .25}" fill="${DARK}"/><ellipse cx="${w * .1}" cy="${h * .01}" rx="${w * .075}" ry="${h * .07}" fill="#fff"/>`) + '</g>').join('');
