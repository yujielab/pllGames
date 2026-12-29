// Captain Keel's big head for the room, three quarters to the LEFT, on the construction of the window head (rivals/keel_head.mjs), turned a little further.
// Origin between nose and eyes, about 400 tall with cap.   duelHead(mood, change)   moods: see MOODS; change = the same keys for one frame.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, sw, clip, sample } from './ink.mjs';
import { bend } from '../rivals/cuven_head.mjs';
export const FUR = '#F79B3E', FS = '#C9521A', FG = '#FFCB7E', STR = '#D9611F', CRE = '#FFF3DA', CS = '#DFA76A', FLID = '#EE8630';
export const NAVY = '#27508F', NS = '#101F4A', NG = '#6D9BE0', WH = '#FFFDF6', WS = '#93AFD0', GOLD = '#FFC93C', GS = '#C97A12', NOSE = '#F0705A';
const WINE = '#6B1D2E', DEEP = '#3A0D1C', TNG = '#F0656A', TNG_S = '#B52F47', TNG_L = '#C23B52', BLUSH = '#F0523E', TS = '#C9BFD0', TL = '#A79BBE';
export const fur = { fill: FUR, shade: FS, shadeOp: .55, glow: FG, glowOp: .6 }, cream = { fill: CRE, shade: CS, shadeOp: .6, glow: '#fff', glowOp: .7 };
export const navy = { fill: NAVY, shade: NS, shadeOp: .75, glow: NG, glowOp: .55 }, white = { fill: WH, shade: WS, shadeOp: .6 }, gold = { fill: GOLD, shade: GS, shadeOp: .8, glow: '#FFF0A8', glowOp: .8 };
const n1 = v => +v.toFixed(2);
const eyeD = (w, h) => C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]);

// green-gold eye. lid / under = share of the height that is covered from above / below, lidRot = slant of the lid
export function catEye(cx, cy, w, h, { rot = 0, look = [0, 0], lid = 0, lidRot = 0, under = 0, iris = .7, pupil = [.38, .44], lw = 5 } = {}) {
  const e = eyeD(w, h), id = uid('e'), g = uid('g'), px = look[0] * w * .2, py = h * .07 + look[1] * h * .2, rx = w * iris / 2, ry = Math.min(h * iris / 2, rx * 1.22), ly = -h / 2 + h * lid, uy = h / 2 - h * under;
  const L = `M${n1(-w * 1.4)} ${n1(ly - h * .02)}Q0 ${n1(ly + h * .1)} ${n1(w * 1.4)} ${n1(ly - h * .02)}`;
  return `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath><radialGradient id="${g}" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#F3E04A"/><stop offset=".5" stop-color="#B9CC34"/><stop offset="1" stop-color="#5E9A2C"/></radialGradient></defs>` +
    `<path d="${e}" fill="${WH}"/><g clip-path="url(#${id})"><ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="url(#${g})" stroke="${INK}" stroke-width="${sw(lw * .7)}"/>` +
    `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(w * pupil[0] / 2)}" ry="${n1(Math.min(h * pupil[1] / 2, ry * .86))}" fill="${INK}"/>` +
    `<ellipse cx="${n1(px - rx * .36)}" cy="${n1(py - ry * .3)}" rx="${n1(rx * .27)}" ry="${n1(ry * .3)}" fill="#fff"/><circle cx="${n1(px + rx * .4)}" cy="${n1(py + ry * .42)}" r="${n1(rx * .1)}" fill="#fff" opacity=".9"/>` +
    (lid ? `<g transform="rotate(${lidRot})"><path d="${L}V${-h * 1.4}H${-w * 1.4}Z" fill="${INK}" opacity=".16" transform="translate(0 ${n1(h * .07)})"/><path d="${L}V${-h * 1.4}H${-w * 1.4}Z" fill="${FLID}"/><path d="${L}" fill="none" stroke="${INK}" stroke-width="${sw(lw * 1.35)}"/></g>` : '') +
    (under ? `<path d="M${-w} ${h}H${w}V${n1(uy)}Q0 ${n1(uy - h * .13)} ${-w} ${n1(uy)}Z" fill="${FLID}"/><path d="M${-w} ${n1(uy)}Q0 ${n1(uy - h * .13)} ${w} ${n1(uy)}" fill="none" stroke="${INK}" stroke-width="${sw(lw * .8)}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${sw(lw)}"/></g>`;
}
// shut eyes: 'blink' the lid is down, 'laugh' an arch, 'tight' squeezed together
function shutEye(cx, cy, w, h, { rot = 0 } = {}, kind, near) {
  if (kind === 'laugh') return at(cx, cy, rot, 1, line([[-w * .46, h * .2], [-w * .26, -h * .22], [w * .16, -h * .28], [w * .46, h * .16]], 15, { taper: [.5, .5] }));
  const p = { fill: FLID, shade: FS, shadeOp: .5, glow: FG, glowOp: .8, sx: 7, sy: 8, lx: 6, ly: 7, blur: 5 };
  if (kind === 'tight') return at(cx, cy, rot, 1, cel(C([[-w * .54, -h * .1], [-w * .3, -h * .34], [w * .1, -h * .4], [w * .46, -h * .28], [w * .56, -h * .08], [w * .2, h * .12], [-w * .24, h * .12]]), { ...p, w: 0 }) + line([[-w * .44, -h * .3], [-w * .1, -h * .38], [w * .3, -h * .34]], 5, { color: '#B4541B', taper: [.1, .1] }) + line([[-w * .56, -h * .12], [-w * .22, h * .09], [w * .2, h * .08], [w * .54, -h * .16]], 14, { taper: [.6, .5] }) +
    (near ? line([[w * .5, -h * .16], [w * .74, -h * .3]], 8, { taper: [.7, .1] }) + line([[w * .5, -h * .08], [w * .78, -h * .08]], 8, { taper: [.7, .1] }) : line([[-w * .52, -h * .12], [-w * .74, -h * .22]], 7, { taper: [.7, .1] })));
  return at(cx, cy, rot, 1, cel(eyeD(w, h), { ...p, w: 5 }) + line([[-w * .48, h * .02], [-w * .2, h * .16], [w * .2, h * .16], [w * .48, 0]], 11, { taper: [.5, .5] }) + (near ? line([[w * .46, h * .02], [w * .62, h * .06]], 7, { taper: [.6, .1] }) : ''));
}
const whisk = (p, w = 5) => line(p, w + 5.5, { taper: [.75, .12], peak: .12 }) + line(p, w, { color: CRE, taper: [.8, 0], peak: .12 });
export const brow = (x, y, rot, s = 1, dir = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})">` +
  cel(C([[-46, 6], [-36, -15], [-10, -25], [20, -38, 'c'], [20, -26, 'c'], [36, -29], [58, -40, 'c'], [53, -23, 'c'], [66, -21], [86, -22, 'c'], [66, 0], [36, 11], [0, 9], [-28, 20]]), { ...cream, sx: 4, sy: 6, blur: 4, w: 4.5 }) + `</g>`;
