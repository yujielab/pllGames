// brass.mjs: things of brass: name tags under the portholes, the wheel for the settings, the pegs for the pause.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, sample, poly, at, clip, BRASS, WOOD, S } from '../duelhud/parts.mjs';
import { MINE, HIS } from '../duelhud/duelhud.mjs';
const TAU = Math.PI * 2, N = n => +n.toFixed(2);
export const slot = (x, y, r, a) => cel(ellipse(x, y, r), { fill: '#FFDD7E', shade: '#C97A17', sx: r * .34, sy: r * .4, blur: 0, w: r * .5 + .3 }) + at(x, y, a, 1, `<path d="M${N(-r * .56)} 0H${N(r * .56)}" stroke="${INK}" stroke-width="${N(r * .42)}" stroke-linecap="round"/>`);
/** Small sister of plate_mine / plate_his: 104 x 56, brass frame, enamel field 41 high, a screw at both ends. Only the middle between the caps of 30 is stretched. */
export function tag(mine = true, w = 104, h = 56) {
  const c = mine ? { fill: '#2FC6D2', shade: '#0B7E96', glow: '#A9F5F0' } : HIS, d = rrect(-w / 2, -h / 2, w, h, 12), F = new Fig({ contour: 3, dx: 1.5, dy: 2.6 }).part(d, { ...S(BRASS, 1), w: 3.8 });
  F.raw(cel(rrect(-w / 2 + 7.5, -h / 2 + 7.5, w - 15, h - 15, 7), { ...S(c, 1.1), w: 3.2 }), slot(-w / 2 + 18, 0, 5, 35), slot(w / 2 - 18, 0, 5, 80));
  return F.toString();
}

// ---------- ring of 60, brass from #FFC93C to #C97A17; both round buttons are 88 across ----------
const LIGHT = '#FFF1AE', DEEP = '#D98316', METAL = '#FFC93C';
const hoop = (r, i) => `M${-r},0A${r},${r} 0 1 0 ${r},0A${r},${r} 0 1 0 ${-r},0ZM${-i},0A${i},${i} 0 1 1 ${i},0A${i},${i} 0 1 1 ${-i},0Z`;
const spin = (n, m, a0 = 0) => Array.from({ length: n }, (_, k) => `<g transform="rotate(${a0 + k * 360 / n})">${m}</g>`).join('');
// the enamel behind the spokes, so that the wheel reads on every background
const enamel = r => `<circle r="${r}" fill="#2A78C8"/><path d="M${-r} 0A${r} ${r} 0 0 0 ${r} 0A${r} ${r * .72} 0 0 1 ${-r} 0Z" fill="#1D519E"/>`;
/** The ship's wheel of the settings: eight spokes with round knobs, a nail in the hub. Origin = hub; line and light are the same all around, so it can be turned; after an eighth of a turn it looks as before. down = pushed in: smaller and darker. */
export function wheel(down = false) {
  const m = down ? '#EDAE2C' : METAL, l = down ? '#FFDB74' : LIGHT, d = down ? '#B9660F' : DEEP, R = 32, I = 22.6;
  const under = `<g fill="${INK}" stroke="${INK}"><circle r="${R}" stroke-width="6.600"/>${spin(8, `<path d="M0 -30V-39" stroke-width="10.500"/><circle cy="-39.600" r="8.300" stroke="none"/>`)}</g>`;
  const knob = `<path d="M0 -31V-37" stroke="${m}" stroke-width="4.400"/><circle cy="-39.600" r="5.300" fill="${m}"/><path d="M4 -40.200A4.100 4.100 0 0 1 -.6 -35.600" stroke="${d}" stroke-width="2.400" fill="none" stroke-linecap="round"/><circle cx="-1.500" cy="-41.300" r="1.700" fill="${l}"/>`;
  const spoke = `<path d="M0 -7V-24" stroke="${INK}" stroke-width="8.600"/><path d="M0 -6V-24" stroke="${m}" stroke-width="4.200"/>`;
  const ring = `<path d="${hoop(R, I)}" fill="${m}" fill-rule="evenodd"/><circle r="24.600" fill="none" stroke="${d}" stroke-width="2.800"/><circle r="29.300" fill="none" stroke="${l}" stroke-width="2.200"/><path d="${hoop(R, I)}" fill="none" stroke="${INK}" stroke-width="3.200"/>`;
  const hub = `<circle r="9.800" fill="${m}" stroke="${INK}" stroke-width="3.400"/><circle r="7.200" fill="none" stroke="${d}" stroke-width="1.800"/><circle r="3.900" fill="#EAF1F8" stroke="${INK}" stroke-width="2.600"/>`;
  return `<g transform="scale(${down ? .865 : .92})">${under}${enamel(24)}${spin(8, spoke)}${ring}${spin(8, knob)}${hub}</g>`;
}
/** Two clothes pegs standing upright in the same ring. down = pushed in. */
export function pegs(down = false) {
  const m = down ? '#EDAE2C' : METAL, l = down ? '#FFDB74' : LIGHT, d = down ? '#B9660F' : DEEP, R = 37, I = 29, F = new Fig({ contour: 1.6, dx: down ? .4 : .9, dy: down ? .6 : 1.4 });
  const peg = x => F.part(C([[x - 5.5, -23.500, 's'], [x + 5.5, -23.500, 's'], [x + 7.400, -19], [x + 6.900, -4], [x + 7.600, 12], [x + 7.400, 22.500, 's'], [x + 1.900, 22.500, 's'], [x, 12, 's'], [x - 1.900, 22.500, 's'], [x - 7.400, 22.500, 's'], [x - 7.600, 12], [x - 6.900, -4], [x - 7.400, -19]]), { fill: '#F9CC93', shade: '#B56B3E', glow: '#FFF3DC', shadeOp: .7, glowOp: .9, sx: 2.600, sy: 1.600, lx: 1.800, ly: 1.200, blur: .7, w: 2.800, over: `<path d="M${x} 13V-24" stroke="#8E4F2A" stroke-width="1.900"/>` })
    .raw(`<ellipse cx="${x}" cy="-15.800" rx="2.300" ry="3" fill="${INK}"/>`, cel(rrect(x - 8.600, -8, 17.200, 6.600, 2.600), { fill: '#F1F6FB', shade: '#7F97B6', sx: 1, sy: 2.200, blur: 0, w: 2.600 }));
  peg(-10.500); peg(10.500);
  const under = `<g fill="${INK}"><circle r="${R + 2.800}" cx="${down ? .5 : 1.400}" cy="${down ? .8 : 2.200}"/><circle r="${R + 2.800}"/></g>`;
  return `<g transform="scale(${down ? .94 : 1})">${under}<circle r="${R}" fill="${m}"/><circle r="${I + 2.400}" fill="none" stroke="${d}" stroke-width="3.200"/><circle r="${R - 3.200}" fill="none" stroke="${l}" stroke-width="2.200"/><circle r="${R}" fill="none" stroke="${INK}" stroke-width="3.200"/>${enamel(I)}<circle r="${I}" fill="none" stroke="${INK}" stroke-width="3.200"/>${F}</g>`;
}
