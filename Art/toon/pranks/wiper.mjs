// wiper.mjs: what my own finger looks like while it wipes ink away: a white glove that presses a tea towel on the glass. Origin = the middle of the towel.
// wiper(0) runs to the right, wiper(1) to the left: corners and strokes trail behind, the rim in front is full of ink. suds(i) = soap bubbles.
import { INK, C, cel, Fig, line, dab, shine, ellipse, uid, at, svg } from '../../lib/toon.mjs';
import { open } from '../../lib/hands.mjs';
const TEAL = { fill: '#38C6C0', shade: '#0E7D8C', shadeOp: .8, glow: '#C4FBF2', glowOp: .7, sx: 9, sy: 11, lx: 7, ly: 7, blur: 6, w: 5.6 };
// a bunched towel: round lobes at the rim, two corners that trail behind the stroke
const rim = [
  [[-118, 10, 's'], [-142, -26, 's'], [-98, -34], [-84, -62], [-44, -60], [-14, -82], [26, -68], [62, -74], [88, -44], [116, -26], [108, 10], [120, 40], [82, 54], [56, 74], [12, 64], [-26, 78], [-58, 58], [-96, 62, 's'], [-134, 70, 's']],
  [[118, 14, 's'], [146, -18, 's'], [100, -32], [82, -64], [40, -58], [8, -80], [-32, -66], [-66, -70], [-90, -40], [-118, -20], [-106, 16], [-114, 44], [-76, 56], [-46, 76], [-6, 64], [34, 78], [62, 56], [98, 60, 's'], [132, 74, 's']],
];
const fold = [
  [[[-84, -20], [-54, -34], [-22, -30]], [[-76, 34], [-48, 22], [-30, 28]], [[40, 40], [66, 26], [92, 28]], [[46, -44], [70, -36], [88, -16]], [[-6, 44], [10, 34], [28, 46]]],
  [[[84, -18], [54, -34], [22, -30]], [[76, 36], [48, 22], [30, 28]], [[-40, 40], [-66, 26], [-90, 30]], [[-46, -42], [-70, -34], [-90, -12]], [[8, 44], [-10, 34], [-28, 46]]],
];
export function wiper(i = 0) {
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }), d = C(rim[i]), id = uid('tw'), m = i ? 1 : -1;
  const stripes = [-104, -74, 72, 102].map((x, k) => line([[x * -m - 10, -100], [x * -m + 4 * m, -10], [x * -m - 6, 96]], k % 3 ? 7 : 12, { color: '#F4FFFA', taper: [1, 1], opacity: .95 })).join('') + [-46, 44].map(y => line([[-150, y + 6], [0, y - 6], [150, y + 4]], 9, { color: '#F4FFFA', taper: [1, 1], opacity: .8 })).join('');
  F.part(d, { ...TEAL, detail: `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${stripes}</g>`, over: fold[i].map(p => line(p, 5.4, { color: '#0B6372', taper: [.2, .5] })).join('') + shine(-60 * -m, -46, 13, 5, 18 * m, .9) });
  // wet with ink on the side that has just been over it
  F.raw(`<g clip-path="url(#${id})">${dab(C(i ? [[-150, -30], [-104, -22], [-92, 4], [-104, 34], [-150, 50]] : [[150, -30], [104, -22], [92, 4], [104, 34], [150, 50]]), '#43358A', .85)}</g>`);
  const G = new Fig({ contour: 0 }); G.sub(F, { x: 0, y: 0, sx: 1.2, sy: 1.12 }); G.sub(open({ spread: .4, wag: m * .8, k: 1 }), { x: 6 + m * 6, y: 104, rot: m * 7, s: 1.04 });
  return G + [[-1, 0], [1, 0]].map(([q]) => q === m ? [[[176, -40], [200, -52]], [[182, 4], [210, 4]], [[176, 44], [200, 58]]].map(p => line(p.map(([x, y]) => [x * q, y]), 6, { taper: [.3, .8] })).join('') : '').join('');
}
// the same towel after the work: a wad full of ink that flies back to the one who has sent the ink. Origin = its middle.
export function wad() {
  const F = new Fig({ contour: 4.2, dx: 2, dy: 3 }), id = uid('wd');
  F.part(C([[34, 24, 's'], [84, 34], [118, 66, 's'], [92, 66], [98, 92, 's'], [60, 74], [22, 58]]), { ...TEAL, sx: 5, sy: 6, w: 5.6 });
  F.part(C([[-30, 34, 's'], [-66, 58], [-104, 62, 's'], [-84, 76], [-92, 98, 's'], [-52, 86], [-10, 60]]), { ...TEAL, sx: 5, sy: 6, w: 5.6 });
  const d = C([[-66, -4], [-58, -44], [-20, -62], [24, -58], [58, -34], [66, 6], [46, 46], [4, 62], [-40, 50]]);
  F.part(d, { ...TEAL, w: 6, detail: `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${[[[-70, -30], [-10, -14], [30, -70]], [[-60, 30], [0, 26], [70, -10]], [[-30, 70], [6, 0], [-14, -70]], [[30, 60], [40, 6], [70, -30]]].map(p => line(p, 9, { color: '#F4FFFA', taper: [1, 1], opacity: .95 })).join('')}</g>`,
    over: `<g clip-path="url(#${id})">${dab(C([[10, 70], [16, 30], [44, 12], [80, 22], [70, 70]]), '#3A2D7A', .95)}${dab(C([[-80, -20], [-44, -26], [-30, -6], [-46, 16], [-80, 20]]), '#3A2D7A', .95)}${dab(ellipse(12, -30, 17, 12), '#3A2D7A', .95)}</g>` + [[[-44, -30], [-16, -22], [-8, 2]], [[-34, 26], [-8, 18], [12, 32]], [[22, -36], [30, -14], [54, -8]], [[20, 6], [6, 14], [2, 34]]].map(p => line(p, 5.6, { color: '#0B6372', taper: [.2, .6] })).join('') + shine(-30, -44, 12, 5, -24, .9) });
  return F + [[-86, -52, 9], [88, -44, 7], [100, 8, 10], [-104, 8, 7]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#3A2D7A" stroke="${INK}" stroke-width="3.6"/><circle cx="${x - r * .3}" cy="${y - r * .3}" r="${r * .3}" fill="#fff"/>`).join('');
}
// a soap bubble: a thin skin, rose and green in it, a window of light
export const suds = i => { const r = [15, 9.5][i], g = uid('sb');
  return `<radialGradient id="${g}" cx=".4" cy=".36" r=".7"><stop offset="0" stop-color="#FFFFFF" stop-opacity=".15"/><stop offset=".62" stop-color="#BDF3F5" stop-opacity=".45"/><stop offset=".84" stop-color="#F3B9EE" stop-opacity=".7"/><stop offset="1" stop-color="#8FE0F2" stop-opacity=".9"/></radialGradient><circle r="${r}" fill="url(#${g})" stroke="${INK}" stroke-width="2.2"/>` +
    line([[-r * .62, -r * .05], [-r * .5, -r * .46], [-r * .1, -r * .66]], r * .2, { color: '#fff', taper: [.3, .3] }) + shine(r * .42, r * .4, r * .16, r * .1, -40, .95); };
export default () => svg(1200, 420, '<rect width="1200" height="420" fill="#9DB6C4"/>', at(230, 170, 0, 1, wiper(0)), at(620, 170, 0, 1, wiper(1)), at(900, 140, 0, 3, suds(0)), at(1040, 140, 0, 3, suds(1)), at(1000, 310, 0, 1, wad()));
export const more = {
  wipe_0: { draw: () => String(wiper(0)), box: [-230, -130, 460, 400], k: 2 }, wipe_1: { draw: () => String(wiper(1)), box: [-230, -130, 460, 400], k: 2 },
  wad: { draw: () => String(wad()), box: [-130, -100, 260, 220], k: 2 },
  suds_0: { draw: () => suds(0), box: [-24, -24, 48, 48], k: 3 }, suds_1: { draw: () => suds(1), box: [-24, -24, 48, 48], k: 3 },
};
