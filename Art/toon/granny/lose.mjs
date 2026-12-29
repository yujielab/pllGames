// Granny Swell loses: soaked, she wrings out her hair and gives the winner a look. Seat = 0,0 (she sits on y = 0), she looks to the LEFT like cuvenLoses(). Two frames.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, put } from './ink.mjs';
import { head, FOAM, YEL, CORAL, twist, tip, inHead } from './head.mjs';
import { arm } from './body.mjs';
import { cape, trunk, leg, skirt } from './body_full.mjs';
import { clasp } from './hands.mjs'; import { grab } from '../../lib/hands.mjs';
import { drop } from '../result/props.mjs';
import { crab } from './window.mjs';
export function loser(n = 0) {
  const F = new Fig({ contour: 4.5 }), k = n;
  leg(F, [30, -88], [-86, -146 - k * 4], -200, -128 - k * 3, { up: .6, rot: 84 - k * 8, flower: [30, '#FFE48A', CORAL], w: 46 });
  trunk(F, [14, -262 + k * 5], [22, -78]);
  leg(F, [0, -66], [-116, -104 - k * 2], -244, -84, { up: .6, rot: 92 + k * 5, flower: [-15, FOAM, CORAL] });
  skirt(F, 8, -78, { len: 58, sw: -34, w: .92, rot: 4, pk: -6 });
  // both hands wring the hair like a towel: C1 = grip of the upper hand, C2 = of the lower one, up to there the hair is one twisted rope, below it hangs in points
  const C1 = [203 + k * 5, -282 + k], C2 = [196 - k * 8, -134 + k * 7], d = (a, l) => [Math.sin(a * Math.PI / 180) * l, -Math.cos(a * Math.PI / 180) * l], on = (p, a, l, r) => { const q = d(a, l); return [p[0] + q[0], p[1] + q[1], r]; }, A1 = -28, A2 = 16, R1 = -23 + k * 9, R2 = 102 - k * 12, q = k ? .86 : 1;
  const rope = [[100 + k * 7, -446 + k * 11, 14], [137 + k * 6, -410 + k * 9, 18 * q], [164 + k * 6, -364 + k * 6, 19 * q], on(C1, A1, 45, 12.5), [...C1, 12], on(C1, A1, -46, 14 * q), [231 + k * 5, -216 + k * 4, 17 * q], [224 + k * 2, -193 + k * 5, 16.5 * q], on(C2, A2, 43, 12.5 * q), [...C2, 12], on(C2, A2, -50, 12)];
  const ends = [[[-10, 32, 10], [-22, 58, 11], [-42, 76, 8], [-58, 80]], [[-6, 32, 10], [0, 62, 11], [13, 82, 8], [27, 90]], [[-12, 30, 11], [-15, 62, 13], [-16, 86, 9.5], [-12, 106]]].map(e => e.map(([x, y, ...r]) => [C2[0] + x + k * (y - 32) * .06, C2[1] + y, ...r]));
  arm(F, [[-52, -232], [-108, -186], [-40, -140], [114, -150 + k * 8]], 29);
  arm(F, [[70, -218], [140, -132], [204, -108], [236.7, -146], [C1[0] + 74 * .95 * Math.sin(-R1 * Math.PI / 180), C1[1] + 72]], 29);
  cape(F, 12, -262 + k * 5, 3, { fl: [26, 30], fr: [-52, 34], mid: 0, sway: [.1, -.2], w: .9, h: 36 });
  const R = new Fig({ contour: 4 }), hair = (S, f = p => p) => { for (const e of ends) tip(S, e.map(f)); twist(S, rope.map(f), { turns: k ? 3.7 : 2.8, ph: k ? .3 : .1 }); }; hair(R);
  put(F, 1, () => head({ mouth: k ? 'grit' : 'pout', j: k ? 10 : 0, hair: 'wrung', wrung: S => hair(S, inHead(loseHead(k))), gog: 'up', wilt: 1, onCap: weed, ey: { look: k ? [-.75, .35] : [-.8, .1] }, near: { h: 98, li: k ? [.46, .3] : [.36, .3] }, far: { h: 88, li: k ? [.26, .42] : [.16, .2] }, brN: k ? -18 : 6, brF: k ? 18 : -10, by: k ? 6 : -8, blushK: .8, cl: [0, 0] }), loseHead(k));
  clasp(F, R, { x: C1[0], y: C1[1], lean: A1, rot: R1, s: .95 });
  { const [x, y] = d(R2, 84 * .95); F.sub(grab(null, { tilt: A2 + 90 - R2, handle: null, k: 1 / .95 }), { x: C2[0] - x, y: C2[1] - y, rot: R2, s: .95 }); }
  crab(F, -266, -212 - k * 8, k, -6, 1.25);
  const D = k ? [[112, -30, 22, .6], [150, -12, 6, .55], [204, -10, -4, .5], [238, -34, -16, .65], [300.2, -262, 66, .6], [276, -226, 104, .5], [-150, -330, -20, .7], [-118, -180, 0, .6]] : [[134, -26, 8, .6], [212, -10, -4, .5], [236, -44, -8, .5], [258, -330, 20, .55], [-146, -290, 0, .75], [-150, -430, -14, .6]];
  return F.toString() + D.map(d => drop(...d)).join('') + (k ? [[[270, -330], [284, -314], [289, -294]], [[256, -356], [276, -350], [292, -336]]].map(p => line(p, 7, { taper: [.1, .1] })).join('') : '');
}
// a strand of seaweed over the cap
export function weed(S) { const w = { fill: '#4FA85A', shade: '#1F5E4A', glow: '#B4E68A', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.6 };
  S.part(tube([[118, -138, 4], [92, -178, 11], [40, -198, 13], [-30, -190, 13], [-92, -160, 13], [-128, -110, 13], [-138, -56, 12], [-128, -16, 5]]).d, { ...w, over: line([[86, -180], [-30, -190], [-92, -160], [-128, -110], [-136, -50]], 4, { color: '#1F5E4A' }) });
  for (const [x, y, r] of [[-60, -178, -70], [-116, -132, -110], [-136, -76, -160], [20, -196, -40]]) S.raw(at(x, y, r, 1, cel(C([[0, 4, 'c'], [18, -10], [42, -8, 'c'], [24, 8]]), w)));
}
export const SL = .92, loseHead = k => ({ x: 4 + k * 5, y: -366 + k * 9, rot: k ? 9 : 5, s: 1 });
export const grannyLoses = (n = 0) => g({ s: SL }, loser(n));
