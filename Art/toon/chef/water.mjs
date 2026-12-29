// The painted sea of the bay close up: a swell with a thick crest of foam and a soft lower edge, no ink line (water has none in this film). Same colours as sea() in tools.mjs.
import { C, line, soft, uid, rng, sample, tube } from './ink.mjs';
export const SEA = ['#7BE6DF', '#35BDCF', '#1D8EC0', '#86CFE0', '#C9F6F0', '#FFFDF6'];
const n1 = v => +v.toFixed(1), ball = (x, y, r, c, o) => `<circle cx="${n1(x)}" cy="${n1(y)}" r="${n1(r)}" fill="${c}"${o ? ` opacity="${o}"` : ''}/>`;
// a string of foam along a path (list of points): big puffs where `big(x)` says so. Shadow below, white on top, a few bubbles in it
export function foam(P, { seed = 1, r = [6, 12], big = () => 1, gap = .42, shade = 4.6, tone = SEA[3] } = {}) {
  const q = rng(seed), L = []; let t = 0;
  while (t < P.length) { const [x, y] = P[Math.floor(t)], k = big(x, y), a = (r[0] + q() * (r[1] - r[0])) * k; L.push([x + (q() - .5) * 3, y + (q() - .5) * 4 * k, a]); t += a * (gap + q() * .22); }
  return L.map(([x, y, a]) => ball(x + 1.6, y + shade, a, tone)).join('') + L.map(([x, y, a]) => ball(x, y, a, SEA[5])).join('') + L.filter((_, i) => i % 3 === 1).map(([x, y, a]) => ball(x + a * .28, y + a * .34, a * .34, '#D5F1F2')).join('');
}
// fades everything below y0 out until y1
export function fade(art, y0, y1, w = 420) { const g = uid('fg'), m = uid('fm'); return `<defs><linearGradient id="${g}" x1="0" y1="${y0}" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="${-w}" y="-600" width="${w * 2}" height="800"><rect x="${-w}" y="-600" width="${w * 2}" height="800" fill="url(#${g})"/></mask></defs><g mask="url(#${m})">${art}</g>`; }
// swell with the crest line T (points from left to right), filled down to `bottom`
export function swell(T, { seed = 3, bottom = 40, big, streaks = [], y0 = -100, y1 = 20, r = [6, 12] } = {}) {
  const [a, b] = [T[0], T[T.length - 1]], d = `${C(T, false)}L${b[0]} ${bottom}L${a[0]} ${bottom}Z`, g = uid('g'), id = uid('w');
  return `<defs><linearGradient id="${g}" x1="0" y1="${y0}" x2="0" y2="${y1}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="${SEA[0]}" stop-opacity=".82"/><stop offset=".36" stop-color="${SEA[1]}" stop-opacity=".92"/><stop offset="1" stop-color="${SEA[2]}"/></linearGradient><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="url(#${g})"/><g clip-path="url(#${id})">` +
    soft(`<path d="${C(T.map(([x, y]) => [x, y + 17]), false)}" fill="none" stroke="#D6FAF3" stroke-width="13" opacity=".62"/>`, 4) + streaks.map(([p, w = 7, c = SEA[4], o = .8]) => line(p, w, { color: c, opacity: o, taper: [.05, .05] })).join('') + '</g>' + foam(sample(T, false, 3), { seed, r, big });
}
