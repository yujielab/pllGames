// Captain Keel as the rival chef. Drawn facing LEFT on the construction of keel_parts.mjs.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, flipLight } from './toon.mjs';
import { headFig, foot, fur, cream, navy, white, FUR } from './keel_parts.mjs';
import { gl, trophyHand } from './win_parts.mjs';
import { drop, littleFish, ladlePuddle, fishSign, floatLine, sunk } from './props.mjs';
import { grab } from '../../lib/hands.mjs';
import { ladle } from '../keel/props.mjs';
import { burger } from './food_burger.mjs';
const APR = '#FFF1D4', APR_S = '#D9A873', STR = '#D9611F', CRE = '#FFF3DA', TIE = { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 4.5 };
const apr = (o = {}) => ({ fill: APR, shade: APR_S, shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 16, blur: 11, w: 5.5, ...o });
const fold = (p, w = 6) => line(p, w, { color: '#C9955C' }), hem = p => line(p, 3, { color: '#C9955C', taper: [1, 1] });
export const pocket = (x, y, rot, s) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#23B0B8', shade: '#0E6C84', glow: '#A6F0E6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5.4,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#C9F6F0" stroke-width="3" stroke-dasharray="8 6"/>` + `<path d="${C([[-44, 8], [-24, -14], [4, -14], [24, 2, 's'], [42, -16, 'c'], [38, 6], [44, 28, 'c'], [24, 12, 's'], [4, 28], [-24, 28]])}" fill="#FFFDF6" stroke="${INK}" stroke-width="4.4" stroke-linejoin="round"/><circle cx="-22" cy="3" r="4" fill="${INK}"/>` }) + `</g>`;
// pushed-up navy sleeve that ends in a fat roll; the ginger forearm comes out of it
function pushedSleeve(F, spine, { a = .06, b = .1 } = {}) {
  const t = tube(spine, { cap0: 1, cap1: .2 }), side = (k, q) => Array.from({ length: 31 }, (_, i) => t.at(q + (1 - q) * i / 30)[k]);
  F.part(t.d, { ...navy, sx: 11, sy: 13, blur: 8, w: 5.5, ink: 'M' + [...side('l', a), ...t.cross(1, 10), ...side('r', b).reverse()].map(q => q.map(v => v.toFixed(1)).join(',')).join('L'),
    over: `<path d="${t.band(.62, .72, 9)}" fill="#FFC93C" stroke="${INK}" stroke-width="4"/>` });
  const e = t.at(.98), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 15, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 15];
  F.part(tube([[...e.l, 15], [...m, 17], [...e.r, 15]]).d, { ...navy, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3, w: 5 });
}
function foreArm(F, spine) { const t = tube(spine); F.part(t.d, { ...fur, sx: 9, sy: 11, blur: 7, w: 5.5, detail: [.36, .5, .64].map(q => dab(t.band(q, q + .06, 9), STR)).join('') }); return t; }
const tailTip = (t, from = .8) => Array.from({ length: 12 }, (_, i) => dab(t.band(from + i * (1 - from) / 12, from + (i + 1.7) * (1 - from) / 12, 10), CRE)).join('');

