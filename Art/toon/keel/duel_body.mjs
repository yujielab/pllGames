// Captain Keel's trunk for the room, without the head, leaning in to the LEFT (frame 1536 x 1080; the pictures are mirrored, see duel.mjs). Neck pivot at NECK.
import { INK, C, cel, Fig, line, dab, tube, soft, poly, ellipse, clip } from './ink.mjs';
import { fur, cream, navy, gold } from './duel_head.mjs';
import { growSleeve } from '../faceoff/sleeves.mjs';
import { claim } from '../faceoff/hands.mjs';
import { grip } from '../../lib/hands.mjs';
import { ladle } from './props.mjs';
const STR = '#D9611F', CRE = '#FFF3DA', GOLD = '#FFC93C', APR = '#FFF1D4', APR_S = '#D9A873', ST = '#C9955C';
export const NECK = [1058, 572];
const btn = (x, y, rx, ry = rx * 1.12) => cel(ellipse(x, y, rx, ry), { ...gold, w: 4.5, sx: 4, sy: 4, blur: 2 });
// surface of the trunk: P(u, v) = point at u along the spine and v across it, bulging by b
const form = (sp, b = 26) => { const t = tube(sp, { cap0: .8, cap1: 0 }); return { t, P: (u, v, c) => { const a = t.at(u), w = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * b, q = [a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]; return c ? [...q, c] : q; } }; };
const fishPocket = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#22B5BE', shade: '#0B6C86', glow: '#A6F0EC', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#CFF6F2" stroke-width="3" stroke-dasharray="8 6"/>` + cel(C([[-40, 4], [-22, -14], [2, -16], [20, 0], [42, -16, 'c'], [38, 6], [42, 28, 'c'], [20, 12], [0, 26], [-24, 22]]), { fill: '#FFFDF6', w: 4 }) + `<circle cx="-23" cy="1" r="3.6" fill="${INK}"/>` + line([[-8, -6], [-3, 5], [-9, 16]], 3.4) }) + `</g>`;
export function duelBody({ t: tw = 0, light = -1 } = {}) {
  const F = new Fig({ contour: 4.5 });
  // tail curled into a question mark behind him
  const tail = tube([[1340, 1130, 28], [1470, 1080, 28], [1536, 990, 28], [1538 - 4 * tw, 890 + 4 * tw, 28], [1496 - 12 * tw, 834 + 2 * tw, 27], [1450 - 14 * tw, 846 + 16 * tw, 21]], { cap0: 0 });
  F.part(tail.d, { ...fur, sx: 10, sy: 12, blur: 8, w: 5.5, detail: [.22, .36, .5].map(t => dab(tail.band(t, t + .07, 12), STR)).join('') + Array.from({ length: 16 }, (_, i) => dab(tail.band(.7 + i / 50, .7 + (i + 1.6) / 50, 10), CRE)).join('') + dab(ellipse(1450 - 14 * tw, 846 + 16 * tw, 26, 26), CRE) });
  // far arm to the burger: ginger forearm out of a pushed-up sleeve
  const farA = tube([[1094, 716, 40], [1036, 798, 40], [972, 808, 38], [926, 764, 34]]);
  F.part(farA.d, { ...fur, sx: 8, sy: 12, blur: 6, w: 5.5, detail: [.52, .66].map(t => dab(farA.band(t, t + .06, 12), STR)).join('') });
  { const t = tube([[1106, 670, 56], [1050, 748, 57], [1010, 790, 51]], { cap0: .3, cap1: .2 }), e = t.at(.97), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
    F.part(t.d, { ...navy, w: 5, sx: 8, sy: 14, blur: 7, over: `<path d="${t.band(.74, .84, 9)}" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>` });
    F.part(tube([[...e.l, 14], [...m, 16], [...e.r, 14]]).d, { fill: '#335FA3', shade: '#101F4A', glow: '#86AEEA', w: 5, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3 }); }
  // neck: disappears in the head, whichever way he turns it
  F.part(tube([[1128, 690, 74], [1084, 612, 66], [1036, 540, 56], [1000, 484, 44]], { cap0: 0 }).d, { ...fur, sx: 12, sy: 8, blur: 8, w: 5.5, detail: dab(C([[1010, 460], [1040, 520], [1060, 600], [1080, 700], [980, 700], [940, 560]]), CRE) });
  // coat, hips far back
  const B = form([[1068, 584, 54, 90], [1150, 692, 110, 158], [1238, 826, 190, 196], [1296, 980, 200], [1318, 1130, 194]]), P = B.P;
  F.part(B.t.d, { ...navy, sx: 26, sy: 18, blur: 16, lx: 14, ly: 14, w: 5.5 });
  // near arm with the ladle
  const arm = tube([[1268, 706, 42], [1362, 758, 42], [1444, 716, 40], [1456, 622, 37], [1424, 548, 33]]), armP = { ...fur, sx: 10, sy: 12, blur: 7, w: 5.5, detail: [.5, .61, .72].map(t => dab(arm.band(t, t + .045, 12), STR)).join('') };
  F.part(arm.d, armP);
  growSleeve(F, [[1166, 690, 94], [1230, 680, 90], [1300, 710, 74], [1368, 748, 57]], arm.d, armP, { top: .37, low: 0, bands: [], paint: { ...navy, sx: 12, sy: 16, blur: 9 }, band: GOLD, under: '#101F4A', cuff: { fill: '#335FA3', shade: '#101F4A', glow: '#86AEEA' }, fold: null,
    extra: `<path d="${tube([[1166, 690, 94], [1230, 680, 90], [1300, 710, 74], [1368, 748, 57]], { cap0: 0, cap1: 0 }).band(.79, .88, 11)}" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>` + line([[1290, 742], [1300, 720], [1322, 704]], 5, { color: '#132C5C', taper: [.8, .1] }) + line([[1262, 748], [1270, 722], [1288, 706]], 5, { color: '#132C5C', taper: [.8, .1] }) });
  F.raw(line([[1236, 768], [1212, 780], [1184, 776]], 6, { taper: [1, .05], peak: .05 }));
  F.sub(grip(ladle(), { tilt: 31, light, handle: null, k: .84 }), { x: 1424, y: 552, rot: -24 - 3 * tw, s: 1.3 });
  // collar: cream chest and one broad lapel
  F.raw(cel(C([P(.0, .1), P(.05, .9), P(.2, .92), P(.42, .78), P(.3, .5), P(.12, .3)]), { ...cream, w: 5 }), line([P(.24, .78), P(.28, .8), P(.32, .79)], 4, { color: '#D49A58' }), line([P(.21, .7), P(.25, .73), P(.29, .73)], 4, { color: '#D49A58' }));
  F.raw(cel(C([P(-.02, .1, 'c'), P(.14, .24), P(.28, .36), P(.46, .5, 'c'), P(.46, .74, 'c'), P(.27, .62), P(.1, .44)]), { ...navy, sx: 8, sy: 8, blur: 6, w: 5 }));
  F.raw(cel(C([P(-.02, .98, 'c'), P(.12, 1.0), P(.3, 1.0, 'c'), P(.44, .76, 'c'), P(.3, .82), P(.12, .86), P(.02, .84)]), { ...navy, sx: 6, sy: 8, blur: 6, w: 5 }));
  // apron over the coat
  const ap = { fill: APR, shade: APR_S, shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 14, blur: 12, w: 5.5 };
  const strap = q => cel(tube(q.map(a => [...a, 12])).d, { fill: APR, shade: APR_S, w: 5, sx: 4, sy: 4, blur: 3 });
  F.raw(clip(B.t.d, strap([P(.4, .92), P(.28, .97), P(.2, 1.04), P(.13, 1.16)])), `<path d="${poly([.1, .14, .18, .22, .26, .3, .34, .38].map(u => P(u, 1)), false)}" fill="none" stroke="${INK}" stroke-width="5.5"/>`, strap([P(.4, .5), P(.26, .36), P(.06, .22)]));
  F.part(C([P(.58, 1.04, 'c'), P(.58, .8), P(.58, .6), P(.58, .4), P(.58, .2, 'c'), P(.8, .16), P(1.05, .18, 'c'), P(1.05, .5), P(1.05, 1.14, 'c'), P(.8, 1.1)]), { ...ap, over: line([P(.62, .3), P(.76, .26), P(.9, .28)], 7, { color: ST }) + line([P(.62, .94), P(.74, .98), P(.88, .97)], 6, { color: ST }) + line([P(.62, .44), P(.7, .42), P(.8, .44)], 5, { color: ST }) });
  F.part(C([P(.36, 1.0, 'c'), P(.36, .74), P(.36, .45, 'c'), P(.48, .34), P(.6, .2, 'c'), P(.6, .5), P(.6, .98, 'c'), P(.48, 1.02)]), { ...ap, over: line([P(.385, .96), P(.385, .72), P(.385, .47)], 3, { color: ST, taper: [1, 1] }) + line([P(.54, .28), P(.5, .4), P(.48, .5)], 5, { color: ST }) });
  F.part(tube([[...P(.58, 1.04), 11], [...P(.595, .75), 14], [...P(.595, .4), 14], [...P(.58, -.02), 12]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 5 });
  F.raw(btn(...P(.41, .91), 10, 10.5), btn(...P(.41, .52), 11, 11.5), btn(...P(.68, .08), 14, 15), btn(...P(.82, .07), 14, 15));
  { const p = P(.77, .64); F.raw(fishPocket(p[0], p[1], -6, 1.02)); }
  claim(F, 950, 760, 10, .67, -1);
  return F;
}
