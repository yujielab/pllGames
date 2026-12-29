// Cuven chasing the gull: a run in four drawings. runCuven(i), i = 0..3; world units of toon/cuven_chase (feet on y = 0, facing right), drawn at .92 like the approved pose.
//   0 stride, near leg in front   1 passing, near leg carries   2 stride, far leg in front   3 passing, far leg carries
import { INK, C, cel, Fig, line, dab, shine, tube, soft, poly, svg, g, at } from '../../lib/toon.mjs';
import { fur, lock, paperBoat, FUR_S, FUR_G, PIV, CORAL } from '../../toon/cuven_chase/head.mjs';
import { growSleeve } from '../../toon/cuven_chase/sleeves.mjs';
import { boot, BODY } from '../../toon/cuven_chase/chase.mjs';
import { roar } from './run_head.mjs';
import { wave, turn, mixPts } from './flutter.mjs';
import { grip } from '../../lib/hands.mjs';
import { rimLight, elbow } from '../../toon/cuven/rim.mjs';
import { furry } from '../../toon/cuven/roombody.mjs';
const NAVY = '#17355E', APR = '#FFF1D4', APR_S = '#D9A873', GLV = '#FFFDF6', GLV_S = '#A9B4DC', SHIRT_S = '#8C97C8', DART = '#6F79AC';
const TR = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 12, blur: 7, w: 5 }, TRF = { ...TR, fill: '#1F3D70' };
const CUFF = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 4.5, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3 };
const gl = (o = {}) => ({ fill: GLV, shade: GLV_S, shadeOp: .75, sx: 8, sy: 10, blur: 6, w: 5, ...o });
function spatula(F, x, y, rot, s = 1, whip = 0, L = 1) {   // whip: the thin neck bends back while the hand swings; L -1 = it will be mirrored, the light stays
  const S = new Fig({ contour: 4 }), a = whip * Math.PI / 180, nx = Math.sin(a) * 60, B = new Fig({ contour: 4 });
  S.part(tube([[0, 74, 14], [0, 20, 13], [0, -122, 10.5]]).d, { fill: CORAL, shade: '#B72F33', glow: '#FFB3A2', sx: 5 * L, sy: 4, lx: 4 * L, ly: 3, blur: 3, w: 5, over: `<circle cx="0" cy="60" r="4" fill="${INK}"/>` });
  S.part(tube([[0, -118, 6], [nx * .25, -160, 6], [nx, -206, 6]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  B.part(C([[-28, 10, 's'], [28, 10, 's'], [46, -12], [56, -120, 's'], [-56, -120, 's'], [-46, -12]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 12 * L, sy: 10, lx: 12 * L, blur: 0, shadeOp: .6, w: 5.5, over: [-24, 0, 24].map(q => `<rect x="${q - 6}" y="-92" width="12" height="58" rx="6" fill="${INK}"/>`).join('') });
  S.sub(B, { x: nx, y: -206, rot: whip * 1.6 }); F.sub(S, { x, y, rot, s });
}
function sleeve(F, spine, r = 14) {
  const t = tube(spine, { cap0: .28, cap1: .2 }), e = t.at(.97), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
  F.part(t.d, { fill: '#E9EAF6', shade: SHIRT_S, shadeOp: .7, w: 4.5, sx: -2, sy: 15, blur: 7, detail: [[.3, .45], [.66, .82]].map(([a, b]) => dab(t.band(a, b, 12), NAVY)).join('') });
  F.part(tube([[...e.l, r], [...m, r + 2], [...e.r, r]]).d, CUFF);
}
// the glove of the cast (lib/hands.mjs) round the spatula, mirrored for the left side. x, y = middle of the fist, rot = turn of the hand, tool = turn of the spatula in the picture
function fist(F, x, y, rot, s, tool, whip) {
  const S = new Fig({ contour: 0 }), a = rot * Math.PI / 180; spatula(S, 0, 0, 0, .9, -whip, -1);
  F.sub(grip(S, { tilt: rot - tool, handle: null, light: -1 }), { x: x - 72 * s * Math.sin(a), y: y + 72 * s * Math.cos(a), rot, sx: -s, sy: s });
}
// the grabbing hand: k 0 = spread wide, 1 = snapping shut on thin air
function grab(F, x, y, rot, s, k) {
  const H = new Fig({ contour: 4 }), f = (a, b) => H.part(tube(mixPts(a, b, k), { cap0: 0 }).d, gl({ sx: 6, sy: 9, blur: 5 }));
  f([[70, 34, 24], [104, 78, 24], [152, 96, 24]], [[66, 34, 24], [112, 74, 24], [168, 58, 23]]);
  f([[92, -40, 20], [136, -92, 23], [196, -104, 22]], [[92, -40, 20], [150, -78, 23], [204, -46, 22]]);
  f([[108, -14, 20], [172, -42, 23], [236, -30, 23]], [[108, -14, 20], [172, -40, 23], [220, -2, 23]]);
  f([[104, 16, 20], [168, 14, 23], [222, 42, 22]], [[104, 14, 20], [164, 4, 23], [206, 34, 22]]);
  const palm = [[2, -26], [30, -48], [74, -60], [112, -44], [126, -10], [122, 24], [96, 50], [60, 56], [26, 42], [0, 26]];
  H.edge(C(palm)); H.raw(cel(C(palm), { fill: GLV, w: 0, detail: soft(`<path d="${C([[0, 30], [26, 46], [60, 58], [96, 52]], false)}" fill="none" stroke="${GLV_S}" stroke-width="16" opacity=".75"/>`, 5) }), `<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="${C([[2, -26], [30, -48], [76, -60]], false)}"/><path d="${C([[0, 26], [26, 42], [50, 54]], false)}"/></g>`,
    line([[117, -41], [105, -35], [93, -35]], 5, { taper: [1, .1], peak: .1 }), line([[124, -6], [112, -4], [98, -8]], 5, { taper: [1, .1], peak: .1 }), line([[105, 45], [97, 35], [93, 23]], 5, { taper: [1, .1], peak: .1 }),
    ...[[[40, -24], [66, -32], [90, -30]], [[42, -4], [70, -6], [94, -6]], [[40, 16], [62, 18], [82, 14]]].map(q => line(q, 5, { color: DART, taper: [.2, .2] })));
  F.sub(H, { x, y, rot, s });
}
const DROP = C([[0, -34, 'c'], [12, -8], [17, 10], [0, 26], [-17, 10], [-12, -8]]);
const drop = (x, y, rot, s) => at(x, y, rot, s, `<path d="${DROP}" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(DROP, { fill: '#8FDCF7', shade: '#3B9FD6', glow: '#fff', sx: 5, sy: 5, lx: 3, ly: 3, blur: 3, w: 4.5, over: shine(-6, 8, 3.5, 7, 10) }));
// painted dust, no ink. age 0 = just kicked up, 3 = falling apart
export function puff(x, y, s, age, flip = 1) {
  const L = [[[-52, -10, 26], [-14, -30, 38], [34, -24, 32], [66, -8, 20], [4, -8, 34]], [[-88, -20, 34], [-46, -50, 46], [12, -62, 54], [66, -38, 42], [104, -14, 28], [0, -22, 60], [-50, -10, 36], [54, -10, 38]],
    [[-112, -26, 34], [-62, -68, 44], [4, -88, 50], [70, -62, 44], [122, -28, 30], [2, -34, 52], [-60, -14, 34], [64, -14, 34]], [[-150, -44, 17], [-128, -58, 21], [-104, -46, 16], [-46, -112, 17], [-20, -128, 25], [10, -112, 19], [82, -72, 16], [104, -86, 21], [128, -70, 15], [-18, -36, 14], [2, -42, 17]]][age];
  const c = (k, dx, dy) => L.map(([a, b, r]) => `<circle cx="${a + dx}" cy="${b + dy}" r="${(r * k).toFixed(1)}"/>`).join(''), curl = [[[[-20, -14], [-30, -32], [-12, -46], [6, -38], [4, -26]]], [[[-60, -28], [-78, -44], [-62, -72], [-34, -68], [-30, -46]], [[14, -40], [0, -66], [20, -92], [48, -80], [44, -56]], [[74, -20], [66, -38], [82, -52], [96, -42]]],
    [[[-82, -46], [-94, -70], [-72, -92], [-48, -82], [-50, -62]], [[0, -66], [-14, -92], [8, -116], [36, -104], [32, -82]], [[84, -44], [76, -64], [94, -80], [110, -66]]], []][age];
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})" opacity="${[1, 1, .95, .8][age]}"><g fill="#D3A878">${c(1.06, 3, 5)}</g><g fill="#FFF6E2">${c(1, 0, 0)}</g>` + (age < 3 ? soft(`<g fill="#E9C79A">${L.slice(-3).map(q => `<ellipse cx="${q[0]}" cy="${q[1] + 18}" rx="${q[2] * 1.2}" ry="${q[2] * .5}"/>`).join('')}</g>`, 7) : '') + curl.map(p => line(p, 7, { color: '#D3A878', taper: [.1, .4] })).join('') + `</g>`;
}
// ---------- the four poses ----------
// up: rise of the body, lean: turn of the body round the hip; legs: spine and boot [x, y, rot, sole]
const POSE = [
  { up: 0, lean: 0, far: [[-190, -262, 76], [-300, -196, 60], [-404, -178, 45]], farB: [-512, -206, 104, true], near: [[-110, -252, 84], [10, -222, 72], [130, -186, 56], [214, -112, 43]], nearB: [300, -22, -44, false],
    armF: [[170, -370, 44], [262, -338, 40], [350, -356, 38], [394, -404, 36]], wristF: [[362, -430, 17], [388, -410, 21], [412, -386, 17]], hand: [390, -418, -22, 0], slF: [[120, -384, 50], [200, -350, 54], [262, -334, 47]],
    arm: [[-110, -496, 41], [-200, -512, 39], [-292, -524, 37], [-352, -572, 35], [-364, -624, 33]], sl: [[40, -430, 74], [-20, -462, 66], [-80, -486, 60], [-146, -506, 52]], fist: [-352, -668, 8, -45, 0], hat: [-190, -806, -26, .84] },
  { up: -30, lean: -5, far: [[-130, -262, 76], [10, -274, 66], [100, -262, 54], [68, -196, 43]], farB: [2, -94, 36, false], near: [[-120, -252, 84], [-66, -190, 68], [-92, -140, 50], [-130, -104, 44]], nearB: [-126, 0, 0, false],
    armF: [[170, -370, 44], [266, -352, 40], [352, -392, 38], [388, -450, 36]], wristF: [[352, -474, 17], [380, -458, 21], [408, -438, 17]], hand: [382, -466, -32, .55], slF: [[120, -384, 50], [202, -358, 54], [264, -350, 47]],
    arm: [[-110, -496, 41], [-196, -530, 39], [-280, -572, 37], [-326, -640, 35], [-322, -696, 33]], sl: [[40, -430, 74], [-20, -462, 66], [-78, -494, 60], [-138, -526, 52]], fist: [-306, -738, 16, -14, -13], hat: [-176, -884, -12, .84] },
  { up: 0, lean: 1.5, far: [[-150, -262, 76], [10, -240, 66], [140, -200, 54], [232, -126, 43]], farB: [322, -34, -46, false], near: [[-130, -258, 84], [-250, -206, 68], [-340, -182, 54], [-406, -166, 44]], nearB: [-510, -188, 104, true],
    armF: [[170, -370, 44], [268, -330, 40], [366, -330, 38], [420, -368, 36]], wristF: [[392, -398, 17], [416, -376, 21], [436, -350, 17]], hand: [418, -384, -14, 1], slF: [[120, -384, 50], [200, -346, 54], [264, -326, 47]],
    arm: [[-110, -496, 41], [-204, -500, 39], [-296, -508, 37], [-362, -546, 35], [-386, -594, 33]], sl: [[40, -430, 74], [-20, -462, 66], [-82, -482, 60], [-150, -494, 52]], fist: [-380, -640, -3, -58, 10], hat: [-214, -838, 6, .84] },
  { up: -26, lean: -4, far: [[-130, -262, 76], [-74, -196, 62], [-98, -140, 50], [-136, -104, 44]], farB: [-132, 0, 0, false], near: [[-110, -252, 84], [30, -272, 72], [112, -254, 56], [80, -186, 44]], nearB: [12, -84, 36, false],
    armF: [[170, -370, 44], [264, -344, 40], [354, -374, 38], [398, -428, 36]], wristF: [[364, -454, 17], [390, -436, 21], [416, -414, 17]], hand: [392, -444, -28, .4], slF: [[120, -384, 50], [200, -354, 54], [264, -342, 47]],
    arm: [[-110, -496, 41], [-206, -496, 39], [-296, -502, 37], [-352, -550, 35], [-366, -604, 33]], sl: [[40, -430, 74], [-20, -462, 66], [-82, -482, 60], [-150, -492, 52]], fist: [-356, -650, 3, -62, 14], hat: [-236, -846, -16, .84] }];
// frightened: both hands go up in the air, the spatula is lost and whirls round its middle behind him. palm = [x, y, turn] of the near hand, lost = [x, y, turn] of the spatula
const FLEE = [
  { armF: [[170, -370, 44], [268, -408, 40], [340, -474, 38], [368, -542, 36]], wristF: [[334, -564, 17], [368, -566, 21], [402, -556, 17]], hand: [368, -576, -68, .1], slF: [[120, -384, 50], [204, -396, 54], [262, -426, 47]],
    arm: [[-110, -496, 41], [-190, -528, 39], [-256, -590, 37], [-284, -660, 35]], palm: [-286, -690, -104, .1], sl: [[40, -430, 74], [-20, -462, 66], [-78, -492, 60], [-140, -526, 52]], lost: [-425, -586, -70], hat: [-66, -914, -30, .84] },
  { armF: [[170, -370, 44], [262, -398, 40], [330, -466, 38], [366, -532, 36]], wristF: [[332, -554, 17], [366, -556, 21], [398, -544, 17]], hand: [368, -566, -58, .5], slF: [[120, -384, 50], [204, -388, 54], [268, -410, 47]],
    arm: [[-110, -496, 41], [-196, -540, 39], [-244, -616, 37], [-250, -690, 35]], palm: [-250, -720, -88, .5], sl: [[40, -430, 74], [-20, -462, 66], [-80, -500, 60], [-140, -542, 52]], lost: [-606, -560, 20], hat: [-44, -992, -8, .84] },
  { armF: [[170, -370, 44], [272, -402, 40], [350, -458, 38], [384, -528, 36]], wristF: [[350, -550, 17], [385, -553, 21], [418, -542, 17]], hand: [386, -564, -74, .2], slF: [[120, -384, 50], [202, -400, 54], [256, -436, 47]],
    arm: [[-110, -496, 41], [-188, -516, 39], [-264, -564, 37], [-306, -626, 35]], palm: [-312, -654, -120, .2], sl: [[40, -430, 74], [-20, -462, 66], [-78, -486, 60], [-142, -512, 52]], lost: [-695, -684, 110], hat: [-86, -944, 10, .84] },
  { armF: [[170, -370, 44], [260, -408, 40], [322, -482, 38], [350, -550, 36]], wristF: [[316, -572, 17], [350, -574, 21], [384, -562, 17]], hand: [352, -584, -64, .6], slF: [[120, -384, 50], [204, -392, 54], [266, -418, 47]],
    arm: [[-110, -496, 41], [-192, -534, 39], [-250, -604, 37], [-268, -676, 35]], palm: [-270, -706, -96, .6], sl: [[40, -430, 74], [-20, -462, 66], [-80, -496, 60], [-140, -534, 52]], lost: [-512, -716, 200], hat: [-104, -972, -20, .84] }];
function leg(F, sp, b, paint) { F.part(tube(sp).d, paint); boot(F, b[0], b[1], b[2], .95, b[3]); }
/** What stays behind on the ground and in the air: speed lines and dust, no ink on the dust. */
export function cuvenTrail(i = 0) {
  // both run to the left, one step a frame; dust is born under the pushing boot in frames 0 and 2
  let o = [[-440, -640, 170, 0], [-420, -560, 110, 2], [-470, -250, 130, 1], [-330, -935, 150, 3]].map(([x, y, l, o]) => { const k = (i + o) % 4; return line([[x - l * [.8, 1.1, .8, .4][k] - k * 34, y], [x - k * 34 - 40, y - 1], [x - k * 34, y]], [7, 7, 6, 5][k], { taper: [0, .4], peak: .8 }); }).join('');
  for (const [b, bx] of [[0, -330], [2, -330]]) { const k = (i - b + 4) % 4; o += puff(bx - k * 92, -8 - k * 5, [.62, .8, .84, .8][k], k, b ? -1 : 1); }
  return g({ s: .92 }, o);
}
/** `trail` = with what stays behind him, `scared` = he is the one who runs away. */
export function runCuven(i = 0, { trail = true, scared = false } = {}) {
  const q = scared ? { ...POSE[i], ...FLEE[i] } : POSE[i], F = new Fig({ contour: 4.5 }), HIP = [-120, -270], tr = { up: q.up, lean: q.lean };
  const a = tr.lean * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), T = { x: HIP[0] - HIP[0] * c + HIP[1] * s, y: tr.up + HIP[1] - HIP[0] * s - HIP[1] * c, rot: tr.lean };
  const lift = sp => sp.map((p, k) => [p[0], p[1] + tr.up * Math.max(0, 1 - k / 2), ...p.slice(2)]);
  leg(F, lift(q.far), q.farB, TRF);
  const U = new Fig({ contour: 4.5 }), seat = new Fig({ contour: 4.5 });
  const tail = p => wave(p, { from: [-230, -350], dir: [-1, -.25], amp: 40, len: 520, ph: i + .5, grow: 330 });
  const TL = C(tail([[-200, -400], [-280, -404], [-350, -440], [-410, -486, 'c'], ...lock([-410, -486], [-486, -530], [-460, -474], 1, .16), ...lock([-460, -474], [-566, -486], [-510, -434], 1, .16), ...lock([-510, -434], [-592, -404], [-500, -386], 1, .16), ...lock([-500, -386], [-540, -334], [-430, -344], 1, .16), [-350, -330], [-280, -300], [-220, -290]]));
  U.part(TL, fur({ over: rimLight(TL, 7.5, 8) + line(tail([[-250, -356], [-340, -384], [-420, -424], [-490, -446]]), 10, { color: FUR_G, opacity: .45 }) + line(tail([[-300, -330], [-380, -358], [-440, -372]]), 5, { color: FUR_S, opacity: .7 }) }));
  U.part(tube(q.armF).d, fur({ sx: 9, sy: 12 })); sleeve(U, q.slF, 13);
  U.part(tube(q.wristF).d, gl({ sx: 6, sy: 6, blur: 4 })); grab(U, ...q.hand.slice(0, 3), 1.1, q.hand[3]);
  F.sub(U, T);
  seat.part(C([[-160, -430], [-240, -390], [-282, -320], [-272, -240], [-210, -186], [-110, -170], [-20, -220], [-60, -400]]), TR); F.sub(seat, T);
  leg(F, lift(q.near), q.nearB, TR);
  const V = new Fig({ contour: 4.5 }), st = [];
  for (let k = 0; k < 11; k++) { const o = -330 + k * 47; st.push(`<path d="M${o} -160Q${o + 46} 0 ${o} 160" stroke="${NAVY}" stroke-width="19" fill="none"/>`); }
  V.part(C(BODY), { fill: GLV, shade: SHIRT_S, shadeOp: .7, sx: 16, sy: 22, blur: 13, w: 5.5, detail: `<g transform="translate(-10 -360) rotate(-36)">${st.join('')}</g>` });
  // skirt: the front corner lifts with the knee, the back flap whips
  const knee = [0, 6, 10, -34][i], sk = p => wave(p, { from: [40, -200], dir: [-1, .18], amp: 30, len: 560, ph: i + 1.4, grow: 330 }).map(w => w[0] > 0 ? [w[0], w[1] + knee * Math.min(1, w[0] / 90) * Math.max(0, Math.min(1, (w[1] + 236) / 90)), ...w.slice(2)] : w), fold = (p, w = 6) => line(sk(p), w, { color: '#C9955C' });
  V.part(C(sk([[-160, -348, 'c'], [-110, -290], [-60, -240, 'c'], [20, -222], [90, -236, 'c'], [98, -190], [66, -124, 'c'], [-20, -122], [-80, -92], [-150, -84], [-210, -120], [-270, -118], [-332, -150, 'c'], [-262, -200], [-214, -270]])), { fill: APR, shade: APR_S, shadeOp: .65, glow: '#fff', glowOp: .7, sx: 14, sy: 16, blur: 10, w: 5.5,
    over: line(sk([[66, -142], [-10, -142], [-80, -112], [-150, -104], [-210, -138], [-268, -138], [-310, -154]]), 3, { color: '#C9955C', taper: [1, 1] }) + fold([[-140, -290], [-180, -220], [-236, -172]]) + fold([[-100, -240], [-126, -180], [-160, -140]]) });
  const [pk] = sk([[-10, -166]]);
  V.raw(`<g transform="translate(${pk[0].toFixed(1)} ${pk[1].toFixed(1)}) rotate(${[6, 3, 8, -4][i]}) scale(.66)">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 6.5,
    over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`);
  V.part(C([[120, -470, 'c'], [160, -450], [196, -440, 'c'], [160, -352], [84, -284], [10, -232], [-70, -210, 'c'], [-104, -250], [-156, -322, 'c'], [-60, -312], [40, -354], [100, -416]]), { fill: APR, shade: APR_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 14, sy: 18, blur: 11, w: 5.5, over: line([[-136, -314], [-58, -298], [44, -340], [112, -408]], 3, { color: '#C9955C', taper: [1, 1] }) + line([[-66, -236], [-38, -264], [2, -280]], 6, { color: '#C9955C' }) + line([[6, -226], [36, -254], [76, -272]], 6, { color: '#C9955C' }) });
  [[[-176, -350, 10], [-250, -356, 9], [-320, -330, 9], [-390, -340, 9], [-452, -312, 8]], [[-176, -346, 10], [-240, -322, 9], [-300, -286, 9], [-362, -286, 9], [-410, -256, 8]]].forEach((p, k) => V.part(tube(wave(p, { from: [-176, -346], dir: [-1, .12], amp: 34, len: 330, ph: i + k * .8, grow: 250 })).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 5, blur: 3, w: 4.5, contour: 3 }));
  V.part(tube([[-172, -348, 11], [-138, -280, 13], [-76, -228, 14], [4, -212, 13], [78, -238, 10]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 4.5 });
  const AT = tube(q.arm), AS = [AT.d, elbow(AT, scared ? .5 : .6, 38, .75)], again = new Fig(); for (const G of [V, again]) furry(G, AS, { sx: 8, sy: 12 }, 5.5);
  growSleeve(V, q.sl, again.body.join(''), null, { top: .1, low: .35, bands: [[0, .1], [.3, .4], [.58, .68], [.85, .95]] });
  if (scared) { const [x, y, r, k] = q.palm; V.part(tube([-1, 0, 1].map(j => [x + 34 * j * Math.cos((r + 90) * Math.PI / 180) - 14 * Math.cos(r * Math.PI / 180), y + 34 * j * Math.sin((r + 90) * Math.PI / 180) - 14 * Math.sin(r * Math.PI / 180), j ? 17 : 21])).d, gl({ sx: 6, sy: 6, blur: 4 })); grab(V, x, y, r, 1.04, k); }
  else fist(V, q.fist[0], q.fist[1], q.fist[2], 1.12, q.fist[3], q.fist[4]);
  V.sub(new Fig().sub(roar(i, { scared }), { x: -PIV[0], y: -PIV[1] }), { x: 140, y: -452, rot: [-4, 0, -5, 0][i], s: .74 });
  F.sub(V, T);
  const H = new Fig({ contour: 4 }); paperBoat(H); F.sub(H, { x: q.hat[0], y: q.hat[1], rot: q.hat[2], s: q.hat[3] });
  let lost = '';
  if (scared) { const S = new Fig({ contour: 4 }); spatula(S, q.lost[0], q.lost[1], q.lost[2], .98, 0); lost = S.toString(); }
  const sweat = [[190, -850, 1, 0], [120, -890, .78, 2], [-40, -600, .85, 1], ...(scared ? [[250, -800, .9, 3], [60, -930, .8, 1], [-150, -720, .7, 3]] : [])].map(([x, y, z, o]) => { const k = (i + o) % 4; return drop(x - k * 50, y - 26 * Math.sin(k / 3 * Math.PI), -66 - k * 12, z * (1 - k * .14)); }).join('');
  return (trail ? cuvenTrail(i) : '') + g({ s: .92 }, lost, F.toString(), sweat);
}
