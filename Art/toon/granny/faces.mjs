// Her bust in the brass porthole of the duel bar (ring 102 wide, glass 85): middle of the ring = 0,0, looking to the LEFT. The flowers stand out over the ring, everything else stays inside the glass.
import { C, bold, at, put, Fig, uid } from './ink.mjs'; import { head } from './head.mjs'; import { MOODS } from './moods.mjs'; import { drop } from './props.mjs'; import { chest } from './window.mjs';
export const FS = .262, R = 42.5;
const wetEdge = [[-50, 14], [-30, 10], [-12, 16], [8, 10], [28, 16], [50, 11]];
export function faceGranny(mood, { blink = false } = {}) {
  const id = uid('pf'), cy = -24, cx = Math.sqrt(R * R - cy * cy), F = new Fig({ contour: 1.6, dx: .5, dy: .8 }), ink = .42, y = { calm: -2, happy: -3, panic: 3, wet: -2 }[mood];
  put(F, ink, chest, { y: 62, s: .46 });
  put(F, ink, () => head(blink ? { ...MOODS[mood], near: { ...MOODS[mood].near, kind: 'joy' }, far: { ...MOODS[mood].far, kind: 'joy' } } : MOODS[mood]), { x: 0, y, rot: { calm: 0, happy: -4, panic: 0, wet: 3 }[mood], s: FS });
  const dr = mood === 'panic' ? drop(150, -120, 24, 1.1) + drop(-160, -96, -24, .9) : mood === 'wet' ? drop(-150, 40, 0, .9) + drop(-36, -136, 0, .8) : '';
  let w = ''; if (mood === 'wet') { const b = C(wetEdge, false) + 'V60H-50Z'; w = `<clipPath id="${id}b"><circle r="${R}"/></clipPath><g clip-path="url(#${id}b)"><path d="${b}" fill="#2FB3CB" opacity=".88"/><path d="${C([[-50, 31], [-20, 26], [10, 32], [50, 27]], false)}" fill="none" stroke="#A7ECEC" stroke-width="3" opacity=".8"/>` +
    [-40, -29, -17, -5, 7, 19, 31, 41].map((x, i) => `<circle cx="${x}" cy="${12 + (i % 2 ? 2.5 : -1)}" r="${6 - (i % 3)}" fill="#FFFDF6"/>`).join('') + `<path d="${C(wetEdge.map(([a, c]) => [a, c + 6.5]), false)}" fill="none" stroke="#fff" stroke-width="3"/></g>`; }
  return `<clipPath id="${id}"><path d="M-90-120H90V${cy}H${cx}A${R} ${R} 0 1 1 ${-cx} ${cy}H-90Z"/></clipPath><g clip-path="url(#${id})">${F}</g>` + bold(1.4, () => at(0, y, 0, FS, dr)) + w;
}
