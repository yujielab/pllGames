// R: the room. Face-off poster with ticket, code and buttons.
import { svg, at, text, soft } from '../../lib/toon.mjs';
import * as F from '../../toon/faceoff/faceoff.mjs';
import * as U from '../../toon/duelhud/duelhud.mjs';
import { board, tag } from '../title/signpost.mjs';
export const W = 1536, H = 1080;
export const stages = [() => `<g transform="translate(-407 0)">${F.bgRoom()}</g>`, () => F.swishes() + F.duelBurger(), () => F.faceCuven(), () => F.faceKeel(), () => F.sunlight() + F.sparks(),
  () => board({ x: 772, y: 82, w: 470, h: 118, rot: -1.2, tip: 'r', color: 'coral', label: '码头对决', size: 88, seed: 5, nx: 0 }),
  () => U.codeTicket({ code: '482 913', x: 768, y: 944, rot: -2, s: .6 }),
  () => U.plate({ text: '我', side: 'left', x: 172, y: 900, rot: -4 }) + U.stamp({ text: '准备好了', x: 372, y: 896, rot: -8, s: .66 }) + U.plate({ text: '朋友', side: 'right', x: 1296, y: 900, rot: 3 }) + U.stamp({ text: '准备好了', x: 1092, y: 900, rot: 7, s: .66 })];
export default () => svg(W, H, stages.map(f => f()).join(''));
