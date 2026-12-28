// food.js: the food as solids. x right, y up, z towards the viewer; sizes and colours from toon/counter/layers.mjs, meat.mjs, hot.mjs.
import { surf, lathe, part, group, put, art, curve, ball, pipe, warp, THREE } from './engine.js';
import { rng, scatter, line, dab, shine, ellipse, soft, C } from '../../lib/toon.mjs';
import { rim, mince, fleck } from '../../toon/counter/meat.mjs';
import { BUN, LEAF, TOM, CHZ, MEAT } from '../../toon/counter/foodparts.mjs';
export const TAU = Math.PI * 2, D = Math.PI / 180;
// plump lobes around a circle: 0 in the notches, 1 on the lobes
export function lobes(n, seed, irr = .8) { const r = rng(seed), w = Array.from({ length: n }, () => 1 + (r() - .5) * irr), h = w.map(() => .55 + r() * .45), tot = w.reduce((a, b) => a + b), e = [0]; w.forEach(v => e.push(e[e.length - 1] + v / tot * TAU));
  return a => { a = ((a % TAU) + TAU) % TAU; let i = 0; while (i < n - 1 && a > e[i + 1]) i++; const t = (a - e[i]) / (e[i + 1] - e[i]); return h[i] * Math.pow(Math.sin(Math.PI * t), .55); }; }
const mixc = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), H = c => [1, 3, 5].map(i => parseInt(c.slice(i, i + 2), 16) / 255), sst = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const over = (c, base) => { const a = H(c), b = H(base); return a.map((v, i) => v / b[i]); };

// ---------- buns ----------
const SEEDS = (list, prof, L = 11.5, W = 7.4) => list.map(([az, t, tw]) => { const e = .01, p = prof(t), q = prof(Math.min(1, t + e)), a = az * D, n = new THREE.Vector3(-(q[1] - p[1]), q[0] - p[0], 0).normalize(); if (n.y < 0 && t < .5) n.negate();
  const g = warp(ball(1, 1, 1, 56), ([x, y, z]) => [x * L * .95, y * 3.6, z * W * (x > 0 ? 1 - .62 * x * x : 1)]), m = part(g, { fill: '#FFF0C4', shade: '#E2A24A', shadeOp: .9, mat: .8, ink: '#8A3A12', w: 2.8, pri: 2, flat: true, glow: '#FFFFFF', glowOp: .5, contact: 0 });
  const G = new THREE.Group(), h = new THREE.Group(); h.add(m); m.rotation.y = tw * D; const N = new THREE.Vector3(n.x * Math.cos(a), n.y, n.x * Math.sin(a)); h.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), N); h.position.set(p[0] * Math.cos(a), p[1], p[0] * Math.sin(a)).addScaledVector(N, -.9); G.add(h); return G; });
const cutArt = () => art('cut', 260, 260, () => dab(ellipse(0, 0, 130, 130), '#C9742B') + dab(ellipse(0, 0, 108, 108), '#FFEFC9') + soft(dab(ellipse(-14, -14, 74, 74), '#FFFBEA'), 9) + scatter({ x: -96, y: -96, w: 192, h: 192, count: 24, min: 30, seed: 4, inside: (x, y) => Math.hypot(x, y) < 96 }).map(([x, y, k]) => `<ellipse cx="${x}" cy="${y}" rx="${4 + k * 3}" ry="${3 + k * 2.4}" transform="rotate(${k * 180} ${x} ${y})" fill="#EDBE74"/>`).join(''));
export const DOME = [[0, 95], [32, 94], [64, 87], [92, 72], [111, 50], [122, 25], [124, 6], [120, -6], [112, -13]];
export async function bunTop({ seeds = true } = {}) {
  const prof = curve(DOME), P = { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, sx: 14, sy: 13, lx: 9, ly: 9, blur: 9, mat: .45, w: 5.2, g: 'bun', even: 9, shines: [{ t: 'rim', a0: 122, a1: 182, d: 16, th: 6.6, full: 40 }, { t: 'rim', a0: 103, a1: 114, d: 15, th: 4, full: 40 }] };
  const tint = p => { let c = [1, 1, 1]; c = mixc(c, over('#DE7A22', BUN.f), .8 * sst(48, 84, p[1])); return mixc(c, over('#FFE2A0', BUN.f), sst(10, -10, p[1])); };
  const list = [[90, .62, 100], [32, .52, -80], [150, .5, 60], [62, .34, 75], [118, .36, 115], [80, .1, 20], [205, .56, 20], [262, .6, 80], [318, .55, 130], [235, .34, 60], [292, .32, 100], [350, .32, 50], [178, .28, 150], [20, .7, 90], [135, .71, 70], [285, .72, 90]];
  return group(part(lathe(DOME, { nv: 60, tint }), P), part(lathe([[112, -13], [104, -15], [60, -15], [0, -15]], { nv: 20 }), { fill: '#FFEFC9', tex: await cutArt(), proj: 'xzb', shade: '#D98A3A', shadeOp: .55, glow: '#FFFFFF', glowOp: .5, sx: 9, sy: 8, blur: 8, mat: 0, w: 3.4, g: 'cut' }), seeds ? SEEDS(list, prof) : []);
}
export async function bunBottom() {
  const pr = [[108, 38], [116, 35], [122, 24], [123, 12], [117, -2], [100, -9], [60, -11], [0, -11]], tint = p => mixc([1, 1, 1], over('#D9701F', BUN.f), .6 * sst(14, -10, p[1]));
  return group(part(lathe(pr, { nv: 40, tint }), { fill: BUN.f, shade: BUN.s, shadeOp: .7, glow: BUN.g, glowOp: .85, sx: 13, sy: 14, lx: 8, ly: 7, blur: 8, mat: .35, shines: [{ t: 'rim', a0: 196, a1: 238, d: 13, th: 4, c: '#FFF6D2' }, { t: 'rim', a0: 243, a1: 250, d: 13, th: 2.6 }] }),
    part(lathe([[0, 38], [60, 38], [108, 38]], { nv: 10 }), { fill: '#FFEFC9', tex: await cutArt(), proj: 'xz', shade: '#D98A3A', shadeOp: .5, mat: 0, w: 3.4 }));
}

