import { svg, g } from './toon.mjs';
import { cuvenWins, keelWins, cuvenLoses, keelLoses, nabsFeast, mooring } from './result.mjs';
const f = b => b;
export default () => svg(2600, 1900, `<rect width="2600" height="1900" fill="#C4EBEA"/>`, g({ x: 420, y: 980 }, cuvenWins()), g({ x: 1240, y: 980 }, keelWins()), g({ x: 2050, y: 940 }, keelLoses()), g({ x: 620, y: 1800 }, cuvenLoses()), g({ x: 1500, y: 1560 }, mooring(), nabsFeast()),
  `<g filter="brightness(0)" style="filter:brightness(0)">${g({ x: 1980, y: 1800, s: .3 }, cuvenWins({ fx: false }))}${g({ x: 2230, y: 1800, s: .3 }, keelWins({ fx: false }))}${g({ x: 2450, y: 1800, s: .3 }, keelLoses({ water: false }))}${g({ x: 2230, y: 1450, s: .3 }, cuvenLoses({ water: false }))}</g>`);
