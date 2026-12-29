// Captain Keel at his window, poses of his own: point at me, tease, whistle, dazed. Same coordinates as rivals/acting.mjs: origin on the sill, middle; he looks to the left.
//   pose(name, frame)   'gloat' 2 | 'tease' | 'whistle' | 'stunned'         crown(name, frame) = where a burger topping lies
import { INK, C, Fig, line, poly, sample, tube, uid, at, put, bold } from '../rivals/ink.mjs';
import { torso, arm, head, held, HS, U, portrait } from '../rivals/chefs.mjs';
import { pump, sillHand, fist } from '../rivals/hands.mjs';
import { nose, whistle, hang, open } from '../../lib/hands.mjs';
import { ladleToss, juice } from '../rivals/props.mjs';
import { cap } from '../rivals/keel_head.mjs';
import { you, wristOf } from '../cuven/you.mjs';
const W = 'keel', S0 = HS[W];
// a glove of lib/hands.mjs: flip -1 = the hand on the left side of the picture
const glove = (F, fn, { x, y, rot = 0, s = .6, flip = 1 }) => F.sub(fn({ k: U / s, light: flip }), { x, y, rot, sx: s * flip, sy: s });
const spin = ([x, y], a) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
// a point of the head drawing (keel_head.mjs) in the coordinates of the window
const onHead = ({ x = 0, y = 0, rot = 0, s = 1 }, [px, py]) => { const [a, b] = spin([px * S0 * s, (py - 146) * S0 * s], rot); return [x + a, y - 106 + b]; };
const skull = (h, mood, act) => (F => (head(F, W, mood, { ...h, s: S0 * (h.s || 1), act }), F));
const HEADS = {
  tease: { mood: 'tease', x: 14, y: 4, rot: 9, s: 1.1, act: { ear: [-8, 6], hat: { y: 0, rot: 2 }, wsk: 8 }, top: -118 },
  whistle: { mood: 'whistle', x: 4, y: 0, rot: -5, s: 1.08, act: { ear: [-10, 8], hat: { y: -4 }, wsk: 14 }, top: -118 },
  stunned: { mood: 'stunned', x: -2, y: 98, rot: -4, s: 1.06, act: {}, top: -112 },
  blown: { mood: 'blown', x: 22, y: 12, rot: 14, s: 1.08, act: { hat: { x: 4, y: 12, rot: 3 } }, top: -112 },
  empty: { mood: 'empty', x: 30, y: -6, rot: 9, s: 1.06, act: { ear: [-10, 9], wsk: 10, hat: { x: 6, y: -12, rot: 5 } }, top: -140 },
  gloat_0: { mood: 'gloat', x: 50, y: 8, rot: 13, s: 1.12, act: { eyes: { look: [.1, .16], under: .16 }, ear: [8, -6], wsk: 14, hat: { y: -8, rot: 4 }, brow: [-6, 4] }, top: -112 },
  gloat_1: { mood: 'gloat', x: 34, y: 28, rot: 4, s: 1.12, act: { shut: 1, chin: 26, ear: [-6, 6], wsk: -4, hat: { y: 3, rot: -2 }, brow: [2, 12] }, top: -108 },
};
const wear = (F, k) => { const h = HEADS[k]; return head(F, W, h.mood, { x: h.x, y: h.y, rot: h.rot, s: S0 * (h.s || 1), act: h.act }); };
// a small line of motion or sound. The shop behind him is dark, so it is cream with an ink edge: thick in the middle, or (drop) at the far end
const dash = (p, w = 2.6, drop = 0) => { const n = p.length - 1; return `<path d="${tube(p.map(([x, y], i) => [x, y, w * (drop ? .35 + .65 * i / n : i % n ? 1 : .35)])).d}" fill="#FFF6DF" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke"/>`; };
export const lines = (l, w, drop) => l.map(p => dash(p, w, drop)).join('');
const sill = body => { const id = uid('w'); return `<clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${body}</g>`; };
const POSES = {
  // thumb on the tip of the nose, fingers wiggle, tongue out: nyah!
  tease() {
    const F = new Fig(), T = new Fig(), h = HEADS.tease, [nx, ny] = onHead(h, [-62, 28]), s = .62, w = [nx - 112 * s, ny + 84 * s];
    arm(F, W, [[-46, -90], [-100, -42], [-132, -58], [w[0] - 2, w[1] + 2]]);
    F.sub(torso(W, G => arm(G, W, [[42, -92], [98, -92], [132, -56], [104, -28]])), { x: 6, y: 0, rot: 3 });
    put(F, U, pump, { x: 110, y: -26, rot: -78, s: .56 });
    wear(F, 'tease');
    glove(T, o => nose({ wiggle: 0, ...o }), { x: nx, y: ny, s, flip: -1 });
    return sill(F + T.toString()) + lines([[[nx - 82, ny - 88], [nx - 95, ny - 101], [nx - 100, ny - 119]], [[nx - 128, ny - 40], [nx - 146, ny - 46], [nx - 158, ny - 60]]]);
  },
  // two fingers in the mouth, elbow on the sill, a wink for me: pheeew
  whistle() {
    const F = new Fig(), T = new Fig(), H = new Fig(), h = HEADS.whistle, on = p => onHead(h, p), [mx, my] = on([-34, 106]), s = .56, w = [mx + 90 * s, my + 116 * s], id = uid('h');
    F.sub(torso(W, G => { arm(G, W, [[-44, -88], [-98, -98], [-138, -74], [-126, -44]]); }), { x: 0, y: 2, rot: -2 });
    put(T, U, sillHand, { x: -118, y: -4, s: .62, flip: -1 });
    wear(F, 'whistle');
    arm(T, W, [[56, -84], [108, -58], [96, -10], [w[0] + 1, w[1] + 4]]);
    // the fingertips go in under the upper lip: there they are cut away, and the edge of the lip runs on into the outline of the upper finger
    glove(H, o => whistle(o), { x: mx, y: my, s });
    const lip = [[-65, 103], [-60, 91], [-50, 83], [-38, 81], [-26, 82]], q = [...lip, [-26, 40], [-120, 40], [-120, 103]].map(on).map(p => p.map(v => v.toFixed(1)).join(' ')).join('L');
    T.raw(`<clipPath id="${id}"><path clip-rule="evenodd" d="M-600-600H600V600H-600ZM${q}Z"/></clipPath><g clip-path="url(#${id})">${H}</g>`, line(sample(lip.map(on), false, 4), 4.8, { taper: [.5, .8] }));
    return sill(F + T.toString()) + lines([[[-128, -62], [-146, -74], [-166, -84]], [[-136, -26], [-158, -29], [-184, -28]], [[-132, 8], [-150, 14], [-172, 24]]].map(l => l.map(([x, y]) => [mx + x + 18, my + y])), 3.6, 1);
  },
  // it is over and nobody has won: chin on the sill, both arms over the edge, he stares at the wave
  stunned() {
    const F = new Fig(), T = new Fig();
    F.sub(torso(W), { x: 0, y: 66 });
    for (const q of [-1, 1]) arm(F, W, [[62 * q, -34], [102 * q, -58], [134 * q, -44], [133 * q, -2]], { cut: .5 });
    wear(F, 'stunned');
    F.raw(line([[-112, -1], [0, -.5], [112, -1]], 6, { taper: [.3, .3] }));
    glove(T, o => hang({ sway: .3, ...o }), { x: -133, y: -2, s: .56, flip: 1 });
    glove(T, o => hang({ sway: .1, ...o }), { x: 133, y: -2, s: .56, flip: -1 });
    return sill(F.toString()) + T;
  },
  // the wave has burped into his window: everything that is hair streams to the right, both hands clamp the cap
  blown() {
    const F = new Fig(), T = new Fig(), h = HEADS.blown, on = p => onHead(h, p), L = on([-178, -214]), R = on([196, -196]);
    arm(F, W, [[-40, -88], [-104, -88], [-136, -150], [-116, -226], [L[0] - 4, L[1] + 3]], { cut: .34 });
    arm(F, W, [[58, -88], [128, -88], [184, -138], [186, -202], [R[0] + 3, R[1] + 2]], { cut: .34 });
    F.sub(torso(W), { x: 6, y: 4, rot: 7 });
    wear(F, 'blown');
    glove(T, o => open({ spread: .12, wag: .9, ...o }), { x: L[0], y: L[1], rot: 84, s: .58, flip: -1 });
    glove(T, o => open({ spread: .12, wag: -.6, ...o }), { x: R[0], y: R[1], rot: -66, s: .58, flip: 1 });
    return sill(F + T.toString()) + lines([[[-206, -286], [-176, -293], [-140, -287], [-100, -296]], [[-236, -206], [-210, -211], [-184, -205], [-154, -211]], [[-226, -58], [-194, -64], [-164, -57], [-126, -64]], [[-204, -24], [-180, -28], [-160, -23], [-134, -28]]], 2.9);
  },
  // he has tossed, and nothing comes down but a last drop of juice: a look up along the empty ladle, the free hand asks where the meat is
  empty() {
    const F = new Fig(), w = [-100, -84];
    arm(F, W, [[-56, -90], [-92, -46], [-118, -54], w]);
    F.sub(torso(W, G => arm(G, W, [[50, -90], [104, -64], [142, -58], [150, -92]])), { x: 0, y: -4, rot: 1 });
    wear(F, 'empty');
    put(F, U, () => fist(held(ladleToss, -62, 0, .94)), { x: w[0] + 2, y: w[1] + 3, rot: -4, s: .56 });
    glove(F, o => open({ palm: true, spread: .75, wag: .4, ...o }), { x: 150, y: -92, rot: 34, s: .56, flip: 1 });
    return sill(F.toString()) + bold(U, () => juice(-138, -262, 4, 1.1)) + lines([[[-152, -286], [-154, -300], [-152, -316]], [[-124, -286], [-123, -302], [-126, -318]]], 2.4);
  },
  // HA! head thrown back, the finger comes right out of the picture at me; then he doubles up, eyes shut, and wags it
  // the arm is up and the finger lies high: the wave throws its foam over the left edge of the window, at x -160 about 135 high, and white drowns in white
  gloat(i) {
    const F = new Fig(), T = new Fig(), q = .64, tip = i ? [-182, -168] : [-178, -170], o = i ? { turn: 6, wag: .8, bend: 106 } : { turn: 2, wag: -.4, bend: 110 }, body = i ? { x: 8, y: 4, rot: -2 } : { x: 14, y: -4, rot: 3 }, a = [...(i ? [[-46, -84], [-84, -90]] : [[-46, -88], [-92, -90]]), ...wristOf(tip, q, 1, o, body)];
    F.sub(torso(W, G => { arm(G, W, a, { cut: .62 }); arm(G, W, i ? [[46, -84], [100, -94], [138, -70], [122, -46]] : [[46, -84], [112, -84], [136, -34], [88, -26]]); }), body);
    wear(F, `gloat_${i}`);
    if (!i) glove(T, o => hang({ sway: -.2, ...o }), { x: 104, y: -30, rot: 84, s: .54 });     // he holds his belly
    glove(T, u => you({ ...o, ...u }), { x: tip[0], y: tip[1], s: q });
    if (i) put(T, U, sillHand, { x: 122, y: -4, s: .62 });
    return sill(F + T.toString()) + lines(i ? [[[168, -34], [177, -44], [180, -56]], [[170, -16], [182, -20], [192, -28]], [[tip[0] + 40, tip[1] + 2], [tip[0] + 36, tip[1] + 14], [tip[0] + 26, tip[1] + 24]], [[tip[0] - 14, tip[1] - 42], [tip[0] - 25, tip[1] - 36], [tip[0] - 32, tip[1] - 24]]] : [[[164, -26], [176, -33], [184, -45]], [[168, -7], [182, -10], [194, -18]]]);
  },
};
// his cap alone, dry, straight; origin = middle of the edge that sits on the head, same units as he has at the window
export const hat = () => bold(U, () => put(new Fig(), U, () => { const F = new Fig(); cap(F, { x: -3.7, y: 90 }); return F; }, { s: S0 }).toString());
export const pose = (name, i = 0) => bold(U, () => POSES[name](i));
// ---------- marks: where a burger topping lies, just above the brows, over hair and cap. [x, y, tilt, width of the skull there]
const WIDE = 236, mark = (h, top) => { const [x, y] = onHead(h, [5, top]); return [Math.round(x), Math.round(y), h.rot || 0, Math.round(WIDE * S0 * (h.s || 1))]; };
export const crown = (name, i) => { const h = HEADS[name] || HEADS[`${name}_${i}`]; return mark(h, h.top); };
// the poses of rivals/acting.mjs, as he stands there (x, y, turn of the head)
const OLD = { cook_0: [34, 10, 7, -116], cook_1: [34, -2, 3, -120], cook_2: [34, -10, -1, -124], cook_3: [34, 1, 4, -118], blink: [34, 10, 7, -116], serve: [6, -10, 7, -120], cheer_0: [-2, 5, -4, -114], cheer_1: [4, -19, 9, -120], ouch: [10, 18, 13, -126],
  soaked_0: [-4, -18, -6, -116], soaked_1: [2, -26, 5, -116], start: [-2, -36, -3, -142], fist_0: [6, 1, -6, -102], fist_1: [0, 16, -10, -100] };
