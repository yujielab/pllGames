// gear.mjs: flagpole timer, plate, crane, bell.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, poly, tube, soft, uid, clip } from '../../lib/toon.mjs';
import { BRASS, WOOD, STEEL, shadow, L, rope, pops, put } from './bits.mjs';
import { layer, LAYERS } from './layers.mjs';
import { bottle } from './crates.mjs';

// ---------- flag(level 0..1, target 1..3), 130 tall, origin = foot. Notch heights are exported so the game can stop the pennant on them ----------
export const NOTCH = [-50, -77, -104];
export const flagY = level => -24 - 80 * Math.max(0, Math.min(1, level));      // level .33 / .66 / 1 = first / second / third notch
export function flag(level = .5, target = 2, { hit = false } = {}) {
  const F = new Fig({ contour: 2.6, dx: 1.3, dy: 1.9 }), y = flagY(level), w = 3.8;
  F.part(C([[-26, -13], [-28, -6], [-20, 2], [0, 5], [20, 2], [28, -6], [26, -13], [14, -18], [0, -20], [-14, -18]]), { fill: '#2F86D6', shade: '#12306E', shadeOp: .75, glow: '#A8DDF8', sx: 6, sy: 6, blur: 3.5, w, over: dab(ellipse(0, -13, 23.5, 5.4), '#62AEEA', .9) + dab(ellipse(1, -13.500, 9, 3), '#17355E', .85) + line([[-22, -6], [-16, -2], [-6, 0]], 3.4, { color: '#fff', taper: [.4, .2] }) });
  const l = -6.500, r = 6.500, nick = n => [[l, n - 5.5, 'c'], [l + 6.5, n, 'c'], [l, n + 5.5, 'c']];
  F.part(poly([[l, -118], ...nick(NOTCH[2]), ...nick(NOTCH[1]), ...nick(NOTCH[0]), [l - .5, -14], [-3, -11.500], [3, -11.500], [r + .5, -14], [r, -118]]), { ...WOOD, shadeOp: .7, sx: 4.5, sy: 0, blur: 2, lx: 2.5, ly: 0, w });
  F.part(ellipse(0, -122, 8.6), { ...BRASS, sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w, over: shine(-3, -125, 2.4, 1.8, -20, 1) });
  const ty = NOTCH[target - 1], R = hit ? 17.5 : 15, st = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * .5 : R; return [-23 + Math.cos(a) * q, ty + 1 + Math.sin(a) * q, ...(i % 2 ? [] : ['s'])]; });
  F.raw(line([[-14, ty], [-3, ty]], 5, { taper: [1, 1] }), hit ? soft(dab(ellipse(-23, ty, 26), '#FFE27A', .85), 7) : '');
  F.part(C(st, true, .2), { ...BRASS, sx: 4, sy: 4, blur: 2, lx: 2, ly: 2, w: 3.4, over: shine(-27, ty - 3, 2.6, 1.8, -30, 1) });
  const pen = C([[7, -14, 'c'], [24, -17], [39, -10], [54, -8], [67, -1, 'c'], [50, 3], [37, 7], [22, 13], [7, 12, 'c']]);
  F.sub(new Fig({ contour: 2.2 }).part(pen, { fill: '#FF6B57', shade: '#B8223E', shadeOp: .65, glow: '#FFC0A0', sx: 4, sy: 5, blur: 3, lx: 3, ly: 3, w, over: soft('<path d="M29 -18Q37 -3 28 14L38 12Q45 -3 39 -18Z" fill="#B8223E" opacity=".45"/>', 2) + line([[13, -9], [21, -11], [29, -8]], 3.6, { color: '#fff', taper: [.4, .2] }) })
    .part(C([[-9.500, -15, 's'], [0, -17], [9.500, -15, 's'], [10, -1], [9.500, 12, 's'], [0, 15], [-9.500, 12, 's'], [-10, -1]]), { fill: '#FF6B57', shade: '#B8223E', shadeOp: .7, glow: '#FFC0A0', sx: 4, sy: 3, blur: 2, lx: 3, ly: 2, w, over: shine(-4, -7, 1.9, 4.4, 0, .95) }), { y });
  return soft(dab(ellipse(5, 2, 32, 8), '#0A0716', .55), 4) + F;
}

