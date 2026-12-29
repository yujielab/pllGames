// Minnow after a lost knock-out, up to the shoulders in foam in the corner in front of the camera, as big as when she cheers there. Units of window.mjs (origin = where the sill would be). The game shows her mirrored
// (she looks to the left), so the light is drawn from the other side; on her left there is room up to x -195, below y -34 the picture is behind the edge of the screen.
//   sunk(0)  the fountain: eyes shut in dignity, cheeks like balloons, a thin jet in a high arc. Her paper hat has found somebody else to sit on, and the jet hits him
//   sunk(1)  hic! One bubble, wide eyes at us. The one under the hat lifts it: bless you
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, put, bold, flipLight, sw, LW, rng } from './ink.mjs';
import { minnowHead, SPOUT, hat, tearDrop } from './bighead.mjs';
import { torso, arm, U, HD } from './window.mjs';
import { spatula, drop } from './tools.mjs';
import { grip } from '../../lib/hands.mjs';
import { swell, foam, fade } from './water.mjs';
const S = .54, HEAD = [{ x: 4, y: -106, rot: -3 }, { x: 0, y: -122, rot: 4 }];
const on = (i, X, Y) => { const h = HEAD[i], a = h.rot * Math.PI / 180, x = X * S, y = Y * S; return [h.x + x * Math.cos(a) - y * Math.sin(a), h.y + x * Math.sin(a) + y * Math.cos(a)]; };
export const crownSunk = i => [...on(i, 2, -290), HEAD[i].rot, 288 * S];

