// Granny Swell in the room, in two pieces: the body, and a head that turns on her neck and wears one of eleven moods.
// Same drawing space as duel.mjs: drawn facing LEFT with the tip of her nose at 0,0, mirrored at the end so that she faces RIGHT. The neck (pivot of all heads) lies at NECK.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, g, put, flipLight, bold, at, sw, uid } from './ink.mjs';
import { roll, limp, capFig, granEye, star, brow, lashes, gold, G, SKIN, SKIN_S, SKIN_G, FOAM, YEL, CORAL, LIDC, SIL, SWIRL } from './head.mjs';
import { drop, spatula } from './props.mjs';
import * as H from '../../lib/hands.mjs'; import { fused, GLOVE } from './hands.mjs'; import { wet, APR, FOLD, hibiscus, poncho, pocket, arm } from './body.mjs';
export const NECK = [274, 112], DS = 1.34;
const rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: '#FFC46E', taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
const DARK = '#6B1D2E', TONGUE = '#FF8790', TONGUE_S = '#C93A55', LIP = '#C2663F', GUM = '#8E86AC';
const M = (d, o) => cel(d, { fill: DARK, w: 5.4, ...o });
const tongue = (pts, groove) => cel(C(pts), { fill: TONGUE, shade: TONGUE_S, glow: '#FFC2C4', sx: 7, sy: 8, lx: 5, ly: 5, blur: 5, w: 4.8, over: groove ? line(groove, 5, { color: TONGUE_S, taper: [.8, .1], peak: .2 }) : '' });
const flat = (pts, groove) => dab(C(pts), TONGUE) + (groove ? line(groove, 4.4, { color: TONGUE_S, taper: [1, .1], peak: .1 }) : '');

