// dressing.mjs: what stands in the bare strip beside the kitchen: a mooring post with a rope round it and a ship's lantern on an iron arm. Painted like the planks, without ink lines, so that it stays behind everything one works with.
// 0, 0 = foot of the post on the planks, y up is negative, units of the counter. The arm points to the left, towards the kitchen.
import * as B from '../paint.mjs';
import { ropeLine } from '../shop.mjs';
const { rng, R, C, P, fx, blur, mul, surf, grad, dab, flat, poly, glow, uid } = B;
const TIMBER = ['#C9B8A6', '#A08D80', '#776A6C', '#51495A'], IRON = ['#A9B6C4', '#6E7F93', '#475870', '#2E3B54'], BRASS = ['#FFE3A0', '#D9A650', '#A87337', '#6E4A36'];
/** Middle of the glass, where the game lights it up. */
export const LAMP = [-46, -186];
/** The end of the iron arm: the lantern hangs and swings here. */
export const HOOK = [-46, -250];

/** Post, rope and arm. */
export function bollard() {
  const r = rng(801); let o = mul(blur(P(C([[-34, -10], [10, -16], [78, 2], [112, 22], [70, 30], [4, 20], [-34, 10]]), '#3A5674', .5), 7));
  o += fx('e1', surf(C([[-31, 2, 's'], [-28, -120], [-26, -262, 's'], [-14, -270], [16, -270], [27, -262, 's'], [29, -120], [33, 2, 's'], [18, 9], [-16, 9]]), TIMBER, { n: 26, len: 120, w: 12, dir: 90, ax: .8, ay: .12, base: .02, vary: .3, seed: 803, hi: .7, lo: .7, ew: 5 }));
  // the grain runs down the timber, old cracks, the worn head
  for (let i = 0; i < 7; i++) { const x = R(r, -20, 24), y = R(r, -230, -40), l = R(r, 30, 80); o += P(dab(x, y, l, R(r, 1.6, 3), r, 90 + R(r, -2, 2)), '#4B4354', R(r, .3, .55)); }
  o += fx('e1', surf(C([[-29, -262], [-18, -275], [2, -279], [20, -275], [30, -262], [18, -254], [0, -251], [-18, -254]]), ['#E6D8C4', '#C2AF9B', '#94847C', '#6A5F68'], { n: 10, len: 44, w: 8, dir: 0, ax: .5, ay: .4, seed: 805, hi: .8, lo: .5, ew: 4 }));
  // iron arm with a curl
  const arm = [[-20, -226], [-30, -256], [-46, -262], [-56, -254], [-50, -246]]; o += `<path d="${C(arm, false)}" fill="none" stroke="#2E3B54" stroke-width="8.5" stroke-linecap="round"/><path d="${C(arm.map(([x, y]) => [x - 1.2, y - 1.6]), false)}" fill="none" stroke="#7D8FA6" stroke-width="3.2" stroke-linecap="round"/>`;
  o += fx('e1', surf(C([[-29, -238, 's'], [31, -238, 's'], [32, -222, 's'], [-30, -222, 's']]), IRON, { n: 8, len: 40, w: 5, seed: 807, hi: .8, lo: .5, ew: 3 }));
  // three turns of rope, the end hangs down in a loop on the planks
  o += mul(blur(P(C([[-32, -118], [34, -116], [36, -62], [-32, -62]]), '#3E3550', .5), 4));
  for (const [y, s] of [[-72, 1], [-90, 2], [-108, 3]]) o += ropeLine([[-33, y - 4], [-14, y + 3], [12, y + 4], [35, y - 3]], 19, 810 + s);
  o += ropeLine([[-28, -66], [-38, -40], [-34, -14], [-52, 4], [-78, 0], [-70, -12], [-44, -6]], 13, 815);
  return o;
}
const cage = () => `<path d="M${LAMP[0] - 15},${LAMP[1] - 26}L${LAMP[0] - 19},${LAMP[1] + 24}M${LAMP[0]},${LAMP[1] - 28}V${LAMP[1] + 27}M${LAMP[0] + 15},${LAMP[1] - 26}L${LAMP[0] + 19},${LAMP[1] + 24}" stroke="#6E4A36" stroke-width="3" fill="none" stroke-linecap="round"/><path d="M${LAMP[0] - 21},${LAMP[1] + 2}Q${LAMP[0]},${LAMP[1] + 9} ${LAMP[0] + 21},${LAMP[1] + 2}" stroke="#8C5F38" stroke-width="3.4" fill="none"/>`;
const GLASS = C([[-15, -28, 's'], [15, -28, 's'], [23, 2], [20, 26, 's'], [-20, 26, 's'], [-23, 2]].map(([x, y, k]) => [x + LAMP[0], y + LAMP[1], ...(k ? [k] : [])]));
/** The lantern on its hook, dark or with a flame. The two pictures lie exactly over each other. */
export function lantern(lit) {
  const [x, y] = LAMP, r = rng(821), g = lit ? grad([[0, '#FFF7CC'], [.45, '#FFD56A'], [1, '#F29A3C']], .5, 0, .5, 1) : grad([[0, '#E3F2F4'], [.5, '#A9C9D6'], [1, '#6F98B0']], 0, 0, 1, 1), c = uid('lg');
  let o = `<ellipse cx="${x}" cy="${y - 58}" rx="10" ry="12" fill="none" stroke="#6E4A36" stroke-width="4"/><ellipse cx="${x - .8}" cy="${y - 58.6}" rx="10" ry="12" fill="none" stroke="#F3CE86" stroke-width="1.6"/>` + g.def + fx('e1', P(GLASS, g.fill)) + `<clipPath id="${c}"><path d="${GLASS}"/></clipPath><g clip-path="url(#${c})">`;
  o += lit ? glow(x, y + 6, 26, 32, '#FFFBE0', .95) + fx('e1', P(C([[x - 7, y + 18], [x - 8, y + 6], [x - 1, y - 14, 'c'], [x + 7, y + 4], [x + 6, y + 18], [x, y + 21]]), '#FFFFFF') + P(C([[x - 5, y + 20], [x - 4, y + 12], [x, y + 4, 'c'], [x + 4, y + 12], [x + 4, y + 20]]), '#FF9E3D', .85))
    : P(C([[x - 5, y + 24], [x - 4, y + 12], [x, y + 7], [x + 4, y + 12], [x + 5, y + 24]]), '#5D7A90', .8) + P(flat(x + 9, y + 6, 40, 7, 84, r), '#5F88A2', .5) + P(flat(x - 11, y - 2, 40, 6, 96, r), '#FFFFFF', .85);
  o += `</g>` + cage();
  const metal = (d, s) => fx('e1', surf(d, BRASS, { n: 9, len: 30, w: 6, dir: 0, ax: .75, ay: .15, base: .03, vary: .25, seed: s, hi: .9, lo: .6, ew: 3 }));
  o += metal(C([[x - 19, y - 26, 's'], [x - 12, y - 40], [x - 6, y - 49, 's'], [x + 6, y - 49, 's'], [x + 12, y - 40], [x + 19, y - 26, 's'], [x, y - 22]]), 823) + metal(C([[x - 24, y + 24, 's'], [x + 24, y + 24, 's'], [x + 21, y + 38, 's'], [x, y + 42], [x - 21, y + 38, 's']]), 824);
  return o;
}
