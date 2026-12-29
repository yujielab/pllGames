// The flood that runs over the front of the sill while a cook stands in it up to his chest: one painting for all four cooks (<c>_spill_0/1). Units of the window pictures (origin = middle of the sill), light turquoise like
// the sea of the bay, because at high water it lies in the middle of the open sea: no dark bar, no hard edge, foam on top where the wave breaks over the edge and foam below where it falls into the sea.
//   overflow(frame, { flip })   flip mirrors it (for the cooks whose wave leans to the other side)
import { C, line, soft, uid, rng, sample } from './ink.mjs';
import { SEA } from './water.mjs';
const blob = (x, y, r, q, c, o) => `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${r.toFixed(1)}" ry="${(r * q).toFixed(1)}" fill="${c}"${o ? ` opacity="${o}"` : ''}/>`;
// flat puffs along a line of points [x, y]; r(x) = how big they are there
function froth(P, r, { seed, q = .72, gap = .5, dy = 4 }) {
  const R = rng(seed), L = []; let t = 0;
  while (t < P.length) { const [x, y] = P[Math.floor(t)], a = Math.max(1.6, r(x) * (.72 + R() * .56)); L.push([x + (R() - .5) * 3, y + (R() - .5) * a * .5, a]); t += a * (gap + R() * .3); }
  return L.map(([x, y, a]) => blob(x + 1.2, y + dy * Math.min(1, a / 7), a, q, '#8FD6E0')).join('') + L.map(([x, y, a]) => blob(x, y, a, q, SEA[5])).join('') + L.filter(([, , a], i) => a > 5 && i % 3 === 1).map(([x, y, a]) => blob(x + a * .25, y + a * .24, a * .34, .7, '#D2F0F1')).join('');
}
export function overflow(i = 0, { flip = false } = {}) {
  const k = i ? 1 : 0, id = uid('ov'), g = uid('og'), m = uid('om'), f = uid('of'), w = (a, b) => k ? b : a;
  // three broad tongues; the next drawing lets one run on while the other stops
  const low = [[-182, -6], [-184, w(12, 16)], [-172, w(26, 31)], [-140, w(33, 37)], [-106, w(27, 30)], [-84, w(12, 10)], [-60, w(9, 12)], [-34, w(21, 17)], [4, w(26, 21)], [40, w(19, 22)], [60, w(8, 11)], [84, w(13, 10)], [108, w(29, 25)], [144, w(36, 32)], [174, w(27, 28)], [186, w(12, 9)], [183, -6]];
  const top = Array.from({ length: 20 }, (_, j) => [-176 + j * 18.5, -9 + 3 * Math.sin(j * 1.7 + k * 1.3) + 3 * Math.cos(j / 3.1)]), d = `${C(low, false)}L183 -14L-182 -14Z`;
  const run = (x, a, b, wd, o) => line([[x, a], [x + (x > 0 ? 2 : -2), (a + b) / 2], [x + (x > 0 ? 5 : -5), b]], wd, { color: '#E4FBF6', opacity: o, taper: [.15, .1] });
  const art = `<defs><linearGradient id="${g}" x1="0" y1="-14" x2="0" y2="34" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3FB3C8" stop-opacity="0"/><stop offset=".3" stop-color="#45BACB" stop-opacity=".7"/><stop offset=".6" stop-color="#5CCAD1" stop-opacity=".86"/><stop offset="1" stop-color="#8FE3DF" stop-opacity=".9"/></linearGradient><clipPath id="${id}"><path d="${d}"/></clipPath></defs>` +
    `<path d="${d}" fill="url(#${g})"/><g clip-path="url(#${id})">` + soft(`<path d="${C(low.map(([x, y]) => [x, y - 7]), false)}" fill="none" stroke="#C9F6F0" stroke-width="10" opacity=".75"/>`, 3) +
    [[-164, 2, 20, 5, .55], [-136, -4, 24, 8, .5], [-118, 4, 20, 4, .6], [-16, 0, 16, 5, .55], [10, -4, 17, 8, .45], [122, 2, 22, 5, .55], [142, -4, 26, 8, .5], [170, 3, 20, 4, .55]].map(([x, a, b, wd, o]) => run(x + k * 3, a + k * 2, b + k, wd, o)).join('') + '</g>' +
    froth(sample(low.slice(1, -1), false, 2), x => { const c = Math.min(Math.abs(Math.abs(x) - 142) / 46, Math.abs(x - 4) / 46); return c < 1 ? 8.5 - 4 * c * c : 3; }, { seed: 21, gap: .55 }) +
    // what floats away on the sea
    [[-206, 24, 11], [-192, 36, 7], [-78, 31, 9], [-58, 40, 6], [64, 29, 8], [82, 39, 6], [204, 22, 10], [194, 35, 7], [-8, 42, 8]].map(([x, y, r], j) => blob(x + 1 + k * 3 * (j % 2 ? -1 : 1), y + 2.6, r, .34, '#8FD6E0', .9) + blob(x + k * 3 * (j % 2 ? -1 : 1), y, r, .34, SEA[5])).join('') +
    // where it breaks over the edge: three patches, never a closed ring
    [[-104, 44, 7], [16, 34, 6], [122, 40, 7]].map(([c, b, r], j) => froth(sample(top, false, 2).filter(([x]) => Math.abs(x - c) < b), x => r * (1 - ((x - c) / b) ** 2) + 1.4, { seed: 7 + j, gap: .5, q: .8, dy: 3.4 })).join('');
  // below it all melts into the sea
  const all = `<defs><linearGradient id="${f}" x1="0" y1="26" x2="0" y2="50" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-260" y="-60" width="520" height="160"><rect x="-260" y="-60" width="520" height="160" fill="url(#${f})"/></mask></defs><g mask="url(#${m})">${art}</g>`;
  return flip ? `<g transform="scale(-1 1)">${all}</g>` : all;
}