// ---------- patties ----------
const NOFIL = m => m;
const rawArt = () => art('raw', 170, 170, () => { const pts = scatter({ x: -78, y: -78, w: 156, h: 156, count: 60, min: 17, seed: 5, inside: (x, y) => Math.hypot(x, y) < 68 }), f = scatter({ x: -70, y: -70, w: 140, h: 140, count: 9, min: 36, seed: 9, inside: (x, y) => Math.hypot(x, y) < 60 }), bd = scatter({ x: -70, y: -70, w: 140, h: 140, count: 6, min: 44, seed: 21, inside: (x, y) => Math.hypot(x, y) < 58 });
  return soft(`<circle r="78" fill="none" stroke="#B8674A" stroke-width="20" opacity=".8"/>`, 5) + `<g transform="scale(1 1.25)">` + mince(pts.map(([x, y, k]) => [x, y / 1.25, k * 6.3, .85 + k * .4]), { dark: '#C0374A', light: '#F98A82', w: 9.5 }) + '</g>' + fleck(f.map(([x, y, k]) => [x, y, 6 + k * 2, 6, k * 90])) + bd.map(([x, y, k]) => dab(ellipse(x + 1, y + 3, 7, 8.5), '#8E1836', .5) + dab(ellipse(x, y, 6.5, 8), '#FF9C80') + dab(ellipse(x - 2, y - 3, 2.6, 3), '#fff')).join(''); });
// browned face: dark islands with a lit edge and beads of fat. sy stretches the marks for flat views, flip = lit edge on the other side
export const crustArt = (key, R, { base, lit, bead, seed = 17, sy = 1.5, flip = 1, n = 34, op = 1 }) => art('crust' + key, R * 2 + 20, R * 2 + 20, () => { const pts = scatter({ x: -R, y: -R, w: 2 * R, h: 2 * R, count: n, min: R * .3, seed, inside: (x, y) => Math.hypot(x, y) < R * .84 }), q = scatter({ x: -R, y: -R, w: 2 * R, h: 2 * R, count: 7, min: R * .5, seed: seed + 4, inside: (x, y) => Math.hypot(x, y) < R * .74 }), z = R / 75;
  return `<g transform="scale(1 ${flip})">` + pts.map(([x, y, k], i) => { const a = (9 + k * 9) * z, b = (5 + k * 4) * sy * z; return dab(C(rim({ cx: x, cy: y, rx: a, ry: b, n: 5, amp: 3.4 * z, seed: seed + i, irr: 1.2 })), base) + line([[x - a * .75, y - b * .75], [x, y - b * 1.3], [x + a * .75, y - b * .7]], 4.2 * z, { color: lit, opacity: .95 * op }); }).join('') + (bead ? q.map(([x, y, k]) => dab(ellipse(x + 1, y + 3, 7.5, 5.4 * sy), '#2A0D12', .5) + dab(ellipse(x, y, 7, 5 * sy), bead) + dab(ellipse(x - 2.4, y - 2.5, 2.8, 2 * sy), '#fff')).join('') : '') + '</g>'; });
