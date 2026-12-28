import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
import { P, fry } from './parts.mjs';
// striped paper cone of fries, tip at 0,0, opening at about y = -104
export function cone() {
  const o = []; [[-30, -84, -20, 58, 5], [-14, -88, -9, 74, -4], [2, -90, 3, 66, 3], [18, -88, 11, 78, 4], [32, -84, 22, 56, -4], [-22, -80, -14, 44, 0], [-4, -78, -2, 50, 4], [14, -80, 8, 46, -3], [27, -78, 15, 40, 0]].forEach(a => o.push(fry(a[0], a[1], a[2], a[3], 13.5, a[4])));
  const d = C([[-46, -96, 'c'], [-26, -84], [0, -80], [26, -84], [46, -98, 'c'], [30, -46], [6, 0, 's'], [-6, 0, 's'], [-30, -46]]);
  const st = [-38, -19, 0, 19, 38].map((x, i) => dab(`M${x - 4.8} -106H${x + 4.8}L${x * 0.12 + 1} 6H${x * 0.12 - 1}Z`, P.COR)).join('');
  o.push(cel(d, { fill: '#FFFDF6', shade: '#B9A7C4', shadeOp: 0.8, sx: 12, sy: 4, blur: 6, w: 4.6, detail: st })); return o.join('');
}
// whole cheeseburger, centre 0,0, about 128 x 104
export function burger() {
  const o = [], B = { fill: '#F0A347', shade: '#B85A1E', shadeOp: 0.75, glow: '#FFDC92', glowOp: 0.9, sx: 7, sy: 9, lx: 6, ly: 7, blur: 6, w: 4.6 };
  o.push(cel(C([[-56, 22, 's'], [0, 28], [56, 22, 's'], [54, 40], [36, 50], [0, 53], [-36, 50], [-54, 40]]), B));
  o.push(cel(C([[-62, 8], [-40, 2], [0, 6], [40, 2], [62, 8], [62, 24], [40, 32], [0, 34], [-40, 32], [-62, 24]]), { fill: '#8A4A2E', shade: '#4C2230', sx: 5, sy: 6, blur: 4, w: 4.6 }));
  o.push(cel(C([[-62, 2, 'c'], [0, -6], [62, 2, 'c'], [48, 10], [34, 26, 's'], [18, 11], [-6, 12], [-26, 32, 's'], [-42, 11]]), { fill: '#FFCB3D', shade: '#EE8F1E', sx: 3, sy: 5, blur: 2, w: 4.2 }));
  o.push(cel(C([[-68, -8], [-56, -16], [0, -14], [56, -16], [69, -8], [62, 4], [48, -1], [36, 8], [22, 0], [8, 9], [-6, 1], [-20, 9], [-34, 0], [-48, 8], [-60, 3]]), { fill: '#7CCB4B', shade: '#2F8A3E', glow: '#D2F08C', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 4.4 }));
  o.push(cel(C([[-60, -12, 's'], [-62, -32], [-40, -58], [0, -67], [40, -58], [62, -32], [60, -12, 's'], [0, -8]]), { ...B, over: shine(-30, -46, 13, 6, -34, 0.85) + [[-6, -54, 10], [16, -48, 30], [34, -36, 50], [-10, -36, -15], [12, -28, 20], [-36, -26, -40], [38, -20, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" transform="rotate(${r} ${x} ${y})" fill="#FFF3CF" stroke="#A8541C" stroke-width="1.6"/>`).join('') }));
  return o.join('');
}
// the same cone, empty and flattened, lying on its side; opening to the right
export function flat() {
  const st = [-26, -9, 8, 25].map(y => dab(`M-70 ${y * 0.12 - 2}L30 ${y - 5}V${y + 5}L-70 ${y * 0.12 + 2}Z`, P.COR)).join('');
  return cel(C([[-66, 0, 's'], [-20, -14], [16, -28, 'c'], [12, -14, 'c'], [24, -8, 'c'], [16, 4, 'c'], [28, 14, 'c'], [18, 28, 'c'], [-20, 14]]), { fill: '#FFFDF6', shade: '#B9A7C4', shadeOp: 0.8, sx: 4, sy: 10, blur: 4, w: 4.4, detail: st, over: line([[-30, -4], [-12, 6], [-4, -4]], 3.4, { color: '#8C6A7A' }) });
}
