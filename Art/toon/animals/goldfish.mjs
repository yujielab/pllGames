// goldfish.mjs: the goldfish that lives in the soaked caps of the cooks, grown up: a round gentleman with a veil tail. Units of the cooks' window pictures. Nose to the LEFT.
// hat(): lifts a floating hat from below and swims off, y 0 = water line, HAT = where the hat sits. look(i): head and two fins over a rope, y 0 = the rope. moveIn(), huff(): on the planks, y 0 = the ground.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at, svg, clip } from '../../lib/toon.mjs';
import { blush, frame } from '../gull/parts.mjs';
import { pondBack, pondFront } from './gullkit.mjs';
import { suitcase } from './props.mjs';
export const W = 4.4, D = Math.PI / 180;
export const BODY = { fill: '#FF7B5A', shade: '#C4314C', shadeOp: .65, glow: '#FFD9A8', glowOp: .9, sx: 13, sy: 15, lx: 10, ly: 10, blur: 9, w: W }, FIN = { fill: '#FFC24A', shade: '#E0671C', shadeOp: .75, glow: '#FFF0B0', glowOp: .9, sx: 5, sy: 6, lx: 4, ly: 4, blur: 4, w: W }, CREAM = '#FFEFD0', RAY = '#C9601C', LID = '#FFAE86';
const rays = l => l.map(q => line(q, 3.4, { color: RAY, taper: [.5, .1], peak: .1 })).join('');
export const fig = () => new Fig({ contour: 3.2, dx: 1.5, dy: 2.2 });
// a fin as a hand: root 0,0, three soft fingers and a thumb to the right; point = only one finger is straight
export const hand = (F, x, y, rot, s = 1, flip = 1) => { const G = new Fig({ contour: 3, dx: 0, dy: 0 });
  G.part(C([[-8, -13, 's'], [16, -20], [30, -34], [42, -34, 's'], [44, -22], [58, -22], [70, -14, 's'], [62, -6], [74, 2], [74, 13, 's'], [60, 13], [58, 26], [44, 29, 's'], [26, 22], [-8, 13, 's']]), { ...FIN, over: rays([[[8, -6], [28, -14], [48, -15]], [[8, 1], [32, 3], [60, 6]], [[8, 7], [28, 13], [44, 20]]]) }); F.sub(G, { x, y, rot, sx: s, sy: s * flip }); };
// arm and hand in one piece: a fin that grows out of the body along sp and ends in the hand
export const limb = (F, sp, rot, s = .86, flip = 1) => { const t = tube(sp, { cap1: 0 }), e = t.at(1).p, side = k => Array.from({ length: 25 }, (_, i) => t.at(i / 24)[k]), P = a => 'M' + a.map(q => q.map(v => v.toFixed(2)).join(',')).join('L');
  hand(F, e[0] + 2 * Math.cos(rot * D), e[1] + 2 * Math.sin(rot * D), rot, s, flip); F.part(t.d, { ...FIN, ink: P(side('l')) + P(side('r')), sx: 3, sy: 4 }); };
export const veil = (F, x, y, rot, s = 1, flip = 1) => { const G = new Fig({ contour: 3.2, dx: 0, dy: 0 });
  G.part(C([[-14, -12, 's'], [20, -40], [58, -62], [86, -60, 's'], [84, -38], [66, -18], [58, -2, 's'], [74, 8], [92, 30], [92, 54, 's'], [66, 56], [30, 38], [-14, 12, 's']]), { ...FIN, sx: 7, sy: 8, blur: 6, over: rays([[[4, -6], [36, -30], [72, -50]], [[6, 0], [28, -2], [48, -3]], [[4, 6], [38, 26], [78, 44]]]) }); F.sub(G, { x, y, rot, sx: s, sy: s * flip }); };
