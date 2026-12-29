// Her bust in the brass porthole of the duel bar (ring 102 wide, glass 85): middle of the ring = 0,0, looking to the LEFT. Everything stays inside the glass, only the cap with its flowers lies whole over the ring.
import { C, bold, at, put, Fig, uid } from './ink.mjs'; import { head, capFig } from './head.mjs'; import { MOODS } from './moods.mjs'; import { drop } from './props.mjs'; import { chest } from './window.mjs';
export const FS = .262, R = 42.5, PLACE = { calm: { y: -2, rot: 0 }, happy: { y: -3, rot: -4 }, panic: { y: 3, rot: 0 }, wet: { y: -2, rot: 3 }, tease: { y: -5, rot: 7 }, poked: { y: -2, rot: 6 } };
const wetEdge = [[-50, 14], [-30, 10], [-12, 16], [8, 10], [28, 16], [50, 11]];
export function faceGranny(mood, { blink = false } = {}) {
  const id = uid('pf'), F = new Fig({ contour: 1.6, dx: .5, dy: .8 }), O = new Fig({ contour: 1.6, dx: .5, dy: .8 }), ink = .42, { y, rot } = PLACE[mood], m = MOODS[mood];
  put(F, ink, chest, { y: 62, s: .46 });
  put(F, ink, () => head(blink ? { ...MOODS[mood], near: { ...MOODS[mood].near, kind: 'joy' }, far: { ...MOODS[mood].far, kind: 'joy' } } : MOODS[mood]), { x: 0, y, rot, s: FS });
  put(O, ink, () => { const c = new Fig({ contour: 4 }); c.sub(capFig({ gog: m.gog !== 'down', lag: m.lag, wilt: m.wilt }), { y: m.up ?? 0, rot: m.capRot ?? 0 }); return c; }, { x: 0, y, rot, s: FS });
  const dr = mood === 'panic' ? drop(150, -120, 24, 1.1) + drop(-160, -96, -24, .9) : mood === 'wet' ? drop(-150, 40, 0, .9) + drop(-36, -136, 0, .8) : '';
  let w = ''; if (mood === 'wet') { const b = C(wetEdge, false) + 'V60H-50Z'; w = `<clipPath id="${id}b"><circle r="${R}"/></clipPath><g clip-path="url(#${id}b)"><path d="${b}" fill="#2FB3CB" opacity=".88"/><path d="${C([[-50, 31], [-20, 26], [10, 32], [50, 27]], false)}" fill="none" stroke="#A7ECEC" stroke-width="3" opacity=".8"/>` +
    [-40, -29, -17, -5, 7, 19, 31, 41].map((x, i) => `<circle cx="${x}" cy="${12 + (i % 2 ? 2.5 : -1)}" r="${6 - (i % 3)}" fill="#FFFDF6"/>`).join('') + `<path d="${C(wetEdge.map(([a, c]) => [a, c + 6.5]), false)}" fill="none" stroke="#fff" stroke-width="3"/></g>`; }
  return `<clipPath id="${id}"><circle r="${R}"/></clipPath><clipPath id="${id}o"><path clip-rule="evenodd" d="M-90-120H90V0H-90ZM${.4 - R} 0A${R - .4} ${R - .4} 0 0 1 ${R - .4} 0Z"/></clipPath><g clip-path="url(#${id}o)">${O}</g><g clip-path="url(#${id})">${F}</g>` + bold(1.4, () => at(0, y, 0, FS, dr)) + w;
}