// the patty on the griddle: raw = up, crust = down. t 0..1: how far the crisp lace hangs over the raw side; bend = floppy curl
export async function griddlePatty({ droop = 0, bend = 0 } = {}) {
  const lb = lobes(14, 12, .7), lc = lobes(20, 24, 1), Rb = a => 73 + 4 * lb(a), bnd = ([x, y, z]) => [x, y + bend * ((x * x + z * z) / 7000), z];
  const side = surf(160, 14, (u, v) => { const a = u * TAU, b = (v - .5) * Math.PI, r = Rb(a) + 4 * Math.cos(b), y = -Math.sin(b) * 11; return bnd([Math.cos(a) * r, y, Math.sin(a) * r]); }, { tint: (p, u, v) => mixc([1, 1, 1], over('#B5573F', '#E8696A'), sst(.35, .85, v)) });
  const face = s => surf(160, 16, (u, v) => { const a = u * TAU, r = (Rb(a) + (s < 0 ? 1 : 0)) * v; return bnd([Math.cos(a) * r, s * (11 + 3 * (1 - v * v)), Math.sin(a) * r]); });
  const lace = (o, d) => surf(320, 14, (u, v) => { const a = u * TAU, R = 82 + 13 * lc(a), r = 62 + (R - 62) * v, t = (r - 74) / 21; return bnd([Math.cos(a) * r, -9 + o * (1 - v * v * .4) + (t > 0 ? droop * t * t * 9 + 2.4 * Math.sin(a * 9 + 1) * t * (droop ? .6 : .5) : 0), Math.sin(a) * r]); });
  const lt = await art('laceA', 220, 220, () => { const r = rng(64); return Array.from({ length: 34 }, (_, i) => { const a = i / 34 * TAU + r() * .15, k = 80 + r() * 9, q = 2.4 + r() * 2.2; return dab(ellipse(Math.cos(a) * k, Math.sin(a) * k, q, q * 1.2), '#9A431C', .75); }).join(''); });
  const G = { g: 'lace', sx: 3, sy: 4, lx: 4, ly: 4, blur: 3, w: 4, mat: .3, crease: 3 };
  return group(part(side, { fill: '#E8696A', shade: '#8E1836', shadeOp: .75, glow: '#FFC0B0', sx: 8, sy: 5, blur: 4, mat: .4, w: 4.6 }),
    part(face(1), { fill: '#EE6467', tex: await rawArt(), shade: '#A32444', shadeOp: .65, glow: '#FFC0B0', glowOp: .75, sx: 11, sy: 9, lx: 8, ly: 6, blur: 7, mat: .1, w: 3.6, shines: [{ t: 'rim', a0: 118, a1: 168, d: 9.5, th: 3 }, { t: 'rim', a0: 106, a1: 113, d: 9.5, th: 2.2 }] }),
    part(face(-1), { fill: '#8A3B1A', tex: await crustArt('g', 77, { base: '#4E1D12', lit: '#D07A30', bead: '#F0A35A', flip: 1, n: 24 }), proj: 'xzb', shade: '#260B0E', shadeOp: .75, glow: '#F09A46', glowOp: .75, sx: 10, sy: 8, lx: 8, ly: 6, blur: 7, mat: .1, w: 3.4, shines: [{ t: 'rim', a0: 118, a1: 172, d: 10, th: 4.4 }, { t: 'rim', a0: 104, a1: 113, d: 9, th: 2.6 }] }),
    part(lace(1.2), { ...G, fill: '#E9A24B', tex: lt, shade: '#9A431C', shadeOp: .8, glow: '#FFE3A0', glowOp: .85 }), part(lace(-1.2), { ...G, fill: '#B9591F', tex: await art('laceB', 220, 220, () => { const r = rng(50); return Array.from({ length: 30 }, (_, i) => { const a = i / 30 * TAU + r() * .15, k = 80 + r() * 9, q = 2.4 + r() * 2.2; return dab(ellipse(Math.cos(a) * k, Math.sin(a) * k, q, q * 1.2), '#4A1810', .7); }).join(''); }), proj: 'xzb', shade: '#34100F', shadeOp: .8, glow: '#FFB34C', glowOp: .85 }));
}

