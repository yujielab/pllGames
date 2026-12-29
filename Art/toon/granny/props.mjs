// Tools, patty, fish, mask, snorkel, drops, sea water.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, at, sw, rng, sample } from './ink.mjs';
export const CORAL = '#FF6B57', TEAL = '#1FB5B0', TEAL_S = '#0B6A7C', TEAL_G = '#9FF0E2';
export const STEEL = { fill: '#DCE7F2', shade: '#7389AE', glow: '#fff', glowOp: .9 };
// origin = grip centre, blade points up
export function spatula() {
  const F = new Fig({ contour: 3.4 });
  F.part(tube([[0, 64, 13], [0, 20, 14], [0, -56, 11]]).d, { fill: CORAL, shade: '#B22E33', glow: '#FFC0A8', sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(tube([[0, -52, 7], [2, -90, 6.5], [0, -122, 8]], { cap0: 0, cap1: 0 }).d, { ...STEEL, sx: 3, sy: 3, blur: 1.5, w: 4.6 });
  const b = C([[-36, -118, 's'], [36, -118, 's'], [60, -226, 's'], [0, -236], [-60, -226, 's']]);
  F.part(b, { ...STEEL, sx: 11, sy: 10, blur: 6, w: 5.5, over: [-23, 0, 23].map(x => dab(tube([[x * .82, -146, 5.5], [x * 1.12, -202, 6.5]]).d, INK)).join('') });
  return F;
}
// upright ladle, bowl seen from its open side
export function ladle() {
  const F = new Fig({ contour: 3.4 });
  F.part(tube([[0, 66, 13], [0, 20, 14], [0, -54, 11]]).d, { fill: TEAL, shade: TEAL_S, glow: TEAL_G, sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(tube([[0, -50, 8], [1, -96, 7.5], [0, -134, 9]], { cap0: 0, cap1: 0 }).d, { ...STEEL, sx: 3, sy: 3, blur: 1.5, w: 4.6 });
  F.part(C([[0, -126], [42, -138], [64, -174], [58, -216], [20, -240], [-26, -238], [-58, -212], [-62, -170], [-40, -138]]), { ...STEEL, sx: 12, sy: 12, blur: 6, w: 5.5 });
  F.raw(cel(ellipse(-3, -188, 44, 38), { fill: '#8EA2C4', shade: '#F4F9FF', shadeOp: 0, glow: '#4C5F8A', glowOp: .9, lx: 12, ly: 14, blur: 8, w: 4.4, over: shine(16, -170, 14, 7, -34, .85) }));
  return F;
}
// ladle for tossing: handle comes up from the lower right, bowl level at the end. Origin = grip centre.
export function ladleToss() {
  const F = new Fig({ contour: 3.4 });
  F.part(tube([[26, 58, 13], [0, 0, 14], [-24, -48, 11]]).d, { fill: TEAL, shade: TEAL_S, glow: TEAL_G, sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(tube([[-18, -44, 8], [-24, -92, 7.5], [-14, -142, 8]], { cap0: 0, cap1: .5 }).d, { ...STEEL, sx: 3, sy: 3, blur: 1.5, w: 4.6 });
  const X = -70, Y = -142;
  F.part(C([[X - 62, Y, 's'], [X - 50, Y + 36], [X, Y + 56], [X + 50, Y + 36], [X + 62, Y, 's'], [X, Y - 10]]), { ...STEEL, sx: 13, sy: 13, blur: 7, w: 5.5, over: line([[X - 44, Y + 18], [X - 32, Y + 32], [X - 14, Y + 40]], 8, { color: '#fff', taper: [.2, .2] }) });
  F.part(ellipse(X, Y - 1, 62, 17), { fill: '#8EA2C4', shade: '#DCE7F2', shadeOp: 0, glow: '#4C5F8A', glowOp: .9, lx: 8, ly: 9, blur: 5, w: 4.8 });
  return F;
}
// the ready patty of the kitchen (toon/food/states.mjs, meat('done')): caramel brown, craggy, on golden lace. About 170 wide, seen a little from above
export function patty() {
  const F = new Fig({ contour: 3.8 }), n = 11, lace = [];
  for (let i = 0; i < n; i++) { const a = i / n * Math.PI * 2 + .2, b = a + Math.PI / n; lace.push([Math.cos(a) * (88 + i % 3 * 3), 8 + Math.sin(a) * (47 + i % 2 * 3)], [Math.cos(b) * 80, 8 + Math.sin(b) * 42]); }
  F.part(C(lace), { fill: '#F0A23C', shade: '#A24A1C', glow: '#FFE28C', sx: 5, sy: 6, lx: 5, ly: 5, blur: 3, w: 5 });
  F.part(C([[-74, -8], [-62, -32], [-30, -42], [2, -50], [36, -42], [64, -32], [76, -8], [74, 14], [54, 32], [22, 38], [-12, 41], [-48, 33], [-72, 14]]), { fill: '#8E3C1A', shade: '#3A1210', shadeOp: .8, sx: 7, sy: 8, blur: 5, w: 4.8, over: line([[-64, 14], [-36, 29], [4, 34]], 6, { color: '#F0A04A', taper: [.2, .1] }) });
  F.raw(cel(C([[-68, -10], [-56, -31], [-26, -39], [2, -46], [34, -39], [58, -29], [69, -9], [52, 7], [20, 15], [-18, 15], [-52, 7]]), { fill: '#C4611F', shade: '#641F12', shadeOp: .7, glow: '#FFD070', sx: 9, sy: 8, lx: 9, ly: 8, blur: 6, w: 0,
    detail: [[-34, -12, 17, 6], [6, -22, 16, 5.5], [38, -8, 15, 5.5], [-2, 2, 17, 5.5], [-14, -33, 11, 4], [36, -27, 10, 3.6]].map(([x, y, a, b]) => dab(ellipse(x, y, a, b), '#8A3713') + line([[x - a * .85, y - b * .7], [x, y - b * 1.35], [x + a * .85, y - b * .7]], 4.4, { color: '#FFBE5C', taper: [.2, .2] })).join('') }), line([[-58, -14], [-46, -28], [-24, -36]], 8.5, { color: '#fff', taper: [.3, .3] }), shine(-6, -40, 6, 3.4, -8, .95), line([[30, 26], [52, 17], [64, 4]], 5.5, { color: '#FFDC96', taper: [.2, .2] }));
  return F;
}
export const drop = (x, y, rot = 0, s = 1) => { const d = C([[0, -30, 'c'], [11, -8], [16, 9], [0, 24], [-16, 9], [-11, -8]]);
  return at(x, y, rot, s, `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(d, { fill: '#8FDCF7', shade: '#2F86D6', glow: '#fff', sx: 5, sy: 5, lx: 3, ly: 3, blur: 3, w: 4.2, over: shine(-6, 7, 3.6, 7, 10) })); };
export const juice = (x, y, rot = 0, s = 1) => at(x, y, rot, s, cel(C([[0, -17, 's'], [9, 0], [6, 11], [-6, 11], [-9, 0]]), { fill: '#F7A94A', shade: '#B4541E', sx: 3, sy: 4, blur: 2, w: 4.4 }));
// little fish, about 130 long, nose to the left, origin in the belly. Looks rather pleased.
export function fish() {
  const F = new Fig({ contour: 3.4 }), P = { fill: '#FF8F6B', shade: '#C83A50', glow: '#FFE0B8', glowOp: .85 };
  F.part(C([[42, 0, 's'], [66, -30], [90, -34, 's'], [80, -6], [92, 24, 's'], [66, 20]]), { ...P, fill: '#FFC24A', shade: '#E2701E', sx: 5, sy: 5, blur: 3, w: 4.8 });
  F.part(C([[-14, -30, 's'], [2, -54], [30, -46, 's'], [28, -24]]), { ...P, fill: '#FFC24A', shade: '#E2701E', sx: 4, sy: 4, blur: 3, w: 4.8 });
  F.part(C([[-70, 4], [-56, -22], [-16, -36], [28, -26], [54, -2], [30, 22], [-12, 34], [-52, 26]]), { ...P, sx: 9, sy: 11, blur: 6, w: 5,
    detail: [[4, -40], [28, -40]].map(([x]) => `<path d="M${x} -40Q${x + 16} 0 ${x} 42" stroke="#FFF3DA" stroke-width="10" fill="none"/>`).join('') });
  F.part(C([[-8, 6, 's'], [16, 4], [26, 18, 's'], [8, 24]]), { ...P, fill: '#FFC24A', shade: '#E2701E', sx: 3, sy: 3, blur: 2, w: 4.4, contour: 0 });
  F.raw(cel(ellipse(-34, -8, 15, 17), { fill: '#FFFDF6', w: 4.2 }), dab(ellipse(-37, -7, 7, 9), INK), shine(-39, -11, 2.6, 3.2), line([[-66, 8], [-54, 16], [-40, 13]], 4.6, { taper: [.6, .1] }));
  return F;
}
// diving mask over two eyes: outer frame path + glass path. eyes is markup shown through the glass.
export function mask(outer, glass, col, eyes, shines) {
  const id = uid('mk'), F = new Fig({ contour: 3.4 });
  F.part(outer, { ...col, sx: 9, sy: 10, lx: 7, ly: 7, blur: 5, w: 5 });
  F.raw(`<clipPath id="${id}"><path d="${glass}"/></clipPath><g clip-path="url(#${id})">${eyes}<path d="${glass}" fill="#5FD6EE" opacity=".13"/>${shines}</g><path d="${glass}" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>`);
  return F;
}
export function snorkel(F, sp, col, tip = CORAL) {
  const t = tube(sp, { cap0: 1, cap1: .25 });
  F.part(t.d, { ...col, sx: 7, sy: 5, lx: 5, ly: 5, blur: 4, w: 5, over: `<path d="${t.band(.86, .945, 5)}" fill="${tip}" stroke="${INK}" stroke-width="${sw(3.6)}"/>` });
  const e = t.at(1); return e;
}
// blade held flat under a flying patty. Origin = grip centre, handle rises to the upper right.
export function spatulaToss() {
  const F = new Fig({ contour: 3.4 });
  F.part(tube([[-28, 58, 13], [0, 0, 14], [22, -46, 11]]).d, { fill: CORAL, shade: '#B22E33', glow: '#FFC0A8', sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(tube([[18, -42, 7], [32, -80, 6.5], [46, -112, 8]], { cap0: 0, cap1: 0 }).d, { ...STEEL, sx: 3, sy: 3, blur: 1.5, w: 4.6 });
  F.part(C([[8, -106, 's'], [-10, -148, 's'], [58, -158], [130, -150, 's'], [116, -110, 's'], [64, -100]]), { ...STEEL, sx: 12, sy: 9, blur: 5, w: 5.5, over: [28, 59, 90].map(x => dab(tube([[x, -116, 5.5], [x + (x - 59) * .12, -143, 5.5]]).d, INK)).join('') });
  return F;
}
// ---------- the sea in the window: painted, no ink. Level y, from x0 to x1, down to the ledge at 0; spills over it.
export function sea(w = 330, { seed = 0, bob = 0 } = {}) {   // bob: -1..1, the surface see-saws (second frame of a loop)
  const k = w / 330, v = seed ? 1 : -1, X = p => p.map(([x, y, c]) => c ? [x * k, y, c] : [x * k, y]);
  let T = [[-156, -82], [-143, -102], [-122, -108], [-98, -92], [-66, -76], [-30, -84], [8, -78], [44, -72], [84, -84], [112, -112], [138, -109], [154, -84]]; if (v < 0) T = T.map(([x, y]) => [-x, y]).reverse(); T = X(T.map(([x, y], i) => [x + bob * 3, y + bob * (Math.cos(x / 46) * 7 + (i % 2 ? 4 : -4))]));
  const low = X([[161, -58], [173, -32], [178, -6], [174, 13], [164, 19], [157, 40], [146, 46], [136, 36], [131, 16], [104, 13], [86, 14], [80, 27], [70, 27], [63, 14], [20, 12], [-30, 14], [-70, 13], [-77, 24], [-88, 24], [-94, 14], [-112, 16], [-119, 48], [-131, 58], [-143, 48], [-151, 21], [-168, 15], [-178, -4], [-175, -32], [-163, -58]]);
  const body = C([...T, ...low]), id = uid('sea'), g = uid('g'), off = (dy) => C(T.map(p => [p[0], p[1] + dy]), false), r = rng(seed + 3), foam = [];
  const S = sample(T, false, 3); let t = 0; while (t < S.length) { const p = S[Math.floor(t)], e = Math.abs(p[0] / k) / 150, big = e > .6 ? 1 : 0, q = (big ? 9 : 5) + r() * (big ? 8 : 6); foam.push([p[0] + (r() - .5) * 3, p[1] + (r() - .5) * 4, q]); t += q * (.36 + r() * .2); }
  const li = (p, w, c, o) => line(X(p.map(([x, y]) => [x * v, y])), w, { color: c, opacity: o, taper: [.05, .05] });
  const F = (dx, dy, m, c) => foam.map(([x, y, q]) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${(q * m).toFixed(1)}"${c ? ` fill="${c}"` : ''}/>`).join('');
  return `<defs><linearGradient id="${g}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#7BE6DF" stop-opacity=".72"/><stop offset=".34" stop-color="#35BDCF" stop-opacity=".88"/><stop offset=".66" stop-color="#1D8EC0" stop-opacity=".97"/><stop offset="1" stop-color="#45BFD8"/></linearGradient><clipPath id="${id}"><path d="${body}"/></clipPath></defs>` +
    `<path d="${body}" fill="url(#${g})"/><g clip-path="url(#${id})">` + soft(`<path d="${off(18)}" fill="none" stroke="#D6FAF3" stroke-width="12" opacity=".6"/>`, 4) +
    li([[-146, -44], [-128, -30], [-84, -34], [-52, -54]], 9, '#C9F6F0', .8) + li([[-158, -20], [-120, -8], [-66, -14]], 7, '#A7ECEC', .7) + li([[-40, -44], [2, -34], [48, -42]], 7, '#C9F6F0', .6) + li([[60, -50], [104, -56], [130, -80]], 9, '#C9F6F0', .8) + li([[24, -14], [80, -12], [134, -34]], 8, '#A7ECEC', .7) +
    li([[-60, 3], [-6, 7], [50, 3]], 6, '#EAFBF7', .75) + li([[100, 4], [136, 6], [168, 0]], 5, '#EAFBF7', .75) + `<path d="${tube(X([[-134, 14, 3], [-134, 44, 2]])).d}" fill="#EAFBF7" opacity=".85"/><path d="${tube(X([[143, 10, 2.5], [143, 34, 2]])).d}" fill="#EAFBF7" opacity=".85"/></g>` +
    F(2, 4.5, 1, '#86CFE0') + F(0, 0, 1, '#FFFDF6') + X([[88 * v, -122], [152 * v, -128], [-106 * v, -128], [-156 * v, -118]]).map(([x, y], i) => `<circle cx="${x}" cy="${y}" r="${4.2 - i % 3 * .8}" fill="#FFFDF6"/>`).join('');
}
// hand bell, held in a fist: origin = grip centre, the bell hangs below it, handle knob on top. swing = degrees of the clapper
export function handBell({ swing = 0 } = {}) {
  const F = new Fig({ contour: 3.6 }), B = { fill: '#FFC43A', shade: '#C26A12', glow: '#FFF0A6', shadeOp: .75, glowOp: .85, sx: 13, sy: 9, lx: 9, ly: 7, blur: 7, w: 5.5 };
  F.sub(new Fig({ contour: 3.4 }).part(tube([[0, 150, 6], [0, 186, 6]]).d, { ...B, sx: 2, sy: 2, blur: 1, w: 4.6 }).part(ellipse(0, 192, 15, 15), { ...B, sx: 4, sy: 4, blur: 2, w: 5 }), { x: 0, y: 0, rot: 0, s: 1 }).sub(new Fig(), {});
  const c = new Fig({ contour: 3.4 }); c.part(tube([[0, 0, 6], [0, 52, 6]]).d, { ...B, w: 4.6 }).part(ellipse(0, 60, 16, 16), { ...B, sx: 4, sy: 4, blur: 2, w: 5 });
  const G = new Fig({ contour: 3.6 }); G.sub(c, { x: 0, y: 126, rot: swing });
  G.part(tube([[0, -58, 14], [0, 0, 11], [0, 44, 12]]).d, { fill: '#C9743A', shade: '#7A3712', glow: '#F6B677', sx: 5, sy: 4, blur: 3, w: 5 });
  G.part(C([[-20, 40, 's'], [0, 34], [20, 40, 's'], [34, 62], [40, 100], [52, 128], [70, 146, 's'], [66, 160], [0, 168], [-66, 160], [-70, 146, 's'], [-52, 128], [-40, 100], [-34, 62]]), { ...B, over: line([[-24, 66], [-29, 96], [-38, 120]], 9, { color: '#fff', taper: [.4, .3], opacity: .95 }) + `<path d="M-56 142Q0 156 56 142" fill="none" stroke="#B96A12" stroke-width="${sw(4)}"/>` });
  return G;
}
export function star(x, y, r = 16, rot = 0) { const p = Array.from({ length: 10 }, (_, i) => { const a = (-90 + i * 36) * Math.PI / 180, q = i % 2 ? r * .48 : r; return [Math.cos(a) * q, Math.sin(a) * q, 's']; }), d = C(p);
  return at(x, y, rot, 1, `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(7)}" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(d, { fill: '#FFD23F', shade: '#E98A14', glow: '#FFF6C0', sx: 3, sy: 3, lx: 2, ly: 2, blur: 2, w: 4.4 })); }
