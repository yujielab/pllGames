// Cuven's victory dance: tiptoe, one knee up, hips out, cheeseburger held high like a cup, spatula twirling.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at } from './toon.mjs';
import { fur, lock, headFig, FUR_S, FUR_G, PIV, CORAL } from './cuven_head.mjs';
import { NAVY, APR, APR_S, YEL, YEL_S, GLV, GLV_S, glove, sleeve, boot } from './cuven_parts.mjs';
import { growSleeve } from './sleeves.mjs';
import { burger } from './food_burger.mjs';
import { bootAir, bootTip, spinSpatula, fist, trophyHand, sparkle, wag, arcs } from './win_parts.mjs';
const TR = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 8, blur: 7, w: 5 };
const lean = (deg, px, py, dx = 0, dy = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); return { x: dx + px - px * c + py * q, y: dy + py - px * q - py * c, rot: deg }; };
// Four frames of the dance: 0 up on the left toe with the right knee high, 1 down in the squash, 2 up on the right toe with the left knee high, 3 down again.
const KICK = { // legs [near, far], apron skirt with its hem and folds, pocket
  0: { near: [[-92, -370, 88], [-116, -290, 66], [-70, -200, 46]], nb: G => bootTip(G, -10, 0, .9), far: [[20, -320, 78], [150, -404, 68], [240, -388, 58], [254, -300, 45], [238, -240, 41]], fb: G => bootAir(G, 184, -122, 16, .92),
    skirt: [[-168, -306, 'c'], [-20, -284], [90, -290], [196, -334, 'c'], [256, -390], [330, -404, 'c'], [338, -360], [322, -304, 'c'], [250, -278], [176, -214], [90, -168], [0, -146], [-90, -150], [-170, -140], [-250, -160, 'c'], [-214, -220]],
    hem: [[-226, -176], [-160, -160], [-80, -170], [6, -166], [90, -188], [170, -234], [246, -300], [324, -326]], folds: [[[-120, -280], [-146, -234], [-176, -204]], [[150, -304], [140, -262], [106, -222]], [[204, -330], [212, -302], [200, -272]]], pk: [30, -218, -3] },
  1: { near: [[-100, -330, 92], [-172, -214, 72], [-146, -112, 47]], nb: G => boot(G, -146, 0, 0, .9), far: [[40, -310, 86], [150, -220, 70], [130, -112, 47]], fb: G => boot(G, 128, -6, -5, .9),
    skirt: [[-168, -306, 'c'], [-20, -284], [90, -290], [196, -334, 'c'], [252, -262], [316, -214, 'c'], [262, -172], [170, -166], [84, -138], [0, -146], [-90, -134], [-176, -152], [-272, -186, 'c'], [-222, -236]],
    hem: [[-250, -198], [-168, -172], [-86, -154], [4, -166], [88, -160], [172, -186], [294, -220]], folds: [[[-120, -280], [-146, -238], [-176, -214]], [[150, -304], [174, -260], [206, -232]], [[60, -266], [66, -226], [60, -196]]], pk: [24, -214, 0] },
  2: { near: [[-96, -350, 86], [-206, -392, 68], [-284, -350, 57], [-280, -266, 45], [-254, -212, 41]], nb: G => bootAir(G, -296, -92, 20, .92), far: [[50, -350, 84], [96, -276, 64], [70, -200, 46]], fb: G => bootTip(G, 130, 0, .9), swap: 1,
    skirt: [[196, -334, 'c'], [90, -290], [-20, -284], [-168, -306, 'c'], [-234, -368], [-316, -396, 'c'], [-330, -352], [-318, -296, 'c'], [-246, -264], [-170, -206], [-84, -164], [6, -146], [96, -152], [176, -142], [262, -170, 'c'], [224, -236]].reverse(),
    hem: [[-318, -320], [-238, -290], [-162, -230], [-80, -186], [6, -166], [96, -172], [172, -162], [242, -182]], folds: [[[-130, -290], [-124, -250], [-96, -214]], [[150, -304], [172, -260], [200, -224]], [[-186, -324], [-192, -296], [-180, -268]]], pk: [26, -216, 3] } };
