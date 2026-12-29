// Cuven's big head for the room, in all his moods. Same construction as faceoff/head_cuven.mjs (640 canvas, nape at PIV), nose to the right.
//   roomHead(mood)   grin | glare | blink | wait | yawn | oh | hello | tease_0 | tease_1 | tease_2 | poked        -> Fig in head units
//   headOn(mood)     the same as it sits on the body: origin = pivot of the neck, turned by 10 degrees, scale .77
//   crownOf(mood)    [x, y, tilt, width] of the line above the brows on which a topping lies, in the units of headOn
import { INK, C, cel, Fig, line, dab, shine, tube, soft, uid, at } from '../result/toon.mjs';
import { rim } from '../faceoff/head_keel.mjs';
import { bend } from '../rivals/cuven_head.mjs';
import { lock, fur, paperBoat, FUR, FUR_S, FUR_G, CRM, CRM_S, TAN, TAN_S, PIV } from '../faceoff/base_cuven.mjs';
import { rimLight, tuft } from './fur.mjs';
export { PIV };
const MOUTH = '#6B1D2E', DEEP = '#3A0D1C', TNG = '#F4747C', TNG_S = '#C23A57', TEETH = '#FFFDF6', LID = '#3D4F94', LINE = '#A79BBE';

// ---------- eyes ----------
const EGG = (w, h) => C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]);
// pupil px, py, rx, ry; lid / under = [y at the left, y at the right, sag, colour] of the fur lids; glint = where the light sits in the pupil; big = size of the light
function ball(cx, cy, w, h, { rot = 0, px = 0, py = 0, rx = 22, ry = 36, lid, under, glint = [-.3, -.4], lw = 5.5, big = 1 } = {}) {
  const e = EGG(w, h), id = uid('e'), curve = ([a, b, s = 0]) => `${-w} ${a - (b - a) * .5}L${-w / 2} ${a}Q0 ${(a + b) / 2 + s * 2} ${w / 2} ${b}L${w} ${b + (b - a) * .5}`;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="#FFFDF6"/><g clip-path="url(#${id})">` +
    soft(`<path d="${e}" fill="none" stroke="#A9B4DC" stroke-width="10" transform="translate(4 5)" opacity=".6"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${px + rx * glint[0]}" cy="${py + ry * glint[1]}" rx="${rx * .34 * big}" ry="${ry * .28 * big}" fill="#fff"/><circle cx="${px + rx * .36}" cy="${py + ry * .46}" r="${rx * .16 * big}" fill="#fff" opacity=".85"/>` +
    (lid ? `<path d="M${-w} ${-h}L${curve(lid)}V${-h}Z" fill="${lid[3] || LID}"/><path d="M${curve(lid)}" fill="none" stroke="${INK}" stroke-width="${lw * 1.25}"/>` : '') +
    (under ? `<path d="M${-w} ${h}L${curve(under)}V${h}Z" fill="${under[3] || LID}"/><path d="M${curve(under)}" fill="none" stroke="${INK}" stroke-width="${lw * .85}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/></g>`;
}
// closed: 'joy' laughs, 'blink' rests, 'tight' is squeezed (m = 1: near eye, -1: far eye)
function shut(cx, cy, w, h, rot, kind, m = 1) {
  const L = { joy: line([[-w * .46, h * .22], [-w * .28, -h * .04], [0, -h * .15], [w * .28, -h * .04], [w * .46, h * .22]], 15, { taper: [.4, .4], peak: .5 }),
    blink: line([[-w * .47, h * .02], [-w * .24, h * .2], [w * .08, h * .23], [w * .47, h * .02]], 13, { taper: [.45, .45], peak: .5 }),
    tight: line([[-w * .5 * m, -h * .24], [-w * .1 * m, -h * .1], [w * .36 * m, h * .05]], 15, { taper: [.35, .9], peak: .7 }) + line([[-w * .5 * m, h * .34], [-w * .1 * m, h * .2], [w * .36 * m, h * .05]], 15, { taper: [.35, .9], peak: .7 }) }[kind];
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})">` + cel(EGG(w, h), { fill: LID, shade: FUR, shadeOp: .9, glow: '#8FA8F0', glowOp: .8, sx: 9, sy: 14, lx: 7, ly: 9, blur: 7, w: 5 }) + L + '</g>';
}
const TANS = { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 5 };
const brow = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-50, 4], [-36, -16], [2, -22], [40, -12], [54, 10], [42, 24], [8, 18], [-30, 24]]), TANS) + `</g>`;
// the same brow, arched like a cat's back: for surprise and worry
const arch = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-54, 12], [-40, -12], [-4, -27], [36, -15], [55, 12], [44, 25], [28, 12], [-2, 3], [-28, 13], [-42, 26]]), TANS) + `</g>`;