// He faces left here and is mirrored later. The OUTER arm (near, on the left in the picture) lifts the trophy free against the sky; the inner one is on the hip with the ladle shouldered like a rifle, so that nothing of him reaches over to the score board.
//   u = the upper body as a whole; cup = trophy hand [x, y, turn] in the finished pose; hip = wrist and turn of the fist, last number = how far the ladle leans outwards in the finished pose
// Four frames of the dance: 0 up on the near toe, far knee high; 1 squash; 2 up on the far toe, near heel kicked out behind; 3 squash
const DANCE = [
  { u: { x: 4, y: -46, rot: 3 }, tail: [[70, -260, 24], [170, -200, 24], [280, -190, 24], [352, -240, 25], [366, -330, 26], [420, -384, 27], [470, -350, 25], [462, -300, 19]],
    n: [[70, -250, 58], [92, -170, 46], [78, -110, 33]], nf: [82, -50, -25], f: [[-20, -250, 60], [-138, -284, 52], [-194, -246, 42], [-182, -176, 32]], ff: [-182, -92, 12],
    cup: [408, -706, -5], hip: [-206, -262, 62, -21],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [124, -220], [146, -160, 'c'], [80, -140], [4, -132], [-66, -132], [-136, -146], [-196, -176], [-272, -222, 'c'], [-264, -274], [-242, -308, 'c']], hem: [[-258, -234], [-192, -194], [-130, -164], [-64, -150], [4, -150], [80, -156], [134, -174]], folds: [[[-160, -262], [-186, -230], [-220, -214]], [[60, -270], [74, -226], [98, -188]]], pk: [-46, -202, 4], head: { x: -28, y: -588, rot: -6 }, act: {} },
  { u: { x: 10, y: 6, rot: 1 }, tail: [[70, -230, 24], [182, -170, 24], [290, -158, 24], [366, -200, 25], [382, -278, 26], [432, -326, 27], [478, -292, 25], [470, -244, 19]],
    n: [[74, -220, 62], [150, -146, 48], [116, -88, 34]], nf: [122, -4, 0], f: [[-40, -220, 62], [-158, -160, 48], [-134, -92, 34]], ff: [-134, -2, 3],
    cup: [410, -616, 3], hip: [-208, -250, 60, -20],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [150, -240], [206, -194, 'c'], [150, -158], [66, -148], [-10, -128], [-84, -142], [-158, -140], [-256, -172, 'c'], [-240, -232]], hem: [[-240, -186], [-156, -160], [-82, -162], [-8, -148], [68, -168], [148, -178], [190, -198]], folds: [[[-160, -262], [-184, -224], [-204, -198]], [[60, -270], [92, -232], [130, -206]]], pk: [-34, -200, 1], head: { x: 12, y: -574, rot: -2 }, act: { open: 1, ear: [-14, 14], wsk: 16, hat: { y: -14 }, brow: -8 } },
  { u: { x: 16, y: -46, rot: -4 }, tail: [[70, -270, 24], [190, -276, 24], [300, -276, 24], [372, -326, 25], [384, -410, 26], [434, -462, 27], [484, -432, 25], [478, -382, 19]],
    n: [[70, -240, 60], [164, -196, 50], [234, -158, 40], [290, -146, 31]], nf: [352, -146, -78], f: [[-52, -250, 62], [-84, -170, 47], [-62, -112, 33]], ff: [-58, -50, -25], swap: 1,
    cup: [392, -724, 5], hip: [-206, -264, 66, -20],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [164, -276], [246, -250, 'c'], [214, -196], [130, -168], [50, -140], [-26, -134], [-100, -150], [-172, -146], [-244, -176, 'c'], [-228, -232]], hem: [[-232, -190], [-170, -166], [-98, -170], [-24, -154], [52, -160], [136, -190], [218, -222]], folds: [[[-160, -262], [-178, -224], [-196, -196]], [[60, -270], [102, -238], [150, -222]]], pk: [-26, -200, -2], head: { x: 30, y: -590, rot: -3 }, act: { ear: [6, -5], wsk: -6, hat: { y: 2, rot: -2 } } },
  { u: { x: 10, y: 6, rot: -1 }, tail: [[70, -230, 24], [170, -180, 24], [276, -176, 24], [350, -230, 25], [364, -316, 26], [414, -376, 27], [466, -346, 25], [462, -296, 19]],
    cup: [408, -626, -3], hip: [-208, -252, 60, -19],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [130, -226], [170, -168, 'c'], [92, -148], [16, -130], [-58, -144], [-132, -138], [-206, -164], [-278, -196, 'c'], [-248, -246]], hem: [[-262, -206], [-204, -184], [-132, -158], [-58, -164], [16, -150], [90, -168], [156, -182]], folds: [[[-160, -262], [-190, -228], [-216, -210]], [[60, -270], [80, -228], [108, -194]]], pk: [-38, -200, 3], head: { x: 20, y: -574, rot: 0 }, act: { open: 1, ear: [-10, 10], wsk: 10, hat: { y: -10 }, brow: -6 } }];
