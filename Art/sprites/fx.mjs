// Small things for the effects of the game: drops, crumbs, puffs, splashes, strokes round a hit. Everything that flies looks along +x.
import { INK, C, cel, Fig, line, dab, shine, ellipse, soft, tube, at, poly } from '../lib/toon.mjs';
export const sprites = {};
const seq = (name, list, box, k = 3) => list.forEach((draw, i) => { sprites[`${name}_${i}`] = { draw: () => String(draw()), box, k }; });
const fig = (d, o) => new Fig({ contour: 1.3, dx: .7, dy: 1 }).part(d, { shadeOp: .75, glowOp: .85, sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.2, w: 2.7, ...o });

// ---------- drops: a tear with its head in front, and a round one ----------
const LIQUID = {
  water: { fill: '#8FE3F5', shade: '#2F86D6', glow: '#FFFFFF' }, ketchup: { fill: '#EE3630', shade: '#9E1230', glow: '#FF9A86' }, house: { fill: '#FFB07A', shade: '#E06A34', glow: '#FFE9CC' },
  mustard: { fill: '#FFC93C', shade: '#DB7F1A', glow: '#FFF3B0' }, ink: { fill: '#43358A', shade: '#0F0826', glow: '#9C8AF0' }, fat: { fill: '#FFC04D', shade: '#D9761E', glow: '#FFF6C8' },
};
for (const [n, c] of Object.entries(LIQUID)) seq('drip_' + n, [
  () => fig(C([[-34, 0, 's'], [-14, -5], [2, -11], [15, -8], [20, 1], [14, 10], [2, 12], [-14, 5]]), c) + line([[-6, -5], [3, -7], [10, -5]], 4, { color: '#fff', taper: [.3, .5], opacity: .95 }),
  () => fig(ellipse(0, 0, 10, 9.4), c) + shine(-3.4, -3.4, 2.6, 2, -30, .95),
], [-48, -26, 88, 52]);

