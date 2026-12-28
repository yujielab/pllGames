// The posters of the roster as separate sheets, so that they can come alive (Screens/Kit/Poster.swift): hard shadow, paper, picture field, turning rays, sun, frame, [figure of the cook], name band, brass pins.
// Origin of everything that hangs on the wall = the middle between the two nails. Paper x -161..161, y -20..696; picture field x -146..146, y -5..515; band y 443..536; free paper for words y 545..690.
import * as B from './paint.mjs';
import { C, cel, shine, ellipse, rrect, rng, INK, at } from '../../lib/toon.mjs';
const W = 322, H = 716, f = v => +v.toFixed(1);
export const INKS = {
  cook: { sky: '#FFB28C', ray: '#FF8B6B', band: ['#FF6B57', '#9E2A4A', '#FFB49A'] }, keel: { sky: '#8FE0DC', ray: '#55C9CB', band: ['#2F86D6', '#173F86', '#8FD0FF'] },
  granny: { sky: '#FFE08A', ray: '#FFC94F', band: ['#16A5A8', '#0B5A66', '#8CEBE2'] }, cuven: { sky: '#A9DBF7', ray: '#6DBDEC', band: ['#26407F', '#111E4C', '#7E9BE0'] },
};
/** Middle of the rays and of the sun: the face of the cook. */
export const SUN = 172;
const sheet = () => { const r = rng(42), j = () => (r() - .5) * 3; return C([[j(), j(), 'c'], [W * .4, j()], [W + j(), j(), 'c'], [W + 1, H * .5], [W + j(), H + j(), 'c'], [W * .55, H + j()], [26, H, 'c'], [2, H - 22, 'c'], [-1, H * .5]]); };
export const shadow = () => at(-W / 2, -20, 0, 1, `<path d="${sheet()}" fill="#10264A"/>`);
export const paper = () => B.defs() + at(-W / 2, -20, 0, 1, cel(sheet(), { fill: '#FFF6E0', shade: '#D9B98A', shadeOp: .5, sx: 6, sy: 8, blur: 8, w: 4.6 }) + B.clip(sheet(), B.paper(0, 0, W, H, .8)));
/** Fourteen wedges around 0, 0; after 25.7 degrees they look the same again. */
const wedges = (r, fill) => Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 2 * Math.PI, b = a + Math.PI / 14; return `<path d="M0,0L${f(Math.cos(a) * r)},${f(Math.sin(a) * r)}L${f(Math.cos(b) * r)},${f(Math.sin(b) * r)}Z" fill="${fill}"/>`; }).join('');
/** The picture field with resting rays. */
export function field(name) {
  const { sky, ray } = INKS[name], d = rrect(-146, -5, 292, 520, 3);
  return B.defs() + B.clip(d, `<rect x="-150" y="-10" width="300" height="530" fill="${sky}"/>${at(0, SUN, 0, 1, wedges(700, ray))}${B.paper(-146, -5, 292, 520, 1)}`);
}
/** The same rays as a white disc, to be tinted and turned. */
export const rays = () => wedges(312, '#fff');
/** The paper sun behind the head: a disc and a ring, cut out by hand. */
export const sun = () => {
  const r = rng(9), ring = (q, n = 13) => C(Array.from({ length: n }, (_, i) => { const a = i / n * 2 * Math.PI, k = q + (r() - .5) * 3; return [Math.cos(a) * k, Math.sin(a) * k]; }));
  return `<path d="${ring(132)}${ring(124)}" fill="#FFF8E4" fill-rule="evenodd"/><path d="${ring(116)}" fill="#FFF8E4"/>`;
};
/** The ink line around the field, stretchable, 100 x 100 with caps of 20. */
export const frame = () => `<path d="${rrect(-50, -50, 100, 100, 3)}" fill="none" stroke="${INK}" stroke-width="4"/>`;
/** The band for the name, 0, 0 = its middle. */
export function band(name) {
  const [fill, shade, glow] = INKS[name].band;
  return at(-W / 2, -510, 0, 1, cel(C([[8, 470, 'c'], [W / 2, 463], [W - 8, 470, 'c'], [W - 10, 556, 'c'], [W / 2, 550], [10, 556, 'c']]), { fill, shade, glow, glowOp: .7, sx: 6, sy: 8, lx: 5, ly: 6, blur: 6, w: 4.8 }));
}
export const pin = () => `<ellipse cx="4" cy="7" rx="10.500" ry="10" fill="#10264A" opacity=".34"/>` + cel(ellipse(0, 0, 10.5, 10), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 3.6 }) + shine(-3, -3.5, 3, 2);
/** A flash on brass: four points, two of them long. */
export const flash = () => { const d = (a, b, c) => C([[0, -a, 'c'], [c, -c, 's'], [b, 0, 'c'], [c, c, 's'], [0, a, 'c'], [-c, c, 's'], [-b, 0, 'c'], [-c, -c, 's']]); return `<path d="${d(44, 30, 4.6)}" fill="#FFFDF0" stroke="${INK}" stroke-width="3.4" stroke-linejoin="round" paint-order="stroke"/>`; };
