// medallion.mjs: the pranks as round pictures in a ring of rope. Empty = a sticker still to be earned, filling = colour under a wave of foam, ready = the paper sun behind it (sun.mjs), over = its wooden back.
// All pieces: origin = middle of the disc, the disc has radius 62.5, the rope covers everything beyond 60.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, tube, poly, at, uid, clip, mix, rope, knot, WOOD, BRASS, S } from '../duelhud/parts.mjs';
import { TINT, picture } from '../pranks/token.mjs';
const TAU = Math.PI * 2, N = n => +n.toFixed(2), R = 62.5, pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r], NAVY = '#17355E';

// ---------- empty: outlines of the four motifs, the same shapes as the coloured pictures ----------
const egg = (x, y, w, h, rot) => { const c = Math.cos(rot / 57.3), s = Math.sin(rot / 57.3); return C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]].map(([a, b]) => [x + a * c - b * s, y + a * s + b * c])); };
const SHAPES = {
  gull: { body: C([[-10, -40, 's'], [6, -56, 's'], [12, -44], [26, -54, 's'], [26, -38], [44, -14], [44, 16], [34, 50], [-18, 52], [-30, 30], [-34, 8], [-36, -8], [-28, -32]]), more: [egg(-22, -14, 28, 38, -4), egg(6, -15, 30, 40, 3), C([[24, 8, 's'], [10, 2], [-20, 0], [-46, 4], [-56, 18, 's'], [-50, 24, 's'], [-40, 20], [-36, 34], [-14, 42], [8, 38], [18, 21, 's']])], dots: [[-26, -8, 4.5], [0, -9, 4.5]] },
  ink: { body: C([[-18, -34], [-17, -51], [-5, -58], [6, -50], [8, -37, 's'], [20, -36], [30, -47], [41, -44], [42, -32], [31, -22, 's'], [36, -10], [54, -10], [57, 0], [49, 8], [33, 6, 's'], [24, 14], [23, 27], [14, 34], [6, 27], [4, 17, 's'], [-6, 19], [-7, 40], [-16, 52], [-26, 43], [-25, 16, 's'], [-36, 12], [-48, 13], [-54, 3], [-46, -6], [-33, -7, 's'], [-38, -14], [-52, -16], [-54, -29], [-42, -34], [-28, -26, 's'], [-28, -34], [-24, -42]]), more: [], dots: [] },
  wave: { body: C([[-54, 40, 'c'], [-50, 14], [-43, -3, 's'], [-46, -24], [-30, -30, 's'], [-26, -48], [-6, -46, 's'], [6, -60], [26, -52, 's'], [43, -49], [47, -33, 's'], [57, -21], [54, -4, 's'], [55, 11], [42, 16, 's'], [33, 0], [33, -14, 's'], [16, -12], [4, 2], [10, 20], [30, 28], [50, 27, 'c'], [40, 42, 'c'], [16, 54], [-20, 54], [-42, 44]]), more: [C([[-42, -4, 's'], [-24, -12], [-12, -28, 's'], [-2, -24], [14, -30, 's'], [20, -20], [33, -15, 's']], false), C([[-50, 34, 's'], [-38, 28], [-24, 36, 's'], [-6, 27], [10, 36, 's'], [26, 29]], false)], dots: [] },
  fish: { body: C([[-52, 4], [-44, -20], [-20, -32], [-14, -44, 's'], [0, -35, 's'], [12, -44, 's'], [20, -29, 's'], [31, -31, 's'], [31, -12, 's'], [40, -26], [55, -31, 's'], [51, -6], [57, 20, 's'], [40, 18], [28, 14, 's'], [16, 25], [-8, 32], [-36, 27]]), more: [egg(-24, -10, 26, 32, 0), C([[-2, 6, 's'], [14, 6], [22, 16, 's'], [10, 18], [4, 24, 's']]), C([[-50, 9, 's'], [-56, 6], [-58, 14, 's'], [-58, 21], [-48, 25], [-36, 15, 's']])], dots: [[-26, -6, 4.5]] } };