// ---------- mouths, all in the space of the head: front corner under the nose at about (-104, 66), back corner in the cheek at about (52, 38) ----------
export const MOUTHS = {
  // clenched grin that climbs the cheek
  grin(m) {
    const top = [[-104, 66, 'c'], [-70, 84], [-24, 84], [20, 68], [52, 38, 'c']];
    return cel(C([...top, [58, 62], [36, 92], [-8, 112], [-60, 112], [-94, 96]]), { fill: FOAM, shade: '#B9B2CE', sx: 5, sy: 7, blur: 5, w: 5.4, detail: gold([[2, 66, 'c'], [24, 54, 'c'], [32, 96, 'c'], [6, 106, 'c']], [[3, 78], [6, 94, 'c'], [29, 84, 'c'], [26, 62]]), over: line([[-100, 82], [-66, 98], [-22, 99], [22, 84], [56, 52]], 4.6, { color: GUM, taper: [.4, .4] }) }) +
      line([[43, 22], [58, 32], [58, 50]], 7, { taper: [.2, .3] }) + line([[-112, 58], [-106, 70], [-96, 72]], 5.5, { taper: [.2, .3] }) + line([[-66, 124], [-48, 128], [-30, 126]], 4, { color: LIP }) + star(18, 74, m.tw ?? 17) + star(18, 74, (m.tw ?? 17) * .54, '#FFF3B0');
  },
};
Object.assign(MOUTHS, {
  none: () => '',
  // the friend is here: open, wide, all of it laughing upwards
  happy(m, j) {
    const d = C([[-104, 62, 'c'], [-66, 79], [-22, 79], [24, 61], [58, 30, 'c'], [65, 64], [50, 104 + j * .5], [8, 126 + j * .92], [-48, 128 + j * .92], [-92, 102 + j * .6]]), y = 96 + j * .6;
    return M(d, { detail: flat([[-80, 160 + j], [-66, y + 22], [-38, y + 6], [-8, y + 12], [16, y - 2], [44, y + 6], [58, 160 + j]], [[-10, y + 14], [-10, y + 26], [-14, y + 36]]) + dab(C([[-116, 48, 'c'], [-66, 70], [-22, 70], [24, 52], [68, 16, 'c'], [70, 50, 'c'], [30, 82], [-22, 99], [-68, 99], [-112, 84, 'c']]), FOAM) + line([[70, 50], [30, 82], [-22, 99], [-68, 99], [-112, 84]], 3.8, { taper: [1, 1] }) +
      gold([[2, 66, 'c'], [26, 54, 'c'], [30, 80, 's'], [25, 90, 's'], [9, 97, 's'], [3, 91, 's']], [[2, 70], [3, 91], [9, 97], [25, 90], [30, 80], [27, 56]]) }) + line([[48, 16], [64, 26], [64, 44]], 7, { taper: [.2, .3] }) + line([[-113, 53], [-108, 66], [-97, 69]], 5.5, { taper: [.2, .3] }) + star(20, 82, 16) + star(20, 82, 9, '#FFF3B0');
  },
  // laughs at you: both rows of teeth
  laugh(m, j) {
    const d = C([[-106, 56, 'c'], [-66, 72], [-22, 72], [26, 54], [64, 18, 'c'], [74, 60], [58, 108 + j * .5], [10, 128 + j * .92], [-50, 130 + j * .92], [-96, 100 + j * .6]]), lo = [[74, 74 + j * .35], [50, 92 + j * .62], [8, 104 + j * .8], [-48, 106 + j * .8], [-100, 84 + j * .5]];
    return M(d, { detail: flat([[-72, 160 + j], [-58, 92 + j * .55], [-34, 82 + j * .5], [-10, 88 + j * .5], [14, 78 + j * .46], [40, 84 + j * .5], [54, 160 + j]], [[-10, 90 + j * .5], [-11, 100 + j * .52]]) + dab(C([[lo[0][0], lo[0][1], 'c'], ...lo.slice(1, 4), [lo[4][0], lo[4][1], 'c'], [-110, 170 + j, 'c'], [90, 170 + j, 'c']]), FOAM) + line(lo, 3.8, { taper: [1, 1] }) +
      dab(C([[-118, 40, 'c'], [-66, 63], [-22, 63], [26, 45], [74, 4, 'c'], [78, 42, 'c'], [32, 76], [-22, 94], [-68, 94], [-114, 78, 'c']]), FOAM) + line([[78, 42], [32, 76], [-22, 94], [-68, 94], [-114, 78]], 3.8, { taper: [1, 1] }) +
      gold([[2, 60, 'c'], [27, 48, 'c'], [32, 75, 's'], [27, 85, 's'], [10, 92, 's'], [3, 86, 's']], [[2, 64], [3, 86], [10, 92], [27, 85], [32, 75], [28, 50]]) }) + line([[53, 3], [70, 13], [71, 32]], 7, { taper: [.2, .3] }) + line([[-115, 46], [-110, 59], [-99, 62]], 5.5, { taper: [.2, .3] });
  },
  // a yawn as long as a pier
  yawn(m, j) {
    const d = C([[-94, 74, 's'], [-58, 56], [-16, 52], [26, 62], [48, 92], [50, 120 + j * .5], [22, 118 + j * .86], [-26, 126 + j * .88], [-70, 118 + j * .84], [-98, 102 + j * .5]]), y = 106 + j * .48;
    return M(d, { detail: cel(C([[-34, 44, 'c'], [-8, 44, 'c'], [-12, 86], [-18, 98], [-27, 98], [-32, 86]]), { fill: '#D9506A', shade: '#8E2340', sx: 4, sy: 5, blur: 3, w: 4.2 }) + flat([[-86, 190 + j], [-76, y + 14], [-52, y - 8], [-26, y + 2], [0, y - 8], [26, y + 12], [40, 190 + j]], [[-26, y + 6], [-27, y + 24], [-26, y + 42]]) +
      dab(C([[-108, 60, 'c'], [-60, 40], [-16, 36], [30, 46], [56, 80, 'c'], [26, 78], [-18, 74], [-58, 78], [-94, 92, 'c']]), FOAM) + line([[56, 84], [26, 78], [-18, 74], [-58, 78], [-94, 92]], 3.8, { taper: [1, 1] }) + gold([[0, 48, 'c'], [24, 52, 'c'], [27, 76, 's'], [21, 84, 's'], [6, 82, 's'], [0, 75, 's']], [[0, 52], [0, 75], [6, 82], [21, 84], [27, 76], [24, 56]]) }) +
      line([[58, 74], [70, 96], [70, 126 + j * .4]], 6, { taper: [.1, .1] });
  },
  // bored: shut, pushed over into the near cheek
  side() {
    return line([[-76, 92], [-52, 84], [-24, 88], [6, 84], [32, 64], [50, 42]], 8, { taper: [.35, .3], peak: .6 }) + line([[-88, 88], [-80, 96], [-69, 96]], 5.5, { taper: [.2, .3] }) + line([[38, 30], [54, 36], [62, 50]], 7, { taper: [.2, .2] }) + line([[-36, 108], [-14, 112], [10, 104]], 5, { color: LIP });
  },
  // bad news: a line that does not know whether it may cry
  wavy() {
    return line([[-104, 96], [-90, 80], [-68, 92], [-46, 77], [-22, 91], [2, 76], [26, 88], [46, 104]], 9, { taper: [.35, .35] }) + line([[-112, 88], [-109, 101], [-99, 106]], 5.5, { taper: [.2, .3] }) + line([[38, 104], [53, 103], [61, 92]], 6.5, { taper: [.2, .2] }) + line([[-50, 114], [-24, 107], [0, 111]], 5, { color: LIP });
  },
  // nyah: the tongue out as far as it goes, flapping
  bleh(m, j) {
    const d = C([[-104, 66, 'c'], [-68, 78], [-24, 78], [20, 64], [48, 40, 'c'], [54, 66], [38, 96 + j * .5], [-4, 112 + j * .8], [-58, 110 + j * .8], [-94, 92 + j * .4]]);
    return M(d, { detail: dab(C([[-116, 52, 'c'], [-66, 69], [-22, 69], [22, 54], [60, 28, 'c'], [62, 54, 'c'], [26, 78], [-22, 92], [-66, 92], [-112, 82, 'c']]), FOAM) + line([[62, 54], [26, 78], [-22, 92], [-66, 92], [-112, 82]], 3.8, { taper: [1, 1] }) + gold([[2, 66, 'c'], [24, 56, 'c'], [28, 76, 's'], [23, 85, 's'], [9, 91, 's'], [3, 86, 's']], [[2, 70], [3, 86], [9, 91], [23, 85], [28, 76], [25, 58]]) }) +
      tongue([[-54, 98, 'c'], [-22, 91], [12, 87, 'c'], [18, 114 + j * .6], [4, 144 + j], [-28, 166 + j], [-64, 170 + j], [-90, 154 + j], [-86, 132 + j], [-66, 118 + j * .7]], [[-20, 99], [-24, 122 + j * .6], [-48, 144 + j]]) + line([[42, 26], [57, 34], [58, 50]], 7, { taper: [.2, .3] }) + line([[-112, 57], [-107, 70], [-96, 73]], 5.5, { taper: [.2, .3] });
  },
  // smug: small, shut, only the gold tooth looks out
  smug() {
    return line([[-86, 82], [-62, 96], [-28, 98], [6, 84], [32, 56]], 8, { taper: [.3, .3], peak: .55 }) + cel(C([[-12, 92, 'c'], [8, 82], [24, 68, 'c'], [28, 84, 's'], [18, 98, 's'], [2, 104, 's'], [-9, 101, 's']]), { fill: '#FFC229', shade: '#C9780E', glow: '#FFF3B0', sx: 4, sy: 5, lx: 3, ly: 3, blur: 2, w: 4.6 }) + line([[-95, 76], [-89, 87], [-78, 88]], 5.5, { taper: [.2, .3] }) + line([[22, 44], [38, 48], [44, 62]], 7, { taper: [.2, .2] }) + star(12, 86, m0 * 26) + star(12, 86, m0 * 14, '#FFF3B0');
  },
  // pushed out of place by a finger
  crooked(m, j) {
    const d = C([[-108, 78, 's'], [-88, 62], [-56, 70], [-32, 62], [-8, 74], [-2, 96], [-14, 118 + j], [-46, 128 + j], [-84, 122 + j], [-106, 102 + j * .6]]);
    return M(d, { detail: dab(C([[-130, 60, 'c'], [-90, 46, 'c'], [-30, 44, 'c'], [6, 62, 'c'], [2, 88, 'c'], [-28, 82], [-58, 90], [-104, 92, 'c']]), FOAM) + line([[4, 90], [-28, 82], [-58, 90], [-108, 92]], 3.8, { taper: [1, 1] }) + flat([[-92, 170 + j], [-84, 112 + j * .7], [-60, 102 + j * .7], [-38, 108 + j * .7], [-18, 104 + j * .7], [-4, 170 + j]]) + gold([[-28, 58, 'c'], [-9, 60, 'c'], [-8, 80, 's'], [-14, 86, 's'], [-26, 85, 's'], [-30, 78, 's']], [[-28, 62], [-30, 78], [-26, 85], [-14, 86], [-8, 80], [-9, 64]]) });
  },
});
const m0 = 1;

