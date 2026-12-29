// Cuven in his shop window: the pictures in which he plays to the player. Same coordinates as toon/rivals/acting.mjs: middle of the sill at 0, 0, nothing of the body below y 0.
//   show(pose, i)   gloat 0 | 1    tease    whistle    stunned (both arms hang over the front of the sill, so this one lies in front of the ledge)
//                   blown (the burp of the wave hits him in the face: he looks to the LEFT, everything flies to the right)    empty (the meat never came down again)
import { INK, C, cel, Fig, line, ellipse, sample, poly, tube, soft, uid, put, bold, flipLight, LW } from '../rivals/ink.mjs';
import { torso, arm, head, held, swish, HS, U } from '../rivals/chefs.mjs';
import { fist, sillHand } from '../rivals/hands.mjs';
import { spatulaToss, drop } from '../rivals/props.mjs';
import { grip, nose, whistle, hang } from '../../lib/hands.mjs';
import { you, wristOf } from './you.mjs';
import { PIV, WHISTLE_HOLE } from '../rivals/cuven_head.mjs';
const W = 'cuven';
// a hand of the library: s = size, side -1 = mirrored for the left side of the picture
const lib = (F, fn, x, y, rot, s, side = 1, o = {}) => F.sub(fn({ ...o, k: U / s, light: side * LW.light }), { x, y, rot, sx: s * side, sy: s });
// puts the head and tells where a point of it (coordinates of rivals/cuven_head.mjs) comes to lie in the window
const face = (F, mood, o) => { const { x = 0, y = 0, rot = 0, s = HS.cuven } = o, a = rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a); head(F, W, mood, { ...o, s }); return ([u, v]) => { const p = (u - PIV[0]) * s, q = (v - PIV[1]) * s; return [x + p * c - q * n, y - 118 + p * n + q * c]; }; };
// a small line of motion or sound that is seen on the dark window: cream with an ink edge, thick in the middle or (drop) at the far end
export const dash = (p, w = 2.6, drop = 0) => { const d = tube(p.map(([x, y], i) => [x, y, w * (drop ? .35 + .65 * i / (p.length - 1) : i % (p.length - 1) ? 1 : .35)])).d; return `<path d="${d}" fill="#FFF6DF" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke"/>`; };
const POSES = {
  // HA! head thrown back, the finger comes right out of the picture; then he doubles up and wags it
  gloat: (F, T, i) => {
    const s = .64, tip = i ? [188, -76] : [184, -78], o = i ? { turn: -16, wag: .8 } : { turn: -22, wag: -.3 }, body = i ? { x: -8, y: 4, rot: 2 } : { x: -14, y: -4, rot: -3 }, a = [...(i ? [[46, -84], [82, -92]] : [[46, -88], [82, -90]]), ...wristOf(tip, s, -1, o, body)];
    const n = i ? [[-46, -84], [-100, -94], [-138, -70], [-122, -46]] : [[-46, -84], [-98, -98], [-140, -86], [-132, -62]];
    F.sub(torso(W, G => { arm(G, W, a, { cut: .62, tuft: 0 }); arm(G, W, n); }), body);
    head(F, W, 'gloat', i ? { x: -36, y: 30, rot: -4, s: HS.cuven * 1.12, act: { eyes: { shut: 1 }, chin: 40, mouth: 'happy', ear: [10, 8], hat: { y: 3, rot: 2 }, brow: [4, -14] } } : { x: -52, y: 10, rot: -15, s: HS.cuven * 1.14, act: { look: [-.2, .12], ear: [-14, -6], hat: { y: -6, rot: -3 }, eyes: { under: .16 } } });
    put(T, U, sillHand, { x: i ? -122 : -140, y: i ? -4 : -52, rot: i ? 0 : -24, s: .62, flip: -1 });
    lib(T, you, ...tip, 0, s, -1, o);
    if (i) for (const l of [[[tip[0] - 40, tip[1] + 2], [tip[0] - 36, tip[1] + 14], [tip[0] - 26, tip[1] + 24]], [[tip[0] + 14, tip[1] - 42], [tip[0] + 25, tip[1] - 36], [tip[0] + 32, tip[1] - 24]]]) T.raw(dash(l, 2.4));
    return i ? [[[-168, -34], [-177, -44], [-180, -56]], [[-170, -16], [-182, -20], [-192, -28]]] : [[[-172, -76], [-178, -92], [-176, -110]]];
  },
  // nyah nyah: thumb on the nose, the fingers wiggle at you
  tease: (F, T) => {
    const G0 = new Fig(), on = face(G0, 'tease', { x: -44, y: 0, rot: -9, s: HS.cuven * 1.06, act: { ear: [-6, -4], hat: { y: -2, rot: -2 } } }), n = on([446, 292]), s = .62, w = [n[0] + 112 * s, n[1] + 84 * s];
    F.sub(torso(W, G => { arm(G, W, [[46, -86], [92, -58], [w[0] + 34, w[1] + 46], w], { cut: .5, at: .66 }); arm(G, W, [[-46, -84], [-104, -92], [-142, -68], [-128, -46]]); }), { x: -8, y: 2, rot: -3 });
    F.raw(G0); put(T, U, sillHand, { x: -122, y: -4, s: .62, flip: -1 });
    lib(T, nose, n[0], n[1], 0, s);
    T.raw(dash([[n[0] + 34, n[1] - 88], [n[0] + 50, n[1] - 97], [n[0] + 68, n[1] - 97]]), dash([[n[0] + 122, n[1] - 70], [n[0] + 135, n[1] - 57], [n[0] + 140, n[1] - 38]]));
  },
  // two fingers in the mouth: pheeeew
  whistle: (F, T) => {
    const G0 = new Fig(), on = face(G0, 'whistle', { x: -40, y: -6, rot: -6, s: HS.cuven * 1.08, act: { ear: [-10, -14], hat: { y: -10, rot: -4 } } }), m = on([444, 424]), s = .54, w = [m[0] + 90 * s, m[1] + 116 * s];
    F.sub(torso(W, G => { arm(G, W, [[46, -86], [98, -64], [w[0] + 50, w[1] + 30], w], { cut: .5, at: .7 }); arm(G, W, [[-46, -84], [-104, -92], [-142, -68], [-128, -46]]); }), { x: -8, y: 2, rot: -2 });
    F.raw(G0); put(T, U, sillHand, { x: -122, y: -4, s: .62, flip: -1 });
    // the fingertips are behind the upper left lip
    const hole = sample(WHISTLE_HOLE.map(on), true, 6), id = uid('h'), H = new Fig(); lib(H, whistle, m[0] - 6, m[1] + 1, 0, s);
    T.raw(`<clipPath id="${id}"><path d="${poly(hole)}M${m[0] + 2} ${m[1] - 60}H${m[0] + 160}V${m[1] + 160}H${m[0] - 30}V${m[1] + 14}H${m[0] + 2}Z" clip-rule="nonzero"/></clipPath><g clip-path="url(#${id})">${H}</g>`, line(hole.slice(0, 13), 4.2, { taper: [.2, .5], peak: .5 }));
    for (const [a, q, l] of [[-46, 74, 24], [-20, 84, 28], [6, 88, 24]]) { const c = Math.cos(a * Math.PI / 180), n = Math.sin(a * Math.PI / 180), P = r => [m[0] + c * r, m[1] + n * r]; T.raw(dash([P(q), P(q + l * .5), P(q + l)], 3.6, 1)); }
  },
  // the end of a draw: chin on the sill, arms over it, nobody at home. This one lies in front of the ledge, whose upper edge is at y -12: the trunk ends there, the chin rests on the board.
  stunned: (F, T) => {
    const A = [[[-54, -38], [-98, -30], [-136, -18], [-148, 8]], [[60, -38], [100, -28], [130, -16], [140, 4]]];
    F.sub(torso(W), { x: 4, y: 56 });
    T.raw(soft(`<path d="M-150 -9H150L156 -2Q0 6 -160 -2Z" fill="#4A2417" opacity=".5"/><path d="M-160 14Q-140 60 -118 64L-108 36L-126 10ZM132 14Q150 60 172 60L180 30L160 8Z" fill="#4A2417" opacity=".32"/>`, 4));
    for (const q of A) arm(T, W, q, { cut: .5, tuft: 0 });
    face(T, 'stunned', { x: -30, y: 97, rot: 0, s: HS.cuven * 1.16, act: { ear: [6, -8], hat: { x: 14, y: -8, rot: 14 } } });
    lib(T, hang, A[0][3][0], A[0][3][1], 4, .56, -1, { sway: -.4 }); lib(T, hang, A[1][3][0], A[1][3][1], -4, .56, 1, { sway: .6 });
  },
};
Object.assign(POSES, {
  // drawn looking to the right with the storm from the right, show() mirrors it
  blown: (F, T) => {
    const G0 = new Fig(), H = { x: -8, y: 78, rot: -6 }, act = { hat: { x: H.x, y: H.y - 78, rot: 0 }, ear: [2, 0] }, on = face(G0, 'blown', { x: -6, y: 6, rot: -8, s: HS.cuven * 1.06, act });
    const tip = (u, v, rot = -4) => { const a = rot * Math.PI / 180; return on([372 + H.x + 1.1 * (u * Math.cos(a) - v * Math.sin(a)), H.y - 2 + 1.1 * (u * Math.sin(a) + v * Math.cos(a))]); };   // points of the paper boat
    const s = .5, near = tip(-140, -84), far = tip(142, -88), wrist = ([x, y], rot) => { const a = rot * Math.PI / 180; return [x - 70 * s * Math.sin(a), y + 70 * s * Math.cos(a)]; }, n = wrist(near, 52), f = wrist(far, -48);
    const A = [[-46, -88], [-116, -106], [n[0] - 50, n[1] + 52], n], B = [[46, -86], [110, -108], [f[0] + 50, f[1] + 52], f];
    F.sub(torso(W, G => { arm(G, W, B, { cut: .4, at: .58 }); arm(G, W, A, { cut: .4, at: .58 }); }), { x: 0, y: 2, rot: -3 });
    F.raw(G0);
    // the forearm comes in front of the hair, the ear flies over the forearm
    const id = uid('bw'), up = new Fig(), ear = new Fig(); up.sub(new Fig().sub((() => { const G = new Fig(); arm(G, W, A, { cut: .4, at: .58 }); return G; })()), { x: 0, y: 2, rot: -3 }); face(ear, 'blown', { x: -6, y: 6, rot: -8, s: HS.cuven * 1.06, act: { ...act, only: 1 } });
    F.raw(`<clipPath id="${id}"><path d="M-400-700H400V-206H-400Z"/></clipPath><g clip-path="url(#${id})">${up}</g>`, ear);
    lib(T, () => grip('', { handle: null, tilt: 20, k: U / s, light: -LW.light }), n[0], n[1], 52, s, -1); lib(T, () => grip('', { handle: null, tilt: 20, k: U / s, light: LW.light }), f[0], f[1], -48, s);
    for (const [l, w] of [[[[216, -278], [178, -286], [122, -276]], 3], [[[226, -184], [196, -178], [158, -184]], 2.6], [[[214, -70], [172, -78], [124, -70]], 3], [[[-150, -58], [-184, -66], [-226, -58]], 2.6], [[[-150, -292], [-186, -284], [-230, -292]], 3]]) T.raw(dash(l, w));
  },
  // the way of cook 3, but nothing comes down
  empty: (F, T) => {
    const w = [98, -84];
    arm(F, W, [[56, -88], [92, -48], [116, -56], w]);
    F.sub(torso(W, G => arm(G, W, [[-46, -90], [-98, -94], [-132, -72], [-122, -50]])), { x: 0, y: -2 });
    put(F, U, () => fist(held(spatulaToss, -62, 0, .94)), { x: w[0] - 2, y: w[1] + 3, rot: 2, s: .56 });
    put(T, U, sillHand, { x: -114, y: -4, s: .62, flip: -1 });
    face(F, 'empty', { x: -34, y: -6, rot: -9, s: HS.cuven * 1.03, act: { ear: [10, -8], hat: { x: -4, y: -4, rot: -7 } } });
  },
});
export function show(pose, i = 0) {
  if (pose === 'blown') return `<g transform="scale(-1 1)">${flipLight(() => paint(pose, i))}</g>`;
  return paint(pose, i);
}
function paint(pose, i) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), id = uid('w'), fx = POSES[pose](F, T, i) || [];
    return `<g><clipPath id="${id}"><path d="M-600-900H600V${pose === 'stunned' ? -11 : 0}H-600Z"/></clipPath><g clip-path="url(#${id})">${swish(fx)}${F}${pose === 'stunned' ? '' : T}</g>${pose === 'stunned' ? T : ''}</g>`;
  });
}