// ---------- toppings: y = 0 is the base plane of the 2D layer, so a flat topping swaps with its drawing ----------
// a melted or draped slab: R(a) outline, L(a) how far the edge hangs, th thickness, bulge(a) pushes the hanging part outwards
export function drape({ R, L, bulge = () => 0, th = 7, y = 0, bend = () => 0, nu = 360, nv = 46, tint, uv }) {
  return surf(nu, nv, (u, v) => { const a = u * TAU, r = R(a), l = L(a), b = bulge(a); let q, h; const c = 6;
    if (v < .3) { q = (v / .3) * (r - c); h = 0; } else if (v < .42) { const t = (v - .3) / .12 * Math.PI / 2; q = r - c + Math.sin(t) * c; h = -c + Math.cos(t) * c; }
    else if (v < .66) { const t = (v - .42) / .24; h = -c - t * (l - c); q = r + b * Math.sin(Math.min(1, t * 1.15) * Math.PI / 2); }
    else if (v < .8) { const t = (v - .66) / .14 * Math.PI, w = th / 2 + b * .35; q = r + b - w + Math.cos(t) * w; h = -l - Math.sin(t) * w * .9; }
    else { const t = (v - .8) / .2; q = t < .5 ? r + b - th - b * .7 * 1 - (b * .3) * (t * 2) : (r - th) * (2 - 2 * t); h = t < .5 ? -l * (1 - 2 * t) - th * 2 * t : -th; }
    const x = Math.cos(a) * q, z = Math.sin(a) * q; return [x, y + h + bend(x, z), z]; }, { tint, uv });
}
const U = x => x * x >= 1 ? 0 : Math.pow(1 - Math.pow(Math.abs(x), 2.6), .6), wrap = a => Math.atan2(Math.sin(a), Math.cos(a));
const drips = (list, k = 1) => ({ L: a => list.reduce((s, [d, w, l]) => { const x = wrap(a - d * D) / (w * D); return s + k * l * (U(x) * .8 + .2 * Math.exp(-(x * x) / 3.2)); }, 0), B: a => list.reduce((s, [d, w, l]) => Math.max(s, U(wrap(a - d * D) / (w * D)) * Math.min(1, l * k / 26)), 0) });
export const flutter = (amp, ph = 0) => (x, z) => { const r = Math.min(1.2, Math.hypot(x, z) / 120), a = Math.atan2(z, x); return amp * r * r * (Math.cos(2 * a + ph) * .8 + x / 150); };
const squarish = (r, n = 3.2, rot = 0) => a => r / Math.pow(Math.pow(Math.abs(Math.cos(a - rot)), n) + Math.pow(Math.abs(Math.sin(a - rot)), n), 1 / n);
export const FALLDRIPS = [[125, 10.5, 40], [71, 10, 57], [38, 7.5, 22], [200, 10, 26], [255, 10, 34], [310, 9, 20]];
const gloss = (list, k) => art('gloss' + JSON.stringify(list) + k.toFixed(2), 741, 60, () => list.map(([d, w, l]) => { if (l * k < 14) return ''; const x = ((d / 360 + 1) % 1 - .5) * 741 + w * 1.0, z = Math.min(8, w * .8), y = 30 - 60 * 6 / (l * k + 8); return line([[x + 1, -y * .62], [x + 1.5, 0], [x - 1.5, y * .62]], z, { color: '#fff', taper: [.5, .5] }); }).join(''));
export async function cheese({ list = FALLDRIPS, melt = 1, R = squarish(112, 3.6, 22 * D), base = 11, bend = () => 0, y = 13, rot = 0, th = 7 } = {}) {
  const d = drips(list, melt); return part(drape({ uv: (u, v) => [u, 1 - Math.max(0, Math.min(1, (v - .42) / .24))], R, L: a => base + d.L(a), bulge: a => 8 * d.B(a), th, y, bend, tint: (p, u, v) => mixc(over('#FFE273', CHZ.f), [1, 1, 1], sst(.18, .36, v)) }), { fill: CHZ.f, tex: await gloss(list, melt), proj: 'uv', shade: CHZ.s, shadeOp: .75, glow: CHZ.g, glowOp: .9, sx: 5, sy: 8, lx: 5, ly: 5, blur: 4.5, mat: .5, w: 4.8, crease: 4, jump: 5, shines: [{ t: 'rim', a0: 135, a1: 168, d: 8, th: 2.4, full: 20 }] });
}
// frilled lettuce: one sheet that rolls over the edge and hangs in plump waves. uv drawing: x = angle, y = way from the middle
export async function lettuce({ seed = 5, n = 15, R = 108, drop = 27, amp = 7, y = 14, flap = () => 0, key = '', dark = false, lift = 0 } = {}) {
  const r = rng(seed), w = Array.from({ length: n }, (_, i) => (i % 2 ? .7 : 1.3) * (.7 + r() * .6)), tot = w.reduce((a, b) => a + b), e = [0], h = w.map(v => (v > .9 ? 1 : .7) * (.85 + r() * .25)); w.forEach(v => e.push(e[e.length - 1] + v / tot)); const len = R + 14 + drop + 6;
  const wave = u => { let i = 0; while (i < n - 1 && u > e[i + 1]) i++; const t = (u - e[i]) / (e[i + 1] - e[i]); return [i, t, h[i] * Math.pow(Math.sin(Math.PI * t), .72)]; };
  const g = surf(720, 40, (u, v) => { const a = u * TAU, [i, t, L] = wave(u), k = Math.round(3 + w[i] * 1.6), cr = Math.pow(Math.abs(Math.sin(Math.PI * t * k)), .55), D1 = drop * (.16 + .95 * L) + 4.6 * cr, s = v * (R + 10 + D1), puff = amp * (L - .45);
    let q, hh; if (s < R) { q = s; hh = 2.5 * Math.sin(5 * a + seed) * (s / R) ** 2; } else { const m = s - R, c = 10, z = Math.min(1, m / c), f = Math.max(0, m - c) / D1; q = R + Math.sin(z * Math.PI / 2) * 7 + puff * Math.min(1, m / 18) + f * 5 + lift * f * f * 14; hh = 2.5 * Math.sin(5 * a + seed) - (1 - Math.cos(z * Math.PI / 2)) * 7 - Math.max(0, m - c) * (.92 - lift * .5) + lift * 13 * (L - .5) * Math.min(1, m / 24); }
    const x = Math.cos(a) * q, z2 = Math.sin(a) * q; return [x, y + hh + flap(x, z2), z2]; }, { uv: (u, v) => [u, 1 - v] });
  const W = TAU * (R + 8), T = await art(`let${key}${seed}${n}${drop}`, W, 160, () => { const X = u => (u - .5) * W, Y = v => (v - .5) * 160, yR = R / (R + 10 + drop); let o = ''; const q = rng(seed + 9);
    for (let i = 0; i < n; i++) { const c = (e[i] + e[i + 1]) / 2 + (q() - .5) * .01, l = h[i];
      if (!dark) o += line([[X(c) - 3 + q() * 6, Y(.52)], [X(c) + q() * 4 - 2, Y(.68)], [X(c), Y(yR)], [X(c) + (q() - .5) * 8, Y(.82 + .1 * l)]], 5, { color: '#EAFBB0', taper: [.7, .12], peak: .4, opacity: .95 });
      for (const x of i ? [X(e[i])] : [X(0), X(1)]) o += soft(line([[x, Y(1.02)], [x + 2, Y(.86)], [x, Y(.7)]], 15, { color: dark ? '#14502B' : '#2F8F3A', taper: [1, .2], peak: .1, opacity: .85 }), 2.6) + (dark ? '' : line([[x, Y(1.02)], [x + 1.5, Y(.88)], [x, Y(.73)]], 5, { taper: [1, .05], peak: .05 })); }
    return o; });
  const vein = dark ? null : await art('vein', 230, 230, () => { const q = rng(3), V = (p, w) => line(p, w, { color: '#EAFBB0', taper: [.5, .15], peak: .3 }), S = (p, w) => soft(line(p.map(([x, y]) => [x + 1, y + 5]), w + 3, { color: '#4FA63C', taper: [.4, .2], opacity: .6 }), 1.2); const all = [[[[-96, 8], [-50, -3], [0, 3], [50, -4], [94, 4]], 7]]; for (let i = 0; i < 8; i++) { const x = -72 + i * 20 + q() * 6, d = i % 2 ? 1 : -1, l = 46 + q() * 30 - Math.abs(x) * .3; all.push([[[x, 0], [x + 9, d * l * .5], [x + 13 + q() * 8, d * l]], 5]); if (l > 40) all.push([[[x + 8, d * l * .45], [x + 21, d * l * .62], [x + 28, d * l * .8]], 3.6]); } return soft(dab(ellipse(0, 0, 92, 92), '#A9E05A', .8), 12) + all.map(a => S(...a)).join('') + all.map(a => V(...a)).join(''); });
  return part(g, { top: vein, ...(dark ? { fill: '#4FA63C', shade: '#1F6B36', glow: '#8FD04A' } : { fill: LEAF.f, shade: LEAF.s, glow: LEAF.g }), back: dark ? '#35843A' : '#5DB23C', tex: T, proj: 'uv', shadeOp: .75, glowOp: .7, sx: 4, sy: 8, lx: 4, ly: 4, blur: 4, mat: .4, w: dark ? 4.2 : 4.8, crease: 4, jump: 4 });
}
const sliceArt = (rot, R) => art('tom' + rot, 2 * R + 8, 2 * R + 8, () => dab(ellipse(0, 0, R - 2.5, R - 2.5), '#FF9678') + `<circle r="${R - 2.4}" fill="none" stroke="#FFD0B0" stroke-width="3.4"/>` + [0, 1, 2, 3, 4].map(i => { const a = rot + i * TAU / 5, p = (q, k) => [Math.cos(q) * R * k, Math.sin(q) * R * k]; return dab(C([p(a - .42, .72), p(a, .84), p(a + .42, .72), p(a + .2, .36), p(a - .2, .36)]), '#DE2F33') + [-.2, .2].map(o => { const s = p(a + o, .62); return `<ellipse cx="${s[0]}" cy="${s[1]}" rx="3.8" ry="5" fill="#FFE59A"/>`; }).join(''); }).join(''));
export async function slice(R = 64, rot = .3, th = 14) { const g = lathe([[0, th], [R * .5, th], [R - 5, th], [R - .8, th - 3], [R + 1, th / 2], [R - .8, 3], [R - 5, 0], [R * .5, 0], [0, 0]], { nv: 40 });
  return part(g, { fill: TOM.f, tex: await sliceArt(rot, R), shade: TOM.s, shadeOp: .75, glow: TOM.g, sx: 6, sy: 6, lx: 4, ly: 4, blur: 3.5, mat: .35, w: 4.8, shines: [{ t: 'n', x: -.72, y: .22, rx: .2, ry: .13 }, { t: 'rim', a0: 200, a1: 238, d: 6.2, th: 2.4, full: 12 }] }); }