// the face in a frame that looks to the right (flip -1 turns it). m: smile | small | nod | pout | oh
export function face(h, f, { look = [.4, .2], lid = [0, 0], lr = 6, m = 'smile', brow = [0, 0], shut = false, sz = 1 } = {}) {
  const [a, b] = h([[-14, -20], [32, -23]]); let s = '';
  if (shut) s += [[a, 44, 62], [b, 39, 57]].map(([e, w, t]) => cel(ellipse(e[0], e[1], w / 2, t / 2), { fill: LID, shade: '#D4503F', glow: '#FFE3C4', sx: 4, sy: 5, lx: 4, ly: 4, blur: 3, w: 4 }) + line([[e[0] - w * .47, e[1] + t * .08], [e[0] - w * .1, e[1] + t * .28], [e[0] + w * .3, e[1] + t * .22], [e[0] + w * .48, e[1] + t * .04]], 7, { taper: [.6, .6] })).join('');
  else s += eye(a[0], a[1], 46 * sz, 66 * sz, { rot: 5 * -f, look: [look[0] * f, look[1]], lid: lid[0], lidRot: -lr * f, lidColor: LID, line: 4, pw: .46, ph: .46 }) + eye(b[0], b[1], 41 * sz, 61 * sz, { rot: 10 * -f, look: [look[0] * f, look[1]], lid: lid[1], lidRot: lr * f, lidColor: LID, line: 4, pw: .48, ph: .47 });
  if (brow === 'cross') s += line(h([[-44, -38], [-20, -50], [8, -40]]), 12, { taper: [.3, .6] }) + line(h([[18, -42], [40, -56], [62, -44]]), 11.5, { taper: [.6, .3] });
  else if (brow) s += line(h([[-40, -56 - brow[0]], [-18, -70 - brow[0] * 1.3], [6, -60 - brow[0] * .6]]), 11, { taper: [.3, .6] }) + line(h([[24, -64 - brow[1] * .6], [42, -73 - brow[1] * 1.3], [60, -58 - brow[1]]]), 10.5, { taper: [.6, .3] });
  const LIP = { fill: '#FF5B5E', shade: '#B3233F', glow: '#FFBDAE', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 3.8 };
  const lips = (y = 0, o = 0) => new Fig({ contour: 2.6, dx: 1.2, dy: 1.8 }).part(C(h([[70, 9 + y, 's'], [80, 3 + y - o], [92, 5 + y - o], [99, 12 + y - o], [92, 18 + y, 's'], [98, 24 + y + o], [90, 33 + y + o], [78, 32 + y + o], [68, 26 + y, 's']])), { ...LIP, over: line(h([[72, 17 + y], [82, 18 + y], [94, 18 + y]]), 4, { taper: [.4, .4] }) + shine(...h([[84, 8 + y - o]])[0], 3.6, 1.9, 0, .8) });
  if (m === 'smile') s += line(h([[-26, 12], [-10, 32], [20, 42], [50, 36], [74, 20]]), 7, { taper: [.4, .5] }) + line(h([[-36, 10], [-28, 6], [-18, 12]]), 4.8, { taper: [.2, .2] }) + lips();
  if (m === 'huff') s += lips(4, -2) + line(h([[66, 40], [48, 46], [34, 58]]), 5, { taper: [.6, .1] });
  if (m === 'round') s += lips(2, 4);
  if (m === 'small') s += line(h([[8, 26], [24, 32], [42, 24]]), 7, { taper: [.6, .6] });
  if (m === 'pout') s += new Fig({ contour: 2.4, dx: 1, dy: 1.6 }).part(C(h([[24, 22, 's'], [38, 12], [58, 12], [66, 22, 's'], [58, 28, 's'], [64, 38, 's'], [50, 46], [32, 40]])), { ...LIP, over: line(h([[28, 27], [46, 27], [60, 26]]), 4, { taper: [.3, .3] }) }) + line(h([[14, 14], [18, 28], [12, 42]]), 4.6, { color: '#A32A3C', taper: [.1, .1] });
  if (m === 'oh') s += new Fig({ contour: 2.4, dx: 1, dy: 1.6 }).part(ellipse(...h([[40, 28]])[0], 13, 15), LIP) + cel(ellipse(...h([[42, 28]])[0], 6.5, 8.5), { fill: '#6B1D2E', w: 3 });
  return s;
}
// two short cream marks and the light belly
const marks = (l, d) => l.map(q => dab(tube(q).d, CREAM)).join('') + (d ? dab(C(d), CREAM) : '');

