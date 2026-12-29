// Minnow on her film poster (roster): half figure, only she herself, no paper. 0,0 = the middle between the two nails, picture field x -146..146, y -5..447; from y 447 down the name band lies over her.
// She has written the rules on her glove (one, two, three: burger, wave!) and shows them; the hand comes out of the paper. The pencil has been chewed. Below the chin (y 330..447) it stays quiet, the speech balloon lies there.
// posterCook({ blink: true }) eyes shut; posterCook({ talk: 0 }) teeth almost together, posterCook({ talk: 1 }) round and wide open. The three patches are cut out of the same drawing.
import { C, cel, Fig, line, dab, shine, tube, at, uid, bold, put, LW } from './ink.mjs';
import { minnowHead, skin } from './bighead.mjs';
import { torso, arm } from './window.mjs';
import { open, grip } from '../../lib/hands.mjs';
const W = .8, B = 1.42, BX = 14, BY = 428, S = .6;                 // weight of the lines, size and place of the body (window units -> poster), size of the head
export const HEAD = { x: 24, y: 249, rot: 4 };                      // her chin
const INKY = '#2C54C9', X = x => (x - BX) / B, Y = y => (y - BY) / B;
// what she has written, in the units of the hand (wrist 0,0, not mirrored)
const pen = (p, w = 6) => line(p, w, { color: INKY, taper: [.45, .35], peak: .5 });
const notes = () => at(-58, -119, -22, 1, pen([[-5, -8], [2, -14], [2, 12]])) + at(-10, -150, -3, 1, pen([[-8, -7], [0, -14], [8, -7], [0, 3], [-8, 11]]) + pen([[-8, 11], [1, 9], [10, 12]])) + at(50, -128, 18, 1, pen([[-7, -12], [4, -13], [1, -2]]) + pen([[0, -2], [8, 4], [1, 12], [-8, 9]])) +
  at(-15, -66, -4, 1.06, pen([[-19, -3], [-13, -18], [2, -23], [16, -17], [21, -3]]) + pen([[-21, -2], [0, -4], [22, -1]]) + pen([[-23, 6], [-12, 3], [0, 8], [12, 3], [24, 7]]) + pen([[-18, 13], [-13, 20], [13, 20], [19, 13]])) +
  at(1, -28, -4, 1, pen([[-31, 5], [-21, -6], [-11, 5], [-1, -6], [9, 5], [19, -6], [28, 3]], 5.8)) + pen([[24, -86], [26, -66]], 8) + `<circle cx="27" cy="-54" r="4.2" fill="${INKY}"/>`;
