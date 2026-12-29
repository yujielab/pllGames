// extras.mjs: what the running match needs around the line with the tickets, the floats and the points, beyond the pieces of the approved picture.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, tube, soft, poly, uid, at, star, starPath, WOOD, BRASS, SEA, S, rope, knot } from './parts.mjs';
import { MINI } from '../food/minis.mjs';
import { piece, drop } from '../words/bits.mjs';

// ================= line and floats =================
// brass hook that holds a float: origin = its eye, where the rope is tied; the loop of the float hangs in the bow 48 below
export const brassHook = () => new Fig({ contour: 3.2, dx: 1.4, dy: 2.2 }).part(tube([[0, 2, 5], [1, 20, 5.5], [13, 34, 6], [4, 49, 6], [-12, 40, 4]]).d, { ...S(BRASS, .7), w: 3.8 }).part(ellipse(0, 0, 9), { ...S(BRASS, .6), w: 3.8 }).toString() + `<circle r="3.4" fill="${INK}"/>`;

// piece of the line, laid end to end: eight strands on 88 units, cut off flat on both sides. Origin = its left end, middle of the rope
export const lineRope = () => at(-88, 0, 0, 1, rope([[0, 0], [132, 0], [264, 0]], 14, { gap: 11 }));

// how a rope is tied to the line: two turns around it and a knot under it. Origin = middle of the line, the rope begins 22 below
export const lineTie = () => rope([[-6, 13], [-8, 0], [-5, -11]], 9, { contour: 1.6 }) + rope([[6, 13], [5, 0], [8, -11]], 9, { contour: 1.6 }) + at(0, 18, -8, .72, knot(0, 0, 15));

// post on the edge of the counter, the line with the tickets ends here. Origin = the knot; the foot stands 178 below
export function linePost() {
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }), band = (y, h, c) => `<path d="M-30 ${y}Q0 ${y + 7} 30 ${y}V${y + h}Q0 ${y + h + 7} -30 ${y + h}Z" fill="${c}"/>`;
  F.part(C([[-31, 172], [-22, 164], [0, 161], [22, 164], [31, 172], [30, 180], [18, 186], [0, 188], [-18, 186], [-30, 180]]), { ...S(SEA, .9), w: 4.6, over: line([[-22, 172], [-12, 168], [2, 167]], 3.6, { color: '#D9F0FF', taper: [.4, .4] }) });
  F.part(C([[-10, -34, 's'], [0, -36], [10, -34, 's'], [11, 40], [13, 170, 's'], [0, 174], [-13, 170, 's'], [-11, 40]]), { ...S(WOOD, .9), w: 4.6, detail: band(30, 20, '#FFFDF6') + band(50, 20, '#FF6B57') + band(70, 20, '#FFFDF6'),
    over: line([[-6, 100], [-7, 126], [-6, 156]], 3, { color: '#A9683A', taper: [.4, .4], opacity: .8 }) + line([[4, 112], [5, 134], [4, 148]], 2.6, { color: '#A9683A', taper: [.4, .4], opacity: .7 }) + line([[-6, -26], [-7, 10], [-7, 24]], 3.4, { color: '#FFF0CF', taper: [.3, .4], opacity: .9 }) });
  F.part(ellipse(0, -42, 13), { ...S(BRASS, .9), w: 4.4 }); F.raw(shine(-4, -47, 3.6, 2.6, -30));
  return soft('<ellipse cx="8" cy="184" rx="36" ry="9" fill="#17355E" opacity=".3"/>', 5) + F + rope([[7, 6], [15, 24], [11, 46]], 9, { contour: 2.8 }) + rope([[-14, -9], [0, -6], [14, -10]], 11) + rope([[-14, 9], [0, 12], [14, 8]], 11) + rope([[-15, 0], [0, 3], [15, -1]], 11);
}

