// Captain Keel as the rival chef. Drawn facing LEFT on the construction of keel_parts.mjs.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, flipLight } from './toon.mjs';
import { headFig, foot, fur, cream, navy, white, FUR } from './keel_parts.mjs';
import { gl, fist, trophyHand, arcs } from './win_parts.mjs';
import { drop, littleFish, ladleUp, ladlePuddle, fishSign, floatLine, sunk } from './props.mjs';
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

// Four frames of the dance (he faces left here): 0 up on the near toe, far knee high; 1 squash; 2 up on the far toe, near heel kicked out behind; 3 squash
const DANCE = [
  { u: { x: 14, y: -46, rot: 5 }, tail: [[70, -260, 24], [170, -200, 24], [280, -190, 24], [352, -240, 25], [366, -330, 26], [420, -384, 27], [470, -350, 25], [462, -300, 19]],
    n: [[70, -250, 58], [92, -170, 46], [78, -110, 33]], nf: [82, -50, -25], f: [[-20, -250, 60], [-150, -286, 52], [-216, -246, 42], [-206, -176, 32]], ff: [-206, -92, 12],
    far: [[-226, -416, 35], [-292, -480, 34], [-306, -580, 32], [-284, -660, 30]], cup: [-286, -676, 8], near: [[276, -392, 35], [338, -446, 34], [342, -540, 32], [318, -606, 30]], fist: [306, -664, -14, -1],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [124, -220], [146, -160, 'c'], [80, -140], [4, -132], [-66, -132], [-136, -146], [-204, -176], [-292, -226, 'c'], [-280, -280], [-250, -310, 'c']], hem: [[-276, -238], [-200, -194], [-130, -164], [-64, -150], [4, -150], [80, -156], [134, -174]], folds: [[[-160, -262], [-186, -230], [-220, -214]], [[60, -270], [74, -226], [98, -188]]], pk: [-74, -202, 4], head: { x: 56, y: -586, rot: 9 }, act: {} },
  { u: { x: 10, y: 6, rot: 1 }, tail: [[70, -230, 24], [176, -190, 24], [276, -210, 24], [330, -280, 25], [324, -366, 26], [362, -430, 27], [416, -410, 25], [418, -358, 19]],
    n: [[74, -220, 62], [150, -146, 48], [116, -88, 34]], nf: [122, -4, 0], f: [[-40, -220, 62], [-158, -160, 48], [-134, -92, 34]], ff: [-134, -2, 3],
    far: [[-230, -396, 35], [-306, -436, 34], [-344, -526, 32], [-324, -600, 30]], cup: [-326, -616, 3], near: [[280, -374, 35], [350, -416, 34], [370, -506, 32], [352, -574, 30]], fist: [342, -632, -8, 16],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [150, -240], [206, -194, 'c'], [150, -158], [66, -148], [-10, -128], [-84, -142], [-158, -140], [-256, -172, 'c'], [-240, -232]], hem: [[-240, -186], [-156, -160], [-82, -162], [-8, -148], [68, -168], [148, -178], [190, -198]], folds: [[[-160, -262], [-184, -224], [-204, -198]], [[60, -270], [92, -232], [130, -206]]], pk: [-64, -200, 1], head: { x: 50, y: -572, rot: 2 }, act: { open: 1, ear: [-14, 14], wsk: 16, hat: { y: -14 }, brow: -8 } },
  { u: { x: 0, y: -46, rot: -6 }, tail: [[70, -270, 24], [190, -276, 24], [300, -276, 24], [372, -326, 25], [384, -410, 26], [434, -462, 27], [484, -432, 25], [478, -382, 19]],
    n: [[70, -240, 60], [164, -196, 50], [234, -158, 40], [290, -146, 31]], nf: [352, -146, -78], f: [[-52, -250, 62], [-84, -170, 47], [-62, -112, 33]], ff: [-58, -50, -25], swap: 1,
    far: [[-222, -424, 35], [-270, -496, 34], [-270, -596, 32], [-242, -676, 30]], cup: [-242, -692, 0], near: [[272, -400, 35], [326, -466, 34], [316, -556, 32], [284, -616, 30]], fist: [272, -674, -18, -24],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [164, -276], [246, -250, 'c'], [214, -196], [130, -168], [50, -140], [-26, -134], [-100, -150], [-172, -146], [-244, -176, 'c'], [-228, -232]], hem: [[-232, -190], [-170, -166], [-98, -170], [-24, -154], [52, -160], [136, -190], [218, -222]], folds: [[[-160, -262], [-178, -224], [-196, -196]], [[60, -270], [102, -238], [150, -222]]], pk: [-60, -200, -2], head: { x: 58, y: -588, rot: -3 }, act: { ear: [6, -5], wsk: -6, hat: { y: 2, rot: -2 } } },
  { u: { x: 10, y: 6, rot: 3 }, tail: [[70, -230, 24], [170, -180, 24], [276, -176, 24], [350, -230, 25], [364, -316, 26], [414, -376, 27], [466, -346, 25], [462, -296, 19]],
    far: [[-230, -400, 35], [-302, -446, 34], [-334, -540, 32], [-312, -614, 30]], cup: [-314, -630, 6], near: [[280, -378, 35], [348, -424, 34], [362, -516, 32], [342, -584, 30]], fist: [332, -642, -10, 4],
    skirt: [[-198, -280, 'c'], [-60, -252], [100, -292, 'c'], [130, -226], [170, -168, 'c'], [92, -148], [16, -130], [-58, -144], [-132, -138], [-206, -164], [-278, -196, 'c'], [-248, -246]], hem: [[-262, -206], [-204, -184], [-132, -158], [-58, -164], [16, -150], [90, -168], [156, -182]], folds: [[[-160, -262], [-190, -228], [-216, -210]], [[60, -270], [80, -228], [108, -194]]], pk: [-70, -200, 3], head: { x: 52, y: -572, rot: 5 }, act: { open: 1, ear: [-10, 10], wsk: 10, hat: { y: -10 }, brow: -6 } }];
