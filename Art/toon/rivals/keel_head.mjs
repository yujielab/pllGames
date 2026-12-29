// Captain Keel: the head of keel/keel.mjs with a full set of acting moods. Origin between nose and eyes, facing left, about 390 tall with cap.
//   act.still = the ruffs stay where they are when the jaw drops (patches of the poster)
//   keelHeadFig(mood, act)   act changes one frame: look, blink true, eyes {...}, lids, mouth, chin, brow [dy, turn], ear [near, far] degrees, hat { x, y, rot }, wsk degrees (whiskers), fish degrees
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, sw, sample } from './ink.mjs';
import { bend } from './cuven_head.mjs';
import { mask, snorkel, fish, drop, TEAL, TEAL_S, TEAL_G } from './props.mjs';
export const FUR = '#F79B3E', FS = '#C9521A', FG = '#FFCB7E', STR = '#D9611F', CRE = '#FFF3DA', CS = '#DFA76A', FLID = '#EE8630';
export const NAVY = '#27508F', NS = '#101F4A', NG = '#6D9BE0', WH = '#FFFDF6', WS = '#93AFD0', GOLD = '#FFC93C', GS = '#C97A12', NOSE = '#F0705A';
const MOUTH = '#6B1D2E', TNG = '#F0656A', TNG_S = '#B52F47';
export const fur = { fill: FUR, shade: FS, shadeOp: .55, glow: FG, glowOp: .6 }, cream = { fill: CRE, shade: CS, shadeOp: .6, glow: '#fff', glowOp: .7 };
export const navy = { fill: NAVY, shade: NS, shadeOp: .75, glow: NG, glowOp: .55 }, white = { fill: WH, shade: WS, shadeOp: .6 }, gold = { fill: GOLD, shade: GS, shadeOp: .8, glow: '#FFF0A8', glowOp: .8 };
// green-gold eye. lid = [y left, y right] as share of the height from the top
function catEye(cx, cy, w, h, { rot = 0, look = [0, 0], lid, under = 0, iris = .74, pupil = [.4, .46], lw = 5 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]);
  const id = uid('e'), g = uid('g'), px = look[0] * w * .2, py = h * .06 + look[1] * h * .2, rx = w * iris / 2, ry = Math.min(h * iris / 2, rx * 1.22), uy = h / 2 - h * under;
  const L = lid && `M${-w * .7} ${-h / 2 + h * lid[0]}Q0 ${-h / 2 + h * ((lid[0] + lid[1]) / 2 + .05)} ${w * .7} ${-h / 2 + h * lid[1]}`;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath><radialGradient id="${g}" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#F3E04A"/><stop offset=".5" stop-color="#B9CC34"/><stop offset="1" stop-color="#5E9A2C"/></radialGradient></defs>` +
    `<path d="${e}" fill="${WH}"/><g clip-path="url(#${id})"><ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#${g})" stroke="${INK}" stroke-width="${sw(lw * .7)}"/><ellipse cx="${px}" cy="${py}" rx="${w * pupil[0] / 2}" ry="${Math.min(h * pupil[1] / 2, ry * .86)}" fill="${INK}"/>` +
    `<ellipse cx="${px - rx * .36}" cy="${py - ry * .3}" rx="${rx * .27}" ry="${ry * .3}" fill="#fff"/>` +
    (L ? `<path d="${L}V${-h * 1.4}H${-w * .7}Z" fill="${FLID}"/><path d="${L}" fill="none" stroke="${INK}" stroke-width="${sw(lw * 1.3)}"/>` : '') +
    (under ? `<path d="M${-w} ${h}H${w}V${uy}Q0 ${uy - h * .15} ${-w} ${uy}Z" fill="${FLID}"/><path d="M${-w} ${uy}Q0 ${uy - h * .15} ${w} ${uy}" fill="none" stroke="${INK}" stroke-width="${sw(lw * .9)}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${sw(lw)}"/></g>`;
}
const whisk = (pts, w = 5) => line(pts, w + 5.5, { taper: [.75, .12], peak: .12 }) + line(pts, w, { color: CRE, taper: [.8, 0], peak: .12 });
const brow = (x, y, rot, s = 1, dir = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})">` +
  cel(C([[-46, 6], [-36, -15], [-10, -25], [20, -38, 'c'], [20, -26, 'c'], [36, -29], [58, -40, 'c'], [53, -23, 'c'], [66, -21], [86, -22, 'c'], [66, 0], [36, 11], [0, 9], [-28, 20]]), { ...cream, sx: 4, sy: 6, blur: 4, w: 4.5 }) + `</g>`;
