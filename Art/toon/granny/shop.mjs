// Granny Swell in the shop window, the pictures in which she talks to YOU: gloat 0-1, tease, whistle, serve, stunned. Same coordinates as window.mjs (origin = middle of the sill, she looks to the LEFT).
// Everything stops at y = 0, only the arms of 'stunned' hang over the front of the sill (down to about 70).
import { INK, C, cel, Fig, line, at, put, bold, uid } from './ink.mjs'; import { FLOWERS, rubber } from './head.mjs';
import { U, HS, hd, trunk, cape, swish, bell, placed } from './window.mjs';
import { wet, arm, palmUp, poncho } from './body.mjs';
import { sillHand } from './hands.mjs';
import { drop, spatulaToss } from './props.mjs';
import { burger } from '../result/food_burger.mjs';
import * as H from '../../lib/hands.mjs';
import { you, wristOf } from '../cuven/you.mjs';
// one of the common gloves; side -1 = the hand on the left side of the picture
const hand = (T, fn, { x, y, rot = 0, s = .56, side = 1 }) => T.sub(fn({ k: U / s, light: side }), { x, y, rot, sx: s * side, sy: s });
// a small feather of the thief: white, the tip dipped in black
const plume = () => { const w = { fill: '#FFFDF6', shade: '#A9A6CC', glow: '#fff', sx: 4, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.4 }, q = new Fig({ contour: 3 }), id = uid('pl'), d = C([[-46, 6, 's'], [-34, -12], [-4, -20], [26, -14], [48, 4, 's'], [34, 12], [22, 11, 's'], [16, 18], [2, 17, 's'], [-6, 20], [-24, 15]]);
  q.part(d, { ...w, detail: `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})"><path d="M22 -40H80V40H14Q30 4 22 -40Z" fill="#3B3650"/><circle cx="36" cy="0" r="3.4" fill="#FFFDF6"/></g>` }).raw(line([[-66, 14], [-40, 4], [-8, -2], [24, 0]], 5, { taper: [1, .1], peak: .1 })); return q; };
