// Sheet: eight window poses, eight portraits.
import { svg, soft } from './ink.mjs';
import { paintDefs, painted, dry } from '../../lib/paint.mjs';
import { windowChef, portrait, porthole } from './chefs.mjs';
export { windowChef, portrait, porthole };
function ledge(x0, x1, y, seed) {
  const board = (a, b, t, h, sl, o) => painted(`M${a} ${t + 1}L${(a + b) / 2} ${t - 1}L${b} ${t + 2}L${b - sl} ${t + h}L${(a + b) / 2} ${t + h + 1}L${a + sl} ${t + h - 1}Z`, o);
  return board(x0 + 14, x1 - 14, y + 18, 26, 3, { hi: '#C98B5A', mid: '#B07144', lo: '#7F4B32', n: 40, len: 130, w: 10, seed: seed + 5 }) +
    board(x0, x1, y - 2, 30, 3, { hi: '#FBDCAC', mid: '#E9BB84', lo: '#CF955F', n: 60, len: 150, w: 10, seed: seed + 9 }) + dry([[x0 + 20, y + 12], [(x0 + x1) / 2, y + 14], [x1 - 20, y + 11]], 10, '#B9794A', { op: .35, seed }) ;
}
const X = [240, 713, 1187, 1660], M = ['cook', 'gloat', 'soaked', 'cheer'], P = ['calm', 'happy', 'panic', 'angry'], S = 1.2;
export default () => svg(1900, 1300, paintDefs(), '<rect width="1900" height="1300" fill="#BFE8EA"/>',
  ...['cuven', 'keel'].flatMap((w, r) => { const y = 422 + r * 482; return [...X.map((x, i) => ledge(x - 216, x + 216, y, i + r * 7)), ...X.map((x, i) => `<g transform="translate(${x} ${y}) scale(${S})">${windowChef(w, M[i])}</g>`)]; }),
  ...['cuven', 'keel'].flatMap((w, r) => P.map((m, i) => porthole(128 + (r * 4 + i) * 235, 1172, 94, w, m))));