// ---------- moods ----------
const BR = [[[-106, -86], [-82, -80], [-52, -52]], [[-34, -54], [8, -86], [52, -96]]];
const N0 = { x: -4, y: -16, w: 82, h: 104, rot: 4, look: [-.75, .2], pw: .56, ph: .56, li: [.42, .12], un: .08 }, L0 = { x: -76, y: -16, w: 58, h: 92, rot: -3, look: [-.7, .2], pw: .62, ph: .58, li: [.12, .42], un: .08 };
export const MOOD = {
  grin: { mouth: 'grin' },
  glare: { mouth: 'grin', tw: 27, N: { look: [-.75, .35], li: [.5, .28], un: .2 }, L: { look: [-.7, .35], li: [.28, .5], un: .2 }, br: [[[-106, -83], [-82, -74], [-52, -46]], [[-34, -48], [8, -80], [52, -93.6]]], lag: [3, -3], dx: 3, dy: 3 },
};
const up = (d, k = 1) => BR.map(b => b.map(([x, y], i) => [x, y - d * (i === 1 ? k : 1)])), HAPPY = [[[-106, -92], [-80, -112], [-50, -98]], [[-30, -106], [8, -124], [54, -106]]];
Object.assign(MOOD, {
  blink: { mouth: 'grin', N: { kind: 'shut' }, L: { kind: 'shut' }, br: up(-5) },
  wait: { mouth: 'side', N: { li: [.46, .44], look: [-.55, -.95], un: .1 }, L: { li: [.44, .46], look: [-.5, -.95], un: .1 }, br: [[[-106, -70], [-82, -76], [-52, -66]], [[-30, -96], [8, -116], [54, -104]]], cl: [0, 3] },
  yawn: { crown: [-2, -122], mouth: 'yawn', j: 78, N: { kind: 'shut', y: -36, w: 84, h: 88 }, L: { kind: 'shut', y: -34, w: 60, h: 78 }, br: HAPPY.map(b => b.map(([x, y]) => [x, y - 12])), rot: 10, dx: 14, dy: -26, lag: [3, 6], cl: [6, 8], tears: 1 },
  oh: { crown: [-2, -112], mouth: 'wavy', hair: 'limp', wilt: 1, N: { li: null, un: 0, w: 84, h: 110, look: [-.35, -.1], pw: .5, ph: .5 }, L: { li: null, un: 0, w: 60, h: 98, look: [-.35, -.1], pw: .54, ph: .5 }, br: [[[-108, -74], [-84, -92], [-58, -112]], [[-30, -114], [4, -98], [48, -78]]], dy: 8, rot: -3 },
  hello: { crown: [-2, -126], mouth: 'happy', j: 26, N: { li: null, un: 0, w: 92, h: 126, y: -26, look: [-.55, .1], big: 1, pw: .6, ph: .56 }, L: { li: null, un: 0, w: 66, h: 114, y: -26, look: [-.55, .1], big: 1, pw: .64, ph: .56 }, br: HAPPY.map(b => b.map(([x, y]) => [x, y - 22])), lag: [2, -9], cl: [4, -8], dy: -8 },
  tease_0: { crown: [-2, -118], mouth: 'bleh', j: 12, N: { li: null, un: .1, look: [-.95, .5], pw: .42, ph: .42, w: 86, h: 112, y: -20 }, L: { li: null, un: .1, look: [.8, .5], pw: .5, ph: .42, w: 64, h: 102, y: -20 }, br: HAPPY.map(b => b.map(([x, y]) => [x, y - 8])), lag: [-3, -5], cl: [-3, -5] },
  tease_1: { mouth: 'laugh', j: 44, N: { kind: 'joy' }, L: { kind: 'joy' }, br: HAPPY, rot: 6, dx: 6, dy: -14, lag: [3, -8], cl: [5, -7] },
  tease_2: { mouth: 'smug', N: { li: [.42, .5], look: [-.6, .3], un: .12 }, L: { li: [.5, .5], look: [-.6, .3], un: .12 }, br: [[[-106, -72], [-82, -78], [-52, -68]], [[-34, -112], [6, -140], [54, -118]]], rot: 11, dx: 12, dy: -10 },
  poked: { crown: [-2, -140], mouth: 'crooked', j: 6, N: { li: null, un: 0, w: 98, h: 134, y: -34, look: [.1, .1], pw: .26, ph: .22 }, L: { li: null, un: 0, w: 70, h: 120, y: -30, look: [.3, .1], pw: .32, ph: .24 }, br: HAPPY.map(b => b.map(([x, y]) => [x, y - 40])), lag: [-6, -8], cl: [8, -6], dent: [52, 40], blush: 0, rot: -5, dx: -8 },
});
const FACE = [[-14, -130, 0], [78, -92, 0], [108, -26, 0], [112, 34, .1], [90, 88, .5], [34, 124, .95], [-30, 134, 1], [-86, 126, .95], [-116, 100, .75], [-118, 72, .4], [-108, 50, .05], [-112, 20, 0], [-104, -14, 0], [-108, -60, 0], [-84, -110, 0]];
const lidPaint = E => G(E.x, E.y, E.rot, 1, `<path d="${C([[-E.w * .44, -E.h * .2, 'c'], [-E.w * .38, -E.h * .47], [0, -E.h * .5 - 13], [E.w * .4, -E.h * .47], [E.w * .47, -E.h * .2, 'c'], [0, 0]])}" fill="${LIDC}"/>`);
const LIDS = { fill: LIDC, shade: '#2A8FA8', glow: '#BFF3EF', sx: 5, sy: 7, lx: 5, ly: 7, blur: 5 };
// d = 1 near eye (lashes to the back), -1 far eye
function eyeOf(E, d) {
  const { x, y, w, h, rot } = E;
  if (E.kind === 'shut') { const l = [[-w * .53, h * .02], [-w * .3, h * .24], [0, h * .32], [w * .3, h * .24], [w * .53, h * .02]];     // the ball stays where it is, the lid lies over it
    return G(x, y, rot, 1, cel(C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), { ...LIDS, w: 4.6, over: dab(C([[-w, -h * .02, 'c'], ...l.slice(1, 4), [w, -h * .02, 'c'], [w, h, 'c'], [-w, h, 'c']]), '#F3B28A') + line([[-w * .34, -h * .2], [0, -h * .3], [w * .34, -h * .2]], 3.4, { color: '#2A8FA8', taper: [.4, .4] }) }) + line(l, 12, { taper: [.4, .4] }) +
      [[.5, .06, 24, 6], [.4, .17, 23, 16], [.25, .26, 15, 22]].map(([u, v, a, b]) => line([[w * u * d, h * v], [(w * u + a * .6) * d, h * v + b * .4], [(w * u + a) * d, h * v + b]], 8, { taper: [1, .08], peak: .08 })).join('')); }
  if (E.kind === 'joy') return G(x, y + 16, rot, 1, dab(C([[-w * .52, 6, 'c'], [-w * .36, -38], [0, -58], [w * .36, -38], [w * .52, 6, 'c'], [w * .28, -18], [0, -29], [-w * .28, -18]]), LIDC) + line([[-w * .54, 11], [-w * .34, -16], [0, -31], [w * .34, -16], [w * .54, 11]], 13, { taper: [.35, .35] }) + [[.52, 8, 25, 3], [.45, -7, 25, -11], [.31, -20, 20, -22]].map(([u, v, a, b]) => line([[w * u * d, v], [(w * u + a * .6) * d, v + b * .5], [(w * u + a) * d, v + b]], 9, { taper: [1, .08], peak: .08 })).join(''));
  if (E.kind === 'squeeze') return G(x, y + 10, rot, 1, line([[w * .5 * d, -30], [w * .08 * d, -12], [-w * .42 * d, 4, 'c'], [w * .08 * d, 12], [w * .5 * d, 24]], 14, { taper: [.25, .25], peak: .5 }));
  return (E.li ? '' : lidPaint(E)) + lashes(x, y, w, h, rot, d, d < 0 ? .8 : 1) + granEye(x, y, w, h, E);
}
// the mark a fingertip leaves in a soft cheek: a hollow with the light on its lower side, and folds that run away from it
const dent = (x, y) => soft(`<ellipse cx="${x - 2}" cy="${y}" rx="46" ry="42" fill="#FFE0C2" opacity=".7"/>`, 6) + soft(`<ellipse cx="${x}" cy="${y}" rx="21" ry="23" fill="#E9875F"/>`, 4) + soft(`<ellipse cx="${x - 7}" cy="${y - 6}" rx="12" ry="15" fill="#C4503C" opacity=".8"/>`, 4) + soft(`<ellipse cx="${x + 8}" cy="${y + 10}" rx="10" ry="10" fill="#FFC9A6"/>`, 4) +
  line([[x + 8, y - 24], [x - 11, y - 23], [x - 23, y - 7], [x - 21, y + 12], [x - 8, y + 23]], 8, { taper: [.08, .08], peak: .5 }) + line([[x + 19, y + 14], [x + 23, y + 1], [x + 19, y - 12]], 4.6, { taper: [.1, .1] }) +
  [[-37, -24, -54, -35], [-42, 2, -62, 4], [-35, 27, -51, 41], [-3, -42, -5, -60], [-4, 42, -7, 58]].map(([a, b, c, e]) => line([[x + a, y + b], [x + (a + c) / 2, y + (b + e) / 2 - 1], [x + c, y + e]], 6, { taper: [1, .1], peak: .15 })).join('');