export async function ring(R = 47, th = 9) { const i = R * .6, T = await art('onion' + R, 2 * R + 6, 2 * R + 6, () => `<circle r="${(R - 2 + i) / 2}" fill="none" stroke="#FFF7FC" stroke-width="${R - 2 - i}"/><circle r="${R * .81}" fill="none" stroke="#C979BC" stroke-width="2.8"/>`);
  const g = surf(110, 28, (u, v) => { const a = u * TAU, b = v * TAU, c = Math.cos(b), s = Math.sin(b), p = x => Math.sign(x) * Math.pow(Math.abs(x), .45), q = (R + i) / 2 + (R - i) / 2 * p(c); return [Math.cos(a) * q, th / 2 + th / 2 * p(s), Math.sin(a) * q]; });
  return part(g, { fill: '#C55CA8', tex: T, shade: '#6A1C66', shadeOp: .7, glow: '#FFC4EC', sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, mat: .35, w: 4.2, crease: 3.6, jump: 3, shines: [{ t: 'rim', a0: 200, a1: 238, d: 5, th: 1.8, full: 9 }] }); }
export async function pickle(R = 41, sd = .2, th = 8) { const T = await art('pick', 2 * R + 6, 2 * R + 6, () => { const e = k => Array.from({ length: 24 }, (_, i) => { const a = i / 24 * TAU, m = (i % 2 ? 1 : .925) * k * R; return [Math.cos(a) * m, Math.sin(a) * m]; }); return dab(C(e(.95)), '#C4DB5E') + dab(ellipse(0, 0, R * .62, R * .62), '#DDEB8C') + Array.from({ length: 6 }, (_, i) => { const a = i * TAU / 6; return `<ellipse cx="${Math.cos(a) * R * .42}" cy="${Math.sin(a) * R * .42}" rx="4.6" ry="2.6" transform="rotate(${a / D} ${Math.cos(a) * R * .42} ${Math.sin(a) * R * .42})" fill="#FBF7C4" stroke="#8DA83A" stroke-width="1.4"/>`; }).join(''); });
  const m = part(lathe([[0, th], [R * .6, th], [R - 3, th], [R, th - 2], [R, 2], [R - 3, 0], [R * .5, 0], [0, 0]], { nu: 144, nv: 36, wob: a => -.0375 * (1 + Math.cos(a * 12)) }), { fill: '#4E9A2E', tex: T, shade: '#1D4F24', shadeOp: .75, glow: '#B4DE5C', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.6, mat: .35, w: 4.2, shines: [{ t: 'rim', a0: 200, a1: 238, d: 5, th: 1.7, c: '#F4FFD0', full: 9 }] }); m.rotation.y = sd; return m; }
