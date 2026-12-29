// duck.mjs: the lucky duck, a rubber duck with a tiny life ring round its belly. From the side, looks to the right. Origin = middle of what it sits on; y down; 90 high.
import { INK, C, Fig, line, dab, shine, ellipse, uid } from '../../lib/toon.mjs';
const RUBBER = { fill: '#FFCB2E', shade: '#E07A10', shadeOp: .7, glow: '#FFF1A0', glowOp: 1, sx: 6, sy: 7, lx: 5, ly: 6, blur: 3.5, w: 4.6 };
const BEAK = { fill: '#F4583A', shade: '#A8241C', shadeOp: .65, glow: '#FF9C7A', sx: 2, sy: 4, lx: 2, ly: 2, blur: 2, w: 4 };
// i: 0 sits, 1 quacks with its wings up, 2 has its eyes shut and its head pulled in
export function duck(i = 0) {
  const F = new Fig({ contour: 3.2, dx: 1.5, dy: 2.5 }), up = i === 1, low = i === 2, hx = 5, hy = up ? -65 : low ? -55 : -61;
  // the far wing, only seen when it flaps
  if (up) F.part(C([[2, -30, 's'], [10, -52], [26, -66], [30, -50], [24, -32], [12, -22, 's']]), { ...RUBBER, w: 4 });
  // belly with the little tail
  F.part(C([[-46, -45, 'c'], [-38, -20], [-37, -8], [-22, 0], [14, 0], [34, -9], [40, -24], [34, -40], [12, -46], [-14, -36], [-30, -38]]), { ...RUBBER, over: dab(ellipse(-2, -8, 26, 6), '#FFB347', .45) });
  // life ring: a white band with two red pieces, bent round the belly
  const id = uid('d'), band = 'M-43 -26Q0 -9 42 -26Q46 -16 40 -9Q0 9 -40 -9Q-46 -16 -43 -26Z';
  F.part(band, { fill: '#FFF8E8', shade: '#8F86A8', shadeOp: .6, sx: 2, sy: 5, blur: 2, w: 4, detail: `<clipPath id="${id}"><path d="${band}"/></clipPath><g clip-path="url(#${id})" fill="#E8463E"><path d="M-33 -30h17l2 36h-17z"/><path d="M15 -30h17l-3 36h-17z"/></g>`, over: line([[-36, -19], [-20, -14], [-2, -12.5]], 2.6, { color: '#FFFFFF', taper: [.4, .5], opacity: .9 }) });
  // head
  F.part(ellipse(hx, hy, 25.5, 24), { ...RUBBER, over: shine(hx - 11, hy - 13, 6.5, 4, -36, .95) + dab(ellipse(hx + 3, hy + 11, 6.5, 4), '#FF9A5A', .8) });
  F.raw(line([[hx - 9, hy - 22], [hx - 13, hy - 31], [hx - 7, hy - 33]], 4.4, { taper: [.2, .5] }), line([[hx - 4, hy - 23], [hx - 4, hy - 33], [hx + 3, hy - 33]], 4.4, { taper: [.2, .5] }));
  // beak
  if (up) {
    F.part(C([[hx + 17, hy + 3, 's'], [hx + 31, hy + 10], [hx + 38, hy + 19], [hx + 27, hy + 20], [hx + 14, hy + 13, 's']]), { ...BEAK, fill: '#D93F2C' });
    F.part(C([[hx + 15, hy - 1, 's'], [hx + 26, hy - 11], [hx + 44, hy - 10], [hx + 43, hy - 3], [hx + 30, hy + 3], [hx + 17, hy + 6, 's']]), BEAK);
  } else F.part(C([[hx + 16, hy + 3, 's'], [hx + 25, hy - 5], [hx + 39, hy - 2], [hx + 40, hy + 5], [hx + 29, hy + 11], [hx + 17, hy + 10, 's']]), { ...BEAK, over: line([[hx + 18, hy + 6], [hx + 28, hy + 5.5], [hx + 36, hy + 2.5]], 2.6, { taper: [.4, .5] }) });
  // eye
  if (low) F.raw(line([[hx + 1, hy - 5], [hx + 7, hy - 1], [hx + 14, hy - 5]], 4.6, { taper: [.5, .5] }));
  else if (up) F.raw(line([[hx, hy - 4], [hx + 6, hy - 11], [hx + 13, hy - 5]], 4.8, { taper: [.5, .5] }));
  else F.raw(`<ellipse cx="${hx + 7}" cy="${hy - 6}" rx="7.5" ry="9.5" fill="#FFFFFF" stroke="${INK}" stroke-width="3"/><ellipse cx="${hx + 9.4}" cy="${hy - 4.6}" rx="4.2" ry="6" fill="${INK}"/><circle cx="${hx + 8}" cy="${hy - 7.6}" r="1.9" fill="#FFFFFF"/>`);
  // near wing
  if (up) F.part(C([[-20, -26, 's'], [-34, -44], [-44, -66], [-30, -64], [-24, -70], [-12, -60], [-4, -40], [-2, -26, 's']]), { ...RUBBER, w: 4.2 });
  else F.part(C([[-24, -31, 's'], [-10, -36], [6, -31], [8, -23], [-4, -19], [-20, -21], [-30, -27, 'c']]), { ...RUBBER, w: 3.8, shadeOp: .55 });
  return String(F);
}
