// patty.mjs: the patty in the burger. The same meat as on the griddle (meat_done, meat_dark), seen from the side: glazed caramel crust, craggy minced side, golden lace.
import { C, dab, line, shine, soft, rng, tube } from '../../lib/toon.mjs';
import { Layer, TINT } from './foodparts.mjs';
import { bead, disc, lace } from './hot.mjs';
import { rim } from './meat.mjs';
// side: paint, shade, band at the foot; mince: dark and lit strands; top, crust islands, lace, juice, white light, lines
export const PATTY = {
  done: { side: ['#A8491F', '#3E1310', '#54200F'], mince: ['#702A13', '#C8702F'], lit: '#F6AC54', top: ['#C4611F', '#641F12', '#FFD070'], crust: ['#8A3713', '#FFBE5C'], lace: ['#EE9A38', '#94401A', '#FFE48E'], juice: '#FFCF86', drop: '#F4A64C', white: .97, ink: [TINT.meat, TINT.lace] },
  pale: { side: ['#E88F80', '#9A3A48', '#C95C66'], mince: ['#C4606A', '#FFC4B0'], lit: '#FFDCCB', top: ['#E0A684', '#A0544A', '#FFE4C6'], crust: ['#C98468', '#FFE0BE'], lace: ['#F2C27A', '#B0743A', '#FFEEC0'], juice: '#FFD9C4', drop: '#EFA79A', white: .97, ink: ['#7E2A36', '#94602C'] },
  dark: { side: ['#4C2A22', '#170A10', '#2A1316'], mince: ['#2A1417', '#6E4636'], lit: '#8A6252', top: ['#55291C', '#1A0A10', '#A0684A'], crust: ['#2A1214', '#8A5236'], lace: ['#5E3322', '#1C0A10', '#A06A48'], juice: '', white: .55, ink: ['#241014', '#2C1410'] },
};
// browned islands with a lit upper edge, flat because one looks at them from the side
const ISLANDS = [[-84, 1, 13, 3], [-58, -8, 14, 3.2], [-52, 7, 12, 2.8], [-20, -1, 15, 3.4], [-8, -11, 11, 2.6], [12, 9, 14, 3], [26, -5, 13, 3], [54, 5, 14, 3.2], [60, -8, 12, 2.6], [88, 0, 11, 2.8]];
export function patty(P = PATTY.done) {
  const F = new Layer(), cy = -40, r = rng(7), [ink, thin] = P.ink;
  lace(31, { fill: P.lace[0], shade: P.lace[1], glow: P.lace[2] }, { rx: 121, ry: 20, cy: -3, amp: 8, n: 21, line: thin, w: 2.8 })(F);
  const strands = Array.from({ length: 27 }, (_, i) => {
    const x = -114 + i * 8.8 + r() * 5, y = cy + 17 * Math.sqrt(Math.max(0, 1 - (x / 118) ** 2)) + 7 + r() * 19, L = 6 + r() * 8, a = (r() - .5) * .9, isLit = i % 3 === 0;
    return line([[x - L * Math.cos(a), y - L * .4 * Math.sin(a)], [x, y - 2.5 - r() * 2], [x + L * Math.cos(a), y + L * .4 * Math.sin(a)]], 4.6 + r() * 2, { color: P.mince[isLit ? 1 : 0], taper: [.4, .3], opacity: .85 });
  }).join('');
  const islands = ISLANDS.map(([x, y, a, b]) => dab(C(rim({ cx: x, cy: cy + y, rx: a, ry: b, n: 6, amp: 2, seed: Math.round(x + 99), irr: 1 }).map(p => p.slice(0, 2))), P.crust[0], .9) + line([[x - a * .8, cy + y - b * .9], [x, cy + y - b * 1.5], [x + a * .8, cy + y - b * .8]], 2.4, { color: P.crust[1], taper: [.3, .3] })).join('');
  F.sub(disc({ rx: 113, ry: 18, cy, th: 30, n: 19, amp: 4, seed: 21, contour: F.contour, line: ink, w: 3.2, wTop: 2.2, side: P.side[0], sideShade: P.side[1],
    sideArt: soft(`<path d="M-130 -6Q0 26 130 -6V30H-130Z" fill="${P.side[2]}" opacity=".75"/>`, 5) + strands + line([[-112, -28], [-92, -10], [-58, 2]], 7, { color: P.lit, taper: [.3, .1], opacity: .95 }),
    top: P.top[0], topShade: P.top[1], topGlow: P.top[2], topArt: islands, light: { sx: 7, sy: 4, lx: 7, ly: 5, blur: 4.5 },
    topOver: line([[-92, cy + 9], [-50, cy + 15.5], [0, cy + 17.5], [50, cy + 15], [90, cy + 8]], 3, { color: P.crust[1], taper: [.2, .1], opacity: .9 }) + line([[-99, cy - 1], [-82, cy - 9], [-46, cy - 14]], 7, { color: '#fff', taper: [.25, .3], opacity: P.white }) + shine(-28, cy - 14.5, 6, 2.4, -4, P.white) }));
  if (!P.juice) return F;
  // fat that has gathered at the rim: two beads and one drop on its way down
  const run = tube([[43, cy + 14, 2.6], [43.6, cy + 20, 2.8], [44, cy + 25, 4], [44, cy + 30, 6]]).d;
  return F.raw(bead(-32, cy + 29, 7.5, P.juice), bead(70, cy + 23, 5.5, P.juice), `<path d="${run}" fill="${P.drop}" stroke="${ink}" stroke-width="2"/>`, shine(42.2, cy + 28.5, 1.9, 2.8), line([[-104, -20], [-96, -9], [-80, -1]], 5.5, { color: '#fff', taper: [.3, .3], opacity: .9 }));
}