// pencil: yellow, point up, chewed at the lower end. 0,0 = where the hand holds it
function pencil() {
  const F = new Fig({ contour: 3.4 });
  F.part(C([[-14, 92, 'c'], [-17, 82, 'c'], [-13, 72, 'c'], [-14, -98, 'c'], [0, -146, 'c'], [14, -98, 'c'], [13, 70, 'c'], [17, 80, 'c'], [13, 91, 'c'], [2, 98]]), { fill: '#FFC93C', shade: '#D98A1E', glow: '#FFF1B0', sx: 4, sy: 0, blur: 2, w: 5,
    detail: dab('M-40 -93L-7 -100L0 -93L7 -100L40 -93V-180H-40Z', '#F8DFB4') + dab('M-40 66H40V140H-40Z', '#F2788C') + dab('M-40 56H40V67H-40Z', '#C9D4E8'),
    over: line([[-5, -84], [-5, 48]], 3, { color: '#B8721A', taper: [.2, .2] }) + line([[-14, 78], [-6, 80]], 4) + line([[15, 84], [6, 85]], 4) + dab('M-5.5 -119L0 -137L5.5 -119L0 -115Z', INKY) });
  return F;
}
export function posterCook({ blink = false, talk = null } = {}) {
  const F = new Fig({ contour: 4.5 }), O = new Fig({ contour: 4.5 }), id = uid('pc');
  // the elbow of the pencil arm is behind the name band, the upper arm behind the forearm
  const G = bold(W / B, () => { const g = new Fig({ contour: 3.4 }); g.sub(torso()); g.part(tube([[X(140), Y(500), 11.5], [X(136), Y(440), 11.5], [X(120), Y(392), 11.5], [X(101), Y(352), 11.5]]).d, skin({ sx: 5, sy: 6, lx: 4, ly: 4, blur: 4 })); return g; });
  F.sub(G, { x: BX, y: BY, s: B });
  const m = { look: [-.04, .05], drop: 4, tilt: 0, blush: .75, swing: -22, lock: 0, brows: blink ? [[[-88, -270], [-42, -294], [6, -278]], [[54, -272], [86, -288], [120, -264]]] : [[[-88, -284], [-44, -316], [6, -304]], [[54, -274], [86, -290], [120, -264]]],
    ...(blink ? { shut: 'blink' } : {}), ...(talk === null ? { mouth: 'laugh', jaw: 4, lift: 2 } : talk ? { mouth: 'hoot', jaw: 10, lift: 2 } : { mouth: 'clench', jaw: 0, lift: 2 }) };
  put(F, W, () => minnowHead(m), { ...HEAD, s: S });
  put(F, W, () => grip(bold(LW.k, () => pencil().toString()), { tilt: 26, handle: null, k: LW.k, light: LW.light }), { x: 101, y: 352, rot: -8, s: .78 });
  // the arm with the glove full of rules, in front of everything
  const A = bold(W / B, () => { const g = new Fig({ contour: 3.4 }); arm(g, [[-46, -94], [X(-112), Y(392)], [X(-122), Y(364)], [X(-94), Y(300)]], { w: 11.5, cut: .42 }); return g; });
  O.sub(A, { x: BX, y: BY, s: B });
  put(O, W, () => open({ palm: 'bare', spread: .5, k: LW.k, light: LW.light }), { x: -92, y: 306, rot: -8, s: .8, flip: -1 });
  O.raw(at(-92, 306, -8, .8, bold(1, notes)));
  return `<clipPath id="${id}"><path d="M-146 -300H146V490H-146Z"/></clipPath><clipPath id="${id}b"><path d="M-600 -300H600V490H-600Z"/></clipPath><g clip-path="url(#${id})">${F}</g><g clip-path="url(#${id}b)">${O}</g>`;
}
// Each patch keeps to its own part of the face, so that she can blink while she talks: the border runs in the middle of the golden rims, which never change.
const ring = (x, y, a, b) => `M${x - a} ${y}A${a} ${b} 0 1 0 ${x + a} ${y}A${a} ${b} 0 1 0 ${x - a} ${y}Z`, RIMS = ring(9.6, 145.7, 39, 40) + ring(79.5, 151.2, 30.7, 37.4);
const only = (d, art) => { const id = uid('pp'); return `<clipPath id="${id}"><path d="${d}"/></clipPath><g clip-path="url(#${id})">${art}</g>`; };
const eyes = [-50, 40, 166, 152], face = [-52, 166, 168, 98];
const talk = i => ({ draw: () => only(`M${face[0]} ${face[1]}h${face[2]}v${face[3]}h${-face[2]}Z` + RIMS, posterCook({ talk: i })), box: face });
// lines for sprites/menus.mjs: the figure alone (mouth = lower edge of the lower lip) and the three patches that lie over it
export const inMenus = {
  poster_cook: { draw: () => posterCook(), box: [-180, -40, 330, 532], points: { mouth: [32, 249] } },
  poster_cook_blink: { draw: () => only('M-50 40H116V106H-50Z' + ring(9.6, 145.7, 39, 40).replace(/0 1 0/g, '0 1 1') + ring(79.5, 151.2, 30.7, 37.4).replace(/0 1 0/g, '0 1 1'), posterCook({ blink: true })), box: eyes },
  poster_cook_talk_0: talk(0), poster_cook_talk_1: talk(1),
};