export const TALK = {
  // HA! You! The finger comes out of the picture and down at the player, the other hand slaps the sill
  gloat(F, T, n) {
    const d = n ? 5 : -3, tip = n ? [-182, -168] : [-178, -172], o = n ? { turn: 6, wag: .8, bend: 106 } : { turn: 2, wag: -.4, bend: 110 }, s = .62;   // the finger lies above the foam that the wave throws over the left edge of the window
    trunk(F, { dy: n ? 4 : -2, dx: 20 });
    arm(F, n ? [[64, -84 + d], [118, -102], [170, -78], [146, -30]] : [[64, -84 + d], [114, -94], [152, -84], [144, -58]]);
    arm(F, [[-30, -82 + d], [-80, -86 + d], ...wristOf(tip, s, 1, o)]);
    cape(F, { dx: 20, dy: d, l: n ? -8 : -14, r: n ? 6 : -8, sway: n ? .16 : -.12 });
    hd(F, n ? 'gloat' : 'mock', { x: n ? 44 : 38, y: n ? 14 : 8, rot: n ? 14 : 7, s: HS * 1.06, j: n ? 46 : 30, lag: n ? [4, -8] : [3, 6], cl: n ? [-3, -8] : [2, 6], mo: { flap: n ? 10 : 0 }, ...(n ? { by: -32 } : {}) });
    put(T, U, () => sillHand(), { x: n ? 124 : 140, y: n ? -2 : -50, rot: n ? 0 : 22, s: .62 });
    T.sub(you({ ...o, k: U / s }), { x: tip[0], y: tip[1], sx: s, sy: s });
    return swish(n ? [[[190, -34], [199, -44], [203, -57]], [[192, -12], [204, -18], [215, -29]], [[tip[0] + 40, tip[1] + 2], [tip[0] + 36, tip[1] + 14], [tip[0] + 26, tip[1] + 24]], [[tip[0] - 14, tip[1] - 42], [tip[0] - 25, tip[1] - 36], [tip[0] - 32, tip[1] - 24]]] : [[[196, -92], [202, -108], [198, -126]], [[216, -102], [223, -122], [219, -144]]]) + (n ? drop(-66, -262, -50, .46) + drop(182, -258, 50, .46) : '');
  },
  // nyah nyah
  tease(F, T) {
    trunk(F, { dx: 8 });
    arm(F, [[60, -84], [108, -94], [142, -72], [122, -46]]);
    arm(F, [[-50, -84], [-90, -46], [-126, -44], [-114, -84]]);
    cape(F, { dx: 8, l: -4, r: 2, sway: -.1 });
    hd(F, 'tease', { x: 22, y: 6, rot: 9, lag: [4, 5], cl: [3, 4] });
    put(T, U, () => sillHand(), { x: 114, y: -2, s: .62 });
    hand(T, o => H.nose({ ...o, wiggle: 0 }), { x: -22, y: -146, s: .6, side: -1 });
    return swish([[[-164, -218], [-171, -205], [-172, -190]], [[-128, -246], [-112, -254], [-96, -254]]]);
  },
  whistle(F, T) {
    trunk(F, { dx: 2 });
    cape(F, { dx: 2, l: 0, r: -8, sway: .06 });
    hd(F, 'whistle', { x: 4, y: 4, rot: -4, lag: [-3, -5], cl: [-2, -4] });
    arm(T, [[66, -72], [114, -54], [108, -12], [58, -36]]);
    hand(T, H.whistle, { x: 2, y: -104, s: .54 });
    return swish([[[-104, -138], [-122, -150], [-142, -158]], [[-112, -114], [-134, -114], [-158, -112]], [[-106, -90], [-124, -80], [-142, -66]]]);
  },
  serve(F, T) {
    trunk(F, { dx: 4 });
    arm(F, [[62, -86], [116, -80], [150, -104], [146, -136]]);
    arm(F, [[-60, -86], [-112, -78], [-146, -104], [-138, -142]]);
    cape(F, { dx: 4, l: -8, r: -8, sway: [-.12, .12] });
    hd(F, 'serve', { x: 10, y: 2, rot: 5, lag: [3, -3], cl: [2, 0], near: { kind: 'open' }, far: { kind: 'joy' }, ey: { look: [-.1, .1] } });
    hand(T, o => H.grip(at(0, 0, 0, 1, bold(o.k, () => bell().toString())), { ...o, handle: null, tilt: 24 }), { x: 146, y: -136, rot: 14, s: .56 });
    put(T, U, () => palmUp(at(0, -46, 0, .92, bold(1, () => burger(190)))), { x: -146, y: -142, rot: -4, s: .62 });
    return swish([[[176, -290], [170, -304], [170, -320]], [[252, -216], [266, -212], [280, -214]], [[242, -186], [254, -176], [268, -172]]]);
  },
  // the ring of foam arrives from the left: everything that is not nailed down streams away to the right, she holds on to her cap with both hands
  blown(F, T) {
    trunk(F, { dx: 16, dy: 2 });
    arm(F, [[74, -84], [136, -76], [190, -116], [158, -190]]);
    arm(F, [[-42, -86], [-108, -92], [-146, -164], [-94, -230]]);
    poncho(F, { N: [[-30, -108], [-10, -102], [16, -100], [42, -104], [62, -114]], H: [[-82, -62], [-42, -47], [22, -47], [92, -64], [158, -112]], Bu: [[-6, -6], [-4, 2], [0, 4], [6, 2], [10, -16]], n: 17, h: 17, k: .52, sway: [1.1, 2.8] });
    hd(F, 'blown', { x: 22, y: 10, rot: 9, fl: FLOWERS.slice(1) });
    hand(T, o => H.open({ ...o, spread: .3, wag: .2 }), { x: 152, y: -200, rot: -62, s: .5 });
    hand(T, o => H.open({ ...o, spread: .3, wag: .2 }), { x: -88, y: -234, rot: 78, s: .5, side: -1 });
    put(T, U, () => { const q = new Fig({ contour: 3 }), [, , r, a, ...c] = FLOWERS[0]; rubber(q, 0, 0, r, a, ...c, 1, .8); return q; }, { x: 204, y: -262, rot: 24, s: .6 });      // the first flower gives up
    return swish([[[-238, -200], [-206, -208], [-172, -202]], [[-248, -152], [-218, -158], [-180, -152]], [[-236, -104], [-206, -110], [-170, -102]], [[118, -286], [146, -284], [176, -272]], [[128, -262], [150, -262], [174, -256]]]) + drop(212, -206, 82, .42) + drop(226, -126, 96, .36);
  },
  // it went up and it has not come down again. The spatula is empty, only a feather comes down
  empty(F, T) {
    trunk(F, { dx: 2 });
    arm(F, [[62, -86], [108, -52], [150, -62], [150, -104]]);
    arm(F, [[-62, -86], [-108, -50], [-144, -56], [-134, -100]]);
    cape(F, { dx: 2, l: -4, r: -4, sway: .06 });
    hd(F, 'empty', { x: 8, y: 8, rot: 12, lag: [3, 4], cl: [4, 5] });
    T.sub(H.grip(at(0, 0, -25.7, .94, bold(U / .56 / .94, () => spatulaToss().toString())), { tilt: 25.7, slide: -10, k: U / .56, light: -1 }), { x: -130, y: -108, rot: 6, sx: -.56, sy: .56 });
    put(T, U, () => palmUp(), { x: 150, y: -110, rot: 8, s: .54 });
    T.sub(plume(), { x: -86, y: -312, rot: 24, s: .82 });
    return swish([[[-128, -334], [-118, -352], [-98, -360]], [[-46, -300], [-38, -314], [-40, -330]], [[-200, -196], [-208, -210], [-206, -226]], [[196, -160], [206, -172], [208, -188]]]);
  },
  // it is a draw: the chin on the sill, both arms over it, and nobody at home behind the eyes. A = the arms, behind poncho and head, in front of the sill
  stunned(F, T, n, A) {
    for (const d of [-1, 1]) { arm(A, [[74 * d, -34], [104 * d, -34], [124 * d, -20], [126 * d, 8]]); hand(A, H.hang, { x: 126 * d, y: 8, rot: -4 * d, s: .5, side: d }); }
    cape(F, { dy: 62, l: -2, r: -2, sway: [-.12, .12] });
    hd(F, 'stunned', { x: 0, y: 88, rot: -4, lag: [4, 6], cl: [0, 3] });
    return '';
  },
};
export function shopGranny(pose, n = 0) {
  return bold(U, () => { const F = new Fig(), T = new Fig(), A = new Fig(), fx = TALK[pose](F, T, n, A), id = uid('w');
    return `<g>${A}<clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${F}${T}${fx}</g></g>`; });
}
