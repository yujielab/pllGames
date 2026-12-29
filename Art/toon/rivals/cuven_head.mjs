// Cuven the sea dog: the head of cuven_seadog/head.mjs with a full set of acting moods. 640 canvas, 3/4 view to the right, nape at PIV.
//   cuvenHeadFig(mood, act)   act changes one frame: look [x, y], blink true, eyes {...}, mouth, chin, brow [dy, turn], ear [near, far] in degrees (the tips lag behind),
//                             bare (no hat), limp (wet hair), wear(eyes) => goggles, hat { x, y, rot }, fish degrees (the fish on the wet hat), lidN / lidF
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, poly, uid, sw, LW } from './ink.mjs';
import { rimLight } from '../cuven/rim.mjs';
import { mask, snorkel, fish, drop } from './props.mjs';
export const FUR = '#2D3A72', FUR_S = '#12132F', FUR_G = '#7BA0EE', CRM = '#F3EADB', CRM_S = '#C39A86', TAN = '#E8A050', TAN_S = '#B5652A';
export const PAPER = '#FCF1D3', PAPER_S = '#E3C88F', PAPER_D = '#CDAA6B', CORAL = '#FF6B57', PIV = [300, 452];
const MOUTH = '#6B1D2E', TNG = '#F4747C', TNG_S = '#C23A57', TEETH = '#FFFDF6';
export function lock(a, t, b, dir = 1, k = .2) {
  const m = (p, q, s) => [(p[0] + q[0]) / 2 + (q[1] - p[1]) * s, (p[1] + q[1]) / 2 - (q[0] - p[0]) * s];
  return [m(a, t, dir > 0 ? k : -k * .55), [...t.slice(0, 2), 'c'], m(t, b, dir > 0 ? -k * .55 : k), [...b.slice(0, 2), 'c']];
}
// swings points round a pivot, the further out the more: ears and tails that lag behind
export const bend = (pts, [px, py], deg, len = 250, p = 1.2) => deg ? pts.map(([x, y, k]) => { const a = deg * Math.PI / 180 * Math.min(1.3, (Math.hypot(x - px, y - py) / len) ** p), c = Math.cos(a), s = Math.sin(a), q = [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c]; return k ? [...q, k] : q; }) : pts;
// crisp light on the sunny side; it grows with the ink, or it would drown in it on a small head
const lit = d => rimLight(d, (3.4 + 3.6 * LW.k) * LW.light, 3.8 + 3.8 * LW.k);
export const fur = (o = {}) => ({ fill: FUR, shade: FUR_S, shadeOp: .75, glow: FUR_G, glowOp: .55, sx: 18, sy: 18, lx: 11, ly: 12, blur: 9, w: 5, ...o });

