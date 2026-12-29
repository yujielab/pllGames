// boxes.mjs: the ingredient crates and bottles one by one, at rest and in the moment they are pressed (on). Crate origin = middle of its lower front edge, bottle origin = foot.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rpoly, soft } from '../../lib/toon.mjs';
import { leafy, wheel, wholeTomato, onionRing, wholeOnion, chip, gherkin, cheeseStack, warmSlice, friedEgg, pile, G, PAINT, SAUCE } from './crates.mjs';
import { paw, put } from './bits.mjs';
import { drop } from '../food/states.mjs';
const W = 4.2;
// piece, x, y, rotation, scale | where it is while the crate is hit: x, y, rotation
const PILE = {
  lettuce: [[() => leafy(3, 1, 1), -21, -12, -24, .86, -34, -30, -46], [() => leafy(8, 1, 1), 22, -12, 25, .86, 36, -28, 48], [() => leafy(5, 1, 0), 1, -14, 2, .98, 3, -46, -8], [() => leafy(9, 1, 0), -19, 6, -30, .72, -26, -2, -40], [() => leafy(4, 1, 0), 20, 6, 32, .72, 27, -4, 44], [() => leafy(6, 1, 2), 1, 10, 4, .8, -2, -8, 12]],
  tomato: [[wholeTomato, -17, -22, -8, 1, -21, -54, -24], [() => wheel(29, .8), 27, -42, 0, 1, 37, -64, 24], [() => wheel(30, .2), -22, -10, 0, 1, -28, -18, -16], [() => wheel(31, 1.1), 20, -5, 0, 1, 24, -17, 14]],
  onion: [[wholeOnion, 17, -20, 9, 1, 25, -46, 24], [() => onionRing(28, .5), -25, -43, 0, 1, -34, -76, -10], [() => onionRing(31, .52), 22, -7, 0, 1, 25, -15, 0], [() => onionRing(30, .46), -20, -5, 0, 1, -23, -20, 0]],
  pickles: [[gherkin, -21, -10, -15, 1.05, -33, -24, -32], [gherkin, 20, -8, 18, 1.02, 33, -24, 36], [() => chip(24, .2), -1, -40, 0, 1, 2, -78, 30], [() => chip(25, .1), -29, -12, 0, 1, -32, -22, -20], [() => chip(25, .5), 29, -13, 0, 1, 33, -26, 20], [() => chip(26, .3), 0, -3, 0, 1, 0, -22, 10]],
  cheddar: [[cheeseStack, 0, -3, 0, 1.02, 0, -12, 0]],
  egg: [[() => friedEgg(1, 32), -19, -52, -8, 1, -31, -76, -26], [() => friedEgg(4, 32), 17, -46, 8, 1, 31, -66, 24], [() => friedEgg(2.2, 37), -3, -13, 0, 1, -2, -30, 4]],
};
// One board high, and it ends 11 above its origin: between the rows of crates and above the bottles bare wood is to be seen, so that every crate reads as one thing.
export function box(food, blue, { on = false } = {}) {
  const X = 0, H = on ? 27 : 32, B = -11, Y = B - H, p = PAINT[blue ? 0 : 1], hw = on ? 55 : 52, bow = on ? 3.5 : 0, F = new Fig({ contour: 2.8 }), m = H / 2;
  F.part(rpoly([[-hw + 9, Y - (on ? 26 : 32), 5], [hw - 9, Y - (on ? 26 : 32), 5], [hw - 1, Y + 4, 4], [-hw + 1, Y + 4, 4]]), { fill: '#5A2F2C', shade: '#1F1022', shadeOp: .8, sx: -6, sy: -12, blur: 6, w: W, detail: dab(`M-60,${Y - 34}H60V${Y - (on ? 18 : 24)}H-60Z`, p.fill, .9) });
  let o = String(F) + put([X, Y], pile(PILE[food].map(([f, x, y, r, s, x2, y2, r2]) => on ? G(f(), x2, y2, r2, s) : G(f(), x, y, r, s))), .95);
  const Q = new Fig({ contour: 2.8 }), s = blue ? 1 : -1, board = (y0, y1, k) => C([[-hw + k, y0 + s, 's'], [0, y0], [hw - k, y0 - s, 's'], [hw - k + bow, (y0 + y1) / 2], [hw - 1 - k, y1 - s * .6, 's'], [0, y1], [-hw + 1 + k, y1 + s * .6, 's'], [-hw + k - bow, (y0 + y1) / 2]]);
  Q.part(board(Y, B, 0), { ...p, shadeOp: .65, glowOp: .8, sx: 6, sy: 8, lx: 4, ly: 4, blur: 5, w: W, over: line([[-44, Y + 6], [-10, Y + 5 - s], [30, Y + 5 - s]], 3.4, { color: '#fff', taper: [.3, .1], opacity: .95 }) + [[-24, .5, 10], [-4, .74, 26]].map(([x, q, n]) => line([[x, Y + H * q], [x + n, Y + H * q + 1.5], [x + n + 24, Y + H * q]], 2, { color: p.dark, opacity: .5 })).join('') });
  for (const [x, y] of [[-hw + 9, Y + m * .62], [hw - 9, Y + m * .62], [-hw + 9.5, Y + m * 1.42], [hw - 9.5, Y + m * 1.42]]) Q.raw(dab(ellipse(x + .8, y + 1, 3.6), INK, .7) + dab(ellipse(x, y, 3), '#FFD67A') + shine(x - .8, y - 1, 1.1, .9));
  o += Q; if (food === 'cheddar') o += put([0, Y], warmSlice(), .96).replace(')"', on ? ') translate(3 -25) rotate(-7)"' : ')"');
  if (on) o += [[-66, -38, -82, -44], [-67, -22, -86, -22], [68, -40, 84, -46], [69, -22, 88, -22]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, { taper: [.4, .9], peak: .7 })).join('');
  return soft(dab(rpoly([[-46, -34, 8], [58, -36, 8], [62, B + 8, 8], [-42, B + 9, 8]]), '#5A3A52', .5), 5) + o;
}
const PIC = {
  house: paw(0, 0, .98, '#17355E'),
  ketchup: dab(C([[-13, 1], [-10, -9], [-1, -10], [2, -10], [11, -8], [14, 2], [8, 11], [0, 13], [-8, 11]]), '#EE3630') + dab(C([[0, -8, 's'], [-8, -5, 'c'], [-5, -11], [-9, -15, 'c'], [-1, -13], [3, -18, 'c'], [4, -12], [10, -13, 'c'], [6, -8], [8, -4, 'c']]), '#4E9A2E') + shine(-7, -1, 2, 3.4, 20),
  mustard: [0, 72, 144, 216, 288].map(a => `<ellipse cx="0" cy="-10" rx="5.6" ry="7.6" transform="rotate(${a})" fill="#FFC825" stroke="#C9720E" stroke-width="1.6"/>`).join('') + dab(ellipse(0, 0, 4.6), '#C9720E') };
