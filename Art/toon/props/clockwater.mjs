// clockwater.mjs: the sea that rises inside the life ring of the clock, 0 to 10 = empty to full. It lies on the white disc and under the digits.
import { INK } from '../duelhud/parts.mjs';
const N = n => +n.toFixed(2), R = 37, at = i => R - 2 * R * (i === 0 ? .06 : i / 10);
/** Crest: three humps, 4.5 high, that lean to the right; the phase differs from step to step, so that the wave moves on when it climbs. */
const crest = (i, y0, x0 = -R - 6, x1 = R + 6) => { const l = 2 * R / 3, ph = i * 7.3, o = []; for (let x = x0; x <= x1; x += .75) { const t = (((x + ph) % l) + l) % l / l; o.push([N(x), N(y0 - 4.500 * Math.sin(Math.PI * t ** 1.35) ** .85 + 1.600)]); } return o; };
const L = p => 'M' + p.map(q => q.join(' ')).join('L');
/** A goldfish, 23 long, looks to the right. mood: 0 swims, 1 looks up, 2 gapes. */
function goldfish(mood = 0) {
  const body = 'M-7.200 -.4C-5.200 -5.400 -.4 -7 4 -6C8.400 -5 10.600 -2 10.800 .6C10.600 3.600 7.600 6 3.200 6.200C-1.200 6.400 -5.400 4.400 -7.200 -.4Z', tail = 'M-6 -.4C-8.200 -3.400 -11 -5.600 -13.600 -5.400C-12.600 -2.600 -12.600 1.400 -13.800 4.600C-10.800 4.800 -8 2.800 -6 -.4Z', fin = 'M-1.600 -5.600C-.4 -8.800 3 -10 5.800 -8.800C4.800 -7.800 4.800 -6.800 5 -5.600Z';
  const line = `stroke="${INK}" stroke-width="2.200" stroke-linejoin="round"`, eye = mood === 1 ? [6.600, -2.600, .3, -1] : mood === 2 ? [5.800, -2.400, .2, -.9] : [6, -1.600, .8, .1];
  return `<path d="${tail}" fill="#FF7A1F" ${line}/><path d="${fin}" fill="#FF7A1F" ${line}/><path d="${body}" fill="#FF9A2B" ${line}/><path d="M-5.400 1.600C-2 4.600 4.600 5.200 9 2.200C7.400 4.400 5 5.200 3 5.200C-1 5.400 -3.800 4 -5.400 1.600Z" fill="#E8640F"/><path d="M-3.400 -2.600C-1.400 -4.600 1.400 -5 3 -4.800" stroke="#FFE0A3" stroke-width="1.600" stroke-linecap="round" fill="none"/>`
    + `<circle cx="${eye[0]}" cy="${eye[1]}" r="2.700" fill="#fff" stroke="${INK}" stroke-width="1.100"/><circle cx="${eye[0] + eye[2]}" cy="${eye[1] + eye[3]}" r="1.350" fill="${INK}"/>` + (mood === 2 ? `<ellipse cx="10.200" cy="2" rx="1.700" ry="2.300" fill="#7A1420" stroke="${INK}" stroke-width="1.100"/>` : '');
}
const put = (x, y, r, sx, k, b) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${N(sx * k)} ${k})">${b}</g>`, bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#E9FBFD" stroke="#2C8FA6" stroke-width="1.100"/>`;
// from step 6 on somebody lives in it, below the digits: comes in, swims across, turns round, looks up, wonders
const FISH = { 6: put(-17, 24.500, 4, 1, .92, goldfish()), 7: put(3, 25.500, -4, 1, .95, goldfish()) + bubble(17.500, 19.500, 1.500), 8: put(8, 25, 4, -1, .95, goldfish()) + bubble(-7, 20, 1.400), 9: put(-4, 25, -14, 1, .95, goldfish(1)) + bubble(9, 18.500, 1.700) + bubble(12.500, 14.500, 1.100), 10: put(0, 25, -4, 1, 1, goldfish(2)) + bubble(14, 18.500, 1.900) + bubble(17.500, 13.500, 1.200) };
export function water(i) {
  const y = at(i), top = crest(i, y), low = top.map(([a, b]) => [a, N(b + 4.200)]), id = `cw${i}`, arcs = [];
  for (const [dy, x] of [[13, -20], [13, 9], [24, -7], [24, 21], [37, -24], [37, 4], [51, -10], [51, 16]]) if (y + dy < R - 3) arcs.push(`<path d="M${x - 6} ${N(y + dy + 1)}Q${x - 2.500} ${N(y + dy - 3.200)} ${x + 1} ${N(y + dy)}Q${x + 3.500} ${N(y + dy + 1.800)} ${x + 7} ${N(y + dy - .6)}"/>`);
  return `<clipPath id="${id}"><circle r="${R}"/></clipPath><g clip-path="url(#${id})"><path d="${L(top)}L${R + 6} ${R + 6}L${-R - 6} ${R + 6}Z" fill="#9FE3EA"/>`
    + `<path d="M${R + 4} ${-R}V${R + 4}H${-R}V${R - 4}C-14 ${R - 1} 24 ${R - 6} ${R - 5} -10Z" fill="#7CD2DE" clip-path="url(#${id}b)"/><clipPath id="${id}b"><path d="${L(low)}L${R + 6} ${R + 6}L${-R - 6} ${R + 6}Z"/></clipPath>`
    + `<g fill="none" stroke="#6CC6D4" stroke-width="2" stroke-linecap="round">${arcs.join('')}</g><path d="${L(top)}${L(low.slice().reverse()).replace('M', 'L')}Z" fill="#FFFFFF"/>${FISH[i] ?? ''}<path d="${L(top)}" fill="none" stroke="${i > 3 && i < 7 ? '#46A9BE' : '#2A8BA5'}" stroke-width="${i > 3 && i < 7 ? 1.7 : 2.1}" stroke-linejoin="round"/></g>`;
}