KICK[3] = { ...KICK[1], skirt: [[-168, -306, 'c'], [-20, -284], [90, -290], [196, -334, 'c'], [240, -250], [286, -176, 'c'], [206, -152], [110, -150], [16, -134], [-76, -152], [-170, -150], [-250, -196], [-316, -214, 'c'], [-236, -262]],
  hem: [[-296, -222], [-236, -210], [-164, -172], [-74, -172], [16, -154], [108, -170], [200, -172], [270, -192]], folds: [[[-120, -280], [-156, -246], [-196, -230]], [[150, -304], [168, -258], [190, -224]], [[60, -266], [54, -226], [62, -196]]], pk: [28, -214, 2] };
const DANCE = [
  { u: [9, -40, -270, -30, -92], tail: [15, -140, -360, 14, -4], far: [[322, -528, 38], [358, -660, 35], [336, -800, 32]], cup: [332, -808, -14], near: [[-274, -524, 38], [-306, -600, 35], [-282, -668, 33]], fist: [-270, -716, 14, -14], head: { x: 66, y: -588, rot: -17 }, md: 'joy', act: {} },
  { u: [3, -40, -270, -26, -20], tail: [-4, -140, -360, 6, 0], far: [[330, -478, 39], [380, -570, 36], [366, -700, 32]], cup: [362, -708, -8], near: [[-286, -488, 39], [-346, -552, 36], [-344, -624, 33]], fist: [-336, -672, 4, -38], head: { x: 58, y: -566, rot: -7 }, md: 'happy', act: { ear: [22, -20], hat: { y: -14, rot: 3 }, brow: -8 } },
  { u: [-5, -40, -270, -10, -92], tail: [6, -140, -360, 0, 0], far: [[318, -530, 38], [358, -650, 35], [352, -790, 32]], cup: [350, -798, 2], near: [[-262, -540, 38], [-280, -622, 35], [-246, -692, 33]], fist: [-232, -740, 18, 12], head: { x: 60, y: -592, rot: 0 }, md: 'joy', act: { ear: [-6, 4], hat: { y: 2 } } },
  { u: [2, -40, -270, -26, -20], tail: [22, -140, -360, 10, 0], far: [[326, -484, 39], [370, -582, 36], [350, -714, 32]], cup: [346, -722, -10], near: [[-284, -494, 39], [-338, -564, 36], [-326, -636, 33]], fist: [-316, -684, 8, -10], head: { x: 62, y: -566, rot: -10 }, md: 'happy', act: { ear: [16, -14], hat: { y: -12, rot: -3 }, brow: -6 } }];
