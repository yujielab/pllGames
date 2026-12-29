// The four film posters without words. poster(who) draws one hanging straight; origin = middle between its two nails.
// Paper 322 x 716: picture y 0..515, name band y 443..536 (middle 0, 490), free paper for text y 545..690.
import * as B from './paint.mjs';
import { C, cel, soft, shine, ellipse, rrect, rng, INK, at } from '../../lib/toon.mjs';
import { cuven } from '../../toon/cuven_chase/cuven.mjs'; import { keel } from '../../toon/keel/keel.mjs'; import { granny } from '../../toon/granny/granny.mjs'; import { chef } from '../../toon/chef/chef.mjs';
const { glow } = B, W = 322, H = 716;
const LIST = {
  cook: { seed: 392, sky: '#FFB28C', ray: '#FF8B6B', band: ['#FF6B57', '#9E2A4A', '#FFB49A'], who: () => at(84, 635, 0, .55, chef({ trail: false })) },
  keel: { seed: 730, sky: '#8FE0DC', ray: '#55C9CB', band: ['#2F86D6', '#173F86', '#8FD0FF'], who: () => at(112, 694, 0, .67, keel()) },
  granny: { seed: 1066, sky: '#FFE08A', ray: '#FFC94F', band: ['#16A5A8', '#0B5A66', '#8CEBE2'], who: () => at(226, 662, 0, .74, granny()) },
  cuven: { seed: 42, sky: '#A9DBF7', ray: '#6DBDEC', band: ['#26407F', '#111E4C', '#7E9BE0'], who: () => `<clipPath id="poc"><path d="M-50 -90H400V285H282V600H-50Z"/></clipPath><g clip-path="url(#poc)">${at(52, 736, 0, .65, cuven())}</g>` /* without the stray half of the burger hand */ } };
const sheet = seed => { const r = rng(seed), j = () => (r() - .5) * 3; return C([[j(), j(), 'c'], [W * .4, j()], [W + j(), j(), 'c'], [W + 1, H * .5], [W + j(), H + j(), 'c'], [W * .55, H + j()], [26, H, 'c'], [2, H - 22, 'c'], [-1, H * .5]]); };
export function poster(name) {
  const { seed, sky, ray, band, who } = LIST[name], a = 15, iw = W - 2 * a, ih = 520, paper = sheet(seed), inner = rrect(a, a, iw, ih, 3), id = 'po' + name; let rays = '';
  for (let i = 0; i < 14; i++) { const q0 = i / 14 * 2 * Math.PI, q1 = q0 + Math.PI / 14, cx = W / 2, cy = 330; rays += `<path d="M${cx},${cy}L${cx + Math.cos(q0) * 900},${cy + Math.sin(q0) * 900}L${cx + Math.cos(q1) * 900},${cy + Math.sin(q1) * 900}Z" fill="${ray}"/>`; }
  return B.defs() + at(-W / 2, -20, 0, 1, soft(`<path d="${paper}" transform="translate(8 14)" fill="#17355E" opacity=".42"/>`, 9) + cel(paper, { fill: '#FFF6E0', shade: '#D9B98A', shadeOp: .5, sx: 6, sy: 8, blur: 8, w: 4.6 }) +
    `<clipPath id="${id}"><path d="${inner}"/></clipPath><g clip-path="url(#${id})"><rect width="${W}" height="${H}" fill="${sky}"/>${rays}${glow(W / 2, 250, 260, 240, '#FFFBE6', .75)}${B.paper(0, 0, W, ih + a, 1)}${who()}</g>` +
    `<path d="${inner}" fill="none" stroke="${INK}" stroke-width="4"/>` +
    cel(C([[a - 7, 470, 'c'], [W / 2, 463], [W - a + 7, 470, 'c'], [W - a + 5, 556, 'c'], [W / 2, 550], [a - 5, 556, 'c']]), { fill: band[0], shade: band[1], glow: band[2], glowOp: .7, sx: 6, sy: 8, lx: 5, ly: 6, blur: 6, w: 4.8 }) +
    [[26, 20], [W - 26, 18]].map(([u, v]) => cel(ellipse(u, v, 10, 9.5), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 3.4 }) + shine(u - 3, v - 3.5, 3, 2)).join(''));
}
/** Only the cook, cut off below the name band: the sheets behind and in front of him are in sheets.mjs. Same place for all four: head in the upper two thirds of the field, 0, 0 = middle between the nails. */
const STAND = { cook: [-94, 652, .66, chef, { trail: false }], keel: [-56, 566, .66, keel], granny: [58, 548, .74, granny], cuven: [-112, 628, .65, cuven] };
export const figure = name => { const [x, y, s, who, o] = STAND[name], id = 'pf' + name; return `<clipPath id="${id}"><path d="M-146 -40H146V490H-146Z"/></clipPath><g clip-path="url(#${id})">${at(x, y, 0, s, who(o))}</g>`; };
export const posterGlow = () => at(-W / 2, -20, 0, 1, soft(`<path d="${sheet(42)}" fill="#FFE98A" stroke="#FFE98A" stroke-width="34" stroke-linejoin="round"/>`, 12));
export { wall } from './roster_wall.mjs';