export function bigHead(name) {
  const m = MOOD[name], F = new Fig({ contour: 4 }), j = m.j ?? 0, cl = m.cl ?? [0, 0], lag = m.lag ?? [0, 0], N = { ...N0, ...m.N }, L = { ...L0, ...m.L };
  roll(F, -104, -50, 20, 320, -1);
  F.part(C(m.face ?? FACE.map(([x, y, k]) => [x, y + j * k])), { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 16, sy: 16, blur: 11, lx: 12, ly: 12, w: 5.5,
    over: soft(`<ellipse cx="60" cy="42" rx="32" ry="25" fill="#FF6F66" opacity="${.8 * (m.blush ?? 1)}"/>`, 7) + rim([[-110, 78], [-108, 98], [-84, 118], [-40, 128]].map(([x, y]) => [x, y + j * .9]), 8) });
  F.raw(MOUTHS[m.mouth](m, j), m.dent ? at(m.dent[0], m.dent[1], 0, 1.16, dent(0, 0)) : '');
  if (m.hair === 'limp') for (const [x, y, l, r, b, h] of [[106, -34, 92, 16, 4, 1], [150, -52, 82, 17, 14, 1], [130, -42, 122, 17, 6, 1]]) limp(F, x, y, l, r, b, h);
  else for (const [x, y, r, a] of [[98, 52, 18, 200], [130, 42, 21, 150], [152, 6, 25, 190], [112, 18, 24, 160], [150, -38, 28, 200], [116, -26, 28, 170]]) { const k = Math.max(0, Math.min(1, (y + 70) / 110)); roll(F, x + 2 + cl[0] * k, y + cl[1] * (.35 + .65 * k), r, a + cl[0], 1); }
  F.part(ellipse(114 + cl[0] * 1.3, 80 + cl[1], 12, 13), { fill: '#FFF7EC', shade: '#C9A6B8', sx: 4, sy: 5, blur: 3, w: 4.5, over: shine(110 + cl[0] * 1.3, 75 + cl[1], 3.6, 2.6, -20) });
  for (const [x, y, r, a] of [[-84, -84, 18, 300], [84, -82, 22, 190], [48, -96, 19, 200]]) roll(F, x, y, r, a, x < 0 ? -1 : 1, 0);
  F.sub(capFig({ lag, wilt: m.wilt ?? 0 }), { x: -4, y: 0, rot: -2 }); roll(F, 124, -64, 26, 190, 1);
  F.raw(eyeOf(L, -1), eyeOf(N, 1));
  const b = m.br ?? BR; F.raw(brow(b[0], 13), brow(b[1], 14));
  F.part(C([[-112, 10], [-88, 16], [-78, 36], [-90, 56], [-114, 62], [-138, 52], [-146, 32], [-134, 14]]), { fill: '#FFBD97', shade: '#E8704A', glow: '#FFE3CF', sx: 9, sy: 9, blur: 6, lx: 5, ly: 5, w: 5.2, detail: dab(C([[-150, 24], [-130, 4], [-104, 6], [-88, 20], [-98, 28], [-110, 24], [-122, 32], [-138, 32]]), '#fff'), over: rim([[-142, 40], [-132, 52], [-114, 58]], 6) });
  if (m.tears) F.raw(drop(54, 2, -14, .8), drop(-108, -22, 10, .62));
  return F;
}