const tear = (x, y, r, s) => at(x, y, r, s, cel(C([[0, -26, 'c'], [11, -4], [16, 12], [0, 25], [-16, 12], [-11, -4]]), { fill: '#CFEFFF', shade: '#4F9FD8', shadeOp: .7, glow: '#fff', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.6, over: shine(-4, 6, 3.6, 5.5, 20) }));
// the gleam on a tooth
const star = (x, y, s) => { const p = r => 'M' + Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 - .2, q = i % 2 ? r * .2 : r; return `${(Math.cos(a) * q).toFixed(1)} ${(Math.sin(a) * q).toFixed(1)}`; }).join('L') + 'Z'; return `<g transform="translate(${x} ${y}) scale(${s})"><path d="${p(46)}" fill="${INK}" stroke="${INK}" stroke-width="11" stroke-linejoin="round"/><path d="${p(46)}" fill="#FFF3B0"/><path d="${p(27)}" fill="#fff"/></g>`; };

// ---------- mouths ----------
const crease = (p, w = 8) => line(p, w, { taper: [.2, .2] });
const cave = (m, body) => cel(m, { fill: MOUTH, w: 5.5, detail: body });
const tongue = (p, l) => cel(C(p), { fill: TNG, shade: TNG_S, glow: '#FFB3B0', glowOp: .7, w: 0, sx: 8, sy: 9, lx: 7, ly: 7, blur: 6, over: l ? line(l, 6, { color: '#CF4A62' }) : '' });
const MOUTHS = {
  grin() {
    const m = C([[232, 360, 'c'], [272, 400], [340, 421], [420, 414], [494, 386], [558, 348, 'c'], [540, 402], [486, 450], [408, 475], [328, 465], [262, 424]]);
    return cel(m, { fill: TEETH, w: 5.5, over: soft(`<path d="${C([[250, 430], [328, 474], [410, 484], [490, 458], [556, 390]], false)}" fill="none" stroke="#B9B2CE" stroke-width="18" opacity=".75"/>`, 6) + line([[242, 372], [288, 424], [346, 444], [418, 442], [490, 416], [552, 360]], 4.5, { color: LINE, taper: [.3, .3] }) }) +
      crease([[240, 334], [224, 352], [226, 378]]) + crease([[548, 334], [566, 340], [572, 356]], 6) + line([[356, 500], [388, 503], [418, 494]], 4, { color: '#A97C6C' });
  },
  // bored: small, pushed over to the front, one cheek puffed
  wait: () => line([[282, 448], [306, 418], [346, 402], [392, 408], [430, 428], [460, 434]], 10, { taper: [.7, .25], peak: .4 }) + crease([[284, 404], [262, 428], [266, 464]], 8) + line([[332, 450], [366, 443], [400, 453]], 5.5, { color: '#B98D7A' }),
  oh: () => line([[266, 442], [292, 414], [322, 424], [348, 448], [378, 446], [402, 418], [432, 414], [458, 434], [486, 426], [506, 394], [534, 382], [552, 392]], 10, { taper: [.5, .5], peak: .5 }) + crease([[252, 420], [250, 444], [266, 462]], 7) + crease([[552, 366], [566, 380], [562, 402]], 6) + line([[376, 492], [404, 484], [434, 480]], 5, { color: '#A97C6C' }),
  hello() {
    const m = C([[232, 352, 'c'], [276, 390], [342, 408], [420, 400], [494, 374], [560, 334, 'c'], [554, 420], [502, 510], [420, 554], [326, 538], [258, 458]]);
    return cave(m, soft(`<ellipse cx="410" cy="452" rx="90" ry="26" fill="${DEEP}" opacity=".8"/>`, 11) + tongue([[280, 620], [300, 526], [350, 486], [406, 498], [456, 474], [512, 488], [540, 620]], [[408, 502], [406, 528], [400, 556]]) +
      dab(C([[222, 336, 'c'], [276, 380], [342, 398], [420, 390], [494, 364], [572, 318, 'c'], [558, 376], [498, 416], [422, 440], [342, 446], [276, 430]]), TEETH) + line([[222, 340], [246, 400], [282, 432], [342, 446], [422, 440], [498, 416], [558, 376], [580, 350]], 3.6, { taper: [1, 1] })) +
      crease([[242, 326], [226, 344], [228, 370]]) + crease([[546, 316], [568, 324], [574, 344]], 7);
  },
  yawn() {
    const m = C([[252, 372, 's'], [300, 340], [376, 330], [456, 316], [530, 308], [560, 336, 's'], [556, 440], [522, 580], [444, 668], [350, 668], [284, 590], [254, 470]]);
    return cave(m, soft(`<ellipse cx="410" cy="470" rx="92" ry="80" fill="${DEEP}" opacity=".95"/>`, 14) + `<g transform="translate(410 384)">` + cel(C([[-10, -70], [10, -70], [12, -10], [20, 14], [0, 38], [-20, 14], [-12, -10]]), { fill: '#D9566B', shade: '#8E2340', w: 4.5, sx: 4, sy: 5, blur: 3 }) + '</g>' +
      tongue([[250, 760], [286, 610], [330, 540], [384, 548], [420, 566], [466, 532], [516, 552], [560, 760]], [[420, 572], [412, 612], [400, 660]]) +
      dab(C([[230, 330, 'c'], [330, 300], [470, 284], [580, 290, 'c'], [566, 356], [540, 352], [456, 358], [376, 372], [300, 384], [262, 410]]), TEETH) + line([[236, 430], [262, 404], [300, 384], [376, 372], [456, 358], [540, 352], [580, 358]], 3.6, { taper: [1, 1] }));
  },
  laugh() {
    const m = C([[226, 340, 'c'], [276, 376], [346, 392], [424, 380], [500, 350], [560, 314, 'c'], [562, 420], [516, 538], [428, 596], [320, 576], [248, 476]]);
    return cave(m, soft(`<ellipse cx="410" cy="480" rx="100" ry="30" fill="${DEEP}" opacity=".85"/>`, 12) + tongue([[290, 640], [310, 548], [356, 516], [408, 530], [462, 500], [516, 512], [540, 640]], [[410, 534], [408, 556], [402, 580]]) +
      dab(C([[216, 322, 'c'], [276, 366], [346, 382], [424, 370], [500, 340], [580, 284, 'c'], [576, 358], [506, 408], [426, 436], [346, 444], [276, 428]]), TEETH) + line([[216, 330], [242, 396], [280, 430], [346, 444], [426, 436], [506, 408], [576, 358]], 3.6, { taper: [1, 1] }) +
      dab(C([[250, 470, 'c'], [300, 540], [370, 566], [440, 560], [510, 520], [560, 440, 'c'], [600, 620], [260, 660]]), TEETH) + line([[240, 456], [262, 500], [304, 541], [370, 566], [440, 560], [510, 520], [548, 466], [566, 430]], 3.6, { taper: [1, 1] })) +
      crease([[236, 314], [220, 332], [222, 358]]);
  },
  // razzberry: lips shut round the tongue
  blep() {
    const T = [[438, 398], [486, 388], [528, 364], [562, 368], [590, 398], [612, 440], [630, 482], [624, 520], [592, 532], [558, 512], [532, 476], [498, 452], [452, 440]];
    return line([[236, 366], [272, 402], [330, 426], [392, 428], [446, 414]], 9, { taper: [.3, .8], peak: .6 }) + crease([[242, 338], [226, 356], [230, 382]]) +
      cel(C(T), { fill: TNG, shade: TNG_S, glow: '#FFC2BE', sx: 9, sy: 9, lx: 8, ly: 7, blur: 6, w: 5.5, over: line([[500, 412], [542, 424], [572, 456], [592, 496]], 7, { color: '#CF4A62', taper: [.2, .1] }) }) +
      line([[430, 416], [446, 396], [486, 384], [532, 360], [560, 344]], 8, { taper: [.5, .6] }) + line([[438, 452], [456, 456], [478, 474]], 5, { color: '#B98D7A' });
  },
  smug: () => cel(C([[442, 430, 'c'], [470, 426], [496, 412, 'c'], [500, 434], [490, 450], [468, 456], [448, 448]]), { fill: TEETH, w: 5 }) + line([[384, 416], [424, 430], [464, 428], [506, 404], [536, 370], [552, 334]], 10, { taper: [.2, .6], peak: .6 }) + crease([[536, 318], [560, 328], [565, 354]], 8) + line([[426, 476], [462, 480], [496, 466]], 5, { color: '#B98D7A' }),
  // clenched, pushed over by the finger in his cheek
  poked() {
    const m = C([[300, 420, 'c'], [350, 400], [412, 404], [470, 386], [520, 358], [554, 338, 'c'], [562, 390], [530, 446], [472, 474], [410, 464], [350, 444]]);
    return cel(m, { fill: TEETH, w: 5.5, over: soft(`<path d="${C([[330, 450], [410, 482], [474, 492], [540, 460], [572, 396]], false)}" fill="none" stroke="#B9B2CE" stroke-width="16" opacity=".75"/>`, 6) + line([[304, 422], [352, 422], [392, 438], [432, 424], [470, 438], [506, 408], [554, 366]], 5, { color: INK, taper: [.4, .4] }) }) +
      crease([[300, 396], [286, 416], [296, 440]], 7.5) + crease([[546, 326], [566, 334], [572, 352]], 7);
  },
};