// ---------- plate: round board with a check paper, x 610-930, y about 912-1025 ----------
export const PLATE = [770, 957];                                          // where the stack stands
// the check paper under a burger: a crooked square, bigger than the board; three corners hang over the rim
function check(F, X, Y) {
  const A = [X - 146, Y - 6], B = [X + 8, Y - 48], D = [X + 151, Y + 4], E = [X - 14, Y + 57], q = (u, v) => [0, 1].map(i => A[i] * (1 - u) * (1 - v) + B[i] * u * (1 - v) + D[i] * u * v + E[i] * (1 - u) * v);
  const paper = C([[...A, 's'], q(.33, -.012), q(.66, .014), [...B, 's'], q(1.01, .4), q(.985, .7), [...D, 's'], q(.7, 1.02), q(.34, .985), [E[0] + 9, E[1] - 3, 's'], [E[0] - 10, E[1] - 2, 's'], q(-.014, .7), q(.012, .35)]);
  let ch = ''; const n = 11; for (let i = 0; i < n; i += 2) { const a = i / n, b = (i + 1) / n; ch += `<path d="${poly([q(a, -.1), q(b, -.1), q(b, 1.1), q(a, 1.1)])}" fill="#FF5E4C" opacity=".6"/><path d="${poly([q(-.1, a), q(1.1, a), q(1.1, b), q(-.1, b)])}" fill="#FF5E4C" opacity=".6"/>`; }
  return F.edge(paper, 3).raw(soft(dab(paper, '#5E3A3A', .55).replace('<path', '<path transform="translate(3 6)"'), 3), cel(paper, { fill: '#FFFEFA', shade: '#B9849A', shadeOp: .45, sx: 5, sy: 5, blur: 3.5, w: 4, detail: ch, over: soft(dab(C([[X - 60, Y + 41], [X - 14, Y + 45], [X + 40, Y + 42], [X + 20, Y + 80], [X - 40, Y + 80]]), '#8A3A56', .2), 2) }));
}
// isGold: the board on which the golden order is built
export function plate(isGold = false) {
  const [X, Y] = [770, 963], F = new Fig({ contour: 4 }), rx = 158, ry = 46, T = 13, G = isGold === true;
  const side = G ? { fill: '#F0A51E', shade: '#8A3F0C', glow: '#FFF0A8' } : { fill: '#B98A62', shade: '#5E3A3A', glow: '#F2CFA0' }, top = G ? { fill: '#FFD75A', shade: '#D98A14', glow: '#FFFBD8' } : { fill: '#F1D7AC', shade: '#BF8F63', glow: '#FFF6DF' };
  F.part(`M${X - rx} ${Y}A${rx} ${ry} 0 0 1 ${X + rx} ${Y}V${Y + T}A${rx} ${ry} 0 0 1 ${X - rx} ${Y + T}Z`, { ...side, shadeOp: .75, sx: 12, sy: 7, blur: 6, w: 5 });
  F.raw(cel(ellipse(X, Y, rx - 1, ry), { ...top, shadeOp: .7, glowOp: .85, sx: 12, sy: 7, lx: 9, ly: 5, blur: 6, w: 4, detail: (G ? [] : [-26, -12, 8, 24]).map(d => line([[X - 150, Y + d + 2], [X - 20, Y + d - 1], [X + 150, Y + d + 2]], 2.2, { color: '#D3A772', opacity: .8 })).join('') + `<path d="${ellipse(X, Y, rx - 11, ry - 5)}" fill="none" stroke="${G ? '#B8700F' : '#D3A772'}" stroke-width="3"/>` + (G ? dab(poly([[X - 96, Y - 50], [X - 66, Y - 50], [X - 118, Y + 50], [X - 148, Y + 50]]), '#fff', .55) + dab(poly([[X + 104, Y - 50], [X + 118, Y - 50], [X + 72, Y + 50], [X + 58, Y + 50]]), '#fff', .45) : '') }));
  // beads along the rim of the golden one
  if (G) for (let i = 0; i < 17; i++) { const a = Math.PI * (.075 + .85 * i / 16), x = X + Math.cos(a) * (rx - 1), y = Y + Math.sin(a) * ry + T * .62; F.raw(dab(ellipse(x + .8, y + 1.2, 6.2, 5.4), INK), dab(ellipse(x, y, 4.6, 4), '#FFE27A'), shine(x - 1.4, y - 1.4, 1.5, 1.1)); }
  if (!G) F.raw(line([[X - 147, Y + 15], [X - 121, Y + 34], [X - 73, Y + 48]], 4, { color: '#FFF0CF', taper: [.3, .2] }));
  check(F, X, Y);
  return shadow(ellipse(X + 12, Y + 24, rx + 6, ry + 2), 8, .55) + F;
}
// the paper alone, for a burger that has to wait beside the board
export const napkin = () => shadow(ellipse(782, 974, 128, 38), 7, .5) + check(new Fig({ contour: 4 }), 770, 963);
// the shelf it waits on: a board on two iron brackets that folds out of the wall. Origin = PLATE, like the paper that lies on it
export function sideShelf([X, Y] = PLATE) {
  const F = new Fig({ contour: 4 }), box = (...p) => rpoly(p.map(([x, y, r]) => [X + x, Y + y, r]));
  for (const x of [-96, 96]) F.part(box([x - 10, 34, 2], [x + 10, 34, 2], [x + 9, 72, 4], [x, 84, 5], [x - 9, 72, 4]), { ...STEEL, sx: 4, sy: 4, blur: 2.4, lx: 3, ly: 3, w: 4.4, over: dab(ellipse(X + x, Y + 64, 3.4), INK) });
  F.part(box([-150, 18, 4], [150, 17, 4], [147, 40, 4], [-147, 41, 4]), { ...WOOD, sx: 6, sy: 6, blur: 3, lx: 3, ly: 3, w: 4.6, over: line([[X - 124, Y + 30], [X, Y + 29], [X + 96, Y + 30]], 2.4, { color: '#8E4F2A', opacity: .7 }) });
  F.part(box([-134, -28, 4], [134, -29, 4], [150, 18, 4], [-150, 19, 4]), { fill: '#F6CF9A', shade: '#B56C39', glow: '#FFF0CF', sx: 6, sy: 3, blur: 3, lx: 4, ly: 2, w: 4.6 });
  return String(F);
}
// contact shadow of the burger on the paper
export const stackShadow = ([x, y] = PLATE) => `<g style="mix-blend-mode:multiply">${soft(dab(ellipse(x + 10, y + 7, 122, 20), '#8A3A46', .75), 6)}</g>`;