export function cap(F, { x = 0, y = 0, rot = 0, s = .92 } = {}) {
  const c = new Fig({ dx: 0, dy: 0 });
  c.part(C([[-98, -150], [-134, -176], [-128, -214], [-78, -244], [-8, -240], [70, -214], [138, -196], [160, -170], [142, -146], [104, -140], [0, -128]]), { ...white, sx: 14, sy: 22, blur: 9, w: 5.5, over: line([[-112, -178], [-60, -194], [20, -188], [92, -172], [140, -172]], 3.5, { color: '#8FA9C8', taper: [0, 0] }) + line([[60, -206], [80, -192], [84, -178]], 3.5, { color: '#8FA9C8' }) });
  c.part(C([[-102, -156, 'c'], [-40, -146], [40, -142], [112, -150, 'c'], [116, -110, 'c'], [40, -98], [-40, -100], [-106, -114, 'c']]), { ...navy, sx: 14, sy: 6, blur: 7, w: 5 });
  c.part(C([[-112, -118, 'c'], [-60, -106], [0, -102], [54, -104, 's'], [40, -84], [-10, -72], [-74, -76], [-126, -96, 's']]), { fill: '#2A2F52', shade: '#0E1026', shadeOp: .8, w: 5, sx: 4, sy: 8, blur: 4, over: line([[-106, -97], [-60, -86], [-8, -85]], 6, { color: '#8FA6DE', opacity: .85 }) });
  c.raw(`<path d="M-108 -119Q-40 -100 56 -106" fill="none" stroke="${INK}" stroke-width="${sw(4) + 9}" stroke-linecap="round"/><path d="M-107 -119Q-40 -100 55 -106" fill="none" stroke="${GOLD}" stroke-width="8" stroke-linecap="round"/>`);
  c.raw(`<g transform="translate(-44 -166) rotate(3) scale(1.12)">` + cel(C([[0, -30], [23, -22], [25, 4], [0, 28, 's'], [-24, 4], [-22, -22]]), { ...gold, w: 4.5, sx: 5, sy: 6, blur: 3 }) + dab(C([[-15, -3], [-2, -11], [9, -3], [17, -11, 'c'], [17, 7, 'c'], [9, 1], [-2, 7]]), '#234A86') + `<circle cx="-7" cy="-4" r="2.4" fill="#FFF0A8"/></g>`);
  F.sub(c, { x, y, rot, s });
}
const nose = (x, y, rot = 0, s = 1) => at(x, y, rot, s, cel(C([[-2, -22], [22, -20], [33, -8], [25, 9], [4, 21], [-20, 16], [-34, 2], [-27, -14]]), { fill: NOSE, shade: '#B53A3A', glow: '#FFB7A0', sx: 7, sy: 8, blur: 5, w: 5.2, over: shine(-12, -8, 10, 5.5, -12) }));
export const drop = (x, y, rot = 0, s = 1) => at(x, y, rot, s, cel(C([[0, -24, 'c'], [10, -4], [12, 9], [0, 19], [-12, 9], [-10, -4]]), { fill: '#8FE3F4', shade: '#2B8FC4', glow: '#fff', sx: 4, sy: 5, blur: 3, w: 4 }) + shine(-4, 4, 3, 5, 10));
const tongue = (p, l) => cel(C(p), { fill: TNG, shade: TNG_S, glow: '#FFA0A0', w: 0, sx: 7, sy: 9, blur: 6, over: line(l, 5.5, { color: TNG_L }) });
// glint on a tooth: a star with four thin rays
const star4 = r => { const q = r * .2, d = `M0 ${-r}Q${q * .5} ${-q * .5} ${r} 0Q${q * .5} ${q * .5} 0 ${r}Q${-q * .5} ${q * .5} ${-r} 0Q${-q * .5} ${-q * .5} 0 ${-r}Z`; return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(9)}" stroke-linejoin="round"/><path d="${d}" fill="#FFF6C4"/><circle r="${r * .3}" fill="#fff"/>`; };
const crease = (a, w = 7) => line(a, w, { taper: [.2, .2] });
const row = p => line(p, 4, { color: TL, taper: [.3, .3] });
const mv = (p, x, y) => p.map(([a, b, k]) => k ? [a + x, b + y, k] : [a + x, b + y]);

