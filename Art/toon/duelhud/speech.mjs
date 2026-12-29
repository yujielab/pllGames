// Paper that talks: speech balloon with a loose tail, the yellow note for newcomers, the dots of a page row. Used by the menus.
import { C, cel, Fig, INK, soft, line, shine, ellipse, rrect, dab, clip, at } from '../../lib/toon.mjs';
const PAPER = '#FFFDF6', f = v => +v.toFixed(2);

/** Balloon 300 x 170, stretchable, caps 72: a fat pillow, inked with a brush that presses harder at the lower right. The edges run dead straight only through the middle. */
export function balloon(w = 300, h = 170) {
  // one outline: l, t, r, b = how far it lies outside the paper; c = how square the four corners are, clockwise from the upper left
  const out = (l, t, r, b, c) => {
    const x0 = -w / 2 - l, y0 = -h / 2 - t, x1 = w / 2 + r, y1 = h / 2 + b, X = [-w / 2 + 72, w / 2 - 72], Y = [-h / 2 + 68, h / 2 - 68];
    const q = (ax, ay, bx, by, k, side) => side ? `C${f(ax + (bx - ax) * k)},${f(ay)} ${f(bx)},${f(by - (by - ay) * k)} ${f(bx)},${f(by)}` : `C${f(ax)},${f(ay + (by - ay) * k)} ${f(bx - (bx - ax) * k)},${f(by)} ${f(bx)},${f(by)}`;
    return `M${X[0]},${f(y0)}H${X[1]}${q(X[1], y0, x1, Y[0], c[1], 1)}V${Y[1]}${q(x1, Y[1], X[1], y1, c[2], 0)}H${X[0]}${q(X[0], y1, x0, Y[1], c[3], 1)}V${Y[0]}${q(x0, Y[0], X[0], y0, c[0], 0)}Z`;
  };
  return `<path d="${out(5, 5.5, 8.5, 10, [.66, .71, .73, .66])}" fill="${INK}"/><path d="${out(0, 0, 0, 0, [.64, .7, .66, .7])}" fill="${PAPER}"/>`;
}
/** Tail of the balloon, drawn in one stroke with its edge: it covers the ink line between its two fillets. (0, 0) = middle of the root on the edge of the paper. It hangs from the lower edge with the tip to the left at (-56, 54); up = it rises from the upper edge, where the line is thinner. */
export function tail(up = false) {
  const t = up ? 5.5 : 10, ink = `M-45,${t}C-36,${t} -30,${t + 3} -30,${t + 10}C-30,31 -42,45 -63,53C-67,55 -65,60 -60,60C-33,61 4,52 20,31C28,19 30,${t + 1} 44,${t}V0H-45Z`;
  const paper = `M-44,-6V0C-33,0 -24,2 -23,12C-22,27 -34,43 -53,54C-28,53 0,43 13,25C20,14 23,0 39,0V-6Z`;
  return (up ? '<g transform="scale(1 -1)">' : '<g>') + `<path d="${ink}" fill="${INK}"/><path d="${paper}" fill="${PAPER}"/></g>`;
}
/** Yellow note on a brass nail, 216 x 96, lower edge torn, corner curled, a painted arrow that points up at what hangs above it. (0, 0) = the nail; free for words: x -96 ... 50, y 14 ... 70. */
export function note() {
  const x = 108, d = C([[-x, -16, 'c'], [-40, -19], [40, -16], [x - 2, -20, 'c'], [x + 1, 26], [x - 3, 60, 'c'], [x - 24, 81, 'c'], [60, 78], [38, 83, 's'], [16, 77], [-8, 82, 's'], [-34, 77], [-60, 83, 's'], [-84, 78], [-x + 3, 80, 'c'], [-x - 2, 34]]);
  const curl = C([[x - 24, 81, 'c'], [x - 22, 68], [x - 25, 57, 'c'], [x - 13, 61], [x - 3, 60, 'c']]);
  const brush = p => line(p, 9.5, { color: '#D8402E', taper: [0, .7] }), arrow = brush([[75, -3], [77, 22], [71, 46], [54, 62]]) + brush([[75, -4], [66, 7], [55, 19]]) + brush([[75, -4], [84, 5], [94, 15]]);
  return soft(`<path d="${d}" transform="translate(6 11)" fill="#17355E" opacity=".34"/>`, 6) + new Fig({ contour: 3.8, dx: 1.8, dy: 3 })
    .part(d, { fill: '#FFD34F', shade: '#D98B1F', glow: '#FFF0A8', shadeOp: .5, sx: 7, sy: 9, lx: 6, ly: 6, blur: 8, w: 4.8, detail: `<path d="M-${x} 2H${x}" stroke="#F0B32E" stroke-width="3" opacity=".6"/>` })
    .part(curl, { fill: '#FFF0A8', shade: '#D98B1F', sx: 3, sy: 4, blur: 3, w: 4, contour: 1 }) + arrow +
    `<ellipse cx="3" cy="5" rx="12" ry="10" fill="${INK}" opacity=".3"/>` + cel(ellipse(0, 0, 12), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 4 }) + shine(-3.6, -4, 3.6, 2.6);
}
/** One stroke of the brush below a small word, 200 wide, stretchable. */
export const underline = () => line([[-100, .6], [-52, -1.4], [8, 1.2], [64, -.6], [100, .8]], 4.6, { color: '#17355E', taper: [.45, .2], peak: .3 });
/** A small paper flag on a toothpick, 'start here'. (0, 0) = where it sticks; free for words: x 18 ... 176, y -110 ... -60. */
export function startFlag() {
  const F = new Fig({ contour: 3, dx: 1.6, dy: 2.4 }), corners = p => C(p.map(([x, y]) => [x, y, 'c']));
  const cloth = C([[-9, -117, 'c'], [40, -123], [96, -113], [146, -115], [193, -121, 'c'], [179, -87, 'c'], [195, -52, 'c'], [146, -48], [98, -45], [44, -55], [-9, -49, 'c'], [-11, -83]]);
  F.part(corners([[-5.5, -2], [-5.5, -126], [0, -137], [5.5, -126], [5.5, -2], [0, 9]]), { fill: '#E8B57A', shade: '#8A5236', glow: '#FFE3B4', sx: 3, sy: 1, lx: 2, ly: 1, blur: 1, w: 4 })
    .part(cloth, { fill: '#FFD34F', shade: '#D98B1F', glow: '#FFF0A8', shadeOp: .5, sx: 6, sy: 8, lx: 5, ly: 6, blur: 7, w: 4.4, detail: line([[70, -122], [66, -86], [71, -48]], 12, { color: '#E8A52A', opacity: .35, taper: [.4, .4] }) + line([[136, -116], [131, -84], [136, -46]], 14, { color: '#FFF3B8', opacity: .6, taper: [.4, .4] }), over: line([[10, -121], [8, -84], [10, -50]], 3, { color: '#A85F16', opacity: .7 }) });
  return F + '';
}
/** One dot of a page row. */
export const dot = on => soft(`<ellipse cx="2" cy="4" rx="12" ry="12" fill="#17355E" opacity=".3"/>`, 2) + cel(ellipse(0, 0, on ? 13 : 9.5), on ? { fill: '#FF6B57', shade: '#B4263C', glow: '#FFC0A6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 4 } : { fill: '#E9CF9E', shade: '#B9824A', sx: 2.5, sy: 3, blur: 2, w: 3.6 }) + (on ? shine(-4, -5, 3.4, 2.4, -30) : '');