// ---------- crumbs of the food ----------
const veg = { green: { fill: '#7CCB3F', shade: '#2F8F3A', glow: '#D6F47A' }, red: { fill: '#F2453A', shade: '#A8152F', glow: '#FF9A78' }, pickle: { fill: '#A9CF4A', shade: '#4E8A2C', glow: '#ECF7A6' }, cheese: { fill: '#FFC22E', shade: '#E8730F', glow: '#FFF1A0' }, bun: { fill: '#F6A83C', shade: '#B8481A', glow: '#FFE08A' }, meat: { fill: '#8E4525', shade: '#2F0E12', glow: '#E8964A' }, white: { fill: '#FFFDF6', shade: '#B9C3DA', glow: '#FFFFFF' } };
const B = [-44, -40, 88, 80];
seq('bit_bun', [
  () => fig(C([[-17, 4], [-14, -10], [-2, -16], [12, -11], [18, 2], [9, 7, 's'], [2, 13], [-6, 8, 's'], [-13, 11]]), { ...veg.bun, over: dab(C([[-20, 6], [-8, 1], [4, 5], [20, 0], [20, 20], [-20, 20]]), '#FFEFC9') }),
  () => fig(C([[-12, 5], [-10, -7], [2, -11], [12, -4], [10, 7], [0, 10]]), { fill: '#FFE7B4', shade: '#D98A35', glow: '#fff', over: dab(ellipse(-2, 1, 2.2, 1.8), '#E9B568') + dab(ellipse(5, -3, 1.8, 1.4), '#E9B568') }),
  () => fig(C([[0, -11, 's'], [6, -2], [4, 8], [-4, 8], [-6, -2]]), { fill: '#FFF1CF', shade: '#D9A15A', glow: '#fff', w: 3 }),
], B);
seq('bit_lettuce', [
  () => fig(C([[-24, 7, 's'], [-20, -4], [-12, -6, 's'], [-7, -15], [3, -11, 's'], [11, -17], [20, -10], [22, 1, 's'], [13, 4], [11, 11, 's'], [1, 8], [-5, 16, 's'], [-14, 9]]), { ...veg.green, over: line([[-18, 6], [-3, 0], [16, -8]], 3, { color: '#EFFBC4' }) + line([[-3, 0], [-4, -9]], 2.2, { color: '#EFFBC4' }) + line([[4, -3], [8, 5]], 2.2, { color: '#EFFBC4' }) }),
  () => fig(C([[-14, 4, 's'], [-9, -8], [0, -6, 's'], [7, -12], [14, -3], [9, 4, 's'], [8, 10], [-3, 7, 's'], [-8, 11]]), { ...veg.green, over: line([[-9, 3], [8, -4]], 2.6, { color: '#EFFBC4' }) }),
], B);
seq('bit_tomato', [
  () => fig(C([[-20, -6, 's'], [0, -12], [20, -6, 's'], [15, 8], [0, 14], [-15, 8]]), { ...veg.red, over: dab(C([[-11, -4], [0, -8], [11, -4], [7, 5], [0, 7], [-7, 5]]), '#FFB08E', .9) + dab(ellipse(-4, 0, 2.6, 1.8), '#FFE9A8') + dab(ellipse(5, 1, 2.6, 1.8), '#FFE9A8') }),
  () => fig(C([[-10, 2], [-6, -8], [5, -8], [11, 1], [4, 9], [-6, 8]]), veg.red) + shine(-3, -3, 2.6, 1.8, -30, .9),
], B);
const bow = (r, a, b) => Array.from({ length: 9 }, (_, i) => { const q = (a + (b - a) * i / 8) * Math.PI; return [Math.cos(q) * r, Math.sin(q) * r * .8 + r * .35]; });
const slip = (r, a, b, w) => line(bow(r, a, b), w + 6.4, { taper: [.42, .42], peak: .5 }) + line(bow(r, a, b), w, { color: '#FFF7FF', taper: [.1, .1], peak: .5 }) + line(bow(r + w * .24, a + .03, b - .03), w * .5, { color: '#C05ABF', taper: [.1, .1], peak: .5 });
seq('bit_onion', [() => slip(21, -.98, -.1, 11), () => slip(13, -.8, .05, 8)], B);
seq('bit_pickles', [
  () => fig(ellipse(0, 0, 18, 14), { ...veg.pickle, over: dab(ellipse(0, 0, 12, 8.6), '#DDEB92', .9) + [[-5, -2], [4, -3], [0, 3], [7, 2], [-6, 3]].map(([x, y]) => dab(ellipse(x, y, 2.2, 1.4), '#FFFBD8')).join('') }),
  () => fig(C([[-15, 5, 's'], [-9, -8], [2, -10], [14, -3, 's'], [8, 3], [-4, 7]]), veg.pickle),
], B);
seq('bit_cheddar', [
  () => fig(C([[-19, 10, 's'], [-3, -14, 's'], [19, 6, 's'], [4, 8], [-1, 14], [-7, 9]]), veg.cheese) + shine(-3, -4, 5, 2.2, -50, .85),
  () => fig(C([[-10, -3], [0, -9], [10, -4], [9, 5], [3, 6], [1, 12], [-4, 11], [-6, 4]]), veg.cheese) + shine(-2, -3, 3.4, 1.8, -20, .9),
], B);
seq('bit_egg', [
  () => fig(C([[-18, 3], [-13, -9], [-1, -8], [9, -13], [18, -3], [13, 8], [2, 8], [-7, 13]]), veg.white),
  () => fig(ellipse(0, 0, 11, 10), { fill: '#FFB52E', shade: '#E8730F', glow: '#FFF1A0' }) + shine(-3.6, -3.6, 3, 2, -30, .95),
], B);
seq('bit_patty', [
  () => fig(C([[-17, 3], [-15, -9, 's'], [-5, -10], [1, -16], [13, -11, 's'], [18, 1], [11, 7, 's'], [8, 14], [-5, 12, 's'], [-14, 11]]), { ...veg.meat, over: shine(-5, -6, 4.4, 2.4, -20, .9) + dab(ellipse(7, 1, 2.6, 2), '#3B1418') }),
  () => fig(C([[-10, 2], [-8, -7, 's'], [2, -10], [10, -5, 's'], [11, 4], [3, 9], [-6, 8]]), { ...veg.meat, over: shine(-2, -4, 3, 1.8, -20, .9) }),
  () => fig(C([[-6, 1], [-3, -6], [5, -5], [7, 2], [1, 6]]), { ...veg.meat, w: 3 }),
], B);

// ---------- strokes round a hit, thin inside, thick outside ----------
const stroke = (l, w, c) => line([[-l / 2, 0], [0, 0], [l / 2, 0]], w + 6.6, { taper: [.12, .8], peak: .86 }) + line([[-l / 2 + 9, 0], [0, 0], [l / 2 - 2.4, 0]], w, { color: c, taper: [.02, .8], peak: .86 });
seq('streak', [() => stroke(104, 11, '#FFFDF6'), () => stroke(70, 13, '#FFD23F')], [-70, -24, 140, 48]);