// a fat starfish that has found a nice cool blade and holds on to it
function star(i) {
  const F = new Fig({ contour: 3.6 }), p = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5 + [.12, .05, -.1, 0, .16, 0, -.1, 0, .06, 0][j], r = j % 2 ? 29 : [58, 0, 62, 0, 55, 0, 57, 0, 63][j] + (i ? 4 : 0); p.push([Math.cos(a) * r, Math.sin(a) * r]); }
  F.part(C(p, true, .34), { fill: '#FFB43A', shade: '#D9601C', glow: '#FFF0A8', glowOp: .85, sx: 7, sy: 8, lx: 6, ly: 6, blur: 4, w: 5, over: [[0, -42], [1, -30], [40, -14], [29, -9], [-40, -12], [-29, -8], [24, 34], [16, 25], [-23, 35], [-16, 25]].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j % 2 ? 2.8 : 3.9}" fill="#FFF3C4" opacity=".95"/>`).join('') });
  const eye = (x, y) => `<ellipse cx="${x}" cy="${y}" rx="8.5" ry="10.5" fill="#FFFDF6" stroke="${INK}" stroke-width="${sw(3.6)}"/>`;
  if (i) F.raw(eye(-10, -5), eye(10, -5), [[-7, -3], [13, -3]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="3.6" fill="${INK}"/>`).join(''), cel(ellipse(1, 15, 5, 6), { fill: '#6B1D2E', w: 3.6 }));
  else F.raw(line([[-18, -4], [-11, -10], [-4, -4]], 5, { taper: [.4, .4] }), line([[4, -4], [11, -10], [18, -4]], 5, { taper: [.4, .4] }), line([[-9, 7], [0, 14], [10, 6]], 4.6, { taper: [.4, .4] }), dab(ellipse(-19, 5, 5, 3.4), '#FF7A5A', .7), dab(ellipse(20, 5, 5, 3.4), '#FF7A5A', .7));
  return F;
}
// a baby octopus wears her hat. up = how far he looks out of the water. Origin = the water line
const OCT = { fill: '#A678E2', shade: '#5A2F9E', glow: '#E6CCFF', glowOp: .85 };
function octo(i) {
  const F = new Fig({ contour: 3.6 }), up = i ? 92 : 58, w = i ? 66 : 62;
  if (i) F.part(tube([[52, 6, 15], [92, -22, 13.5], [104, -74, 11.5], [78, -112, 9.5]], { cap1: 1 }).d, { ...OCT, sx: 5, sy: 5, blur: 4, w: 5, over: [[97, -30, 5], [105, -56, 4.4], [99, -82, 3.8]].map(([x, y, r]) => dab(ellipse(x, y, r, r), '#F3DCFF', .95)).join('') });
  F.part(C([[-w, 20], [-w - 2, -up * .45], [-w * .72, -up * .95], [0, -up - 20], [w * .72, -up * .95], [w + 2, -up * .45], [w, 20]]), { ...OCT, sx: 10, sy: 9, blur: 7, w: 5.4 });
  const E = (x, y, rx, ry, px, py, lid) => { const id = uid('oe'), e = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}"`; return `<clipPath id="${id}">${e}/></clipPath>${e} fill="#FFFEFA"/><g clip-path="url(#${id})"><ellipse cx="${x + px}" cy="${y + py}" rx="7" ry="9" fill="${INK}"/><circle cx="${x + px - 2.4}" cy="${y + py - 3.4}" r="2.6" fill="#fff"/>` + (lid ? `<path d="M${x - rx - 4} ${y - ry - 4}H${x + rx + 4}V${y - ry + 2 * ry * lid}Q${x} ${y - ry + 2 * ry * lid + 4} ${x - rx - 4} ${y - ry + 2 * ry * lid}Z" fill="#8B5CD0"/><path d="M${x - rx - 4} ${y - ry + 2 * ry * lid}Q${x} ${y - ry + 2 * ry * lid + 4} ${x + rx + 4} ${y - ry + 2 * ry * lid}" fill="none" stroke="${INK}" stroke-width="${sw(5)}"/>` : '') + `</g>${e} fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>`; };
  if (i) F.raw(E(-21, -60, 18, 22, -5, 2), E(21, -61, 17, 21, -6, 2), line([[-14, -24], [0, -16], [15, -25]], 5.4, { taper: [.4, .4] }), dab(ellipse(-38, -30, 9, 6), '#FF7AA8', .6), dab(ellipse(39, -31, 8, 6), '#FF7AA8', .6));
  else F.raw(E(-21, -30, 18, 20, -7, 3, .5), E(21, -31, 17, 19, -8, 3, .5));
  return F;
}
const jet = pts => { const n = pts.length - 1, t = tube(pts.map(([x, y], i) => [x, y, 3.4 + 3.8 * i / n]), { cap0: 0, cap1: .5 }); return `<path d="${t.d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round" transform="translate(${LW.light} 1.6)"/>` + cel(t.d, { fill: '#9BE4F8', shade: '#2F8FD6', glow: '#fff', sx: 0, sy: 3, lx: 0, ly: 2, blur: 1.5, w: 4.4 }) + line(pts.slice(1, -1).map(([x, y]) => [x, y - 1.7]), 2.8, { color: '#fff', taper: [.2, .2] }); };
const splash = (x, y, s = 1) => at(x, y, 0, s, (d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round" transform="translate(${LW.light} 1.6)"/>` + cel(d, { fill: '#C4F1FB', shade: '#3FA3DC', glow: '#fff', sx: 0, sy: 4, blur: 2, w: 4.2 }))(C([[-26, 2], [-30, -10, 'c'], [-16, -4], [-15, -23, 'c'], [-3, -7], [3, -28, 'c'], [9, -7], [20, -19, 'c'], [19, -2], [33, -6, 'c'], [27, 5], [2, 9]])));
const bubble = (x, y, r) => `<circle cx="${x + LW.light}" cy="${y + 2}" r="${r}" fill="none" stroke="${INK}" stroke-width="${sw(6.4)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#C9F4FB" fill-opacity=".62" stroke="${INK}" stroke-width="${sw(4.8)}"/>` + soft(`<circle cx="${x + r * .2 * LW.light}" cy="${y + r * .24}" r="${r * .6}" fill="#fff" opacity=".35"/>`, 3) + line([[-.62, .04], [-.5, -.42], [-.08, -.66]].map(([a, b]) => [x + a * r * LW.light, y + b * r]), 6.5, { color: '#fff', taper: [.3, .3] }) + shine(x + r * .42 * LW.light, y + r * .46, r * .16, r * .1, -40, .95);
const tick = (a, w = 5) => a.map(p => line(p, w, { taper: [.1, .1] })).join('');

const CREST = [[-250, 0], [-236, -34], [-206, -62], [-168, -84], [-128, -82], [-88, -72], [-40, -68], [10, -70], [62, -68], [112, -74], [152, -86], [196, -94], [236, -84], [266, -54], [286, -8]];
export function sunk(i = 0) {
  return flipLight(() => bold(U, () => {
    const F = new Fig(), T = new Fig(), h = HEAD[i], bob = i ? 1 : -.4, crest = CREST.map(([x, y]) => [x, y + bob * Math.cos(x / 44) * 4]);
    // the arm with the tool comes out of the water, the rest of her is below it
    F.sub(torso(), { x: h.x - 8, y: h.y + 112, rot: h.rot * .4 });
    const e = arm(F, i ? [[-46, -112], [-100, -74], [-136, -98], [-134, -150]] : [[-46, -98], [-100, -60], [-138, -84], [-136, -136]]);
    put(F, U, () => minnowHead(i ? 'hic' : 'spout', { hat: null, wet: 1, drop: i ? 8 : 10, tilt: i ? 10 : 14, lock: i ? 12 : -14, fly: i ? 30 : 0, swing: i ? 0 : -6, tideTilt: i ? 7 : 10, near: i ? { water: .42, up: 9 } : { water: .37, up: 26 }, far: { up: i ? 5 : 8 }, fish: i ? { x: 6, y: 17, rot: -14, s: .84, bend: -5 } : { x: 2, y: 16, rot: 4, s: .84 } }), { x: h.x, y: h.y, rot: h.rot, s: S });
    put(F, U, () => grip(bold(LW.k / .94, () => at(0, 0, 0, .94, spatula() + at(0, -170, i ? 10 : -14, 1.06, star(i)))), { tilt: 10, k: LW.k, light: LW.light }), { x: e.x, y: e.y, rot: e.rot - (i ? 8 : 2), s: HD, flip: 1 });
    // the new owner of the hat
    const ox = i ? 202 : 198, oy = i ? -82 : -80;
    { const O = new Fig(), id = uid('ow'); put(O, U, () => octo(i), { x: ox, y: oy, s: .62 }); T.raw(`<clipPath id="${id}"><path d="M0-600H600V${oy + 9}H0Z"/></clipPath><g clip-path="url(#${id})">${O}</g>`); }
    put(T, U, () => hat({ droop: .25 }), i ? { x: ox + 26, y: oy - 92, rot: 24, s: .5 } : { x: ox + 2, y: oy - 36, rot: 6, s: .5 });
    let fx;
    if (i) { const m = on(1, 86, -62); fx = bubble(m[0] + 96, m[1] - 36, 21) + bubble(m[0] + 66, m[1] - 8, 7.5) + tick([[[-116, -350], [-127, -362], [-133, -378]], [[-22, -372], [-22, -387], [-18, -402]], [[62, -338], [75, -350], [84, -365]]]) + drop(150, -262, 20, .5); }
    else { const m = on(0, ...SPOUT), z = [ox - 12, oy - 98]; fx = jet([0, .14, .3, .47, .64, .82, 1].map(t => [m[0] + (z[0] - m[0]) * t, m[1] + (z[1] - m[1]) * t - 4 * 66 * t * (1 - t)])) + splash(z[0] + 2, z[1] + 4, .82) + drop(z[0] - 30, z[1] - 24, -40, .42) + drop(z[0] + 6, z[1] - 40, 6, .4) + drop(z[0] + 34, z[1] - 22, 42, .42); }
    const sea = swell(crest, { seed: 11, bottom: 40, big: x => Math.abs(x) > 120 ? 1.3 : .95, streaks: [[[[-200, -40], [-160, -26], [-100, -30], [-56, -46]], 8], [[[-36, -42], [14, -32], [70, -42]], 7, '#C9F6F0', .7], [[[104, -46], [160, -36], [222, -56]], 8], [[[-150, -10], [-90, -4], [-30, -12]], 6, '#A7ECEC', .7], [[[30, -10], [96, -4], [170, -14]], 6, '#A7ECEC', .7]] });
    const ring = foam(Array.from({ length: 34 }, (_, j) => { const a = Math.PI * (1 - j / 33); return [ox + Math.cos(a) * 52, oy + 2 + Math.sin(a) * 9]; }), { seed: i ? 5 : 8, r: [5, 10], gap: .3 });
    return fade(F + sea + T + ring + fx, -38, 8);
  }));
}
