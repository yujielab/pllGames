// crates.mjs: ingredient crates, x 950-1386, y 560-1020. Food in a crate: origin = middle of the front edge of the opening, up is negative y, about 100 wide.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, tube, soft, rng } from '../../lib/toon.mjs';
import { seeds, rim, BUN, LEAF, TOM, CHZ, TAU } from './foodparts.mjs';
import { shadow, L, paw, put } from './bits.mjs';
const W = 4.2, CO = 2.2;
const P = (cx, cy, rx, ry, a, k = 1) => [cx + Math.cos(a) * rx * k, cy + Math.sin(a) * ry * k];
const G = (fig, x, y, rot = 0, s = 1) => [fig, { x, y, rot, s }];
const pile = l => { const F = new Fig({ contour: CO, dx: 1.2, dy: 1.8 }); for (const [f, o] of l) F.sub(f, o); return F; };
const fig = () => new Fig({ contour: CO, dx: 0, dy: 0 });

// ---------- food seen big and plump ----------
function heel() { // bottom bun, cut face up; centre of the base
  const F = fig();
  F.part(C([[-41, -24], [-46, -10], [-36, 4], [0, 10], [36, 4], [46, -10], [41, -24], [0, -40]]), { fill: BUN.f, shade: BUN.s, shadeOp: .75, glow: BUN.g, glowOp: .85, sx: 6, sy: 8, lx: 4, ly: 4, blur: 5, w: W, over: line([[-39, -9], [-31, 0], [-17, 4]], 4.6, { color: '#FFF6D2', taper: [.4, .3] }) });
  F.raw(cel(ellipse(0, -24, 40.5, 15), { fill: '#FFEFC9', shade: '#E9B568', shadeOp: .6, sx: 3, sy: 3, blur: 3, line: '#A95A1E', w: 3.4, over: soft(dab(ellipse(-6, -27, 25, 7), '#FFFBEA'), 3) + [[-22, -22], [-6, -17], [12, -28], [22, -21], [2, -31]].map(([x, y]) => dab(ellipse(x, y, 2.8, 1.5), '#E9B568')).join('') }));
  return F;
}
function crown() {
  const F = fig();
  F.part(C([[-44, -10], [-42, -28], [-28, -46], [0, -54], [28, -46], [42, -28], [44, -10], [34, 3], [0, 8], [-34, 3]]), { fill: BUN.f, shade: BUN.s, shadeOp: .75, glow: BUN.g, glowOp: .85, sx: 7, sy: 8, lx: 5, ly: 5, blur: 5, w: W, detail: soft('<ellipse cx="5" cy="-42" rx="32" ry="16" fill="#DE7A22" opacity=".85"/>', 6), over: soft('<path d="M-50 -4Q0 12 50 -4V20H-50Z" fill="#FFE2A0"/>', 2.5) +
    seeds([[92, 74, 10], [28, 48, -10], [140, 42, 10], [84, 32, -15], [40, 14, 25], [112, 8, -12]], { a: 41, b: 45, y0: -9, t: .4, L: 5.6, W: 3.7, w: 1.8 }) + dab(C([[-37, -14], [-35, -26], [-24, -38], [-18, -39], [-26, -27], [-31, -13]]), '#fff', .95) });
  return F;
}
function leafy(seed, s = 1, tone = 0) { // one frilly leaf standing up, foot at the origin
  const r = rng(seed), F = fig(), n = 11, p = [[-8, 4]], V = [];
  for (let i = 0; i <= n; i++) { const a = Math.PI + (i / n) * Math.PI, k = 1 + (r() - .5) * .12, q = [Math.cos(a) * 36 * k, -30 + Math.sin(a) * 44 * k]; if (i) { const b = Math.PI + ((i - .5) / n) * Math.PI; p.push([Math.cos(b) * 34, -30 + Math.sin(b) * 41, 's']); } const da = .1; p.push([Math.cos(a - da) * 40 * k, -30 + Math.sin(a - da) * 48 * k], [Math.cos(a + da) * 40 * k, -30 + Math.sin(a + da) * 48 * k]); if (i % 2 && i < n) V.push(q); }
  p.push([8, 4]);
  const c = [[LEAF.f, LEAF.s, LEAF.g], ['#5DB43F', '#1F6B36', '#A8DE55'], ['#9AD84A', '#3E9A3B', '#EAFA9A']][tone];
  F.part(C(p), { fill: c[0], shade: c[1], shadeOp: .75, glow: c[2], glowOp: .8, sx: 5, sy: 6, lx: 4, ly: 4, blur: 4, w: W, over: tube([[0, 6, 6], [1, -20, 4.4], [-1, -52, 1.4]]).d.replace(/^(.*)$/, '<path d="$1" fill="#EFFBC4"/>') + V.map(q => line([[0, q[1] * .42 - 4], [q[0] * .5, q[1] * .75 - 2], [q[0] * .82, q[1] * .88]], 2.6, { color: '#EFFBC4', taper: [.8, .2] })).join('') });
  return F;
}
function wheel(R = 30, rot = 0) { // tomato slice facing us
  const F = fig();
  F.part(C(rim({ rx: R, ry: R, n: 6, amp: 2, seed: 3 + rot * 7 | 0, valley: undefined }).map(p => p.slice(0, 2))), { fill: TOM.f, shade: TOM.s, shadeOp: .75, glow: TOM.g, sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: W, over: dab(ellipse(0, 0, R * .86), '#FF9678') +
    [0, 1, 2, 3, 4].map(i => { const a = rot + i * TAU / 5, d = C([P(0, 0, R, R, a - .47, .68), P(0, 0, R, R, a, .78), P(0, 0, R, R, a + .47, .68), P(0, 0, R, R, a + .24, .3), P(0, 0, R, R, a - .24, .3)]); return dab(d, '#DB2A30') + [[-.26, .6], [.22, .62], [0, .44]].map(([o, k]) => { const s = P(0, 0, R, R, a + o, k); return `<ellipse cx="${s[0]}" cy="${s[1]}" rx="2.9" ry="1.8" transform="rotate(${a * 57.3} ${s[0]} ${s[1]})" fill="#FFE59A"/>`; }).join(''); }).join('') + line([P(0, 0, R, R, 3.4, .9), P(0, 0, R, R, 3.95, .92), P(0, 0, R, R, 4.5, .9)], 4, { color: '#fff', taper: [.3, .3] }) });
  return F;
}
function wholeTomato() {
  const F = fig();
  F.part(C([[-36, -28], [-30, -52], [-10, -58], [0, -55], [12, -59], [31, -51], [37, -27], [24, -3], [0, 3], [-24, -3]]), { fill: '#F2453A', shade: '#A8152F', shadeOp: .8, glow: '#FF9A78', glowOp: .8, sx: 9, sy: 9, lx: 6, ly: 6, blur: 6, w: W, over: dab(C([[-27, -30], [-24, -43], [-14, -49], [-16, -40], [-21, -28]]), '#fff', .95) });
  F.part(C([[0, -51, 's'], [-9, -46], [-22, -45, 'c'], [-13, -54], [-19, -63, 'c'], [-7, -59], [-3, -70, 's'], [4, -71, 's'], [4, -59], [17, -65, 'c'], [12, -55], [23, -48, 'c'], [9, -47]]), { fill: '#5DB43F', shade: '#1F6B36', glow: '#B4DE5C', sx: 3, sy: 3, blur: 2, w: 3.4 });
  return F;
}
function onionRing(R = 30, inner = .5) {
  const F = fig(), h = C(Array.from({ length: 12 }, (_, i) => { const a = -i / 12 * TAU; return [Math.cos(a) * R * inner, Math.sin(a) * R * inner]; }));
  F.part(ellipse(0, 0, R) .replace(/Z$/, 'Z') + h, { fill: '#B9489E', shade: '#5E175C', shadeOp: .75, glow: '#FFB0E8', glowOp: .8, sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: W, over: dab(ellipse(0, 0, R * .87), '#FFF7FC') + [.76, .62].map(k => `<path d="${ellipse(0, 0, R * k)}" fill="none" stroke="#CF7FC2" stroke-width="2.8"/>`).join('') + line([P(0, 0, R, R, 3.4, .94), P(0, 0, R, R, 3.95, .95), P(0, 0, R, R, 4.5, .94)], 2.8, { color: '#fff', taper: [.3, .3] }) });
  return F;
}
function wholeOnion() {
  const F = fig();
  F.part(C([[-3, -76, 's'], [4, -75, 's'], [6, -58], [24, -48], [37, -25], [25, -3], [0, 3], [-25, -3], [-37, -25], [-24, -48], [-6, -58]]), { fill: '#C44A9C', shade: '#5E175C', shadeOp: .8, glow: '#FFB0E0', glowOp: .85, sx: 9, sy: 8, lx: 6, ly: 6, blur: 6, w: W, over: [-1, 0, 1].map(k => line([[k * 3, -56], [k * 22, -26], [k * 9, 2]], 3, { color: '#7E2470' })).join('') + dab(C([[-28, -26], [-22, -40], [-12, -47], [-15, -36], [-22, -22]]), '#fff', .92) });
  return F;
}
function chip(R = 25, sd = 0) { // crinkle-cut pickle
  const F = fig(), n = 13, d = C(Array.from({ length: n * 2 }, (_, i) => { const a = i / (n * 2) * TAU + sd, k = i % 2 ? 1 : .91; return [Math.cos(a) * R * k, Math.sin(a) * R * k]; }));
  F.part(d, { fill: '#4E9A2E', shade: '#1D4F24', shadeOp: .75, glow: '#B4DE5C', sx: 4, sy: 4, lx: 3, ly: 3, blur: 3, w: W, over: dab(ellipse(0, 0, R * .8), '#C4DB5E') + dab(ellipse(0, 0, R * .56), '#E1EE96') + [0, 1, 2, 3, 4, 5].map(i => { const a = sd + i * TAU / 6, p = P(0, 0, R, R, a, .38); return `<ellipse cx="${p[0]}" cy="${p[1]}" rx="4" ry="2.1" transform="rotate(${a * 57.3} ${p[0]} ${p[1]})" fill="#FCF9D0" stroke="#8DA83A" stroke-width="1.2"/>`; }).join('') + line([P(0, 0, R, R, 3.4, .8), P(0, 0, R, R, 3.95, .82), P(0, 0, R, R, 4.5, .8)], 3.4, { color: '#fff', taper: [.3, .3], opacity: .9 }) });
  return F;
}
function gherkin() {
  const F = fig(), t = tube([[0, 4, 13], [-5, -24, 15], [2, -52, 14], [12, -68, 10]]);
  F.part(t.d, { fill: '#5FA83A', shade: '#1D4F24', shadeOp: .8, glow: '#C6EC6E', glowOp: .8, sx: 6, sy: 4, lx: 5, ly: 3, blur: 4, w: W, over: [[-12, -20], [4, -14], [-7, -40], [9, -44], [2, -30], [14, -60]].map(([x, y]) => dab(ellipse(x + 1, y + 1.4, 2.8), '#1D4F24', .8) + dab(ellipse(x, y, 2.4), '#C6EC6E')).join('') + line([[-13, -30], [-9, -48], [0, -62]], 4, { color: '#fff', taper: [.3, .3], opacity: .85 }) });
  return F;
}
function cheeseStack() {
  const F = fig(), sq = (y, rot, k = 0) => { const a = rot * Math.PI / 180, p = [[-1, -1], [1, -1], [1, 1], [-1, 1]].map(([u, v]) => { const x = u * Math.cos(a) - v * Math.sin(a), z = u * Math.sin(a) + v * Math.cos(a); return [x * 35, y + z * 16.5]; }); return p; };
  const slab = (y, rot) => { const p = sq(y, rot), lo = p.map(q => [q[0], q[1] + 9]), hull = rpoly([...[...p, ...lo].reduce((h, _) => h, [])].concat(hullOf([...p, ...lo])), 5); F.part(hull, { fill: '#F59A1C', shade: '#D4600C', shadeOp: .7, sx: 4, sy: 4, blur: 3, w: W }); F.raw(cel(rpoly(p, 6), { fill: CHZ.f, shade: CHZ.s, shadeOp: .55, glow: '#FFF09A', glowOp: .9, sx: 5, sy: 3, lx: 5, ly: 3, blur: 4, w: 2.8 })); };
  [[-9, 40], [-24, 51], [-39, 44]].forEach(([y, r]) => slab(y, r));
  return F;
}
// the top slice is warm: it sags in one piece over the front of the crate
function warmSlice() {
  const F = fig(), d = C([[-48, -55, 's'], [-24, -69], [2, -77, 's'], [28, -68], [49, -55, 's'], [38, -39], [30, -26], [27, -4], [23, 14], [12, 22], [1, 14], [-2, -6], [-9, -27], [-26, -40]]);
  F.part(d, { fill: CHZ.f, shade: CHZ.s, shadeOp: .75, glow: CHZ.g, glowOp: .9, sx: 5, sy: 7, lx: 5, ly: 5, blur: 4.5, w: W, over: soft(dab(C([[-40, -56], [0, -71], [40, -56], [8, -37]]), '#FFE273', .95), 3) + line([[-30, -58], [-14, -65], [-2, -68]], 4, { color: '#fff', taper: [.3, .3] }) + line([[6, -18], [6, 0], [10, 12]], 6, { color: '#fff', taper: [.4, .5] }) });
  return soft(dab(d, INK, .35).replace('<path', '<path transform="translate(4 5)"'), 3) + F;
}
function hullOf(pts) { const p = [...pts].sort((a, b) => a[0] - b[0] || a[1] - b[1]), cr = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]), h = []; for (const pass of [p, [...p].reverse()]) { const s = []; for (const q of pass) { while (s.length > 1 && cr(s[s.length - 2], s[s.length - 1], q) <= 0) s.pop(); s.push(q); } s.pop(); h.push(...s); } return h; }
function friedEgg(sd = 1, R = 36) {
  const F = fig(), r = rng(sd * 13), d = C(Array.from({ length: 9 }, (_, i) => { const a = i / 9 * TAU + sd, k = .86 + r() * .3; return [Math.cos(a) * R * k * 1.12, Math.sin(a) * R * k * .84]; }));
  F.part(d, { fill: '#FFFDF4', shade: '#B9A3C4', shadeOp: .7, glow: '#fff', sx: 5, sy: 6, lx: 3, ly: 3, blur: 4, w: W, over: `<path d="${d}" fill="none" stroke="#F0B45A" stroke-width="9" opacity=".55"/>` + soft(dab(ellipse(3, 5, R * .52, R * .44), '#E8A23C', .55), 3) });
  F.raw(cel(ellipse(0, 0, R * .47, R * .42), { fill: '#FFAE1F', shade: '#E0620E', shadeOp: .8, glow: '#FFE873', glowOp: .95, sx: 5, sy: 5, lx: 5, ly: 4, blur: 4, w: 3.6, over: dab(ellipse(-R * .18, -R * .16, R * .13, R * .09), '#fff', .98) + shine(-R * .02, -R * .24, 2.4, 1.6) }));
  return F;
}
export const FOOD = {
  bunBottom: () => pile([G(heel(), -21, -38, -9, .92), G(heel(), 23, -41, 8, .92), G(heel(), 0, -9, -2, 1.12)]),
  bunTop: () => pile([G(crown(), -23, -30, -10, .92), G(crown(), 25, -32, 9, .92), G(crown(), 0, -4, -3, 1.1)]),
  lettuce: () => pile([G(leafy(3, 1, 1), -21, -12, -24, .86), G(leafy(8, 1, 1), 22, -12, 25, .86), G(leafy(5, 1, 0), 1, -14, 2, .98), G(leafy(9, 1, 0), -19, 6, -30, .72), G(leafy(4, 1, 0), 20, 6, 32, .72), G(leafy(6, 1, 2), 1, 10, 4, .8)]),
  tomato: () => pile([G(wholeTomato(), -17, -22, -8, 1), G(wheel(29, .8), 27, -42, 0), G(wheel(30, .2), -22, -10, 0), G(wheel(31, 1.1), 20, -5, 0)]),
  onion: () => pile([G(wholeOnion(), 17, -20, 9, 1), G(onionRing(28, .5), -25, -43, 0), G(onionRing(31, .52), 22, -7, 0), G(onionRing(30, .46), -20, -5, 0)]),
  pickles: () => pile([G(gherkin(), -21, -10, -15, 1.05), G(gherkin(), 20, -8, 18, 1.02), G(chip(24, .2), -1, -40, 0), G(chip(25, .1), -29, -12, 0), G(chip(25, .5), 29, -13, 0), G(chip(26, .3), 0, -3, 0)]),
  cheddar: () => pile([G(cheeseStack(), 0, -3, 0, 1.02)]),
  egg: () => pile([G(friedEgg(1, 32), -19, -52, -8), G(friedEgg(4, 32), 17, -46, 8), G(friedEgg(2.2, 37), -3, -13, 0)]),
};
export const CRATES = [['bunBottom', 'bunTop', 'lettuce', 'tomato'], ['onion', 'pickles', 'cheddar', 'egg'], ['ketchup', 'house', 'mustard', 'bbq']];
export const CELL = (col, row) => ({ x: 950 + col * 110.5, y: 560 + row * 154, w: 104, h: 146 });
const PAINT = [{ fill: '#3F95DB', shade: '#1B4A94', glow: '#A8DDF8', dark: '#1B4A94' }, { fill: '#FFF4DE', shade: '#C79A72', glow: '#FFFFFF', dark: '#C79A72' }];