export function flask(name, { on = false } = {}) { // chubby squeeze bottle, 122 tall, 74 wide; on = pinched in the middle, sauce shoots out
  const s = SAUCE[name], F = new Fig({ contour: 3.4, dx: 1.4, dy: 2 }), T = on ? 7 : 0, t = b => `<g transform="translate(0 ${T}) rotate(${on ? 4 : 0} 0 -86)">${b}</g>`, top = new Fig({ contour: 3.4, dx: 1.4, dy: 2 });
  top.part(C([[-4.500, -120], [0, -123], [4.500, -120], [8, -105], [14, -92, 'c'], [-14, -92, 'c'], [-8, -105]]), { fill: s.tip, shade: s.shade, glow: s.glow, sx: 4, sy: 2, lx: 3, ly: 2, blur: 2, w: W });
  const body = on ? [[-34, -80], [-38, -64], [-25, -42], [-25, -34], [-39, -16], [-35, 0, 's'], [0, 6], [35, 0, 's'], [39, -16], [25, -34], [25, -42], [38, -64], [34, -80], [18, -87], [-18, -87]] : [[-32, -81], [-36, -63], [-33, -42], [-37, -17], [-33, 0, 's'], [0, 6], [33, 0, 's'], [37, -17], [33, -42], [36, -63], [32, -81], [18, -88], [-18, -88]];
  F.part(C(body), { fill: s.fill, shade: s.shade, shadeOp: .75, glow: s.glow, glowOp: .85, sx: 11, sy: 8, lx: 6, ly: 5, blur: 6, w: 4.8, detail: soft(dab(ellipse(14, -7, 26, 14), s.shade, .4), 6), over: on ? dab(C([[-31, -62], [-29, -75], [-20, -80], [-22, -66], [-26, -57]]), '#fff', .92) + shine(-32, -16, 3, 6, 10, .9) : dab(C([[-29, -51], [-30, -66], [-25, -77], [-18, -80], [-20, -66], [-19, -51], [-22, -46]]), '#fff', .92) + shine(-26, -37, 3, 4.600, 0, .9) });
  top.part(C([[-23, -84, 's'], [-19, -98, 's'], [0, -101], [19, -98, 's'], [23, -84, 's'], [0, -79]]), { fill: s.cap, shade: s.capS, glow: '#FFFFFF', glowOp: .7, sx: 6, sy: 4, lx: 3, ly: 3, blur: 3, w: W, over: [-10, 0, 10].map(x => line([[x * .9, -96], [x * 1.1, -85]], 2.4, { color: s.capS, taper: [.6, .6], opacity: .8 })).join('') });
  F.raw(`<g transform="translate(1 ${on ? -36 : -40}) scale(${on ? '.84 .98' : 1})">` + cel(ellipse(0, 0, 24, 20.500), { fill: '#FFF7E4', shade: '#D9AE74', shadeOp: .6, sx: 4, sy: 4, blur: 3, w: 3.400, detail: PIC[name] }) + '</g>');
  let o = String(F) + t(String(top));
  if (on) { const S = new Fig({ contour: 2.6, dx: 1, dy: 1.6 }); S.part(C([[3, -112], [1, -124], [-3, -138], [2, -152], [12, -158], [22, -152], [21, -142], [13, -140], [11, -130], [13, -112]]), { fill: s.fill, shade: s.shade, glow: s.glow, sx: 3, sy: 4, blur: 2, lx: 3, ly: 3, w: 4, over: line([[4, -134], [6, -146], [12, -151]], 4, { color: '#fff', taper: [.4, .4] }) });
    o = String(S) + o + drop(-17, -142, 150, .5, s.fill) + drop(36, -138, 205, .56, s.fill) + [[-50, -48, -36, -42], [-53, -34, -38, -34], [50, -48, 36, -42], [53, -34, 38, -34]].map(([a, b, c, d]) => line([[a, b], [c, d]], 5.5, { taper: [.9, .4], peak: .3 })).join(''); }
  return soft(dab(ellipse(5, 2, 40, 9), '#5A3A52', .45), 4) + o;
}
// long low shelf for three bottles, 330 wide. Origin = middle of the top edge of the front; the bottles stand 14 below it. low = a flatter front for windows that end right below the bottles
export function shelfFront(low = false) {
  const Q = new Fig({ contour: 2.8 }), p = PAINT[1], h = low ? 28 : 41, band = low ? [12, 21] : [17, 30];
  Q.part(rpoly([[-163, 1, 6], [163, -1, 6], [160, h, 7], [-160, h + 1, 7]]), { ...p, shadeOp: .7, glowOp: .8, sx: 8, sy: 9, lx: 4, ly: 4, blur: 5, w: 4.6, detail: dab(`M-170,${band[0]}H170V${band[1]}H-170Z`, '#3F95DB'), over: line([[-150, 8], [-60, 7], [90, 7]], 3.4, { color: '#fff', taper: [.2, .1] }) });
  for (const x of [-148, -55, 55, 148]) Q.raw(dab(ellipse(x + .8, 10, 3.6), INK, .7) + dab(ellipse(x, 9, 3), '#FFD67A') + shine(x - .8, 8, 1.1, .9));
  return soft(dab(rpoly([[-154, h - 15, 8], [168, h - 19, 8], [172, h + 9, 8], [-150, h + 11, 8]]), '#5A3A52', .5), 6) + Q;
}
export const shelfBack = () => String(new Fig({ contour: 2.8 }).part(rpoly([[-156, -22, 6], [156, -22, 6], [163, 14, 5], [-163, 14, 5]]), { fill: '#5A2F2C', shade: '#1F1022', shadeOp: .8, sx: -4, sy: -10, blur: 5, w: 4.6 }));
