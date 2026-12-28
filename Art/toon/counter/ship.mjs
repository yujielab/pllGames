// ship.mjs: the harbour gear of the counter as separate pieces: rail, trolley, hook with swing platform, rope, ship's bell.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, tube, soft, clip } from '../../lib/toon.mjs';
import { BRASS, WOOD, STEEL, rope, L, shadow } from './bits.mjs';
import { rail as railAt } from './gear.mjs';
const BLUE = { fill: '#2F86D6', shade: '#12306E', shadeOp: .75, glow: '#A8DDF8', glowOp: .85 }, CORAL = { fill: '#FF6350', shade: '#B8223E', shadeOp: .7, glow: '#FFC0A0', glowOp: .85 }, CREAM = '#FFF4DE';
export const rail = () => railAt({ x0: -340, x1: 340, y: 0 });                 // origin = middle of the bar
// ---------- trolley: two spoked wheels ride on the bar, a chunky harbour-blue winch hangs under it. Origin = middle of the bar; the rope leaves at (0, ROPE_Y) ----------
export const ROPE_Y = 70;
// what turns: the spokes of a wheel (they stand at (+-34, -22)) and the crank of the drum (at (0, 33)). Origin = the axle. The crank is drawn once for every eighth of a turn, so that the light stays where it is.
export const spokes = (x = 0, y = 0) => [0, 60, 120].map(a => `<rect x="${x - 12}" y="${y - 2}" width="24" height="4" rx="2" fill="#FFDC78" transform="rotate(${a + 12} ${x} ${y})"/>`).join('') + `<circle cx="${x}" cy="${y}" r="5" fill="#FFE9A0" stroke="${INK}" stroke-width="3"/>`;
export function crank(i = 0) {
  const a = i * Math.PI / 4, c = Math.cos(a), s = Math.sin(a), R = ([x, y, ...o]) => [x * c - y * s, x * s + y * c, ...o], [kx, ky] = R([-41, 29]), F = new Fig({ contour: 1 });
  F.part(tube([[0, 0, 6], [-20, 11, 5.5], [-38, 27, 6]].map(R)).d, { ...STEEL, sx: 2, sy: 3, blur: 1.6, lx: 2, ly: 2, w: 4.2, over: line([[-6, 0], [-22, 8], [-34, 19]].map(R), 2.6, { color: '#fff' }) });
  F.raw(`<circle cx="0" cy="0" r="3" fill="${INK}"/>`); F.part(ellipse(kx, ky, 11.5, 12), { ...CORAL, sx: 4, sy: 4, blur: 2, lx: 3, ly: 3, w: 4.6, contour: 4, over: shine(kx - 4, ky - 5, 3.4, 2.6, -20, 1) });
  return String(F);
}
export function trolley() {
  const F = new Fig({ contour: 4 });
  // rope guide
  F.part(C([[-12, 54, 'c'], [12, 54, 'c'], [9, 64], [14, 74, 's'], [0, 78], [-14, 74, 's'], [-9, 64]]), { ...BRASS, sx: 4, sy: 3, blur: 2, lx: 3, ly: 2, w: 4.4 });
  // body
  F.part(C([[-54, 8, 's'], [0, 5], [54, 8, 's'], [60, 26], [52, 46, 's'], [30, 59], [0, 62], [-30, 59], [-52, 46, 's'], [-60, 26]]), { ...BLUE, sx: 9, sy: 9, lx: 6, ly: 6, blur: 5, w: 5, detail: dab('M-70,33Q0,40 70,33V43Q0,51 -70,43Z', CREAM), over: line([[-49, 18], [-42, 13], [-24, 11]], 5, { color: '#fff', taper: [.4, .3] }) });
  // side plates that hold the wheels
  for (const x of [-34, 34]) F.part(C([[x - 9, -26, 's'], [x, -32], [x + 10, -26, 's'], [x + 17, 14, 's'], [x, 21], [x - 17, 14, 's']]), { ...BRASS, fill: '#EDAC2C', sx: 5, sy: 4, blur: 2.4, lx: 3, ly: 3, w: 4.4 });
  for (const x of [-34, 34]) F.part(ellipse(x, -22, 19.5), { ...BRASS, sx: 5, sy: 6, blur: 3, lx: 4, ly: 4, w: 4.8, over: `<circle cx="${x}" cy="-22" r="11.5" fill="#7A2E1E"/>` + line([[x - 15.5, -24], [x - 11, -33], [x - 3, -37.5]], 3.4, { color: '#fff', taper: [.3, .3] }) });
  // big drum with the rope on it
  F.part(ellipse(0, 33, 24), { ...BRASS, sx: 6, sy: 7, blur: 3.5, lx: 5, ly: 5, w: 5, over: `<circle cx="0" cy="33" r="15" fill="#F0CB8B" stroke="${INK}" stroke-width="3.4"/>` + [11, 7].map(r => `<circle cx="0" cy="33" r="${r}" fill="none" stroke="#A8662F" stroke-width="2.2"/>`).join('') + `<circle cx="0" cy="33" r="3.8" fill="${INK}"/>` + line([[-19, 29], [-14, 19], [-5, 14]], 3.6, { color: '#fff', taper: [.3, .3] }) });
  return String(F);
}
// ---------- straight rope, 200 long, hangs down from the origin ----------
export const ropePiece = () => clip('M-12,0H12V200H-12Z', rope([[0, -12], [0, 100], [0, 212]], 9, { contour: 1.4, gap: 8 }));
// ---------- hook with swing platform. Origin = ring at the top. Food stands at (0, SURFACE) ----------
export const SURFACE = 152;
const HALF = 112, knotAt = (x, y) => cel(ellipse(x, y, 8, 7.5), { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF', sx: 3, sy: 3, blur: 1.5, lx: 2, ly: 2, w: 3.6, over: line([[x - 5, y + 3], [x, y], [x + 5, y - 3]], 2.2, { color: '#A8662F' }) });
const ro = (a, b) => rope([a, [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2], b], 6.5, { contour: 2 });
function block() { // ring, coral weight, steel hook
  const H = new Fig({ contour: 3 });
  H.part(ellipse(0, 0, 10) + C(Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * Math.PI * 2; return [Math.cos(a) * 4.6, Math.sin(a) * 4.6]; })), { ...BRASS, sx: 3, sy: 3, blur: 1.6, lx: 2, ly: 2, w: 3.8 });
  H.part(tube([[0, 38, 6], [1, 47, 6], [12, 55, 6.6], [8, 68, 6.6], [-6, 70, 6], [-15, 60, 3.6]]).d, { ...STEEL, sx: 2.6, sy: 4, blur: 2, lx: 2, ly: 2, w: 4.4, over: line([[15, 53], [14, 62]], 3, { color: '#fff' }) });
  H.part(C([[-13, 9, 's'], [0, 6], [13, 9, 's'], [19, 24], [13, 38, 's'], [0, 41], [-13, 38, 's'], [-19, 24]]), { ...CORAL, sx: 5, sy: 5, blur: 3, lx: 4, ly: 4, w: 4.6, detail: dab('M-30,20Q0,25 30,20V28Q0,34 -30,28Z', CREAM), over: shine(-10, 14, 3, 5, 14, .95) });
  return H;
}
export function hook() {
  const F = new Fig({ contour: 3.2 }), y = SURFACE;
  for (const x of [-62, 62]) F.part(rpoly([[x - 16, y + 12, 3], [x + 16, y + 12, 3], [x + 14, y + 27, 4], [x - 14, y + 27, 4]]), { ...WOOD, fill: '#C67F47', sx: 3, sy: 3, blur: 2, w: 4.2 });
  F.part(rpoly([[-HALF - 8, y + 5, 4], [HALF + 8, y + 3, 4], [HALF + 6, y + 19, 4], [-HALF - 6, y + 20, 4]]), { ...WOOD, sx: 5, sy: 5, blur: 3, lx: 3, ly: 3, w: 4.4, over: line([[-90, y + 14], [0, y + 13], [70, y + 14]], 2.2, { color: '#8E4F2A', opacity: .7 }) });
  F.part(rpoly([[-HALF + 10, y - 15, 4], [HALF - 10, y - 16, 4], [HALF + 8, y + 3, 4], [-HALF - 8, y + 5, 4]]), { fill: '#F6CF9A', shade: '#B56C39', glow: '#FFF0CF', sx: 6, sy: 3, blur: 3, lx: 4, ly: 2, w: 4.4, detail: [-60, 0, 58].map(x => line([[x * .92, y - 16], [x, y + 5]], 2.6, { color: '#C08650', taper: [1, 1] })).join('') });
  return ro([-3, 66], [-HALF + 22, y - 11]) + ro([3, 66], [HALF - 22, y - 11]) + F + hookFront();
}
export const hookFront = () => ro([-6, 66], [-HALF - 1, SURFACE + 10]) + ro([5, 66], [HALF + 1, SURFACE + 9]) + knotAt(-HALF - 1, SURFACE + 11) + knotAt(HALF + 1, SURFACE + 10) + block();
// ---------- ship's bell. Origin = the hinge it swings on ----------
// clapper with its cord and wooden knob, hangs behind the bell and swings by itself
export function bellCord() {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 });
  F.raw(rope([[1, 124], [0, 144]], 8.5, { contour: 2.2 }));
  F.part(C([[-9, 142], [0, 138], [10, 142], [12, 152], [5, 161], [-6, 161], [-12, 152]]), { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF', sx: 4, sy: 4, blur: 2, lx: 3, ly: 3, w: 4, over: line([[-9, 148], [0, 151], [10, 147]], 2.4, { color: '#A8662F' }) + line([[-8, 155], [0, 158], [8, 154]], 2.4, { color: '#A8662F' }) });
  F.part(ellipse(1, 118, 13, 12), { ...BRASS, fill: '#E9A027', w: 4.6, sx: 5, sy: 5, blur: 3, lx: 3, ly: 3, over: shine(-4, 121, 3, 2.2, -20, .95) });
  return String(F);
}
export function bell() {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 }), T = '#8A3E08';
  // crown: ring and collar
  F.part(ellipse(0, 0, 12) + C(Array.from({ length: 10 }, (_, i) => { const a = -i / 10 * Math.PI * 2; return [Math.cos(a) * 5, Math.sin(a) * 5]; })), { ...BRASS, sx: 4, sy: 4, blur: 2, lx: 2, ly: 2, w: 4.4 });
  const d = C([[-13, 13, 's'], [0, 9], [13, 13, 's'], [31, 20], [39, 36], [42, 62], [49, 82], [65, 98, 's'], [64, 108, 's'], [36, 114], [0, 116], [-36, 114], [-64, 108, 's'], [-65, 98, 's'], [-49, 82], [-42, 62], [-39, 36], [-31, 20]]);
  F.part(d, { fill: '#FFC22E', shade: '#B4530A', shadeOp: .85, glow: '#FFF6C0', glowOp: .95, sx: 13, sy: 9, lx: 8, ly: 6, blur: 6, w: 5.4,
    detail: soft(dab(C([[14, 8], [28, 34], [28, 64], [38, 100], [50, 108], [54, 96], [42, 80], [37, 60], [34, 34], [26, 14]]), '#C9660C', .85), 2.6) + soft(dab(C([[-4, 14], [2, 40], [2, 70], [8, 108], [20, 108], [12, 68], [12, 38], [6, 14]]), '#FFE98A', .95), 3) + dab(C([[-62, 104], [0, 112], [62, 104], [66, 124], [-66, 124]]), '#B4530A', .55),
    over: [[27, 36, 41, 5], [84, 51, 90, 6]].map(([y, w, y2, b]) => `<path d="M${-w - 12} ${y}Q0 ${y + b * 2.2} ${w + 12} ${y}" fill="none" stroke="${T}" stroke-width="3" opacity=".85"/><path d="M${-w - 12} ${y + 6}Q0 ${y + 6 + b * 2.2} ${w + 12} ${y + 6}" fill="none" stroke="${T}" stroke-width="3" opacity=".85"/><path d="M${-w - 12} ${y + 3}Q0 ${y + 3 + b * 2.2} ${w + 12} ${y + 3}" fill="none" stroke="#FFF0A8" stroke-width="2.4" opacity=".9"/>`).join('') +
      dab(C([[-27, 41], [-29, 62], [-35, 78], [-26, 81], [-20, 64], [-18, 43]]), '#fff', .97) + dab(C([[-28, 24], [-18, 18], [-12, 19], [-20, 26]]), '#fff', .95) + dab(C([[-55, 97], [-42, 92], [-28, 95], [-32, 101], [-52, 103]]), '#fff', .95) + shine(-16, 99, 4, 2.6, 6, .95) + soft(dab(ellipse(40, 72, 2.4, 16), '#FFE98A', .9), 1.4) });
  return String(F);
}
// bracket behind the bell; same origin. A brass swan neck on a blue cast foot, 176 below the hinge
export function bellArm() {
  const F = new Fig({ contour: 4 }), fy = 176, x = 82;
  F.part(C([[x - 34, fy - 8], [x - 26, fy - 18, 's'], [x, fy - 24], [x + 24, fy - 18, 's'], [x + 32, fy - 8], [x + 26, fy + 3, 's'], [x, fy + 7], [x - 28, fy + 3, 's']]), { ...BLUE, sx: 7, sy: 6, blur: 3.5, lx: 4, ly: 4, w: 4.8, over: dab(ellipse(x - 1, fy - 15, 25, 5.6), '#62AEEA', .9) + line([[x - 27, fy - 5], [x - 18, fy], [x - 4, fy + 1]], 4, { color: '#fff', taper: [.4, .2] }) });
  F.part(tube([[x, fy - 14, 8], [x + 1, 90, 7.5], [x, 24, 7.5], [x - 10, -12, 7.5], [x - 38, -28, 7.5], [24, -24, 7], [4, -10, 6.5], [0, 2, 6]]).d, { ...BRASS, fill: '#F0AE2C', sx: 5, sy: 4, blur: 2.6, lx: 3, ly: 3, w: 4.8, over: line([[x - 3, 140], [x - 3, 90], [x - 4, 26], [x - 13, -8]], 3.6, { color: '#fff', taper: [.2, .3], opacity: .95 }) + line([[x - 34, -31], [32, -30], [20, -25]], 3.4, { color: '#fff', taper: [.3, .3] }) });
  F.part(ellipse(x - 12, -16, 10), { ...BRASS, sx: 4, sy: 4, blur: 2, lx: 2, ly: 2, w: 4.4, over: shine(x - 15, -19, 2.6, 2, -20, 1) });
  F.part(rrect(x - 13, 74, 28, 16, 7), { ...CORAL, sx: 4, sy: 4, blur: 2, lx: 3, ly: 3, w: 4.4, over: line([[x - 8, 79], [x - 1, 78]], 3, { color: '#fff', taper: [.4, .4] }) });
  return soft(dab(ellipse(x + 8, fy + 2, 36, 9), '#5A3A52', .55), 5) + F;
}
// ding: lines around the bell, same origin as the bell; i = 0 close, 1 wide, 2 fading
export function bellRing(i) {
  const [cx, cy] = [0, 62], arc = (r, a0, a1, w) => { const p = q => [cx + Math.cos(q * Math.PI / 180) * r, cy + Math.sin(q * Math.PI / 180) * r * .94], pts = [0, 1, 2, 3, 4].map(k => p(a0 + (a1 - a0) * k / 4)); return line(pts, w + 5.5, { taper: [.25, .25], peak: .5 }) + line(pts, w, { color: '#FFE27A', taper: [.1, .1], peak: .5 }); };
  const both = (r, a, w) => arc(r, -a, a, w) + arc(r, 180 - a, 180 + a, w), tick = (r0, r1, l, w) => l.map(d => { const a = d * Math.PI / 180, P = r => [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; return line([P(r0), P(r1)], w + 4, { taper: [.4, .9], peak: .7 }) + line([P(r0 + 2), P(r1 - 1)], w, { color: '#FF6B57', taper: [.4, .9], peak: .7 }); }).join('');
  return [() => both(84, 26, 6) + tick(84, 100, [-54, -126, 54, 126], 5), () => both(92, 30, 7) + both(114, 24, 6) + tick(96, 124, [-52, -128, 52, 128], 6), () => both(124, 16, 4.5) + both(143, 11, 3) + tick(128, 146, [-46, -134, 46, 134], 4)][i]();
}