export function crate(food, col, row, blue = (col + row) % 2 === 0) {
  const c = CELL(col, row), X = c.x + 52, Y = c.y + 92, B = Y + 52, p = PAINT[blue ? 0 : 1], F = new Fig({ contour: 2.6 });
  // inside: back board, side boards, dark
  F.part(rpoly([[X - 43, Y - 32, 5], [X + 43, Y - 32, 5], [X + 51, Y + 4, 4], [X - 51, Y + 4, 4]]), { fill: '#5A2F2C', shade: '#1F1022', shadeOp: .8, sx: -6, sy: -12, blur: 6, w: W, detail: dab(rpoly([[X - 40, Y - 32, 2], [X + 40, Y - 32, 2], [X + 41, Y - 24, 2], [X - 41, Y - 24, 2]]), p.fill, .9) });
  let o = String(F) + put([X, Y], FOOD[food](), .95);
  // front: two crooked boards with nails and a rope handle
  const Q = new Fig({ contour: 2.6 }), s = (col * 7 + row * 5) % 3 - 1;
  const board = (y0, y1, k) => rpoly([[X - 52 + k, y0 + s, 5], [X + 52 - k, y0 - s, 5], [X + 51 - k, y1 + s * .6, 5], [X - 51 + k, y1 - s * .6, 5]]);
  Q.part(board(Y + 27, B + 2, 2), { ...p, shadeOp: .7, glowOp: .6, sx: 6, sy: 7, lx: 4, ly: 4, blur: 5, w: W });
  Q.part(board(Y, Y + 27, 0), { ...p, shadeOp: .6, glowOp: .8, sx: 6, sy: 5, lx: 4, ly: 4, blur: 4, w: W, over: line([[X - 44, Y + 6], [X - 10, Y + 5 - s], [X + 30, Y + 5 - s]], 3, { color: '#fff', taper: [.3, .1], opacity: .9 }) + line([[X - 20, Y + 20], [X + 6, Y + 18], [X + 34, Y + 19]], 2, { color: p.dark, opacity: .5 }) });
  Q.raw(line([[X - 34, Y + 40], [X - 8, Y + 42], [X + 18, Y + 40]], 2, { color: p.dark, opacity: .5 }));
  for (const [x, y] of [[X - 43, Y + 14], [X + 43, Y + 14], [X - 42, Y + 40], [X + 42, Y + 40]]) Q.raw(dab(ellipse(x + .8, y + 1, 3.6), INK, .7) + dab(ellipse(x, y, 3), '#FFD67A') + shine(x - .8, y - 1, 1.1, .9));
  o += Q; if (food === 'cheddar') o += put([X, Y], warmSlice(), .96);
  return shadow(rpoly([[X - 48, Y + 20, 8], [X + 58, Y + 16, 8], [X + 62, B + 8, 8], [X - 44, B + 9, 8]]), 5, .55) + o;
}
// ---------- bottles ----------
const SAUCE = {
  ketchup: { fill: '#EE3630', shade: '#8E0F28', glow: '#FF9A84', cap: '#FFF4DE', capS: '#D9A97A', tip: '#C81E2C' }, house: { fill: '#FF9C6B', shade: '#D9512F', glow: '#FFE0BE', cap: '#2F86D6', capS: '#163B86', tip: '#E86E3E' },
  mustard: { fill: '#FFC825', shade: '#D8780C', glow: '#FFF3A0', cap: '#FF6B57', capS: '#A8243F', tip: '#F0A010' }, bbq: { fill: '#74301F', shade: '#260C14', glow: '#D98858', cap: '#FFC43A', capS: '#B8620E', tip: '#4A1812' } };