for (const k of ['n', 'nf', 'f', 'ff']) DANCE[3][k] = DANCE[1][k];
export function keelWinFig({ fx = true, f = 0 } = {}) {
  const Z = DANCE[f], G = new Fig({ contour: 4.5 }), U = Z.u; let F = G;
  const tail = tube(Z.tail, { cap0: 0 }), tip = Z.tail.at(-1);
  F.part(tail.d, { ...fur, sx: 10, sy: 12, blur: 8, w: 5.5, detail: [.22, .34, .46, .58].map(q => dab(tail.band(q, q + .05, 12), STR)).join('') + tailTip(tail, .74) + dab(ellipse(tip[0], tip[1] + 8, 24, 26), CRE) });
  // support leg first, the lifted one comes after the coat
  const lN = tube(Z.n), lF = tube(Z.f);
  const nearLeg = () => { G.part(lN.d, { ...fur, sx: 12, sy: 8, detail: dab(lN.band(.55, .7, 10), STR) }); foot(G, ...Z.nf, .98); }, farLeg = () => { G.part(lF.d, { ...fur, sx: 12, sy: 10, detail: dab(lF.band(.72, .82, 10), STR) }); foot(G, ...Z.ff, .98); };
  if (f % 2) { farLeg(); nearLeg(); } else if (Z.swap) { nearLeg(); farLeg(); } else nearLeg();
  // upper body
  F = new Fig({ contour: 4.5 });
  // far arm lifts the burger
  foreArm(F, [[-120, -412, 36], ...Z.far]);
  F.sub(trophyM(), { x: Z.cup[0], y: Z.cup[1], rot: Z.cup[2] });
  pushedSleeve(F, [[-52, -424, 40], [-120, -398, 45], [-186, -404, 45]]);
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
  // near arm twirls the ladle
  foreArm(F, [[190, -392, 36], ...Z.near]);
  pushedSleeve(F, [[118, -424, 42], [184, -386, 46], [246, -388, 46]]);
  fist(F, Z.fist[0], Z.fist[1], Z.fist[2], .96, Z.fist[3], ladleUp);
  F.sub(headFig('melting', { hearts: false, ...Z.act }), Z.head);
  G.sub(F, U);
  return (fx ? arcs(400, -330, [[150, -30, 12, 9], [186, -22, 0, 7]]) + arcs(356, -716, [[262, 222, 246, 9], [316, 228, 242, 7], [262, -66, -42, 9], [316, -62, -48, 7]]) : '') + G.toString();
}
// the trophy hand with the thumb on the right
function trophyM() { const load = `<g transform="scale(-1 1)">${burger(236)}</g>`; return mirrored(A => trophyHand(A, 0, 0, 0, 1, load)); }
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
