// hands.mjs: the white gloves of the whole cast, one model for everybody. Three fat fingers and a thumb, rolled cuff, three darts on the back.
//
//   import { grip, grab, open, point, nose, whistle, hang } from '../../lib/hands.mjs';
//   F.sub(grip(spatula(), { tilt: 20 }), { x, y, rot, s })                          the hand on the RIGHT side of the picture (thumb towards the head)
//   F.sub(grip(spatula(), { tilt: 20, light: -1 }), { x, y, rot, sx: -s, sy: s })   the hand on the LEFT side: mirrored; light -1 keeps the shade at the lower right
//
// Every function returns a Fig. Unless noted, the wrist is at (0, 0) and the hand points up (to -y), about 125 tall. fig.wrist = [x, y, rot] says where the arm has to end
// (rot like the rot of sub(): 0 = the arm comes from below). Options of all:  k = weight of the ink (a hand drawn at s .5 with k 1.3 has the line .65), light = -1 for mirrored hands.
import * as T from './toon.mjs';
const { INK, C, tube, poly, sample, ellipse, shine, mix } = T, D = Math.PI / 180;
export const GLOVE = { fill: '#FFFEFA', shade: '#8FA6D6', shadeOp: .62, sx: 7, sy: 8, blur: 5 };
const kit = ({ k = 1, light = 1 } = {}) => {
  const cel = (d, o = {}) => T.cel(d, { ...GLOVE, ...o, sx: (o.sx ?? GLOVE.sx) * light, lx: (o.lx ?? 6) * light, w: (o.w ?? 5) * k });
  const F = new T.Fig({ contour: 3.6 * k, dx: 1.6 * k * light, dy: 2.4 * k });
  return { F, cel, k, line: (p, w = 5, o = {}) => T.line(p, w * k, o),
    part(d, o = {}) { if (o.contour !== 0) F.edge(d, (o.contour ?? 3.6) * k); F.raw(cel(d, o)); },
    // several shapes that overlap become one glove: ink round the whole group, no line inside
    fused(shapes, o = {}, w = 5) { const d = union(...shapes); F.edge(d, (w * .5 + 3.4) * k); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${(w * 2 - 1) * k}" stroke-linejoin="round"/>`, cel(d, { ...o, w: 0 })); } };
};
const wind = p => { let a = 0; for (let i = 0; i < p.length; i++) { const q = p[(i + 1) % p.length]; a += p[i][0] * q[1] - q[0] * p[i][1]; } return a < 0 ? p.slice().reverse() : p; };
const toPts = s => typeof s === 'string' ? s.slice(1, -1).split('L').map(q => q.split(',').map(Number)) : sample(s, true, 3);
export const union = (...s) => s.map(q => poly(wind(toPts(q)))).join('');
const turn = (a, x0 = 0, y0 = 0) => { const c = Math.cos(a * D), s = Math.sin(a * D); return p => p.map(([x, y, ...r]) => [x0 + x * c - y * s, y0 + x * s + y * c, ...r]); };
const about = (a, px, py) => { const q = turn(a, px, py); return p => q(p.map(([x, y, ...r]) => [x - px, y - py, ...r])); };
const tail = (t, a, b = a) => { const p = toPts(t.d).slice(0, -17); return poly(p.slice(a, p.length - b), false); };   // outline of a tube, open where it grows out of the hand
const roll = (h, r = 28, w = 15) => h.part(tube([[-r, 1, w], [0, 5, w + 1.5], [r, 1, w]], { cap0: .95, cap1: .95 }).d);          // the rolled cuff
const text = t => t == null ? '' : typeof t === 'function' ? String(t()) : String(t);

const fade = (x, y, rx, ry, sd = 4) => T.soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${GLOVE.fill}"/>`, sd);    // lets the root of a finger melt into the hand
const rubber = ([fill, shade, glow], up, down, k) => { const F = new T.Fig({ contour: 3.4 * k });      // the soft grip of a tool, long enough to be seen on both sides of a fist
  F.part(tube([[0, down, 13.5], [0, down * .4, 12.5], [0, -up * .5, 13], [0, -up, 11]]).d, { fill, shade, glow, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, w: 5 * k, over: shine(-5, -up + 16, 2.6, 7, 0, .8) }).raw(ellipse(0, down - 9, 3.6, 3.6).replace(/^/, `<path fill="${INK}" d="`) + '"/>'); return String(F); };
export const CORAL = ['#FF6B57', '#B22E33', '#FFC0A8'], TEAL = ['#1FB5B0', '#0B6A7C', '#9FF0E2'];

// A FIST THAT HOLDS A TOOL, fingers to us. Three fat fingers lie on top of each other round the handle, the thumb locks them, the handle shows above and below.
//   tool    Fig, markup or function, drawn with the middle of its grip at (0, 0) and its business end up
//   tilt    how far the tool leans to the right against the arm, degrees, -45 .. 60; 20 to 30 looks natural and brings the end of the handle out beside the cuff
//   handle  colour of the grip (CORAL, TEAL or [fill, shade, glow]): draws a longer one over the tool's own, so that it is seen on both sides of the fist; null = the tool brings its own (it needs 80 units up and 66 down)
//   slide   pushes the tool up through the fist
export function grip(tool, { tilt = 24, handle = CORAL, slide = 0, k, light } = {}) {
  const h = kit({ k, light }), R = 74, q = turn(tilt, 0, -R), F = h.F;
  h.fused([[[-25, 2], [-31, -26], [-36, -58], [-20, -84], [14, -84], [32, -60], [30, -26], [25, 2]], q([[-44, 22], [-46, -12], [-34, -36], [0, -42], [30, -38], [40, -14], [40, 14], [28, 38], [-4, 44], [-32, 42]])]);
  const own = `<g transform="translate(0 ${-R}) rotate(${tilt}) translate(0 ${-slide})">${text(tool)}${handle ? rubber(handle, 82, 68, h.k) : ''}</g>`; F.raw(own);
  for (const [y, w, l, r] of [[30, 16.5, -20, 34], [1, 17.5, -27, 39], [-29, 17, -23, 36]]) { const t = tube(q([[r, y - 1, w], [r - 26, y - 4, w * 1.03], [l + 14, y - 1, w], [l, y + 3, w * .94]])); h.part(t.d, { sx: 3, sy: 5, blur: 3.5, w: 4.8 }); }
  const th = tube([[-17, -6, 14.5], [-26 - tilt * .1, -44, 15.5], ...q([[-49, 0, 16.5], [-35, -26, 16.5], [-3, -25, 16]])]);
  h.part(th.d, { sx: 4, sy: 6, blur: 3.5, w: 4.8, ink: tail(th, 1, 2) });
  roll(h);
  // the end of the handle comes out in front of the ball of the thumb and of the cuff
  const id = T.uid('hd'); F.raw(`<clipPath id="${id}"><path d="${poly(q([[-60, 47], [60, 47], [60, 140], [-60, 140]]))}"/></clipPath><g clip-path="url(#${id})">${own}</g>`, h.line(q([[-13.5, 47], [0, 48], [13.5, 47]]), 4.8, { taper: [1, 1] }));
  F.wrist = [0, 0, 0]; F.hold = [0, -R, tilt];
  return F;
}
// THE SAME FROM BEHIND, back of the hand to us: for a fist on the hip, or an arm that comes from the side. The tool stands across the arm: it runs through (0, -84).
//   tilt    0 = square to the arm, business end to the left; 90 would be along the arm. -50 .. 50
export function grab(tool, { tilt = 0, handle = CORAL, slide = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, q = turn(tilt - 90, 0, -84), P = turn(tilt * .45, 0, -40);
  F.raw(`<g transform="translate(0 -84) rotate(${tilt - 90}) translate(0 ${-slide})">${text(tool)}${handle ? rubber(handle, 82, 68, h.k) : ''}</g>`);
  h.fused([[[-24, 2], [-32, -24], [-38, -56], [-24, -80], [22, -80], [38, -56], [32, -24], [24, 2]], q([[-20, -44], [18, -46], [26, 0], [18, 44], [-22, 42]])]);
  for (const [y, w] of [[30, 16.5], [1, 17.5], [-29, 17]]) { const t = tube(q([[-24, y, w - 1], [-4, y - 2, w], [20, y - 2, w * 1.02], [33, y, w * .95]])), e = q([[-30, y]])[0]; h.part(t.d, { sx: 3, sy: 5, blur: 3.5, w: 4.8, ink: tail(t, 5, 5), over: fade(e[0], e[1], 19, 14) }); }
  F.raw([[-8, -36, -5], [6, -38, 0], [20, -36, 5]].map(([x, y, r]) => h.line([[x - r * .6, y + 11], [x, y], [x + r * .6, y - 11]], 5)).join(''));
  const th = tube([[-17, -22, 14.5], ...q([[-30, -44, 16.5], [-4, -60, 16.5], [22, -46, 16]])]);
  h.part(th.d, { sx: 4, sy: 6, blur: 3.5, w: 4.8, ink: tail(th, 1, 12), over: fade(-12, -24, 15, 14) });
  roll(h);
  F.wrist = [0, 0, 0]; F.hold = [0, -84, tilt - 90];
  return F;
}
// AN OPEN HAND, thumb to the left. palm = true shows the inside ('bare' = without its folds, to write on), otherwise the back with its darts. spread 0 (fingers closed) .. 1 (wide), wag -1 .. 1 bends the ends of the fingers to the side.
export function open({ palm = false, spread = .7, wag = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, fan = [-27, 3, 34].map(a => a * (.3 + spread * .7)), root = [[-24, -72], [5, -80], [32, -66]], len = [66, 74, 62];
  const fing = fan.map((a, i) => { const s = Math.sin(a * D), c = Math.cos(a * D), [x, y] = root[i], b = wag * 15 + (i - 1) * 5 * spread, L = len[i]; return tube([[x - s * 26, y + c * 26, 18.5], [x + s * L * .5 + b * .2, y - c * L * .5, 18.5], [x + s * L + b, y - c * L + Math.abs(b) * .2, 20]]).d; });
  const ta = (-60 - spread * 10) * D, th = tube([[-12, -28, 20], [-16 + Math.sin(ta) * 34, -34 - Math.cos(ta) * 34, 18], [-26 + Math.sin(ta) * 56, -54 - Math.cos(ta) * 60, 19]]).d;
  h.fused([...fing, th, [[-24, 2], [-40, -34], [-42, -70], [-14, -92], [28, -86], [48, -58], [40, -26], [24, 2]]]);
  F.raw(palm === 'bare' ? '' : palm ? h.line([[-37, -60], [-14, -56], [0, -36], [-3, -12]], 4.8, { taper: [.7, .05], peak: .15 }) + h.line([[-18, -80], [8, -71], [38, -78]], 4.4, { taper: [.1, .1] })
    : [[-14, -52, -8], [5, -55, 1], [24, -50, 10]].map(([x, y, r]) => h.line([[x - r * .5, y + 14], [x, y], [x + r * .6, y - 13]], 5.4)).join(''));
  roll(h);
  F.wrist = [0, 0, 0];
  return F;
}
// YOU! The arm is stretched out of the picture: a big tapered finger comes at us, behind it the curled fingers get smaller, then a small cuff.
// (0, 0) = the fingertip, the hand lies behind it to the upper right; fig.wrist = [x, y, rot]: there the arm disappears behind the cuff. wag -1 .. 1 swings the finger.
export function point({ wag = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, p = about(wag * 10, 104, -62)([[0, 0], [22, -17], [58, -41], [92, -60]]);
  h.part(tube([[136, -118, 12.5], [160, -84, 14], [158, -40, 12.5]], { cap0: .95, cap1: .95 }).d);
  h.fused([[[82, -96], [112, -110], [142, -96], [156, -62], [150, -20], [126, 6], [94, 2], [76, -40]]]);
  // two curled fingers face us, the lower one is further away
  h.part(tube([[140, 10, 16], [116, 22, 18], [94, 16, 18]]).d, { sx: 4, sy: 7, blur: 4, w: 4.8 });
  h.part(tube([[148, -28, 18], [118, -14, 21.5], [88, -20, 21.5]]).d, { sx: 5, sy: 8, blur: 4.5, w: 4.8 });
  // thumb, cocked like the hammer of a toy gun
  const th = tube([[120, -84, 19], [112, -116, 18], [86, -146, 18.5]]); h.part(th.d, { sx: 5, sy: 5, blur: 4, w: 4.8, ink: tail(th, 8, 8), over: fade(121, -76, 22, 14) });
  const f = tube([[...p[3], 25], [...p[2], 30], [...p[1], 37.5], [...p[0], 42]]), c = (t, a, b) => h.line(f.cross(t, -13).slice(a, b).filter((_, i) => i % 2 === 0), 5, { taper: [.12, .12] });
  h.part(f.d, { sx: 11, sy: 13, blur: 8, shadeOp: .66, w: 5.8, contour: 4.6, ink: tail(f, 0, 7), over: fade(p[3][0] + 4, p[3][1] + 8, 20, 16, 5) + shine(p[0][0] - 15, p[0][1] - 13, 13, 8, -40, 1) });
  F.raw(c(.27, 2, 11), c(.41, 3, 10));
  F.wrist = [152, -76, 62];
  return F;
}
// THE LONG NOSE: thumb on the tip of the nose, three fingers spread and wiggling. (0, 0) = the tip of the thumb: put it on the tip of the nose. The hand lies to the right, clear of the face.
// wiggle 0 and 1 are two positions of the fingers. The arm comes from below to fig.wrist.
export function nose({ wiggle = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, a = wiggle ? [-30, 12, 66] : [-12, 32, 82], root = [[96, -26], [124, -26], [142, -2]], len = [80, 86, 72];
  const fing = a.map((g, i) => { const s = Math.sin(g * D), c = Math.cos(g * D), [x, y] = root[i], b = (wiggle ? -1 : 1) * [12, -12, 12][i], L = len[i]; return tube([[x - s * 26, y + c * 26, 18.5], [x + s * L * .5 + c * b, y - c * L * .5 + s * b, 18], [x + s * L, y - c * L, 19.5]]).d; });
  h.fused([...fing, tube([[98, 22, 24], [58, 10, 17.5], [28, 1, 17], [4, -4, 18]]).d, [[82, 4], [88, -32], [116, -44], [148, -22], [154, 18], [142, 56], [136, 80], [88, 80], [82, 50], [74, 26]]]);
  F.raw([[104, 8, -6], [122, 8, 4], [138, 18, 13]].map(([x, y, r]) => h.line([[x - r * .4, y + 13], [x, y], [x + r * .5, y - 12]], 5.2)).join(''));
  h.part(tube([[84, 82, 15], [112, 87, 16.5], [140, 82, 15]], { cap0: .95, cap1: .95 }).d);
  F.wrist = [112, 84, 0];
  return F;
}
// WHISTLE: two fingers go into the mouth. (0, 0) = where they go in, the hand lies to the lower right, the arm comes from below to fig.wrist. Draw the round little mouth first, then this hand, and the edge of the upper lip over it.
export function whistle({ k, light } = {}) {
  const h = kit({ k, light }), F = h.F;
  h.fused([[[44, 22], [66, 4], [98, 2], [122, 26], [126, 60], [116, 92], [112, 116], [66, 116], [58, 88], [44, 58]]]);
  // the two fingers, side by side
  for (const p of [[[84, 74, 18], [48, 44, 18], [16, 20, 17.5], [-4, 12, 16.5]], [[104, 44, 19], [66, 14, 18.5], [28, -8, 18], [2, -16, 17]]]) { const t = tube(p); h.part(t.d, { sx: 4, sy: 6, blur: 4, w: 4.8, ink: tail(t, 9, 7), over: fade(p[0][0] + 6, p[0][1] + 8, 22, 18) }); }
  // the third one is rolled in, the thumb hangs loose
  const c = tube([[128, 48, 17], [112, 62, 18], [90, 64, 17]]); h.part(c.d, { sx: 4, sy: 6, blur: 4, w: 4.8 });
  const th = tube([[70, 92, 17], [40, 88, 16.5], [14, 72, 17]]); h.part(th.d, { sx: 4, sy: 5, blur: 4, w: 4.8, ink: tail(th, 8, 8), over: fade(76, 94, 20, 17) });
  h.part(tube([[62, 114, 15], [90, 120, 16.5], [118, 114, 15]], { cap0: .95, cap1: .95 }).d);
  F.wrist = [90, 116, 0];
  return F;
}
// A TIRED HAND that hangs down over an edge: wrist at (0, 0), the arm comes from above, the fingers dangle to about y +125. Thumb to the left. sway -1 .. 1 = they swing.
export function hang({ sway = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, s = sway * 12;
  h.fused([tube([[-14, 22, 18], [-46, 36, 16.5], [-66 + s * .5, 62, 16], [-68 + s * .7, 78, 17]]).d, ...[[-20, 48, -34, 84, -35, 108], [6, 52, 6, 94, 8, 124], [32, 46, 47, 82, 50, 106]].map(([a, b, c, d, e, f]) => tube([[a, b - 16, 17], [c + s * .5, d, 15.5], [e + s, f, 18]]).d), [[-24, 0], [-38, 24], [-38, 48], [-8, 62], [26, 58], [46, 42], [38, 16], [24, 0]]]);
  F.raw([[-12, 28, 4], [6, 31, 0], [23, 27, -5]].map(([x, y, r]) => h.line([[x + r * .3, y - 12], [x, y], [x - r * .4, y + 12]], 5.2)).join(''), h.line([[-15, 62], [-15 + s * .2, 78], [-14 + s * .6, 98]], 5, { taper: [.1, .9], peak: .9 }), h.line([[20, 62], [25 + s * .2, 78], [28 + s * .6, 98]], 5, { taper: [.1, .9], peak: .9 }));
  h.part(tube([[-28, 0, 15], [0, -4, 16.5], [28, 0, 15]], { cap0: .95, cap1: .95 }).d);
  F.wrist = [0, 0, 180];
  return F;
}
// all of them on one picture: node lib/render.mjs lib/hands.mjs out.png
export default () => { const c = (x, y, f, s = 1) => `<g transform="translate(${x} ${y}) scale(${s})">${f}</g>`; return T.svg(1500, 820, '<rect width="1500" height="820" fill="#9FD3DA"/>',
  c(120, 280, grip('', { tilt: -20 })), c(330, 280, grip('')), c(560, 280, grip('', { tilt: 50, handle: TEAL })), c(800, 280, grab('')), c(1060, 280, grab('', { tilt: 40 })), c(1300, 280, grab('', { tilt: -40 })),
  c(110, 560, open()), c(300, 560, open({ palm: true, spread: 1 })), c(480, 560, open({ palm: true, spread: 0 })), c(640, 520, point()), c(880, 520, point({ wag: 1 })), c(1080, 500, nose()), c(1290, 500, nose({ wiggle: 1 })), c(80, 660, whistle()), c(330, 660, hang()), c(470, 660, hang({ sway: 1 }))); };
