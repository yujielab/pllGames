// token.mjs: prank tokens. token(kind, fill) with 'gull' | 'ink' | 'wave' | 'fish' | 'fog' | 'swap', fill 0..1. Origin = centre of the float, 150 across, knot on top reaches y -106.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, svg, uid, mix, poly, sample } from '../../lib/toon.mjs';
import { P as G, YEL, WHITE } from './gull_parts.mjs';
import { rope, knot, pops, star } from './hud_parts.mjs';
import { BLU, FIN, DROP } from './sea.mjs';
const W = 4.6, S = { sx: 5, sy: 6, lx: 4, ly: 4, blur: 4, w: W };
const fig = () => new Fig({ contour: 2.4, dx: 1, dy: 1.6 });
// liquid colours: every prank has its own, so that they differ even as a blur of colour
export const TINT = { gull: ['#3F9CF0', '#1D57B8'], ink: ['#FFD03A', '#F0901E'], wave: ['#FF7F66', '#D43A55'], fish: ['#FFB04A', '#E8692C'], fog: ['#8E7BE6', '#4E3FAE'], swap: ['#54C98A', '#1E8D74'] };
TINT.fish = ['#4FD6C4', '#1A9AA8'];
const pics = {
  gull() { const F = fig();
    F.part(C([[-10, -40, 's'], [6, -56, 's'], [12, -44], [26, -54, 's'], [26, -38], [44, -14], [44, 16], [34, 52], [-20, 54], [-30, 30], [-34, -8], [-28, -32]]), { ...WHITE, ...S, sx: 8, sy: 8, blur: 6 });
    F.raw(eye(-22, -14, 28, 38, { rot: -4, look: [-.6, .3], line: 4, pw: .52, ph: .5 }), eye(6, -15, 30, 40, { rot: 3, look: [-.6, .3], line: 4, pw: .52, ph: .5 }));
    F.part(C([[24, 8, 's'], [10, 2], [-20, 0], [-46, 4], [-56, 18, 's'], [-50, 24, 's'], [-40, 20], [-8, 22], [18, 20]]), { ...YEL, ...S });
    F.part(C([[18, 20, 's'], [-8, 22], [-38, 20, 's'], [-34, 36], [-14, 42], [8, 38]]), { ...YEL, ...S, fill: '#F79A1E' });
    return F + shine(-22, 9, 9, 3, -4); },
  ink() { const F = fig(), lob = (a, l, w) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return tube([[c * 14, s * 14 - 8, 13], [c * 28, s * 26 - 8, w * .8], [c * l, s * l * .92 - 8, w]]).d; };
    const O = { fill: '#3A2D74', shade: '#0F0826', shadeOp: .9, glow: '#8470E0', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 0, contour: 5 };
    [lob(-158, 47, 9), lob(-118, 42, 7), lob(-76, 44, 9.5), lob(-34, 46, 7.5), lob(8, 48, 9), lob(166, 46, 7), tube([[-16, 0, 13], [-17, 26, 7], [-17, 44, 9]]).d, tube([[14, 0, 13], [14, 18, 6.5], [14, 30, 8]]).d].forEach(d => F.part(d, O));
    F.raw(cel(C([[-32, -10], [-24, -32], [0, -38], [26, -30], [34, -8], [24, 12], [0, 18], [-24, 12]]), { ...O, sx: 6, sy: 6 }));
    return F + line([[-22, -6], [-19, -19], [-7, -27]], 8, { color: '#fff', taper: [.6, .5] }) + shine(6, -27, 4.4, 3.2) + shine(-20, 41, 2.6, 4, 0) + shine(-45, -28, 2.6, 2, -30) + shine(5, -52, 3, 2.2, -20); },
  wave() { const F = fig();
    F.part(C([[-54, 38, 'c'], [-44, 2], [-22, -32], [12, -46], [42, -32], [52, -6], [42, 8, 's'], [32, -8], [16, -12], [4, 2], [10, 20], [30, 28], [54, 26, 'c'], [54, 60, 'c'], [-54, 60, 'c']]), { fill: '#35C6DE', shade: '#1468B0', glow: '#B5F6F2', ...S, over: line([[-32, 34], [-24, 0], [0, -22]], 5, { color: '#fff', opacity: .8 }) });
    F.part(C([[-42, -4, 's'], [-46, -24], [-30, -30, 's'], [-26, -48], [-6, -46, 's'], [6, -62], [26, -52, 's'], [44, -52], [48, -34, 's'], [64, -22], [58, -4, 's'], [58, 12], [42, 16, 's'], [34, 0], [34, -16, 's'], [20, -20], [14, -30, 's'], [-2, -24], [-12, -28, 's'], [-24, -12]]), { fill: '#FFFDF6', shade: '#7DBFDC', ...S });
    F.part(C([[-56, 40, 's'], [-40, 30], [-24, 38, 's'], [-6, 28], [10, 38, 's'], [28, 28], [44, 36, 's'], [58, 30], [58, 62, 'c'], [-58, 62, 'c']]), { fill: '#FFFDF6', shade: '#7DBFDC', ...S });
    return String(F); },
  fish() { const F = fig();
    F.part(C([[26, 0, 's'], [40, -26], [56, -32, 's'], [52, -6], [58, 20, 's'], [40, 20]]), { ...FIN, ...S });
    F.part(C([[-22, -22, 'c'], [-14, -44, 's'], [0, -34, 's'], [12, -44, 's'], [20, -28, 's'], [30, -32, 's'], [30, -8, 'c']]), { ...FIN, ...S });
    F.part(C([[-52, 2], [-44, -20], [-18, -32], [12, -24], [34, -6], [38, 4], [20, 22], [-8, 32], [-38, 26]]), { ...BLU, ...S, sx: 7, sy: 8, detail: dab(C([[-60, 14], [-20, 10], [10, 12], [44, 0], [44, 44, 'c'], [-60, 44, 'c']]), '#FFF1D6') });
    F.part(C([[-2, 6, 's'], [14, 6], [22, 16, 's'], [10, 18], [4, 24, 's']]), { ...FIN, ...S, w: 3.8 });
    F.raw(eye(-24, -10, 26, 32, { look: [-.3, .4], line: 4, pw: .5, ph: .5 }), line([[-44, -34], [-28, -34], [-10, -22]], 9, { taper: [.4, .7], peak: .7 }));
    F.raw(new Fig({ contour: 2, dx: .8, dy: 1.4 }).part(C([[-34, 14, 's'], [-46, 4], [-58, 6], [-58, 14, 's'], [-60, 22], [-48, 26]]), { ...FIN, fill: '#FF7460', ...S, w: 4 }).toString());
    return String(F); },
  fog() { const F = fig(), c = '#FFFDF6';
    F.part(C([[-54, 18], [-52, -2], [-36, -10, 's'], [-34, -34], [-8, -44], [14, -34, 's'], [30, -38], [46, -24], [44, -8, 's'], [58, 2], [54, 22], [36, 28], [-34, 28]]), { fill: c, shade: '#8FA3E0', glow: '#fff', ...S, sx: 7, sy: 9, blur: 6, over: '' });
    F.raw(line([[-40, 14], [-10, 16], [14, 8], [18, -10], [4, -22], [-12, -16], [-12, -4], [0, -2]], 7, { color: '#6E7FCC', taper: [.1, .4], peak: .6 }) + line([[24, 14], [40, 12], [42, 0]], 6, { color: '#6E7FCC', taper: [.1, .3] }));
    [[-46, 42, 26], [0, 44, 46]].forEach(([x, y, l]) => F.part(tube([[x, y, 5.5], [x + l / 2, y - 2, 5.5], [x + l, y, 5.5]]).d, { fill: c, shade: '#8FA3E0', ...S, sx: 2, sy: 3, blur: 1.5, w: 4 }));
    return String(F); },
  swap() { const F = fig(), arrow = (a, col) => { const D = Math.PI / 180, R = 36, p = t => [Math.cos(t * D) * R, Math.sin(t * D) * R], n = (t, k) => [Math.cos(t * D) * (R + k), Math.sin(t * D) * (R + k)], o = [];
      for (let i = 0; i <= 10; i++) o.push(n(a + i * 11, 9.5)); o.push(n(a + 110, 23), n(a + 152, 1), n(a + 110, -21)); for (let i = 10; i >= 0; i--) o.push(n(a + i * 11, -8)); F.part(poly(o), { ...col, ...S, w: W + .4 }); };
    arrow(196, { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFC0A8' }); arrow(16, { fill: '#FFD23F', shade: '#F0861E', glow: '#FFF6B8' });
    return F + line([[-26, -30], [-10, -40], [8, -40]], 5, { color: '#fff', taper: [.3, .3], opacity: .9 }) + line([[34, 14], [28, 26], [18, 34]], 4.6, { color: '#fff', taper: [.3, .3], opacity: .9 }); },
};
export const KINDS = ['gull', 'ink', 'wave', 'fish', 'fog', 'swap'];
export const picture = kind => pics[kind]();
export function token(kind, fill = 1) {
  const [hi, lo] = TINT[kind], full = fill >= 1, R = 63, c = uid('tk'), l = uid('tl'), g = uid('tg'), gs = uid('ts'), y = R - 4 - Math.min(1, fill) * (R * 2 - 8), full2 = full ? -80 : y;
  let o = '';
  if (full) { const h = uid('th'); o += `<radialGradient id="${h}"><stop offset=".5" stop-color="#FFF3A0" stop-opacity=".95"/><stop offset=".72" stop-color="#FFE26A" stop-opacity=".55"/><stop offset="1" stop-color="#FFE26A" stop-opacity="0"/></radialGradient><circle r="116" fill="url(#${h})"/>`; }
  else o += soft(`<ellipse cx="4" cy="10" rx="72" ry="72" fill="#17355E" opacity=".26"/>`, 6);
  // rope loop above
  o += rope([[-7, -78], [-17, -92], [-10, -108], [6, -110], [16, -96], [8, -78]], 9, { contour: 2.6 });
  // glass and liquid
  const surf = `M-90 ${full2}C-60 ${full2 - 7} -36 ${full2 - 6} -8 ${full2}S50 ${full2 + 7} 90 ${full2 - 2}V90H-90Z`;
  const pic = at(0, 1, 0, .92, picture(kind));
  o += `<defs><clipPath id="${c}"><circle r="${R}"/></clipPath><clipPath id="${l}"><path d="${surf}"/></clipPath><radialGradient id="${g}" cx=".4" cy=".3" r=".75"><stop offset="0" stop-color="${mix(hi, '#FFFFFF', full ? .5 : .28)}"/><stop offset=".5" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></radialGradient>` +
    `<filter id="${gs}" x="-20%" y="-20%" width="140%" height="140%" color-interpolation-filters="sRGB"><feColorMatrix values=".22 .30 .10 0 .30  .20 .32 .10 0 .36  .18 .30 .14 0 .42  0 0 0 .8 0"/></filter></defs>` +
    `<g clip-path="url(#${c})"><circle r="${R}" fill="${mix('#DDF3F2', lo, .14)}"/><circle r="${R}" fill="none" stroke="${mix('#8FC4CC', lo, .35)}" stroke-width="22" opacity=".35"/>` + (full ? '' : `<g filter="url(#${gs})">${pic}</g>`) +
    `<g clip-path="url(#${l})"><rect x="-70" y="${full ? -R : Math.min(-R, -R)}" width="140" height="${2 * R}" fill="url(#${g})"/>` + [[-44, 38, 4], [40, 44, 5], [48, 20, 3], [-50, 14, 3], [-24, 52, 3]].map(([x, yy, r]) => `<circle cx="${x}" cy="${yy}" r="${r}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/>`).join('') + `${pic}</g>` +
    (full ? '' : `<path d="${surf.split('V90')[0]}" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>`) +
    soft(`<path d="M-70 10A70 70 0 0 0 70 10A74 62 0 0 1 -70 10Z" fill="${lo}" opacity=".55"/>`, 4) + `</g><circle r="${R}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  // glass shine
  o += line([[-51, -12], [-44, -34], [-24, -50]], 9, { color: '#fff', taper: [.5, .4], opacity: .95 }) + shine(-10, -55, 5, 3.4, -10, .95) + line([[52, 16], [46, 32], [34, 44]], 5, { color: '#fff', taper: [.2, .2], opacity: .7 });
  // net: ring of rope, short knotted loops hug the edge of the glass
  const n = 8, pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r]; let net = '';
  for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2 - Math.PI / 2, b = a + Math.PI * 2 / n, m = (a + b) / 2, q = [pt(a, 66), pt(a + .16, 59), pt(m, 53.5), pt(b - .16, 59), pt(b, 66)]; net += line(q, 7.4, { taper: [1, 1] }) + line(q, 3.6, { color: '#E9BE7C', taper: [1, 1] }); }
  o += net + rope([...Array(25)].map((_, i) => pt(-Math.PI / 2 + i / 24 * Math.PI * 2, 69)), 10.5, { contour: 2.8 });
  for (let i = 0; i < n; i++) { const [x, yy] = pt((i + .5) / n * Math.PI * 2 - Math.PI / 2, 68); o += cel(ellipse(x, yy, 8, 7.4), { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF', sx: 2, sy: 2, lx: 2, ly: 2, blur: 1.2, w: 3 }); }
  o += at(0, -74, 0, .8, knot(0, 0, 14, 0));
  if (full) o += pops(0, 0, 88, 106, [-148, -122, -58, -32, -8, 22, 52, 128, 158, 188], 7) + at(50, -48, 12, 1, `<path d="M0-22Q3-4 20 0Q3 4 0 22Q-3 4 -20 0Q-3-4 0-22Z" fill="#fff" stroke="${INK}" stroke-width="3" stroke-linejoin="round" paint-order="stroke"/>`);
  return o;
}
export default () => svg(1500, 760, '<rect width="1500" height="760" fill="#BFE8EA"/>', ...KINDS.map((k, i) => at(140 + i * 245, 150, 0, 1, token(k, 1)) + at(140 + i * 245, 400, 0, 1, token(k, [.5, .35, .7, .15, .6, .85][i])) + at(100 + i * 100, 600, 0, .4, token(k, 1)) + at(800 + i * 100, 600, 0, .4, token(k, .5))));
