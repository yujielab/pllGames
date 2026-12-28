// bits.mjs: small things around the pranks. slapper(i) spatula with a gloved hand, holdRing(), holdHands(), puddle(), the glass float in pieces, dizzyStars(i), dust(i), softShadow(), plume(i).
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, at, svg, uid, mix, rng, poly } from '../../lib/toon.mjs';
import { fused, GLOVE, openTube } from '../rivals/hands.mjs';
import { rope, knot, star } from './hud_parts.mjs';
import { spatula } from './swatted.mjs';
import { looseFeather } from './swoop.mjs';
import { picture, TINT } from './token.mjs';
import { drop, DROP } from './sea.mjs';
const W = 6.4, D = Math.PI / 180;

// ---------- the spatula as a fly swatter. Origin = middle of the target; hand to the lower right ----------
// blade seen from its flat side at 0,0, handle to the bottom (rot 0); sq = how much the blade is squashed by the blow, bend = the neck gives way
function turner({ sy = 1, bend = 0 } = {}) {
  const F = new Fig({ contour: 4, dx: 1.8, dy: 2.6 }), steel = { fill: '#DCE9F5', shade: '#7F97BC', glow: '#FFFFFF', glowOp: .9, sx: 12, sy: 12, lx: 8, ly: 8, blur: 8, w: W }, y = v => v * sy;
  F.part(tube([[0, y(66), 10], [bend * .5, y(66) + 50, 8], [bend, y(66) + 104, 10]]).d, { ...steel, sx: 4 });
  F.part(tube([[bend, y(66) + 92, 13], [bend * 1.2, y(66) + 170, 18], [bend * 1.1, y(66) + 262, 17], [bend, y(66) + 284, 15]]).d, { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A', sx: 8, sy: 6, blur: 5, w: W, over: line([[bend - 9, y(66) + 120], [bend * 1.2 - 12, y(66) + 170], [bend - 6, y(66) + 220]], 6, { color: '#fff', taper: [.4, .3] }) });
  F.part(C([[-26, y(80), 's'], [26, y(80), 's'], [58, y(38)], [80, y(-42)], [78, y(-72), 's'], [0, y(-84)], [-78, y(-72), 's'], [-80, y(-42)], [-58, y(38)]]), { ...steel, over: [-34, 0, 34].map(x => dab(tube([[x * .7, y(26), 6.5], [x * 1.1, y(-42), 7.5]]).d, INK)).join('') + line([[-62, y(-44)], [-52, y(12)], [-36, y(48)]], 7, { color: '#fff', taper: [.3, .3] }) });
  return [F, bend, y(66)];
}
// fist round the handle, seen from the back: palm behind, thumb on top. Drawn over the handle.
function grip(x, y, rot, s = 1) {
  const F = new Fig({ contour: 3.8 }), g = { ...GLOVE, sx: 7, sy: 8, blur: 5 };
  F.part(tube([[118, 14, 17], [112, 58, 18], [78, 96, 17]], { cap0: .9, cap1: .9 }).d, { ...g, w: 5.6 });
  fused(F, [[[-30, -52], [16, -62], [56, -44], [76, -4], [104, 30], [100, 62], [70, 78], [36, 62], [4, 62], [-28, 50]]], g, 5.6);
  for (const [yy, w, l] of [[-34, 19, -46], [2, 20, -52], [37, 18, -45]]) F.part(tube([[26, yy - 2, w], [-8, yy - 4, w], [l, yy + 1, w * .95]]).d, { ...g, sx: 4, sy: 6, blur: 3, w: 5.6 });
  F.part(tube([[34, -30, 18], [18, -66, 18], [-10, -84, 17]]).d, { ...g, sx: 5, sy: 6, blur: 4, w: 5.6 });
  F.raw(line([[48, -14], [58, -4], [64, 8]], 5), line([[46, 12], [54, 20], [58, 30]], 5));
  return at(x, y, rot, s, F);
}
export function slapper(i = 1) {
  const swish = l => l.map(([p, w]) => line(p, w, { color: '#fff', taper: [.1, .1], opacity: .95 })).join('');
  if (i === 0) { // high above, tipped back, ready
    const [F, b, y] = turner({ sy: .96, bend: -14 }); return at(54, -196, -28, 1, String(F) + grip(b, y + 206, 4, .92)) + [[[-86, -236], [-112, -196], [-112, -150]], [[-116, -262], [-152, -204], [-148, -140]]].map(p => line(p, 7, { taper: [.1, .1] })).join('') + [[[158, -300], [188, -270], [200, -232]], [[176, -330], [216, -292], [232, -240]]].map(p => line(p, 7, { taper: [.1, .1] })).join('');
  }
  if (i === 1) { // smack: blade flat on the target, star behind it
    const st = []; for (let j = 0; j < 26; j++) { const a = j / 26 * Math.PI * 2 + .1, r = j % 2 ? 122 : 178 + (j % 4 ? 26 : -8); st.push([Math.cos(a) * r * 1.12, Math.sin(a) * r * .84, 's']); }
    const [F, b, y] = turner({ sy: .78, bend: 26 });
    return [[[[120, -330], [104, -250], [60, -160]], 26, .9], [[[172, -300], [160, -230], [118, -150]], 18, .75], [[[74, -340], [58, -262], [24, -176]], 14, .7]].map(([q, w, o]) => line(q, w, { color: '#fff', taper: [.9, .25], peak: .8, opacity: o })).join('') + new Fig({ contour: 3.8, dx: 2, dy: 3 }).part(poly(st), { fill: '#FFD23F', shade: '#F58A1F', glow: '#FFF6B8', sx: 12, sy: 12, blur: 8, w: W }) + at(0, 0, -34, 1.12, String(F) + grip(b + 4, y + 206, 6, .92)) +
      [[-196, -118, 34], [-214, 40, 30], [190, -140, 32], [-120, 176, 30], [-60, -214, 28]].map(([x, yy, l]) => { const q = Math.hypot(x, yy); return line([[x, yy], [x + x / q * l, yy + yy / q * l]], 9, { taper: [.5, .9], peak: .75 }); }).join('');
  }
  const [F, b, y] = turner({ sy: 1.05, bend: -26 }); // springs back, blade still humming
  return at(36, -74, -14, 1.04, String(F) + grip(b, y + 206, -4, .92)) + [[[-72, -166], [-92, -118], [-78, -70]], [[-98, -176], [-122, -118], [-104, -58]], [[126, -186], [146, -140], [138, -92]], [[152, -194], [176, -140], [164, -82]]].map(p => line(p, 6.5, { taper: [.1, .1] })).join('') + [[-128, 40, 20, 30], [150, 22, 16, -24], [-54, 76, 15, 8]].map(([x, yy, r, a]) => at(x, yy, a, 1, star(0, 0, r, 5))).join('');
}

// ---------- hold on tight ----------
export function holdRing() {
  const R = 92, ring = rope(Array.from({ length: 33 }, (_, i) => { const a = i / 32 * Math.PI * 2 - 1.1; return [Math.cos(a) * R, Math.sin(a) * R]; }), 17, { contour: 3.2 });
  const halo = `<circle r="${R}" fill="none" stroke="#FFF3B0" stroke-width="34" opacity=".55"/>`;
  return soft(halo, 7) + `<circle r="${R - 6}" fill="#FFFDF6" opacity=".16"/>` + soft(`<circle cx="4" cy="8" r="${R}" fill="none" stroke="#17355E" stroke-width="18" opacity=".3"/>`, 5) + ring + [0, 90, 180, 270].map(a => at(Math.cos((a - 45) * D) * R, Math.sin((a - 45) * D) * R, a - 45 + 90, .92, knot(0, 0, 15, 0))).join('') +
    [0, 90, 180, 270].map(a => { const c = Math.cos(a * D), s = Math.sin(a * D), p = (r, q) => [c * r - s * q, s * r + c * q]; return new Fig({ contour: 2.6, dx: 1, dy: 1.6 }).part(C([[...p(46, 0), 's'], [...p(66, -17), 's'], p(63, 0), [...p(66, 17), 's']]), { fill: '#FFC93C', shade: '#E8861E', glow: '#FFF0A6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 3.8 }).toString(); }).join('');
}
// two gloves on the rim of the round board; origin = middle of the board, the rim is at x -158 and 158
export function holdHands() {
  const one = () => { const F = new Fig({ contour: 3.2, dx: 1.4, dy: 2.2 }), g = { ...GLOVE, sx: 6, sy: 7, blur: 4.5 };
    F.part(tube([[-40, 30, 16], [-12, 60, 16], [28, 62, 14.5]]).d, { ...g, w: 4.8 });                                             // thumb pushes up from below
    F.part(tube([[-112, -14, 15], [-124, 22, 16], [-108, 62, 15]], { cap0: .9, cap1: .9 }).d, { ...g, w: 4.8 });              // rolled cuff
    fused(F, [[[-112, 44], [-116, 6], [-88, -30], [-52, -58], [-14, -58], [4, -30], [2, 20], [-20, 46], [-66, 52]]], g, 4.8);   // back of the hand
    for (const [y, r, l] of [[30, 14.5, 26], [2, 16, 36], [-29, 16, 34]]) { const t = tube([[-30, y - 5, r], [4, y - 9, r * 1.06], [l, y + 5, r * .96]]); F.part(t.d, { ...g, sx: 4, sy: 5, blur: 3, w: 4.8, contour: 0, ink: openTube(t, 4, 4, 2) }); F.edge(t.d, 4.8); }
    F.raw(line([[-60, -36], [-50, -32], [-42, -24]], 4.6), line([[-64, -10], [-53, -7], [-45, 0]], 4.6), line([[-62, 16], [-52, 17], [-44, 23]], 4.6)); return F; };
  return at(-164, 8, 0, 1.08, one()) + `<g transform="translate(164 8) scale(-1.08 1.08)">${one()}</g>` + [[-212, -74, -220, -100], [-244, -58, -262, -80], [212, -74, 220, -100], [244, -58, 262, -80]].map(a => line([[a[0], a[1]], [a[2], a[3]]], 6, { taper: [.3, .8] })).join('');
}
// ---------- puddle, seen from above at a slant ----------
export function puddle() {
  const d = C([[-138, 4], [-120, -18], [-76, -20], [-46, -34], [6, -36], [48, -26], [96, -28], [134, -10], [126, 12], [84, 18], [58, 32], [4, 34], [-40, 24], [-92, 28], [-126, 20]]), F = new Fig({ contour: 2.6, dx: 1, dy: 1.8 });
  F.part(d, { fill: '#86DDE8', shade: '#2A8FC4', shadeOp: .7, glow: '#E9FFFB', glowOp: .9, sx: 5, sy: 7, lx: 5, ly: 5, blur: 4, w: 4 });
  return `<g opacity=".93">${F}</g>` + line([[-100, -4], [-62, -10], [-20, -22]], 6, { color: '#fff', taper: [.3, .3], opacity: .95 }) + shine(6, -25, 6, 3, -4) + `<path d="M20 4a34 11 0 1 0 60 -2" fill="none" stroke="#fff" stroke-width="3" opacity=".75" stroke-linecap="round"/>` + drop(-158, -12, 7, 0, 3.4) + cel(ellipse(158, 20, 9, 5), { ...DROP, sx: 2, sy: 2, lx: 2, ly: 2, blur: 1.5, w: 3.4 });
}

// ---------- glass float in pieces, all with the same origin (middle of the glass, radius 63) ----------
const R = 63, pt = (a, r) => [Math.cos(a) * r, Math.sin(a) * r];
export function floatShell() {                                             // drawn ON TOP of water and icon: glass skin, shines, net, rope
  const c = uid('fs'), g = uid('fg'), n = 8; let o = '';
  o += rope([[-7, -78], [-17, -92], [-10, -108], [6, -110], [16, -96], [8, -78]], 9, { contour: 2.6 });
  o += `<defs><clipPath id="${c}"><circle r="${R}"/></clipPath><radialGradient id="${g}" cx=".42" cy=".36" r=".68"><stop offset="0" stop-color="#EAFBFA" stop-opacity=".10"/><stop offset=".68" stop-color="#CFEFF1" stop-opacity=".22"/><stop offset="1" stop-color="#6FB4C6" stop-opacity=".62"/></radialGradient></defs><g clip-path="url(#${c})"><circle r="${R}" fill="url(#${g})"/>${soft('<path d="M-70 10A70 70 0 0 0 70 10A74 60 0 0 1 -70 10Z" fill="#2B6E92" opacity=".42"/>', 4)}</g><circle r="${R}" fill="none" stroke="${INK}" stroke-width="4"/>`;
  o += line([[-51, -12], [-44, -34], [-24, -50]], 9, { color: '#fff', taper: [.5, .4], opacity: .95 }) + shine(-10, -55, 5, 3.4, -10, .95) + line([[52, 16], [46, 32], [34, 44]], 5, { color: '#fff', taper: [.2, .2], opacity: .7 });
  let net = ''; for (let i = 0; i < n; i++) { const a = (i + .5) / n * Math.PI * 2 - Math.PI / 2, b = a + Math.PI * 2 / n, m = (a + b) / 2, q = [pt(a, 66), pt(a + .16, 59), pt(m, 53.5), pt(b - .16, 59), pt(b, 66)]; net += line(q, 7.4, { taper: [1, 1] }) + line(q, 3.6, { color: '#E9BE7C', taper: [1, 1] }); }
  o += net + rope([...Array(25)].map((_, i) => pt(-Math.PI / 2 + i / 24 * Math.PI * 2, 69)), 10.5, { contour: 2.8 });
  for (let i = 0; i < n; i++) { const [x, y] = pt((i + .5) / n * Math.PI * 2 - Math.PI / 2, 68); o += cel(ellipse(x, y, 8, 7.4), { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF', sx: 2, sy: 2, lx: 2, ly: 2, blur: 1.2, w: 3 }); }
  return o + at(0, -74, 0, .8, knot(0, 0, 14, 0));
}
export function floatBack() {                                              // optional: pale empty glass and its shadow, drawn BEHIND the water
  const g = uid('fb'); return soft('<ellipse cx="4" cy="10" rx="72" ry="72" fill="#17355E" opacity=".28"/>', 6) + `<radialGradient id="${g}" cx=".42" cy=".34" r=".72"><stop offset="0" stop-color="#F4FFFE"/><stop offset=".7" stop-color="#D5ECEE"/><stop offset="1" stop-color="#A5CFD8"/></radialGradient><circle r="${R}" fill="url(#${g})"/>`;
}
export function floatWater(kind = null) {
  const [hi, lo] = kind ? TINT[kind] : ['#35C6CF', '#1B7FB4'], g = uid('fw'); return `<radialGradient id="${g}" cx=".4" cy=".3" r=".78"><stop offset="0" stop-color="${mix(hi, '#FFFFFF', .42)}"/><stop offset=".5" stop-color="${hi}"/><stop offset="1" stop-color="${lo}"/></radialGradient><circle r="62.5" fill="url(#${g})"/>` +
    [[-44, 34, 4], [40, 40, 5], [48, 14, 3], [-52, 8, 3], [-20, 50, 3], [18, 48, 2.6], [50, -20, 2.6], [-34, -40, 2.6]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" fill-opacity=".35" stroke="#fff" stroke-opacity=".8" stroke-width="1.6"/>`).join('');
}
export function floatGlow() { const h = uid('gh'); return `<radialGradient id="${h}"><stop offset=".4" stop-color="#FFF3A0" stop-opacity="1"/><stop offset=".66" stop-color="#FFE26A" stop-opacity=".7"/><stop offset="1" stop-color="#FFE26A" stop-opacity="0"/></radialGradient><circle r="132" fill="url(#${h})"/>` + [-148, -122, -90, -58, -32, -8, 22, 52, 90, 128, 158, 188].map((a, i) => { const k = i % 2 ? .84 : 1; return line([pt(a * D, 90), pt(a * D, 90 + 20 * k)], 7.5, { taper: [.5, .9], peak: .75 }); }).join(''); }
export const icon = kind => picture(kind);

// ---------- ring of dizzy stars: 5 stars on a tilted orbit, four frames bring each star to the place of the next ----------
export function dizzyStars(i = 0) {
  const rx = 128, ry = 34, n = 5, L = []; for (let j = 0; j < n; j++) { const a = (j + i / 4) / n * Math.PI * 2; L.push([Math.cos(a) * rx, Math.sin(a) * ry, 1 + .34 * Math.sin(a), Math.sin(a * 2) * 16, a]); }
  const arc = (a0, a1, w, op) => line(Array.from({ length: 13 }, (_, k) => { const a = a0 + (a1 - a0) * k / 12; return [Math.cos(a) * rx, Math.sin(a) * ry]; }), w, { color: '#FFFDF6', taper: [.05, .4], peak: .8, opacity: op });
  const tail = (a, z) => arc(a - .95, a - .2, 6.5 * z, .95), one = ([x, y, z, r, a]) => tail(a, z) + at(x, y, r, z, star(0, 0, 25, 4.6)); const s = L.slice().sort((p, q) => p[1] - q[1]);
  return at(0, 0, -5, 1, s.map(one).join(''));
}
// ---------- puff of dust, four stages: pop, swell, break up, gone ----------
const DUST = { fill: '#FFF8E6', shade: '#D8B489', shadeOp: .85, sx: 9, sy: 11, blur: 7, w: 5 };
const curl = (x, y, r, m = 1) => line([[x - r * .1 * m, y + r * .5], [x - r * .55 * m, y + r * .1], [x - r * .3 * m, y - r * .45], [x + r * .25 * m, y - r * .4], [x + r * .35 * m, y], [x + r * .05 * m, y + r * .12]], 4.4, { color: '#B98F62', taper: [.1, .3] });
export function dust(i = 0) {
  const cloudOf = (L, curls = []) => { const F = new Fig({ contour: 3.4 }), n = L.map(([x, y, r]) => Array.from({ length: 24 }, (_, k) => [x + Math.cos(k / 24 * 6.2832) * r, y + Math.sin(k / 24 * 6.2832) * r * .92])), d = n.map(p => poly(p)).join(''); F.edge(d, 6); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="10" stroke-linejoin="round"/>`, cel(d, { ...DUST, w: 0 }), curls.map(c => curl(...c)).join('')); return String(F); };
  const kick = l => l.map(p => line(p, 6, { taper: [.2, .7], peak: .7 })).join('');
  if (i === 0) return cloudOf([[-30, -12, 26], [6, -24, 32], [38, -10, 24], [4, 0, 28]], [[6, -22, 24]]) + kick([[[-72, -30], [-96, -44]], [[78, -30], [102, -46]], [[-34, -64], [-44, -88]], [[44, -62], [56, -86]]]);
  if (i === 1) return cloudOf([[-82, -16, 30], [-46, -44, 38], [4, -62, 46], [54, -42, 40], [88, -14, 30], [40, -8, 34], [-10, -6, 36], [-50, -6, 32]], [[4, -56, 38], [-52, -32, 26, -1], [62, -28, 28]]) + kick([[[-126, -50], [-148, -62]], [[130, -50], [152, -64]], [[-64, -110], [-76, -132]], [[70, -110], [84, -132]]]);
  if (i === 2) return cloudOf([[-104, -24, 24], [-78, -42, 26], [-66, -20, 20]], [[-82, -30, 20, -1]]) + cloudOf([[-22, -86, 26], [10, -98, 30], [36, -80, 22]], [[8, -90, 24]]) + cloudOf([[78, -40, 28], [106, -24, 24], [72, -16, 20]], [[86, -30, 21]]) + cloudOf([[-10, -14, 20], [14, -18, 22], [34, -8, 15]], []);
  return cloudOf([[-126, -38, 13], [-112, -46, 15]]) + cloudOf([[-34, -112, 12], [-20, -118, 14]]) + cloudOf([[52, -96, 10]]) + cloudOf([[124, -44, 15], [138, -36, 11]]) + cloudOf([[8, -36, 9]]) + cloudOf([[-70, -72, 8]]) + cloudOf([[84, -14, 9]]);
}
export const softShadow = () => soft('<ellipse rx="108" ry="19" fill="#17355E" opacity=".38"/>', 7);
export const plume = i => i ? looseFeather(0, 0, -34, .62, '#2C2840') : looseFeather(0, 0, 18, .62);
export default () => svg(1900, 1900, '<rect width="1900" height="1900" fill="#8FB4BC"/>', ...[0, 1, 2].map(i => at(260 + i * 620, 460, 0, .9, slapper(i))), at(200, 960, 0, 1, holdRing()), `<ellipse cx="760" cy="960" rx="158" ry="50" fill="#E9C48E" stroke="#211A2C" stroke-width="5"/>`, at(760, 960, 0, 1, holdHands()), at(1250, 960, 0, 1, puddle()), ...['gull', 'ink', 'wave', 'fish'].map((k, i) => at(140 + i * 270, 1290, 0, 1, (i === 1 ? floatGlow() : '') + floatBack() + floatWater(k) + at(0, 1, 0, .92, icon(k)) + floatShell())), at(1220, 1290, 0, 1, floatShell()), at(1420, 1290, 0, 1, floatBack() + floatShell()), ...[0, 1, 2, 3].map(i => at(220 + i * 400, 1530, 0, 1, dizzyStars(i))), ...[0, 1, 2, 3].map(i => at(220 + i * 400, 1800, 0, 1, dust(i))), at(1700, 960, 0, 1, softShadow()), at(1650, 1290, 0, 1, plume(0)), at(1760, 1290, 0, 1, plume(1)));