const scales = l => l.map(([x, y]) => line([[x - 7, y - 6], [x - 6, y + 4], [x + 1, y + 8], [x + 8, y + 3], [x + 9, y - 6]], 3.6, { color: '#D2473F', taper: [.15, .15] })).join('');
const gill = q => line(q, 5, { color: '#B4354A', taper: [.1, .1] });
export const HAT = [-26, -238, 15, 132];
export function hat() {
  const F = fig(), H = frame(-10, -122, 4, 1.12, -1), h = p => H.pts(p);
  veil(F, 112, 14, -50, .98);
  F.part(C([[46, -168, 's'], [74, -198], [98, -198, 's'], [100, -174], [120, -162, 's'], [112, -138], [126, -118, 's'], [108, -98], [110, -76, 's'], [76, -62]]), { ...FIN, over: rays([[[62, -152], [80, -174], [90, -184]], [[72, -128], [94, -144], [110, -152]], [[76, -102], [96, -110], [116, -114]]]) });
  limb(F, [[-66, -74, 13], [-120, -108, 12], [-114, -186, 11]], -58, .94);
  const body = C([[6, -200], [50, -188], [80, -150], [92, -94], [90, -38], [70, 26, 'c'], [-62, 26, 'c'], [-90, -22], [-96, -70], [-100, -106], [-86, -146], [-60, -180], [-28, -197]]);
  F.part(body, { ...BODY, detail: dab(C([[-130, -62], [-84, -72], [-40, -58], [-4, -24], [8, 40], [-130, 40]]), CREAM) + blush(...h([[-38, 22]])[0], 16, 11, .85), over: line([[-66, -148], [-54, -174], [-28, -187]], 9, { color: '#fff', taper: [.5, .4], opacity: .85 }) + gill([[44, -140], [57, -112], [52, -82], [38, -66]]) + scales([[70, -88], [66, -58], [46, -40], [78, -32], [58, -14], [32, -14]]) });
  F.raw(face(h, -1, { look: [.15, .35], lid: [.4, .38], lr: 5, m: 'smile', brow: [6, 9] }));
  { const G = fig(); limb(G, [[72, -58, 12], [70, -28, 12], [38, -26, 10]], 184, .78, -1); F.raw(String(G)); }
  return at(14, 4, 0, .6, pondBack(262)) + clip('M-300-400H300V12H-300Z', String(F)) + at(14, 4, 0, .6, pondFront(262)) + line([[-150, -176], [-162, -196], [-160, -218]], 5, { taper: [.1, .1] }) + line([[-136, -262], [-126, -280], [-110, -290]], 5, { taper: [.1, .1] });
}
// ---------- the viewing: first only eyes, lips and fins over the rope, then he is up and nods. y 0 = the water line, the fins hang over the rope in front of it ----------
const back = F => F.part(C([[46, -168, 's'], [74, -198], [98, -198, 's'], [100, -174], [120, -162, 's'], [112, -138], [126, -118, 's'], [108, -98], [110, -76, 's'], [76, -62]]), { ...FIN, over: rays([[[62, -152], [80, -174], [90, -184]], [[72, -128], [94, -144], [110, -152]], [[76, -102], [96, -110], [116, -114]]]) });
export function look(i = 0) {
  const F = fig(), H = i ? frame(-16, -112, -9, 1.12, -1) : frame(-8, -40, 3, 1.16, -1), h = p => H.pts(p);
  if (!i) {
    veil(F, 132, 12, -62, .86);
    F.part(C([[52, -96, 's'], [78, -122], [100, -120, 's'], [102, -96], [122, -84, 's'], [112, -60], [126, -40, 's'], [100, -10], [70, 0]]), { ...FIN, over: rays([[[66, -82], [82, -100], [92, -108]], [[74, -56], [96, -70], [112, -76]], [[80, -26], [98, -34], [116, -38]]]) });
    F.part(C([[2, -124], [48, -112], [80, -78], [94, -28], [92, 26, 'c'], [-96, 26, 'c'], [-104, -16], [-94, -62], [-66, -100], [-32, -121]]), { ...BODY, detail: blush(...h([[-46, 18]])[0], 17, 11, .85), over: line([[-74, -72], [-58, -96], [-32, -110]], 9, { color: '#fff', taper: [.5, .4], opacity: .85 }) + gill([[50, -66], [62, -40], [56, -10]]) });
    F.raw(face(h, -1, { look: [.62, -.42], m: '', brow: [20, 15], sz: 1.1 }));
  } else {
    veil(F, 112, 14, -50, .98); back(F);
    F.part(C([[0, -196], [46, -186], [78, -150], [92, -94], [90, -38], [70, 26, 'c'], [-62, 26, 'c'], [-90, -22], [-98, -64], [-106, -98], [-94, -140], [-66, -174], [-34, -192]]), { ...BODY, detail: dab(C([[-130, -52], [-84, -62], [-40, -50], [-4, -18], [8, 40], [-130, 40]]), CREAM) + blush(...h([[-38, 22]])[0], 17, 12, .9), over: line([[-72, -140], [-60, -166], [-34, -181]], 9, { color: '#fff', taper: [.5, .4], opacity: .85 }) + gill([[42, -138], [56, -110], [50, -80], [36, -64]]) + scales([[70, -88], [66, -58], [46, -40], [78, -32], [58, -14], [32, -14]]) });
    F.raw(face(h, -1, { shut: true, m: 'smile', brow: [7, 9] }));
  }
  // fins over the rope
  const G = fig(); limb(G, i ? [[-70, -52, 12], [-118, -46, 12], [-138, -12, 11]] : [[-92, -10, 12], [-138, -34, 12], [-156, -12, 11]], 92, .8, 1); limb(G, i ? [[78, -58, 12], [66, -40, 12], [52, -12, 11]] : [[98, 6, 12], [94, -34, 12], [62, -38, 12], [54, -14, 11]], 88, .8, -1);
  const lips = i ? '' : new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C(h([[64, 10, 's'], [76, -4], [94, 0], [104, 13], [95, 22, 's'], [102, 34], [90, 47], [72, 44], [60, 30, 's']])), { fill: '#FF5B5E', shade: '#B3233F', glow: '#FFBDAE', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: W, over: line(h([[68, 20], [82, 22], [98, 22]]), 5, { taper: [.4, .4] }) + shine(...h([[84, 5]])[0], 5, 2.6, 0, .85) });
  return at(8, 4, 0, .6, pondBack(262)) + clip('M-300-400H300V12H-300Z', String(F)) + at(8, 4, 0, .6, pondFront(262)) + String(G) + String(lips)
    + (i ? [[[-148, -128], [-160, -110], [-158, -90]], [[-166, -140], [-182, -114], [-178, -86]]] : [[[-124, -112], [-140, -126]], [[-138, -86], [-158, -90]]]).map(q => line(q, 5, { taper: [.1, .1] })).join('');
}