// ---------- one puff of dust: pops, swells, tears, last wisps ----------
const DUST = ['#FFF8E6', '#D8B489', '#B98F62'];
const cloudOf = (list, [fill, shade, ink], curls = []) => {
  const F = new Fig({ contour: 2.8 }), d = list.map(([x, y, r]) => poly(Array.from({ length: 26 }, (_, k) => [x + Math.cos(k / 26 * 6.2832) * r, y + Math.sin(k / 26 * 6.2832) * r * .94]))).join('');
  F.edge(d, 4.6).raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="7.6" stroke-linejoin="round"/>`, cel(d, { fill, shade, shadeOp: .8, sx: 6, sy: 8, blur: 5, w: 0 }), curls.map(([x, y, r, m = 1]) => line([[x - r * .1 * m, y + r * .5], [x - r * .55 * m, y + r * .1], [x - r * .3 * m, y - r * .45], [x + r * .25 * m, y - r * .4], [x + r * .35 * m, y], [x + r * .05 * m, y + r * .12]], 3.6, { color: ink, taper: [.1, .3] })).join('')); return String(F);
};
seq('puff_dust', [
  () => cloudOf([[-9, 2, 13], [7, -5, 14], [11, 8, 11], [-2, 9, 11]], DUST),
  () => cloudOf([[-24, 4, 18], [-8, -15, 21], [16, -11, 20], [25, 8, 16], [3, 13, 19]], DUST, [[2, -4, 19]]),
  () => cloudOf([[-32, -4, 13], [-22, -18, 11]], DUST) + cloudOf([[4, -29, 14], [20, -24, 11]], DUST) + cloudOf([[33, 6, 12], [24, 17, 9]], DUST) + cloudOf([[-10, 19, 11], [2, 23, 8]], DUST),
  () => cloudOf([[-41, -11, 6]], DUST) + cloudOf([[9, -43, 7]], DUST) + cloudOf([[42, 5, 6]], DUST) + cloudOf([[-12, 30, 5]], DUST),
], [-80, -80, 160, 160], 2);
// ---------- one curl of steam, light as breath and without ink: rises, uncoils, gets thinner from below and is gone. Origin = where it leaves the food ----------
const curl = (high, wide, round, lean, from) => {
  const p = []; for (let j = 0; j <= 12; j++) { const u = j / 12; p.push([Math.sin(u * 4.4 + .5) * 11 * (.3 + u) + lean * u, -u * high]); }
  const [ex, ey] = p[12], a = Math.atan2(p[12][1] - p[11][1], p[12][0] - p[11][0]) + 1.57, cx = ex + Math.cos(a) * round, cy = ey + Math.sin(a) * round;
  for (let j = 1; j <= 10; j++) { const q = a + Math.PI + j / 10 * 4.7, r = round * (1 - j / 10 * .72); p.push([cx + Math.cos(q) * r, cy + Math.sin(q) * r]); }
  const way = p.slice(Math.round(from * p.length)), s = (c, m, dx, dy, op, blur) => soft(line(way.map(([x, y]) => [x + dx, y + dy]), wide * m, { color: c, taper: [.3, .3], peak: .55, opacity: op }), blur);
  return s('#5F74AC', 1.15, 3, 4, .3, 2.6) + s('#F4FAFF', 1, 0, 0, .9, 1.6) + s('#FFFFFF', .42, -wide * .17, -1, .95, 1);
};
seq('puff_wisp', [() => curl(26, 15, 9, 0, 0), () => curl(58, 15, 13, 4, 0), () => curl(84, 11, 16, 8, .16), () => curl(104, 7, 18, 14, .42)], [-70, -150, 150, 170], 2);

// ---------- a small thing falls into the water: `at` = the surface ----------
const WET = { fill: '#8FE3F5', shade: '#2F86D6', shadeOp: .7, glow: '#FFFFFF', glowOp: .9, sx: 6, sy: 8, lx: 5, ly: 5, blur: 4, w: 4.4 };
const tongue = (x, h, lean, w) => tube([[x, 2, w * 1.5], [x + lean * .16, -h * .3, w * .95], [x + lean * .5, -h * .7, w * .5], [x + lean * 1.15, -h, .5]], { cap0: 0, cap1: .5 }).d;
/// A ring of water that stands up: tongues at the back, tongues in front, all leaning outwards.
const crown = (rx, h, spread) => {
  const lip = (y, k) => C([[-rx, y], [-rx * .5, y - 11 * k], [0, y - 13 * k], [rx * .5, y - 11 * k], [rx, y], [rx * .6, y + 10 * k], [0, y + 14 * k], [-rx * .6, y + 10 * k]]);
  const row = (list, o) => { const d = list.map(([u, s, w]) => tongue(u * rx * .72, h * s, u * (spread + rx * .12), w)).join('') + lip(0, 1); return new Fig({ contour: 1.8, dx: 1, dy: 1.6 }).edge(d, 4).raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`, cel(d, { ...WET, w: 0, ...o })); };
  return row([[-.6, .74, 10], [.12, .92, 12], [.68, .66, 9]], { fill: '#57BFE4', shade: '#1F6FBE' }) + row([[-1, .6, 10], [-.3, 1, 13], [.42, .72, 11], [1, .84, 11]], { over: line([[-rx * .7, 2], [-rx * .1, 7], [rx * .5, 3]], 4, { color: '#fff', taper: [.2, .2] }) + line([[-rx * .3, -h * .2], [-rx * .32 - spread * .2, -h * .6]], 4.4, { color: '#fff', taper: [.2, .2], opacity: .9 }) });
};
const ring = (rx, ry, w, op = 1) => `<g opacity="${op}"><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="${INK}" stroke-width="${w + 5}"/><ellipse rx="${rx}" ry="${ry}" fill="none" stroke="#FFFFFF" stroke-width="${w}"/></g>`;
const bead = (x, y, r) => cel(ellipse(x, y, r, r * 1.12), { ...WET, sx: r * .3, sy: r * .35, lx: r * .3, ly: r * .3, blur: r * .2, w: 3.6 }) + shine(x - r * .3, y - r * .35, r * .22, r * .3, 20);
seq('plop', [
  () => ring(50, 12, 4) + crown(26, 58, 14),
  () => ring(70, 16, 5) + crown(42, 104, 34) + bead(-84, -92, 7) + bead(88, -84, 8) + bead(14, -132, 9),
  () => ring(92, 22, 5) + crown(54, 62, 40) + bead(-104, -96, 8) + bead(106, -84, 7) + bead(26, -144, 9) + bead(-34, -118, 6),
  () => ring(100, 24, 4.4) + ring(52, 12, 3.6) + bead(-100, -40, 7) + bead(98, -30, 7) + bead(30, -84, 7),
  () => ring(116, 28, 3, .85) + ring(74, 17, 2.8, .85) + ring(30, 7, 2.6, .85),
], [-140, -170, 280, 220], 2);

