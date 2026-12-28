// Title picture T of FRAMES_V3.md, first pass.
import * as B from './paint.mjs'; import * as S from './sea.mjs'; import { shop } from './shop.mjs';
import { deck, edge, posts } from './deck.mjs';
import { svg, at } from '../../lib/toon.mjs';
import { chase, chaseShadow } from '../../toon/cuven_chase/cuven.mjs';
import { nabs, groundShadow } from '../../toon/gull/nabs.mjs';
import { buttons, tag, cog } from './signpost.mjs';
import { logo } from '../../toon/logo/cuven_logo.mjs';
const { fx, glow, mul, P, blur } = B;
export const back = () => { const put = (x, b) => `<g transform="translate(${x} 0)">${b}</g>`; return put(-407, S.sky()) + put(-159, S.sun() + S.clouds()) + put(-407, S.sea()) + put(-159, S.shore()); };
export const scene = () => B.defs() + back() + at(-226, 268, 0, .60, shop()) + fx('e1', posts([[-330, 690, 2], [-90, 696, -2], [150, 688, 2], [420, 694, -3], [690, 688, 2], [960, 696, 3], [1230, 688, -2], [1490, 694, 2], [1760, 690, -2]])) + fx('e1', deck()) + fx('e1', edge()) + glow(300, 100, 1000, 640, '#FFF3CC', .2) + B.paper(-407, 0, 2350, 1080);
const wash = `<rect x="-407" y="800" width="2350" height="262" fill="#FFE9C7" opacity=".16"/>`;
export default () => svg(1536, 1080, scene(), wash, at(334, 1004, 0, .55, chaseShadow() + chase()), at(866, 984, 0, .81, groundShadow('getaway') + nabs('getaway')), buttons(), tag({ x: 812, y: 512 }), at(792, 232, 0, .45, logo()), cog());