/** The motif as a dashed line on cream paper, opaque. */
export function empty(kind) {
  const m = SHAPES[kind], id = uid('em'), dash = (d, w, a) => `<path d="${d}" fill="none" stroke="${NAVY}" stroke-width="${w}" stroke-dasharray="${a}" stroke-linecap="round" stroke-linejoin="round"/>`;
  return `<clipPath id="${id}"><circle r="${R}"/></clipPath><g clip-path="url(#${id})"><circle r="${R}" fill="#FFF6E0"/>${at(0, 1, 0, .88, dab(m.body, '#EFD09A') + dash(m.body, 4.8, '8.5 8.6') + m.more.map(d => (kind === 'wave' ? '' : dab(d, '#FFF6E0')) + dash(d, 3.6, '5.5 6.4')).join('') + m.dots.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${NAVY}"/>`).join(''))}</g>`;
}

// ---------- filling ----------
/** The water of a prank, filled to the brim; the game cuts it off at the level. Painted in three steps, no airbrush. */
export function water(kind) {
  const [hi, lo] = TINT[kind], id = uid('fw'), wave = (y, a, l, x0, c, w) => { let o = ''; for (let x = -80 + x0; x < 80; x += l) o += line([[x, y + 2], [x + l * .4, y - a * .5], [x + l * .72, y - a], [x + l * .9, y - a * .3]], w, { color: c, taper: [.1, .3], peak: .66 }); return o; };
  return `<clipPath id="${id}"><circle r="${R}"/></clipPath><g clip-path="url(#${id})"><circle r="${R}" fill="${hi}"/><path d="M-70 18C-40 8 -20 26 6 18S50 8 70 18V70H-70Z" fill="${mix(hi, lo, .5)}"/><path d="M-70 44C-44 36 -20 50 8 43S52 36 70 44V70H-70Z" fill="${lo}"/>` + wave(-34, 7, 46, 0, mix(hi, '#FFFFFF', .5), 4) + wave(-6, 7, 50, 24, mix(hi, '#FFFFFF', .42), 4) + wave(32, 6, 44, 8, mix(hi, '#FFFFFF', .2), 3.6) +
    [[-46, 34, 4.6], [44, 40, 5.4], [50, 4, 3.4], [-52, -4, 3.2], [-20, 53, 3.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${mix(hi, '#FFFFFF', .72)}" stroke="${mix(lo, INK, .35)}" stroke-width="1.8"/>`).join('') + '</g>';
}
/** Its surface: a wave of foam with an ink line, 126 wide, i = 0...3 walks to the right. Origin = middle of the disc at half height; the game makes it as wide as the disc is there. */
export function foam(i) {
  const w = 66, up = [], lo = [], n = 3, l = 2 * w / n, s = -i / 4 * l;
  for (let k = -1; k <= n + 1; k++) { const x = -w + k * l - s; up.push([x, 1, 's'], [x + l * .3, -4.5], [x + l * .66, -9.5], [x + l * .9, -7]); }
  for (let k = n * 2 + 2; k >= -2; k--) { const x = -w + k * l / 2 - s * .5; lo.push([x + l * .25, 8.5 + (k & 1) * 1.5], [x, 4.5, 's']); }
  const d = C([...up, ...lo]), id = uid('ff');
  return `<clipPath id="${id}"><path d="M-63 -30H63V30H-63Z"/></clipPath><g clip-path="url(#${id})">${cel(d, { fill: '#FFFDF6', shade: '#8CC6E4', shadeOp: .9, sx: 0, sy: 3.4, blur: 0, w: 3.6 })}</g>`;
}