// boards nailed across a float once nothing can be thrown any more. Origin = middle of the glass
export function floatShut() {
  const plank = (rot, seedY, w) => { const d = C([[-w, -14, 's'], [-w * .3, -16], [w * .4, -14], [w - 2, -16, 's'], [w + 1, -5], [w - 3, 6], [w + 1, 15, 's'], [w * .2, 14], [-w * .5, 16], [-w + 2, 14, 's'], [-w - 2, 4], [-w + 2, -5]]);
    const nail = x => cel(ellipse(x, seedY, 4.6), { fill: '#E3EAF2', shade: '#5D7797', glow: '#fff', sx: 1.6, sy: 2, lx: 1.4, ly: 1.4, blur: 1, w: 3 });
    return at(0, 0, rot, 1, soft(`<path d="${d}" transform="translate(3 7)" fill="#17355E" opacity=".34"/>`, 4) + new Fig({ contour: 3.6, dx: 1.6, dy: 2.6 }).part(d, { ...S(WOOD, .9), w: 4.4, over: line([[-w + 12, -4], [-w * .2, -7], [w * .5, -4]], 2.8, { color: '#A9683A', taper: [.3, .3], opacity: .85 }) + line([[-w * .3, 7], [w * .3, 5], [w - 14, 7]], 2.6, { color: '#A9683A', taper: [.3, .3], opacity: .7 }) + line([[-w + 10, -10], [-w * .4, -11.500]], 3, { color: '#FFF0CF', taper: [.3, .5], opacity: .9 }) }) + nail(-w + 14) + nail(w - 14)); };
  return plank(24, 1, 72) + plank(-19, -1, 76);
}

// a small float beside the name of the other cook: one that he can throw, or an empty one. Origin = middle of the glass, 34 wide
export function smallFloat(on = true) {
  const r = 14, F = new Fig({ contour: 2.6, dx: 1, dy: 1.6 }).part(ellipse(0, 0, r), { ...(on ? { fill: '#FF6B57', shade: '#A81E3A', glow: '#FFD27A' } : { fill: '#CFE3EC', shade: '#7FA3BC', glow: '#FFFFFF' }), shadeOp: .7, glowOp: .9, sx: 4, sy: 5, lx: 4, ly: 4, blur: 3, w: 3.2 });
  const net = [[[-13, -4], [-4, 3], [0, 13]], [[13, -4], [4, 3], [0, 13]]].map(p => line(p, 4.4, { taper: [1, 1] }) + line(p, 2, { color: '#E9BE7C', taper: [1, 1] })).join('');
  return (on ? soft(`<circle r="${r + 6}" fill="#FFE25A" opacity=".95"/>`, 4) : '') + rope([[-4, -14], [-5, -21], [0, -24], [5, -21], [4, -14]], 5, { contour: 1.8 }) + F + net + line([[-9, -3], [-7, -8], [-3, -10]], 3, { color: '#fff', taper: [.4, .4] });
}

// ================= what cost the most points, about 100 wide, origin = middle =================
const patty = (crust, body, spots) => new Fig({ contour: 2.4, dx: 1, dy: 1.6 })
  .part(C([[-46, 3], [-53, 8], [-49, 12, 's'], [-42, 11], [-38, 15], [-29, 12, 's'], [-22, 15.500], [-13, 12, 's'], [-3, 16], [7, 12, 's'], [16, 15.500], [25, 12, 's'], [33, 15], [40, 11, 's'], [48, 13], [53, 8], [46, 3]]), { ...S(crust, .6), w: 3.4 })
  .part(C([[-46, -13, 's'], [-34, -17], [-22, -15, 's'], [-8, -18], [6, -15.500, 's'], [22, -18], [35, -15, 's'], [46, -13, 's'], [49, -3], [46, 7, 's'], [36, 9], [24, 7.500, 's'], [10, 10], [-4, 8, 's'], [-20, 10], [-34, 8, 's'], [-46, 7, 's'], [-49, -3]]), { ...S(body, .8), w: 3.6, detail: spots, over: line([[-41, -7], [-34, -12], [-24, -12]], 3.4, { color: '#fff', taper: [.5, .4], opacity: .85 }) }).toString();
