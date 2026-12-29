// states.mjs: the patty on the griddle, seen from above, about 200 wide, origin = middle. One clear picture per state.
import { INK, C, cel, Fig, line, dab, shine, ellipse, soft, scatter } from '../../lib/toon.mjs';
import { rim, mince, fleck, meatBall } from '../counter/meat.mjs';
import { fat, disc, lace, crustTop, bead, twinkle } from '../counter/hot.mjs';
const halo = (rx, ry) => soft(dab(ellipse(2, 0, rx, ry), '#A79AB4', .5), 9); // lifts dark meat off the dark iron
const pts2 = p => p.map(q => q.slice(0, 2)), dark = (rx, ry, op = .6) => soft(dab(ellipse(6, 13, rx, ry), '#0E0A18', op), 6);
export const PINK = { side: '#DE4356', sideShade: '#8E1836', top: '#FB878C', topShade: '#B02C50', topGlow: '#FFD6CC' };
const minceTop = (cy, seed, n = 24, rx = 66, ry = 29, k = 1) => mince(scatter({ x: -rx, y: -ry, w: rx * 2, h: ry * 2, count: n, min: 17, seed, inside: (x, y) => (x / rx) ** 2 + (y / ry) ** 2 < 1 }).map(([x, y, q]) => [x, y + cy, q * 6.3, (.72 + q * .35) * k]), { dark: '#D24A60', light: '#FFABA3', w: 7.6 });
const flecks = cy => fleck([[-52, cy - 6, 6.4, 3.6, 10], [-14, cy - 22, 5.6, 3, -14], [30, cy - 10, 6.6, 3.6, 24], [58, cy + 6, 5.6, 3, -20], [4, cy + 13, 6.6, 3.4, 0], [-32, cy + 20, 5.6, 3, 14], [38, cy + 22, 5, 3, -10]]);

