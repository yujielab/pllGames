// gull.mjs: Nabs in the last laughs. Facing LEFT, origin = middle of the body as in gull/flight.mjs, feet at y FLOOR, drawn large (scale S on the sheet).
// pay(i): he lays a fish bone on the counter like a coin (0 holds it, 1 has let go). toss(): in flight with the patty, flicks the bone to whoever sent him.
// hot(i): on the griddle: looks at his feet, understands, goes up like a rocket. cool(): in the sea up to his belly, origin = the water line.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at, svg, clip } from '../../lib/toon.mjs';
import { S, FLOOR, W, D, CR, P, WHITE, GREY, YEL, PINK, blush, tuft, frame, skull, fig, pol, wing, quill, finger, footSp, clutch, leg, flat, brows, upper, open, eyes, bliss, smirk, tailAt, flyer, wink, clench, pondBack, pondFront, HOT, puff, wisp } from './gullkit.mjs';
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
export default () => svg(2900, 1560, '<rect width="2900" height="1560" fill="#BFD6C8"/>', at(480, 420, 0, 1, pay(0)), at(1160, 420, 0, 1, pay(1)), at(1160 + PAY[1][0], 420 + PAY[1][1], PAY[1][2], K, bone()), at(1960, 400, 0, 1, toss()), at(1960 + TOSS[0], 400 + TOSS[1], TOSS[2], K, bone()),
  at(330, 1200, 0, 1, hot(0)), at(960, 1200, 0, 1, hot(1)), at(2480, 520, 0, 1, hot(2)), at(1700, 1300, 0, 1, cool()));
