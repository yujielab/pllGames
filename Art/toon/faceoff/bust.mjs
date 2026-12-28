// The big busts for the room, both facing right, 1 : 1 with the 1536 frame. bust(who, t): t = 0 stare, 1 twitch. NOSE = tip of the nose, the registration point.
// Everything below y 1086 is a stretched strip, so that the figure reaches y 1170 on tall screens.
import { uid } from '../result/toon.mjs';
import { faceCuven } from './cuven.mjs'; import { faceKeelRight } from './keel.mjs';
export const NOSE = { cuven: [748, 480], keel: [744, 480] };
const Y = 1086, B = 8, K = 11;
export function bust(who, t = 0) { const draw = () => who === 'cuven' ? faceCuven({ t }) : faceKeelRight({ t }), a = uid('bu'), b = uid('bu'), x0 = who === 'cuven' ? 48 : -200;   // Cuven's tail ends in a point where the strip begins
  return `<clipPath id="${a}"><path d="M-200-100H1800V${Y}H-200Z"/></clipPath><clipPath id="${b}"><path d="M${x0} ${Y - .1}H1800V${Y + B}H${x0}Z"/></clipPath><g transform="translate(0 ${Y}) scale(1 ${K}) translate(0 ${-Y})"><g clip-path="url(#${b})">${draw()}</g></g><g clip-path="url(#${a})">${draw()}</g>` + (who === 'cuven' ? `<path d="M${33.4 + t * 3.4} ${Y - .5}H53V${Y + 24}L48 ${Y + 21}Z" fill="#211A2C"/>` : ''); }
