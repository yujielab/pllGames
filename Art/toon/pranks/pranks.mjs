// pranks.mjs: the pranks of the match, all exports in one place. Every function returns SVG markup without background.
//   swoop()            560 wide,  origin = the patty he grabs (x -175..385, y -365..100)     swoopArt() is the same at full size, 1130 wide
//   swatted({spat, stars})  830 wide, he lies on y = 0, centred on x = 0; spatula reaches y -590
//   fish('fly')        510 x 440, origin = face      fish('flop', {board})  600 x 330, lies on y = 0      fish('slap')  550 x 510, tail lands at (250, -30)
//   octopus()          580 x 430, origin = middle of the ripple        splash()  850 x 500, counter edge = y 0, fingers reach y 100
//   ink(seed)          about 600 x 620, origin = centre                fog(seed, {op})  760 x 360, origin = centre, painted, no ink
//   token(kind, fill)  150 across (glow 212), origin = centre of the float, loop reaches y -112          picture(kind) = the little picture alone, 110 across
//   burst(text, {size, rot})  hand-inked burst, origin = centre, about size x 4.4 wide for three characters
//   spatula()  drop(x, y, r, rot)  looseFeather(x, y, rot, s)
import { svg, at, rrect } from '../../lib/toon.mjs';
import { paintDefs, painted, dry, rough } from '../../lib/paint.mjs';
import { swoop, swoopArt, looseFeather } from './swoop.mjs';
import { swatted, spatula } from './swatted.mjs';
import { fish, octopus, splash, drop } from './sea.mjs';
import { ink, fog, burst } from './screen.mjs';
import { token, picture, KINDS } from './token.mjs';
export { swoop, swoopArt, looseFeather, swatted, spatula, fish, octopus, splash, drop, ink, fog, burst, token, picture, KINDS };
// a piece of painted counter, only for this sheet
const plank = (x, y, w) => painted(rrect(x, y, w, 74, 8), { hi: '#C7D8D2', mid: '#A3BFC2', lo: '#7F9FAE', n: 40, len: 160, w: 15, seed: 4 }) + rough(dry([[x + 20, y + 24], [x + w / 2, y + 27], [x + w - 20, y + 22]], 12, '#6F8FA3', { op: .5, seed: 3 }) + dry([[x + 30, y + 52], [x + w - 40, y + 54]], 10, '#E9F3EA', { op: .5, seed: 6 }), 1);
export default () => svg(1900, 1300, '<rect width="1900" height="1300" fill="#BFE8EA"/>', paintDefs(),
  at(412, 572, 0, .81, swoopArt()), at(752, 648, 0, 1, burst('拍它！', { size: 78 })),
  at(1258, 442, 0, .6, swatted()),
  at(1640, 256, 0, .7, fish('fly')), at(1205, 684, 0, .64, fish('flop')), at(1548, 750, 0, .66, fish('slap')),
  at(208, 1004, 0, .6, octopus()),
  plank(430, 986, 540), at(738, 996, 0, .56, splash()), at(512, 812, 0, 1, burst('稳住！', { size: 56 })),
  at(1662, 922, 0, .56, fog(1)),
  at(1155, 912, 0, .47, ink(1)), at(1322, 1014, 0, 1, burst('擦掉！', { size: 56 })),
  ...KINDS.map((k, i) => at(124 + i * 212, 1188, 0, 1, token(k, [1, .62, 1, .4, .8, 1][i]))),
  ...KINDS.map((k, i) => at(1392 + i * 84, 1150, 0, .4, token(k, [.3, 1, .5, 1, 1, .7][i])) + at(1392 + i * 84, 1246, 0, .4, token(k, 0))));