for (const k of ['n', 'nf', 'f', 'ff']) DANCE[3][k] = DANCE[1][k];
export function keelWinFig({ fx = true, f = 0 } = {}) {
  const Z = DANCE[f], G = new Fig({ contour: 4.5 }), U = Z.u; let F = G;
  const q = -U.rot * Math.PI / 180, un = (x, y) => [(x - U.x) * Math.cos(q) - (y - U.y) * Math.sin(q), (x - U.x) * Math.sin(q) + (y - U.y) * Math.cos(q)], [cx, cy] = un(Z.cup[0], Z.cup[1]);
  const tail = tube(Z.tail, { cap0: 0 }), tip = Z.tail.at(-1);
  F.part(tail.d, { ...fur, sx: 10, sy: 12, blur: 8, w: 5.5, detail: [.22, .34, .46, .58].map(q => dab(tail.band(q, q + .05, 12), STR)).join('') + tailTip(tail, .74) + dab(ellipse(tip[0], tip[1] + 8, 24, 26), CRE) });
  // support leg first, the lifted one comes after the coat
  const lN = tube(Z.n), lF = tube(Z.f);
  const nearLeg = () => { G.part(lN.d, { ...fur, sx: 12, sy: 8, detail: dab(lN.band(.55, .7, 10), STR) }); foot(G, ...Z.nf, .98); }, farLeg = () => { G.part(lF.d, { ...fur, sx: 12, sy: 10, detail: dab(lF.band(.72, .82, 10), STR) }); foot(G, ...Z.ff, .98); };
  if (f % 2) { farLeg(); nearLeg(); } else if (Z.swap) { nearLeg(); farLeg(); } else nearLeg();
  // upper body
  F = new Fig({ contour: 4.5 });
  // far arm: only the sleeve, forearm and fist lie in front of the coat
  pushedSleeve(F, [[-52, -424, 40], [-128, -412, 45], [-206, -366, 45]]);
  G.sub(F, U); F = new Fig({ contour: 4.5 });
  const coat = C([[10, -490], [-44, -440], [-112, -372], [-184, -296], [-214, -228], [-206, -172], [-214, -128, 's'], [-100, -112], [20, -116], [150, -140, 's'], [112, -200], [92, -260], [112, -340], [156, -410], [166, -462], [120, -500]]);
  F.part(coat, { ...navy, sx: 26, sy: 20, blur: 14, lx: 14, ly: 14, w: 5.5 });
  F.raw(cel(C([[-66, -480], [90, -480], [60, -430], [20, -384], [-54, -330, 'c'], [-86, -380], [-90, -430]]), { ...cream, sx: 8, sy: 10, blur: 7, w: 5 }));
  F.raw(cel(C([[-66, -474], [-104, -420], [-142, -388, 'c'], [-112, -350], [-54, -318, 'c'], [-80, -370], [-84, -420]]), { ...navy, sx: 6, sy: 8, blur: 5, w: 5 }));
  F.raw(cel(C([[90, -480], [120, -440], [86, -396], [98, -374, 'c'], [36, -338], [-56, -316, 'c'], [-8, -368], [34, -420]]), { ...navy, sx: 10, sy: 10, blur: 6, w: 5 }));
  G.sub(F, U);
  if (!(f % 2) && !Z.swap) farLeg();
  F = new Fig({ contour: 4.5 });
  // apron skirt flies up over the knee
  F.part(C(Z.skirt), apr({ over: hem(Z.hem) + Z.folds.map(p => fold(p)).join('') }));
  for (const q of [[[-92, -372, 11], [-104, -416, 11], [-76, -470, 11]], [[22, -378, 11], [52, -424, 11], [58, -480, 11]]]) F.part(tube(q).d, { fill: '#FFDDA2', shade: APR_S, sx: 3, sy: 3, blur: 2, w: 4.5, contour: 0 });
  F.part(C([[-104, -386, 'c'], [-40, -376], [34, -392, 'c'], [66, -340], [96, -288, 'c'], [-60, -240], [-200, -276, 'c'], [-152, -326]]), apr({ over: hem([[-96, -370], [-40, -360], [28, -374]]) }));
  F.part(tube([[-206, -284, 10], [-140, -256, 12], [-50, -246, 13], [50, -268, 12], [112, -298, 10]], { cap0: .5, cap1: .5 }).d, TIE);
  F.raw(pocket(...Z.pk, .72));
  // near arm lifts the burger
  foreArm(F, [[190, -392, 36], [276, -394, 35], [(276 + cx) / 2 + 34, -430, 34], [cx + 10, -430 + (cy + 430) * .42, 32], [cx, cy + 16, 30]]);
  F.sub(trophyHand0(), { x: cx, y: cy, rot: Z.cup[2] - U.rot });
  pushedSleeve(F, [[118, -424, 42], [184, -386, 46], [246, -388, 46]]);
  // fist on the hip, the ladle over the shoulder
  const [hx, hy, hr, lean] = Z.hip;
  foreArm(F, [[-200, -366, 34], [-248, -330, 34], [-262, -286, 33], [-240, -258, 31], [hx, hy, 30]]);
  F.sub(headFig('melting', { hearts: false, ...Z.act }), Z.head);
  F.sub(grab(back(() => ladle({ len: 172, end: 62, bowl: .74 }).toString()), { tilt: lean + 90 - hr - U.rot, handle: null, k: 1 / HAND }), { x: hx, y: hy, rot: hr, s: HAND });
  G.sub(F, U);
  return (fx ? [[-146, -258, -184, -296], [4, -292, 8, -356], [144, -262, 176, -298]].map(([a, b, c, d]) => line([[Z.cup[0] + a, Z.cup[1] + b], [Z.cup[0] + (a + c) / 2 + 2, Z.cup[1] + (b + d) / 2], [Z.cup[0] + c, Z.cup[1] + d]], 9, { taper: [.2, .2] })).join('') : '') + G.toString();
}
// the trophy hand, thumb on the side of the head. back() = turned round once more, because the whole figure is mirrored later: burger and ladle keep their light
const HAND = 1.08;
const back = fn => `<g transform="scale(-1 1)">${flipLight(fn)}</g>`;
function trophyHand0() { const A = new Fig(); trophyHand(A, 0, 0, 0, 1, back(() => burger(236))); return A; }
export function mirrored(draw) { const A = new Fig(), B = new Fig(); flipLight(() => { draw(A); }); return B.sub(A, { sx: -1, sy: 1 }); }

