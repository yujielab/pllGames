// Cuven's duelling head, same construction as base_cuven.mjs (640 canvas, nape at PIV), turned further to the right: the nose is the tip of the snout.
import { INK, C, cel, Fig, line, dab, shine, tube, soft, uid } from '../result/toon.mjs';
import { rim } from './head_keel.mjs';
import { bend } from '../rivals/cuven_head.mjs';
import { lock, fur, paperBoat, FUR, FUR_S, FUR_G, CRM, CRM_S, TAN, TAN_S } from './base_cuven.mjs';
export { PIV } from './base_cuven.mjs';
const brow = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-50, 4], [-36, -16], [2, -22], [40, -12], [54, 10], [42, 24], [8, 18], [-30, 24]]), { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 5 }) + `</g>`;
function eggEye(cx, cy, w, h, { rot = 0, px = 0, py = 0, rx = 20, ry = 34, lid = null, lw = 5.5, under = 0 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), id = uid('e');
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="#FFFDF6"/><g clip-path="url(#${id})">` +
    soft(`<path d="${e}" fill="none" stroke="#A9B4DC" stroke-width="10" transform="translate(4 5)" opacity=".6"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${px - rx * .3}" cy="${py - ry * .1}" rx="${rx * .32}" ry="${ry * .26}" fill="#fff"/><circle cx="${px + rx * .34}" cy="${py + ry * .5}" r="${rx * .15}" fill="#fff" opacity=".85"/>` +
    (lid ? `<path d="M${-w} ${-h}H${w}V${lid[1]}L${-w} ${lid[0]}Z" fill="${FUR}"/><path d="M${-w} ${lid[0]}L${w} ${lid[1]}" stroke="${INK}" stroke-width="${lw * 1.25}"/>` : '') +
    (under ? `<path d="M${-w} ${h}V${h / 2 - under}Q0 ${h / 2 - under * 2.1} ${w} ${h / 2 - under}V${h}Z" fill="${FUR}"/><path d="M${-w} ${h / 2 - under}Q0 ${h / 2 - under * 2.1} ${w} ${h / 2 - under}" fill="none" stroke="${INK}" stroke-width="${lw * .8}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/></g>`;
}
// t = 1: the eye twitches, brows press down, the ear flicks
export function duelCuven({ t = 0 } = {}) {
  const F = new Fig({ contour: 4 });
  // far ear, lifted a little by the forward lunge
  const fe = p => bend(p, [440, 140], -12 * t, 160);
  F.part(C(fe([[424, 108], [478, 98], [528, 126], [560, 178], [572, 222, 'c'], ...lock([572, 222], [566, 262], [540, 236], 1), ...lock([540, 236], [524, 270], [500, 232], 1), [462, 200]])), fur({ fill: '#25305F', glowOp: .3, over: rim(fe([[486, 100], [528, 126], [559, 178], [570, 222]]), 10) }));
  // skull, cheek ruff bristling backwards
  F.part(C([[300, 58], [392, 78], [456, 156], [478, 250], [478, 330], [456, 430], [392, 486], [320, 504], [274, 494, 'c'],
    ...lock([274, 494], [214, 540], [212, 484], -1), ...lock([212, 484], [140, 512], [158, 444], -1), ...lock([158, 444], [84, 446], [128, 374], -1), [122, 310], [128, 220], [156, 134], [218, 76]]),
    fur({ over: soft(`<ellipse cx="220" cy="200" rx="46" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + line([[196, 412], [190, 438], [170, 458]], 5, { color: FUR_S, opacity: .85 }) + line([[234, 450], [234, 474], [220, 494]], 5, { color: FUR_S, opacity: .85 }) }));
  // snout: one big soft bean, chin tucked in, tip pushed forward
  F.part(C([[212, 372], [222, 318], [276, 288], [344, 268], [410, 246], [476, 234], [540, 238], [590, 262], [606, 304], [594, 344], [566, 390], [518, 442], [456, 494], [388, 522], [314, 512], [250, 462]]), { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5,
    over: soft(`<ellipse cx="258" cy="352" rx="32" ry="24" fill="#F2705A" opacity=".55"/><ellipse cx="568" cy="326" rx="18" ry="18" fill="#F2705A" opacity=".4"/>`, 9) + rim([[600, 326], [588, 354], [562, 392], [516, 440], [454, 491], [388, 519]], 12) });
  // the grin: clenched teeth, one long curve that climbs up the cheek
  const top = [[232, 360, 'c'], [272, 400], [340, 421], [420, 414], [494, 386], [558, 348, 'c']], m = C([...top, [540, 402], [486, 450], [408, 475], [328, 465], [262, 424]]);
  F.raw(cel(m, { fill: '#FFFDF6', w: 5.5, over: soft(`<path d="${C([[250, 430], [328, 474], [410, 484], [490, 458], [556, 390]], false)}" fill="none" stroke="#B9B2CE" stroke-width="18" opacity=".75"/>`, 6) + line([[242, 372], [288, 424], [346, 444], [418, 442], [490, 416], [552, 360]], 4.5, { color: '#A79BBE', taper: [.3, .3] }) }),
    line([[240, 334], [224, 352], [226, 378]], 8, { taper: [.2, .2] }), line([[548, 334], [566, 340], [572, 356]], 6, { taper: [.2, .2] }), line([[356, 500], [388, 503], [418, 494]], 4, { color: '#A97C6C' }), line([[530, 316], [526, 338], [516, 358]], 5, { taper: [1, .5] }));
  F.raw(eggEye(414, 188, 84, 140, { rot: 4, px: 20, py: 20, rx: 21, ry: 34, lid: t ? [14, -26] : [8, -52], under: 7 + 12 * t }), eggEye(312, 200, 102, 160, { rot: -2, px: 26, py: 22, rx: 24, ry: 38, lid: t ? [-30, 14] : [-66, 4], under: 8 + 16 * t }));
  // nose on the very tip
  F.part(C([[538, 226], [584, 226], [612, 250], [604, 286], [570, 304], [530, 298], [504, 270], [512, 242]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: shine(540, 248, 17, 8, -16) });
  F.raw(brow(300 + 4 * t, 134 + 13 * t, 22 - 5 * t, 1.16), brow(434 - 2 * t, 124 + 13 * t, -24 + 5 * t, 1.0, -1));
  // forehead curl, hat, wave, near ear: as in the model sheet
  F.part(tube([[340, 62, 13], [364, 88, 15], [373, 114, 13], [354, 136, 9.5], [332, 124, 6], [337, 106, 2]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, contour: 0, w: 4.5 }));
  const H = new Fig({ contour: 4 }); paperBoat(H); F.sub(H, { x: 372, y: 82 + 4 * t, rot: 10 - 3 * t, s: 1.1 });
  F.part(C([[150, 220, 'c'], [128, 150], [146, 62], [204, 6], [268, 2], [310, 36], [314, 92, 'c'], [290, 78], [268, 90], [248, 110], [222, 130], [190, 190, 'c']]), fur({ glowOp: .75, sx: 10, sy: 12, over: line([[176, 118], [186, 64], [226, 30], [270, 30]], 10, { color: '#A9C2FF', opacity: .85 }) + line([[212, 110], [224, 78], [258, 58]], 6, { color: '#A9C2FF', opacity: .5 }) }));
  const ne = p => bend(p, [205, 140], 13 * t);
  F.part(C(ne([[216, 108], [164, 104], [98, 146], [44, 222], [6, 296, 'c'], ...lock([6, 296], [-8, 352], [36, 334], -1), ...lock([36, 334], [40, 386], [82, 350], -1), ...lock([82, 350], [106, 390], [134, 340], -1), [174, 288], [190, 236], [214, 180]])), fur({ over: line(ne([[172, 164], [116, 226], [76, 296]]), 9, { color: FUR_G, opacity: .45 }) }));
  return F;
}