// ---------- ears, snout ----------
const EARS = {
  back: [[216, 108], [164, 104], [98, 146], [44, 222], [6, 296, 'c'], ...tuft([6, 296], [[[-8, 352], [36, 334]], [[40, 386], [82, 350]], [[106, 390], [134, 340]]], -1, .2), [174, 288], [190, 236], [214, 180]],
  down: [[216, 108], [166, 108], [110, 156], [72, 244], [52, 330], [46, 360, 'c'], ...tuft([46, 360], [[[54, 412], [84, 384]], [[104, 430], [126, 388]], [[160, 414], [174, 360]]], -1, .2), [184, 300], [190, 240], [214, 180]],
  up: [[214, 112], [160, 66], [84, 44], [18, 66], [-24, 128, 'c'], ...tuft([-24, 128], [[[-42, 180], [2, 162]], [[-2, 212], [46, 176]], [[62, 218], [94, 176]]], -1, .2), [140, 190], [200, 206]],
};
const GLINT = { back: [[172, 164], [116, 226], [76, 296]], down: [[176, 170], [132, 240], [112, 320]], up: [[172, 118], [104, 88], [38, 108]] };
const FAR = {
  rest: [[424, 108], [478, 98], [528, 126], [560, 178], [572, 222, 'c'], ...tuft([572, 222], [[[566, 262], [540, 236]], [[524, 270], [500, 232]]], 1, .2), [462, 200]],
  down: [[418, 112], [474, 108], [526, 150], [554, 214], [558, 262, 'c'], ...tuft([558, 262], [[[540, 300], [522, 268]], [[498, 292], [488, 252]]], 1, .2), [446, 200]],
  up: [[420, 118], [462, 70], [520, 48], [574, 66], [606, 118, 'c'], ...tuft([606, 118], [[[614, 164], [580, 146]], [[570, 188], [540, 152]]], 1, .2), [500, 164], [456, 200]],
};
const FEDGE = { rest: [[486, 100], [528, 126], [559, 178], [570, 222]], down: [[480, 110], [526, 150], [553, 214], [556, 262]], up: [[470, 64], [520, 48], [574, 66], [605, 116]] };
const SNOUT = [[212, 372], [222, 318], [276, 288], [344, 268], [410, 246], [476, 234], [540, 238], [590, 262], [606, 304], [594, 344], [566, 390], [518, 442], [456, 494], [388, 522], [314, 512], [250, 462]];
const JAWS = { hello: [[588, 400], [562, 464], [510, 540], [424, 592], [322, 576], [242, 490]], laugh: [[592, 430], [550, 556], [444, 636], [312, 614], [226, 504]], yawn: [[590, 446], [554, 596], [458, 706], [340, 706], [252, 606], [220, 470]] };
// a finger pushes the cheek in from the left
const DENT = [[268, 380], [252, 354], [216, 338, 's'], [236, 296], [288, 276]], DENTED = [[600, 352], [584, 420], [552, 480], [478, 514], [392, 526], [306, 510], [238, 452], [220, 414, 's'], [252, 406]];

