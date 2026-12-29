// duel_gull_0 .. 2: Nabs on the burger of the room, squeezed between the noses of the two cooks (who touch at y -130). 0,0 = the middle between his feet, on the bun; about 205 units high, units of the room (1536 x 1080).
//   0 squeezed, but he keeps his countenance: arms crossed, the chip crosswise    1 squeezed hard    2 has slipped out below and bites into the burger
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, uid } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, fry, crumb } from './parts.mjs';
const W = { ...WHITE, sx: 10, sy: 11, blur: 7, w: 5 }, G = { ...GREY, sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.8 }, Y = { ...YEL, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.8 }, O = { ...PINK, fill: '#FF8E5A', w: 4.6 };
const fig = (c = 3.6) => new Fig({ contour: c, dx: 1.5, dy: 2.2 }), blush = (x, y, r, q = .8, o = .7) => soft(`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="${r * q}" fill="#FF6F5E" opacity="${o}"/>`, 4);
const foot = (F, x, y, m, r = 0, s = 1) => { const q = fig(3); q.part(C([[-8, -9], [7, -11], [30, -5], [40, 3, 's'], [30, 6], [27, 11, 's'], [15, 8], [5, 11, 's'], [-9, 6]]), { ...O, over: line([[6, -3], [28, 2]], 3, { color: '#B8402B', taper: [.1, .4] }) + line([[2, 1], [15, 6]], 3, { color: '#B8402B', taper: [.1, .4] }) }); F.sub(q, { x, y, rot: r, sx: s * m, sy: s }); };
const tuft = (F, x, y, r = 0, s = 1) => { const q = fig(3.2); q.part(C([[-13, 12], [-17, -5], [-34, -14, 's'], [-18, -19], [-14, -26], [-19, -44, 's'], [0, -34], [8, -26], [18, -38, 's'], [19, -14], [13, 12]]), { ...W, sx: 4, sy: 5, blur: 3 }); F.sub(q, { x, y, rot: r, s }); };
// a wing used as an arm: grey sleeve, three black fingers with a white dot
const fingers = (F, x, y, a, s = 1, spread = 22) => { for (const [i, l] of [[1, 34], [-1, 36], [0, 40]]) { const t = (a + i * spread) * Math.PI / 180, c = Math.cos(t), n = Math.sin(t); feather(F, [[x, y, 8 * s], [x + c * l * .55 * s, y + n * l * .55 * s, 8.6 * s], [x + c * l * s, y + n * l * s, 6.8 * s]], { from: .34, dot: .74 }); } };
const brow = p => line(p, 11, { taper: [.35, .4] });
// the beak hangs down in front like a long nose; the chip lies across between its two halves
const beak = (chip, { red = 1, open = 0 } = {}) => cel(C([[-20, -116], [20, -116], [23, -96 + open], [14, -76 + open], [1, -67 + open], [-12, -76 + open], [-23, -96 + open]]), { ...Y, fill: '#F7A521', over: dab(ellipse(1, -73 + open, 7.5, 4.6), P.COR) }) + chip +
  cel(C([[-20, -128], [-10, -138], [10, -138], [20, -128], [26, -112], [19, -97], [9, -86], [2, -80, 's'], [-7, -85], [-19, -96], [-26, -112]]), { ...Y, over: shine(-10, -118, 4.6, 12, 14, .95) }) + line([[-5, -128], [-5.6, -123]], 3, {}) + line([[6, -128], [6.4, -123]], 3, {});
