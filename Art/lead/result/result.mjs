// W: the result, the player has won.
import { svg, at } from '../../lib/toon.mjs';
import * as R from '../../toon/result/result.mjs';
import * as U from '../../toon/duelhud/duelhud.mjs';
export const W = 1536, H = 1080;
export const stages = [() => `<g transform="translate(-407 0)">${R.bgResult({ winner: 'cuven' })}</g>`, () => at(800, 652, 0, .71, R.mooring() + R.nabsFeast()), () => at(1276, 848, 0, .87, R.keelLoses()), () => at(336, 1022, 0, .9, R.dancerShadow() + R.cuvenWins()),
  () => U.resultBanner({ text: '你赢了！', x: 760, y: 150, s: .66 }),
  () => U.statRow({ label: '出餐', a: 11, b: 9, x: 800, y: 698, w: 440, rot: -1 }) + U.statRow({ label: '最佳汉堡', a: 97, x: 800, y: 781, w: 440, rot: .6 }) + U.statRow({ label: '恶作剧', a: 4, b: 3, x: 800, y: 864, w: 440, rot: -.6 }),
  () => U.signButton({ x: 566, y: 930, w: 250, h: 88, text: '再来一局', color: 'coral', icon: 'again' }) + U.signButton({ x: 836, y: 930, w: 226, h: 88, text: '换人物', color: 'cream', icon: 'cap' })];
export default () => svg(W, H, stages.map(f => f()).join(''));