// Sitting on his own carved shop sign, soaked. Water line at y = 0, about 710 wide and 700 high, faces LEFT.
// raft: false = only the cat, for any seat (seat at about 20, -84), 420 units wide in the picture; f = 0 | 1 the two frames: he sulks, he shuts his eye and shivers
export function keelLoseFig({ water = true, raft = true, f = 0 } = {}) {
  const X = raft ? 0 : 1, sh = f * 4;
  const G = new Fig({ contour: 4.5 }), S = new Fig({ contour: 4.5 });
  if (raft) { fishSign(S); G.sub(S, { x: 6, y: 10, rot: -2 }); }
  let F = new Fig({ contour: 4.5 });
  // limp tail over the edge, tip in the sea
  const tail = tube(raft ? [[110, -120, 24], [172, -92, 24], [222, -96, 25], [254, -72, 26], [264, -20, 27], [258, 30, 24]] : [[120, -150, 24], [190, -126, 24], [238, -98, 24], [214, -66, 24], [150, -62, 24], [92, -66 - f * 10, 24], [44, -58 - f * 26, 20]], { cap0: 0 });
  const drawTail = () => F.part(tail.d, { ...fur, sx: 10, sy: 12, blur: 8, w: 5.5, detail: [.2, .34, .48].map(q => dab(tail.band(q, q + .06, 12), STR)).join('') + tailTip(tail, X ? .8 : .68) }); if (raft) drawTail();
  
  const LD = new Fig({ contour: 4.5 }); if (raft) { ladlePuddle(LD, 212, -108, 4, .92); G.sub(LD); }
  // legs stuck out, toes up
  const lF = tube(raft ? [[-20, -160, 46], [-110, -190, 42], [-204, -186, 32]] : [[-20, -160, 46], [-96, -186, 42], [-166, -180, 32]]), lN = tube(raft ? [[60, -130, 50], [-60, -134, 46], [-150, -118, 34]] : [[60, -130, 50], [-50, -136, 46], [-122, -122, 34]]);
  F.part(lF.d, { ...fur, sx: 10, sy: 12, detail: dab(lF.band(.7, .82, 10), STR) }); foot(F, -286 + X * 40, -176 + X * 4, 66 - f * 5, .95);
  // coat, sat down in a heap
  F.part(C([[20, -410], [-60, -376], [-128, -310], [-166, -226], [-150, -140], [-60, -92], [60, -84], [176, -86], [206, -130], [196, -220], [178, -310], [130, -390]]), { ...navy, sx: 24, sy: 20, blur: 14, lx: 14, ly: 14, w: 5.5 });
  F.part(lN.d, { ...fur, sx: 10, sy: 12, detail: dab(lN.band(.72, .84, 10), STR) }); foot(F, -232 + X * 30, -98 - X * 2, 82 + f * 4, 1);
  // apron: bib and a wet lap
  F.part(C([[-120, -198, 'c'], [0, -182], [104, -200, 'c'], [128, -150], [138, -96, 'c'], [80, -82], [10, -84], [-60, -74], [-134, -84, 'c'], [-140, -140]]), apr({ sx: 12, over: hem([[-128, -98], [-60, -90], [10, -100], [80, -98], [130, -110]]) + fold([[-60, -178], [-74, -140], [-66, -112]]) + fold([[84, -176], [94, -140], [90, -116]]) }));
  for (const q of [[[-82, -328, 11], [-92, -366, 11], [-70, -420, 11]], [[56, -332, 11], [80, -372, 11], [78, -420, 11]]]) F.part(tube(q).d, { fill: '#FFDDA2', shade: APR_S, sx: 3, sy: 3, blur: 2, w: 4.5, contour: 0 });
  F.part(C([[-96, -340, 'c'], [-20, -330], [70, -346, 'c'], [96, -260], [104, -194, 'c'], [0, -176], [-122, -192, 'c'], [-120, -270]]), apr({}));
  F.raw(pocket(-8, -134, 2, .66)); if (X) drawTail();
  // far arm: upper arm down, forearm vanishes behind the near one
  pushedSleeve(F, [[-88, -350, 44], [-154, -314, 48], [-178, -250, 48]]);
  foreArm(F, [[-176, -236, 36], [-90, -206, 35], [20, -224, 34], [96, -268, 32]]);
  // near arm across the chest, its glove lies on the far sleeve
  foreArm(F, [[186, -226, 38], [120, -188, 37], [20, -196, 36], [-62, -236, 34]]);
  pushedSleeve(F, [[128, -360, 44], [184, -308, 48], [194, -246, 48]]);
  gloveOver(F, -74, -254); fingersPeek(F, 150, -300);
  // head
  F.sub(headFig('wet', f ? { blink: 1, ear: [10, -10], wsk: -7, brow: 7, hat: { y: 5, rot: -2 } } : {}), { x: 30, y: -462 + f * 9, rot: -3 - f * 2 });
  G.sub(F, { rot: -1, y: 6 });
  const H = new Fig({ contour: 4 }); littleFish(H, 34, -690 - f * 8, -8 + f * 24, 1);
  const drops = (raft ? [[-196, -430, 0, .8], [-176, -300, 0, .7], [240, -330, 0, .85], [-352, -196, 0, .6], [222, -470, 14, .7], [-110, -610, -14, .7]] : f ? [[-196, -352, 0, .85], [-186, -470, -8, .6], [236, -270, 0, .7], [222, -452, 10, .8], [-150, -596, -24, .6], [196, -640, 24, .6]] : [[-202, -430, 0, .75], [-196, -276, 0, .7], [238, -350, 0, .85], [220, -500, 14, .65], [-130, -596, -14, .75]]).map(q => drop(...q)).join('');
  return (raft ? sunk(8, G) : G) + H + drops + (water ? at(0, 4, 0, 1, floatLine(880)) : '');
}
// glove at the end of a forearm that comes from the right: back of the hand, three fingers hooked over the sleeve, thumb up
export function gloveOver(F, x, y, rot = 24, s = .92) {
  const H = new Fig({ contour: 4 }), f = q => H.part(tube(q).d, gl({ sx: 5, sy: 7, blur: 4 }));
  f([[-44, -40, 18], [-58, -76, 19], [-46, -104, 17]]);
  f([[-70, 22, 17], [-104, 26, 19], [-126, 48, 17]]); f([[-78, 4, 18], [-118, 0, 20], [-146, 20, 18]]); f([[-74, -18, 18], [-116, -30, 20], [-148, -16, 18]]);
  const palm = [[2, -34], [-30, -50], [-72, -44], [-96, -18], [-92, 18], [-66, 40], [-24, 42], [4, 30]];
  H.edge(C(palm)); H.raw(cel(C(palm), gl({ w: 0 })), `<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="${C([[2, -34], [-22, -48]], false)}"/><path d="${C([[-66, 41], [-24, 42], [4, 30]], false)}"/></g>`,
    ...[[[-34, -24], [-52, -28], [-70, -24]], [[-32, -6], [-52, -8], [-74, -4]], [[-34, 12], [-52, 14], [-70, 18]]].map(q => line(q, 5, { color: '#6F79AC', taper: [.2, .2] })));
  H.part(tube([[8, -40, 17], [14, 0, 20], [8, 36, 17]]).d, gl({ sx: 5, sy: 6, blur: 4 }));
  F.sub(H, { x, y, rot, s });
}
// the other hand: only the finger ends come out over the near sleeve
export function fingersPeek(F, x, y) {
  const H = new Fig({ contour: 4 });
  for (const [a, b, r] of [[-2, 40, 8], [2, 8, 2], [0, -24, -6]]) H.part(tube([[a - 34, b, 17], [a, b - 4, 19], [a + 26, b + 4, 17]]).d, gl({ sx: 5, sy: 7, blur: 4 }));
  F.sub(H, { x, y, rot: 12, s: .9 });
}
export default () => svg(2200, 1150, `<rect width="2200" height="1150" fill="#BFE8EA"/>`, g({ x: 560, y: 1080 }, keelWinFig()), g({ x: 1620, y: 980 }, keelLoseFig()));
// ---------- where a burger topping lies (marks of the sprites, see toon/result/cast.mjs for the sizes): [x, y, tilt, width]
const spin = ([x, y], a) => { const r = a * Math.PI / 180, c = Math.cos(r), n = Math.sin(r); return [x * c - y * n, x * n + y * c]; };
const placed = ([x, y], T) => { const [a, b] = spin([x, y], T.rot || 0); return [a + (T.x || 0), b + (T.y || 0)]; };
export const winCrown = f => { const Z = DANCE[f], [x, y] = placed(placed([5, -114], Z.head), Z.u), s = .86 * .83; return [Math.round(-x * s + 8.3), Math.round(y * s), -(Z.head.rot + Z.u.rot), Math.round(236 * s)]; };
export const loseCrown = f => { const [x, y] = placed(placed([5, -112], { x: 30, y: -462 + f * 9, rot: -3 - f * 2 }), { y: 6, rot: -1 }), s = .84 * .87; return [Math.round(x * s - 7), Math.round(y * s + 57.4), -4 - f * 2, Math.round(236 * s)]; };