// ---------- ring, back, hook ----------
/** Ring of rope with its net and the loop above: lies over everything else. Nothing covers the picture inside, no grey glass. */
export function ring() {
  const n = 8; let o = rope([[-9, -76], [-18.5, -86], [-13.5, -97], [1, -101], [15.5, -97], [19, -86], [10, -76]], 9, { contour: 2.6 }), net = ''; o += `<circle r="62" fill="none" stroke="${INK}" stroke-width="5"/>`;
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * TAU - Math.PI / 2, b = a + TAU / n, m = (a + b) / 2, q = [pt(a, 66), pt(a + .16, 60.5), pt(m, 56), pt(b - .16, 60.5), pt(b, 66)]; net += line(q, 7.6, { taper: [1, 1] }) + line(q, 3.6, { color: '#E9BE7C', taper: [1, 1] }); }
  o += net + rope([...Array(25)].map((_, i) => pt(-Math.PI / 2 + i / 24 * TAU, 69)), 11.5, { contour: 2.8 });
  for (let i = 0; i < n; i++) { const [x, y] = pt((i + .5) / n * TAU - Math.PI / 2, 68); o += cel(ellipse(x, y, 8.4, 7.8), { fill: '#F3D093', shade: '#B5733A', glow: '#FFF3CF', sx: 2.4, sy: 2.4, lx: 2, ly: 2, blur: 0, w: 3 }); }
  return o + at(0, -73, 0, .7, knot(0, 0, 14, 0));
}
/** The wooden back: four boards and two battens. The match is over, nothing can be thrown any more. */
export function back() {
  const id = uid('fb'), xs = [-R, -33, -2, 30, R], tone = ['#C98B5A', '#D79A67', '#C48352', '#D0925F'], r = K.rng(7); let o = '';
  for (let i = 0; i < 4; i++) { const a = xs[i], b = xs[i + 1]; o += `<path d="M${a} -70H${b}V70H${a}Z" fill="${tone[i]}"/>`; for (let k = 0; k < 2; k++) { const x = a + (b - a) * (.3 + .4 * k) + (r() - .5) * 5; o += line([[x, -66], [x + (r() - .5) * 6, -20 + r() * 20], [x + (r() - .5) * 5, 66]], 2.4, { color: '#8A5232', taper: [.2, .2], opacity: .75 }); } }
  o += xs.slice(1, 4).map(x => `<path d="M${x} -70L${x + 1.5} 0L${x - .5} 70" stroke="${INK}" stroke-width="3.4" fill="none"/>`).join('') + `<path d="M${-R} 0A${R} ${R} 0 0 0 ${R} 0A${R} ${R * .74} 0 0 1 ${-R} 0Z" fill="#5B2F1E" opacity=".34"/>`;
  const slat = (y, a) => { const d = C([[-58, y - 9 + a, 's'], [-10, y - 10], [58, y - 9 - a, 's'], [60, y], [58, y + 9 - a, 's'], [6, y + 9.500], [-58, y + 9 + a, 's'], [-60, y]]); return `<path d="${d}" transform="translate(1.500 4)" fill="${INK}" stroke="${INK}" stroke-width="3"/>` + cel(d, { ...S(WOOD, .6), fill: '#E0A874', blur: 1.6, w: 3.4, over: line([[-46, y - 3], [0, y - 4], [40, y - 3]], 2.2, { color: '#FFE3BC', taper: [.3, .3] }) }) + [-40, 41].map(x => cel(ellipse(x, y, 4.400), { fill: '#E3EAF2', shade: '#5D7797', sx: 1.400, sy: 1.800, blur: 0, w: 2.600 })).join(''); };
  return `<clipPath id="${id}"><circle r="${R}"/></clipPath><g clip-path="url(#${id})">${o}${slat(-27, 1.5)}${slat(26, -1.5)}</g>`;
}
/** Full colour, water and picture in one opaque disc. The game shows it from below up to the level and lays the foam on the cut. */
export const medal = kind => `${water(kind)}<clipPath id="md${kind}"><circle r="61"/></clipPath><g clip-path="url(#md${kind})">${at(0, 1, 0, .92, picture(kind))}</g>`;
/** Hook of brass: a sleeve round the thick rope of the pier, the loop of the ring lies in the bow under it. Origin = middle of that rope; the middle of the disc hangs 118 below. */
export function hook() {
  const brass = { ...S(BRASS, .7), blur: 1.4, w: 3.4 };
  return new Fig({ contour: 2.6, dx: 1.2, dy: 1.8 }).part(tube([[-3, 6, 4.6], [-5.5, 17, 4.8], [-2.5, 26, 5], [5, 27, 4.8], [10, 21.5, 4.2]]).d, brass).part(ellipse(10.8, 19.5, 5), brass).toString() + line([[-6, 16], [-5.5, 21], [-3, 25]], 2.4, { color: '#FFF6C8', taper: [.3, .3] }) +
    new Fig({ contour: 2.6, dx: 1.2, dy: 1.8 }).part(C([[-10, -14.5, 's'], [-3, -16.5], [4, -16.5], [10.5, -14.5, 's'], [9.4, 0], [10.5, 14, 's'], [4, 16], [-3, 16], [-10, 14, 's'], [-9, 0]]), { ...S(BRASS, 1), blur: 2, w: 3.4, over: `<path d="M-14 -10.500Q0 -13 14 -10.500M-14 10Q0 12.500 14 10" fill="none" stroke="#B9660F" stroke-width="2.200"/>` + line([[-5.5, -7], [-5, 0], [-5.5, 6.5]], 3, { color: '#FFF6C8', taper: [.3, .3] }) }).toString();
}
