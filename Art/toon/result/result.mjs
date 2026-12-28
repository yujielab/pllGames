// The result picture of the versus game.
//   cuvenWins() / keelWins()   victory dance, about 900 high, feet on y = 0, centred on x = 0, meant for the left side (both look to the right)
//   cuvenLoses() / keelLoses() soaked on the own shop sign, about 700-760 wide, water line at y = 0, centred on x = 0, for the right side (both look to the left)
//   nabsFeast()                Nabs on his back, eating, 470 x 350, lies on y = 0; mooring() is the post under him (y 0..215)
//   bgResult({ winner })       painted plate 2350 x 1080, the 1536 frame starts at x = 407
//   scene({ winner, wide })    everything together
import { svg, g, soft, flipLight, at } from './toon.mjs';
import { cuvenWinFig, cuvenWinShadow } from './cuven_win.mjs';
import { cuvenLoseFig } from './cuven_lose.mjs';
import { keelWinFig, keelLoseFig } from './keel_chef.mjs';
import { nabsFeast, mooring } from './nabs_feast.mjs';
import { bgResult, OFF, W, H } from './bg.mjs';
export { nabsFeast, mooring, bgResult };
const mir = (s, x, fn) => g({ sx: -s, sy: s, x }, flipLight(fn));
export const cuvenWins = o => g({ s: .765, x: -10 }, cuvenWinFig(o));
export const keelWins = o => mir(.86, 10, () => keelWinFig(o));
export const keelLoses = o => g({ s: .84 }, keelLoseFig(o));
export const cuvenLoses = o => mir(.88, 0, () => cuvenLoseFig(o));
export const dancerShadow = () => soft(`<ellipse cx="30" cy="0" rx="120" ry="15" fill="#4B3F6E" opacity=".45"/><ellipse cx="40" cy="6" rx="230" ry="24" fill="#4B3F6E" opacity=".2"/>`, 7);
const postShadow = `<g style="mix-blend-mode:multiply">` + soft(`<path d="M-180 162L180 166L330 202L300 224L-150 198Z" fill="#6E6A94" opacity=".5"/>`, 9) + `</g>`;
export function scene({ winner = 'cuven', wide = false } = {}) {
  const c = winner === 'cuven', x = wide ? OFF : 0;
  return svg(wide ? W : 1536, H, g({ x: x - OFF }, bgResult({ winner })), g({ x },
    g({ x: c ? 1276 : 1270, y: 848, s: c ? .87 : .765 }, c ? keelLoses() : cuvenLoses()),
    g({ x: 800, y: 660, s: .71 }, postShadow, mooring(186), nabsFeast()),
    g({ x: c ? 336 : 366, y: 1022, s: c ? .9 : .83 }, dancerShadow(), c ? cuvenWins() : keelWins())));
}
 
export default () => scene();
