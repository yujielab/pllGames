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
/** A paper label with the print of a rubber stamp: whose cook this is. 0, 0 = its middle; free for words 146 x 40. The print keeps its distance from the word, or the word gets lost on a small telephone. */
export const stamp = color => `<path d="${rrect(-88, -31, 176, 62, 10)}" transform="translate(3 5)" fill="#10264A" opacity=".4"/>` + cel(rrect(-88, -31, 176, 62, 10), { fill: '#FFF9EA', shade: '#E8CFA0', sx: 3, sy: 4, blur: 3, w: 3.6 }) + `<path d="${rrect(-81, -24.500, 162, 49, 7)}" fill="none" stroke="${color}" stroke-width="3.2" stroke-dasharray="64 3 98 2.5 38 4 130 3"/>`;
/** The score of the evening on a luggage label. 0, 0 = where its string comes out from under the ticket of the last room; free for digits 122 x 40 around 0, 62. */
export const score = () => {
  const d = C([[-56, 25, 'c'], [55, 24, 'c'], [76, 43, 'c'], [74, 95, 'c'], [-75, 97, 'c'], [-77, 45, 'c']]), string = `<path d="M-3,-30C-7,-8 -5,12 0,34M4,-30C8,-10 6,14 1,34" fill="none" stroke-linecap="round"`;
  return `<path d="${d}" transform="translate(4 6)" fill="#10264A" opacity=".34"/>` + cel(d, { fill: '#FFF6E0', shade: '#DDB684', sx: 4, sy: 5, blur: 4, w: 4 }) + `<path d="${C([[-50, 33, 'c'], [49, 32, 'c'], [68, 48, 'c'], [66, 87, 'c'], [-67, 89, 'c'], [-69, 49, 'c']])}" fill="none" stroke="#C98B5A" stroke-width="2.4" stroke-dasharray="7 5"/>`
    + `<circle cx="0" cy="36" r="6.4" fill="#7A4A12" stroke="${INK}" stroke-width="2.6"/>` + string + ` stroke="${INK}" stroke-width="7"/>` + string + ` stroke="#F2D6A2" stroke-width="3"/>`;
};
export const pin = () => `<ellipse cx="4" cy="7" rx="10.500" ry="10" fill="#10264A" opacity=".34"/>` + cel(ellipse(0, 0, 10.5, 10), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 3.6 }) + shine(-3, -3.5, 3, 2);
/** A flash on brass: four points, two of them long. */
export const flash = () => { const d = (a, b, c) => C([[0, -a, 'c'], [c, -c, 's'], [b, 0, 'c'], [c, c, 's'], [0, a, 'c'], [-c, c, 's'], [-b, 0, 'c'], [-c, -c, 's']]); return `<path d="${d(44, 31, 8)}" fill="#FFFDF0" stroke="#7A4A12" stroke-width="4.4" stroke-linejoin="round" paint-order="stroke"/>` + `<path d="${d(26, 18, 5)}" fill="#FFF3B0"/>`; };