// the portraits: head at (8, -10) in a picture of .6, that at .43 in the ring
const faceMark = (top, { rot = 0, dx = 0, dy = 0 } = {}) => { const [a, b] = spin([13 * .6, (top - 10) * .6], rot); return [+(dx + a * .43).toFixed(1), +(dy + (b - 12) * .43).toFixed(1), rot, Math.round(WIDE * .6 * .43)]; };

// ---------- faces for the brass portholes of the duel bar, exactly like portFace() of rivals/acting.mjs: ring 102 wide, origin = its middle, k 3
const FACES = {
  tease: { mood: 'tease', dy: -5.5, dx: -1.5, rot: 5, act: { ear: [-6, 6] } },
  poked: { mood: 'poke', dy: -2, dx: 2, rot: -5, act: { ear: [4, -4], hat: { y: -10, rot: -4 } } },
};
export function face(mood, { r = 42.5, s = .43 } = {}) {
  const f = FACES[mood], cy = -17, cx = Math.sqrt(r * r - cy * cy), id = uid('pf'), look = o => at(f.dx, f.dy, 0, s, portrait(W, f.mood, { ink: 1.35, rot: f.rot, act: { ...f.act, ...o } }));
  return at(f.dx, f.dy, 0, s, portrait(W, f.mood, { ink: 1.35, rot: f.rot, act: { ...f.act, only: 1 }, bare: 1 })) + `<clipPath id="${id}"><path d="M-90-120H90V${cy}H${cx}A${r} ${r} 0 1 1 ${-cx} ${cy}H-90Z"/></clipPath><g clip-path="url(#${id})">${look({})}</g>`;
}
export const crowns = { ...Object.fromEntries(Object.entries(OLD).map(([k, [x, y, rot, top]]) => [`keel_${k}`, mark({ x, y, rot }, top)])),
  keel_face_calm: faceMark(-120), keel_face_calm_blink: faceMark(-120), keel_face_happy: faceMark(-116), keel_face_panic: faceMark(-140), keel_face_wet: faceMark(-116, { dy: 2 }), keel_face_tease: faceMark(-118, FACES.tease), keel_face_poked: faceMark(-116, FACES.poked) };
// middle between his two eyes, tilt of the line through them, distance from pupil to pupil: for the rings of ink. And the cheek he turns to us, for the print of a fin.
const face2 = h => { const a = onHead(h, [-73, -20]), b = onHead(h, [15, -17]), c = onHead(h, [94, 40]); return { eyes: [Math.round((a[0] + b[0]) / 2), Math.round((a[1] + b[1]) / 2), Math.round(Math.atan2(b[1] - a[1], b[0] - a[0]) * 180 / Math.PI), Math.round(Math.hypot(b[0] - a[0], b[1] - a[1]))], cheek: c.map(Math.round) }; };
export const looks = { ...Object.fromEntries(Object.entries(OLD).map(([k, [x, y, rot]]) => [`keel_${k}`, face2({ x, y, rot })])), ...Object.fromEntries(Object.entries(HEADS).map(([k, h]) => [`keel_${k}`, face2(h)])) };