export function squeezedNabs(n = 0) {
  const F = fig(4), o = [];
  if (n === 0) {
    for (const m of [-1, 1]) { F.part(tube([[19 * m, -26, 5.4], [19 * m, -8, 5.4]]).d, O); foot(F, 19 * m, -6, m); }
    tuft(F, -3, -194, -8, .9);
    F.part(C([[0, -199], [26, -194], [42, -172], [38, -153], [26, -141], [21, -130], [26, -119], [41, -106], [46, -90], [42, -74], [50, -54], [46, -32], [26, -19], [0, -16], [-26, -19], [-46, -32], [-50, -54], [-42, -74], [-46, -90], [-41, -106], [-27, -120], [-22, -131], [-27, -142], [-39, -154], [-43, -172], [-27, -194]]), { ...W, over: blush(-35, -100, 9) + blush(35, -100, 9) });
    // arms crossed
    F.part(tube([[-44, -76, 11], [-54, -54, 12], [-28, -42, 11.5], [18, -42, 10.5]]).d, G);
    F.part(tube([[43, -80, 10.5], [57, -66, 11.5], [51, -50, 12], [22, -50, 11.5], [-10, -58, 11]]).d, G); fingers(F, -8, -58, 190, .84, 24);
    o.push(eye(-19, -166, 40, 54, { rot: -4, look: [.35, .3], pw: .42, ph: .42, lid: .46, lidRot: 3, lidColor: P.LID, line: 5 }), eye(19, -166, 40, 54, { rot: 4, look: [-.35, .3], pw: .42, ph: .42, lid: .42, lidRot: -3, lidColor: P.LID, line: 5 }));
    o.push(brow([[-39, -196], [-23, -203], [-6, -197]]), brow([[14, -198], [28, -206], [43, -195]]), beak(at(-66, -96, 84, 1, fry(0, 0, 0, 132, 15, 5))));
  } else if (n === 1) {
    for (const m of [-1, 1]) { F.part(tube([[20 * m, -34, 5.4], [27 * m, -20, 5.4], [25 * m, -10, 5.4]]).d, O); foot(F, 27 * m, -9, m, -24); }
    // wings shoot out to the sides
    for (const m of [-1, 1]) { F.part(tube([[38 * m, -72, 12], [62 * m, -62, 12.5], [82 * m, -44, 11]]).d, G); fingers(F, 82 * m, -44, m > 0 ? 36 : 144, .86, 34); }
    tuft(F, 1, -206, 6, 1.12);
    F.part(C([[0, -210], [32, -206], [50, -180], [42, -156], [24, -142], [16, -130], [24, -119], [52, -108], [60, -88], [50, -68], [52, -46], [38, -28], [0, -22], [-38, -28], [-52, -46], [-50, -68], [-60, -88], [-52, -109], [-25, -120], [-17, -131], [-25, -143], [-43, -157], [-51, -180], [-32, -206]]), { ...W, over: blush(-44, -92, 14, .9, .95) + blush(44, -92, 14, .9, .95) + line([[-52, -66], [-40, -62], [-28, -66]], 4, { taper: [.1, .1] }) + line([[52, -66], [40, -62], [28, -66]], 4, { taper: [.1, .1] }) });
    o.push(eye(-26, -178, 54, 72, { rot: -8, look: [.9, .35], pw: .24, ph: .24, line: 5.4 }), eye(26, -180, 54, 74, { rot: 8, look: [-.9, .35], pw: .24, ph: .24, line: 5.4 }));
    o.push(brow([[-62, -222], [-42, -240], [-18, -234]]), brow([[18, -236], [42, -243], [63, -226]]), beak(cel(tube([[-66, -74, 7.5], [-38, -98, 7.5], [0, -105, 7.5], [38, -99, 7.5], [66, -76, 7.5]], { cap0: .35, cap1: .35 }).d, { fill: P.FRY, shade: P.FRYS, shadeOp: .8, glow: '#FFF0A8', sx: 3, sy: 5, lx: 3, ly: 3, blur: 1.5, w: 4.6 })));
    for (const m of [-1, 1]) o.push(line([[30 * m, -148], [38 * m, -153]], 4, { taper: [.2, .2] }), line([[30 * m, -112], [37 * m, -109]], 4, { taper: [.2, .2] }));
  } else {
    // slipped out below: tail up, a big piece of the bun in the beak, and both eyes on the two gentlemen above
    foot(F, -48, -4, -1, 0, 1.05); foot(F, -8, -3, 1, 0, 1);
    F.part(tube([[-46, -40, 5.8], [-48, -8, 5.8]]).d, O); F.part(tube([[-14, -40, 5.8], [-11, -8, 5.8]]).d, O);
    F.part(C([[-66, -92, 's'], [-86, -126], [-101, -122, 's'], [-97, -104], [-112, -96, 's'], [-96, -80], [-74, -60]]), { ...W, sx: 5, sy: 6 });
    F.part(C([[-82, -90], [-52, -106], [-16, -104], [4, -112], [30, -124], [58, -112], [72, -84], [68, -54], [46, -38], [18, -34], [-12, -26], [-46, -28], [-72, -38], [-86, -62]]), { ...W, over: blush(24, -52, 13, .8, .95) + line([[6, -60], [2, -48], [8, -38]], 4, { taper: [.1, .1] }) });
    F.part(C([[-72, -82], [-42, -92], [-12, -80], [-6, -58], [-22, -46, 's'], [-34, -52], [-46, -38, 's'], [-58, -50], [-76, -44, 's'], [-72, -58], [-92, -62, 's']]), { ...G, detail: '<path d="M-110 -64L-14 -52L-14 -20H-110Z" fill="#2C2840"/>', over: `<circle cx="-72" cy="-54" r="3" fill="#fff"/><circle cx="-47" cy="-49" r="3" fill="#fff"/><circle cx="-24" cy="-55" r="3" fill="#fff"/>` });
    tuft(F, 26, -120, 8, .95);
    o.push(eye(24, -86, 42, 56, { rot: -4, look: [.25, -1], pw: .44, ph: .42, line: 5 }), eye(58, -84, 32, 48, { rot: 6, look: [.25, -1], pw: .48, ph: .44, line: 5 }), brow([[2, -124], [20, -133], [40, -126]]), brow([[52, -126], [68, -129], [82, -114]]));
  }
  const bread = { fill: '#FFEFC9', shade: '#E2A95C', shadeOp: .7, sx: -3, sy: -5, blur: 3 }, seed = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" transform="rotate(${r} ${x} ${y})" fill="#FFF3CF" stroke="#8A4316" stroke-width="2.4"/>`, hole = (x, y, r) => dab(ellipse(x, y, r, r * .7), '#E9C082');
  const bite = n === 2 ? cel(C([[5, -1, 's'], [3, 14], [17, 27], [31, 24, 's'], [39, 40], [59, 42], [69, 30, 's'], [85, 32], [99, 22], [98, 14, 's'], [52, 1]]), { ...bread, w: 5, detail: hole(18, 14, 4) + hole(46, 29, 5) + hole(82, 23, 4) + hole(62, 15, 3) }) : '';
  const bk = n === 2 ? cel(C([[40, -56], [62, -50], [86, -30], [80, -14], [60, -16], [44, -34]]), { ...Y, fill: '#F7A521', over: dab(ellipse(76, -19, 6, 4.5), P.COR) }) +
    cel(C([[62, -52], [84, -64], [110, -58], [122, -36], [116, -14, 's'], [104, -18], [96, -6, 's'], [84, -14], [70, -8, 's'], [64, -28]]), { fill: '#F9AA3A', shade: '#C4561A', shadeOp: .8, glow: '#FFE08A', sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: 5, over: `<path d="M56 -26Q88 -34 128 -30V10H56Z" fill="#FFEFC9"/>` + line([[60, -26], [90, -32], [122, -30]], 3, { color: '#C9742B', taper: [.6, .6] }) + hole(80, -19, 3.4) + hole(100, -21, 4) + seed(98, -46, 20) + seed(114, -38, 50) }).replace('<path d="M56 -26', '<path d="M56 -26') +
    cel(C([[34, -70], [56, -80], [80, -74], [100, -58], [106, -42, 's'], [94, -40], [74, -48], [48, -52]]), { ...Y, over: shine(66, -66, 12, 4, 16, .95) }) + [[108, 4, 6, 20], [122, -2, 4, 60], [116, 20, 5, 10], [-2, 18, 4, 0]].map(q => crumb(...q)).join('') : '';
  return bite + F + o.join('') + bk;
}