// ---------- crane: a trolley on a brass rail at y 545, gooseneck arm, rope, hook, cargo board ----------
export const RAIL = { x0: 612, x1: 1392, y: 545 };
export function rail({ x0, x1, y } = RAIL) {
  const F = new Fig({ contour: 2.8, dx: 1.4, dy: 2 });
  for (const x of [x0 + 34, x1 - 22]) { F.part(C([[x - 7, y, 'c'], [x + 7, y, 'c'], [x + 6, y + 20], [x + 15, y + 28, 's'], [x, y + 32], [x - 15, y + 28, 's'], [x - 6, y + 20]]), { ...BRASS, sx: 5, sy: 3, blur: 2.5, lx: 3, ly: 2, w: 4 }); }
  F.part(rrect(x0, y - 6, x1 - x0, 12, 6), { ...BRASS, sx: 0, sy: 4, lx: 0, ly: 3, blur: 1.6, w: 4, over: line([[x0 + 14, y - 2], [(x0 + x1) / 2, y - 2], [x1 - 14, y - 2]], 2.6, { color: '#fff', taper: [.6, .6], opacity: .9 }) });
  for (const x of [x0, x1]) F.part(ellipse(x, y, 10.5), { ...BRASS, sx: 4, sy: 4, blur: 2.5, lx: 3, ly: 3, w: 4, over: shine(x - 3, y - 4, 2.8, 2, -20, 1) });
  return F.toString();
}
// what hangs on the rope; origin = hook eye. Food lies on a little cargo board, bottles hang in a noose.
export function cargo(item, { board = true } = {}) {
  const h = item === 'bunTop' ? 146 : 92, F = new Fig({ contour: 2.8 }), ro = (a, b) => rope([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 6, { contour: 1.8 });
  if (['ketchup', 'house', 'mustard', 'bbq'].includes(item)) { // a noose under the cap
    const n = rope([[-18, 77], [-6, 82], [8, 81], [19, 76]], 6, { contour: 1.8 });
    return ro([-2, 12], [-19, 74]) + ro([2, 12], [19, 74]) + put([0, 172], bottle(item)) + n + knotAt(19, 77); }
  const s = .84, half = 110;
  for (const x of [-62, 62]) F.part(rpoly([[x - 15, h + 14, 3], [x + 15, h + 14, 3], [x + 13, h + 27, 4], [x - 13, h + 27, 4]]), { ...WOOD, fill: '#C67F47', sx: 3, sy: 3, blur: 2, w: 4 });
  F.part(rpoly([[-half - 8, h + 5, 4], [half + 8, h + 3, 4], [half + 6, h + 18, 4], [-half - 6, h + 19, 4]]), { ...WOOD, sx: 5, sy: 5, blur: 3, lx: 3, ly: 3, w: 4.2, over: line([[-90, h + 13], [0, h + 12], [70, h + 13]], 2.2, { color: '#8E4F2A', opacity: .7 }) });
  F.part(rpoly([[-half + 10, h - 14, 4], [half - 10, h - 15, 4], [half + 8, h + 3, 4], [-half - 8, h + 5, 4]]), { fill: '#F6CF9A', shade: '#B56C39', glow: '#FFF0CF', sx: 6, sy: 3, blur: 3, lx: 4, ly: 2, w: 4.2 });
  const lift = item === 'cheddar' || item === 'egg' ? -2 : 0;
  return ro([-3, 12], [-half + 22, h - 10]) + ro([3, 12], [half - 22, h - 10]) + F + soft(dab(ellipse(3, h + 3, 92, 12), '#6E3423', .55), 3) + put([0, h - 1 + lift], layer(item), s) + ro([-5, 12], [-half - 1, h + 9]) + ro([5, 12], [half + 1, h + 9]) + knotAt(-half - 1, h + 10) + knotAt(half + 1, h + 10);
}
const knotAt = (x, y) => cel(ellipse(x, y, 7, 6.500), { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF', sx: 3, sy: 3, blur: 1.5, lx: 2, ly: 2, w: 3.4, over: line([[x - 4, y + 3], [x, y], [x + 4, y - 3]], 2.2, { color: '#A8662F' }) });
export function crane(x, item = 'tomato', { swing = -5, drop = 66, withRail = true } = {}) {
  const y = RAIL.y, tx = x - 70, F = new Fig({ contour: 3 }), py = y + 12;
  // one curved arm from the trolley (left of the rope) to the pulley; the trolley hangs on the rail by two wheels and carries the winding drum
  F.part(tube([[tx + 4, y + 18, 7.5], [tx + 26, y + 26, 7], [x - 24, y + 24, 6.500], [x - 3, py, 6]]).d, { ...BRASS, sx: 3, sy: 4, blur: 2, lx: 2, ly: 3, w: 4.2, over: line([[tx + 14, y + 17], [tx + 30, y + 22], [x - 26, y + 20], [x - 12, y + 13]], 2.8, { color: '#fff', taper: [.3, .3] }) });
  for (const q of [tx - 17, tx + 15]) { F.part(rrect(q - 5, y - 12, 10, 26, 4), { ...BRASS, fill: '#E9A92C', sx: 3, sy: 2, blur: 1.6, lx: 2, ly: 2, w: 3.8 }); F.part(ellipse(q, y - 12, 9.500), { ...BRASS, sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w: 3.8, over: dab(ellipse(q, y - 12, 2.6), INK) }); }
  F.part(ellipse(tx - 1, y + 23, 20), { fill: '#2F86D6', shade: '#163B86', glow: '#A8DDF8', shadeOp: .7, glowOp: .85, sx: 5, sy: 6, blur: 3, lx: 4, ly: 4, w: 4.4, over: `<path d="${ellipse(tx - 1, y + 23, 12)}" fill="#F0CB8B" stroke="${INK}" stroke-width="3"/>` + [8.4, 4.6].map(k => `<path d="${ellipse(tx - 1, y + 23, k)}" fill="none" stroke="#A8662F" stroke-width="1.8"/>`).join('') });
  F.part(tube([[tx - 1, y + 23, 3.6], [tx - 16, y + 36, 3.6], [tx - 27, y + 34, 3.4]]).d, { ...STEEL, sx: 1.5, sy: 2, blur: 1.2, lx: 1, ly: 1, w: 3.6 });
  F.part(ellipse(tx - 32, y + 32, 7), { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A', sx: 2, sy: 3, blur: 1.6, lx: 2, ly: 2, w: 3.8, over: shine(tx - 34, y + 29, 2.2, 1.600) });
  // pulley
  const pul = cel(ellipse(x, py, 15), { ...BRASS, sx: 4, sy: 5, blur: 2.5, lx: 3, ly: 3, w: 4.2, over: `<path d="${ellipse(x, py, 10)}" fill="none" stroke="#B8620E" stroke-width="2.4"/>` + dab(ellipse(x, py, 3.6), INK) + shine(x - 6, py - 8, 3.4, 2.2, -30, 1) });
  // rope, hook and load swing around the pulley
  const H = new Fig({ contour: 2.6 }), hy = drop;
  H.part(C([[-9, -14, 's'], [9, -14, 's'], [11, 0], [6, 8, 's'], [-6, 8, 's'], [-11, 0]]), { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A', sx: 3, sy: 4, blur: 2, lx: 2, ly: 2, w: 4, over: shine(-4, -5, 2.4, 5, 8, .95) });
  H.part(tube([[0, 8, 4.500], [1, 15, 4.500], [10, 22, 5], [7, 33, 5], [-5, 35, 4.600], [-12, 27, 3]]).d, { ...STEEL, sx: 2, sy: 3, blur: 1.6, lx: 2, ly: 2, w: 3.8 });
  const sw = [[-136, hy + 128], [-148, hy + 128], [136, hy + 128], [148, hy + 128]].map(([a, b], i) => line([[a, b - 14 + (i % 2) * 3], [a + Math.sign(a) * 5, b], [a, b + 14 - (i % 2) * 3]], 4.2, { taper: [.2, .2] })).join('');
  const load = (swing && !['ketchup', 'house', 'mustard', 'bbq'].includes(item) ? sw : '') + rope([[0, 14], [1, hy * .5], [0, hy - 8]], 7, { contour: 2 }) + `<g transform="translate(0 ${hy + 20})">${cargo(item)}</g>` + `<g transform="translate(0 ${hy})">${H}</g>`;
  return (withRail ? rail() : '') + `<g transform="translate(${x} ${py}) rotate(${swing})">${load}</g>` + F + pul;
}

// ---------- ship's bell on a brass gallows, centre about (922, 588) ----------
export const BELL = [918, 590];
export function bell({ ring = 0 } = {}) {
  const [x, y] = BELL, F = new Fig({ contour: 3.2 }), px = 944;
  F.part(C([[px - 18, 676, 's'], [px - 9, 666], [px + 9, 666], [px + 18, 676, 's'], [px + 12, 682], [px - 12, 682]]), { ...BRASS, sx: 5, sy: 4, blur: 2.5, lx: 3, ly: 2, w: 4 });
  F.part(tube([[px, 670, 5.500], [px + 1, 600, 5], [px, 556, 5], [px - 10, 538, 5], [x + 6, 534, 4.600], [x - 4, 540, 4]]).d, { ...BRASS, fill: '#E9A92C', sx: 3, sy: 3, blur: 2, lx: 2, ly: 2, w: 4.2, over: line([[px - 2, 650], [px - 1, 600], [px - 2, 560]], 2.4, { color: '#fff', taper: [.2, .2], opacity: .9 }) });
  const B = new Fig({ contour: 3.6 }), T = '#7A3E0C';
  B.part(ellipse(0, -44, 7), { ...BRASS, w: 4, sx: 2, sy: 2, blur: 1.5, lx: 1, ly: 1, over: dab(ellipse(0, -44, 2.6), INK) });
  B.raw(line([[2, 22], [3, 40], [1, 52]], 7, { taper: [1, 1] }));
  B.part(ellipse(2, 32, 9.500), { ...BRASS, fill: '#E9A92C', w: 4.2, sx: 3, sy: 3, blur: 2, lx: 2, ly: 2, over: shine(-1, 29, 2.4, 1.8, -20, 1) });
  B.part(C([[-12, -38, 's'], [0, -41], [12, -38, 's'], [21, -26], [24, -2], [30, 12], [40, 22, 's'], [36, 29], [0, 33], [-36, 29], [-40, 22, 's'], [-30, 12], [-24, -2], [-21, -26]]), { ...BRASS, shadeOp: .8, sx: 9, sy: 7, lx: 6, ly: 5, blur: 5, w: 4.8, over: `<path d="M-42 15Q0 27 42 15" fill="none" stroke="${T}" stroke-width="2.8" opacity=".8"/><path d="M-30 -14Q0 -7 30 -14" fill="none" stroke="${T}" stroke-width="2.6" opacity=".7"/>` + dab(C([[-16, -8], [-17, -24], [-10, -33], [-6, -33], [-9, -22], [-9, -6], [-13, 6], [-19, 10]]), '#fff', .95) + shine(-24, 22, 6, 2.4, 8, .9) + soft(dab(ellipse(14, 4, 5, 18), '#FFE58A', .8), 3) });
  const cord = rope([[1, 42], [-3, 62], [3, 82], [-1, 100]], 9, { contour: 2.2 }) + knotAt(-1, 104) + line([[-3, 110], [-8, 120]], 3.4, { color: INK }) + line([[0, 110], [0, 122]], 3.4) + line([[3, 110], [7, 119]], 3.4);
  return shadow(ellipse(px + 8, 680, 24, 7), 4, .6) + F + `<g transform="translate(${x} ${y}) rotate(${ring})">${cord}${B}</g>` + (ring ? pops(x, y, 52, 70, [200, 225, 170], 4.4) : '');
}
