// Cuven on his film poster (roster): only he himself, no paper. 0, 0 = the middle between the two nails; picture field x -146..146, y -5..447, below it lies the name band.
// He presents his spatula like a sword, that hand comes out of the paper; the other glove lies on his heart. Below the chin it stays quiet: the speech balloon lies there.
//   figure({ blink: true }) eyes shut    figure({ talk: 0 }) teeth almost together    figure({ talk: 1 }) wide open    the three patches of the roster are cut out of these drawings
import { Fig, put, bold, uid } from '../rivals/ink.mjs';
import { torso, arm } from '../rivals/chefs.mjs';
import { cuvenHeadFig, PIV } from '../rivals/cuven_head.mjs';
import { spatula } from '../rivals/props.mjs';
import { grip, grab } from '../../lib/hands.mjs';
// Everything is posed in the units of the window pictures, K times as large; INKW = weight of the ink there
const K = 1.33, X0 = -4, Y0 = 426, INKW = .56, H = { x: -3, y: -118, rot: -7, s: .372 };
/** A point of the head's own drawing on the poster. */
export const on = ([u, v]) => { const a = H.rot * Math.PI / 180, p = (u - PIV[0]) * H.s, q = (v - PIV[1]) * H.s; return [X0 + K * (H.x + p * Math.cos(a) - q * Math.sin(a)), Y0 + K * (H.y + p * Math.sin(a) + q * Math.cos(a))].map(n => +n.toFixed(1)); };
export const MOUTH = on([402, 522]);
/** What changes, whole numbers: [x, y, w, h]. Blinking changes nothing below 192, talking nothing above 208, only the far cheek (x > 87) from 176 on: so the patches never touch each other and he can blink while he talks. */
export const PATCH = { blink: [-64, 76, 126, 118], talk_0: [-56, 170, 156, 138], talk_1: [-62, 170, 178, 176] };
/** The mouth cut out of the drawing, with a step round the eyes. */
export function mouth(i) { const [x, y, w, h] = PATCH[`talk_${i}`], id = uid('pm'); return `<clipPath id="${id}"><path d="M${x} 200H75V${y}H${x + w}V${y + h}H${x}Z"/></clipPath><g clip-path="url(#${id})">${figure({ talk: i })}</g>`; }
export function figure({ blink = false, talk = null } = {}) {
  return bold(INKW, () => {
    const F = new Fig(), B = new Fig(), T = new Fig(), id = uid('pc'), s = .5, w = [95, -120], hook = [-70, -20];
    arm(B, 'cuven', [[56, -88], [86, -46], [99, -80], w], { cut: .44, at: .62 });
    F.sub(torso('cuven', G => arm(G, 'cuven', [[-48, -88], [-88, -58], [-100, -4], hook], { cut: .4, tuft: 0 })));
    const act = { look: [.12, .06], ear: [2, -2], ...(blink ? { eyes: { shut: 2 }, brow: [8, 0] } : {}), ...(talk === null ? {} : talk ? { mouth: 'laugh', chin: 58 } : { mouth: 'smirk' }) };
    put(F, INKW, () => new Fig().sub(cuvenHeadFig('happy', act), { x: -PIV[0], y: -PIV[1] }), H);
    T.sub(grip(bold(INKW / s, spatula), { tilt: 0, k: INKW / s }), { x: w[0], y: w[1], rot: -2, s });
    F.sub(grab('', { handle: null, k: INKW / s, light: -1 }), { x: hook[0], y: hook[1], rot: 38, sx: -s, sy: s });
    return `<clipPath id="${id}"><path d="M-146 -60H146V490H-146Z"/></clipPath><clipPath id="${id}t"><path d="M-300 -60H300V490H-300Z"/></clipPath><g clip-path="url(#${id}t)"><g transform="translate(${X0} ${Y0}) scale(${K})">${B}</g></g><g clip-path="url(#${id})"><g transform="translate(${X0} ${Y0}) scale(${K})">${F}</g></g><g clip-path="url(#${id}t)"><g transform="translate(${X0} ${Y0}) scale(${K})">${T}</g></g>`;
  });
}
