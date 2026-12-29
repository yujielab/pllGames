// Minnow's head for the brass porthole: 100 wide, origin = middle of the glass.
import { INK, C, cel, Fig, line, dab, ellipse, bold, uid, soft, at } from './ink.mjs';
import { minnowHead } from './bighead.mjs';
const S = .252, W = 1.3;
const F = {
  calm: ['calm', { look: [.45, .05] }, 0, 0],
  happy: ['happy', { swing: 6, fly: 6, jaw: 12 }, -5, 0],
  tease: ['tease', { swing: -4, fly: 6, lock: 8 }, -4, -3],
  poked: ['poked', { hat: [36, -350, 20], lock: 12, fly: 14 }, 5, 0],
  panic: ['panic', { hat: [34, -374, 20], lock: 10, fly: 12 }, 0, 2],
  wet: ['sulk', { wet: 1, droop: 1, water: .74, drop: 4, tideTilt: 5, look: [.2, -.2], near: { lid: .2, lidRot: 10 }, far: { lid: .2, lidRot: -10 }, fish: { x: 2, rot: -8, s: 1.15 } }, 0, -2],
};
// where the lowest topping of the burger on her head lies: [x, y, tilt, width]
export const faceCrown = m => { const [, , rot, dy] = F[m], a = rot * Math.PI / 180, X = 2 * S, Y = -290 * S; return [2 + X * Math.cos(a) - Y * Math.sin(a), 41 + dy + X * Math.sin(a) + Y * Math.cos(a), rot, 288 * S]; };
export function minnowFace(m, { blink = false } = {}) {
  const [mood, more, rot, dy] = F[m], x = blink ? { ...more, shut: 'blink' } : more;
  let o = bold(W, () => at(2, 41 + dy, rot, S, minnowHead(mood, x).toString()));
  if (m === 'wet') { const r = 45.5, id = uid('fw'), a = [[-52, 21], [-34, 15], [-16, 22], [4, 15], [24, 22], [42, 15], [56, 21]];
    o += `<clipPath id="${id}"><circle r="${r}"/></clipPath><g clip-path="url(#${id})"><path d="${C(a, false)}V60H-60Z" fill="#2FB4CF" opacity=".72"/>` + line([[-34, 33], [-18, 38], [0, 34]], 3, { color: '#C9F6F0', opacity: .9 }) + line([[4, 40], [18, 43], [30, 38]], 2.6, { color: '#C9F6F0', opacity: .9 }) + `<path d="${C(a.map(q => [q[0], q[1] + .5]), false)}" fill="none" stroke="${INK}" stroke-width="8.6"/><path d="${C(a, false)}" fill="none" stroke="#FFFDF6" stroke-width="5"/></g>`; }
  return o;
}
