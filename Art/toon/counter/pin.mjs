// pin.mjs: the toothpick with a paper flag that is stuck into the lid of a finished burger. Origin = where it goes into the bun; y down.
import { C, Fig, line, dab, shine, poly, ellipse, uid } from '../../lib/toon.mjs';
import { WOOD, paw } from './bits.mjs';
// isGold: for the golden order, with a star
export function pin(isGold = false) {
  const G = isGold === true, w = 3.2, id = uid('p'), stick = new Fig({ contour: 2.2, dx: .8, dy: 0 });
  stick.part(poly([[-4, 12], [4.2, 12], [4.2, -68], [0, -76], [-4, -68]]), { ...WOOD, fill: '#F3CB93', shadeOp: .75, sx: 3, sy: 0, blur: 1.6, lx: 2, ly: 0, w });
  // swallow tail in a light wind
  const F = new Fig({ contour: 2.4, dx: 1, dy: 1.5 }), cloth = C([[-6, -67, 'c'], [12, -71], [33, -64], [61, -68, 'c'], [51, -49, 'c'], [59, -29, 'c'], [33, -26], [12, -34], [-6, -30, 'c']]);
  F.part(cloth, { fill: G ? '#FFC93C' : '#FFF6E2', shade: G ? '#C86F0C' : '#C99A8C', shadeOp: .65, glow: G ? '#FFF6B8' : '#FFFFFF', sx: 4, sy: 5, blur: 3, lx: 3, ly: 3, w, over: line([[1, -64], [12, -67], [22, -65]], 3, { color: '#fff', taper: [.4, .2] }) });
  if (G) { const st = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? 5.6 : 11.8; return [24 + Math.cos(a) * q, -48 + Math.sin(a) * q, ...(i % 2 ? [] : ['s'])]; }); F.raw(dab(C(st, true, .2), '#E8463E'), shine(20, -52, 2.2, 1.6, -30, .9)); }
  else F.raw(paw(24, -49, .78));
  return dab(ellipse(1, 1, 12, 4.5), '#6B2F14', .55) + `<clipPath id="${id}"><rect x="-20" y="-90" width="40" height="92"/></clipPath><g clip-path="url(#${id})">${stick}</g>` + F;
}