// ---------- on the planks: he walks on the two halves of his tail. y 0 = the ground, he goes to the LEFT ----------
const bowler = (x, y, rot, s = 1) => { const N = { fill: '#5468C4', shade: '#25265C', shadeOp: .8, glow: '#B4C6FF', sx: 8, sy: 9, lx: 6, ly: 6, blur: 6, w: W };
  return at(x, y, rot, s, String(new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C([[-46, 0, 's'], [-50, -30], [-30, -58], [2, -65], [34, -55], [48, -26], [47, 0, 's']]), { ...N, over: line([[-36, -30], [-28, -46], [-12, -54]], 7, { color: '#fff', taper: [.4, .4], opacity: .9 }) })
    .part(C([[-49, -20, 's'], [0, -13], [49, -19, 's'], [48, 0, 's'], [0, 6], [-48, 0, 's']]), { fill: '#FFF1CC', shade: '#D9A05E', sx: 4, sy: 4, blur: 2, w: 3.6 })
    .part(C([[-76, -12, 's'], [-52, -1], [0, 4], [54, -2], [78, -14, 's'], [72, 5], [42, 16], [0, 19], [-44, 16], [-70, 7]]), { ...N, sx: 5, sy: 6, lx: 4, ly: 4, blur: 4 }))); };
