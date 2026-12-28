// Captain Keel's duelling head, same construction as base_keel.mjs (origin between the ears' axis and the nose), turned further to the left.
import { INK, C, cel, Fig, line, dab, shine, soft, tube } from '../result/toon.mjs';
import { catEye, whisker, brow, cap, fur, cream } from './base_keel.mjs';
// warm light of the low sun along an edge
export const rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: '#FFC46E', taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
const STR = '#D9611F', NOSE = '#F0705A';
export function duelKeel({ t = 0 } = {}) {
  const F = new Fig({ contour: 4 });
  const near = new Fig({ dx: 0, dy: 0 }), far = new Fig({ dx: 0, dy: 0 });
  near.part(C([[-52, 44], [-44, -30], [-6, -112, 'c'], [12, -92], [26, -70, 'c'], [14, -60, 'c'], [38, -50, 'c'], [56, -6], [50, 50]]), { ...fur, sx: 10, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-30, 44], [-18, -22], [4, -70, 's'], [14, -34], [30, -6], [26, 46]]), '#F9A98B') });
  far.part(C([[-42, 44], [-46, -20], [-22, -104, 'c'], [24, -48], [48, 40]]), { ...fur, sx: 8, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-22, 40], [-25, -8], [-12, -62, 's'], [12, -24], [28, 40]]), '#F9A98B'), over: rim([[-42, 30], [-46, -20], [-24, -96]], 9) });
  F.sub(near, { x: 138, y: -74, rot: 44 + 13 * t }).sub(far, { x: -100, y: -92, rot: -34 - 6 * t });
  const st = (pts, w) => line(pts, w, { color: STR, taper: [1, 0.05], peak: 0.1 });
  F.part(C([[10, -140], [88, -120], [132, -60], [146, 10], [140, 72], [106, 118], [46, 140], [-30, 142], [-86, 122], [-118, 70], [-130, 10], [-122, -50], [-76, -120]]), { ...fur, sx: 22, sy: 22, blur: 14, lx: 14, ly: 14, w: 5.5, detail: st([[150, -58], [120, -46], [92, -50]], 16) + st([[160, -22], [124, -14], [100, -20]], 16),
    over: soft(`<ellipse cx="78" cy="40" rx="28" ry="18" fill="#F0523E" opacity=".5"/>`, 9) });
  // near cheek ruff, bristling
  const o = [[124, -22, 'c'], [168, -10], [214, 28, 'c'], [188, 30, 'c'], [214, 50], [222, 92, 'c'], [188, 80, 'c'], [196, 108], [184, 146, 'c'], [154, 120, 'c'], [148, 142], [122, 168, 'c'], [84, 138, 'c']], i = [[92, 118], [110, 102], [98, 80], [114, 60], [104, 36], [120, 10]];
  F.part(C([...o, ...i]), { ...cream, sx: 14, sy: 14, blur: 8, w: 5.5, ink: C(o, false), contour: 4, over: line([[140, 26], [164, 30], [184, 38]], 4, { color: '#D49A58' }) + line([[138, 70], [160, 74], [180, 86]], 4, { color: '#D49A58' }) + line([[128, 104], [142, 114], [150, 128]], 4, { color: '#D49A58' }) });
  // eyes: near one big, far one tucked against the contour
  F.raw(catEye(-84, -22, 62, 104, { rot: 3, look: [-0.8, 0.25], lid: 0.3 + .17 * t, lidRot: 15 - 4 * t, under: 0.1 + .1 * t }), catEye(4, -18, 92, 114, { rot: -3, look: [-0.8, 0.25], lid: 0.34 + .17 * t, lidRot: -15 + 4 * t, under: 0.12 + .1 * t }));
  // muzzle: cream, plump, breaks the outline of the skull
  const muz = [[-58, 14], [0, 18], [52, 34], [78, 66], [70, 102], [40, 130], [-2, 144], [-44, 142], [-80, 126], [-112, 98], [-146, 72], [-170, 42], [-158, 14], [-118, 4]];
  F.part(C(muz), { ...cream, sx: 12, sy: 14, blur: 9, w: 0, contour: 4, over: rim([[-172, 40], [-146, 70], [-112, 97], [-80, 125], [-44, 141], [-2, 143], [36, 139]], 11) });
  F.raw(`<path d="${C([[60, 134], [36, 140], [-2, 144], [-44, 142], [-80, 126], [-112, 98], [-146, 72], [-170, 42], [-158, 14], [-128, 5]], false)}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round"/>`, soft(`<ellipse cx="50" cy="52" rx="18" ry="13" fill="#F0523E" opacity=".4"/>`, 7));
  // grin with one small fang
  const m = C([[-138, 62, 'c'], [-108, 77], [-66, 86], [-14, 80], [30, 62], [62, 44, 'c'], [56, 74], [28, 104], [-18, 120], [-68, 115], [-108, 93]]);
  F.raw(cel(m, { fill: '#FFFDF6', w: 5.5, over: soft(`<path d="${C([[-120, 104], [-68, 123], [-14, 126], [36, 106], [66, 66]], false)}" fill="none" stroke="#C9B9C6" stroke-width="13" opacity=".8"/>`, 5) + line([[-132, 68], [-102, 91], [-58, 101], [-8, 97], [30, 81], [56, 54]], 4, { color: '#A79BBE', taper: [.3, .3] }) }),
    cel(C([[-14, 77, 'c'], [-3, 104, 's'], [14, 69, 'c']]), { fill: '#FFFDF6', w: 4 }),
    line([[48, 34], [68, 36], [76, 50]], 6, { taper: [.2, .2] }), line([[-52, 129], [-32, 131], [-12, 128]], 4, { color: '#B9743C' }), line([[-140, 40], [-136, 52], [-126, 66]], 5, { taper: [.8, .6] }));
  F.raw([[-66, 52], [-44, 60], [-48, 40], [-20, 48], [2, 40]].map(p => `<circle cx="${p[0]}" cy="${p[1]}" r="3.2" fill="#C98545"/>`).join(''));
  F.part(C([[-148, -6], [-124, -2], [-112, 12], [-122, 32], [-144, 42], [-168, 34], [-184, 16], [-176, 0]]), { fill: NOSE, shade: '#B53A3A', glow: '#FFB7A0', sx: 7, sy: 8, blur: 5, w: 5, over: shine(-154, 9, 10, 5, -10) });
  F.raw(whisker([[10, 28], [104, -18 + 5 * t], [196, -38 + 22 * t], [250, -30 + 40 * t]]), whisker([[14, 41], [70, 14 + 3 * t], [146, 4 + 14 * t], [222, 12 + 28 * t], [266, 36 + 42 * t]]));
  cap(F, { x: -2, y: 2 + 4 * t, rot: -3 + 2 * t });
  F.raw(brow(14, -66 + 11 * t, -27 + 5 * t, 1.12, 1), brow(-94, -72 + 11 * t, 24 - 5 * t, 0.86, -1));
  return F;
}