const curl = (x, y, k) => { const p = [[x, y], [x - 7 * k, y - 11], [x + 6 * k, y - 21], [x - 2 * k, y - 34], [x + 8 * k, y - 38]]; return line(p, 11, { taper: [.7, .6] }) + line(p, 6, { color: '#B9B2C6', taper: [.7, .6] }); };
const ice = (x, y, r) => { const arm = (w, c) => [0, 60, 120].map(a => { const q = a * Math.PI / 180, dx = Math.cos(q) * r, dy = Math.sin(q) * r; return `<path d="M${x - dx} ${y - dy}L${x + dx} ${y + dy}" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; }).join(''); return arm(9.500, INK) + arm(4.600, '#BDEFFF'); };
const swing = (x, d) => [0, 1].map(i => line([[x + d * i * 9, -20 + i * 5], [x + d * (6 + i * 9), 0], [x + d * i * 9, 20 - i * 5]], 5, { taper: [.6, .6], peak: .5 })).join('');
export const COST = {
  // too short on the griddle: pink, with an ice star
  pale: () => at(0, 12, 0, 1, patty({ fill: '#F3B79A', shade: '#B8624E', glow: '#FFE6D2' }, { fill: '#F48A86', shade: '#B23A50', glow: '#FFD0C6' }, [[-30, -2, 7, 2.6], [-8, 3, 8, 2.600], [16, -3, 7, 2.600], [34, 3, 6, 2.400], [2, -10, 6, 2]].map(([x, y, a, b]) => dab(ellipse(x, y, a, b), '#D95A68')).join(''))) + ice(26, -22, 14) + ice(-14, -26, 9),
  // too long: black, with embers and smoke
  dark: () => curl(-16, 0, 1) + curl(18, -2, -1) + at(0, 14, 0, 1, patty({ fill: '#5A3A36', shade: '#1C0F18', glow: '#A8705A' }, { fill: '#3A2A30', shade: '#0D0812', glow: '#8A6A70' }, [[-28, 0, 6, 2.400], [4, 4, 7, 2.400], [30, -2, 6, 2.200], [-8, -9, 4, 1.800]].map(([x, y, a, b]) => dab(ellipse(x, y, a, b), '#FF7A2E')).join(''))),
  // crooked tower
  crooked: () => at(-10, 26, 0, .74, MINI.bun_bottom().toString()) + at(0, 10, 3, .74, MINI.patty().toString()) + at(-6, -4, -4, .74, MINI.cheddar().toString()) + at(13, -20, 17, .74, MINI.bun_top().toString()) + swing(-54, -1) + swing(56, 1),
  // something that was not ordered, or in the wrong place
  wrong: () => at(0, 24, 0, .76, MINI.bun_bottom().toString()) + at(0, 8, 0, .76, MINI.tomato().toString()) + at(0, -14, 0, .76, MINI.bun_top().toString()) + (() => { const b = (c, w) => `<path d="M17 -13L43 13M43 -13L17 13" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/>`; return b(INK, 17) + b('#F0392F', 9.500); })(),
};

// ================= gold =================
// what flies from the golden ticket to the one who won it
export const goldCoin = () => new Fig({ contour: 3.6, dx: 1.6, dy: 2.6 }).part(ellipse(0, 0, 30), { ...S(BRASS, 1.4), w: 4.4 }).toString() + `<circle r="21" fill="none" stroke="#C26A12" stroke-width="3" opacity=".8"/>` + star(0, 1, 16, 3) + line([[-22, -8], [-17, -17], [-9, -22]], 4.4, { color: '#fff', taper: [.5, .4] });

// ================= water in a float =================
// its surface with a rim of foam, 126 wide, i = 0...3. Origin = middle of the glass at half height; the game makes it as wide as the glass is there
export function floatFoam(i) {
  const top = [], low = [], n = 28, w = 63; for (let k = 0; k <= n; k++) { const x = -w + 2 * w * k / n, q = 1 - (x / w) ** 2, a = (x / 42 + i / 4) * 2 * Math.PI; top.push([x, -1.5 - 5 * q - 3.6 * Math.sin(a) * Math.sqrt(q)]); low.push([x, 1 + 3.2 * q - 2.6 * Math.sin(a - .7) * Math.sqrt(q)]); }
  const path = p => p.map((v, k) => `${k ? 'L' : 'M'}${v[0].toFixed(1)} ${v[1].toFixed(1)}`).join(''), rim = `${path(top)}${path(low.reverse()).replace('M', 'L')}Z`, ball = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" opacity=".9"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#BFF0F6"/>`;
  return `<path d="${rim}" transform="translate(0 5)" fill="#fff" opacity=".35"/><path d="${rim}" fill="#fff"/>` + ball(-30 + 5 * i, -9, 4.2) + ball(-21 + 5 * i, -7, 2.8) + ball(24 - 4 * i, -8.500, 3.4) + ball(12 + 3 * i, 9, 2.4);
}
/** The rope of a prank float as far as it has been earned: the same ring in bright yellow, without knots and loop. The game shows as much of it as it needs, clockwise from the top. Origin = middle of the disc. */
export const floatLit = () => rope([...Array(25)].map((_, i) => [Math.cos(-Math.PI / 2 + i / 24 * Math.PI * 2) * 69, Math.sin(-Math.PI / 2 + i / 24 * Math.PI * 2) * 69]), 13, { contour: 2.8, fill: '#FFD42E', shade: '#F29A12' });
/** Loop and knot of that ring alone: they lie over the place where the yellow rope begins and ends. The same origin. */
export const floatCap = () => rope([[-9, -76], [-18.5, -86], [-13.5, -97], [1, -101], [15.5, -97], [19, -86], [10, -76]], 9, { contour: 2.6 }) + at(0, -73, 0, .7, knot(0, 0, 14, 0));

// ================= behind the praise over the bell =================
// Two stars and a puff for a low place. They are drawn low: rays of one length stand round a long field, so nothing in them is pressed and they are as broad as the word. Origin = middle.
// a point on the edge of such a field (two half circles of radius r, 2 s apart) and its direction outwards; t = 0...1 from the middle of the upper edge
const edge = (s, r, t) => {
  const arc = Math.PI * r; let d = ((t % 1) + 1) % 1 * (4 * s + 2 * arc); if (d < s) return [d, -r, 0, -1]; d -= s;
  if (d < arc) { const a = d / r - Math.PI / 2; return [s + Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]; } d -= arc; if (d < 2 * s) return [s - d, r, 0, 1]; d -= 2 * s;
  if (d < arc) { const a = d / r + Math.PI / 2; return [-s + Math.cos(a) * r, Math.sin(a) * r, Math.cos(a), Math.sin(a)]; } return [d - arc - s, -r, 0, -1];
};
const lowRays = (s, r, n, jag, off = 0) => {
  const p = []; for (let i = 0; i < n; i++) for (const [o, l] of [[0, jag[i % jag.length]], [.5, 0]]) { const [x, y, nx, ny] = edge(s, r, (i + off + o) / n), lean = .7 * x / (s + r), k = Math.hypot(nx + lean, ny); p.push([x + (nx + lean) / k * l * (1 + .3 * Math.abs(nx)), y + ny / k * l]); }
  return `M${p[0].map(v => +v.toFixed(2))}` + p.map((a, i) => { const b = p[(i + 1) % p.length]; return `Q${[(a[0] + b[0]) / 2 * .975, (a[1] + b[1]) / 2 * .975].map(v => +v.toFixed(2))} ${b.map(v => +v.toFixed(2))}`; }).join('') + 'Z';
};
const field = (s, r) => `M${-s} ${-r}H${s}A${r} ${r} 0 0 1 ${s} ${r}H${-s}A${r} ${r} 0 0 1 ${-s} ${-r}Z`;
export const praiseGold = () => at(0, 0, -2, 1, piece(lowRays(168, 86, 26, [54, 32, 46, 28]), { fill: '#FFB625', shade: '#EE7F12', glow: '#FFE48A', w: 5, c: 3, sx: 5, sy: 6, lx: 4, ly: 4 }) + piece(lowRays(158, 82, 26, [18, 8, 14, 6], .5), { fill: '#FFDF6B', w: 0, c: 0, shade: '#FFC636', glow: '#FFF3B8', sx: 5, sy: 6, lx: 4, ly: 4 }) + `<path d="${field(146, 62)}" fill="#FFF6C8"/>`);
export const praiseGood = () => at(0, 0, -2, 1, piece(lowRays(168, 92, 22, [52, 34, 44, 38]), { fill: '#FF6A55', shade: '#CF2C42', glow: '#FFA58C', w: 5, c: 3, sx: 5, sy: 6, lx: 4, ly: 4 }) + piece(lowRays(160, 80, 22, [46, 28, 38, 32]), { fill: '#FFD03C', shade: '#F3A21C', glow: '#FFE88C', w: 4.4, c: 0, sx: 5, sy: 6, lx: 4, ly: 4 }) + soft(`<path d="${field(128, 44)}" fill="#FFEE9C"/>`, 9));
export function praiseMeh() {
  const d = C([[-262, 6], [-256, -34], [-216, -52, 's'], [-194, -82], [-144, -84, 's'], [-106, -104], [-54, -98], [-30, -84, 's'], [14, -106], [66, -100], [94, -82, 's'], [148, -88], [194, -56, 's'], [242, -48], [260, -8], [248, 26, 's'], [240, 60], [194, 66, 's'], [160, 92], [104, 80, 's'], [58, 104], [2, 96], [-24, 82, 's'], [-72, 102], [-128, 82, 's'], [-178, 92], [-216, 58, 's'], [-252, 50]]);
  const curl = (x, y, k, f = 1) => `<g transform="translate(${x} ${y}) scale(${k * f} ${k})">${line([[-26, 4], [-12, -14], [10, -12], [15, 4], [4, 12], [-5, 5], [0, -3]], 6.4 / k, { color: '#6A5A8C', taper: [.3, .3] })}</g>`;
  return at(0, 0, 2, 1, piece(d, { fill: '#B9A9C9', shade: '#8E7BA9', glow: '#E2D7EC', w: 4.8, c: 2.8, sx: 7, sy: 9, lx: 5, ly: 5 }) + curl(-214, -14, 1) + curl(214, 18, .95, -1) + curl(122, 68, .8)) + drop(238, -86, 11, 24, 2);
}