export function cuvenWinFig({ fx = true, f = 0 } = {}) {
  const Z = DANCE[f], Q = KICK[f];
  const G = new Fig({ contour: 4.5 }), U = lean(...Z.u); let F = new Fig({ contour: 4.5 });
  // tail, wagging high
  const T = new Fig({ contour: 4.5 });
  T.part(C([[-120, -300], [-190, -250], [-262, -236, 'c'], ...lock([-262, -236], [-352, -218], [-330, -256], 1, .14), ...lock([-330, -256], [-432, -264], [-396, -304], 1, .16), ...lock([-396, -304], [-486, -350], [-430, -372], 1, .16),
    ...lock([-430, -372], [-488, -454], [-430, -446], 1, .16), [-452, -486], [-430, -540, 'c'], [-398, -500], [-364, -424], [-306, -366], [-226, -370], [-140, -420]]),
    fur({ over: line([[-180, -326], [-286, -302], [-376, -362], [-412, -486]], 10, { color: FUR_G, opacity: .45 }) + line([[-250, -266], [-320, -272], [-366, -302]], 5, { color: FUR_S, opacity: .7 }) }));
  G.sub(T, { ...lean(Z.tail[0], Z.tail[1], Z.tail[2], Z.tail[3], Z.tail[4] + Z.u[4] + 92) });
  // far arm with the cup hand
  F.part(tube([[140, -490, 42], [232, -462, 40], ...Z.far]).d, fur({ sx: 9, sy: 12 }));
  trophyHand(F, ...Z.cup, 1, burger(236));
  sleeve(F, [[110, -500, 52], [180, -470, 54], [238, -478, 49]]);
  G.sub(F, U);
  // near leg on tiptoe
  const nearLeg = () => { G.part(tube(Q.near).d, TR); Q.nb(G); }, farLeg = () => { G.part(tube(Q.far).d, TR); Q.fb(G); };
  (Q.swap ? farLeg : nearLeg)(); if (Q === KICK[1] || Q === KICK[3]) farLeg();
  // seat
  F = new Fig({ contour: 4.5 });
  F.part(C([[-206, -340], [-222, -270], [-196, -200], [-110, -164], [10, -176], [110, -220], [160, -320]]), TR);
  G.sub(F, U);
  // far leg, knee up
  if (!(f % 2)) (Q.swap ? nearLeg : farLeg)();
  F = new Fig({ contour: 4.5 });
  // body
  const body = C([[0, -600], [120, -606], [196, -530], [218, -430], [190, -330], [70, -280], [-80, -286], [-200, -330], [-212, -410], [-160, -480], [-66, -556]]);
  const st = []; for (let i = 0; i < 9; i++) { const y = -640 + i * 46; st.push(`<path d="M-300 ${y - 26}Q-150 ${y + 34} 20 ${y + 40}T320 ${y - 10}" stroke="${NAVY}" stroke-width="19" fill="none"/>`); }
  F.part(body, { fill: GLV, shade: '#8C97C8', shadeOp: .7, sx: 24, sy: 16, blur: 13, w: 5.5, detail: `<g transform="rotate(4 0 -440)">${st.join('')}</g>` });
  // apron
  for (const sp of [[[34, -520, 11], [6, -560, 11], [0, -610, 11]], [[172, -520, 10], [174, -560, 10], [152, -600, 10]]]) F.part(tube(sp).d, { fill: APR, shade: APR_S, w: 4.5, contour: 0 });
  F.part(C(Q.skirt), { fill: APR, shade: APR_S, shadeOp: .65, glow: '#fff', glowOp: .7, sx: 16, sy: 18, blur: 11, w: 5.5,
    over: line(Q.hem, 3, { color: '#C9955C', taper: [1, 1] }) + Q.folds.map((p, i) => line(p, 6 - (i > 1), { color: '#C9955C' })).join('') });
  F.part(C([[26, -526, 'c'], [106, -510], [180, -532, 'c'], [196, -430], [184, -328, 'c'], [90, -276], [-30, -270], [-138, -292, 'c'], [-60, -368], [0, -446]]), { fill: APR, shade: APR_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 14, blur: 12, w: 5.5,
    over: line([[30, -508], [104, -493], [178, -512]], 3, { color: '#C9955C', taper: [1, 1] }) });
  // near sleeve and arm on top of the bib's edge, swung up
  const arm = tube([[-100, -500, 41], [-196, -496, 40], ...Z.near]).d;
  F.part(arm, fur({ sx: 9, sy: 12 }));
  growSleeve(F, [[-50, -520, 66, 80], [-96, -524, 60, 70], [-144, -512, 56, 58], [-196, -498, 50]], arm, fur({ sx: 9, sy: 12 }), { top: 0, low: .25, bands: [[0, .11], [.31, .42], [.6, .7], [.86, .95]], fold: [[-96, -462], [-72, -458], [-48, -464]] });
  F.part(tube([[-210, -338, 10], [-124, -288, 13], [30, -268, 13], [140, -298, 12], [206, -342, 10]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 4.5 });
  F.raw(`<g transform="translate(${Q.pk[0]} ${Q.pk[1]}) rotate(${Q.pk[2]}) scale(.8)">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
    over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`);
  fist(F, Z.fist[0], Z.fist[1], Z.fist[2], 1, Z.fist[3]);
  F.sub(new Fig().sub(headFig(Z.md, Z.act), { x: -PIV[0], y: -PIV[1] }), { ...Z.head, s: .76 });
  G.sub(F, U);
  return (fx ? wag() + arcs(-214, -880, [[236, 214, 242, 9], [292, 226, 243, 7], [236, 282, 310, 9], [292, 281, 298, 7]]) : '') + G.toString() + (fx ? sparkle(330, -960) : '');
}
export const cuvenWinShadow = () => soft(`<ellipse cx="60" cy="0" rx="150" ry="17" fill="#17355E" opacity=".4"/><ellipse cx="40" cy="6" rx="300" ry="22" fill="#17355E" opacity=".14"/>`, 7);
export default () => svg(1100, 1300, `<rect width="1100" height="1300" fill="#BFE8EA"/>`, g({ x: 560, y: 1240 }, cuvenWinShadow(), cuvenWinFig()));