// ---------- glass and rope of a broken float ----------
const GLASS = { fill: '#D4F4F3', shade: '#4FA3BE', shadeOp: .7, glow: '#FFFFFF', glowOp: 1, sx: 5, sy: 5, lx: 4, ly: 4, blur: 2.4, w: 3.6 };
seq('shard', [
  () => fig(C([[-26, -12, 's'], [2, -20], [27, -8, 's'], [8, 4, 's'], [2, 19, 's'], [-10, 3, 's']]), GLASS) + line([[-16, -9], [0, -13], [14, -9]], 3.6, { color: '#fff', taper: [.3, .3] }),
  () => fig(C([[-15, -13, 's'], [16, -9, 's'], [5, 15, 's'], [-6, 5, 's']]), GLASS) + line([[-8, -7], [3, -6]], 3.2, { color: '#fff', taper: [.3, .3] }),
  () => fig(C([[-10, 7, 's'], [-2, -12, 's'], [11, 5, 's']]), GLASS),
  () => { const t = tube([[-34, 7, 6], [-12, -8, 6.6], [12, 5, 6.6], [34, -7, 6]]); return new Fig({ contour: 2.4, dx: 1, dy: 1.5 }).part(t.d, { fill: '#E9BE7C', shade: '#A8642E', glow: '#FFF3CF', sx: 3, sy: 4, lx: 3, ly: 3, blur: 1.8, w: 3.4, over: [.12, .26, .4, .54, .68, .82].map(u => line(t.cross(u, 7), 2.4, { color: '#8E5426', taper: [.6, .6] })).join('') }); },
], [-52, -40, 104, 80]);

// ---------- dry flakes of ink, and the gleam of something wiped clean ----------
seq('flake', [
  () => fig(C([[-14, 3, 's'], [-6, -10, 's'], [8, -8, 's'], [15, 2, 's'], [3, 10, 's']]), { fill: '#43358A', shade: '#0F0826', glow: '#8C7AE0', w: 3 }),
  () => fig(C([[-8, 4, 's'], [-3, -7, 's'], [9, -2, 's'], [4, 7, 's']]), { fill: '#43358A', shade: '#0F0826', glow: '#8C7AE0', w: 3 }),
], [-30, -26, 60, 52]);
const gleam = r => { const q = r * .24, d = poly([0, 1, 2, 3].flatMap(i => { const a = i * Math.PI / 2 - Math.PI / 2, b = a + Math.PI / 4; return [[Math.cos(a) * r, Math.sin(a) * r], [Math.cos(b) * q * 1.3, Math.sin(b) * q * 1.3]]; })); return `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="7.4" stroke-linejoin="round"/><path d="${d}" fill="#FFFFFF" stroke="#FFFFFF" stroke-width="1.6" stroke-linejoin="round"/>`; };
seq('gleam', [() => gleam(16), () => gleam(34), () => at(0, 0, 45, .62, gleam(34)) + gleam(30), () => gleam(13)], [-50, -50, 100, 100]);