// the paper boat, folded from a sea chart. Origin = middle of the hull bottom, about 250 wide
export function paperBoat(F, rider) {
  const L = [-134, -92], R = [136, -100], bl = [-78, 0], br = [82, 0], top = [2, -168], mid = [2, -40];
  const blue = d => `<g fill="none" stroke="#7CC6E2" stroke-width="${sw(3.2)}" opacity=".9">${d.map(q => `<path d="${q}"/>`).join('')}</g>`;
  F.part(poly([L, [0, -74], R, br, bl]), { fill: PAPER_D, w: 4.5 });
  F.part(poly([top, [66, -46], [2, -30], [-64, -46]]), { fill: PAPER, w: 5, detail: blue(['M-50 -120C-24 -140 10 -108 50 -128', 'M-70 -84C-26 -104 10 -72 70 -92']) + dab(poly([top, [80, -40], [2, -20]]), PAPER_S, .8), over: `<path d="M2 -168V-30" stroke="#B08A4E" stroke-width="${sw(3)}"/>` });
  if (rider) F.sub(rider.fig, rider);
  F.part(poly([L, mid, R, br, bl]), { fill: PAPER, w: 5, detail: dab(poly([mid, R, br, [24, 0]]), PAPER_S, .75) + blue(['M-150 -40C-90 -70 -40 -10 20 -34S110 -60 150 -40', 'M-150 -14C-90 -44 -40 16 20 -8S110 -34 150 -14']),
    over: `<path d="M${L}L${mid}L${R}" fill="none" stroke="${CORAL}" stroke-width="17"/><path d="M-104 -50L-60 -24L6 -12L62 -28L108 -64" fill="none" stroke="${CORAL}" stroke-width="${sw(4.5)}" stroke-dasharray="2 ${sw(10)}" stroke-linecap="round"/>` });
}
const corner = (a, b) => line(a, 7, { taper: [.2, .2] }) + line(b, 7, { taper: [.2, .2] });
const tongue = (d, l) => cel(C(d), { fill: TNG, shade: TNG_S, w: 0, sx: 8, sy: 8, blur: 6, over: line(l, 6, { color: '#CF4A62' }) });
const MOUTHS = {
  calm: () => line([[250, 418], [320, 446], [410, 440], [480, 408], [522, 350]], 8.5, { taper: [.4, .5], peak: .5 }) + corner([[262, 398], [246, 414], [248, 436]], [[504, 334], [525, 346], [529, 370]]) + line([[366, 482], [398, 488], [428, 479]], 5, { color: '#B98D7A' }),
  smirk() {
    const m = C([[250, 420, 'c'], [334, 440], [430, 420], [532, 334, 'c'], [530, 396], [476, 452], [404, 474], [322, 462]]);
    return cel(m, { fill: TEETH, w: 5, over: dab(C([[330, 484], [400, 462], [474, 436], [540, 370], [540, 490], [400, 510]]), '#D9CFC6', .55) }) + corner([[256, 396], [242, 416], [246, 440]], [[514, 314], [536, 328], [538, 354]]);
  },
  happy() {
    const top = [[232, 372, 'c'], [292, 414], [352, 426], [408, 410], [464, 404], [534, 344, 'c']], m = C([...top, [530, 418], [480, 490], [402, 516], [322, 498], [260, 442]]);
    return cel(m, { fill: MOUTH, w: 5, detail: tongue([[300, 550], [316, 482], [364, 460], [400, 470], [440, 454], [486, 464], [504, 530], [400, 570]], [[402, 474], [398, 494], [392, 516]]) +
      dab(C([[222, 362, 'c'], [292, 406], [352, 418], [408, 402], [464, 396], [544, 334, 'c'], [530, 386], [470, 438], [408, 444], [352, 460], [284, 440]]), TEETH) + line([[254, 410], [288, 440], [352, 460], [408, 444], [470, 437], [526, 386]], 3.4, { taper: [1, 1] }) }) + corner([[238, 348], [226, 366], [230, 390]], [[518, 324], [537, 336], [539, 360]]);
  },
  laugh() {
    const m = C([[230, 354, 'c'], [288, 392], [350, 402], [412, 386], [468, 378], [532, 322, 'c'], [552, 420], [514, 526], [420, 584], [320, 564], [250, 470]]);
    return cel(m, { fill: MOUTH, w: 5, detail: soft(`<ellipse cx="400" cy="462" rx="100" ry="30" fill="#3A0D1C" opacity=".8"/>`, 12) + tongue([[280, 640], [296, 540], [350, 506], [402, 520], [452, 496], [512, 510], [540, 640]], [[404, 524], [402, 552], [396, 580]]) +
      dab(C([[218, 338, 'c'], [288, 382], [350, 392], [412, 376], [468, 368], [546, 306, 'c'], [538, 374], [476, 420], [414, 426], [350, 444], [284, 430]]), TEETH) + line([[252, 406], [286, 431], [350, 444], [414, 426], [476, 419], [540, 368]], 3.4, { taper: [1, 1] }) }) + corner([[240, 330], [226, 348], [230, 372]], [[514, 300], [535, 312], [538, 338]]);
  },
  grit() {
    const m = C([[238, 434, 's'], [262, 394], [330, 384], [400, 392], [470, 370], [534, 340, 's'], [552, 388], [518, 446], [440, 478], [350, 488], [270, 476]]);
    return cel(m, { fill: TEETH, w: 5.5, shade: '#C9BFD0', shadeOp: .7, sx: 5, sy: 9, blur: 5 }) + line([[244, 440], [330, 436], [404, 440], [480, 416], [544, 382]], 5, { taper: [1, 1] }) + corner([[250, 402], [230, 424], [234, 452]], [[526, 318], [550, 330], [558, 356]]);
  },
  shout() {
    const m = C([[240, 484, 's'], [250, 422], [306, 388], [380, 386], [454, 368], [514, 370], [540, 418, 's'], [524, 488], [462, 540], [380, 556], [292, 542]]);
    return cel(m, { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="400" cy="470" rx="90" ry="26" fill="#3A0D1C" opacity=".8"/>`, 10) + tongue([[300, 600], [326, 520], [370, 502], [410, 508], [462, 492], [500, 520], [510, 600]], [[408, 512], [406, 530], [402, 548]]) +
      dab(C([[220, 480, 'c'], [230, 400], [304, 370], [460, 350], [540, 350], [576, 420, 'c'], [540, 418], [470, 408], [382, 426], [300, 434], [256, 460]]), TEETH) + line([[236, 476], [258, 456], [300, 434], [382, 426], [470, 408], [560, 420]], 3.4, { taper: [1, 1] }) });
  },
  panic() {
    const m = C([[252, 420, 's'], [292, 396], [326, 410], [362, 392], [404, 402], [440, 380], [482, 386], [524, 352, 's'], [542, 398], [530, 442], [488, 466], [452, 462], [414, 486], [372, 478], [332, 494], [294, 478], [262, 466]]);
    return cel(m, { fill: TEETH, w: 5.5, shade: '#C9BFD0', shadeOp: .7, sx: 4, sy: 8, blur: 5 }) + line([[254, 444], [292, 434], [328, 450], [366, 434], [408, 442], [446, 420], [486, 426], [538, 394]], 5, { taper: [1, 1] });
  },
};
export const WHISTLE_HOLE = [[388, 424], [398, 388], [436, 370], [474, 384], [490, 420], [474, 458], [436, 472], [400, 460]];
Object.assign(MOUTHS, {
  // nyah: lips shut round the tongue
  blep() {
    const T = C([[366, 420], [398, 414], [438, 408], [468, 410], [480, 446], [482, 492], [470, 532], [436, 548], [402, 536], [384, 500], [372, 458]]);
    return line([[238, 376], [282, 412], [332, 428], [386, 424], [440, 412], [488, 392], [532, 350]], 9, { taper: [.4, .4], peak: .5 }) + corner([[244, 350], [230, 368], [232, 392]], [[514, 328], [535, 340], [538, 364]]) +
      cel(T, { fill: TNG, shade: TNG_S, glow: '#FFC2BE', sx: 8, sy: 9, lx: 7, ly: 6, blur: 5, w: 5, over: line([[424, 424], [428, 456], [430, 496]], 7, { color: '#CF4A62', taper: [.3, .1] }) }) + line([[356, 427], [398, 420], [440, 411], [486, 394]], 9, { taper: [.6, .6] });
  },
  // lips round two fingers (the hand is drawn over it, WHISTLE_HOLE tells where it goes in)
  whistle: () => cel(C(WHISTLE_HOLE), { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="436" cy="410" rx="44" ry="26" fill="#3A0D1C" opacity=".9"/>`, 8) }) + line([[360, 396], [372, 382], [388, 374]], 6, { taper: [.2, .2] }) + line([[366, 462], [380, 478], [400, 486]], 6, { taper: [.2, .2] }) + line([[496, 368], [508, 380], [513, 396]], 6, { taper: [.2, .2] }),
  // lips like the spout of a watering can, to the right
  spout: () => cel(C([[470, 420], [486, 396], [520, 384], [550, 392], [558, 416], [544, 440], [510, 448], [480, 442]]), { fill: '#EAD9C4', shade: CRM_S, glow: '#fff', sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 5 }) + cel(ellipse(538, 414, 13, 17), { fill: MOUTH, w: 4.6 }) + line([[448, 396], [440, 418], [446, 442]], 6, { taper: [.3, .3] }),
  // hic!
  hic: () => cel(C([[388, 428], [402, 400], [436, 388], [470, 396], [484, 420], [470, 452], [434, 464], [400, 454]]), { fill: MOUTH, w: 5.5, detail: tongue([[396, 500], [404, 450], [430, 438], [446, 446], [464, 436], [480, 450], [480, 500]], [[446, 448], [446, 456], [445, 462]]) }) + corner([[374, 408], [366, 426], [372, 444]], [[488, 376], [502, 388], [506, 406]]),
  // cheeks full of air, lips pressed together
  pout: () => line([[384, 428], [410, 410], [440, 424], [472, 402]], 12, { taper: [.75, .75] }),
  // a storm in his face (from the right): the lips are blown off the teeth, the cheek fills like a sail
  gust() {
    const m = C([[532, 344, 's'], [486, 372], [412, 388], [330, 380], [258, 356], [204, 346], [170, 374], [164, 416], [190, 450], [250, 462], [330, 458], [412, 450], [488, 424], [540, 378, 's']]);
    return cel(m, { fill: TEETH, w: 5.5, shade: '#C9BFD0', shadeOp: .7, sx: 5, sy: 9, blur: 5, detail: dab(C([[150, 340], [214, 336], [232, 372], [222, 408], [236, 440], [220, 470], [150, 470]]), MOUTH) }) + line([[222, 408], [330, 418], [412, 418], [486, 398], [540, 362]], 5, { taper: [.6, 1] }) + line([[136, 356], [118, 376], [110, 402]], 6, { taper: [.2, .2] }) + line([[150, 462], [168, 478], [196, 482]], 6, { taper: [.2, .2] });
  },
  // the jaw has dropped, nobody has told him to close it again
  ajar() {
    const m = C([[280, 432, 's'], [312, 408], [360, 398], [412, 391], [464, 384], [502, 390], [516, 410, 's'], [500, 446], [450, 468], [384, 474], [316, 464]]);
    return cel(m, { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="402" cy="420" rx="86" ry="15" fill="#3A0D1C" opacity=".85"/>`, 8) + tongue([[336, 520], [348, 456], [388, 440], [420, 446], [452, 434], [480, 448], [488, 520]], [[420, 450], [421, 460], [419, 472]]) }) + corner([[284, 402], [264, 418], [264, 444]], [[504, 366], [526, 376], [532, 400]]);
  },
});
// eye set: near (left), far (right). lid = [y left, y right] of a slanted fur lid; under = smile pushed up; shut = joyful arcs
function eyes(o) {
  if (o.shut === 2 || o.shut === 3) { // a blink, or squeezed tight with pain
    const lid = (x, y, w, h, r, m) => `<g transform="translate(${x} ${y}) rotate(${r})">` + cel(C([[0, -h / 2], [w * .42, -h * .28], [w / 2, h * .12], [w * .34, h * .42], [0, h / 2], [-w * .34, h * .42], [-w / 2, h * .12], [-w * .42, -h * .28]]), { fill: '#4A60B4', shade: FUR, shadeOp: .9, glow: '#8FA8F0', glowOp: .8, sx: 9, sy: 14, lx: 7, ly: 9, blur: 7, w: o.shut === 2 ? 4.6 : 0 }) +
      (o.shut === 2 ? line([[-w * .48, h * .06], [-w * .2, h * .24], [w * .14, h * .25], [w * .48, h * .02]], 13, { taper: [.5, .5] }) : line([[-w * .5 * m, -h * .3], [-w * .1 * m, -h * .12], [w * .34 * m, h * .05]], 17, { taper: [.4, .9], peak: .7 }) + line([[-w * .5 * m, h * .38], [-w * .1 * m, h * .22], [w * .34 * m, h * .05]], 17, { taper: [.4, .9], peak: .7 })) + '</g>';
    return o.shut === 2 ? lid(308, 214, 92, 128, -4, 1) + lid(402, 206, 82, 118, 3, -1) : lid(292, 212, 96, 132, -4, 1) + lid(410, 200, 84, 122, 3, -1);
  }
  if (o.shut) { // joyfully squeezed: two plump lids in the lighter blue of the forelock, each with a fat ink arc
    const lid = (x, y, w, h, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` + cel(C([[0, -h / 2], [w * .42, -h * .28], [w / 2, h * .12], [w * .34, h * .42], [0, h / 2], [-w * .34, h * .42], [-w / 2, h * .12], [-w * .42, -h * .28]]), { fill: '#4A60B4', shade: FUR, shadeOp: .9, glow: '#8FA8F0', glowOp: .8, sx: 9, sy: 14, lx: 7, ly: 9, blur: 7, w: 0 }) + line([[-w * .47, h * .34], [-w * .27, -h * .1], [w * .2, -h * .12], [w * .47, h * .3]], 17, { taper: [.5, .5], peak: .5 }) + '</g>';
    return lid(308, 214, 92, 126, -4) + lid(402, 206, 82, 118, 3);
  }
  const one = (cx, cy, w, h, rot, lid) => {
    const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), id = uid('e');
    const rx = w * (o.pw ?? .52) / 2, ry = h * (o.ph ?? .56) / 2, px = o.look[0] * w * .25, py = h * .06 + o.look[1] * h * .22, u = h / 2 - h * (o.under || 0);
    return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="#FFFDF6"/><g clip-path="url(#${id})"><ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${px - rx * .28}" cy="${py - ry * .4}" rx="${rx * .36}" ry="${ry * .32}" fill="#fff"/>` + (rx > 14 ? `<circle cx="${px + rx * .36}" cy="${py + ry * .42}" r="${rx * .16}" fill="#fff" opacity=".85"/>` : '') +
      (lid ? `<path d="M${-w} ${-h}H${w}V${lid[1]}Q0 ${(lid[0] + lid[1]) / 2 + 6} ${-w} ${lid[0]}Z" fill="${FUR}"/><path d="M${-w} ${lid[0]}Q0 ${(lid[0] + lid[1]) / 2 + 6} ${w} ${lid[1]}" fill="none" stroke="${INK}" stroke-width="${sw(6)}"/>` : '') +
      (o.under ? `<path d="M${-w} ${h}H${w}V${u}Q0 ${u - h * .14} ${-w} ${u}Z" fill="#40549F"/><path d="M${-w} ${u}Q0 ${u - h * .14} ${w} ${u}" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>` : '') +
      `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/></g>`;
  };
  const k = o.big ?? 1.1;
  if (o.wink) { // one eye laughs shut ('N' near, 'F' far), the other one looks at you
    const lid = (x, y, w, h, r) => `<g transform="translate(${x} ${y}) rotate(${r})">` + cel(C([[0, -h / 2], [w * .42, -h * .28], [w / 2, h * .12], [w * .34, h * .42], [0, h / 2], [-w * .34, h * .42], [-w / 2, h * .12], [-w * .42, -h * .28]]), { fill: '#4A60B4', shade: FUR, shadeOp: .9, glow: '#8FA8F0', glowOp: .8, sx: 9, sy: 14, lx: 7, ly: 9, blur: 7, w: 0 }) + line([[-w * .52, h * .26], [-w * .27, -h * .06], [w * .2, -h * .08], [w * .52, h * .22]], 18, { taper: [.5, .5], peak: .5 }) + '</g>';
    return o.wink === 'N' ? lid(304, 218, 94, 118, -6) + one(401, 204 + (o.dy || 0), 76 * k, 124 * k, 3, o.lidF) : one(310, 212 + (o.dy || 0), 86 * k, 134 * k, -4, o.lidN) + lid(406, 210, 82, 108, 6);
  }
  return one(310, 212 + (o.dy || 0), 86 * k, 134 * k, -4, o.lidN) + one(401, 204 + (o.dy || 0), 76 * k, 124 * k, 3, o.lidF);
}
const brow = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-46, 8], [-34, -14], [2, -22], [38, -14], [52, 8], [40, 20], [8, 15], [-28, 24]]), { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 4.5 }) + `</g>`;
// where a pile of toppings lies on this head, coordinates of the drawing: middle of the line just above the brows, tilt, width of the skull without the ears
export const crownLocal = (mood, act = {}) => { const b = act?.brows || MOODS[mood].brows; return [310, Math.max(act?.wear ? 40 : 62, Math.min(112, (b[0][1] + b[1][1]) / 2 + (act?.brow?.[0] || 0) - (act?.wear ? 48 : 30))), -2, 322]; };
export const MOODS = {
  ouch: { mouth: 'shout', chin: 46, ears: 'up', eyes: { shut: 3 }, brows: [[270, 116, -24, 1.1], [444, 104, 26, 1]], red: .7 },
  wet: { mouth: 'grit', chin: -4, eyes: { look: [-.1, .1], pw: .46, ph: .46, lidN: [-46, -12], lidF: [-8, -40] }, brows: [[288, 146, 20, 1.2], [426, 134, -20, 1.12]], red: .5 },
  calm: { mouth: 'calm', chin: -14, eyes: { look: [.45, .1], lidN: [-34, -40], lidF: [-42, -36] }, brows: [[284, 132, 2, .95], [428, 106, 14, .92]] },
  cook: { mouth: 'smirk', chin: -8, eyes: { look: [-.72, .22], lidN: [-28, -16], lidF: [-52, -58] }, brows: [[288, 148, 10, 1], [430, 100, 12, .96]] },
  happy: { mouth: 'happy', chin: 6, eyes: { look: [.4, .05], pw: .54, ph: .58 }, brows: [[278, 122, -14, 1], [430, 110, 16, .94]] },
  gloat: { mouth: 'laugh', chin: 82, eyes: { look: [-.12, 0], under: .13, pw: .5, ph: .54, big: 1.14 }, brows: [[278, 116, 4, 1.1], [436, 98, -2, 1.04]] },
  cheer: { mouth: 'laugh', chin: 82, eyes: { shut: 1 }, brows: [[272, 124, -20, 1.05], [440, 112, 22, .98]] },
  angry: { mouth: 'grit', chin: -4, eyes: { look: [.3, .2], pw: .4, ph: .42, lidN: [-78, -8], lidF: [-4, -72] }, brows: [[290, 154, 25, 1.25], [424, 144, -26, 1.16]], red: .7 },
  soaked: { mouth: 'shout', chin: 46, eyes: { look: [-.1, .16], pw: .38, ph: .4, lidN: [-74, -6], lidF: [-2, -68] }, brows: [[278, 124, 26, 1.3], [444, 114, -26, 1.2]], red: .7, mask: 1 },
  tease: { mouth: 'blep', chin: 6, eyes: { wink: 'F', look: [.05, .1], pw: .5, ph: .52, big: 1.16 }, brows: [[272, 108, -14, 1.08], [434, 134, 18, 1]], red: .7 },
  whistle: { mouth: 'whistle', chin: -6, puff: 1, eyes: { wink: 'N', look: [.02, .12], pw: .5, ph: .54, big: 1.14 }, brows: [[282, 140, 8, 1.05], [438, 96, 14, 1]], red: .95 },
  poked: { mouth: 'pout', chin: -6, puff: 1, eyes: { wink: 'N', look: [-.5, .1], pw: .34, ph: .36, big: 1.18 }, brows: [[286, 146, 16, 1.05], [440, 92, 20, 1]], red: .9 },
  spout: { mouth: 'spout', chin: -6, puff: 1, eyes: { look: [.5, .1], lidN: [-18, -18], lidF: [-18, -18], pw: .5, ph: .5, big: 1.1 }, brows: [[262, 104, -4, 1.1], [424, 82, 10, 1.02]], red: .9 },
  hic: { mouth: 'hic', chin: 4, eyes: { look: [-.08, .04], pw: .36, ph: .38, big: 1.22, dy: -4 }, brows: [[258, 92, -16, 1.08], [430, 72, 18, 1]], red: .8 },
  stunned: { mouth: 'ajar', chin: -40, eyes: { look: [-.62, .5], pw: .3, ph: .3, big: 1.24, dy: -4 }, brows: [[266, 104, -20, 1.04], [446, 92, 22, .98]], red: .45 },
  blown: { mouth: 'gust', chin: -20, wind: 1, eyes: { shut: 3 }, brows: [[282, 140, 22, 1.12], [440, 122, -20, 1.02]], red: .75 },
  empty: { mouth: 'hic', chin: -6, eyes: { look: [.34, -.95], pw: .4, ph: .42, big: 1.2, dy: -4 }, brows: [[272, 104, -16, 1.04], [434, 88, 16, 1]], red: .5 },
  panic: { mouth: 'panic', chin: -4, ears: 'up', eyes: { look: [0, 0], pw: .22, ph: .22, big: 1.26, dy: -8 }, brows: [[264, 92, -26, 1], [450, 84, 26, .94]] },
};
export function cuvenHeadFig(mood = 'happy', { eyeK = 1, only, ...A } = {}) {
  if (only) { const F = new Fig({ contour: 4 }), all = cuvenHeadFig(mood, { eyeK, ...A }); F.under.push(all.under.at(-1)); F.body.push(all.body.at(mood === 'panic' ? -3 : -1)); return F; } // just the near ear, the last piece
  const M0 = MOODS[mood], M = { ...M0, mouth: A.mouth ?? M0.mouth, chin: A.chin ?? M0.chin, ears: A.ears ?? M0.ears, eyes: { ...M0.eyes, ...(A.look ? { look: A.look } : {}), ...(A.lidN ? { lidN: A.lidN } : {}), ...(A.lidF ? { lidF: A.lidF } : {}), ...(A.eyes || {}), ...(A.blink ? { shut: 2 } : {}) }, brows: A.brow ? M0.brows.map(([x, y, r, s], i) => [x, y + A.brow[0], r + A.brow[1] * (i ? -1 : 1), s]) : M0.brows }, [eN, eF] = A.ear || [0, 0], hd = A.hat || {}, F = new Fig({ contour: 4 }), up = M.ears === 'up', cy = M.chin, jaw = Math.max(0, cy) * .8;
  // far ear; in the wind it lies flat behind the head
  if (M0.wind) F.part(C([[396, 96], [440, 70], [486, 84], [500, 122], [484, 166], [440, 190]]), fur({ fill: '#25305F', glowOp: .3 }));
  else F.part(C(bend(up ? [[420, 118], [462, 66], [520, 44], [574, 64], [604, 116, 'c'], ...lock([604, 116], [610, 160], [578, 142], 1), ...lock([578, 142], [568, 184], [540, 150], 1), [500, 164], [456, 200]] : [[418, 112], [474, 108], [526, 150], [554, 214], [552, 250, 'c'], ...lock([552, 250], [532, 284], [518, 254], 1), ...lock([518, 254], [492, 276], [484, 240], 1), [446, 200]], [430, 140], eF, 160)), fur({ fill: '#25305F', glowOp: .3 }));
  if (M.mask) { const O = { fill: '#FFC93C', shade: '#D97A17', glow: '#FFF3B0' }; snorkel(F, [[500, 380, 17], [556, 330, 19], [590, 230, 20], [596 + (A.snork || 0) * .5, 110, 20], [590 + (A.snork || 0), -20, 21]], O); }
  // skull and cheek ruff
  const skull = C([[300, 58], [392, 78], [456, 156], [474, 250], [474, 330], [452, 420], [390, 480], [316, 500 + jaw * .5], [276, 490 + jaw * .5, 'c'],
    ...(M0.wind ? [...lock([276, 490], [120, 560], [206, 468], -1), ...lock([206, 468], [36, 500], [158, 408], -1), ...lock([158, 408], [-6, 396], [128, 340], -1), [118, 300], [128, 220], [156, 134], [218, 76]] : [
    ...lock([276, 490 + jaw * .5], [218, 544 + jaw * .5], [212, 484], -1), ...lock([212, 484], [140, 522], [156, 444], -1), ...lock([156, 444], [82, 456], [126, 374], -1), [122, 310], [128, 220], [156, 134], [218, 76]])]);
  F.part(skull, fur({ over: soft(`<ellipse cx="220" cy="200" rx="46" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + lit(skull) + line([[196, 412], [196, 438], [180, 462]], 5, { color: FUR_S, opacity: .85 }) }));
  // muzzle
  const wide = cy > 60 ? 10 : 0;
  F.part(C(M0.wind ? [[78, 430], [80, 374], [118, 330], [184, 312], [262, 300], [340, 276], [420, 250], [490, 268], [540, 302], [558, 346], [552, 398], [514, 452], [440, 488], [350, 498], [278, 492], [232, 520], [190, 500], [150, 514], [112, 484]] : M.puff ? [[186, 400], [196, 336], [246, 294], [310, 284], [364, 268], [420, 250], [490, 268], [560, 300], [598, 354], [588, 420], [536, 462], [500, 484], [448, 520], [400, 530], [350, 514], [300, 486], [226, 462]] : [[212 - wide, 366], [226, 312], [284, 284], [350, 268], [420, 250], [490, 268], [542, 306], [556 + wide, 356], [546 + wide * 2, 424 + cy * .4], [500 + wide, 500 + cy], [406, 540 + cy], [310 - wide, 520 + cy], [240 - wide, 450 + cy * .4]]), { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5,
    over: soft(`<ellipse cx="${M0.wind ? 124 : M.puff ? 250 : 258}" cy="${M0.wind ? 408 : M.puff ? 376 : 352}" rx="${M.puff ? 46 : 34}" ry="${M.puff ? 40 : 26}" fill="#F2553F" opacity="${M.red || .5}"/><ellipse cx="${M.puff ? 550 : 528}" cy="${M.puff ? 362 : 316}" rx="${M.puff ? 32 : 24}" ry="${M.puff ? 38 : 22}" fill="#F2553F" opacity="${(M.red || .5) * .8}"/>`, 9) });
  F.raw(MOUTHS[M.mouth](), line([[412, 330], [413, 356], [411, { laugh: 384, shout: 372, grit: 384, panic: 394, calm: 432, smirk: 420, blep: 410, whistle: 364, ajar: 388, gust: 376, pout: 400, spout: 374, hic: 384 }[M.mouth] ?? 404]], 5, { taper: [1, .6] }));
  const E = eyes({ ...M.eyes, big: (M.eyes.big ?? 1.1) * eyeK, dy: (M.eyes.dy || 0) - (eyeK - 1) * 50 });
  if (M.mask) {
    // a band to the ear and to the far side, then the frame with the furious eyes behind the glass
    F.raw(cel(tube([[120, 214, 20], [190, 222, 20], [262, 220, 20]], { cap0: 0, cap1: 0 }).d, { fill: '#2A2F52', shade: '#0E1026', w: 4.6, sx: 4, sy: 8, blur: 4 }), cel(tube([[440, 204, 18], [476, 200, 17]], { cap0: 0, cap1: 0 }).d, { fill: '#2A2F52', w: 4.6 }));
    const out = C([[224, 212], [234, 142], [290, 112], [380, 106], [450, 118], [478, 180], [474, 254], [440, 300], [404, 286], [364, 296], [316, 316], [254, 296]]), gl = C([[246, 212], [254, 158], [300, 134], [380, 128], [440, 138], [458, 184], [454, 246], [430, 276], [402, 262], [360, 272], [314, 292], [266, 278]]);
    F.sub(mask(out, gl, { fill: '#FFC93C', shade: '#D97A17', glow: '#FFF3B0' }, `<rect x="200" y="80" width="320" height="260" fill="${FUR}"/>` + E, `<path d="M268 262L330 122H352L290 276Z" fill="#fff" opacity=".42"/><path d="M308 280L372 122H381L318 280Z" fill="#fff" opacity=".42"/>`));
  } else F.raw(E, A.wear ? A.wear(E, eyes({ ...M.eyes, lidN: null, lidF: null, big: (M.eyes.big ?? 1.1) * eyeK, dy: (M.eyes.dy || 0) - (eyeK - 1) * 50 })) : '');   // wear = goggles etc. drawn over the eyes, gets them once more for the glass, and wide open
  F.raw(cel(C([[414, 258], [456, 264], [472, 290], [452, 322], [414, 336], [376, 324], [356, 294], [372, 266]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: LW.light < 0 ? shine(438, 284, 17, 9, 16) : shine(392, 282, 17, 9, -16) }));
  // hat
  const H = new Fig({ contour: 4 }); paperBoat(H, (M.mask || A.fish !== undefined) && { fig: fish(), x: 40, y: -84 - Math.abs(A.fish || 0) * .5, rot: 26 + (A.fish || 0), s: .95 });
  const hat0 = M0.wind ? { x: 372, y: 76, rot: -4, s: 1.1 } : up ? { x: 372, y: -14, rot: 15, s: 1.1 } : M.mask ? { x: 404, y: 74, rot: 24, s: 1.1 } : { x: 372, y: 82, rot: 12, s: 1.1 };
  const hat = { ...hat0, x: hat0.x + (hd.x || 0), y: hat0.y + (hd.y || 0), rot: hat0.rot + (hd.rot || 0) };
  const br = () => F.raw(brow(...M.brows[0]), brow(...M.brows[1], -1));
  if (M0.wind) F.part(tube([[352, 70, 14], [338, 104, 16], [296, 122, 14], [252, 112, 9], [226, 92, 4]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, contour: 0, w: 4.5 }));
  else if (!M.mask) F.part(tube([up ? [346, 80, 9] : [340, 66, 14], [366, 100, 16], [373, 130, 14], [350, 151, 10], [327, 138, 6.5], [334, 118, 2]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, contour: 0, w: 4.5 }));
  if (!A.bare) F.sub(H, hat); br();
  if (up && !A.noLines) F.raw(...[[[344, 42], [338, 14]], [[394, 48], [396, 18]], [[440, 66], [452, 38]]].map(p => line(p, 9, { taper: [.6, .6] })));
  // quiff and near ear
  // the wave beside the hat throws spray at the back
  const spray = [...lock([130, 122], [84, 104], [134, 84], 1, .24), ...lock([134, 84], [96, 12], [194, 14], 1, .24)];
  const quiff = C([...(up ? [[176, 170, 'c'], [142, 152]] : [[150, 220, 'c'], [128, 164]]), [130, 122, 'c'], ...spray, [252, 0], [304, 30], [314, 92, 'c'], [290, 78], [268, 90], [248, 110], [222, 130], [190, up ? 150 : 190, 'c']]);
  // soaked: the wave has collapsed and hangs down the back in two wet strands
  const limp = C([[196, 196, 'c'], [168, 214], ...lock([150, 226], [70, 262], [120, 184], 1, .22), ...lock([120, 184], [44, 188], [138, 104], 1, .26), [190, 56], [252, 36], [304, 48], [322, 92, 'c'], [292, 84], [262, 100], [240, 132], [220, 168]]);
  const gale = M0.wind && C([[196, 176, 'c'], [160, 132], [122, 100, 'c'], ...lock([122, 100], [-10, 88], [98, 58], 1, .2), ...lock([98, 58], [-60, 14], [112, 8], 1, .2), ...lock([112, 8], [16, -56], [206, -18], 1, .2), [262, -8], [306, 30], [314, 92, 'c'], [290, 78], [268, 90], [248, 110], [226, 140]]);
  if (gale) F.part(gale, fur({ glowOp: .75, sx: 10, sy: 12, over: lit(gale) + line([[96, 34], [168, 30], [226, 34], [270, 52]], 11, { color: '#A9C2FF', opacity: .85 }) + line([[104, 84], [160, 82], [204, 98]], 7, { color: '#A9C2FF', opacity: .5 }) }));
  else if (A.limp) F.part(limp, fur({ glowOp: .8, sx: 9, sy: 11, over: lit(limp) + line([[150, 162], [178, 104], [226, 70], [276, 60]], 10, { color: '#A9C2FF', opacity: .85 }) + line([[116, 200], [150, 178], [186, 136]], 5, { color: FUR_S, opacity: .7 }) }));
  else F.part(quiff, fur({ glowOp: .75, sx: 10, sy: 12, over: lit(quiff) + line([[182, 114], [192, 68], [230, 40], [272, 38]], 11, { color: '#A9C2FF', opacity: .85 }) }));
  const EAR = [[46, 360, 'c'], ...lock([46, 360], [54, 412], [84, 384], -1), ...lock([84, 384], [104, 430], [126, 388], -1), ...lock([126, 388], [160, 414], [174, 360], -1)];
  const E0 = up ? [[214, 112], [160, 62], [84, 40], [20, 66], [-20, 128, 'c'], ...lock([-20, 128], [-34, 178], [6, 160], -1), ...lock([6, 160], [4, 206], [46, 172], -1), ...lock([46, 172], [62, 212], [92, 172], -1), [140, 190], [200, 206]] : [[216, 108], [166, 108], [110, 156], [72, 244], [52, 330], ...EAR, [184, 300], [190, 240], [214, 180]];
  const W0 = [[222, 116], [160, 96], [90, 104], [10, 90], [-70, 104], [-132, 90, 'c'], ...lock([-132, 90], [-226, 98], [-142, 132], -1), ...lock([-142, 132], [-244, 156], [-130, 170], -1), ...lock([-130, 170], [-206, 214], [-92, 196], -1), [-30, 204], [50, 218], [126, 204], [182, 212], [216, 196]];
  const near = C(bend(M0.wind ? W0 : E0, [205, 140], eN));
  F.part(near, fur({ over: lit(near) + line(bend(M0.wind ? [[160, 128], [60, 134], [-60, 136]] : up ? [[170, 112], [104, 78], [44, 96]] : [[176, 170], [132, 240], [112, 320]], [205, 140], eN), 10, { color: FUR_G, opacity: .45 }) }));
  if (mood === 'panic') F.raw(drop(130, 262, -16, 1.5), drop(504, 226, 16, 1.25));
  return F;
}
