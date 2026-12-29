// gull.mjs: Nabs in the last laughs. Facing LEFT, origin = middle of the body as in gull/flight.mjs, feet at y FLOOR, drawn large (scale S on the sheet).
// pay(i): he lays a fish bone on the counter like a coin (0 holds it, 1 has let go). toss(): in flight with the patty, flicks the bone to whoever sent him.
// hot(i): on the griddle: looks at his feet, understands, goes up like a rocket. cool(): in the sea up to his belly, origin = the water line.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at, svg, clip } from '../../lib/toon.mjs';
import { S, FLOOR, W, D, CR, P, WHITE, GREY, YEL, PINK, blush, tuft, frame, skull, fig, pol, wing, quill, finger, footSp, clutch, leg, flat, brows, upper, open, eyes, bliss, shut, smirk, tailAt, flyer, wink, clench, pondBack, pondFront, HOT, puff, wisp } from './gullkit.mjs';
import { bone } from './bone.mjs';
import { patty } from '../pranks/food_patty.mjs';
export { S };
const K = 1 / S, FAR = { ...GREY, fill: '#8FA4C1', glowOp: .45 }, far = { G: FAR, dot: 8 };       // K: things drawn in units of the sheet, inside a bird drawn large
const crumbs = (h, list) => list.map(([x, y, r, a = 0]) => { const [p] = h([[x, y]]); return `<path transform="translate(${p[0]} ${p[1]}) rotate(${a})" d="${C([[-r * 1.15, -r * .2, 's'], [-r * .2, -r, 's'], [r * .5, -r * .55, 's'], [r * 1.15, -r * .1, 's'], [r * .5, r * .9, 's'], [-r * .6, r * .7, 's']])}" fill="#8A4A2B" stroke="${INK}" stroke-width="3.4"/>`; }).join('');
const cheek = h => (p => blush(p[0], p[1], 30, 21, .75))(h([[-58, 56]])[0]);
const crop = (F, h, rot, s = .82) => { const [t] = h([[-52, -78]]); tuft(F, t[0], t[1], rot, s); };

