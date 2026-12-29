// Captain Keel on his film poster (roster): half figure, only he himself, no paper. 0,0 = the middle between the two nails, picture field x -146..146, y -5..447; from y 447 down the name band lies over him.
// He holds the magnifier beside his muzzle (it comes out of the paper at the left), and in the glass his own whiskers are as thick as ropes. The other glove holds the strap of the apron. Below the chin (y 330..447) it stays quiet, the speech balloon lies there.
// posterKeel({ blink: true }) eyes shut; posterKeel({ talk: 0 }) teeth almost together, posterKeel({ talk: 1 }) round and wide open. The three patches are cut out of the same drawing.
import { INK, C, cel, Fig, line, shine, ellipse, tube, uid, at, put, bold } from '../rivals/ink.mjs';
import { torso, arm, HS } from '../rivals/chefs.mjs';
import { keelHeadFig } from '../rivals/keel_head.mjs';
import { grip } from '../../lib/hands.mjs';
import { TEAL, TEAL_S, TEAL_G } from './props.mjs';
export const S = 1.264, FLOOR = 382;                       // from the units of the window figures (origin on the sill) to the poster
const INKW = .58, W = 'keel', LENS = [-99, -121], R = 31, HAND = .56;
const HEAD = { x: 4, y: 0, rot: -3 };
const skull = o => { const act = { look: [.06, .12], lids: [[.12, .16], [.34, .26]], ear: [-4, 4], wsk: 6, hat: { y: -2, rot: 2 }, brow: [-6, 5], ...o }; return put(new Fig(), INKW, () => new Fig().sub(keelHeadFig('cook', act), { x: 0, y: -146 }), { x: HEAD.x, y: HEAD.y - 106, rot: HEAD.rot, s: HS[W] }); };
const brass = { fill: '#FFC93C', shade: '#B9660F', shadeOp: .8, glow: '#FFF3B0', glowOp: .9 };
// brass ring and neck in the units of the hand: origin = middle of the grip, up = towards the glass
function ring(d) {
  const F = new Fig({ contour: 3.6 }), q = 1 / HAND, r = R * q;
  F.part(tube([[0, -62, 9], [0, -d + r + 8, 10]], { cap0: 0, cap1: 0 }).d, { ...brass, sx: 4, sy: 3, lx: 3, ly: 3, blur: 2, w: 5 });
  F.part(tube([[0, -74, 13], [0, -66, 13]]).d, { ...brass, sx: 4, sy: 3, lx: 3, ly: 3, blur: 2, w: 5 });
  return F;
}
const hoop = () => { const o = R + 5.5, i = R - 1.5, c = r => `M${-r} 0A${r} ${r} 0 1 1 ${r} 0A${r} ${r} 0 1 1 ${-r} 0Z`; return `<path d="${c(o)}${c(i)}" fill-rule="evenodd" fill="${INK}" stroke="${INK}" stroke-width="5" transform="translate(1 1.6)"/>` + `<path d="${c(o)}${c(i)}" fill-rule="evenodd" fill="#FFC93C" stroke="${INK}" stroke-width="3.2"/>` +
  `<path d="M${-R - 1} 9A${R + 2} ${R + 2} 0 0 1 -9 ${-R - 1}" fill="none" stroke="#FFF6C8" stroke-width="2.6" stroke-linecap="round"/><path d="M${R + 1} -8A${R + 2} ${R + 2} 0 0 1 8 ${R + 1.2}" fill="none" stroke="#C26A17" stroke-width="3" stroke-linecap="round"/>`; };
export function posterKeel({ blink = false, talk = null } = {}) {
  return bold(INKW, () => {
    const F = new Fig(), T = new Fig(), id = uid('pk'), [lx, ly] = LENS, wrist = [-88, -14], d = Math.hypot(lx - wrist[0], ly - wrist[1] + 74 * HAND) / HAND, tilt = Math.atan2(lx - wrist[0], -(ly - wrist[1] + 74 * HAND)) * 180 / Math.PI;
    // the trunk goes on behind the name band
    F.sub(torso(W), { x: 0, y: 44 }); F.sub(torso(W), { x: 0, y: 0 });
    const o = { ...(blink ? { blink: true, brow: [0, 2] } : {}), ...(talk === null ? {} : talk ? { mouth: 'say1', chin: 22 } : { mouth: 'say0', chin: 3 }) }, face = skull(o).toString();
    F.raw(face);
    arm(T, W, [[104, 112], [101, 50], [97, 6], [86, -22]], { cut: .5 });
    T.sub(grip('', { handle: null, tilt: 12, k: INKW / HAND, light: -1 }), { x: 86, y: -22, rot: -34, sx: -HAND, sy: HAND });
    arm(T, W, [[-106, 112], [-106, 50], [-100, 14], [wrist[0], wrist[1]]], { cut: .5 });
    // the glass: what lies behind it, 1.7 times as large
    const z = 1.7, glass = `<clipPath id="${id}"><circle r="${R}"/></clipPath><g transform="translate(${lx} ${ly})"><g clip-path="url(#${id})"><circle r="${R}" fill="#CDEFFA"/><g transform="scale(${z}) translate(${-lx - 7} ${-ly})">${skull(o)}</g><circle r="${R}" fill="#8FD6F2" opacity=".2"/><path d="M-34 6L6 -34H20L-34 20Z" fill="#fff" opacity=".5"/><path d="M-20 34L34 -20V-13L-13 34Z" fill="#fff" opacity=".32"/></g>${hoop()}</g>`;
    T.sub(grip(ring(d).toString(), { handle: [TEAL, TEAL_S, TEAL_G], tilt, k: INKW / HAND }), { x: wrist[0], y: wrist[1], rot: 0, s: HAND });
    return at(0, FLOOR, 0, S, `<clipPath id="${id}b"><path d="M-300 -400H300V${(490 - FLOOR) / S}H-300Z"/></clipPath><g clip-path="url(#${id}b)">${F}${T}${glass}</g>`);
  });
}
// lower edge of the lower lip, there the tail of the speech balloon points to
export const MOUTH = (() => { const a = HEAD.rot * Math.PI / 180, x = -34 * HS[W], y = (126 - 146) * HS[W]; return [+((x * Math.cos(a) - y * Math.sin(a) + HEAD.x) * S).toFixed(1), +((x * Math.sin(a) + y * Math.cos(a) + HEAD.y - 106) * S + FLOOR).toFixed(1)]; })();