export function cap(F, { x = 0, y = 0, rot = 0 } = {}, rider) {
  const c = new Fig({ dx: 0, dy: 0 });
  c.part(C([[-98, -150], [-134, -176], [-128, -214], [-78, -244], [-8, -240], [70, -214], [138, -196], [160, -170], [142, -146], [104, -140], [0, -128]]), { ...white, sx: 14, sy: 22, blur: 9, w: 5.5, over: line([[-112, -178], [-60, -194], [20, -188], [92, -172], [140, -172]], 3.5, { color: '#8FA9C8', taper: [0, 0] }) });
  if (rider) c.sub(rider.fig, rider);
  c.part(C([[-102, -156, 'c'], [-40, -146], [40, -142], [112, -150, 'c'], [116, -110, 'c'], [40, -98], [-40, -100], [-106, -114, 'c']]), { ...navy, sx: 14, sy: 6, blur: 7, w: 5 });
  c.part(C([[-112, -118, 'c'], [-60, -106], [0, -102], [54, -104, 's'], [40, -84], [-10, -72], [-74, -76], [-126, -96, 's']]), { fill: '#2A2F52', shade: '#0E1026', shadeOp: .8, w: 5, sx: 4, sy: 8, blur: 4, over: line([[-106, -97], [-60, -86], [-8, -85]], 6, { color: '#8FA6DE', opacity: .85 }) });
  c.raw(`<path d="M-108 -119Q-40 -100 56 -106" fill="none" stroke="${INK}" stroke-width="${sw(4) + 9}" stroke-linecap="round"/><path d="M-107 -119Q-40 -100 55 -106" fill="none" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>`);
  c.raw(`<g transform="translate(-44 -166) rotate(3) scale(1.12)">` + cel(C([[0, -30], [23, -22], [25, 4], [0, 28, 's'], [-24, 4], [-22, -22]]), { ...gold, w: 4.5, sx: 5, sy: 6, blur: 3 }) + dab(C([[-15, -3], [-2, -11], [9, -3], [17, -11, 'c'], [17, 7, 'c'], [9, 1], [-2, 7]]), '#234A86') + `<circle cx="-7" cy="-4" r="2.4" fill="#FFF0A8"/></g>`);
  F.sub(c, { x, y, rot, s: .92 });
}
const corner = (a, b) => line(a, 7, { taper: [.2, .2] }) + line(b, 7, { taper: [.2, .2] });
const tongue = (d, l) => cel(C(d), { fill: TNG, shade: TNG_S, w: 0, sx: 6, sy: 8, blur: 5, over: line(l, 5, { color: '#C23B52' }) });
const MOUTHS = {
  calm: () => line([[-40, 74], [-62, 84], [-88, 88], [-106, 98]], 8, { taper: [.8, .1], peak: .3 }) + line([[-40, 74], [-18, 92], [20, 92], [52, 62]], 8, { taper: [.8, .5], peak: .4 }) + line([[40, 54], [55, 60], [59, 75]], 7, { taper: [.1, .1] }) + line([[-58, 116], [-36, 110], [-14, 116]], 4.5, { color: '#B9743C' }),
  smirk: () => cel(C([[-104, 86, 'c'], [-66, 88], [-40, 80], [4, 84], [66, 46, 'c'], [62, 86], [26, 114], [-34, 120], [-80, 108]]), { fill: WH, w: 5, shade: '#C9BFD0', sx: 3, sy: 8, blur: 4 }) + corner([[-100, 72], [-112, 86], [-108, 102]], [[52, 34], [70, 42], [73, 60]]),
  // he talks (poster): teeth almost together, then round and wide
  say0: () => cel(C([[-102, 80, 'c'], [-66, 84], [-40, 76], [4, 80], [60, 50, 'c'], [60, 90], [28, 122], [-32, 129], [-80, 114]]), { fill: MOUTH, w: 5, detail: tongue([[-70, 150], [-56, 118], [-30, 112], [4, 114], [26, 150]], [[-30, 116], [-30, 120], [-30, 124]]) + dab(C([[-112, 70, 'c'], [-66, 76], [-40, 68], [4, 72], [72, 40, 'c'], [58, 82], [6, 104], [-40, 101], [-80, 101]]), WH) + line([[-98, 90], [-78, 101], [-40, 101], [6, 104], [60, 80]], 3.6, { taper: [1, 1] }) }) + corner([[-100, 66], [-111, 80], [-107, 96]], [[48, 38], [66, 46], [69, 63]]),
  say1: () => cel(C([[-92, 96], [-70, 82], [-40, 75], [-4, 80], [30, 88], [44, 116], [34, 148], [0, 168], [-40, 170], [-78, 155], [-97, 126]]), { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="-28" cy="116" rx="48" ry="16" fill="#3A0D1C" opacity=".8"/>`, 8) + tongue([[-90, 200], [-68, 150], [-28, 138], [14, 144], [36, 200]], [[-28, 143], [-27, 153], [-28, 163]]) + dab(C([[-112, 80, 'c'], [-70, 70], [-40, 62], [0, 66], [52, 76, 'c'], [38, 98], [0, 98], [-40, 93], [-72, 99], [-94, 106]]), WH) + line([[-94, 105], [-72, 99], [-40, 93], [0, 98], [40, 98]], 3.6, { taper: [1, 1] }) }),
  happy: () => cel(C([[-114, 66, 'c'], [-74, 82], [-40, 74], [4, 84], [64, 56, 'c'], [58, 106], [14, 140], [-42, 144], [-96, 116]]), { fill: MOUTH, w: 5, detail: tongue([[-90, 160], [-74, 122], [-36, 112], [8, 116], [36, 160]], [[-32, 116], [-31, 126], [-32, 138]]) +
    dab(C([[-124, 56, 'c'], [-74, 74], [-40, 66], [4, 76], [74, 46, 'c'], [60, 84], [6, 102], [-40, 94], [-84, 100]]), WH) + line([[-108, 84], [-82, 100], [-40, 94], [6, 102], [62, 82]], 3.6, { taper: [1, 1] }) }) + corner([[-114, 52], [-124, 66], [-120, 82]], [[52, 44], [70, 52], [72, 68]]),
  laugh: () => cel(C([[-122, 60, 'c'], [-78, 80], [-40, 72], [4, 82], [74, 46, 'c'], [84, 116], [42, 180], [-36, 196], [-102, 164], [-124, 110]]), { fill: MOUTH, w: 5, detail: soft(`<ellipse cx="-24" cy="122" rx="60" ry="16" fill="#3A0D1C" opacity=".8"/>`, 9) + tongue([[-110, 230], [-88, 162], [-36, 142], [16, 146], [62, 170], [60, 230]], [[-30, 148], [-29, 164], [-31, 180]]) +
    dab(C([[-134, 48, 'c'], [-78, 70], [-40, 62], [4, 72], [86, 32, 'c'], [80, 82], [8, 108], [-40, 100], [-90, 108], [-122, 92]]), WH) + line([[-120, 92], [-90, 107], [-40, 100], [8, 108], [80, 82]], 3.6, { taper: [1, 1] }) }) + corner([[-120, 44], [-133, 60], [-128, 80]], [[60, 30], [80, 38], [83, 58]]),
  grit: () => cel(C([[-116, 108, 's'], [-102, 80], [-66, 70], [-40, 66], [6, 72], [58, 58, 's'], [76, 88], [46, 120], [-22, 132], [-88, 128]]), { fill: WH, w: 5.5, shade: '#C9BFD0', sx: 3, sy: 8, blur: 4 }) + line([[-112, 104], [-66, 100], [-34, 98], [10, 100], [70, 84]], 5, { taper: [1, 1] }) + corner([[-106, 78], [-122, 98], [-116, 118]], [[54, 42], [78, 56], [84, 78]]),
  shout: () => cel(C([[-120, 132, 's'], [-112, 88], [-70, 68], [-38, 64], [6, 68], [62, 66], [82, 102, 's'], [58, 148], [-10, 168], [-86, 160]]), { fill: MOUTH, w: 5.5, detail: tongue([[-90, 200], [-66, 146], [-30, 136], [14, 138], [46, 200]], [[-28, 142], [-27, 152], [-29, 162]]) +
    dab(C([[-134, 128, 'c'], [-124, 76], [-70, 54], [6, 54], [76, 54], [100, 104, 'c'], [62, 100], [6, 96], [-40, 94], [-84, 104]]), WH) + line([[-120, 124], [-86, 104], [-40, 94], [6, 96], [62, 100], [86, 106]], 3.6, { taper: [1, 1] }) }),
  // grin with the tongue out over the lower lip, on the side away from the hand
  tongue: () => cel(C([[-112, 70, 'c'], [-74, 84], [-40, 76], [4, 85], [66, 52, 'c'], [64, 98], [22, 132], [-36, 138], [-90, 114]]), { fill: MOUTH, w: 5, detail: dab(C([[-124, 58, 'c'], [-74, 76], [-40, 68], [4, 77], [78, 42, 'c'], [64, 82], [6, 103], [-40, 95], [-84, 101]]), WH) + line([[-108, 86], [-82, 101], [-40, 95], [6, 103], [64, 80]], 3.6, { taper: [1, 1] }) }) +
    (d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(9)}" stroke-linejoin="round"/>` + cel(d, { fill: TNG, shade: TNG_S, glow: '#FFA9A4', sx: 7, sy: 8, blur: 5, w: 5, over: line([[12, 110], [17, 136], [25, 156]], 5.5, { color: '#C23B52', taper: [.8, .2] }) + shine(45, 166, 5, 9, -24, .8) }))(C([[-22, 110], [-18, 142], [0, 176], [30, 192], [58, 180], [64, 150], [52, 118], [42, 102], [8, 108]])) + corner([[-112, 54], [-123, 69], [-118, 85]], [[54, 40], [72, 48], [75, 66]]),
  // two fingers in the mouth: a small tight ring, the lips push out
  whistle: () => cel(ellipse(-41, 104, 25, 21), { fill: MOUTH, shade: '#3A0D1C', sx: -6, sy: -7, blur: 5, w: 5.5 }) + line([[-64, 82], [-50, 76], [-41, 79], [-31, 76], [-17, 82]], 6, { taper: [.2, .2] }) + line([[-62, 128], [-41, 135], [-20, 127]], 5, { color: '#B9743C' }) + line([[-76, 94], [-84, 104], [-80, 116]], 5.5, { taper: [.1, .1] }) + line([[-6, 92], [3, 103], [-2, 116]], 5.5, { taper: [.1, .1] }),
  // jaw simply forgotten
  ajar: () => cel(C([[-82, 104], [-68, 88], [-41, 79], [-12, 87], [6, 103], [8, 124], [-10, 142], [-40, 147], [-70, 141], [-85, 124]]), { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="-38" cy="108" rx="34" ry="15" fill="#3A0D1C"/>`, 7) + tongue([[-90, 170], [-72, 132], [-38, 122], [-6, 131], [10, 170]], [[-38, 127], [-38, 134], [-39, 142]]) + dab(C([[-100, 86, 'c'], [-41, 66], [26, 84, 'c'], [4, 98], [-14, 97], [-41, 91], [-66, 98], [-80, 104]]), WH) + line([[-84, 104], [-66, 98], [-41, 91], [-14, 97], [6, 102]], 3.6, { taper: [1, 1] }) }) + line([[-60, 160], [-40, 164], [-20, 159]], 4.5, { color: '#B9743C' }),
  // lips pushed out to a small spout (the jet is drawn by whoever knows where it lands; the hole is at [-66, 106])
  spit: () => line([[-30, 84], [-22, 96], [-26, 110]], 5.5, { taper: [.1, .1] }) + cel(C([[-32, 90], [-46, 84], [-64, 86], [-79, 95], [-83, 107], [-77, 119], [-62, 126], [-44, 125], [-31, 117]]), { ...cream, sx: 5, sy: 7, blur: 4, w: 5.2 }) + cel(ellipse(-68, 106, 9, 10), { fill: MOUTH, w: 4.4 }) + line([[-46, 92], [-55, 93]], 4, { color: '#B9743C' }) + line([[-44, 117], [-54, 117]], 4, { color: '#B9743C' }),
  // hic!
  hic: () => cel(C([[-41, 88], [-22, 94], [-16, 112], [-24, 132], [-42, 139], [-60, 131], [-67, 112], [-60, 94]]), { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="-41" cy="106" rx="20" ry="12" fill="#3A0D1C"/>`, 5) + tongue([[-76, 160], [-60, 128], [-40, 120], [-22, 127], [-8, 160]], [[-40, 124], [-40, 130], [-41, 136]]) }) + line([[-10, 96], [-3, 106], [-7, 118]], 5.5, { taper: [.1, .1] }) + line([[-74, 96], [-81, 107], [-77, 119]], 5.5, { taper: [.1, .1] }) + line([[-58, 153], [-41, 157], [-24, 152]], 4.5, { color: '#B9743C' }),
  // a gale blows into it: teeth clenched, the near corner is torn far back, the lower lip flutters
  gale: () => cel(C([[-110, 100, 's'], [-100, 76], [-68, 68], [-40, 64], [8, 64], [66, 46], [118, 22, 's'], [138, 40], [126, 76, 's'], [100, 72], [84, 100, 's'], [54, 92], [32, 120, 's'], [2, 108], [-26, 132, 's'], [-58, 118], [-90, 124]]), { fill: WH, w: 5.5, shade: '#C9BFD0', sx: 3, sy: 8, blur: 4 }) + line([[-106, 98], [-66, 93], [-34, 90], [12, 89], [70, 70], [128, 48]], 5, { taper: [1, 1] }) + line([[-98, 72], [-116, 92], [-111, 114]], 7, { taper: [.2, .2] }) +
    line([[120, 10], [146, 24], [150, 48], [136, 72]], 7, { taper: [.2, .2] }) + line([[-20, 148], [6, 140], [30, 138]], 4.5, { color: '#B9743C' }),
  // lips pressed together, both cheeks full of air
  pout: () => line([[-64, 108], [-52, 100], [-41, 104], [-30, 99], [-17, 106]], 8, { taper: [.3, .3] }) + line([[-54, 122], [-41, 126], [-28, 121]], 5, { color: '#B9743C' }) + line([[-70, 98], [-77, 109], [-72, 120]], 5.5, { taper: [.1, .1] }) + line([[-11, 96], [-4, 107], [-9, 119]], 5.5, { taper: [.1, .1] }),
  panic: () => cel(C([[-112, 94, 's'], [-88, 74], [-64, 84], [-40, 70], [-12, 82], [14, 70], [40, 78], [62, 62, 's'], [72, 90], [56, 118], [26, 114], [0, 128], [-28, 118], [-54, 130], [-82, 118], [-104, 118]]), { fill: WH, w: 5.5, shade: '#C9BFD0', sx: 3, sy: 7, blur: 4 }) + line([[-110, 106], [-86, 96], [-60, 108], [-34, 94], [-8, 106], [20, 92], [44, 98], [70, 84]], 5, { taper: [1, 1] }),
};
export const MOODS = {
  ouch: { mouth: 'shout', chin: 28, ear: 30, shut: 3, brows: [[36, -96, 22, 1.08], [-92, -100, -24, .92]], blush: .85 },
  wet: { mouth: 'grit', ear: 34, eyes: { look: [.1, .1], iris: .7, pupil: [.36, .4] }, lids: [[.24, .42], [.44, .24]], brows: [[22, -62, -16, 1.12], [-86, -66, 16, .95]], blush: .6 },
  calm: { mouth: 'calm', eyes: { look: [-.7, .2] }, lids: [[.18, .14], [.38, .3]], brows: [[22, -72, -14, 1.02], [-86, -96, 0, .84]] },
  cook: { mouth: 'smirk', eyes: { look: [.95, .25] }, lids: [[.1, .14], [.42, .36]], brows: [[20, -66, -8, 1.04], [-88, -104, -10, .86]] },
  happy: { mouth: 'happy', chin: 8, eyes: { look: [-.45, .05], iris: .8, pupil: [.5, .56] }, brows: [[30, -90, 6, 1], [-90, -98, -10, .86]] },
  gloat: { mouth: 'laugh', chin: 56, eyes: { look: [.12, .1], under: .24 }, lids: [[.2, .1], [.1, .24]], brows: [[28, -84, -4, 1.04], [-90, -92, 2, .88]] },
  cheer: { mouth: 'laugh', chin: 56, shut: 1, brows: [[34, -84, 14, 1.02], [-88, -86, -16, .86]], blush: .8 },
  angry: { mouth: 'grit', ear: 22, eyes: { look: [-.5, .2], iris: .56, pupil: [.26, .28] }, lids: [[.12, .56], [.58, .14]], brows: [[18, -52, -26, 1.16], [-84, -54, 24, .98]], blush: .85 },
  soaked: { mouth: 'shout', chin: 28, ear: 22, eyes: { look: [.1, .16], iris: .56, pupil: [.26, .28] }, lids: [[.12, .56], [.58, .14]], brows: [[26, -84, -24, 1.16], [-92, -80, 24, .98]], blush: .85, mask: 1 },
  tease: { mouth: 'tongue', chin: 10, wink: 'near', eyes: { look: [.25, .12], iris: .8, pupil: [.48, .54] }, lids: [[.06, .06], 0], brows: [[34, -70, 10, 1.04], [-88, -112, -12, .88]], blush: .8 },
  whistle: { mouth: 'whistle', puff: 1, chin: 4, wink: 'near', eyes: { look: [.2, .1], iris: .8, pupil: [.48, .54] }, lids: [[.1, .1], 0], brows: [[34, -74, 8, 1.04], [-88, -108, -12, .88]], blush: .9 },
  stunned: { mouth: 'ajar', chin: 24, ear: 40, eyes: { look: [-.75, .05], iris: .44, pupil: [.22, .25] }, big: 1.15, brows: [[40, -106, 20, 1], [-94, -110, -24, .86]], blush: .35 },
  poke: { mouth: 'pout', puff: 1, chin: 2, wink: 'near', tight: 1, ear: 12, eyes: { look: [.55, .1], iris: .5, pupil: [.26, .3] }, big: 1.12, brows: [[36, -66, -14, 1.04], [-92, -116, -12, .88]], blush: 1 },
  sunk: { mouth: 'spit', puff: 1.8, chin: 2, ear: 34, limp: 1, eyes: { look: [-.55, .16], iris: .76, pupil: [.42, .48] }, lids: [[.36, .3], [.34, .4]], brows: [[34, -96, 12, 1.04], [-92, -98, -14, .88]], blush: .75 },
  hic: { mouth: 'hic', chin: 14, ear: 6, eyes: { look: [.12, .12], iris: .56, pupil: [.28, .32] }, big: 1.15, brows: [[38, -124, 14, 1.04], [-94, -130, -18, .88]], blush: .75 },
  blown: { mouth: 'gale', gale: 1, chin: 4, shut: 3, brows: [[52, -92, -2, 1.16], [-72, -98, 4, .98]], blush: .75 },
  empty: { mouth: 'hic', chin: 10, eyes: { look: [-.62, -.95], iris: .6, pupil: [.34, .38] }, big: 1.14, brows: [[36, -122, 4, 1.04], [-92, -130, -12, .88]], blush: .4 },
  panic: { mouth: 'panic', ear: 38, eyes: { look: [0, 0], iris: .34, pupil: [.18, .2] }, big: 1.16, brows: [[42, -106, 24, 1], [-96, -112, -28, .86]] },
};
const ellipsePts = (cx, cy, rx, ry, a, b, n = 8) => Array.from({ length: n + 1 }, (_, i) => { const t = (a + (b - a) * i / n) * Math.PI / 180; return [cx + rx * Math.cos(t), cy + ry * Math.sin(t)]; });
export function keelHeadFig(mood = 'calm', { wk = 1, ...A } = {}) {
  const M0 = MOODS[mood], M = { ...M0, mouth: A.mouth ?? M0.mouth, chin: A.chin ?? M0.chin, shut: A.blink ? 2 : A.shut ?? M0.shut, lids: A.lids ?? M0.lids, eyes: { ...M0.eyes, ...(A.look ? { look: A.look } : {}), ...(A.eyes || {}) }, brows: A.brow ? M0.brows.map(([x, y, r, s], i) => [x, y + A.brow[0], r + A.brow[1] * (i ? -1 : 1), s]) : M0.brows }, [eN, eF] = A.ear || [0, 0], hd = A.hat || {}, wq = A.wsk || 0, F = new Fig({ contour: 4 }), e = M.ear || 0, c = M.chin || 0, wild = ['angry', 'soaked', 'panic', 'ouch', 'wet'].includes(mood), limp = mood === 'stunned' || M.limp;
  const pf = M.puff || 0, near = new Fig({ dx: 0, dy: 0 }), far = new Fig({ dx: 0, dy: 0 });
  near.part(C([[-52, 44], [-44, -30], [-6, -112, 'c'], [12, -92], [26, -70, 'c'], [14, -60, 'c'], [38, -50, 'c'], [56, -6], [50, 50]]), { ...fur, sx: 10, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-30, 44], [-18, -22], [4, -70, 's'], [14, -34], [30, -6], [26, 46]]), '#F9A98B') });
  far.part(C([[-42, 44], [-46, -20], [-22, -104, 'c'], [24, -48], [48, 40]]), { ...fur, sx: 8, sy: 8, blur: 6, w: 5.5, detail: M.gale ? '' : dab(C([[-22, 40], [-25, -8], [-12, -62, 's'], [12, -24], [28, 40]]), '#F9A98B') });
  const G = M.gale || 0;   // 1 = a storm from the left: ears, ruffs, brows and whiskers stream to the right
  F.sub(near, { x: 136 + G * 4, y: -78 + G * 8, rot: 30 + e + eN + G * 56, sy: 1 + G * .16 }).sub(far, { x: -92, y: -100, rot: -22 - e * 1.1 + eF + G * 62 });
  if (A.only) return F; // just the ears
  if (M.mask) snorkel(F, [[-118, 84, 11], [-176, 54, 13], [-208, -20, 14], [-212 + (A.snork || 0) * .5, -110, 14], [-206 + (A.snork || 0), -196, 15]], { fill: TEAL, shade: TEAL_S, glow: TEAL_G });
  const st = (p, w) => line(p, w, { color: STR, taper: [1, .05], peak: .1 });
  F.part(C([[10, -140], [88, -120], [132, -60], [146, 10], [142 + pf * 8, 72 + c * .3], [108 + pf * 14, 118 + c * .8], [46, 140 + c], [-30, 146 + c], [-94 - pf * 12, 130 + c * .8], [-130 - pf * 12, 88 + c * .3], [-136, 30], [-124, -50], [-76, -120]]), { ...fur, sx: 22, sy: 22, blur: 14, lx: 14, ly: 14, w: 5.5, detail: st([[150, -58], [120, -46], [92, -50]], 17) + st([[160, -22], [124, -14], [100, -20]], 17) + st([[-146, -40], [-124, -30], [-108, -34]], 14) });
  // cheek ruffs
  const b = A.still ? 0 : c * .35, B = wild ? 12 : pf * 20, X = (a, s) => a.map(([x, y, k]) => { const q = Math.abs(x) > (pf > 1 ? 146 : 176) ? B * s : 0; return k ? [x + q, y + b - (q ? 6 * (B ? 1 : 0) : 0), k] : [x + q, y + b]; });
  const rN = [[124, -22, 'c'], ...X([[166, -6], [202, 38, 'c'], [180, 34, 'c'], [205, 56], [205, 96, 'c'], [178, 80, 'c'], [186, 108], [168, 140, 'c'], [148, 116, 'c'], [142, 138], [112, 158, 'c']], 1), [84, 134 + b, 'c']];
  const rF = [[-124, -8, 'c'], ...X([[-158, 6], [-184, 42, 'c'], [-164, 38, 'c'], [-184, 60], [-184, 96, 'c'], [-160, 80, 'c'], [-164, 106], [-148, 134, 'c'], [-130, 114, 'c'], [-126, 132], [-102, 150, 'c']], -1), [-86, 132 + b, 'c']];
  const ruff = (o, i, a) => F.part(C([...o, ...i]), { ...cream, sx: 14, sy: 14, blur: 8, w: 5.5, ink: C(o, false), contour: 4, over: a });
  if (G) {
    ruff([[118, -26, 'c'], [178, -26], [252, -4, 'c'], [208, 4, 'c'], [262, 22], [298, 44, 'c'], [220, 46, 'c'], [262, 68], [290, 94, 'c'], [208, 86, 'c'], [232, 108], [246, 132, 'c'], [172, 122, 'c'], [148, 138], [108, 152, 'c'], [84, 134 + b, 'c']], [[92, 118 + b], [110, 102 + b], [98, 80], [114, 60], [104, 36], [120, 10]], [[[146, 6], [182, 8], [212, 20]], [[150, 44], [186, 46], [216, 58]], [[140, 88], [170, 92], [196, 104]]].map(l => line(l, 4.5, { color: '#D49A58' })).join(''));
    ruff([[-122, -14, 'c'], [-146, 4], [-157, 40], [-152, 84], [-132, 118], [-100, 142, 'c'], [-86, 132 + b, 'c']], [[-104, 112 + b], [-118, 96 + b], [-110, 74], [-122, 54], [-114, 32], [-96, 14, 'c'], [-116, 12, 'c']], [[[-144, 34], [-134, 26], [-120, 26]], [[-144, 74], [-134, 64], [-120, 64]]].map(l => line(l, 4, { color: '#D49A58' })).join(''));
  } else {
  ruff(rN, [[92, 118 + b], [110, 102 + b], [98, 80], [114, 60], [104, 36], [120, 10]], line([[140, 26 + b], [162, 32 + b], [178, 42 + b]], 4.5, { color: '#D49A58' }) + line([[138, 70 + b], [158, 76 + b], [172, 90 + b]], 4.5, { color: '#D49A58' }));
  ruff(rF, [[-104, 112 + b], [-120, 96 + b], [-112, 74], [-126, 54], [-118, 32]], line([[-138, 34 + b], [-152, 38 + b], [-160, 46 + b]], 4, { color: '#D49A58' }));
  }
  const bl = M.blush || .45; F.raw(soft(`<ellipse cx="98" cy="38" rx="34" ry="22" fill="#F0523E" opacity="${bl}"/><ellipse cx="-122" cy="36" rx="17" ry="18" fill="#F0523E" opacity="${bl * .8}"/>`, 9));
  // eyes
  const k = M.big || 1.07, L = M.lids || [];
  // a wink: the cheek pushes the eye shut from below, with two creases at the outer corner
  const lidW = (x, y) => at(x, y, -4, 1, line([[-44, 4], [-22, -26], [14, -28], [44, 6]], 15, { taper: [.5, .5] }) + line([[50, -8], [66, -16]], 7, { taper: [.7, .1] }) + line([[52, 6], [70, 4]], 7, { taper: [.7, .1] }));
  const lidE = (x, y, w, h, r, m) => `<g transform="translate(${x} ${y}) rotate(${r})">` + cel(C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), { fill: FLID, shade: FS, shadeOp: .5, glow: FG, glowOp: .8, sx: 7, sy: 8, lx: 6, ly: 7, blur: 5, w: M.shut === 2 ? 4.6 : 0 }) +
    (M.shut === 2 ? line([[-w * .48, h * .08], [-w * .2, h * .24], [w * .2, h * .24], [w * .48, h * .08]], 11, { taper: [.5, .5] }) : line([[-w * .5 * m, -h * .3], [-w * .1 * m, -h * .12], [w * .32 * m, h * .05]], 15, { taper: [.4, .9], peak: .7 }) + line([[-w * .5 * m, h * .38], [-w * .1 * m, h * .22], [w * .32 * m, h * .05]], 15, { taper: [.4, .9], peak: .7 })) + '</g>';
  const wide = [catEye(-73, -20, 68 * k, 102 * k, { rot: 3, lid: L[0] || undefined, ...M.eyes }), catEye(15, -17, 86 * k, 108 * k, { rot: -3, lid: L[1] || undefined, ...M.eyes })];
  if (M.tight && M.wink) M.shut = 3;
  const E = M.wink && !A.blink ? wide[0] + (M.tight ? lidE(20, -17, 90, 110, -3, -1) : lidW(18, -14)) : M.shut > 1 ? lidE(M.shut === 3 ? -80 : -73, -20, 70 * k, 102 * k, 3, 1) + lidE(M.shut === 3 ? 22 : 15, -17, 86 * k, 106 * k, -3, -1) : M.shut ? line([[-26, -2], [2, -50], [34, -54], [68, -4]], 15, { taper: [.5, .5], peak: .5 }) + line([[-108, -4], [-88, -52], [-64, -52], [-42, -4]], 14, { taper: [.5, .5], peak: .5 }) :
    catEye(-73, -20, 68 * k, 102 * k, { rot: 3, lid: L[0], ...M.eyes }) + catEye(15, -17, 86 * k, 108 * k, { rot: -3, lid: L[1], ...M.eyes });
  if (!M.mask) F.raw(E);                       // A.goggles(eyes) draws glasses of its own over them, A.bald = the cap is somewhere else
  // muzzle
  F.raw(cel(C([[-42, 14], [10, 18], [62, 34], [90, 68 + c * .1], [80, 104 + c * .6], [40, 128 + c], [-4, 142 + c], [-46, 142 + c], [-88, 128 + c], [-118, 106 + c * .6], [-132, 74 + c * .1], [-116, 38], [-80, 18]]), { ...cream, sx: 12, sy: 14, blur: 9, w: 0 }));
  // both cheeks full of air: two balloons beside the small mouth
  const pq = Math.max(0, pf - 1);   // puff over 1 = he can hardly hold it: the balloons swell out over the ruffs
  if (pf) F.raw(cel(ellipse(-112 - pq * 16, 82, 42 + pq * 16, 45 + pq * 15), { ...cream, sx: 5, sy: 13, blur: 9, w: 0 }), pq ? '' : line([[-134, 44], [-155, 64], [-157, 94], [-140, 120]], 6.5, { taper: [.05, .05] }), cel(ellipse(56 + pq * 18, 82, 66 + pq * 20, 51 + pq * 17), { ...cream, sx: 12, sy: 14, blur: 10, w: 0 }), pq ? '' : line([[98, 40], [122, 62], [124, 96], [100, 124]], 7, { taper: [.05, .05] }),
    ...(pq ? [line(sample(ellipsePts(-112 - pq * 16, 82, 42 + pq * 16, 45 + pq * 15, 100, 285), false, 4), 6.5, { taper: [.05, .05] }), line(sample(ellipsePts(56 + pq * 18, 82, 66 + pq * 20, 51 + pq * 17, 70, -72), false, 4), 7, { taper: [.05, .05] })] : []),
    soft(`<ellipse cx="78" cy="78" rx="27" ry="20" fill="#F0523E" opacity=".55"/><ellipse cx="-128" cy="78" rx="15" ry="17" fill="#F0523E" opacity=".5"/>`, 9), shine(38, 54, 13, 7, -20, .9), shine(-122, 52, 8, 5, -20, .8));
  if (A.goggles) F.raw(A.goggles(wide)); else if (M.mask) {
    const band = { fill: '#2A2F52', shade: '#0E1026', w: 4.6, sx: 4, sy: 8, blur: 4 };
    F.raw(cel(tube([[74, -34, 15], [112, -36, 15], [146, -42, 15]], { cap0: 0, cap1: 0 }).d, band));
    const out = C([[-128, -24], [-122, -80], [-72, -100], [0, -98], [58, -92], [80, -48], [76, 18], [46, 46], [4, 38], [-30, 14], [-54, 14], [-78, 34], [-112, 28]]), gl = C([[-110, -24], [-106, -66], [-68, -82], [0, -80], [48, -74], [62, -42], [58, 10], [38, 28], [10, 20], [-26, -6], [-56, -6], [-82, 16], [-102, 12]]);
    F.sub(mask(out, gl, { fill: TEAL, shade: TEAL_S, glow: TEAL_G }, `<rect x="-140" y="-120" width="240" height="190" fill="${FUR}"/>` + E, `<path d="M-14 30L36 -96H54L6 30Z" fill="#fff" opacity=".42"/><path d="M-98 20L-62 -96H-50L-88 20Z" fill="#fff" opacity=".42"/>`));
  }
  F.raw(MOUTHS[M.mouth](), line([[-41, 50], [-41, 60], [-40, { laugh: 72, happy: 74, shout: 64, grit: 66, panic: 70, calm: 76, smirk: 80, tongue: 75, whistle: 78, ajar: 76, pout: 98, spit: 80, hic: 84, gale: 66, say0: 72, say1: 72 }[M.mouth]]], 5.5, { taper: [.8, .9] }));
  F.raw(cel(C([[-42, 16], [-18, 14], [-6, 24], [-18, 42], [-40, 54], [-62, 42], [-74, 25], [-64, 14]]), { fill: NOSE, shade: '#B53A3A', glow: '#FFB7A0', sx: 7, sy: 8, blur: 5, w: 5, over: shine(-52, 23, 10, 6, -10) }));
  const whisker = p => whisk(bend(p, p[0], (p[0][0] < 0 ? -1 : 1) * -wq, 130, 1).map(([x, y]) => [p[0][0] + (x - p[0][0]) * wk, p[0][1] + (y - p[0][1]) * wk]));
  if (G) F.raw([[[106, -6], [118, 4], [108, 14], [120, 24]], [[88, 6], [98, 14], [90, 24], [100, 34]]].map(p => line(p, 5.5, { taper: [.12, .12], peak: .5 })).join(''),        // the cheek ripples like jelly
    whisker([[-112, 54], [-152, 50], [-170, 30], [-156, 8], [-126, 4]]), whisker([[-114, 72], [-154, 84], [-164, 108], [-142, 128], [-108, 128]]), whisker([[84, 40], [160, 20], [234, 32], [306, 8]]), whisker([[88, 58], [162, 62], [240, 52], [316, 66]]));
  else if (limp) F.raw(whisker([[-112, 58], [-158, 66], [-192, 104]]), whisker([[-114, 74], [-150, 96], [-174, 134]]), whisker([[70, 48], [140, 48], [204, 92]]), whisker([[72, 64], [132, 80], [184, 128]]));
  else if (wild) F.raw(whisker([[-112, 56], [-160, 36], [-206, 4]]), whisker([[-114, 72], [-164, 74], [-212, 62]]), whisker([[70, 46], [140, 24], [214, -14]]), whisker([[74, 62], [146, 60], [226, 48]]));
  else if (M.mouth === 'laugh' || M.mouth === 'happy' || M.wink) F.raw(whisker([[-112, 54], [-164, 48], [-200, 12], [-186, -14], [-172, -2]]), whisker([[-114, 70], [-168, 82], [-214, 56], [-212, 26]]), whisker([[72, 44], [140, 52], [208, 22], [214, -12], [194, -10]]), whisker([[76, 60], [148, 86], [224, 66], [238, 32]]));
  else F.raw(whisker([[-112, 54], [-166, 38], [-214, 44]]), whisker([[-114, 68], [-168, 72], [-210, 96]]), whisker([[70, 46], [142, 26], [214, 24]]), whisker([[72, 62], [146, 60], [216, 82]]));
  const cp = M.mask ? { x: 28, y: -20, rot: 17 } : mood === 'stunned' ? { x: 20, y: -20, rot: 16 } : M.wink ? { x: 2, y: -20, rot: 4 } : mood === 'panic' ? { x: 4, y: -46, rot: -9 } : (M.shut && M.shut !== 2) || M.mouth === 'laugh' ? { x: 8, y: -26, rot: 8 } : mood === 'happy' ? { x: 4, y: -22, rot: 5 } : mood === 'angry' ? { x: -4, y: 2, rot: 0 } : { x: -4, y: -8, rot: 0 };
  if (A.bald) F.raw(A.bald); else cap(F, { x: cp.x + (hd.x || 0), y: cp.y + (hd.y || 0), rot: cp.rot + (hd.rot || 0) }, (M.mask || A.fish !== undefined) && { fig: fish(), x: 40, y: -238 - Math.abs(A.fish || 0) * .5, rot: 8 + (A.fish || 0), s: 1.1 });
  if (mood === 'panic') F.raw(...[[[-76, -118], [-80, -138]], [[-6, -122], [-6, -144]], [[62, -118], [70, -138]]].map(p => line(p, 8, { taper: [.6, .6] })), ...(A.noDrops ? [] : [drop(-168, -46, -18, 1.1), drop(178, -40, 18, 1.3)]));
  F.raw(brow(...M.brows[0], 1), brow(...M.brows[1], G ? 1 : -1));
  return F;
}