/// The one ready patty of this game, about 200 wide, without the iron: also for whoever carries, tosses or steals one.
export function ready(isDull = false) { // isDull: without the glaze
  const cy = -15, F = new Fig({ contour: 3.4 });
  lace(31, { fill: '#E58F34', shade: '#8A3416', glow: '#FFE08A' }, { rx: 89, amp: 7, n: 18 })(F);
  F.sub(disc({ rx: 78, ry: 37, cy: cy - 3, th: 20, n: 15, seed: 21, side: '#8E3C1A', sideShade: '#3A1210', sideArt: line([[-72, cy + 14], [-35, cy + 34], [10, cy + 41]], 6, { color: '#F0A04A', taper: [.2, .1] }), top: '#C4611F', topShade: '#641F12', topGlow: '#FFD070', topArt: crustTop(cy - 3, 40, { base: '#8A3713', lit: '#FFBE5C' }),
    topOver: (isDull ? '' : dab(C([[-68, cy - 1], [-64, cy - 16], [-45, cy - 29], [-24, cy - 33], [-35, cy - 21], [-53, cy - 8], [-60, cy + 2]]), '#fff', .97) + shine(-9, cy - 34, 8.5, 3.6, -8, .97) + line([[28, cy + 26], [52, cy + 15], [64, cy + 1]], 6, { color: '#FFDC96', opacity: .95 })) + bead(12, cy + 2, 8, '#FFCF86') + bead(-24, cy + 14, 6, '#FFCF86') + bead(44, cy - 10, 5.5, '#FFCF86') }));
  if (!isDull) F.raw(shine(-74, 16, 5.5, 2.6, 40, .95), shine(-31, 41, 7.5, 2.6, 10, .95), shine(46, 37, 5.5, 2.4, -18, .9));
  return String(F);
}
export const STATES = {
  ball: () => dark(84, 34) + fat(4, 78, 34, { bub: 5, op: .55 }) + `<g transform="translate(0 24) scale(.88 .82)">${meatBall(6)}</g>`,
  // freshly pressed: all pink, ragged, no brown anywhere
  raw: () => {
    const cy = -10, F = disc({ rx: 90, ry: 42, cy, th: 15, n: 13, amp: 7, seed: 12, ...PINK, sideArt: soft(line([[-92, cy + 8], [0, cy + 52], [92, cy + 8]], 8, { color: '#FF9C9C', taper: [1, 1] }), 2), topArt: minceTop(cy, 5, 30, 78, 34) + flecks(cy),
      topOver: line([[-76, cy + 1], [-66, cy - 18], [-41, cy - 31]], 7, { color: '#fff', taper: [.3, .3], opacity: .95 }) + shine(-28, cy - 34, 5, 2.8, -14, .95) });
    return dark(98, 48) + fat(3, 101, 51, { bub: 5, op: .5 }) + F;
  },
  // flip me now: thick brown ring with golden lace creeping in, a pink island left in the middle
  sear: () => {
    const F = new Fig({ contour: 3.2 }), cy = -11;
    lace(14, { fill: '#F0A23C', shade: '#A4481A', glow: '#FFE9A0' }, { rx: 91, ry: 46, cy: 3, amp: 9, n: 20 })(F);
    F.sub(disc({ rx: 79, ry: 37, cy, th: 15, seed: 12, n: 16, side: '#8A3F1E', sideShade: '#3E1412', sideArt: line([[-72, cy + 20], [-34, cy + 40], [14, cy + 45]], 5, { color: '#D98242', taper: [.2, .1] }), top: '#A2501F', topShade: '#4E1C14', topGlow: '#F6B060', topArt: crustTop(cy, 33, { base: '#73300F', lit: '#DB8638' }) }));
    const isl = C(pts2(rim({ cx: -1, cy: cy - 1, rx: 51, ry: 20, n: 11, amp: 6, seed: 9, irr: 1 })));
    F.raw(soft(dab(isl, '#F6A078').replace('<path', '<path stroke="#F0956A" stroke-width="9"'), 1.5), cel(isl, { fill: '#FB878C', shade: '#B02C50', shadeOp: .6, glow: '#FFD6CC', glowOp: .7, sx: 7, sy: 6, lx: 5, ly: 5, blur: 5, w: 0, detail: minceTop(cy, 7, 14, 48, 17, .9) + fleck([[-24, cy - 4, 5, 2.8, 10], [14, cy - 9, 5, 2.8, -14], [30, cy + 4, 5, 2.8, 24]]) }));
    F.raw(line([[-65, cy], [-57, cy - 15], [-36, cy - 26]], 6.5, { color: '#fff', taper: [.3, .3], opacity: .95 }), shine(-25, cy - 29, 4.5, 2.6, -14, .95), bead(-44, cy + 15, 6.5, '#FFB36A'), bead(24, cy + 22, 7, '#FFB36A'), bead(60, cy - 4, 6, '#FFB36A'), bead(18, cy - 27, 5, '#FFB36A'));
    return dark(98, 52) + fat(3, 103, 54, { bub: 13 }) + F;
  },
  // turned: a light, matt crust hangs over a side that is still pink; the glaze and the dark brown come only with the second side
  turned: () => {
    const F = new Fig({ contour: 3.4 }), cy = -10;
    F.part(C(pts2(rim({ cy: 17, rx: 79, ry: 35, n: 13, amp: 4, seed: 8 }))), { fill: '#F9808A', shade: '#A8244A', shadeOp: .7, glow: '#FFD6CC', sx: 8, sy: 5, blur: 4, w: 4.8, detail: fleck([[-52, 34, 6, 3.4, 24], [-22, 45, 6, 3.2, 8], [12, 46, 6.5, 3.4, 0], [44, 38, 6, 3.2, -18], [66, 24, 5, 3, -30]]) });
    lace(24, { fill: '#D79A55', shade: '#85522A', glow: '#FFE2A8' }, { cy: cy + 1, rx: 84, ry: 35, amp: 8, n: 20 })(F);
    F.raw(cel(C(rim({ cy: cy - 5, rx: 70, ry: 28, n: 15, amp: 4, seed: 18 })), { fill: '#BC7A45', shade: '#7A4326', shadeOp: .6, glow: '#F2C08A', glowOp: .6, sx: 10, sy: 8, lx: 8, ly: 6, blur: 7, w: 3.4, detail: crustTop(cy - 5, 17, { base: '#8F5530', lit: '#E8B27A' }) }));
    return dark(94, 54) + fat(9, 98, 54, { bub: 9, op: .8 }) + F;
  },
  // ready: caramel glaze, big shine, twinkles, calm golden juice
  done: () => dark(98, 52, .5) + fat(16, 104, 55, { bub: 5 }) + ready() + twinkle(66, -54, 22) + twinkle(90, -26, 11) + twinkle(-82, -44, 10),
  // late: a moment too long on the iron, on this side or on the first: no glaze, no twinkles; black shows through it (Kitchen/GriddleSpot.swift)
  late: () => dark(98, 52, .5) + fat(16, 104, 55, { bub: 5 }) + ready(true),
  // a little too long: shrunk, dark, dull, first cracks
  dark: () => {
    const cy = -13, F = new Fig({ contour: 3.4 });
    lace(31, { fill: '#5E3322', shade: '#1C0A10', glow: '#A06A48' }, { rx: 82, ry: 41, amp: 8, n: 17 })(F);
    F.sub(disc({ rx: 71, ry: 33, cy, th: 18, n: 13, amp: 5, seed: 21, side: '#3A1D1A', sideShade: '#10060C', top: '#55291C', topShade: '#1A0A10', topGlow: '#A0684A', topArt: crustTop(cy, 40, { base: '#2A1214', lit: '#8A5236' }),
      topOver: line([[-50, cy + 2], [-32, cy - 5], [-22, cy + 5], [-4, cy - 2]], 4.4, { color: '#14080E' }) + line([[16, cy - 16], [26, cy - 6], [44, cy - 9]], 4, { color: '#14080E' }) + line([[8, cy + 18], [26, cy + 10], [36, cy + 15]], 4, { color: '#14080E' }) + line([[-58, cy - 3], [-49, cy - 15], [-31, cy - 23]], 4.6, { color: '#E8D0C0', taper: [.3, .3], opacity: .6 }) }));
    return halo(104, 55) + dark(90, 46, .6) + `<g opacity=".8">${soft(dab(ellipse(0, 2, 98, 50), '#3A1A14', .8), 6)}</g>` + F + [[-88, 20, 4], [-60, 44, 3.4], [70, 38, 4], [94, 4, 3.4]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#8A5A34" stroke="${INK}" stroke-width="2.2"/>`).join('');
  },
  // burnt: charcoal with glowing cracks
  burnt: () => {
    const cy = -12, F = new Fig({ contour: 3.6 });
    lace(47, { fill: '#2B242C', shade: '#0A060C', glow: '#A3949C' }, { rx: 77, ry: 39, amp: 10, n: 14, dots: '#0A060C' })(F);
    const ember = [[[-54, -4], [-38, 5, 'c'], [-25, -6, 'c'], [-7, 3]], [[14, -20], [28, -10, 'c'], [22, 0, 'c'], [44, 8, 'c'], [60, 2]], [[-32, 19], [-12, 12, 'c'], [2, 21, 'c'], [18, 17]]].map(e => e.map(q => [q[0], q[1] + cy, ...q.slice(2)]));
    F.sub(disc({ rx: 68, ry: 32, cy, th: 17, n: 12, amp: 6, seed: 14, side: '#221B23', sideShade: '#07040A', top: '#37303A', topShade: '#0C080F', topGlow: '#94868E', topArt: crustTop(cy, 14, { base: '#17111A', lit: '#665A64' }),
      topOver: ember.map(p => soft(line(p, 15, { color: '#FF5A2C', opacity: .85 }), 3.4) + line(p, 8, { color: '#0C080F' }) + line(p, 4.2, { color: '#FF9A3C' })).join('') + line([[-55, cy - 3], [-46, cy - 14], [-29, cy - 22]], 5, { color: '#DDD3DA', taper: [.3, .3], opacity: .8 }) }));
    const ash = [[-86, 26, 5], [-70, 40, 3.5], [82, 30, 5], [66, 44, 3.6], [96, 12, 3]].map(([x, y, r]) => dab(ellipse(x, y, r * 1.3, r * .8), '#1A141C') + dab(ellipse(x - r * .3, y - r * .3, r * .5, r * .25), '#8A7C86')).join('');
    return halo(104, 56) + soft(dab(ellipse(2, 9, 86, 43), '#08050C', .8), 6) + ash + F + smokeStub(-26, cy - 10, 74, 1, 1) + smokeStub(28, cy - 12, 58, -1, .85);
  },
};
// one thick curl of dark smoke, painted
export function smokeStub(x, y, h, d, k = 1, ph = 0) {
  const p = Array.from({ length: 7 }, (_, i) => { const u = i / 6; return [x + Math.sin(u * 5 + ph) * (6 + 9 * u) * d, y - u * h]; });
  return soft(line(p, 24 * k, { color: '#4A4252', taper: [.35, .2], peak: .6, opacity: .9 }), 2.6) + soft(line(p.map(q => [q[0] - 4 * k, q[1] - 2]), 10 * k, { color: '#B9B0C2', taper: [.2, .1], peak: .6, opacity: .85 }), 2);
}
export const meat = s => STATES[s]();
export const meatShadow = () => soft(dab(ellipse(0, 0, 88, 42), '#1A1024', .62), 9);

export const drop = (x, y, ang, s, c = '#FF8A70') => `<g transform="translate(${x} ${y}) rotate(${ang}) scale(${s})"><path d="M0,-24C4,-10 11,0 11,8A11,11 0 0 1 -11,8C-11,0 -4,-10 0,-24Z" fill="${c}" stroke="${INK}" stroke-width="${Math.min(9, 3.6 / s)}" stroke-linejoin="round"/>` + shine(-3.6, 6, 3, 4.4, 10, 1) + '</g>';
