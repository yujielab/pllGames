// hot.mjs: what lies on the iron. Copied from toon/kitchen/food.mjs and adapted: pressing() is new, with Cuven's navy arm from the lower left.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, rng, scatter, clip } from '../../lib/toon.mjs';
import { rim, mince, fleck, meatBall, TAU } from './meat.mjs';
const STEEL = { fill: '#C3CFDA', shade: '#5F7391', glow: '#FFFFFF' };
const hole = (x, y, rx, ry, rot = 0) => C(Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * TAU, X = Math.cos(a) * rx, Y = Math.sin(a) * ry; return [x + X * Math.cos(rot) - Y * Math.sin(rot), y + X * Math.sin(rot) + Y * Math.cos(rot)]; }));
export const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFD98C" fill-opacity=".9" stroke="${INK}" stroke-width="${r > 4 ? 2.4 : 1.8}"/>` + shine(x - r * .3, y - r * .35, r * .34, r * .28, -20, 1);
export const bead = (x, y, rx, c = '#F0A35A') => dab(ellipse(x + 1, y + 2, rx, rx * .62), '#2A0D12', .4) + dab(ellipse(x, y, rx, rx * .62), c, .95) + shine(x - rx * .3, y - rx * .2, rx * .42, rx * .26, -10, 1);
// melted fat around the meat: amber, with a bright broken rim. Makes the food pop from the dark iron
export function fat(seed, rx = 100, ry = 52, { op = 1, bub = 8 } = {}) {
  const r = rng(seed), d = C(rim({ rx, ry, n: 9, amp: 6, seed, irr: .8 })); let b = '';
  for (let i = 0; i < bub; i++) { const a = (i + r() * .8) / bub * TAU, k = .9 + r() * .1; b += bubble(+(Math.cos(a) * rx * k).toFixed(1), +(Math.sin(a) * ry * k + 1).toFixed(1), 2.8 + r() * 3.4); }
  return `<g opacity="${op}">` + soft(dab(ellipse(5, 9, rx + 4, ry + 5), '#0E0A18', .6), 7) + soft(dab(ellipse(0, 1, rx + 5, ry + 4), '#FF8A2E', .42), 8) + dab(d, '#F5A23C', .42) +
    line([[-rx * .86, -ry * .42], [-rx * .58, -ry * .8], [-rx * .16, -ry * 1.0]], 4, { color: '#FFE9B0', opacity: .9 }) + line([[rx * .3, ry * 1.0], [rx * .66, ry * .8], [rx * .92, ry * .36]], 3.4, { color: '#FFD48A', opacity: .85 }) + '</g>' + b;
}
// thick little disc: side wall + top face from one lumpy rim
export function disc({ rx, ry, cy, th, n = 15, amp = 4, seed, side, sideShade, top, topShade, topGlow, topArt = '', topOver = '', sideArt = '', sideOver = '', contour = 3, line: ink = INK, w = 5, wTop = 3.6, light = {} }) {
  let t = rim({ cy, rx, ry, n, amp, seed }); const ix = t.reduce((m, p, i) => p[0] > t[m][0] ? i : m, 0); t = [...t.slice(ix), ...t.slice(0, ix)];
  const lx = t.reduce((m, p, i) => p[0] < t[m][0] ? i : m, 0), all = [t[0], ...t.slice(0, lx + 1).map((p, i) => [p[0] * .99, p[1] + th * (i && i < lx ? 1 : .75)]), ...t.slice(lx)], F = new Fig({ contour });
  F.part(C(all), { fill: side, shade: sideShade, shadeOp: .75, sx: 6, sy: 6, blur: 4, line: ink, w, detail: sideArt, over: sideOver });
  return F.raw(cel(C(t), { fill: top, shade: topShade, shadeOp: .65, glow: topGlow, glowOp: .75, sx: 11, sy: 9, lx: 8, ly: 6, blur: 7, ...light, line: ink, w: wTop, detail: topArt, over: topOver }));
}
// crisp lace: the thin, bubbly skirt a smashed patty gets
export function lace(seed, pal, { rx = 87, ry = 44, cy = 2, amp = 9, n = 19, dots = pal.shade, line: ink = INK, w = 4, contour = w === 4 ? 2.6 : undefined } = {}) {
  const r = rng(seed + 50), ds = Array.from({ length: 16 }, (_, i) => { const a = i / 16 * TAU + r() * .25, k = .9 + r() * .08, x = Math.cos(a) * rx * k, y = cy + Math.sin(a) * ry * k, q = 2.2 + r() * 2.2; return dab(ellipse(x, y, q * 1.25, q * .8), dots, .75) + dab(ellipse(x - .6, y + q * .75, q, q * .34), pal.glow, .8); }).join('');
  return F => F.part(C(rim({ cy, rx, ry, n, amp, seed, irr: 1, tight: true, drop: 2 })), { ...pal, shadeOp: .8, glowOp: .85, sx: 3, sy: 4, lx: 4, ly: 4, blur: 3, line: ink, w, contour, detail: ds });
}
export const twinkle = (x, y, s, c = '#FFF6CF') => { const p = k => C([[0, -s * k, 'c'], [s * .26 * k, -s * .26 * k], [s * k, 0, 'c'], [s * .26 * k, s * .26 * k], [0, s * k, 'c'], [-s * .26 * k, s * .26 * k], [-s * k, 0, 'c'], [-s * .26 * k, -s * .26 * k]]); return `<g transform="translate(${x} ${y}) rotate(8)">${soft(dab(ellipse(0, 0, s * .8), '#FFD36A', .7), s * .25)}<path d="${p(1)}" fill="${c}" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round"/></g>`; };