// ---------- the body ----------
const T = p => tube(p).d;
// a hand that reaches for the burger: wrist at 0,0, fingers to the left, thumb below, back of the glove to us
export function reach(F, x, y, rot, s) {
  const R = new Fig({ contour: 4 });
  fused(R, [[[4, -28], [-24, -46], [-64, -58], [-100, -50], [-122, -22], [-120, 16], [-96, 42], [-56, 50], [-22, 40], [6, 26]], T([[-90, -34, 21], [-142, -50, 23], [-190, -34, 21]]), T([[-104, -8, 21], [-160, -8, 23.5], [-206, 14, 21.5]]), T([[-98, 18, 20], [-146, 32, 22.5], [-184, 58, 20.5]]), T([[-52, 26, 22], [-78, 66, 22.5], [-116, 90, 21]])], { ...GLOVE, sx: 8, sy: 10, blur: 6 });
  R.raw(line([[-162, -25], [-136, -28], [-108, -22]], 5.4, { taper: [.7, .1], peak: .1 }), line([[-162, 15], [-134, 14], [-106, 10]], 5.4, { taper: [.7, .1], peak: .1 }), line([[-108, 52], [-98, 46], [-86, 42]], 5.4, { taper: [.7, .1], peak: .1 }));
  R.raw(...[[[-38, -26], [-58, -32], [-78, -31]], [[-42, -4], [-62, -7], [-84, -6]], [[-38, 18], [-56, 18], [-74, 14]]].map(q => line(q, 5.6)));
  R.part(T([[2, -36, 16], [9, 0, 19], [4, 34, 16]]), { ...GLOVE, w: 5 });
  F.sub(R, { x, y, rot, s });
}
export function bodyFig(t = 0) {
  const F = new Fig({ contour: 4.5 });
  arm(F, [[310, 268, 46], [268, 330, 45], [214, 330, 41], [168, 290, 36]], 40);                       // far arm on its way to the burger
  const B = tube([[290, 130, 84], [366, 240, 146], [452, 370, 182], [512, 514, 186], [534, 664, 180]], { cap0: .8, cap1: 0 });              // one leaning pear, hips far back
  F.part(B.d, { ...wet, sx: 24, sy: 16, blur: 14, w: 5.5, over: hibiscus(600, 430, 74, 20, '#FFE48A', CORAL) });
  F.part(tube([[298, 210, 86], [262, 140, 78], [242, 60, 64]], { cap0: 0, cap1: .5 }).d, { ...wet, sx: 20, sy: 14, blur: 12, w: 5.5 });   // neck, also seen when the head is turned
  arm(F, [[500, 236, 46], [590, 292, 45], [676, 262, 43], [694, 164, 40], [652, 84, 36]], 42);
  const P = (u, v) => { const a = B.at(u), w = Math.sin(v * Math.PI) * 26; return [a.r[0] + (a.l[0] - a.r[0]) * v + a.tan[0] * w, a.r[1] + (a.l[1] - a.r[1]) * v + a.tan[1] * w]; };
  F.part(C([[...P(.5, -.03), 'c'], P(.5, .3), P(.5, .6), [...P(.5, .8), 'c'], P(.75, .84), [...P(1.05, .8), 'c'], P(1.05, .4), [...P(1.05, -.1), 'c'], P(.8, -.07)]), { ...APR, shadeOp: .62, sx: 18, sy: 14, blur: 12, w: 5.5, over: line([P(.66, .68), P(.78, .73), P(.92, .71)], 7, { color: FOLD }) + line([P(.66, .06), P(.76, .02), P(.9, .03)], 6, { color: FOLD }) });
  { const p = P(.8, .36); F.raw(bold(.55, () => pocket(p[0], p[1] + 6, -6, 2))); }
  poncho(F, { N: [[192, 158], [220, 172], [268, 170], [322, 142], [352, 104]], H: [[176, 262], [232, 356], [352, 400], [486, 372], [588, 250 - t * 6]], Bu: [[-22, 6], [-18, 14], [0, 14], [20, 8], [30, -30]], n: 23, h: 38, k: 1.25, sway: t ? [-.1, .16] : 0 });
  put(F, 1, () => H.grip(at(0, 0, 0, .9, bold(1.1, () => spatula().toString())), { tilt: -12, k: 1 / 1.35, light: -1 }), { x: 652, y: 82, rot: -8, s: 1.35 });
  { const h = new Fig(); reach(h, 170, 284, 14, .72); F.sub(h); }
  return F;
}
const place = name => { const m = MOOD[name]; return { x: 192 + (m.dx ?? 0), y: -22 + (m.dy ?? 0), rot: 3 + (m.rot ?? 0), s: DS }; };
export function headFig(name) { const F = new Fig({ contour: 4.5 }); put(F, 1, () => bigHead(name), place(name)); return F; }
// a place on the head -> the place in the finished (mirrored) picture
export const onHead = (name, hx, hy) => { const p = place(name), a = p.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [-(p.x + DS * (hx * c - hy * s)), p.y + DS * (hx * s + hy * c)].map(v => +v.toFixed(1)); };
export const crownOf = name => [...onHead(name, ...(MOOD[name].crown ?? [-2, -108])), -place(name).rot, 312];
const flip = fn => g({ sx: -1, sy: 1 }, flipLight(fn));
export const roomBody = () => flip(() => bodyFig().toString());
// The head alone. Its fat outer line stops where it lies on the body, so that both together look like one drawing.
export const roomHead = name => flip(() => { const h = headFig(name), id = uid('rh');
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-900" y="-900" width="2400" height="2400"><rect x="-900" y="-900" width="2400" height="2400" fill="#fff"/><g fill="#000" stroke="#000" stroke-linejoin="round" stroke-linecap="round">${bodyFig().under.join('')}</g></mask><g mask="url(#${id})"><g fill="${INK}" stroke="${INK}" stroke-linejoin="round" stroke-linecap="round" transform="translate(${-h.dx} ${h.dy})">${h.under.join('')}</g></g>` + h.body.join(''); });
export const roomWhole = (name = 'grin') => flip(() => { const F = bodyFig(); F.sub(headFig(name)); return F.toString(); });
// Somebody stands there against the sun, but who? One flat shape; the sun stands low behind the barrel, so the light runs down the side of her face.
export const roomShadow = () => `<filter id="gsh" filterUnits="userSpaceOnUse" x="-900" y="-500" width="1000" height="1300" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2.4" intercept="-.7"/></feComponentTransfer><feOffset in="a" dx="-8" dy="2.5" result="o"/><feComposite in="a" in2="o" operator="out" result="r"/><feMorphology in="o" operator="dilate" radius="1" result="p"/><feComposite in="a" in2="p" operator="in" result="q"/><feFlood flood-color="#2A1F52"/><feComposite in2="q" operator="in" result="s"/><feFlood flood-color="#FFB27A"/><feComposite in2="r" operator="in" result="l"/><feMerge><feMergeNode in="s"/><feMergeNode in="l"/></feMerge></filter><g filter="url(#gsh)">${roomWhole('grin')}</g>`;