// ---------- moods ----------
// near / far = [shape, degrees] of the ears, jaw = how far the chin drops, hat = its hop, pose = turn and shift of the whole head round the nape
const N = [312, 200, 102, 160], R = [414, 188, 84, 140];
const PH = [[530, 316], [526, 338], [516, 358]];
const MOODS = {
  grin: { mouth: 'grin', near: ['back', 0], far: ['rest', 0], brows: [brow(300, 134, 22, 1.16), brow(434, 124, -24, 1, -1)],
    eyes: () => ball(...R, { rot: 4, px: 20, py: 20, rx: 21, ry: 34, glint: [-.3, -.1], lid: [-7, -37, 0, FUR], under: [60, 60, -1, FUR] }) + ball(...N, { rot: -2, px: 26, py: 22, rx: 24, ry: 38, glint: [-.3, -.1], lid: [-48, -13, 0, FUR], under: [69, 69, -1, FUR] }) },
  glare: { mouth: 'grin', near: ['back', 13], far: ['rest', -12], hat: [0, 4, -3], brows: [brow(304, 147, 17, 1.16), brow(432, 137, -19, 1, -1)],
    eyes: () => ball(...R, { rot: 4, px: 20, py: 20, rx: 21, ry: 34, glint: [-.3, -.1], lid: [4, -16, 0, FUR], under: [43, 43, -3, FUR] }) + ball(...N, { rot: -2, px: 26, py: 22, rx: 24, ry: 38, glint: [-.3, -.1], lid: [-19, 3, 0, FUR], under: [46, 46, -3, FUR] }) },
  blink: { mouth: 'grin', near: ['back', 3], far: ['rest', -2], hat: [0, 1, 0], brows: [brow(301, 140, 18, 1.16), brow(433, 130, -20, 1, -1)],
    eyes: () => shut(...R, 4, 'blink') + shut(...N, -2, 'blink') },
  wait: { mouth: 'wait', near: ['down', 2], far: ['down', 0], hat: [-8, 0, -4], brows: [brow(296, 120, 2, 1.14), brow(440, 106, -6, 1, -1)], pose: { rot: -5 },
    eyes: () => ball(...R, { rot: 4, px: 20, py: -14, rx: 20, ry: 30, lid: [-10, -14, 3], under: [48, 46, 3] }) + ball(...N, { rot: -2, px: 26, py: -14, rx: 23, ry: 33, lid: [-10, -14, 3], under: [56, 52, 3] }) },
  yawn: { mouth: 'yawn', lift: 14, near: ['back', 16], far: ['rest', -14], hat: [-14, 0, -8], phil: null, brows: [arch(286, 98, -14, 1.14), arch(444, 84, 14, 1, -1)], pose: { rot: -14, y: 6 },
    eyes: () => shut(...R, 4, 'tight', -1) + shut(...N, -2, 'tight') + tear(238, 262, 14, 1.15) + tear(466, 236, -20, .95) },
  oh: { mouth: 'oh', lift: 10, near: ['down', -6], far: ['down', 8], hat: [-26, -4, -10], brows: [arch(286, 110, -26, 1.12), arch(446, 98, 24, 1.02, -1)], pose: { rot: 5, y: 8 },
    eyes: () => ball(...R, { rot: 4, px: 14, py: 18, rx: 13, ry: 21, lid: [-60, -34, 0] }) + ball(...N, { rot: -2, px: 18, py: 20, rx: 15, ry: 24, lid: [-34, -68, 0] }) },
  hello: { mouth: 'hello', lift: 40, near: ['up', 6], far: ['up', 0], hat: [-6, -16, 2], brows: [arch(288, 80, -10, 1.14), arch(448, 66, 12, 1, -1)], pose: { rot: -5, y: -6 },
    eyes: () => ball(414, 184, 90, 152, { rot: 4, px: 14, py: 12, rx: 27, ry: 44, big: 1.15 }) + ball(310, 194, 110, 174, { rot: -2, px: 18, py: 14, rx: 32, ry: 50, big: 1.15 }) },
  tease_0: { mouth: 'blep', lift: 26, near: ['back', 22], far: ['up', 4], hat: [-10, 0, 2], brows: [arch(286, 92, -12, 1.14), arch(448, 96, 2, 1, -1)], pose: { rot: 3 },
    eyes: () => ball(...R, { rot: 4, px: -21, py: 32, rx: 15, ry: 22 }) + ball(...N, { rot: -2, px: 30, py: 38, rx: 18, ry: 26 }) },
  tease_1: { mouth: 'laugh', lift: 12, near: ['back', -14], far: ['up', 12], hat: [-12, -6, -8], phil: [[532, 310], [529, 324], [522, 338]], brows: [arch(286, 102, -14, 1.14), arch(444, 88, 14, 1, -1)], pose: { rot: -12, y: 2 },
    eyes: () => shut(...R, 4, 'joy') + shut(...N, -2, 'joy') + tear(236, 232, 52, 1.05) },
  tease_2: { mouth: 'smug', lift: 22, near: ['down', 8], far: ['rest', 0], hat: [-14, 0, -8], brows: [arch(286, 84, -12, 1.18), brow(434, 124, -8, 1, -1)], pose: { rot: -15, y: 2 },
    eyes: () => ball(...R, { rot: 4, px: 22, py: 24, rx: 19, ry: 28, lid: [-6, -12, 2] }) + ball(...N, { rot: -2, px: 28, py: 28, rx: 22, ry: 32, lid: [-16, -22, 2], under: [66, 60, 2] }), front: () => star(494, 446, .86) },
  poked: { mouth: 'poked', lift: 44, dent: true, near: ['up', 16], far: ['up', -8], hat: [6, -44, 12], brows: [arch(284, 62, -14, 1.12), arch(456, 48, 16, 1, -1)], pose: { rot: 7, x: 8 },
    eyes: () => ball(422, 176, 104, 172, { rot: 8, px: -20, py: 24, rx: 12, ry: 18 }) + ball(308, 188, 126, 194, { rot: -6, px: -20, py: 34, rx: 14, ry: 21 }) },
};
export const moods = Object.keys(MOODS);