export function crustTop(cy, seed, { base = '#5A2519', lit = '#C9702F' } = {}) { // craggy, browned surface: dark islands with a lit upper edge
  const pts = scatter({ x: -72, y: -36, w: 144, h: 72, count: 15, min: 19, seed, inside: (x, y) => (x / 68) ** 2 + (y / 30) ** 2 < 1 });
  return pts.map(([x, y, k], i) => { const a = 9 + k * 10, b = 4 + k * 3.4; return dab(C(rim({ cx: x, cy: y + cy, rx: a, ry: b, n: 5, amp: 3, seed: seed + i, irr: 1.2 })), base) + line([[x - a * .7, y + cy - b * .9], [x, y + cy - b * 1.45], [x + a * .7, y + cy - b * .8]], 3, { color: lit, opacity: .95 }); }).join('');
}
// one gloved fist, local frame: handle on the x axis, blade to the RIGHT, arm to the left. Fingers fold over the handle from above, the thumb presses along it.
const GLV = { fill: '#FFFDF6', shade: '#8FA4CB', shadeOp: .8, w: 5 };
const THUMB = tube([[-40, 36, 19], [-14, 45, 19.5], [18, 39, 18.5], [50, 20, 16]]).d;
function fist() {
  const F = new Fig({ contour: 4.5 }).edge(THUMB, 5.5);
  F.part(C([[34, -34], [4, -52], [-34, -52], [-70, -38], [-84, 0], [-72, 36], [-32, 52], [8, 46], [34, 28], [44, 0]]), { ...GLV, sx: 8, sy: 14, blur: 8 });
  return { F, front() {
    const q = new Fig({ contour: 3.5 });
    for (const [x, y0, y1, k] of [[-30, -44, 30, 16], [0, -50, 25, 17], [31, -45, 21, 16.5]]) q.part(tube([[x - 9, y0, k], [x + 5, y0 + 22, k + 1.5], [x + 6, y1 - 14, k + .5], [x - 1, y1, k - 2]]).d, { ...GLV, sx: 6, sy: 6, blur: 5 });
    q.part(THUMB, { ...GLV, contour: 0, sx: 4, sy: 9, blur: 5, ink: C([[-26, 26], [-4, 26], [14, 20], [38, 6], [54, 5], [66, 16], [60, 31], [30, 54], [2, 64], [-24, 63], [-44, 55]], false) });
    for (const [a, b] of [[[-53, -21], [-70, -18]], [[-53, -5], [-73, -3]], [[-53, 11], [-70, 12]]]) q.raw(line([a, b], 5, { taper: [.2, .7], peak: .7 }));
    return q; } };
}
const FUR = { fill: '#2D3A72', shade: '#12132F', shadeOp: .75, glow: '#7BA0EE', glowOp: .55, sx: 14, sy: 12, lx: 10, ly: 8, blur: 9, w: 5 };
export const press = { hand: [-70, 126], rot: -61 };
export function squash({ arm: AR = FUR } = {}) { // origin = centre of the patty on the iron
  const RAW = { fill: '#EA5A60', shade: '#8E1836', shadeOp: .8, glow: '#FFB9AA', glowOp: .85 }, back = new Fig({ contour: 4 }); let o = '';
  const burst = (k, inner, sd) => { const q = rng(sd), p = []; for (let i = 0; i < 40; i++) { const a = i / 40 * TAU + .05, m = i % 2 ? inner : k * (.88 + q() * .24); p.push([Math.cos(a) * 118 * m, 4 + Math.sin(a) * 60 * m, i % 2 ? 's' : 'c']); } return C(p); };
  o += soft(dab(ellipse(4, 12, 128, 66), '#0E0A18', .55), 8) + `<path d="${burst(1.24, .98, 5)}" fill="#FFB238" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/><path d="${burst(1.1, .93, 5)}" fill="#FFF3C4"/>`;
  const body = C(rim({ cy: 0, rx: 102, ry: 50, n: 11, amp: 11, seed: 23, irr: .8, tight: true }));
  const pts = scatter({ x: -104, y: -50, w: 208, h: 112, count: 46, min: 20, seed: 9 });
  const strands = mince(pts.map(([x, y, k]) => [x, y, Math.atan2(y * 2, x) + Math.PI / 2 + (k - .5), .8 + k * .5]), { w: 9 }) + fleck([[-86, 16, 6, 4, 30], [74, 30, 7, 4, -20], [-40, 42, 6.5, 4, 10], [92, -6, 5.5, 4, 40], [8, 46, 6, 3.6, 0]]);
  back.part(body, { ...RAW, sx: 12, sy: 14, lx: 9, ly: 8, blur: 9, w: 5.5, detail: strands }); o += back;
  o += '<g transform="translate(0 -8) rotate(3)">' + `<path d="${C([[-90, -56, 's'], [0, -60], [90, -56, 's'], [96, -6, 's'], [0, 6], [-96, -6, 's']])}" transform="translate(1.5 3)" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` + pressBlade() + '</g>';
  const inner = [[-120, -46], [-88, -40], [-82, -26, 's'], [-72, -16], [-70, -4, 's'], [-50, -8], [-32, 3, 's'], [-10, -4], [12, 5, 's'], [32, -5], [52, 0, 's'], [68, -10], [73, -22, 's'], [84, -32], [90, -46], [120, -52]];
  const collar = C([...inner.map((p, i) => i === 0 || i === inner.length - 1 ? [p[0], p[1], 'c'] : p), [130, 90, 'c'], [-130, 90, 'c']]);
  o += clip(body, soft(line(inner.map(p => [p[0], p[1] - 7]), 13, { color: '#3A1428', taper: [1, 1], opacity: .55 }), 3) + cel(collar, { ...RAW, sx: 10, sy: 12, lx: 6, ly: 7, blur: 6, w: 5, detail: strands, ink: C(inner, false) }) + shine(-92, -22, 4, 8, 14, .95) + shine(-60, 4, 9, 3.4, -8, .9) + shine(18, 8, 7, 3, 0, .85) + shine(80, -16, 4, 6, -20, .85)) + clip(collar, `<path d="${body}" fill="none" stroke="${INK}" stroke-width="5.5" stroke-linejoin="round"/>`);
  const [hx, hy] = press.hand, a = press.rot * Math.PI / 180, W = (x, y) => [hx + x * Math.cos(a) - y * Math.sin(a), hy + x * Math.sin(a) + y * Math.cos(a)];
  const arm = new Fig({ contour: 5 }), w0 = W(-92, -2), sp = [[...W(-72, -2), 26], [...w0, 27], [w0[0] - 26, w0[1] + 52, 31], [w0[0] - 40, w0[1] + 150, 38], [w0[0] - 44, w0[1] + 330, 46], [w0[0] - 44, w0[1] + 700, 50]];
  arm.part(tube(sp, { cap0: 0 }).d, { ...AR, over: line([[w0[0] - 20, w0[1] + 8], [w0[0] - 42, w0[1] + 60], [w0[0] - 54, w0[1] + 150]], 7, { color: AR.glow, opacity: .5 }) });
  o += arm;
  const shank = new Fig({ contour: 3.5 });
  shank.part(tube([[2, -20, 14], [-8, -5, 11], [-22, 4, 8.5], [-38, 18, 7.5], [...W(88, 0), 7.5], [...W(60, 0), 7.5]]).d, { ...STEEL, sx: 3, sy: 5, blur: 2.4, w: 5, over: line([[-6, -26], [-18, -8], [-36, 8], W(82, -4)], 4, { color: '#fff' }) });
  o += shank + dab(ellipse(1, -14, 3.6), INK);
  const { F: palm, front } = fist(), handle = new Fig({ contour: 4 });
  handle.part(tube([[88, 0, 11], [62, 0, 13.5], [20, 0, 14], [-4, 0, 14]]).d, { fill: '#FF6B57', shade: '#A8243F', glow: '#FFC6B0', sx: 2, sy: 8, blur: 4, over: line([[80, -5], [66, -7], [54, -7]], 5, { color: '#fff', opacity: .9 }) });
  const cuff = new Fig({ contour: 4.5 }); cuff.part(tube([[-86, -40, 14], [-95, -2, 17], [-88, 38, 14]]).d, { ...GLV, sx: 7, sy: 8, blur: 5 });
  o += `<g transform="translate(${hx} ${hy}) rotate(${press.rot}) scale(.92)">${palm}${cuff}${handle}${front()}</g>`;
  const drop = (x, y, ang, s, c = '#FF8A70') => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})">` + `<path d="M0,-24C4,-10 11,0 11,8A11,11 0 0 1 -11,8C-11,0 -4,-10 0,-24Z" fill="${c}" stroke="${INK}" stroke-width="${4 / s}" stroke-linejoin="round"/>` + shine(-3.6, 6, 3, 4.4, 10, 1) + '</g>';
  o += drop(-140, -52, 116, 1) + drop(-112, -84, 134, .75, '#FFC04D') + drop(126, -74, -124, 1) + drop(150, -30, -106, .78, '#FFC04D') + drop(116, 68, -54, .85) + drop(60, 84, -22, .62, '#FFC04D') + drop(92, -98, -146, .62, '#FFC04D') + drop(-148, 0, 88, .6, '#FFC04D');
  o += [[-88, -104, 4.5], [142, 8, 5], [92, 86, 4.5], [140, -62, 4], [146, 40, 4]].map(b => bubble(...b)).join('');
  return o;
}
function pressBlade() { // the blade lying flat: a wide, shallow trapezoid with a thick front edge
  const d = C([[-86, -58, 's'], [-30, -62], [30, -62], [86, -58, 's'], [93, -34], [95, -8, 's'], [40, 2], [-40, 2], [-95, -8, 's'], [-93, -34]]);
  const slot = x => C([[x - 3.4, -52, 's'], [x + 3.4, -52, 's'], [x * 1.05 + 3.8, -27, 's'], [x * 1.05 - 3.8, -27, 's']]);
  return cel(d, { fill: '#D3DEE8', shade: '#5F7391', shadeOp: .7, glow: '#FFFFFF', glowOp: .95, sx: 12, sy: 7, lx: 8, ly: 6, blur: 6, w: 5.5, detail: dab('M-92,-70H-46L-66,12H-112Z', '#fff', .8), over: [-62, -31, 0, 31, 62].map(x => `<path d="${slot(x)}" fill="#5A1A38" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + `<path d="M${x + 7},-50L${x * 1.05 + 7.6},-29" stroke="#fff" stroke-width="2.2" stroke-linecap="round" opacity=".9"/>`).join('') });
}
export function pattyTop(state = 'done', { pool = true, hand = true } = {}) { // hand: false = spatula without the cook's hand and arm
  // pool: false = without the sizzling fat, for the shelf
  if (state === 'pressed') return pressed(hand);
  if (state === 'ball') return fat(4, 74, 36, { bub: 7 }) + `<g transform="translate(0 22) scale(.86 .8)">${meatBall(6)}</g>`;
  const F = new Fig({ contour: 3.4 });
  if (state === 'raw') {
    lace(14, { fill: '#E9A24B', shade: '#9A431C', glow: '#FFE3A0' })(F);
    const cy = -13, pts = scatter({ x: -72, y: -36, w: 144, h: 72, count: 22, min: 18, seed: 5, inside: (x, y) => (x / 62) ** 2 + (y / 28) ** 2 < 1 });
    F.sub(disc({ rx: 75, ry: 35, cy, th: 14, seed: 12, side: '#B5573F', sideShade: '#5A1E1E', sideArt: soft(line([[-76, cy + 3], [0, cy + 41], [76, cy + 3]], 10, { color: '#F07A72', taper: [1, 1] }), 2), top: '#EE6467', topShade: '#A32444', topGlow: '#FFC0B0',
      topArt: soft(`<path d="${ellipse(0, cy, 74, 34)}" fill="none" stroke="#B8674A" stroke-width="15" opacity=".8"/>`, 5) + mince(pts.map(([x, y, k]) => [x, y + cy, k * 6.3, .7 + k * .35]), { dark: '#C0374A', light: '#F98A82', w: 7.4 }) + fleck([[-44, cy - 6, 6, 3.2, 10], [-12, cy - 20, 5, 2.8, -14], [26, cy - 9, 6, 3.2, 24], [48, cy + 7, 5, 2.8, -20], [4, cy + 12, 6, 3, 0], [-28, cy + 20, 5, 2.8, 14]]),
      topOver: bead(-52, cy + 9, 6, '#FF9C80') + bead(22, cy + 20, 7, '#FF9C80') + bead(56, cy - 8, 5.5, '#FF9C80') + bead(6, cy - 26, 5, '#FF9C80') + line([[-64, cy], [-55, cy - 17], [-34, cy - 27]], 6.5, { color: '#fff', taper: [.3, .3], opacity: .95 }) + shine(-23, cy - 29, 4.5, 2.6, -14, .95) }));
    return fat(3, 100, 52, { bub: 9 }) + F;
  }
  const cy = -14, done = state === 'done';
  if (!done) { // flipped: the dark lacy crust is on top now and hangs over a side that is still pink
    F.part(C(rim({ cy: 14, rx: 76, ry: 33, n: 13, amp: 4, seed: 8 })), { fill: '#E8696A', shade: '#8E1836', shadeOp: .75, glow: '#FFC0B0', sx: 8, sy: 5, blur: 4, w: 4.6, detail: line([[-80, 30], [-40, 47], [0, 52], [40, 47], [80, 30]], 9, { color: '#8A3F2C', taper: [1, 1] }) + fleck([[-44, 32, 5, 3, 24], [-8, 38, 5.5, 3, 0], [32, 35, 5, 3, -14]]) });
    const cy = -7;
    lace(24, { fill: '#A94E1C', shade: '#34100F', glow: '#FFB34C' }, { cy, rx: 86, ry: 39, amp: 10, n: 21 })(F);
    F.raw(cel(C(rim({ cy: cy - 5, rx: 70, ry: 29, n: 15, amp: 4, seed: 18 })), { fill: '#7A3118', shade: '#260B0E', shadeOp: .75, glow: '#F09A46', glowOp: .75, sx: 10, sy: 8, lx: 8, ly: 6, blur: 7, w: 3.4, detail: crustTop(cy - 5, 17, { base: '#3F1512', lit: '#C96E2C' }),
      over: dab(C([[-59, cy - 3], [-55, cy - 15], [-40, cy - 25], [-28, cy - 28], [-36, cy - 20], [-49, cy - 10], [-53, cy - 1]]), '#fff', .95) + shine(-15, cy - 29, 6.5, 3, -10, .95) + bead(4, cy, 8) + bead(38, cy + 6, 6.5) + bead(-30, cy + 11, 6) + bead(50, cy - 12, 5) + bead(14, cy - 24, 5) }));
    F.raw(shine(-80, 0, 4.5, 2.4, 40, .95), shine(-50, 21, 6.5, 2.4, 20, .95), shine(4, 32, 6.5, 2.3, 0, .9), shine(52, 21, 5, 2.2, -22, .8));
    return fat(9, 100, 54, { bub: 14 }) + F;
  }
  // done: both sides brown, plump, glazed, resting in its juice, calmer bubbles, two twinkles
  lace(31, { fill: '#D27A2C', shade: '#6A2614', glow: '#FFD27A' }, { amp: 7, n: 18 })(F);
  F.sub(disc({ rx: 76, ry: 36, cy: cy - 3, th: 19, n: 15, seed: 21, side: '#7A3219', sideShade: '#2C0E10', sideArt: line([[-70, cy + 14], [-34, cy + 33], [10, cy + 40]], 5, { color: '#C46A30', taper: [.2, .1] }), top: '#A9511F', topShade: '#481712', topGlow: '#FFBE62', topArt: crustTop(cy - 3, 40, { base: '#6E2C15', lit: '#F0A04A' }),
    topOver: dab(C([[-66, cy - 1], [-62, cy - 15], [-44, cy - 27], [-26, cy - 31], [-36, cy - 21], [-53, cy - 9], [-59, cy + 1]]), '#fff', .96) + shine(-13, cy - 32, 7.5, 3.2, -8, .96) + line([[30, cy + 24], [52, cy + 14], [62, cy + 2]], 5, { color: '#FFD08A', opacity: .9 }) + bead(12, cy + 3, 7, '#FFC27A') + bead(-24, cy + 14, 5.5, '#FFC27A') + bead(44, cy - 9, 5, '#FFC27A') }));
  F.raw(shine(-72, 16, 5, 2.4, 40, .95), shine(-30, 40, 7, 2.4, 10, .95), shine(44, 36, 5, 2.2, -18, .85));
  return (pool ? fat(16, 101, 53, { bub: 6 }) : soft(dab(ellipse(8, 14, 92, 42), '#5A2A30', .55), 6)) + F + twinkle(62, -52, 19) + twinkle(84, -28, 9);
}
// ---------- steam: soft painted wisps that rise in an S and end in a curl. Origin = where they leave the meat ----------
export function steam(seed = 1, { h = 150, op = 1 } = {}) {
  const r = rng(seed * 77 + 5); let o = '';
  const wisp = (x, H, dir, w, rad, al) => {
    const p = [], sway = 13 + r() * 9; for (let i = 0; i <= 6; i++) { const u = i / 6; p.push([x + Math.sin(u * 4.6 + .3) * sway * dir * (.35 + u * .75), -u * H]); }
    const [ex, ey] = p[6]; let R = rad; for (let i = 1; i <= 8; i++) { const a = i / 8 * 5.2, q = R * (1 - i / 8 * .72); p.push([ex + dir * (rad - Math.cos(a) * q), ey - Math.sin(a) * q * .95 - 2]); }
    const s = (c, k, dx, dy, a, sd) => soft(line(p.map(t => [t[0] + dx, t[1] + dy]), w * k, { color: c, taper: [.05, .22], peak: .5, opacity: a }), sd);
    return s('#6F83B4', 1.12, 3, 4, .34 * al, 3) + s('#F2F8FF', 1, 0, 0, .8 * al, 2) + s('#FFFFFF', .42, -w * .17, -1, .95 * al, 1.2);
  };
  const d = r() < .5 ? 1 : -1;
  o += wisp(-26 + r() * 8, h * (.72 + r() * .14), -d, 13, 12 + r() * 3, .85) + wisp(14 + r() * 10, h * (.98 + r() * .12), d, 17, 16 + r() * 4, 1);
  if (r() < .6) o += wisp(48, h * .5, -d, 10, 9, .75);
  return `<g opacity="${op}">${o}</g>`;
}
