// faceCuven({ t }): the whole figure of the room, t = 1 is the twitch frame. Body and head live in toon/cuven/ and are separate pictures now; form() and paperPocket() are shared.
import { INK, C, cel, Fig, tube } from '../result/toon.mjs';
import { roomBody, NECK } from '../cuven/roombody.mjs';
import { headOn } from '../cuven/roomhead.mjs';
export const form = (sp, b = 26) => { const t = tube(sp, { cap0: .8, cap1: 0 }); return { t, P: (u, v, c) => { const a = t.at(u), w = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * b, q = [a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]; return c ? [...q, c] : q; } }; };
export const paperPocket = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#FF6B57', shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`;
export const faceCuven = ({ t = 0 } = {}) => new Fig({ contour: 4.5 }).sub(roomBody({ t })).sub(headOn(t ? 'glare' : 'grin'), { x: NECK[0], y: NECK[1] }).toString();