const foot = (F, x, y, rot, s = 1) => { const G = new Fig({ contour: 3, dx: 0, dy: 0 }); G.part(C([[10, -11, 's'], [15, 4], [8, 16, 's'], [-28, 18], [-60, 17, 's'], [-56, 8], [-72, 1, 's'], [-54, -7], [-22, -13]]), { ...FIN, over: rays([[[-2, 0], [-28, 0], [-56, 2]], [[-4, 8], [-28, 11], [-48, 13]]]) }); F.sub(G, { x, y, rot, s }); };
const weedPot = (x, y, rot, s = 1) => { const F = fig(), G = { fill: '#3FA66B', shade: '#176046', glow: '#B4EBA6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: W };
  F.part(tube([[-10, -34, 7], [-24, -66, 8], [-10, -96, 8], [-26, -128, 3]]).d, G).part(tube([[12, -34, 7], [24, -58, 8], [14, -82, 7], [26, -104, 3]]).d, G);
  F.part(C([[-26, -30, 's'], [26, -30, 's'], [20, 14, 's'], [0, 18], [-20, 14, 's']]), { fill: '#FFF1CC', shade: '#C98B5A', glow: '#fff', sx: 6, sy: 7, lx: 4, ly: 4, blur: 4, w: W, detail: '<path d="M-40 -12Q0 -2 40 -12V0Q0 10 -40 0Z" fill="#35C0CE"/>' }).part(C([[-32, -42, 's'], [0, -38], [32, -42, 's'], [33, -28], [0, -22], [-33, -28]]), { fill: '#FFF1CC', shade: '#C98B5A', sx: 4, sy: 4, blur: 3, w: W });
  return at(x, y, rot, s, String(F)); };
const torso = (F, rot, y, f) => { const U = fig(), H = frame(-12, -112, f.tip ?? 3, 1.12, -1), h = p => H.pts(p), T = b => `<g transform="translate(0 ${y}) rotate(${rot})">${b}</g>`; back(U);
  U.part(C([[2, -196], [48, -186], [80, -150], [94, -94], [88, -34], [54, 8], [4, 20], [-46, 10], [-82, -22], [-98, -66], [-104, -100], [-92, -142], [-64, -176], [-30, -194]]), { ...BODY, detail: dab(C([[-130, -52], [-84, -62], [-40, -50], [-6, -22], [14, 40], [-130, 40]]), CREAM) + blush(...h([[-38, 22]])[0], 17, 12, f.shut ? 1 : .85), over: line([[-70, -142], [-58, -168], [-32, -182]], 9, { color: '#fff', taper: [.5, .4], opacity: .85 }) + gill([[42, -138], [56, -110], [50, -80], [36, -64]]) + scales([[70, -88], [66, -58], [46, -40], [72, -30], [50, -10]]) });
  F.sub(U, { x: 0, y, rot }); return T(face(h, -1, f) + bowler(...f.hat)); };
const shank = (F, sp) => F.part(tube(sp).d, { ...BODY, sx: 4, sy: 5, lx: 3, ly: 3, blur: 3 });
export function move(i = 0) {
  const F = fig(), y = i ? -80 : -68;
  if (i) { shank(F, [[12, y + 6, 17], [18, -48, 13], [16, -20, 11]]); foot(F, 16, -17, 0); shank(F, [[-18, y + 4, 17], [-52, y - 2, 14], [-64, -56, 11]]); foot(F, -64, -52, -10); }
  else { shank(F, [[26, y + 4, 17], [58, -58, 14], [82, -52, 11]]); foot(F, 84, -48, -42); shank(F, [[-24, y + 4, 17], [-56, -50, 13], [-82, -28, 11]]); foot(F, -84, -24, 20); }
  const f = torso(F, i ? 5 : 8, y, { look: [.55, .1], lid: [.34, .32], lr: 5, m: 'smile', brow: 0, hat: [-4, -186, -7, .98] });
  F.raw(f);
  const A = fig(), S = fig(), pot = i ? [-138, y - 34, -4] : [-138, y - 24, 6], c = i ? [104, y - 4, -4] : [122, y - 8, 12];
  limb(A, [[-70, y - 66, 13], [-94, y - 24, 12], [-112, y - 10 + (i ? -10 : 0), 11]], 182, .82, 1);
  S.raw(at(c[0], c[1], c[2], .92, suitcase())); { const r = c[2] * D, hx = c[0] + 50 * Math.sin(r), hy = c[1] - 50 * Math.cos(r); limb(S, [[58, y - 96, 13], [hx - 2, y - 92, 12], [hx, hy - 26, 11]], 92, .66, 1); }
  return String(F) + weedPot(...pot, 1) + String(A) + String(S) + (i ? '' : [[[150, -14], [176, -20]], [[146, -34], [164, -42]]].map(q => line(q, 5, { taper: [.1, .1] })).join(''));
}
export function huff() {
  const F = fig(), y = -72, G = { fill: '#3FA66B', shade: '#176046', glow: '#B4EBA6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: W };
  shank(F, [[20, y + 6, 17], [32, -44, 13], [30, -20, 11]]); foot(F, 30, -17, 0); shank(F, [[-20, y + 4, 17], [-62, y + 2, 14], [-84, -56, 11]]); foot(F, -86, -52, 26);
  limb(F, [[-60, y - 74, 13], [-126, y - 58, 12], [-140, y - 104, 11]], -72, .88);
  F.raw(torso(F, 13, y, { shut: true, m: 'huff', brow: 'cross', tip: 9, hat: [16, -188, 14, .98] }));
  const S = fig(); S.part(tube([[96, y - 40, 9], [130, y - 30, 9], [142, y - 4, 8], [160, y + 12, 3]]).d, G).part(tube([[98, y - 26, 8], [118, y - 8, 8], [116, y + 14, 3]]).d, G);
  S.raw(at(44, y - 34, -7, .92, suitcase())); limb(S, [[84, y - 92, 14], [112, y - 62, 13], [84, y - 34, 11]], 176, .82, -1);
  return String(F) + String(S) + [[[128, -330], [146, -352]], [[152, -298], [178, -308]], [[156, -262], [182, -258]]].map(q => line(q, 5.5, { taper: [.1, .1] })).join('');
}
export const sheet2 = () => svg(1700, 840, '<rect width="1700" height="840" fill="#8FC9D2"/>', at(260, 330, 0, 1.2, look(0)), at(760, 330, 0, 1.2, look(1)), at(260, 810, 0, 1.2, move(0)), at(760, 810, 0, 1.2, move(1)), at(1260, 810, 0, 1.2, huff()), at(1260, 400, 0, 1.2, hat()));
export default () => svg(760, 420, '<rect width="760" height="420" fill="#4EC6CC"/>', at(250, 330, 0, 1, hat()));
