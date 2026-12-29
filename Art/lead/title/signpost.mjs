// signpost.mjs: harbour signpost whose boards are the title buttons. Frame coordinates.
import { Fig, C, tube, line, dab, soft, shine, at, cel, INK, mix, text, rng, poly, ellipse, rrect } from '../../lib/toon.mjs';
const WOOD = { fill: '#C98B5A', shade: '#7A4430', glow: '#F2C48E' }, SIDE = { fill: '#9A6240', shade: '#5B3226' }, BRASS = { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0' };
const PAINT = { coral: { fill: '#FF6B57', shade: '#B22F55', glow: '#FFB49A', ink: '#FFFBEF', drop: '#8E2140' }, sea: { fill: '#2F86D6', shade: '#1B3F92', glow: '#8FD0FF', ink: '#FFFBEF', drop: '#153A78' }, cream: { fill: '#FFF0CF', shade: '#D39A62', glow: '#FFFFFF', ink: '#17355E', drop: '#F7D9A4' }, sun: { fill: '#FFCE3A', shade: '#C9741C', glow: '#FFF3AE', ink: '#17355E', drop: '#F0A32C' } };
// one board: w x h, arrow tip on 'l' or 'r' or a plain end ('n'), origin in the middle. down = a finger presses it against the post: no edge below it, paint and word 5 to the right and 8 lower, the nails where they were
export function board({ x, y, w, h, rot = 0, tip = 'l', color = 'coral', label, size, seed = 1, nx = 14, ty = size * .39, down = false }) {
  const p = PAINT[color], r = rng(seed), k = tip === 'l' ? -1 : 1, a = w / 2, b = h / 2, t = 34, j = () => (r() - .5) * 5, F = new Fig({ contour: 5, dx: 2, dy: 4 });
  const pts = tip === 'n' ? [[-a, -b + 4 + j(), 'c'], [-a * .35, -b + j()], [a * .3, -b + 1 + j()], [a - 1, -b + 3 + j(), 'c'], [a + 2, 2], [a - 3, b + j(), 'c'], [a * .25, b - 1 + j()], [-a * .4, b + 1 + j()], [-a + 3, b - 2 + j(), 'c'], [-a - 3, -1]]
    : [[-k * a, -b + 3 + j(), 'c'], [-k * a * .35, -b + j()], [k * a * .3, -b + j()], [k * (a - t), -b + 2 + j(), 'c'], [k * (a - 2), 0, 'c'], [k * (a - t + 2), b + j(), 'c'], [k * a * .25, b + j()], [-k * a * .4, b + j()], [-k * a, b - 3 + j(), 'c'], [-k * (a - 7), b * .35, 'c'], [-k * (a + 1), b * .12, 'c']];
  const d = C(pts), side = C(pts.map(([u, v, c]) => [u + 3, v + 13, c]));
  let grain = ''; for (let i = 0; i < 5; i++) { const v = -b + (i + .7) * h / 5 + j(); grain += line([[-a * .95, v + j()], [-a * .2, v + j() * 1.6], [a * .3, v + j()], [a * .92, v + j() * 1.5]], 2.6, { color: p.shade, opacity: .34, taper: [.2, .1] }); }
  const chip = (u, v, s) => dab(C([[u - 13 * s, v - 4 * s, 's'], [u, v - 7 * s], [u + 15 * s, v - 2 * s, 's'], [u + 5 * s, v + 6 * s], [u - 8 * s, v + 4 * s]]), '#D9A06C') + line([[u - 9 * s, v - 1 * s], [u + 11 * s, v]], 2, { color: '#8A5236', opacity: .7 });
  const chips = chip(-k * (a - 22), b - 9, 1) + chip(k * (a - 62), -b + 8, .9) + chip(-k * a * .28, b - 5, .7);
  if (!down) F.part(side, { ...SIDE, sx: 6, sy: 8, blur: 4, w: 5 });
  F.part(d, { ...p, shadeOp: .6, glowOp: .8, sx: 10, sy: 13, lx: 8, ly: 9, blur: 9, w: 5.4, detail: grain + chips });
  const nail = (u, v) => cel(ellipse(u, v, 7, 6.6), { fill: '#D9E4EE', shade: '#6C84A6', sx: 3, sy: 4, blur: 2, w: 3.4 }) + shine(u - 2, v - 2.5, 2, 1.5);
  const tx = -k * 10, drop = text(label, tx + 3, ty + 5, { size, fill: p.drop }), top = text(label, tx, ty, { size, fill: p.ink });
  return at(x, y, rot, 1, soft(`<path d="${side}" transform="translate(9 ${down ? 13 : 16})" fill="#17355E" opacity=".28"/>`, 7) + (down ? at(5, 8, 0, 1, F + '') : F) + nail(nx - 9, -b + 13) + nail(nx + 9, -b + 14) + drop + top);
}
export function signpost({ x = 1270, base = 992, top = 402 } = {}) {
  const w = 26, F = new Fig({ contour: 5, dx: 2, dy: 3.5 });
  const post = C([[x - w - 3, base, 's'], [x - w + 2, base - 200], [x - w, base - 420], [x - w + 3, top + 20, 's'], [x - w + 10, top, 's'], [x + w - 8, top - 2, 's'], [x + w, top + 18, 's'], [x + w - 3, base - 400], [x + w + 1, base - 180], [x + w + 5, base, 's'], [x, base + 9]]);
  let g = ''; for (const [u, a, b] of [[-14, top + 40, top + 300], [2, top + 90, base - 60], [13, top + 30, top + 210], [-8, base - 220, base - 20], [15, base - 190, base - 40]]) g += line([[x + u, a], [x + u + 4, (a + b) / 2], [x + u - 2, b]], 3.4, { color: '#7A4430', opacity: .55, taper: [.2, .1] });
  F.part(post, { ...WOOD, sx: 14, sy: 4, lx: 10, ly: 2, blur: 9, w: 5.4, detail: g });
  // rope wound around the foot
  let rope = ''; for (let i = 0; i < 4; i++) { const v = base - 62 + i * 13; rope += cel(tube([[x - w - 7, v, 7], [x, v + 7, 8], [x + w + 8, v - 1, 7]]).d, { fill: '#E8CC98', shade: '#9A6B45', glow: '#FFF3D2', sx: 3, sy: 5, blur: 2.5, w: 4, detail: Array.from({ length: 7 }, (_, q) => line([[x - 30 + q * 10, v - 7], [x - 24 + q * 10, v + 14]], 2.4, { color: '#9A6B45', opacity: .75 })).join('') }); }
  const cap = new Fig({ contour: 4 }).part(rrect(x - 23, top - 20, 46, 22, 8), { ...BRASS, sx: 6, sy: 6, blur: 4, w: 4.6 }).part(ellipse(x, top - 32, 17, 16), { ...BRASS, sx: 6, sy: 7, blur: 4, w: 4.6, over: shine(x - 6, top - 38, 5, 4) });
  return soft(`<ellipse cx="${x + 40}" cy="${base + 2}" rx="96" ry="13" fill="#17355E" opacity=".42"/>`, 6) + F + rope + cap;
}
// little sign that hangs from the logo ribbon on two ropes
export function tag({ x, y, w = 250, h = 66, label = '码头对决', size = 46 }) {
  const a = w / 2, b = h / 2, F = new Fig({ contour: 4, dx: 1.6, dy: 3 }), cord = u => cel(tube([[u * a * .72, -b - 46, 3.4], [u * a * .74, -b - 20, 3.4], [u * a * .72, -b + 6, 3.4]]).d, { fill: '#E8CC98', shade: '#9A6B45', sx: 2, sy: 1, blur: 1, w: 3.4 });
  const d = C([[-a, -b + 3, 'c'], [-a * .3, -b - 1], [a * .4, -b + 2], [a, -b, 'c'], [a + 2, b * .3], [a - 2, b - 2, 'c'], [a * .2, b + 1], [-a * .5, b - 1], [-a + 2, b, 'c'], [-a - 2, b * .2]]);
  let grain = ''; for (let i = 0; i < 3; i++) grain += line([[-a * .95, -b + 12 + i * 19], [0, -b + 15 + i * 18], [a * .95, -b + 11 + i * 20]], 2.2, { color: '#7A4430', opacity: .4, taper: [.2, .1] });
  F.part(C([[-a + 3, -b + 12, 'c'], [a + 3, -b + 10, 'c'], [a + 1, b + 9, 'c'], [-a + 5, b + 10, 'c']]), { ...SIDE, sx: 4, sy: 5, blur: 3, w: 4.4 }).part(d, { ...WOOD, glowOp: .8, sx: 8, sy: 9, lx: 6, ly: 7, blur: 7, w: 4.8, detail: grain });
  return at(x, y, 1.5, 1, cord(-1) + cord(1) + F + text(label, 2, size * .39 + 4, { size, fill: '#7A3A24' }) + text(label, 0, size * .39, { size, fill: '#FFF6E0' }));
}
// round enamel button with a cog
export function cog({ x = 1328, y = 82, r = 42 } = {}) {
  const F = new Fig({ contour: 4, dx: 1.8, dy: 3 }).part(ellipse(0, 0, r), { ...BRASS, sx: 7, sy: 9, lx: 5, ly: 5, blur: 5, w: 4.6 }), pts = [];
  for (let i = 0; i < 8; i++) { const q = i / 8 * 2 * Math.PI, p = (t, k) => [Math.cos(q + t) * k, Math.sin(q + t) * k, 's']; pts.push(p(-.2, 14), p(-.17, 21.5), p(.17, 21.5), p(.2, 14)); }
  return at(x, y, 0, 1, soft(`<circle cx="4" cy="8" r="${r}" fill="#17355E" opacity=".3"/>`, 6) + F + cel(ellipse(0, 0, r - 9), { fill: '#2F86D6', shade: '#1B3F92', glow: '#8FD0FF', sx: 6, sy: 8, lx: 5, ly: 5, blur: 5, w: 3.6 }) + `<path d="${C(pts)}M6.500,0A6.5,6.5 0 1 0 -6.5,0A6.5,6.5 0 1 0 6.5,0Z" fill="#FFFDF6" fill-rule="evenodd"/>`);
}
export const buttons = () => signpost() + board({ x: 1256, y: 508, w: 278, h: 122, rot: -3, tip: 'l', color: 'coral', label: '开房间', size: 78, seed: 3 }) + board({ x: 1268, y: 652, w: 250, h: 108, rot: 2.4, tip: 'r', color: 'sea', label: '进房间', size: 66, seed: 8 }) + board({ x: 1256, y: 780, w: 194, h: 92, rot: -2, tip: 'l', color: 'cream', label: '练习', size: 54, seed: 12 });
