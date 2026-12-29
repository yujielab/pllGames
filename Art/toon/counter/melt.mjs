// melt.mjs: what the heat changes in the burger: cheese that melts, the fried egg with its yolk. Origin = centre of the base plane, up is negative y.
import { C, cel, dab, ellipse, line, shine, soft, INK } from '../../lib/toon.mjs';
import { Layer, CHZ, TINT } from './foodparts.mjs';
const smooth = t => { const k = Math.max(0, Math.min(1, t)); return k * k * (3 - 2 * k); }, white = (pts, w, taper = [.5, .5], opacity = 1) => line(pts, w, { color: '#fff', taper, opacity });

// m = how far it has melted: 0 = a stiff slice just laid down, 1 = the drops hang down in front. The three drops start one after the other.
// Its outline in ink is only the slice: the drops hang in front of other food and need no black line.
export function cheddar(m = 1, { hangs = false } = {}) {
  const F = new Layer(), t = [0, .12, .3].map(late => smooth(m * 1.3 - late)), up = 7 * (1 - m), front = x => 11 + 11 * Math.sqrt(1 - (x / 126) ** 2);
  const hang = (x, y, k) => [x, front(x) + (y - front(x)) * t[k]], end = (x, y, ...o) => [x, y - up, ...o], left = [end(-126, -10, 's'), end(-127, 0), end(-112, 12 - 3 * (1 - m))], right = [end(110, 13), end(126, 0), end(127, -10, 's')], top = [[70, -23], [0, -27], [-70, -23]];
  const d = C([...left, hang(-96, 17, 0), hang(-90, 28, 0), hang(-84, 40, 0), hang(-70, 48, 0), hang(-58, 39, 0), hang(-54, 26, 0), [-40, 22], [-14, 23], hang(8, 25, 1), hang(19, 36, 1), hang(24, 50, 1), hang(38, 60, 1), hang(53, 51, 1), hang(57, 36, 1), hang(66, 25, 1), hang(80, 22, 2), hang(87, 32, 2), hang(96, 37, 2), hang(105, 28, 2), ...right, ...top]);
  F.edge(hangs ? d : C([...left, ...[-84, -40, 0, 40, 84].map(x => [x, front(x)]), ...right, ...top]));
  const drops = [t[0] > .35 && white([[-78, 20], [-79, 20 + 10 * t[0]], [-74, 20 + 18 * t[0]]], 7), t[1] > .35 && white([[32, 29], [34, 29 + 13 * t[1]], [39, 29 + 21 * t[1]]], 7.5), t[2] > .6 && shine(93, 27, 3, 4)].filter(Boolean).join('');
  return F.part(d, { contour: 0, fill: CHZ.f, shade: CHZ.s, shadeOp: .75, glow: CHZ.g, glowOp: .9, sx: 5, sy: 8, lx: 5, ly: 5, blur: 4.5, line: TINT.cheese, w: 3,
    over: soft(dab(C([[-112, -8], [-60, -18], [0, -21], [60, -18], [112, -8], [60, 7], [0, 12], [-60, 7]]), '#FFE273', .95), 4) + white([[-86, 3], [-40, 11], [10, 12]], 4, [.2, .2], .9) + drops + shine(-66, -10, 14, 3.6, -8, .9) });
}

// The white, the yolk that wobbles on it, and the yolk that has been squashed by the next layer and runs down in front: run = 0...1.
const YOLK = { fill: '#FFAE1F', shade: '#E0620E', shadeOp: .8, glow: '#FFE873', glowOp: .95, sx: 7, sy: 8, lx: 7, ly: 6, blur: 5, line: TINT.yolk, w: 2.8 };
const DOME = C([[-29, 5], [-27, -12], [-11, -28], [14, -34], [39, -27], [55, -11], [57, 6], [43, 18], [14, 23], [-15, 18]]);
// it stands higher than the white: up there it brings its own black outline, which trembles with it and is gone when it bursts
export const yolk = () => line([[-30, -5], [-26, -13], [-10, -27], [15, -33], [40, -26], [55, -12], [60, -4]], 14.5, { color: INK, taper: [.2, .2] }) + cel(DOME, { ...YOLK, over: dab(C([[-17, -1], [-13, -13], [0, -23], [13, -26], [6, -16], [-6, -7], [-10, 3]]), '#fff', .95) + shine(24, -26, 4.4, 2.6, 12) });
/// One egg in twenty has two of them.
export const yolks = () => [[-37, .82], [31, .78]].map(([x, k]) => `<g transform="translate(${x} ${4 - 4 * k}) scale(${k})">${yolk()}</g>`).join('');
export const yolkRun = run => {
  const k = late => smooth(run * 1.25 - late), a = k(0), b = k(.25), w = 1 + .5 * Math.sin(Math.min(1, run * 1.3) * Math.PI / 2);
  return cel(C([[14 - 44 * w, 5], [14 - 40 * w, -8], [14, -15], [14 + 40 * w, -8], [14 + 44 * w, 6], [14 + 34 * w, 17], [43, 22], [41, 22 + 22 * a], [36, 22 + 34 * a], [27, 22 + 39 * a], [19, 22 + 31 * a], [16, 22 + 8 * a], [6, 22], [-4, 22 + 2 * b], [-6, 21 + 12 * b], [-12, 21 + 19 * b], [-19, 20 + 12 * b], [-21, 19], [14 - 36 * w, 15]]),
    { ...YOLK, over: white([[-30, 6], [-20, 13], [-6, 16]], 5, [.4, .4]) + (a < .5 ? '' : white([[24, 28], [23, 24 + 16 * a], [26, 24 + 25 * a]], 5)) + shine(60, 4, 5, 2.6, -18, .9) });
};
export function eggWhite() {
  return new Layer().part(C([[-128, -8], [-133, 4], [-118, 14], [-104, 24], [-88, 22], [-72, 14], [-52, 22], [-34, 38], [-16, 36], [-4, 24], [20, 20], [48, 22], [60, 34], [78, 38], [92, 26], [108, 13], [130, 6], [131, -7], [96, -17], [50, -22], [0, -24], [-60, -22], [-100, -16]]), { fill: '#FFFDF4', shade: '#B9A3C4', shadeOp: .65, glow: '#FFFFFF', sx: 5, sy: 8, lx: 4, ly: 4, blur: 4, line: TINT.egg, w: 3,
    over: soft(line([[-126, 8], [-104, 20], [-74, 13], [-34, 34], [-4, 21], [48, 19], [78, 33], [108, 12], [128, 4]], 5, { color: '#F0B45A', taper: [.6, .6], opacity: .75 }), 1.5) + shine(-92, 0, 14, 3.6, 8) + shine(84, 8, 9, 3, -14) }).raw(soft(dab(ellipse(16, 14, 46, 15), '#E8A23C', .5), 4));
}
export function egg(covered, two) { const F = eggWhite(); return F.raw(covered ? yolkRun(1) : two ? yolks() : yolk()); }
