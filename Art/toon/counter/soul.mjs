// soul.mjs: what is left of a patty that was forgotten on the iron: pale, pious, with wings and a halo. Origin = middle of the patty.
import { INK, C, Fig, line, dab, shine, ellipse, soft, rng } from '../../lib/toon.mjs';
// lumpy edge, no two lumps alike
const rim = (rx, ry, cy, n = 11, amp = 4, seed = 4) => { const r = rng(seed), P = [], step = Array.from({ length: n }, () => .7 + .7 * r()), all = step.reduce((p, q) => p + q, 0); let a = .3; for (const q of step) { const d = q / all * Math.PI * 2, h = amp * (.5 + .8 * r()); for (const [t, k] of [[0, -amp * .8], [.3, h * .75], [.65, h]]) P.push([Math.cos(a + d * t) * (rx + k), cy + Math.sin(a + d * t) * (ry + k * .8), ...(t ? [] : ['s'])]); a += d; } return C(P); };
// one feather, root at 0, tip along +x
const feather = (l, w) => C([[0, -w * .3, 's'], [l * .45, -w * .56], [l * .9, -w * .34], [l, w * .06, 's'], [l * .8, w * .42], [l * .4, w * .5], [0, w * .3, 's']]);
function wing(F, side, angles) {
  const L = [60, 50, 38], W = [23, 21, 18];
  [2, 1, 0].forEach(i => { const G = new Fig({ contour: 2.6 }); G.part(feather(L[i], W[i]), { fill: '#FFFDF8', shade: '#A99AC9', shadeOp: .75, glow: '#FFFFFF', sx: 2, sy: 6, blur: 3, w: 3.2, over: line([[10, 1], [L[i] * .4, 0], [L[i] * .68, 1]], 2.4, { color: '#B9ABD6', taper: [.3, .1] }) }); F.sub(G, { x: side * (47 - i * 2), y: -10 + i * 6, rot: side * angles[i], sx: side, sy: 1 }); });
}
// i: 0 wings up, 1 level, 2 down
export function soul(i = 1) {
  const F = new Fig({ contour: 3.4 }), A = [[-58, -34, -8], [-22, 0, 20], [16, 38, 58]][i];
  wing(F, -1, A); wing(F, 1, A);
  const r = rng(31), strands = Array.from({ length: 26 }, () => { const a = r() * Math.PI * 2, k = .72 + .22 * r(), x = Math.cos(a) * 50 * k, y = Math.sin(a) * 30 * k, q = r() * 3, l = 5 + 4 * r(); return line([[x - Math.cos(q) * l, y - Math.sin(q) * l * .6], [x, y + 1.5], [x + Math.cos(q) * l, y + Math.sin(q) * l * .6]], 3.4, { color: r() > .5 ? '#FFFFFF' : '#CBB9E0', taper: [.6, .6], opacity: .85 }); }).join('');
  // halo: far half first, so that the head would fit into it
  const hx = 5, hy = -58 + [3, 0, -3][i], ring = (r, q) => `<ellipse cx="0" cy="0" rx="${r}" ry="${q}"/>`;
  F.raw(`<g transform="translate(${hx} ${hy}) rotate(-9)"><g fill="none" stroke="${INK}" stroke-width="12.500">${ring(27, 8.5)}</g><g fill="none" stroke="#FFC93C" stroke-width="6.4">${ring(27, 8.5)}</g><path d="M-24.500 -3.500A27 8.500 0 0 1 -2 -8.500" fill="none" stroke="#FFF6C9" stroke-width="3" stroke-linecap="round"/></g>`);
  F.part(rim(55, 33, 12, 11, 4, 21), { fill: '#B8A4D2', shade: '#6E5896', shadeOp: .75, glow: '#EADFF5', sx: 6, sy: 6, blur: 4, w: 4.4 });
  const isle = (x, y, rx, ry, r) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#CDBBE2"/>`;
  F.part(rim(53, 32, 0, 10, 3.4, 9), { fill: '#EFE6F7', shade: '#A993C8', shadeOp: .7, glow: '#FFFFFF', glowOp: 1, sx: 7, sy: 7, lx: 7, ly: 6, blur: 4, w: 3.8, detail: strands + isle(-33, 13, 9, 5, -20) + isle(34, 14, 8, 5, 24) + isle(0, 24, 11, 4, 4) + isle(-20, -22, 8, 4, -12) + isle(24, -21, 9, 4, 14),
    over: shine(-32, -14, 7, 4, -34, .95) + soft(dab(ellipse(-27, 8, 8, 5), '#FF9FB4', .75) + dab(ellipse(27, 8, 8, 5), '#FF9FB4', .75), 1.6) });
  // eyes shut, brows raised in the middle, a small blissful smile
  for (const s of [-1, 1]) F.raw(line([[s * 24, -5], [s * 18, 1], [s * 11, 1.5], [s * 6, -4]], 4.6, { taper: [.5, .5] }), line([[s * 25, -15], [s * 17, -20], [s * 9, -23]], 3.6, { taper: [.3, .6] }));
  F.raw(line([[-8, 10], [-3, 14.5], [3, 14.5], [8, 10]], 4.2, { taper: [.6, .6] }));
  return String(F);
}
