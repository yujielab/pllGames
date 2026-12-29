// (copy of rivals/props.mjs) Tools, patty, fish, mask, snorkel, drops, sea water.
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
// The patty of the kitchen, caramel brown with a golden, crisp skirt (toon/food/states.mjs, "done") in few big shapes. rot = how far the drawing gets turned afterwards: the light stays where it is.
export function patty(rot = 0) {
  const F = new Fig({ contour: 3.8 }), a = -rot * Math.PI / 180, L = (x, y) => [x * Math.cos(a) - y * Math.sin(a), x * Math.sin(a) + y * Math.cos(a)], lit = (sx, sy, lx = sx, ly = sy) => { const p = L(sx, sy), q = L(lx, ly); return { sx: p[0], sy: p[1], lx: q[0], ly: q[1] }; };
  const wave = (cx, cy, rx, ry, n, amp, ph = 0) => C(Array.from({ length: n * 2 }, (_, i) => { const t = (i + ph) / (n * 2) * Math.PI * 2, k = 1 + (i % 2 ? -amp : amp) * (.8 + .4 * Math.sin(i * 2.3)); return [cx + Math.cos(t) * rx * k, cy + Math.sin(t) * ry * k]; }));
  F.part(wave(0, 15, 88, 41, 11, .055), { fill: '#F0A03A', shade: '#A2481A', glow: '#FFE79A', ...lit(5, 6), blur: 4, w: 5 });
  F.part(C([[-75, -30], [-79, -6], [-74, 14], [-46, 34], [-6, 42], [36, 38], [69, 23], [80, 2], [76, -30], [40, -44], [-36, -44]]), { fill: '#99441D', shade: '#3E1410', shadeOp: .75, ...lit(7, 8), blur: 5, w: 5.2, over: rot ? '' : line([[-68, 8], [-42, 25], [-10, 31], [22, 30]], 5, { color: '#EE9B45', taper: [.3, .2] }) });
  // dark crust in islands, every one with a golden upper edge
  const isle = p => dab(C(p), '#7C2F10') + line(p.slice(0, 4).map(([x, y]) => [x, y - 1.5]), 4.6, { color: '#FFC05E', taper: [.4, .4] });
  const v = Math.abs(rot % 180) > 90 ? [[-34, 10], [-8, 16], [22, 11]] : [[-60, -20], [-52, -35], [-26, -45]];
  F.raw(cel(wave(1, -17, 77, 35, 9, .035, .6), { fill: '#CC6A24', shade: '#6E2412', shadeOp: .6, glow: '#FFCB66', glowOp: .85, ...lit(9, 8, 8, 7), blur: 7, w: 4,
    detail: [[[-52, 0], [-42, -9], [-28, -7], [-16, 0], [-22, 8], [-36, 6], [-44, 10]], [[-22, -26], [-8, -36], [8, -31], [24, -34], [28, -24], [10, -20], [-6, -24], [-14, -18]], [[26, -12], [38, -22], [52, -20], [62, -10], [52, -3], [40, -7], [32, -2]], [[-10, 2], [2, -9], [14, -7], [30, 0], [22, 10], [8, 7], [-2, 11]]].map(isle).join(''),
    over: line(v, 13, { color: '#fff', taper: [.35, .25] }) + (rot ? '' : shine(-9, -47, 7, 3.2, -4)) + [[-14, -10, 5.5], [44, 4, 5], [12, -14, 4]].map(([x, y, r]) => dab(ellipse(x, y, r, r * .85), '#FFD58C') + dab(ellipse(x - r * .3, y - r * .3, r * .4), '#fff')).join('') }));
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
export function sea(w = 330, { seed = 0, sway = 0 } = {}) {   // sway: how far the surface tips to the right, drips grow with it
  const k = w / 330, v = seed ? 1 : -1, X = p => p.map(([x, y, c]) => c ? [x * k, y, c] : [x * k, y]);
  let T = [[-156, -82], [-143, -102], [-122, -108], [-98, -92], [-66, -76], [-30, -84], [8, -78], [44, -72], [84, -84], [112, -112], [138, -109], [154, -84]]; if (v < 0) T = T.map(([x, y]) => [-x, y]).reverse(); T = T.map(([x, y]) => [x, y + sway * x / 150 * 9 + Math.abs(sway) * Math.cos(x / 40) * 5]); T = X(T);
  const low = X([[161, -58], [173, -32], [178, -6], [174, 13], [164, 19], [157, 40 - sway * 6], [146, 46 - sway * 8], [136, 36 - sway * 6], [131, 16], [104, 13], [86, 14], [80, 27], [70, 27], [63, 14], [20, 12], [-30, 14], [-70, 13], [-77, 24], [-88, 24], [-94, 14], [-112, 16], [-119, 48 + sway * 8], [-131, 58 + sway * 10], [-143, 48 + sway * 8], [-151, 21], [-168, 15], [-178, -4], [-175, -32], [-163, -58]]);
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

// town crier's hand bell, origin = grip centre, bell flung upwards and seen a little from its open side
export function handBell() {
  const F = new Fig({ contour: 3.4 }), B = { fill: '#FFC93C', shade: '#C2700F', glow: '#FFF6B8', glowOp: .9 };
  F.part(tube([[0, 62, 15], [0, 40, 12], [0, 8, 14], [0, -52, 10]]).d, { fill: CORAL, shade: '#B22E33', glow: '#FFC0A8', sx: 5, sy: 5, blur: 3, w: 5 });
  F.part(C([[-15, -58, 's'], [0, -52], [15, -58, 's'], [38, -76], [46, -120], [58, -158], [82, -182, 's'], [0, -200], [-82, -182, 's'], [-58, -158], [-46, -120], [-38, -76]]), { ...B, sx: 16, sy: 12, blur: 7, lx: 8, ly: 6, w: 5.5, over: line([[-30, -84], [-36, -118], [-50, -154]], 11, { color: '#fff', taper: [.2, .2] }) + line([[-44, -118], [0, -110], [46, -118]], 4, { color: '#B4660C', taper: [.4, .4] }) });
  F.part(ellipse(0, -186, 86, 25), { ...B, sx: 6, sy: 6, blur: 3, w: 5.5 });
  F.raw(cel(ellipse(0, -186, 66, 16), { fill: '#7A3F12', shade: '#3E1C0A', sx: 0, sy: -8, blur: 5, w: 4.4 }));
  F.part(ellipse(24, -198, 19, 19), { fill: '#E9A72A', shade: '#8A4A10', glow: '#FFF0A8', sx: 5, sy: 5, blur: 3, lx: 4, ly: 4, w: 4.8, over: shine(17, -205, 5, 4, -20) });
  return F;
}