// where the bone is: x, y, tilt (large units). PAY[0] between his feathers, PAY[1] on the counter
export const PAY = [[-336, 170, -50], [-318, 236, 0]], TOSS = [-344, 156, -30];
export function pay(i = 0) {
  const F = fig();
  if (!i) {                                         // the bow of a gentleman: one foot forward on its heel, the other wing on his back
    const H = frame(-104, -122, -19, 1.05, -1), h = p => H.pts(p), w = [-196, 78];
    tailAt(F, 118, -10, -44, .94);
    finger(F, [[w[0], w[1] - 2, 17], [w[0] - 46, w[1] - 4, 19], [w[0] - 96, w[1] + 14, 12]], far);
    F.raw(at(...PAY[0], K, bone()));
    F.part(tube([[-104, 46, 32], [-150, 48, 31], [w[0], w[1], 27]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W });
    finger(F, [[w[0] + 10, w[1] + 12, 17], [w[0] + 10, w[1] + 58, 19], [w[0] - 8, w[1] + 98, 12]], far);
    finger(F, [[w[0], w[1] + 8, 17], [w[0] - 36, w[1] + 28, 19], [w[0] - 78, w[1] + 34, 12]], far);
    leg(F, [[62, 120, 13], [104, 172, 13], [66, 228, 13]]); flat(F, 66, 230, { s: .82 });
    leg(F, [[-36, 128, 13], [-66, 178, 13], [-98, 218, 14]]); flat(F, -100, 222, { s: .9, rot: 17, lift: 10 });
    crop(F, h, 88);
    F.part(C([...h(skull), [-152, 34], [-138, 92], [-88, 138], [-8, 152], [78, 134], [138, 84], [150, 18], [122, -50], [68, -96]]), { ...WHITE, sx: 28, sy: 26, blur: 16, w: W, detail: cheek(h), over: line([[-60, 124], [-14, 134], [34, 128]], 5.4, { color: '#9DB0CC', taper: [.1, .1] }) });
    for (const [a, l, b, y] of [[-14, 102, 12, 34], [6, 110, 6, 54], [26, 100, -4, 74]]) quill(F, [128, y], a, l, b, 21, { dot: 9 });
    F.part(C([[6, -58], [52, -78], [98, -50], [134, 0], [156, 48], [150, 88], [114, 100], [66, 88], [22, 52], [-4, -2]]), { ...GREY, sx: 13, sy: 16, lx: 10, ly: 10, blur: 10, w: W, over: line([[38, -28], [66, 8], [98, 34]], 5.4, { color: P.GS, taper: [.15, .15] }) + line([[70, -44], [94, -10], [120, 14]], 5.4, { color: P.GS, taper: [.15, .15] }) });
    F.raw(eyes(h, { look: [-.75, .72], pw: .5, ph: .44, lid: .44, lr: 5 }), brows(h, [[-88, -120], [-46, -162], [6, -142]], [[44, -146], [84, -168], [122, -132]], 21), smirk(h, { k: .6 }), crumbs(h, [[-22, 92, 6, 60], [44, 113, 5, 0]]));
  } else {                                          // straight again: please, keep the change
    const H = frame(-58, -190, 3, 1.05, -1), h = p => H.pts(p), w = [-236, 84];
    tailAt(F, 116, 92, 12, .94);
    for (const [a, l, b, y] of [[212, 104, 14, -4], [186, 122, 14, 4], [160, 120, 8, 10], [132, 104, 2, 12]]) quill(F, [w[0], w[1] + y], a, l, b, 20, far);
    F.part(tube([[-84, -34, 34], [-164, 6, 33], [w[0], w[1], 28]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W });
    leg(F, [[-30, 130, 13], [-28, 186, 12], [-26, 230, 13]]); flat(F, -26, 230, { s: .8 });
    leg(F, [[36, 130, 13], [32, 188, 13], [28, 234, 14]]); flat(F, 28, 235, { s: .88 });
    crop(F, h, 58);
    F.part(C([...h(skull), [-138, -60], [-160, 14], [-148, 92], [-84, 146], [4, 156], [86, 134], [130, 76], [126, 0], [96, -68], [50, -118]]), { ...WHITE, sx: 28, sy: 26, blur: 16, w: W, detail: cheek(h), over: line([[-70, 124], [-22, 136], [28, 130]], 5.4, { color: '#9DB0CC', taper: [.1, .1] }) });
    for (const [a, l, b, y] of [[-26, 102, 12, 22], [-6, 110, 6, 42], [14, 100, -4, 62]]) quill(F, [114, y], a, l, b, 21, { dot: 9 });
    F.part(C([[0, -86], [46, -96], [90, -62], [122, -8], [144, 38], [140, 78], [106, 92], [60, 84], [16, 42], [-10, -14]]), { ...GREY, sx: 13, sy: 16, lx: 10, ly: 10, blur: 10, w: W, over: line([[30, -42], [58, -4], [88, 22]], 5.4, { color: P.GS, taper: [.15, .15] }) + line([[62, -54], [86, -22], [110, 4]], 5.4, { color: P.GS, taper: [.15, .15] }) });
    F.raw(eyes(h, { look: [.12, .3], pw: .5, ph: .45, lid: .47, lr: 5 }), brows(h, [[-86, -124], [-46, -168], [6, -148]], [[46, -128], [86, -146], [122, -112]], 21), smirk(h, { k: 1.1 }), crumbs(h, [[-22, 92, 6, 60], [44, 113, 5, 0]]));
  }
  return String(F);
}
// in flight with the loot, winks at us: the far hand lets the bone go
export const toss = () => flyer({ head: { x: -112, y: -110, rot: 6, s: 1.04, tuftRot: 62 }, tail: 6,
  far: F => { const w = [-236, 70]; for (const [a, l, b, y] of [[216, 96, 12, -6], [190, 116, 12, 0], [164, 118, 8, 6], [134, 102, 2, 8]]) quill(F, [w[0], w[1] + y], a, l, b, 20, far); F.part(tube([[-80, 10, 34], [-170, 46, 33], [w[0], w[1], 28]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W }); },
  legs: F => { leg(F, [[44, 90, 13], [78, 126, 13], [58, 166, 14]]); leg(F, [[-76, 100, 13], [-104, 130, 13], [-98, 168, 14]]); F.raw(at(-22, 338, -7, 1.28, patty('done'))); clutch(F, -104, 170, 16, .84); clutch(F, 60, 156, -16, .84); },
  near: F => { wing(F, { arm: [[34, -30, 54], [92, -122, 54], [126, -214, 44]], side: 1, quills: [[-24, 146, 14], [-52, 166, 10], [-80, 170, -6], [-108, 148, -16]], plumes: [[.08, 24, 120, 14, 35], [.42, 8, 124, 14, 36], [.76, -6, 117, 14, 34]] }); },
  face: h => { const [e] = h([[56, -56]]); return wink(h, 0) + eye(e[0], e[1], 92, 146, { rot: -20, look: [.15, .35], pw: .5, ph: .45, line: 6.2 }) + brows(h, [[-84, -96], [-42, -118], [6, -94]], [[42, -150], [84, -178], [124, -146]]) + smirk(h, { k: 1.2 }); } });

// ---------- on the griddle ----------
const glow = { O: HOT, ink: '#8E1424' };
export function hot(i = 0) {
  const F = fig();
  if (i === 0) {                                    // still squeezed; the stars are gone. What smells here?
    const H = frame(-12, -142, -15, 1.06, -1), h = p => H.pts(p);
    for (const q of [1, -1]) { leg(F, [[52 * q, 120, 12], [24 * q, 176, 12], [56 * q, 232, 13]], HOT); flat(F, 60 * q, 236, { dir: q > 0 ? -1 : 1, ...glow }); }
    tailAt(F, 112, 106, 10, .7);
    for (const q of [-1, 1]) wing(F, { arm: [[92 * q, -6, 32], [146 * q, 44, 36], [150 * q, 106, 32]], side: q > 0 ? -1 : 1, quills: [[90 - 34 * q, 76, 10 * q, 19], [90 - 12 * q, 92, 8 * q, 20], [90 + 12 * q, 92, 2 * q, 20], [90 + 34 * q, 76, -4 * q, 19]], amp: 8, marks: false, dot: 8 });
    for (const [x, y, w, r] of [[0, 132, 116, 40], [2, 78, 124, 38], [-2, 26, 112, 36]]) F.part(C([[x - w, y, 's'], [x - w + 10, y - r * .62], [x - w * .5, y - r], [x, y - r * 1.05], [x + w * .5, y - r], [x + w - 10, y - r * .62], [x + w, y, 's'], [x + w - 12, y + r * .6], [x + w * .5, y + r], [x, y + r * 1.12], [x - w * .5, y + r], [x - w + 12, y + r * .6]]), { ...WHITE, sx: 14, sy: 15, blur: 9, w: W, over: line([[x - w * .8, y + 2], [x - w * .4, y + r * .5], [x, y + r * .6]], 5, { color: '#9DB0CC', taper: [.1, .1] }) });
    crop(F, h, 30); F.part(C([...h(skull), [-46, 24], [54, 24]]), { ...WHITE, sx: 22, sy: 22, blur: 14, w: W, detail: cheek(h) });
    F.raw(eyes(h, { look: [-.05, 1], pw: .42, ph: .38 }), brows(h, [[-92, -118], [-48, -152], [4, -162]], [[44, -166], [84, -160], [124, -132]], 21), smirk(h, { k: -1.2 }));
    return String(F) + wisp(-128, 246, 78, { s: .8 }) + wisp(124, 246, 66, { s: .72, flip: -1 }) + puff(-176, 262, .8) + puff(172, 264, .7, 20);
  }
  if (i === 1) {                                    // he has understood. Not a sound yet
    const H = frame(-14, -236, 5, 1.04, -1), h = p => H.pts(p);
    for (const q of [1, -1]) { leg(F, [[34 * q, 116, 12], [36 * q, 156, 11], [40 * q, 194, 13]], HOT); footSp(F, 40 * q, 196, -8 * q, { s: .66, spread: 1, flip: q, ...glow }); }
    tailAt(F, 92, 84, 34, .78);
    for (const q of [-1, 1]) wing(F, { arm: [[78 * q, -84, 32], [140 * q, -34, 34], [168 * q, 40, 30]], side: q > 0 ? -1 : 1, quills: [[90 - 78 * q, 96, 0, 19], [90 - 48 * q, 112, 0, 20], [90 - 18 * q, 112, 0, 20], [90 + 12 * q, 94, 0, 19]], amp: 8, marks: false, dot: 8 });
    crop(F, h, 14, 1.02);
    F.part(C([...h(skull), [-100, -124], [-96, -40], [-112, 50], [-82, 116], [0, 134], [82, 116], [110, 50], [92, -40], [82, -124]]), { ...WHITE, sx: 26, sy: 22, blur: 14, w: W, detail: cheek(h) });
    F.raw(eyes(h, { sz: 1.26, look: [.1, .16], pw: .17, ph: .17 }), brows(h, [[-104, -196], [-56, -232], [2, -222]], [[44, -226], [96, -238], [142, -204]], 21), clench(h));
    return String(F) + wisp(-138, 236, 96, { s: .85 }) + wisp(146, 236, 110, { s: .9, flip: -1 }) + puff(-104, 262, .85) + puff(108, 264, .8, 20) + puff(4, 272, .6, -20);
  }
  // up he goes: feet to the belly, eyes on stalks
  const H = frame(-6, -128, 30, 1.04, -1), h = p => H.pts(p), out = [];
  tailAt(F, 74, 118, 62, .84);
  wing(F, { far: true, marks: false, arm: [[-78, -40, 40], [-176, -74, 42], [-236, -146, 32]], side: -1, quills: [[-84, 104, 8, 20], [-112, 120, 0, 21], [-140, 120, -6, 21], [-168, 102, -14, 20]], bumps: 3, amp: 9 });
  for (const [x, y, k, r] of [[-34, 118, -1, 52], [50, 124, 1, -52]]) { leg(F, [[x, y - 14, 13], [x + 66 * k, y - 10, 13], [x + 58 * k, y + 44, 14]], HOT); footSp(F, x + 58 * k, y + 44, r * .5, { s: .86, spread: 1, flip: -k, ...glow }); }
  // the eyes leave the head
  const stalk = (x0, y0, xm, ym, x1, y1, r, pr) => { const t = tube([[x0, y0, 20], [xm, ym, 15], [x1, y1, r]], { cap1: 1.12 }), a = Math.atan2(y1 - ym, x1 - xm), px = x1 + Math.cos(a) * r * .34, py = y1 + Math.sin(a) * r * .34;
    F.part(t.d, { fill: '#FFFDF6', shade: '#A9BFDD', shadeOp: .8, sx: 9, sy: 9, blur: 6, w: W, over: `<ellipse cx="${px}" cy="${py}" rx="${pr}" ry="${pr * 1.16}" fill="${INK}"/><circle cx="${px - pr * .3}" cy="${py - pr * .4}" r="${pr * .34}" fill="#fff"/>` }); };
  crop(F, h, 112, .9);
  F.part(C([...h(skull), [-122, 16], [-110, 82], [-56, 132], [14, 142], [80, 118], [108, 56], [104, -14], [92, -66]]), { ...WHITE, sx: 26, sy: 22, blur: 14, w: W, detail: cheek(h) });
  stalk(38, -184, 74, -258, 66, -352, 46, 11); stalk(-36, -196, -34, -282, -58, -388, 54, 12);
  wing(F, { arm: [[66, -34, 48], [152, -82, 52], [212, -168, 42]], side: 1, quills: [[-6, 118, 14, 23], [-34, 136, 8, 24], [-62, 138, -4, 24], [-90, 120, -14, 23]], bumps: 3, amp: 10 });
  F.raw(open(h, { o: 1.22, d: 12, tongue: 'up' }), line([[-124, -442], [-86, -474], [-36, -466]], 21, { taper: [.3, .5] }), line([[36, -428], [86, -436], [122, -402]], 20, { taper: [.5, .3] }));
  return String(F) + puff(-56, 268, 1.2) + puff(66, 262, 1.05, 30) + puff(6, 318, .95, -20) + puff(-22, 366, .7, 10) + puff(16, 398, .5, 50) + line([[-134, 232], [-142, 292], [-136, 344]], 8, { color: '#6E9DBB', taper: [.1, .1] }) + line([[142, 228], [148, 282], [140, 326]], 8, { color: '#6E9DBB', taper: [.1, .1] });
}
// aah. Water line = y 0
const under = F => clip('M-700-900H700V26H-700Z', String(F));
export function cool() {
  const F = fig(), H = frame(62, -196, 17, 1.05, -1), h = p => H.pts(p);
  // far wing is the pillow
  F.part(tube([[96, -40, 34], [196, -84, 34], [222, -170, 32], [150, -232, 28]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W });
  for (const [x, r, s] of [[-206, 164, .9], [-272, 188, .98]]) { leg(F, [[x + 16, 40, 14], [x + 6, 4, 13], [x, -22, 14]]); footSp(F, x, -20, r, { s, spread: 1 }); }
  crop(F, h, 46);
  F.part(C([...h(skull), [-60, -128], [-126, -84], [-146, -24], [-140, 40], [150, 40], [176, -20], [166, -84]]), { ...WHITE, sx: 28, sy: 24, blur: 15, w: W, detail: cheek(h), over: line([[-116, -34], [-104, -66], [-76, -90]], 6, { color: '#9DB0CC', taper: [.1, .1] }) });
  F.raw(bliss(h), brows(h, [[-86, -136], [-46, -178], [6, -160]], [[46, -160], [88, -180], [126, -146]], 21), smirk(h, { k: 1.3 }));
  // near wing lies on the water
  const w = [58, -6]; for (const [a, l, b, y] of [[196, 108, -10, -14], [182, 122, -10, -2], [168, 112, -8, 10]]) quill(F, [w[0], w[1] + y], a, l, b, 20);
  F.part(tube([[128, -84, 42], [142, -34, 40], [104, -8, 32], [w[0], w[1], 27]]).d, { ...GREY, sx: 10, sy: 14, blur: 9, w: W, over: line([[118, -76], [124, -52], [112, -30]], 5.4, { color: P.GS, taper: [.15, .15] }) });
  return at(-24, 0, 0, 1, pondBack(348)) + under(F) + at(-24, 0, 0, 1, pondFront(348)) + wisp(-292, -152, 156, { s: 1.2 }) + wisp(-196, -134, 116, { s: 1, flip: -1 });
}

// ---------- return to sender: he salutes. Same place as pay(1), heels together, dead serious ----------
export function salute() {
  const F = fig(), H = frame(-50, -200, 7, 1.05, -1), h = p => H.pts(p), w = [168, -262];
  tailAt(F, 104, 104, 24, .9);
  // the far wing is pressed to the seam of his trousers
  for (const [a, l, b, x] of [[116, 92, -4, -12], [102, 104, -4, 0], [88, 98, -4, 12]]) quill(F, [-132 + x, 60], a, l, b, 20, far);
  F.part(tube([[-92, -50, 32], [-146, -6, 32], [-134, 64, 26]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W });
  leg(F, [[-16, 126, 13], [-15, 180, 12], [-15, 230, 13]]); flat(F, -16, 232, { s: .84 }); leg(F, [[20, 126, 13], [20, 180, 12], [20, 230, 13]]); flat(F, 22, 233, { s: .84, dir: 1 });
  crop(F, h, 62);
  // chest out
  F.part(C([...h(skull), [-128, -88], [-172, -20], [-164, 58], [-110, 122], [-22, 144], [62, 124], [104, 64], [104, -12], [84, -78], [44, -124]]), { ...WHITE, sx: 28, sy: 26, blur: 16, w: W, detail: cheek(h), over: line([[-132, 82], [-96, 114], [-50, 128]], 5.4, { color: '#9DB0CC', taper: [.1, .1] }) });
  F.raw(eyes(h, { look: [.1, .1], pw: .34, ph: .32, lid: .3, lr: 0, under: .12 }), brows(h, [[-86, -112], [-42, -124], [6, -116]], [[44, -118], [84, -126], [122, -110]], 25), smirk(h, { k: -.9 }));
  // the salute: a straight wing, its tips at the brow
  for (const [a, l, b, y] of [[216, 92, 0, -8], [208, 118, 0, -4], [200, 134, 0, 2], [192, 122, 0, 10]]) quill(F, [w[0], w[1] + y], a, l, b, 20);
  F.part(tube([[70, -62, 44], [150, -78, 43], [212, -142, 37], [204, -216, 32], [w[0], w[1], 28]]).d, { ...GREY, sx: 11, sy: 15, lx: 9, ly: 9, blur: 9, w: W, over: line([[104, -72], [146, -84], [176, -112]], 5.4, { color: P.GS, taper: [.15, .15] }) + line([[92, -44], [148, -50], [196, -88]], 5.4, { color: P.GS, taper: [.15, .15] }) });
  return String(F) + [[[28, -372], [20, -398]], [[62, -372], [66, -400]], [[-6, -362], [-24, -382]]].map(q => line(q, 8, { taper: [.1, .1] })).join('');
}

// ---------- at table on the chimney: he sits on y = 0, the feet hang down. Seen from far away, so every shape is big ----------
const bib = (F, up = 0) => { const G = new Fig({ contour: 4.4, dx: 2, dy: 3 }), d = C([[-164, -204, 's'], [-70, -188], [36, -206, 's'], [40, -150 - up], [6, -96 - up], [-54 - up * .6, -58 - up * 1.2, 's'], [-118 - up * .5, -92 - up], [-160, -148]]);
  G.part(C([[30, -208, 's'], [66, -250], [92, -252, 's'], [82, -218], [100, -198, 's'], [64, -188]]), { ...WHITE, sx: 5, sy: 6, blur: 4, w: W });
  G.part(d, { ...WHITE, sx: 9, sy: 11, blur: 7, w: W, detail: [[-190, -176, 70, -176], [-190, -136, 70, -136], [-190, -98, 70, -98]].map(q => `<path d="M${q[0]} ${q[1]}Q-60 ${q[1] + 26} ${q[2]} ${q[3]}" stroke="#FF7C68" stroke-width="15" fill="none"/>`).join('') + [-134, -96, -56, -16, 22].map(x => `<path d="M${x} -240Q${x * .8 - 10} -140 ${x * .55 - 22} -40" stroke="#FF7C68" stroke-width="13" fill="none" opacity=".75"/>`).join('') }); F.raw(String(G)); };
export const PICK = [-210, -224];
export function dine(i = 0) {
  const F = fig(), H = frame(i ? -34 : -44, i ? -286 : -272, i ? 24 : 5, 1.06, -1), h = p => H.pts(p);
  tailAt(F, 118, -36, 8, .84);
  if (!i) { F.part(tube([[-96, -128, 32], [-186, -122, 31], [-232, -172, 26]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W }); finger(F, [[-232, -178, 17], [-268, -206, 19], [-296, -244, 12]], far); finger(F, [[-228, -180, 17], [-242, -220, 19], [-258, -262, 12]], far); }
  else { F.part(tube([[-96, -128, 32], [-190, -106, 31], [-250, -144, 26]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W }); for (const [a, l, b] of [[236, 98, 8], [210, 112, 8], [184, 112, 4], [156, 96, 0]]) quill(F, [-250, -146], a, l, b, 20, far); }
  leg(F, [[-62, -8, 14], [-80, 48, 13], [-64, 96, 14]]); footSp(F, -64, 98, 12, { s: .92, spread: 1 }); leg(F, [[34, -4, 14], [30, 56, 13], [48, 104, 14]]); footSp(F, 48, 106, -14, { s: .96, spread: 1 });
  crop(F, h, i ? 96 : 52);
  const b = i ? -12 : 0; F.part(C([...h(skull), [-142, -196], [-172 - b, -120], [-174 - b, -50], [-128, 2], [-20, 16], [92, 8], [142, -44], [138, -118], [100, -186], [58, -232]]), { ...WHITE, sx: 28, sy: 26, blur: 16, w: W, detail: cheek(h), over: line([[-150, -34], [-120, -10], [-70, 0]], 6, { color: '#9DB0CC', taper: [.1, .1] }) });
  bib(F, i ? 26 : 0);
  // near wing on the full belly
  F.part(tube([[92, -166, 42], [122, -100, 42], [76, -46, 34], [14, -40, 28]]).d, { ...GREY, sx: 10, sy: 14, blur: 9, w: W, over: line([[80, -150], [98, -116], [92, -86]], 5.4, { color: P.GS, taper: [.15, .15] }) });
  for (const [a, l, bn, y] of [[200, 92, 6, -52], [182, 104, 4, -38], [164, 94, 2, -24]]) quill(F, [16, y], a, l, bn, 20);
  if (!i) { F.raw(eyes(h, { look: [.1, .3], pw: .5, ph: .45, lid: .5, lr: 4 }), brows(h, [[-86, -122], [-46, -162], [6, -142]], [[46, -138], [86, -158], [122, -124]], 24), smirk(h, { k: 1.2 }));
    const [m] = h([[118, 62]]); F.raw(`<path d="M${m[0]} ${m[1]}L-272 -262" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M${m[0]} ${m[1]}L-272 -262" stroke="#FFE2A0" stroke-width="8" stroke-linecap="round"/>`); finger(F, [[-232, -176, 17], [-254, -222, 18], [-250, -262, 12]], far); }
  else F.raw(shut(h) + brows(h, [[-86, -122], [-46, -158], [6, -138]], [[46, -138], [86, -158], [122, -124]], 24) + open(h, { o: 1.05, d: 8, tongue: 'in' }));
  const bub = (x, y, r) => cel(ellipse(x, y, r, r * .94), { fill: '#E9FBD0', shade: '#8FC27A', glow: '#fff', sx: r * .2, sy: r * .24, lx: r * .16, ly: r * .16, blur: 3, w: 5, over: shine(x - r * .35, y - r * .4, r * .24, r * .14, -30) });
  return String(F) + (i ? bub(-276, -420, 34) + bub(-334, -484, 23) + bub(-236, -494, 16) + bub(-300, -556, 12) + line([[-226, -396], [-244, -414]], 9) + `<g transform="translate(-292 -18) rotate(64)"><path d="M-46 0H46" stroke="${INK}" stroke-width="17" stroke-linecap="round"/><path d="M-46 0H46" stroke="#FFE2A0" stroke-width="8" stroke-linecap="round"/></g>` + line([[-300, -92], [-304, -124]], 7) + line([[-276, -84], [-278, -108]], 7) : '');
}

// ---------- surprised in the bath: shower cap, both wings before the chest. Water line = y 0 ----------
export function bath() {
  const F = fig(), H = frame(-22, -232, -3, 1.05, -1), h = p => H.pts(p), CAP = { fill: '#FF8FA0', shade: '#C2355E', shadeOp: .7, glow: '#FFE0DE', glowOp: .9, sx: 18, sy: 20, lx: 13, ly: 13, blur: 13, w: W };
  // brush for the back, behind him
  F.part(tube([[122, -40, 9], [176, -150, 9], [208, -214, 10]]).d, { fill: '#E9B56C', shade: '#9A5A2C', glow: '#FFE9BE', sx: 4, sy: 5, blur: 3, w: W }); F.raw(at(224, -246, 26, 1, String(new Fig({ contour: 4.4 }).part(C([[-20, -40, 's'], [-46, -34], [-44, -14], [-50, 6], [-44, 24], [-46, 40, 's'], [-20, 44, 's']]), { fill: '#FFFDF6', shade: '#A9BFDD', sx: 5, sy: 6, blur: 3, w: W, over: [-26, -8, 10, 26].map(y => line([[-46, y], [-22, y + 2]], 4, { color: '#8FA4C1' })).join('') }).part(C([[-22, -48, 's'], [8, -50], [20, -38], [20, 38], [6, 52], [-22, 50, 's']]), { fill: '#E9B56C', shade: '#9A5A2C', glow: '#FFE9BE', sx: 6, sy: 8, blur: 5, w: W }))));
  // the cap: a balloon that is much too big
  const DOTS = [[-124, -96, 17], [-108, -168, 19], [-46, -216, 20], [32, -232, 19], [100, -196, 17], [122, -128, 14], [-52, -148, 17], [22, -164, 17], [74, -138, 14]].map(([x, y, r]) => [...h([[x, y]])[0], r]);
  F.part(C(h([[-120, -24, 's'], [-168, -86], [-166, -176], [-98, -250], [10, -276], [112, -240], [152, -164], [120, -76, 's'], [40, -96], [-40, -86]])), { ...CAP, over: DOTS.map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFF6EC"/>`).join('') + line(h([[52, -250], [96, -226], [124, -184]]), 14, { color: '#fff', taper: [.4, .3], opacity: .95 }) + [[-128, -50, -146, -84], [-104, -88, -122, -126], [-66, -118, -76, -160], [-18, -136, -20, -180], [32, -138, 38, -182], [76, -124, 90, -164], [106, -94, 126, -128]].map(q => line(h([[q[0], q[1]], [q[2], q[3]]]), 5, { color: '#B02C56', taper: [.1, .6] })).join('') });
  F.part(C([...h(skull), [-120, -160], [-146, -96], [-140, 40], [146, 40], [150, -84], [122, -160], [84, -192]]), { ...WHITE, sx: 28, sy: 24, blur: 15, w: W, detail: (p => blush(p[0], p[1], 40, 27, .95))(h([[-54, 58]])[0]) });
  // the elastic frill runs round the forehead, above the eyes
  { const arc = [[-128, -14], [-126, -58], [-98, -96], [-54, -124], [-2, -138], [50, -136], [94, -112], [120, -72], [124, -30]], out = [], c = [0, -20], push = (p, k) => [c[0] + (p[0] - c[0]) * k, c[1] + (p[1] - c[1]) * k];
    arc.forEach((p, i) => { out.push([...push(p, 1.02), 's']); if (i < 8) out.push(push([(p[0] + arc[i + 1][0]) / 2, (p[1] + arc[i + 1][1]) / 2], 1.2)); }); arc.slice().reverse().forEach((p, i) => { out.push([...push(p, .84), 's']); if (i < 8) { const q = arc[7 - i]; out.push(push([(p[0] + q[0]) / 2, (p[1] + q[1]) / 2], .76)); } });
    F.part(C(h(out)), { ...WHITE, sx: 5, sy: 6, blur: 4, w: W }); }
  F.raw(eyes(h, { sz: 1.02, look: [.12, .1], pw: .36, ph: .33 }), brows(h, [[-84, -168], [-44, -204], [4, -188]], [[46, -182], [88, -196], [124, -158]], 22), smirk(h, { k: -1.4 }));
  // the wings cross before his chest
  wing(F, { arm: [[-128, -128, 36], [-134, -56, 36], [-34, -40, 30]], side: 1, bumps: 2, amp: 5, marks: false, quills: [[-34, 84, 4, 19], [-14, 100, 4, 20], [8, 96, 2, 20]], dot: 8 });
  wing(F, { arm: [[136, -146, 40], [130, -78, 40], [24, -80, 32]], side: -1, bumps: 2, amp: 5, marks: false, quills: [[222, 86, 4, 20], [200, 106, 4, 21], [178, 108, 2, 21], [158, 90, 0, 19]] });
  const foam = [[-212, 6, 34], [-164, -10, 40], [-108, 4, 36], [-52, -4, 38], [2, 6, 34], [58, -4, 40], [116, 4, 36], [168, -12, 42], [222, 4, 34], [-240, 24, 22], [250, 22, 22], [-134, -40, 24], [140, -44, 26], [-186, -36, 18], [196, -42, 18]];
  const all = foam.map(([x, y, r]) => ellipse(x, y, r, r * .92)).join('');
  const bub = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EAFBFF" fill-opacity=".55" stroke="#5E9FBE" stroke-width="5"/>` + line([[x - r * .55, y + r * .05], [x - r * .45, y - r * .4], [x - r * .05, y - r * .6]], r * .2, { color: '#fff', taper: [.3, .3] });
  return under(F) + pondFront(300).replace('<g', '<g transform="translate(0 6)"') + `<path d="${all}" fill="${INK}" stroke="${INK}" stroke-width="13"/>` + foam.map(([x, y, r]) => cel(ellipse(x, y, r, r * .92), { fill: '#FFFFFF', shade: '#9CCBE4', shadeOp: .85, sx: r * .24, sy: r * .3, blur: 3, w: 0 })).join('') + bub(-232, -112, 24) + bub(-262, -176, 14) + bub(262, -92, 17) + bub(-196, -196, 10);
}
// ---------- the shop has sunk, only its chimney is left: he drinks the sea. Water line = y 0 ----------
export function straw(i = 0) {
  const F = fig(), T = -176, B = { fill: '#D9694F', shade: '#7E2B3C', shadeOp: .7, glow: '#FFBE98', sx: 26, sy: 6, lx: 12, ly: 8, blur: 12, w: W };
  // chimney: bricks and a cap
  const bricks = []; for (let r = 0; r < 5; r++) { const y = T + 52 + r * 34; bricks.push(line([[-108, y], [0, y + 4], [108, y]], 5, { color: '#8E3B3A', taper: [.8, .8] })); for (const x of r % 2 ? [-60, 6, 70] : [-88, -26, 38, 96]) bricks.push(line([[x, y + 3], [x + 1, y + 32]], 5, { color: '#8E3B3A', taper: [.8, .8] })); }
  const C0 = fig(); C0.part(C([[-100, T + 30, 's'], [100, T + 30, 's'], [106, 60, 's'], [-106, 60, 's']]), { ...B, over: bricks.join('') + line([[-82, T + 62], [-82, T + 120]], 9, { color: '#FFD9BE', taper: [.3, .3], opacity: .8 }) });
  C0.part(C([[-128, T + 2, 's'], [128, T + 2, 's'], [132, T + 20], [124, T + 40, 's'], [-124, T + 40, 's'], [-132, T + 20]]), { fill: '#F0D3A8', shade: '#A5744F', glow: '#FFF6DC', sx: 10, sy: 10, blur: 6, w: W });
  const H = frame(i ? -34 : -52, T - (i ? 236 : 214), i ? -4 : -10, 1.06, -1), h = p => H.pts(p), [m] = h([[164, 66]]), y = v => T + v;
  tailAt(F, 116, y(-30), 6, .84);
  leg(F, [[-52, y(-2), 14], [-70, y(48), 13], [-56, y(84), 14]]); footSp(F, -56, y(86), 10, { s: .86, spread: 1 }); leg(F, [[40, y(0), 14], [38, y(50), 13], [54, y(88), 14]]); footSp(F, 54, y(90), -12, { s: .9, spread: 1 });
  // far wing holds the straw between two feathers
  const w = [-206, y(-96)], farArm = () => F.part(tube([[-104, y(-92), 32], [-166, y(-70), 31], [w[0], w[1], 26]]).d, { ...FAR, sx: 9, sy: 13, blur: 9, w: W });
  if (i) farArm();
  crop(F, h, i ? 74 : 48);
  F.part(C(i ? [...h(skull), [-160, y(-150)], [-196, y(-84)], [-180, y(-10)], [-100, y(22)], [10, y(26)], [110, y(16)], [170, y(-34)], [164, y(-110)], [116, y(-170)], [62, y(-200)]] : [...h(skull), [-136, y(-120)], [-146, y(-60)], [-116, y(4)], [-30, y(18)], [80, y(10)], [132, y(-34)], [130, y(-100)], [96, y(-158)], [44, y(-186)]]), { ...WHITE, sx: 28, sy: 26, blur: 16, w: W, detail: (p => blush(p[0], p[1], i ? 40 : 28, i ? 30 : 20, .85))(h([[-54, 54]])[0]), over: line([[-120, y(-6)], [-90, y(8)], [-40, y(12)]], 6, { color: '#9DB0CC', taper: [.1, .1] }) + (i ? line([[-150, y(-96)], [-162, y(-60)], [-154, y(-28)]], 6, { color: '#9DB0CC', taper: [.1, .1] }) : '') });
  if (!i) farArm();
  finger(F, [[w[0], w[1] - 4, 17], [w[0] - 48, w[1] - 26, 19], [w[0] - 96, w[1] - 16, 12]], far);
  const S0 = tube([[m[0] + 14, m[1] - 6, 12], [m[0] - 36, m[1] + 4, 12], [m[0] - 64, m[1] + 50, 12], [m[0] - 70, m[1] + 150, 12], [m[0] - 78, 30, 12]], { cap0: .2, cap1: .2 });
  F.part(S0.d, { fill: '#FFFDF6', shade: '#A9BFDD', sx: 6, sy: 3, blur: 2, w: W, detail: Array.from({ length: 14 }, (_, k) => dab(S0.band((k + .1) / 14, (k + .6) / 14, 6), i && k % 3 === 0 ? '#35C0CE' : '#FF5B4E')).join('') });
  finger(F, [[w[0] - 2, w[1] + 6, 17], [w[0] - 50, w[1] + 16, 19], [w[0] - 98, w[1] + 28, 12]], far);
  // near wing: hand on the knee, later on the round belly
  F.part(tube([[96, y(-140), 42], [128, y(-78), 42], [i ? 70 : 92, y(-22), 33], [i ? 22 : 54, y(i ? -34 : 2), 27]]).d, { ...GREY, sx: 10, sy: 14, blur: 9, w: W, over: line([[86, y(-124)], [104, y(-92)], [98, y(-62)]], 5.4, { color: P.GS, taper: [.15, .15] }) });
  { const q = i ? [24, y(-36)] : [56, y(0)]; for (const [a, l, bn, o] of i ? [[204, 88, 6, -10], [186, 100, 4, 4], [168, 90, 2, 16]] : [[150, 74, 4, -6], [128, 82, 4, 4], [106, 76, 2, 10]]) quill(F, [q[0], q[1] + o], a, l, bn, 20); }
  F.raw((i ? bliss(h) : eyes(h, { look: [-.75, .8], pw: .5, ph: .44, lid: .4, lr: 5 })) + brows(h, i ? [[-86, -138], [-46, -182], [6, -162]] : [[-88, -118], [-46, -158], [6, -138]], i ? [[46, -160], [88, -180], [126, -146]] : [[46, -140], [86, -162], [122, -128]], 23) + smirk(h, { k: i ? 1.2 : -.4 }));
  const ring = at(m[0] - 80, 26, 0, .32, pondFront(230));
  return clip('M-900-1200H900V24H-900Z', String(C0)) + clip('M-900-1200H900V30H-900Z', String(F)) + at(0, 14, 0, .62, pondFront(270)) + ring;
}
export const sheet1 = () => svg(1500, 1300, '<rect width="1500" height="1300" fill="#A8D0D4"/>', at(430, 620, 0, 1, dine(0)), at(1070, 640, 0, 1, dine(1)), at(420, 1180, 0, 1, bath()));
export const sheet2 = () => svg(1300, 680, '<rect width="1300" height="680" fill="#5FC3CE"/>', at(430, 600, 0, 1, straw(0)), at(1010, 600, 0, 1, straw(1)));
export const sheet3 = () => svg(700, 760, '<rect width="700" height="760" fill="#A8D0D4"/>', at(340, 640, 0, 1, bath()));
export default () => svg(2900, 1560, '<rect width="2900" height="1560" fill="#BFD6C8"/>', at(480, 420, 0, 1, pay(0)), at(1160, 420, 0, 1, pay(1)), at(1160 + PAY[1][0], 420 + PAY[1][1], PAY[1][2], K, bone()), at(1960, 400, 0, 1, toss()), at(1960 + TOSS[0], 400 + TOSS[1], TOSS[2], K, bone()),
  at(330, 1200, 0, 1, hot(0)), at(960, 1200, 0, 1, hot(1)), at(2480, 520, 0, 1, hot(2)), at(1700, 1300, 0, 1, cool()));
