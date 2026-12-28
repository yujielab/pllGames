// Wet things: water drops, small fish, the ladle, the carved fish sign, a floating waterline.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, at, mix, rng, clip, sample } from './toon.mjs';
import { board, cut, screw, chip } from './sign.mjs';
export const STEEL = { fill: '#CFDBE8', shade: '#6F86AE', shadeOp: .75, glow: '#fff', glowOp: .95, sx: 9, sy: 9, lx: 6, ly: 6, blur: 4, w: 5 };
const WAT = { fill: '#8FDCF7', shade: '#3B9FD6', glow: '#fff', sx: 5, sy: 5, lx: 3, ly: 3, blur: 3, w: 4.5 };
export const drop = (x, y, rot = 0, s = 1) => { const d = C([[0, -34, 'c'], [12, -8], [17, 10], [0, 26], [-17, 10], [-12, -8]]); return at(x, y, rot, s, `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(d, { ...WAT, over: shine(-6, 8, 3.5, 7, 10) })); };
// little coral fish, about 130 long, nose to the left, startled
export function littleFish(F, x, y, rot = 0, s = 1, o = {}) {
  const A = new Fig({ contour: 3.6 }), col = { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFC0A8', sx: 7, sy: 8, lx: 6, ly: 6, blur: 5, w: 5, ...o };
  A.part(C([[38, -4], [62, -34, 's'], [84, -36, 's'], [74, -4], [88, 24, 's'], [64, 26, 's']]), col);
  A.part(C([[-14, -30], [4, -52, 's'], [30, -46, 's'], [34, -18]]), col);
  A.part(C([[-66, -2], [-46, -28], [-8, -38], [30, -24], [52, -2], [28, 22], [-10, 32], [-46, 24]]), { ...col, detail: dab(C([[-70, 4], [-30, 14], [20, 12], [60, 0], [40, 40], [-60, 40]]), '#FFD9A8') , over: line([[-16, -26], [-6, -2], [-18, 20]], 4.5, { color: '#B92A3C' }) + line([[8, -10], [16, -2], [8, 6]], 4, { color: '#B92A3C' }) + line([[24, -10], [32, -2], [24, 6]], 4, { color: '#B92A3C' }) });
  A.raw(cel(ellipse(-34, -8, 13, 15), { fill: '#FFFDF6', w: 4 }) + `<circle cx="-36" cy="-7" r="5.6" fill="${INK}"/>`, cel(ellipse(-62, 5, 6, 7), { fill: '#6B1D2E', w: 3.6 }));
  F.sub(A, { x, y, rot, s });
}
// ladle held by the end of its handle, bowl up, hollow side towards us
export function ladleUp(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, 74, 9], [0, -60, 8], [2, -186, 9]]).d, { ...STEEL, sx: 4, sy: 2, blur: 2 });
  S.part(ellipse(0, -262, 88, 84), { ...STEEL, sx: 10, sy: 12, w: 5.5, over: cel(ellipse(2, -260, 68, 63), { fill: '#A9BCD6', shade: '#F3F8FF', shadeOp: 0, glow: '#5F759F', glowOp: .8, lx: 14, ly: 16, blur: 8, w: 4, over: soft(`<ellipse cx="24" cy="-234" rx="32" ry="24" fill="#fff" opacity=".7"/>`, 9) }) + line([[-76, -278], [-62, -314], [-34, -334]], 9, { color: '#fff', taper: [.4, .4] }) });
  F.sub(S, { x, y, rot, s });
}
// ladle standing on its bowl, full of sea water. Origin = bottom of the bowl
export function ladlePuddle(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[74, -92, 10], [84, -200, 9], [86, -330, 9], [74, -372, 9], [48, -372, 8], [40, -344, 7]]).d, { ...STEEL, sx: 4, sy: 2, blur: 2 });
  S.part(C([[-86, -92, 's'], [-80, -44], [-44, -6], [0, 0], [44, -6], [80, -44], [86, -92, 's'], [0, -80]]), { ...STEEL, sx: 14, sy: 12, blur: 7, over: line([[-68, -60], [-56, -34], [-34, -18]], 9, { color: '#fff', taper: [.4, .4] }) });
  S.part(ellipse(0, -93, 87, 22), { ...STEEL, w: 5 });
  S.raw(cel(ellipse(0, -92, 74, 15), { ...WAT, fill: '#5CC9E8', w: 4, over: `<ellipse cx="-12" cy="-94" rx="38" ry="6" fill="none" stroke="#E9FBFF" stroke-width="3.4"/><ellipse cx="-12" cy="-94" rx="15" ry="2.4" fill="none" stroke="#E9FBFF" stroke-width="3"/>` }));
  F.sub(S, { x, y, rot, s });
}
// Carved fish sign, lying on the water, nose to the left, 700 wide; top face about y -130..-20, water line at y = 0
export function fishSign(F) {
  const T = { fill: '#23B0B8', shade: '#0E6C84', glow: '#A6F0E6', sx: 10, sy: 12, blur: 8, lx: 8, ly: 8 }, K = ['#0E6A80', '#A5F0EA'];
  const scale = (x, y, r = 24) => cut([[x + 6, y - r * .62], [x - r * .5, y - r * .3], [x - r * .55, y + r * .25], [x + 6, y + r * .6]], 4.2, ...K);
  board(F, [[-430, -84], [-396, -122], [-300, -150], [-160, -158], [60, -148], [200, -128], [258, -112, 's'], [292, -168], [344, -222], [386, -232, 's'], [376, -170], [358, -112], [384, -60], [406, -14, 's'], [350, -20], [292, -50], [254, -76, 's'], [180, -44], [40, -18], [-140, -10], [-300, -24], [-398, -52]], { ...T,
    over: dab(C([[-440, -66], [-330, -46], [-160, -34], [40, -40], [190, -66], [268, -92], [240, 40], [-380, 40]]), '#FFF1D4') + cut([[-420, -66], [-320, -47], [-150, -35], [40, -41], [180, -63], [254, -90]], 5, ...K) +
      cut([[-256, -146], [-232, -98], [-246, -44]], 7, ...K) + [[196, -104, 22], [240, -100, 20], [160, -82, 22], [-196, -110], [-196, -72]].map(q => scale(...q)).join('') +
      cut([[272, -112], [312, -158], [356, -206]], 5.5, ...K) + cut([[278, -100], [310, -116], [342, -130]], 5.5, ...K) + cut([[278, -86], [314, -76], [346, -72]], 5.5, ...K) + cut([[272, -74], [312, -46], [360, -30]], 5.5, ...K) + chip(-352, -112, 8, 3) + chip(226, -116, 7, 9) + cut([[-280, -28], [-180, -22], [-60, -24]], 3.4, '#C9955C', '#fff') }, { dx: 4, dy: 44 });
  F.raw(cel(ellipse(-330, -98, 32, 23), { fill: '#FFFDF6', shade: '#B9A7C4', sx: 4, sy: 4, blur: 2, w: 5 }) + `<ellipse cx="-336" cy="-97" rx="14" ry="12" fill="${INK}"/><circle cx="-341" cy="-102" r="4.4" fill="#fff"/>` + cut([[-424, -78], [-398, -70], [-376, -76]], 6, ...K));
  F.raw(screw(-206, -142, 7), screw(236, -104, 6, 1.4));
}
// The water in front of a floating thing: turquoise body with a foaming collar. Colours match the painted sea.
export function floatLine(w, { y = 0, h = 60, seed = 3, color = '#46AFBE' } = {}) {
  const r = rng(seed), top = [], n = 13; for (let i = 0; i <= n; i++) top.push([-w / 2 + w * i / n, y + (i % 2 ? -8 : 5) + (r() - .5) * 5 - 10 * Math.sin(i / n * Math.PI)]);
  const body = C([...top.map((p, i) => i === 0 || i === n ? [...p, 'c'] : p), [w * .5, y + h * 2, 'c'], [-w * .5, y + h * 2, 'c']]), id = 'fl' + seed + Math.round(w);
  // the mask lets the water melt into the painted sea on both sides and below
  return `<radialGradient id="${id}g"><stop offset="0" stop-color="#fff"/><stop offset=".72" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="${-w}" y="${y - 60}" width="${2 * w}" height="${h * 4}"><ellipse cx="0" cy="${y - 4}" rx="${w * .54}" ry="${h * 1.25}" fill="url(#${id}g)"/></mask><g mask="url(#${id})"><path d="${body}" fill="${color}"/></g>` +
    line(top, 17, { color: '#FFFDF6', taper: [0, 0] }) + line(top.map(([a, b]) => [a * .96, b + 9]), 6, { color: '#A9E6E6', taper: [0, 0], opacity: .8 }) + [[-.44, -.16, 26, 8], [.08, .4, 30, 8], [-.24, .06, 46, 7], [.16, .34, 54, 5]].map(([a, b, d, k]) => line([[w * a, y + d - 4], [w * (a + b) / 2, y + d + 3], [w * b, y + d - 5]], k, { color: '#F4FCF7', opacity: .9 })).join('');
}
// everything below the water line is hidden
export const sunk = (y, body) => clip(`M-2000 -3000H2000V${y}H-2000Z`, `${body}`);
// Cuven's own roof sign, afloat: a carved wooden burger, lettuce at the water line, bun on top. About 740 wide, seat at y = -128
export function burgerSign(F) {
  const bun = { fill: '#F2A33C', shade: '#B8501C', glow: '#FFDF8E', sx: 12, sy: 10, blur: 8, lx: 8, ly: 7 }, bc = ['#B2541B', '#FFD88C'];
  const seed = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), p = [[-13, 0, 's'], [0, 8], [12, 4], [12, -4], [0, -8]].map(([u, v, t]) => [x + u * c - v * s, y + u * s + v * c, t]); return dab(C(p.map(q => [q[0] + 2, q[1] + 3, q[2]])), '#9A4516') + cel(C(p), { fill: '#FFF2CC', shade: '#DBA052', sx: 1.5, sy: 2, blur: 1, w: 3.2, line: '#7A3712' }); };
  const L = [], N = 8; for (let i = 0; i < N; i++) { const x0 = 366 - i * 732 / N, x1 = 366 - (i + 1) * 732 / N, m = (x0 + x1) / 2; L.push([x0, 2, 's'], [m + 26, 40 + (i % 2) * 6], [m - 26, 40 + (i % 2) * 6]); }
  board(F, [[-366, -6, 's'], [-350, -44, 's'], [0, -50], [350, -44, 's'], ...L], { fill: '#6DBE45', shade: '#2B8038', glow: '#CDEB84', sx: 8, sy: 8, over: Array.from({ length: N - 1 }, (_, i) => { const x = 366 - (i + 1) * 732 / N; return cut([[x, 0], [x - Math.sign(x) * 5, -16], [x - Math.sign(x) * 12, -34]], 4.4, '#2A7336', '#C6EA86'); }).join('') });
  board(F, [[-326, -74, 's'], [0, -80], [326, -74, 's'], [344, -52], [326, -28, 's'], [0, -20], [-326, -28, 's'], [-344, -52]], { fill: '#F2453A', shade: '#A5152F', glow: '#FF9C82', over: cut([[-290, -38], [-170, -34], [-40, -36]], 4, '#A8182F', '#FF9A84') + cut([[150, -40], [230, -38], [300, -42]], 4, '#A8182F', '#FF9A84') });
  board(F, [[-330, -120, 's'], [0, -128], [332, -120, 's'], [350, -92], [326, -62, 's'], [0, -52], [-326, -62, 's'], [-350, -92]], { ...bun, over: cut([[-320, -90], [-210, -80], [-100, -86]], 4.6, ...bc) + cut([[180, -72], [250, -74], [316, -84]], 4.4, ...bc) + cut([[-60, -68], [40, -66], [130, -70]], 4.4, ...bc) + seed(-250, -74, .9) + seed(-150, -102, 1.5) + seed(262, -98, 1.9) + seed(-60, -88, 1.1) + seed(210, -88, .6) + seed(60, -96, 2.2) });
  board(F, [[-296, -124, 's'], [-262, -160], [-170, -176], [0, -182], [180, -176], [268, -158], [304, -124, 's'], [0, -114]], { ...bun, over: cut([[-250, -140], [-170, -150], [-90, -150]], 4.6, ...bc) + cut([[140, -146], [210, -142], [266, -132]], 4.4, ...bc) + seed(-206, -142, .7) + seed(236, -146, 2) + seed(-262, -138, 1.4) + line([[-262, -142], [-226, -158], [-176, -166]], 9, { color: '#fff', taper: [.3, .2], opacity: .9 }) });
  F.raw(screw(-300, -98, 7), screw(300, -98, 7, 1.4));
}
export function starfish(F, x, y, rot, s = 1) {
  const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 24 : 58; p.push([Math.cos(a) * r, Math.sin(a) * r]); }
  const A = new Fig({ contour: 3.6 }); A.part(C(p, true, .3), { fill: '#FF9A5C', shade: '#C9482E', glow: '#FFDCA0', sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.6, over: [[0, -34], [30, -10], [-30, -10], [18, 26], [-18, 26]].map(q => `<circle cx="${q[0]}" cy="${q[1]}" r="3.4" fill="#C9482E" opacity=".7"/>`).join('') });
  A.raw([[-9, -6], [9, -6]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="4.4" ry="6.4" fill="${INK}"/>`).join('') + line([[-9, 8], [0, 14], [9, 8]], 4, { taper: [.5, .5] })); F.sub(A, { x, y, rot, s });
}
