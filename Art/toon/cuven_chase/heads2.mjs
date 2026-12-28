// Two new acting heads for Cuven on the construction of head.mjs (640 canvas, nape at PIV).
//   roarFig()  running full tilt, comic roar, everything soft streams to the left. No hat: it has blown off (paperBoat).
//   takeFig()  the big "take": skull stretched up, eyes out of the outline, jaw on the floor.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid } from '../../lib/toon.mjs';
import { lock, fur, FUR, FUR_S, FUR_G, CRM, CRM_S, TAN, TAN_S } from './head.mjs';
const MOUTH = '#6B1D2E', TNG = '#F4747C', TNG_S = '#C23A57';
const muzzlePaint = { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5 };
const nose = (x = 0, y = 0, r = 0, s = 1) => `<g transform="translate(${414 + x} ${296 + y}) rotate(${r}) scale(${s}) translate(-414 -296)">` + cel(C([[414, 258], [456, 264], [472, 290], [452, 322], [414, 336], [376, 324], [356, 294], [372, 266]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: shine(392, 282, 15, 8, -16) }) + `</g>`;
const brow = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-46, 6], [-34, -14], [2, -20], [38, -12], [50, 8], [40, 20], [8, 16], [-28, 24]]), { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 4.5 }) + `</g>`;
// egg eye with a slanted fur lid that follows the brow
function eggEye(cx, cy, w, h, { rot = 0, px = 0, py = 0, rx = 20, ry = 34, lid = null, lw = 5 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), id = uid('e');
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="#FFFDF6"/><g clip-path="url(#${id})">` +
    soft(`<path d="${e}" fill="none" stroke="#A9B4DC" stroke-width="10" transform="translate(4 5)" opacity=".6"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${px - rx * .3}" cy="${py - ry * .42}" rx="${rx * .34}" ry="${ry * .3}" fill="#fff"/>` + (rx > 14 ? `<circle cx="${px + rx * .34}" cy="${py + ry * .42}" r="${rx * .15}" fill="#fff" opacity=".85"/>` : '') +
    (lid ? `<path d="M${-w} ${-h}H${w}V${lid[1]}L${-w} ${lid[0]}Z" fill="${FUR}"/><path d="M${-w} ${lid[0]}L${w} ${lid[1]}" stroke="${INK}" stroke-width="${lw * 1.2}"/>` : '') + `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/></g>`;
}

