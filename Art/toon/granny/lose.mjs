// Granny Swell loses: soaked, she wrings out her hair and gives the winner a look. Seat = 0,0 (she sits on y = 0), she looks to the LEFT like cuvenLoses(). Two frames.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, put } from './ink.mjs';
import { head, FOAM, YEL, CORAL, HANK, hank } from './head.mjs';
import { arm } from './body.mjs';
import { cape, trunk, leg, skirt } from './body_full.mjs';
import { fist } from './hands.mjs';
import { drop } from '../result/props.mjs';
import { crab } from './window.mjs';
export function loser(n = 0) {
  const F = new Fig({ contour: 4.5 }), k = n;
  leg(F, [30, -88], [-86, -146 - k * 4], -200, -128 - k * 3, { up: .6, rot: 84 - k * 8, flower: [30, '#FFE48A', CORAL], w: 46 });
  trunk(F, [14, -262 + k * 5], [22, -78]);
  leg(F, [0, -66], [-116, -104 - k * 2], -244, -84, { up: .6, rot: 92 + k * 5, flower: [-15, FOAM, CORAL] });
  skirt(F, 8, -78, { len: 58, sw: -34, w: .92, rot: 4, pk: -6 });
  arm(F, [[-52, -232], [-108, -186], [-40, -140], [78, -164 + k * 4]], 29);
  arm(F, [[70, -218], [148, -152], [214, -140], [240, -186], [202, -234 + k * 8]], 29);
  cape(F, 12, -262 + k * 5, 3, { fl: [26, 30], fr: [-52, 34], mid: 0, sway: [.1, -.2], w: .9, h: 36 });
  put(F, 1, () => head({ mouth: k ? 'grit' : 'pout', j: k ? 10 : 0, hair: 'wrung', gog: 'up', wilt: 1, onCap: weed, ey: { look: k ? [-.75, .35] : [-.8, .1] }, near: { h: 98, li: k ? [.46, .3] : [.36, .3] }, far: { h: 88, li: k ? [.26, .42] : [.16, .2] }, brN: k ? -18 : 6, brF: k ? 18 : -10, by: k ? 6 : -8, blushK: .8, cl: [0, 0] }), { x: 4 + k * 5, y: -366 + k * 9, rot: k ? 9 : 5, s: 1 });
  put(F, 1, () => hank(k), { x: 148 + k * 6, y: -400 + k * 9, s: 1 });
  put(F, 1, () => fist(''), { x: 186 + k * 4, y: -246 + k * 8, rot: k ? 20 : 8, s: .95 });
  put(F, 1, () => fist(''), { x: 82 - k * 10, y: -164 + k * 4, rot: k ? 68 : 80, s: .95 });
  crab(F, -266, -212 - k * 8, k, -6, 1.25);
  const D = k ? [[104, -84, 8, .8], [138, -62, -10, .7], [72, -50, 24, .65], [112, -14, 4, .6], [-150, -330, -20, .7], [-118, -180, 0, .6], [158, -20, -14, .55]] : [[116, -110, 4, .8], [122, -46, -4, .65], [-146, -290, 0, .75], [-150, -430, -14, .6], [262, -330, 14, .6]];
  return F.toString() + D.map(d => drop(...d)).join('') + (k ? [[[296, -330], [312, -314], [318, -292]], [[284, -358], [304, -352], [320, -338]]].map(p => line(p, 7, { taper: [.1, .1] })).join('') : '');
}
// a strand of seaweed over the cap
export function weed(S) { const w = { fill: '#4FA85A', shade: '#1F5E4A', glow: '#B4E68A', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.6 };
  S.part(tube([[118, -138, 4], [92, -178, 11], [40, -198, 13], [-30, -190, 13], [-92, -160, 13], [-128, -110, 13], [-138, -56, 12], [-128, -16, 5]]).d, { ...w, over: line([[86, -180], [-30, -190], [-92, -160], [-128, -110], [-136, -50]], 4, { color: '#1F5E4A' }) });
  for (const [x, y, r] of [[-60, -178, -70], [-116, -132, -110], [-136, -76, -160], [20, -196, -40]]) S.raw(at(x, y, r, 1, cel(C([[0, 4, 'c'], [18, -10], [42, -8, 'c'], [24, 8]]), w)));
}
export const SL = .92, loseHead = k => ({ x: 4 + k * 5, y: -366 + k * 9, rot: k ? 9 : 5, s: 1 });
export const grannyLoses = (n = 0) => g({ s: SL }, loser(n));