export function egg({ melt = 1, bend = () => 0 } = {}) {
  const r = a => 114 + 8 * Math.cos(2 * a) + 4 * Math.sin(3 * a) + 3 * Math.cos(5 * a + 1), d = drips([[152, 20, 9], [106, 21, 19], [52, 20, 18], [215, 20, 9], [270, 22, 14], [325, 20, 9]], melt);
  const w = part(drape({ R: r, L: a => 9 + d.L(a), bulge: a => 4 * d.B(a), th: 8, y: 12, bend, tint: (p, u, v) => mixc([1, 1, 1], over('#F6CE8E', '#FFFDF4'), sst(.6, .7, v)) }), { fill: '#FFFDF4', shade: '#B9A3C4', shadeOp: .7, glow: '#FFFFFF', sx: 5, sy: 8, lx: 4, ly: 4, blur: 4, mat: .45, w: 4.8, crease: 3.6 });
  const yk = part(warp(ball(38, 24, 36, 64), ([x, y, z]) => [x + 14, 12 + Math.max(-4, y) + bend(14, 8) * .7, z + 16]), { fill: '#FFAE1F', shade: '#E0620E', shadeOp: .8, glow: '#FFE873', glowOp: .95, sx: 7, sy: 8, lx: 7, ly: 6, blur: 5, mat: .4, w: 4.4, even: 3, shines: [{ t: 'rim', a0: 118, a1: 182, d: 9, th: 3.6, full: 14 }, { t: 'rim', a0: 88, a1: 100, d: 7.5, th: 2.4, full: 14 }] });
  return group(w, yk);
}
// the thick patty of the side view with its crisp lace; H = height of the body
export async function patty({ H = 42, seed = 24, key = 's', lace = true, bend = () => 0 } = {}) {
  const lb = lobes(13, seed + 3, .9), lt = lobes(18, seed + 8, .9), ll = lobes(27, seed, 1), B = (x, z) => bend(x, z);
  const prof = curve([[112, H], [120, H - 5], [126, H * .56], [123, H * .24], [110, 0], [60, -1], [0, -1]]);
  const body = surf(300, 34, (u, v) => { const a = u * TAU, p = prof(v), k = p[0] - 4 + 7 * lb(a) * Math.min(1, p[0] / 100), y = p[1] - 7 * lb(a) * Math.max(0, 1 - p[1] / H) * (p[0] > 70 ? 1 : 0); return [Math.cos(a) * k, y + B(Math.cos(a) * k, Math.sin(a) * k), Math.sin(a) * k]; }, { tint: p => mixc([1, 1, 1], over(MEAT.dk, MEAT.f), .8 * sst(H * .35, 0, p[1])) });
  const W = 760, bt = await art('body' + key, W, 120, () => { const r = rng(seed); let o = ''; for (let i = 0; i < 19; i++) { const x = -W / 2 + (i + .2 + r() * .6) * W / 19, y = -60 + 120 * (.2 + r() * .25); o += dab(ellipse(x, y, 9 + r() * 5, 7 + r() * 3), '#42181A', .7); } return o; });
  const top = surf(240, 14, (u, v) => { const a = u * TAU, R = (110 + 3.4 * lt(a)) * v; return [Math.cos(a) * R, H + 1 + 2 * (1 - v * v) + B(Math.cos(a) * R, Math.sin(a) * R), Math.sin(a) * R]; });
  const sh = surf(540, 20, (u, v) => { const a = u * TAU, L = ll(a), s = v * (30 + 17 * L), c = 100; let q = c + Math.min(s, 20), y = 5; if (s > 20) { const m = s - 20; q = c + 20 + 7 * Math.sin(Math.min(1, m / 9) * Math.PI / 2) + 2.4 * L; y = 5 - m * .85; } y += 1.5 * Math.sin(7 * a); return [Math.cos(a) * q, y + B(Math.cos(a) * q, Math.sin(a) * q), Math.sin(a) * q]; });
  return group(part(body, { fill: MEAT.f, tex: bt, proj: 'uv', shade: MEAT.s, shadeOp: .75, glow: MEAT.g, glowOp: .85, sx: 9, sy: 12, lx: 6, ly: 6, blur: 6, mat: .4, w: 4.8, shines: [{ t: 'rim', a0: 176, a1: 200, d: 9, th: 3, c: '#FFD9A8', full: 18 }, { t: 'rim', a0: 214, a1: 222, d: 12, th: 2.8, full: 18 }, { t: 'rim', a0: 236, a1: 247, d: 10, th: 2.3, full: 18, op: .85 }, { t: 'rim', a0: 296, a1: 307, d: 11, th: 2.3, full: 18, op: .75 }] }),
    part(top, { fill: '#A9511F', tex: await crustArt('t', 114, { base: '#6E2C15', lit: '#F0A04A', sy: 1.7, n: 26 }), shade: '#481712', shadeOp: .65, glow: '#FFBE62', glowOp: .75, sx: 8, sy: 6, lx: 8, ly: 5, blur: 5, mat: .1, w: 3.2, shines: [{ t: 'rim', a0: 112, a1: 168, d: 7, th: 2.6 }, { t: 'rim', a0: 98, a1: 105, d: 7, th: 2 }] }),
    lace && part(sh, { fill: '#C8702E', shade: '#6A2A14', shadeOp: .8, glow: '#FFC06A', glowOp: .85, sx: 2, sy: 4, lx: 3, ly: 3, blur: 2.4, mat: .4, w: 3.6, crease: 3, back: '#A4521F' }));
}
// ---------- the finished cheeseburger on its paper ----------
export async function burger() {
  const paper = async () => { const a = 128, T = await art('paper', 2 * a, 2 * a, () => { let o = dab(ellipse(0, 0, 400, 400), '#FFFEFA'); const n = 13, q = 2 * a / n; for (let i = 0; i < n; i += 2) o += `<rect x="${-a + i * q}" y="${-a}" width="${q}" height="${2 * a}" fill="#FF5E4C" opacity=".6"/><rect y="${-a + i * q}" x="${-a}" height="${q}" width="${2 * a}" fill="#FF5E4C" opacity=".6"/>`; return o + soft(dab(ellipse(0, 0, 118, 118), '#8A3A46', .8), 7); });
    const g = surf(70, 70, (u, v) => { const x = (u * 2 - 1), z = (v * 2 - 1), c = Math.max(0, Math.abs(x) + Math.abs(z) - 1.25), w = 1.5 * Math.sin(z * 5 + 1) * Math.abs(x) ** 3 + 1.5 * Math.sin(x * 5) * Math.abs(z) ** 3, k = 1 + .012 * Math.sin(x * 7 + z * 5); return [x * a * k, -13 + w + c * c * 34, z * a * k]; }, { closed: false });
    return part(g, { fill: '#FFFEFA', tex: T, shade: '#B9849A', shadeOp: .5, sx: 5, sy: 5, blur: 3.5, mat: 0, w: 4, cast: 0, crease: 3.6 }); };
  const sl = async (az, d, rot, y, t) => put(group(await slice(66, rot, 14)), { x: Math.cos(az * D) * d, z: Math.sin(az * D) * d, y, rx: t[0] * D, rz: t[1] * D });
  const T1 = [[45, 13, 34], [135, 11, 20], [96, 6, 14], [225, 12, 38], [315, 12, 26], [270, 6, 12], [182, 6, 16]], T2 = [[20, 10, 17], [110, 12, 30], [68, 6, 12], [200, 12, 26], [290, 11, 18], [335, 6, 10], [150, 6, 12]];
  const lid = await bunTop(); lid.scale.set(1, .82, 1);
  return group(await paper(), put(await bunBottom(), { y: 0 }), put(await patty({ H: 27, seed: 24, key: 'a' }), { y: 38, x: 2 }), put(await cheese({ list: T1, R: squarish(114, 3.4), base: 9, y: 0 }), { y: 70 }),
    put(await patty({ H: 30, seed: 61, key: 'b', lace: false }), { y: 66, x: -3, ry: 1.3 }), put(await cheese({ list: T2, R: squarish(112, 3.4, 65 * D), base: 7, y: 0 }), { y: 101 }),
    await sl(20, 57, .3, 101, [2, -2]), await sl(142, 57, .9, 101, [-1, 3]), await sl(262, 57, 1.3, 102, [-3, 0]),
    put(await lettuce({ seed: 12, n: 17, drop: 11, R: 104, amp: 6, y: 0, key: 'd', dark: true }), { y: 127 }), put(await lettuce({ seed: 5, n: 15, drop: 15, R: 110, amp: 8, y: 0, key: 'b' }), { y: 135, ry: .4 }),
    put(group(lid), { y: 148, rz: -2.5 * D }));
}