// ---------- mouths. lip = the lower edge of both lip pads, from the near corner to the front; the third point from the end is the notch below the nose is never fixed: notch = its index
// jaw = lower edge of the chin; in = everything between lips and jaw; over = what lies over the pads
const LIP = [[56, 42, 'c'], [35, 72], [-5, 91], [-45, 89], [-74, 75, 's'], [-100, 89], [-129, 82], [-147, 60, 'c']];
const JAW = [[44, 122], [14, 138], [-30, 148], [-78, 146], [-114, 128], [-134, 98]];
const MOUTHS = {
  grin: () => ({ lip: LIP, jaw: JAW, in: cel(C([...LIP, [-134, 96], [-98, 117], [-48, 125], [6, 114], [42, 84]]), { fill: WH, w: 5.5, over: soft(`<path d="${C([[-140, 108], [-98, 124], [-46, 132], [8, 121], [50, 86]], false)}" fill="none" stroke="${TS}" stroke-width="13" opacity=".8"/>`, 5) + row([[-138, 78], [-106, 104], [-50, 111], [0, 102], [36, 80], [50, 54]]) }) +
    cel(C([[-14, 90, 'c'], [-4, 113, 's'], [11, 85, 'c']]), { fill: WH, w: 4.4 }), crease: [[40, 30], [61, 33], [69, 49]] }),
  clench: () => { const lip = [[66, 28, 'c'], [42, 62], [0, 84], [-44, 84], [-74, 70, 's'], [-102, 86], [-132, 78], [-149, 54, 'c']];
    return { lip, top: [[-66, 9], [-34, 2], [4, 4], [38, 14]], jaw: mv(JAW, 0, 4), in: cel(C([...lip, [-142, 102], [-104, 126], [-48, 134], [12, 120], [54, 84]]), { fill: WH, w: 5.5, over: soft(`<path d="${C([[-150, 116], [-104, 134], [-46, 142], [14, 128], [64, 84]], false)}" fill="none" stroke="${TS}" stroke-width="14" opacity=".8"/>`, 5) + line([[-146, 82], [-106, 106], [-50, 110], [6, 100], [44, 72], [62, 40]], 5, { taper: [.6, .6] }) }) + cel(C([[-10, 84, 'c'], [2, 110, 's'], [18, 77, 'c']]), { fill: WH, w: 4.4 }), crease: [[48, 14], [73, 18], [82, 38]] }; },
  aside: () => { const lip = [[92, 96], [70, 87], [34, 88], [-6, 83], [-40, 68, 's'], [-72, 86], [-108, 84], [-132, 60]];
    return { lip, top: [[-66, 9], [-32, 3], [8, 7], [28, 22]], jaw: [[66, 130], [28, 141], [-18, 146], [-62, 140], [-96, 120], [-118, 88]], px: 24, py: -3, nose: [-74, 15, -10, 1], in: '', over: line([[92, 97], [70, 87], [34, 89], [-6, 84], [-40, 68]], 9, { taper: [.7, .7], peak: .3 }) + crease([[84, 66], [104, 84], [99, 112]], 8) + line([[16, 116], [38, 111], [56, 116]], 5, { color: '#B9743C' }) }; },
  yawn: c => { const lip = [[48, 34, 'c'], [30, 54], [-10, 62], [-48, 54], [-78, 38, 's'], [-106, 52], [-134, 46], [-150, 26, 'c']], m = C([...lip, [-158, 90], [-152, 152], [-120, 196], [-66, 214], [-12, 200], [30, 160], [48, 100]]);
    return { lip, jaw: [[66, 108], [58, 168], [14, 222], [-56, 246], [-122, 232], [-164, 186], [-176, 120]], py: -26, nose: [-102, -8, 4, 1], in: cel(m, { fill: WINE, w: 5.5, detail: soft(`<ellipse cx="-52" cy="96" rx="66" ry="44" fill="${DEEP}"/>`, 10) + dab(C([[-60, 70, 's'], [-46, 74], [-44, 92], [-54, 104], [-64, 92], [-62, 76]]), '#D9506A') +
        tongue([[34, 230], [38, 168], [16, 136], [-28, 124], [-76, 128], [-112, 146], [-134, 138], [-140, 156], [-126, 176], [-116, 240]], [[-96, 154], [-52, 146], [-8, 158]]) + dab(C([[-170, 20, 'c'], [-104, 46], [-40, 48], [66, 20, 'c'], [50, 66], [26, 72], [-10, 80], [-48, 72], [-78, 56], [-106, 70], [-136, 66]]), WH) }) +
        cel(C([[8, 60, 'c'], [18, 90, 's'], [34, 50, 'c']]), { fill: WH, w: 4.4 }) + cel(C([[-136, 48, 'c'], [-124, 74, 's'], [-110, 52, 'c']]), { fill: WH, w: 4.2 }) + cel(C([[-128, 200, 'c'], [-114, 170, 's'], [-98, 208, 'c']]), { fill: WH, w: 4.2 }) + cel(C([[-14, 200, 'c'], [6, 164, 's'], [18, 178, 'c']]), { fill: WH, w: 4.2 }), crease: [[40, 14], [62, 24], [66, 44]] }; },
  oh: () => { const lip = [[46, 90], [24, 76], [-4, 92], [-34, 79], [-60, 93], [-84, 79], [-110, 92], [-138, 74]];
    return { lip, soft: 1, jaw: mv(JAW, 0, -4), py: -4, in: '', over: line(lip, 8.5, { taper: [.3, .4] }) + crease([[38, 104], [54, 92], [52, 76]], 6.5) + line([[-62, 122], [-40, 116], [-18, 121]], 5, { color: '#B9743C' }) }; },
  happy: c => { const lip = [[64, 34, 'c'], [42, 66], [0, 84], [-44, 82], [-76, 68, 's'], [-102, 82], [-131, 75], [-149, 53, 'c']], m = C([...lip, [-146, 100], [-126, 142], [-76, 166], [-18, 160], [34, 124], [62, 74]]);
    return { lip, jaw: [[74, 104], [40, 154], [-14, 186], [-82, 190], [-134, 162], [-158, 112]], py: -7, in: cel(m, { fill: WINE, w: 5.5, detail: soft(`<ellipse cx="-44" cy="112" rx="70" ry="14" fill="${DEEP}" opacity=".85"/>`, 8) + tongue([[-120, 190], [-98, 142], [-58, 126], [-12, 126], [26, 144], [30, 200]], [[-60, 132], [-56, 144], [-58, 158]]) +
        dab(C([[-162, 44, 'c'], [-104, 74], [-44, 74], [74, 22, 'c'], [66, 62], [44, 86], [0, 104], [-46, 103], [-78, 92], [-106, 101], [-136, 96]]), WH) + line([[-146, 90], [-108, 101], [-78, 92], [-46, 103], [0, 104], [44, 86], [62, 62]], 3.6, { taper: [1, 1] }) }), crease: [[48, 20], [72, 26], [79, 46]] }; },
  tongue: c => { const M = MOUTHS.happy(c), t = [[-34, 114], [-38, 144], [-56, 178], [-92, 200], [-128, 192], [-140, 164], [-126, 134], [-108, 112]];
    return { ...M, jaw: [[74, 96], [44, 140], [-8, 168], [-78, 172], [-126, 150], [-152, 108]], in: cel(C([...M.lip, [-144, 96], [-122, 130], [-74, 150], [-16, 144], [34, 114], [62, 72]]), { fill: WINE, w: 5.5, detail: dab(C([[-162, 44, 'c'], [-104, 74], [-44, 74], [74, 22, 'c'], [66, 62], [44, 86], [0, 104], [-46, 103], [-78, 92], [-106, 101], [-136, 96]]), WH) + line([[-146, 90], [-108, 101], [-78, 92], [-46, 103], [0, 104], [44, 86], [62, 62]], 3.6, { taper: [1, 1] }) }),
      after: `<path d="${C(t)}" fill="${INK}" stroke="${INK}" stroke-width="${sw(9)}" stroke-linejoin="round"/>` + cel(C(t), { fill: TNG, shade: TNG_S, glow: '#FFA9A4', sx: 9, sy: 10, blur: 6, w: 5.5, over: line([[-72, 112], [-77, 138], [-94, 168]], 6, { color: TNG_L, taper: [.8, .2] }) + shine(-119, 170, 6, 11, 16, .8) }) }; },
  laugh: c => { const lip = [[72, 22, 'c'], [50, 56], [4, 76], [-42, 74], [-76, 60, 's'], [-103, 74], [-132, 67], [-150, 44, 'c']], m = C([...lip, [-158, 100], [-148, 158], [-104, 196], [-44, 204], [18, 182], [64, 132], [80, 74]]);
    return { lip, jaw: [[96, 98], [84, 154], [34, 206], [-44, 230], [-114, 220], [-160, 178], [-172, 112]], py: -14, nose: [-100, 6, 2, 1], in: cel(m, { fill: WINE, w: 5.5, detail: soft(`<ellipse cx="-40" cy="122" rx="84" ry="24" fill="${DEEP}" opacity=".9"/>`, 9) + tongue([[-112, 226], [-94, 160], [-56, 142], [-6, 144], [40, 166], [44, 226]], [[-52, 148], [-48, 164], [-50, 180]]) +
        dab(C([[-164, 34, 'c'], [-104, 64], [-44, 66], [84, 8, 'c'], [80, 56], [54, 84], [4, 104], [-44, 103], [-78, 92], [-108, 102], [-150, 92]]), WH) + line([[-156, 84], [-108, 102], [-78, 92], [-44, 103], [4, 104], [54, 84], [78, 56]], 3.6, { taper: [1, 1] }) +
        dab(C([[-160, 140, 'c'], [-126, 168], [-46, 180], [28, 160], [70, 118, 'c'], [60, 180], [-20, 216], [-110, 210]]), WH) + line([[-150, 146], [-122, 168], [-46, 180], [28, 160], [66, 122]], 3.6, { taper: [1, 1] }) }), crease: [[54, 6], [80, 12], [89, 34]] }; },
  smug: () => { const lip = [[52, 50], [36, 74], [-2, 92], [-44, 90], [-74, 76, 's'], [-100, 89], [-128, 82], [-146, 60]];
    return { lip, top: [[-66, 8], [-32, 7], [6, 12], [34, 25]], jaw: mv(JAW, 0, -2), py: -2, in: cel(C([[-22, 86, 'c'], [-3, 129, 's'], [24, 78, 'c']]), { fill: WH, w: 4.8 }), over: line([[-74, 76], [-46, 90], [-2, 93], [36, 75], [58, 40]], 9, { taper: [.7, .6], peak: .7 }) + crease([[42, 28], [66, 34], [72, 54]]) + line([[-56, 122], [-34, 118], [-12, 121]], 5, { color: '#B9743C' }), star: [22, 122] }; },
  poke: () => { const lip = [[14, 76], [-14, 90], [-48, 86], [-80, 70, 's'], [-106, 86], [-134, 78], [-152, 56]];
    return { lip, top: [[-70, 12], [-32, -6], [8, 3], [27, 30]], jaw: [[30, 130], [2, 146], [-36, 156], [-84, 156], [-124, 140], [-146, 108]], px: -8, py: -6, in: cel(C([[18, 84, 's'], [-2, 96], [-26, 84], [-52, 98], [-80, 82], [-106, 98], [-134, 86, 's'], [-140, 108], [-118, 128], [-88, 122], [-60, 136], [-30, 122], [-4, 130], [20, 112]]), { fill: WH, w: 5.5, shade: TS, sx: 3, sy: 7, blur: 4, over: line([[-136, 104], [-108, 114], [-84, 104], [-56, 118], [-28, 104], [-2, 114], [18, 98]], 5, { taper: [1, 1] }) }) }; },
};
// upper edge of the near lip pad, from the nose outwards: a DOME in front of open eyes; FLAT where the lids end above it
const DOME = [[-66, 10], [-34, 6], [4, 9], [34, 21]], FLAT = [[-66, 8], [-28, 10], [16, 18]];
// far first: [x, y, w, h, rot]
const EYES = [[-86, -24, 58, 104, 3], [2, -20, 92, 114, -3]];
export const MOODS = {
  grin: { mouth: 'grin', eye: [{ look: [-.8, .25], lid: .3, lidRot: 15, under: .1 }, { look: [-.8, .25], lid: .34, lidRot: -15, under: .12 }], brow: [[-92, -74, 22, .82], [12, -66, -27, 1.12]] },
  glare: { mouth: 'clench', eye: [{ look: [-.9, -.05], lid: .4, lidRot: 17, under: .2, iris: .6, pupil: [.26, .34] }, { look: [-.9, -.05], lid: .42, lidRot: -17, under: .22, iris: .58, pupil: [.26, .32] }], brow: [[-90, -60, 26, .86], [10, -56, -31, 1.18]], ear: [-10, 24], wsk: 10, cap: { y: 6, rot: -1 }, blush: .75 },
  blink: { mouth: 'grin', shut: 'blink', brow: [[-92, -68, 18, .82], [12, -60, -22, 1.12]] },
  wait: { mouth: 'aside', eye: [{ look: [-.5, -.85], lid: .38, lidRot: 2 }, { look: [-.5, -.85], lid: .42, lidRot: -2 }], brow: [[-90, -98, 6, .82], [16, -76, -6, 1.08]], ear: [-2, 24], cap: { x: 14, y: -2, rot: 6 }, wsk: 12 },
  yawn: { mouth: 'yawn', chin: 90, shut: 'tight', up: -16, brow: [[-88, -110, -22, .82], [26, -106, 18, 1.05]], ear: [-22, 34], cap: { x: 18, y: -14, rot: 9 }, wsk: -12, tears: 1, tilt: 7, blush: .7 },
  oh: { mouth: 'oh', eye: [{ look: [-.35, .05], iris: .58, pupil: [.3, .34] }, { look: [-.35, .05], iris: .56, pupil: [.28, .33] }], big: 1.05, brow: [[-92, -108, -34, .84], [30, -106, 32, 1.06]], ear: [-38, 46], cap: { x: 4, y: -8, rot: 2 }, wsk: 22, sweat: 1 },
  hello: { mouth: 'happy', chin: 40, eye: [{ look: [-.65, -.05], iris: .82, pupil: [.5, .56] }, { look: [-.65, -.05], iris: .8, pupil: [.5, .56] }], big: 1.06, brow: [[-90, -114, -6, .82], [24, -108, 4, 1.05]], ear: [6, -8], cap: { x: 10, y: -20, rot: 5 }, wsk: -14, blush: .7 },
  tease_0: { mouth: 'tongue', chin: 22, eye: [{ look: [1.05, .4], iris: .64, pupil: [.42, .46] }, { look: [-1.2, .4], iris: .6, pupil: [.4, .44] }], big: 1.04, brow: [[-90, -86, 14, .82], [20, -108, -4, 1.08]], ear: [-20, 30], cap: { x: 12, y: -14, rot: 7 }, wsk: -10, blush: .75 },
  tease_1: { mouth: 'laugh', chin: 76, shut: 'laugh', brow: [[-88, -94, -16, .82], [28, -92, 14, 1.05]], ear: [-14, 20], cap: { x: 16, y: -26, rot: 9 }, wsk: -16, tilt: 5, blush: .85, joy: 1 },
  tease_2: { mouth: 'smug', eye: [{ look: [-.8, .5], lid: .5, lidRot: 6 }, { look: [-.8, .5], lid: .5, lidRot: -6, under: .06 }], brow: [[-90, -70, 14, .82], [20, -112, -14, 1.1]], ear: [2, 6], cap: { x: 10, y: -4, rot: 5 }, tilt: 9, blush: .6 },
  poked: { mouth: 'poke', chin: 10, eye: [{ look: [.3, .2], iris: .42, pupil: [.22, .24] }, { look: [.5, .3], iris: .4, pupil: [.2, .23] }], big: 1.16, brow: [[-92, -122, -14, .84], [34, -120, 12, 1.06]], ear: [10, -14], cap: { x: -8, y: -46, rot: -13 }, wsk: -26, dent: 1, blush: .5 },
};
export function duelHead(mood = 'grin', A = {}) {
  const M = { ear: [0, 0], cap: {}, wsk: 0, big: 1, chin: 0, blush: .5, tilt: 0, ...MOODS[mood], ...A }, c = M.chin, D = M.dent ? 1 : 0, F = new Fig({ contour: 4 }), m = MOUTHS[M.mouth](c), px = m.px || 0, py = m.py || 0;
  if (M.only === 'wsk') return new Fig().raw(...[[[24, 32], [106, -10], [196, -32], [250, -26]], [[28, 47], [80, 22], [150, 10], [222, 16], [264, 38]]].map(p => whisk(p)));       // for the silhouette
  const near = new Fig({ dx: 0, dy: 0 }), far = new Fig({ dx: 0, dy: 0 });
  near.part(C([[-52, 44], [-44, -30], [-6, -112, 'c'], [12, -92], [26, -70, 'c'], [14, -60, 'c'], [38, -50, 'c'], [56, -6], [50, 50]]), { ...fur, sx: 10, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-30, 44], [-18, -22], [4, -70, 's'], [14, -34], [30, -6], [26, 46]]), '#F9A98B') });
  far.part(C([[-42, 44], [-46, -20], [-22, -104, 'c'], [24, -48], [48, 40]]), { ...fur, sx: 8, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-22, 40], [-25, -8], [-12, -62, 's'], [12, -24], [28, 40]]), '#F9A98B') });
  F.sub(near, { x: 138, y: -78, rot: 36 + M.ear[1] }).sub(far, { x: -84, y: -102, rot: -21 + M.ear[0] });
  const st = (p, w) => line(p, w, { color: STR, taper: [1, .05], peak: .1 });
  F.part(C([[10, -140], [88, -120], [132, -60], ...(D ? [[136, -4], [104, 40], [94, 80]] : [[146, 10], [142, 72 + c * .25]]), [108, 118 + c * .5], [46, 140 + c * .8], [-30, 142 + c], [-82, 124 + c * .8], [-112, 80 + c * .3], [-124, 26], [-124, -24], [-114, -78], [-70, -124]]), { ...fur, sx: 22, sy: 22, blur: 14, lx: 14, ly: 14, w: 5.5, detail: st([[150, -58], [120, -46], [92, -50]], 17) + st([[160, -22], [124, -14], [100, -20]], 17),
    over: soft(`<ellipse cx="82" cy="${40 + py * .6}" rx="30" ry="21" fill="${BLUSH}" opacity="${M.blush}"/>`, 9) });
  // near cheek ruff
  const b = c * .3, o = D ? [[124, -22, 'c'], [172, -30], [226, -14, 'c'], [196, 2, 'c'], [212, 10], [226, 36, 's'], [176, 40], [130, 54], [113, 80], [128, 106], [172, 114], [218, 122, 's'], [192, 134, 'c'], [200, 152], [182, 184, 'c'], [152, 152, 'c'], [146, 172], [114, 194, 'c'], [80, 146, 'c']] :
    [[124, -22, 'c'], [168, -10 + b], [212, 28 + b, 'c'], [188, 30 + b, 'c'], [213, 50 + b], [220, 92 + b, 'c'], [188, 80 + b, 'c'], [196, 108 + b], [184, 146 + b, 'c'], [154, 120 + b, 'c'], [148, 142 + b], [122, 168 + b, 'c'], [84, 138 + b, 'c']];
  const i = D ? [[72, 124], [84, 106], [68, 84], [82, 62], [78, 40], [110, 12]] : [[92, 118 + b], [110, 102 + b], [98, 80 + b * .6], [114, 60], [104, 36], [120, 10]], hairs = D ? [[[142, 8], [166, 4], [186, 6]], [[128, 128], [144, 134], [156, 146]]] : [[[140, 26], [164, 30], [184, 38]], [[138, 70], [160, 74], [180, 86]], [[128, 104], [142, 114], [150, 128]]];
  F.part(C([...o, ...i]), { ...cream, sx: 14, sy: 14, blur: 8, w: 5.5, ink: C(o, false), contour: 4, over: hairs.map(q => line(mv(q, 0, b), 4.5, { color: '#D49A58' })).join('') });
  if (D) F.raw(line([[108, 50], [95, 80], [110, 110]], 6.5, { taper: [.05, .05] }), line([[90, 56], [79, 82], [90, 106]], 5, { color: '#B4541B', taper: [.05, .05] }), line([[58, 26], [74, 18], [92, 22]], 6, { taper: [.05, .1] }),   // the finger has gone in here
    ...[[[142, 66], [176, 58]], [[136, 80], [184, 80]], [[142, 95], [174, 103]]].map(q => line(q, 7, { taper: [.7, .1], peak: .3 })));
  // eyes
  F.raw(EYES.map(([x, y0, w, h, rot], n, _, y = y0 + (M.up || 0)) => M.shut ? shutEye(x, y, w * M.big, h * M.big, { rot }, M.shut, n) : catEye(x - (M.big - 1) * 40 * (n ? -1 : 1), y - (M.big - 1) * 60, w * M.big, h * M.big, { rot, ...M.eye[n] })).join(''));
  // lower jaw with its small round chin, then teeth and tongue, then the two puffy lip pads
  const lip = m.lip, last = lip[lip.length - 1], jaw = m.jaw, k = lip.findIndex(p => p[2] === 's'), cut = k < 0 ? Math.floor(lip.length * .6) : k;
  F.part(C([[lip[0][0], lip[0][1] - 6], ...jaw, [last[0] + 6, last[1]], [-90, 30], [0, 30]]), { ...cream, sx: 12, sy: 14, blur: 9, w: 0, contour: 0 });
  const rim = [...jaw, [last[0] + 1, last[1] + 2]]; F.edge(C([...rim, [-60, 60]])); F.raw(cel(C([[lip[0][0] - 8, lip[0][1] - 8], [lip[0][0] + (jaw[0][0] - lip[0][0]) * .35 + 9, lip[0][1] + (jaw[0][1] - lip[0][1]) * .3], ...jaw, [last[0] + 6, last[1]], [-90, 30], [0, 30]]), { ...cream, sx: 12, sy: 14, blur: 9, w: 0 }), line(rim, 6, { taper: [.15, 1], peak: .3 }));
  F.raw(m.in);
  const open = !/laugh|tight/.test(M.shut), T = mv(m.top || (open ? DOME : FLAT), px, py), fr = mv([[-124, 14], [-96, 6]], px, py), L = lip.map(p => p[2] === 'c' ? [p[0], p[1]] : p), nr = L.slice(0, cut + 1), fa = L.slice(cut);
  const fd = C([...fa.map(p => [p[0], p[1]]), [last[0] - 1, last[1] - 26 ], ...fr, [-70 + px, 30 + py]]), nd = C([[nr[0][0], nr[0][1]], ...nr.slice(1).map(p => [p[0], p[1]]), [-88 + px, 40 + py], ...T, [nr[0][0] - 8, nr[0][1] - 14]]);
  F.edge(fd); F.edge(nd);
  F.raw(cel(fd, { ...cream, sx: 5, sy: 9, blur: 6, w: 0 }), cel(nd, { ...cream, sx: 9, sy: 12, blur: 8, w: 0 }));
  // the near pad lies IN FRONT of the open eyes: its upper edge is inked from the nose to a little beyond the outline of the near eye
  if (open) {
    const [ex, ey, ew, eh] = EYES[1], g = M.big, inEye = p => ((p[0] - ex - (g - 1) * 40) / ew / g) ** 2 + ((p[1] - ey + (g - 1) * 60) / eh / g) ** 2 < .295;
    const e = sample([[-88 + px, 40 + py], ...T, [nr[0][0] - 8, nr[0][1] - 14], [nr[0][0], nr[0][1]]], false, 3);
    F.raw(line(e.slice(0, e.findLastIndex(inEye) + 1), 5.5, { taper: [1, .12], peak: .66 }));
  }
  if (!m.soft) F.raw(`<path d="${C([...L, [last[0] - 1, last[1] - 26], fr[0]], false)}" fill="none" stroke="${INK}" stroke-width="${sw(5.5)}" stroke-linecap="round" stroke-linejoin="round"/>`);
  else F.raw(`<path d="${C([last, [last[0] - 6, last[1] - 28], fr[0]], false)}" fill="none" stroke="${INK}" stroke-width="${sw(5.5)}" stroke-linecap="round"/>`);
  const N = m.nose || [-99 + px, 20 + py, -4, 1], nt = L[cut];
  F.raw(line([[N[0] + 7, N[1] + 20], [(N[0] + 7 + nt[0]) / 2 - 1, (N[1] + 20 + nt[1]) / 2], [nt[0], nt[1]]], 5.5, { taper: [.8, .9] }));
  F.raw([[-22, 46], [2, 56], [-2, 36], [22, 48]].map(p => `<circle cx="${p[0] + px}" cy="${p[1] + py}" r="3.2" fill="#C98545"/>`).join(''));
  if (m.crease) F.raw(crease(m.crease)); F.raw(m.over || '', m.after || '');
  F.raw(nose(...N));
  const w = p => whisk(bend(mv(p, px, py), [p[0][0] + px, p[0][1] + py], M.wsk, 150, 1));
  if (!M.noWsk) F.raw(w([[24, 32], [106, -10], [196, -32], [250, -26]]), w([[28, 47], [80, 22], [150, 10], [222, 16], [264, 38]]));
  cap(F, { x: 6 + (M.cap.x || 0), y: 2 + (M.cap.y || 0), rot: -1 + (M.cap.rot || 0) });
  F.raw(brow(...M.brow[1], 1), brow(...M.brow[0], -1));
  if (M.tears) F.raw(drop(72, -34, -24, 1.1), drop(-130, -34, 26, .85));
  if (M.sweat) F.raw(drop(116, -44, 12, 1.15));
  if (M.joy) F.raw(drop(84, -58, 62, .95), drop(108, -84, 52, .62));
  if (m.star) F.raw(at(m.star[0], m.star[1], 10, 1, star4(22)));
  F.tilt = M.tilt;
  return F;
}