export function bottle(name) { // origin = foot centre, 132 tall, about 62 wide
  const s = SAUCE[name], F = new Fig({ contour: 3.4, dx: 1.4, dy: 2 });
  F.part(C([[-4, -137], [0, -140], [4, -137], [7, -120], [13, -106, 'c'], [-13, -106, 'c'], [-7, -120]]), { fill: s.fill, shade: s.shade, glow: s.glow, sx: 4, sy: 2, lx: 3, ly: 2, blur: 2, w: W });
  F.part(C([[-29, -92], [-33, -72], [-30, -48], [-34, -20], [-30, 0, 's'], [0, 6], [30, 0, 's'], [34, -20], [30, -48], [33, -72], [29, -92], [16, -100], [-16, -100]]), { fill: s.fill, shade: s.shade, shadeOp: .75, glow: s.glow, glowOp: .85, sx: 11, sy: 8, lx: 6, ly: 5, blur: 6, w: 4.8,
    detail: soft(dab(ellipse(12, -8, 24, 16), s.shade, .4), 6), over: dab(C([[-26, -58], [-27, -76], [-22, -88], [-16, -91], [-18, -76], [-17, -58], [-20, -52]]), '#fff', .92) + shine(-23, -42, 3, 5, 0, .9) });
  F.part(C([[-21, -96, 's'], [-17, -112, 's'], [0, -115], [17, -112, 's'], [21, -96, 's'], [0, -91]]), { fill: s.cap, shade: s.capS, glow: '#FFFFFF', glowOp: .7, sx: 6, sy: 4, lx: 3, ly: 3, blur: 3, w: W, over: [-9, 0, 9].map(x => line([[x * .9, -110], [x * 1.1, -97]], 2.4, { color: s.capS, taper: [.6, .6], opacity: .8 })).join('') });
  // round label with a tiny picture, never words
  const lab = ellipse(1, -36, 22, 21), pic = { house: paw(1, -36, .98, '#17355E'),
    ketchup: dab(C([[-12, -35], [-9, -45], [0, -46], [3, -46], [12, -44], [15, -34], [9, -25], [1, -23], [-7, -25]]), '#EE3630') + dab(C([[1, -44, 's'], [-7, -41, 'c'], [-4, -47], [-8, -51, 'c'], [0, -49], [4, -54, 'c'], [5, -48], [11, -49, 'c'], [7, -44], [9, -40, 'c']]), '#4E9A2E') + shine(-6, -37, 2, 3.4, 20),
    mustard: [0, 72, 144, 216, 288].map(a => `<ellipse cx="1" cy="-46" rx="5.6" ry="7.600" transform="rotate(${a} 1 -36)" fill="#FFC825" stroke="#C9720E" stroke-width="1.6"/>`).join('') + dab(ellipse(1, -36, 4.6), '#C9720E'),
    bbq: dab(C([[-11, -29], [-10, -40], [-3, -47], [0, -55, 's'], [8, -46], [8, -40], [12, -43, 's'], [14, -32], [9, -23], [1, -21], [-7, -23]]), '#FF6B3A') + dab(C([[-4, -28], [-2, -36], [2, -41, 's'], [7, -34], [7, -27], [1, -23]]), '#FFD23C') }[name];
  F.raw('<g transform="translate(0 -9)">' + cel(lab, { fill: '#FFF7E4', shade: '#D9AE74', shadeOp: .6, sx: 4, sy: 4, blur: 3, w: 3.4, detail: pic }) + '</g>');
  return F;
}
function rack() { // one long low rack that carries the four bottles
  const X = [0, 1, 2, 3].map(i => CELL(i, 2).x + 52), y = 976, p = PAINT[1], B = new Fig({ contour: 2.6 }), Q = new Fig({ contour: 2.6 });
  B.part(rpoly([[958, 954, 6], [1378, 954, 6], [1386, 986, 5], [950, 986, 5]]), { fill: '#5A2F2C', shade: '#1F1022', shadeOp: .8, sx: -4, sy: -10, blur: 5, w: W });
  Q.part(rpoly([[949, y, 6], [1386, y - 1, 6], [1383, 1012, 7], [952, 1014, 7]]), { ...p, shadeOp: .7, glowOp: .8, sx: 8, sy: 9, lx: 4, ly: 4, blur: 5, w: W, detail: dab(rpoly([[940, 992], [1396, 991], [1396, 1002], [940, 1003]], 0), '#3F95DB'), over: line([[962, y + 6], [1100, y + 5], [1290, y + 5]], 3, { color: '#fff', taper: [.2, .1] }) });
  for (const x of [962, 1059, 1168, 1277, 1374]) Q.raw(dab(ellipse(x + .8, y + 9, 3.6), INK, .7) + dab(ellipse(x, y + 8, 3), '#FFD67A') + shine(x - .8, y + 7, 1.1, .9));
  return shadow(rpoly([[956, 990, 8], [1394, 984, 8], [1398, 1020, 8], [956, 1024, 8]]), 6, .55) + B + CRATES[2].map((n, i) => `<g transform="translate(${X[i]} 990) rotate(${[-2.5, 1.5, -1, 2.5][i]}) scale(1.1 .85)">${bottle(n)}</g>`).join('') + Q;
}
export function crates() { return CRATES.slice(0, 2).map((r, j) => r.map((f, i) => crate(f, i, j)).join('')).join('') + rack(); }
export { leafy, wheel, wholeTomato, onionRing, wholeOnion, chip, gherkin, cheeseStack, warmSlice, friedEgg, pile, G, PAINT, SAUCE };