export function roomHead(mood = 'grin') {
  const M = MOODS[mood], F = new Fig({ contour: 4 }), L = M.lift || 0, [hx, hy, hr] = M.hat || [0, 0, 0];
  const fe = p => bend(p, [440, 140], M.far[1], 160), ne = p => bend(p, [205, 140], M.near[1]);
  F.part(C(fe(FAR[M.far[0]])), fur({ fill: '#25305F', glowOp: .3, over: rim(fe(FEDGE[M.far[0]]), 10) }));
  // skull (it stretches when the eyes go wide), cheek ruff bristling backwards
  const ruff = tuft([274, 494], [[[214, 540], [212, 484]], [[140, 512], [158, 444]], [[84, 446], [128, 374]]], -1, .2);
  const sk = C([[300, 58 - L], [392, 78 - L * .85], [456, 156 - L * .4], [478, 250], [478, 330], [456, 430], [392, 486], [320, 504], [274, 494, 'c'], ...ruff, [122, 310], [128, 220], [156, 134 - L * .4], [218, 76 - L]]);
  F.part(sk, fur({ over: soft(`<ellipse cx="220" cy="200" rx="46" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + rimLight(sk, 7, 5) + line([[196, 412], [190, 438], [170, 458]], 5, { color: FUR_S, opacity: .85 }) + line([[234, 450], [234, 474], [220, 494]], 5, { color: FUR_S, opacity: .85 }) }));
  // snout: one big soft bean, chin tucked in, tip pushed forward
  const jaw = JAWS[M.mouth], sn = M.dent ? [...DENT, ...SNOUT.slice(3, 9), ...DENTED] : jaw ? [...SNOUT.slice(0, 10), ...jaw] : SNOUT, low = (jaw ? jaw.slice(0, 4) : M.dent ? DENTED.slice(0, 4) : SNOUT.slice(9, 14)).map(([x, y]) => [x - 3, y - 2]);
  F.part(C(sn), { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5,
    over: soft(`<ellipse cx="${M.dent ? 284 : 258}" cy="${M.dent ? 366 : 352}" rx="32" ry="${M.dent ? 34 : 24}" fill="#F2705A" opacity="${M.dent ? .8 : .55}"/><ellipse cx="568" cy="326" rx="18" ry="18" fill="#F2705A" opacity=".4"/>`, 9) + rim([[600, 326], ...low], 12) });
  F.raw(MOUTHS[M.mouth](), M.phil === null ? '' : line(M.phil || PH, 5, { taper: [1, .5] }), M.eyes());
  // nose on the very tip
  F.part(C([[538, 226], [584, 226], [612, 250], [604, 286], [570, 304], [530, 298], [504, 270], [512, 242]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: shine(540, 248, 17, 8, -16) });
  F.raw(...M.brows);
  // forehead curl, hat, wave with its spray, near ear
  F.part(tube([[340, 62 - L, 13], [364, 88 - L, 15], [373, 114 - L, 13], [354, 136 - L, 9.5], [332, 124 - L, 6], [337, 106 - L, 2]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, contour: 0, w: 4.5 }));
  const H = new Fig({ contour: 4 }); paperBoat(H); F.sub(H, { x: 365 + hx, y: 82 - L + hy, rot: 9 + hr, s: 1.1 });
  const [shape] = M.near, up = p => p.map(([x, y, k]) => k ? [x, y - L, k] : [x, y - L]), crest = tuft([130, 122], [[[84, 104], [134, 84]], [[96, 12], [194, 14]]], 1, .24), low0 = shape === 'up' ? [[176, 166 + L, 'c'], [140, 150]] : [[150, 220 + L, 'c'], [128, 164]];
  const wave = C(up([...low0, [130, 122, 'c'], ...crest, [252, 0], [304, 30], [314, 92, 'c'], [290, 78], [268, 90], [248, 110], [222, 130], [190, shape === 'up' ? 150 + L : 190 + L, 'c']])), ear = C(ne(EARS[shape]));
  F.part(wave, fur({ glowOp: .75, sx: 10, sy: 12, over: rimLight(wave, 6, 7) + line(up([[180, 112], [190, 66], [228, 38], [272, 38]]), 10, { color: '#A9C2FF', opacity: .85 }) + line(up([[212, 110], [226, 80], [260, 60]]), 6, { color: '#A9C2FF', opacity: .5 }) }));
  F.part(ear, fur({ over: rimLight(ear, 7, 8) + line(ne(GLINT[shape]), 9, { color: FUR_G, opacity: .45 }) }));
  if (M.dent) F.raw(...[-26, 0, 26].map(a => at(222, 378, a, 1, line([[-46, 0], [-100, 0]], 13, { color: '#FFF3B0', taper: [.9, .15], peak: .15 }))), line([[296, 350], [318, 340]], 5, { taper: [.6, .1], peak: .2 }), line([[302, 384], [326, 386]], 5, { taper: [.6, .1], peak: .2 }), line([[292, 410], [312, 420]], 5, { taper: [.6, .1], peak: .2 }));
  if (M.front) F.raw(M.front());
  return F;
}
const place = (M) => { const { rot = 0, x = 0, y = 0 } = MOODS[M].pose || {}; return { x, y, rot: 10 + rot, s: .77 }; };
export const headOn = (mood = 'grin') => new Fig({ contour: 4 }).sub(new Fig().sub(roomHead(mood), { x: -PIV[0], y: -PIV[1] }), place(mood));
export function crownOf(mood) { const { x, y, rot, s } = place(mood), a = rot * Math.PI / 180, dx = (314 - PIV[0]) * s, dy = (84 - (MOODS[mood].lift || 0) * .9 - PIV[1]) * s; return [x + dx * Math.cos(a) - dy * Math.sin(a), y + dx * Math.sin(a) + dy * Math.cos(a), rot - 2, 328 * s].map(v => +v.toFixed(1)); }