export function roarFig() {
  const F = new Fig({ contour: 4 });
  // far ear, whipped up and back behind the skull
  F.part(C([[446, 160], [474, 104], [458, 38], [392, 0], [300, -24], [200, -62], [120, -100, 'c'], ...lock([120, -100], [24, -120], [82, -72], 1), ...lock([82, -72], [-4, -52], [84, -34], 1), ...lock([84, -34], [38, 16], [130, 0], 1), [210, 22], [300, 66], [360, 120]]), fur({ fill: '#25305F', glowOp: .35, over: line([[410, 40], [310, 6], [200, -34], [130, -66]], 8, { color: FUR_G, opacity: .3 }) }));
  // skull; the cheek ruff streams back
  F.part(C([[300, 58], [392, 78], [456, 156], [474, 250], [474, 330], [460, 440], [400, 520], [330, 540], [262, 520, 'c'],
    ...lock([262, 520], [170, 540], [186, 478], -1), ...lock([186, 478], [92, 482], [136, 420], -1), ...lock([136, 420], [46, 398], [122, 350], -1), [122, 300], [130, 220], [158, 134], [220, 76]]),
    fur({ over: soft(`<ellipse cx="220" cy="220" rx="40" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + line([[212, 420], [190, 432], [160, 434]], 5, { color: FUR_S, opacity: .85 }) + line([[226, 480], [206, 494], [180, 502]], 5, { color: FUR_S, opacity: .85 }) }));
  // jaw, dropped wide and swung back; the upper muzzle juts out over it
  F.part(C([[207, 384, 's'], [300, 370], [480, 360], [522, 376], [514, 446], [502, 540], [456, 618], [378, 642], [300, 616], [242, 546], [217, 474], [209, 420]]), muzzlePaint);
  const m = C([[238, 396, 'c'], [300, 380], [440, 350], [576, 336, 'c'], [506, 404], [488, 500], [440, 582], [376, 600], [316, 576], [266, 512], [242, 450]]), mid = uid('mo');
  const X = [cel(m, { fill: MOUTH, w: 5, detail: soft(`<ellipse cx="430" cy="462" rx="80" ry="44" fill="#3A0D1C" opacity=".85"/>`, 12) })];
  // tongue: swells out of the throat, rolls over the near lip and flaps in the wind
  const T = C([[560, 640], [540, 560], [490, 512], [430, 504], [380, 520], [330, 502], [270, 478], [206, 494], [150, 526], [98, 520], [52, 488], [16, 500], [10, 540], [44, 576], [104, 600], [168, 594], [222, 566], [262, 548], [294, 553], [330, 620], [440, 700]]);
  const tp = { fill: TNG, shade: TNG_S, glow: '#FFC2BE', sx: 6, sy: 12, lx: 5, ly: 6, blur: 6, w: 5, over: line([[440, 540], [380, 556], [330, 532], [270, 514], [210, 530], [152, 560], [100, 560], [62, 540]], 5, { color: '#CF4A62' }) };
  const lip = `<clipPath id="${mid}"><path d="${m}"/><path d="M-100 440H296V700H-100Z"/></clipPath>`;
  X.push(lip + `<g clip-path="url(#${mid})">${cel(T, tp)}</g><clipPath id="${mid}r"><path d="M294 300H700V700H294Z"/></clipPath><path d="${m}" clip-path="url(#${mid}r)" fill="none" stroke="${INK}" stroke-width="5"/>`);
  F.under.push(`<g clip-path="url(#${mid})"><path d="${T}" stroke-width="8"/></g>`);
  F.raw(...X);
  // upper muzzle with the teeth hanging under it
  const bite = C([[240, 398, 'c'], [300, 372], [440, 340], [578, 320, 'c'], [560, 384, 'c'], [500, 402], [424, 410], [352, 434], [296, 440], [256, 420, 's'], [240, 398, 'c']]);
  F.part(bite, { fill: '#FFFDF6', shade: '#C9C2D8', sx: 4, sy: 6, blur: 4, w: 4.5, contour: 0 });
  F.part(C([[205, 376], [216, 320], [280, 284], [350, 264], [424, 242], [504, 250], [564, 284], [592, 330], [580, 358], [548, 354], [478, 366], [412, 368], [346, 394], [290, 406], [246, 402], [224, 414], [209, 412, 's']]), { ...muzzlePaint, shade: null, ink: C([[240, 396], [290, 407], [346, 394], [412, 368], [478, 366], [548, 354], [580, 358], [592, 330], [564, 284], [504, 250], [424, 242], [350, 264], [280, 284], [216, 320], [205, 376], [209, 412]], false), 
    over: soft(`<path d="${C([[300, 414], [350, 402], [412, 376], [480, 374], [548, 362], [590, 364], [602, 326], [574, 284]], false)}" fill="none" stroke="${CRM_S}" stroke-width="16" opacity=".6" stroke-linecap="round"/>`, 7) + soft(`<ellipse cx="246" cy="350" rx="28" ry="24" fill="#F2705A" opacity=".55"/><ellipse cx="560" cy="312" rx="18" ry="18" fill="#F2705A" opacity=".45"/>`, 9) });
  F.raw(line([[254, 372], [236, 392], [240, 420]], 7, { taper: [.2, .2] }), line([[424, 326], [426, 346], [422, 360]], 4.5, { taper: [1, .5] }));
  F.raw(eggEye(306, 204, 100, 162, { rot: -2, px: 23, py: 17, rx: 24, ry: 39, lid: [-82, -22] }), eggEye(403, 196, 86, 148, { rot: 4, px: 18, py: 15, rx: 21, ry: 36, lid: [-14, -76] }), nose(20, -12, -4));
  F.raw(brow(284, 136, 21, 1.12), brow(440, 118, -23, 1.04, -1));
  // quiff swept back, curl torn loose
  F.part(C([[330, 92, 'c'], [326, 52], [280, 22], [214, 18], [150, 30], [84, 14, 'c'], [98, 56], [70, 78, 'c'], [110, 110], [150, 160], [190, 176, 'c'], [214, 130], [256, 100], [296, 84]]), fur({ glowOp: .75, sx: 10, sy: 12, over: line([[130, 58], [190, 48], [250, 48], [296, 66]], 10, { color: '#A9C2FF', opacity: .85 }) + line([[150, 92], [194, 82], [240, 80]], 6, { color: '#A9C2FF', opacity: .5 }) }));
  F.part(tube([[404, 62, 12], [376, 50, 15], [348, 62, 14], [342, 88, 10], [362, 100, 7], [374, 84, 2]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.5, contour: 0 }));
  // near ear, streaming like a flag
  F.part(C([[216, 112], [160, 92], [90, 100], [10, 90], [-70, 50, 'c'], ...lock([-70, 50], [-164, 42], [-118, 84], 1), ...lock([-118, 84], [-196, 112], [-122, 134], 1), ...lock([-122, 134], [-170, 186], [-84, 178], 1), [-10, 196], [70, 230], [140, 246], [196, 220], [226, 160]]),
    fur({ over: line([[176, 140], [90, 142], [0, 130], [-70, 100]], 9, { color: FUR_G, opacity: .45 }) }));
  return F;
}

export function takeFig() {
  const F = new Fig({ contour: 4 });
  // ears shot straight up
  F.part(C([[404, 70], [420, -20], [432, -120], [474, -218], [524, -270, 'c'], ...lock([524, -270], [560, -330], [566, -262], 1), ...lock([566, -262], [616, -300], [600, -226], 1), ...lock([600, -226], [650, -232], [610, -166], 1), [592, -80], [546, 10], [464, 100]]), fur({ fill: '#25305F', glowOp: .35, over: line([[462, 20], [486, -100], [544, -210]], 8, { color: FUR_G, opacity: .3 }) }));
  F.part(C([[160, 120], [94, 30], [40, -80], [14, -180, 'c'], ...lock([14, -180], [-34, -244], [38, -240], 1), ...lock([38, -240], [18, -324], [88, -274], 1), ...lock([88, -274], [104, -350], [136, -262], 1), [196, -170], [226, -40], [250, 90], [214, 140]]), fur({ over: line([[160, 50], [104, -70], [72, -190]], 9, { color: FUR_G, opacity: .45 }) }));
  // stretched skull, ruff bristling
  F.part(C([[306, -40], [384, -24], [436, 50], [456, 170], [464, 300], [458, 440], [400, 540], [320, 560], [270, 540, 'c'],
    ...lock([270, 540], [214, 590], [204, 524], -1), ...lock([204, 524], [136, 556], [150, 474], -1), ...lock([150, 474], [78, 480], [128, 404], -1), ...lock([128, 404], [66, 388], [134, 340], -1), [146, 240], [158, 130], [186, 30], [238, -26]]),
    fur({ over: soft(`<ellipse cx="206" cy="230" rx="30" ry="90" fill="${FUR_G}" opacity=".3"/>`, 16) + line([[190, 420], [186, 450], [166, 476]], 5, { color: FUR_S, opacity: .85 }) + line([[222, 476], [222, 506], [208, 530]], 5, { color: FUR_S, opacity: .85 }) }));
  // quiff on end
  F.part(C([[300, -20, 'c'], [292, -90], [262, -150, 'c'], [306, -140], [330, -112], [340, -170], [322, -226, 'c'], [372, -186], [388, -120], [420, -140], [440, -150, 'c'], [430, -90], [420, -20, 'c']]), fur({ glowOp: .75, sx: 8, sy: 10, over: line([[366, -80], [364, -140], [350, -178]], 8, { color: '#A9C2FF', opacity: .6 }) }));
  // jaw on the floor
  F.part(C([[212, 330], [222, 270], [280, 236], [350, 216], [424, 200], [496, 222], [540, 262], [552, 330], [548, 470], [520, 610], [462, 700], [384, 722], [304, 694], [240, 600], [212, 460]]), { ...muzzlePaint,
    over: soft(`<ellipse cx="250" cy="336" rx="26" ry="26" fill="#F2705A" opacity=".55"/><ellipse cx="532" cy="300" rx="16" ry="20" fill="#F2705A" opacity=".45"/>`, 9) });
  const m = C([[258, 394, 's'], [320, 366], [398, 346], [470, 348], [518, 368, 's'], [518, 470], [492, 592], [444, 664], [382, 678], [318, 654], [270, 570], [250, 470]]);
  F.raw(cel(m, { fill: MOUTH, w: 5, detail: soft(`<ellipse cx="392" cy="488" rx="66" ry="60" fill="#3A0D1C" opacity=".85"/>`, 12) +
    cel(C([[240, 760], [272, 610], [318, 560], [368, 566], [388, 584], [414, 562], [462, 552], [500, 600], [530, 760]]), { fill: TNG, shade: TNG_S, glow: '#FFC2BE', sx: 8, sy: 8, blur: 6, w: 4.5, over: line([[388, 588], [390, 624], [384, 652]], 5, { color: '#CF4A62' }) }) +
    dab(C([[230, 340, 'c'], [390, 320], [540, 340, 'c'], [534, 402, 'c'], [470, 394], [398, 396], [320, 420], [240, 452, 'c']]), '#FFFDF6') + line([[246, 448], [320, 420], [398, 396], [470, 394], [530, 401]], 3.5, { taper: [1, 1] }) }));
  F.raw(line([[404, 290], [405, 316], [402, 336]], 4.5, { taper: [1, .5] }));
  // eyes jump clean out of the head
  const pop = (x, y, w, h, o) => { const G = new Fig({ contour: 4 }); G.edge(ellipse(0, 0, w / 2 - 2, h / 2 - 3)); F.sub(G, { x, y, rot: o.rot }); return eggEye(x, y, w, h, o); };
  const far = pop(412, 24, 122, 292, { rot: 9, px: 14, py: 44, rx: 9, ry: 14 }), near = pop(300, 34, 140, 320, { rot: -5, px: 24, py: 46, rx: 10, ry: 15 });
  F.raw(far, near, nose(-10, -58, 0, 1.04));
  F.raw(brow(262, -172, -20, 1.05), brow(446, -166, 22, 1, -1));
  return F;
}
