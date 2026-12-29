// duel_gull_0 .. 2: Nabs on the burger of the room, under the noses of the two cooks (who touch at y -130, their lower edge is at y -100: nothing of him may stand higher). 0,0 = the middle of his place on the bun; units of the room (1536 x 1080).
//   0 squeezed flat, but he keeps his countenance: chin on his crossed wings, a chip in the corner of his beak    1 squeezed hard    2 has slipped out below and bites into the burger, to the left, where nobody's chin lies on it
// The same bird as gull/flight.mjs (parts out of animals/gullkit.mjs), drawn large and set to SQ.
import { INK, C, cel, line, dab, ellipse, tube, at, svg } from '../../lib/toon.mjs';
import { WHITE, GREY, PINK, blush, tuft, frame, skull, fig, W, quill, finger, flat, leg, brows, open, upper, eyes, smirk, tailAt } from '../animals/gullkit.mjs';
import { fry, crumb } from './parts.mjs';
export const SQ = .42;
const FAR = { ...GREY, fill: '#8FA4C1', glowOp: .45 }, far = { G: FAR }, cheek = (h, a = 34, b = 25) => { const [p] = h([[-54, 56]]); return blush(p[0], p[1], a, b, .8); };
const big = (body, sx = 1, sy = 1) => `<g transform="scale(${(SQ * sx).toFixed(4)} ${(SQ * sy).toFixed(4)})">${body}</g>`, chip = (x, y, rot, l = 118) => at(x, y, rot, 2.1, fry(0, 0, 0, l / 2.1, 13, 3));
export function squeezedNabs(n = 0) {
  const F = fig();
  if (n === 0) {
    const H = frame(4, -100, -2, 1, -1), h = p => H.pts(p);
    // the tuft has nowhere to go but backwards
    { const [t] = h([[-70, -58]]); tuft(F, t[0], t[1], 84, .8); }
    F.part(C([...h(skull), [-60, -60], [-104, -34], [-104, 4, 's'], [150, 4, 's'], [186, -34], [178, -92], [132, -126]]), { ...WHITE, sx: 22, sy: 22, blur: 14, w: W, detail: cheek(h) });
    // both wings lie on the bun, crossed, the chin on top
    F.part(tube([[-112, -44, 24], [-128, -20, 23], [-60, -14, 22], [0, -16, 20]]).d, { ...FAR, sx: 7, sy: 9, blur: 7, w: W });
    F.raw(smirk(h, { k: -.2 }), eyes(h, { look: [.1, .32], pw: .52, ph: .45, lid: .47, lr: 3 }), brows(h, [[-86, -98], [-44, -128], [6, -112]], [[40, -114], [84, -130], [120, -96]], 22), chip(-150, -44, 158));
    F.part(tube([[164, -78, 32], [178, -32, 31], [92, -20, 27], [6, -22, 24]]).d, { ...GREY, sx: 9, sy: 11, blur: 8, w: W });
    for (const [a, l, b, y] of [[196, 84, 4, -30], [182, 98, 2, -20], [168, 88, 0, -10]]) quill(F, [10, y], a, l, b, 19);
    return big(String(F));
  }
  if (n === 1) {                                    // the noses press: flat as a letter, wings out, eyes on both noses
    const H = frame(2, -176, 0, 1.02, -1), h = p => H.pts(p);
    for (const [a, l, b, y] of [[214, 96, 6, -6], [190, 112, 4, 2], [166, 100, 2, 10]]) quill(F, [-196, -60 + y], a, l, b, 21, far);
    F.part(tube([[-92, -74, 30], [-150, -50, 30], [-196, -58, 26]]).d, { ...FAR, sx: 8, sy: 11, blur: 8, w: W });
    leg(F, [[-30, -20, 13], [-52, -18, 13], [-62, -28, 13]]); flat(F, -62, -36, { s: .74, rot: 10 }); leg(F, [[40, -20, 13], [66, -18, 13], [76, -30, 13]]); flat(F, 76, -36, { s: .74, dir: 1, rot: -10 });
    { const [t] = h([[-62, -66]]); tuft(F, t[0], t[1], 88, .9); }
    F.part(C([...h(skull), [-112, -96], [-132, -52], [-92, -10], [0, -2], [96, -8], [146, -50], [128, -104]]), { ...WHITE, sx: 24, sy: 22, blur: 14, w: W, detail: cheek(h, 38, 28) });
    for (const [a, l, b, y] of [[-34, 96, -6, -6], [-10, 114, -4, 2], [14, 100, -2, 10]]) quill(F, [206, -66 + y], a, l, b, 21);
    F.part(tube([[104, -92, 32], [160, -58, 32], [206, -64, 27]]).d, { ...GREY, sx: 9, sy: 12, blur: 8, w: W });
    F.raw(eyes(h, { sz: 1.1, look: [-.55, -.75], look2: [.6, -.7], pw: .26, ph: .22 }), open(h, { o: .82, d: 10, tongue: 'up' }));
    F.raw([[-128, -286, -160, -300], [-150, -250, -186, -252], [128, -282, 160, -298], [146, -246, 182, -250]].map(q => line([[q[0], q[1]], [q[2], q[3]]], 9, { taper: [.2, .1] })).join(''));
    return big(String(F), 1.06, .74);
  }
  // slipped out below: tail up, a big piece of the bun in the beak, and both eyes on the two gentlemen above. Drawn to the RIGHT and turned round at the end: on the left the bun is free, on the right lies a chin (so light and shade are given the other way round)
  const H = frame(20, -100, 25, .96, 1), h = p => H.pts(p), X = -40;
  tailAt(F, -162, -108, 212, .78);
  leg(F, [[X - 74, -44, 13], [X - 80, -36, 13], [X - 82, -30, 13]]); flat(F, X - 82, -36, { s: .76 }); leg(F, [[X + 30, -44, 13], [X + 38, -36, 13], [X + 42, -30, 13]]); flat(F, X + 42, -36, { s: .8, dir: 1 });
  { const [t] = h([[-58, -72]]); tuft(F, t[0], t[1], -52, .84); }
  F.part(C([...h(skull).reverse(), [-62, -152], [-128, -138], [-172, -102], [-152, -58], [-84, -32], [6, -30], [72, -54]]), { ...WHITE, sx: -24, sy: 24, lx: -12, blur: 14, w: W, detail: cheek(h) });
  for (const [a, l, b, y] of [[196, 88, -6, -12], [178, 98, -4, 2], [160, 90, 2, 16]]) quill(F, [-116, -86 + y], a, l, b, 21);
  F.part(C([[-10, -146], [24, -108], [8, -66], [-40, -54], [-104, -62], [-136, -84], [-104, -124], [-54, -146]]), { ...GREY, sx: -11, sy: 13, lx: -9, ly: 9, blur: 9, w: W, over: line([[-84, -104], [-60, -84], [-28, -80]], 5.4, { color: '#4E6796', taper: [.15, .15] }) });
  const e = eyes(h, { look: [.2, -.95], pw: .46, ph: .4 }) + brows(h, [[-86, -108], [-46, -138], [4, -126]], [[44, -128], [86, -138], [118, -104]], 21);
  const bread = { fill: '#FFEFC9', shade: '#E2A95C', shadeOp: .7, sx: 3, sy: -5, blur: 3 }, seed = (x, y, r) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="4" transform="rotate(${r} ${x} ${y})" fill="#FFF3CF" stroke="#8A4316" stroke-width="2.4"/>`, hole = (x, y, r) => dab(ellipse(x, y, r, r * .7), '#E9C082');
  const bite = cel(C([[5, -1, 's'], [3, 14], [17, 27], [31, 24, 's'], [39, 40], [59, 42], [69, 30, 's'], [85, 32], [99, 22], [98, 14, 's'], [52, 1]]), { ...bread, w: 3.6, detail: hole(18, 14, 4) + hole(46, 29, 5) + hole(82, 23, 4) + hole(62, 15, 3) });
  const chunk = at(-30, 15, 6, .98, cel(C([[62, -46], [84, -60], [110, -54], [122, -34], [116, -12, 's'], [104, -16], [96, -4, 's'], [84, -12], [70, -6, 's'], [62, -24]]), { fill: '#F9AA3A', shade: '#C4561A', shadeOp: .8, glow: '#FFE08A', sx: -5, sy: 6, lx: -5, ly: 5, blur: 4, w: 3.6, over: `<path d="M54 -22Q86 -31 128 -27V12H54Z" fill="#FFEFC9"/>` + line([[60, -23], [90, -29], [122, -27]], 3, { color: '#C9742B', taper: [.6, .6] }) + hole(80, -16, 3.4) + hole(100, -18, 4) + seed(98, -43, 20) + seed(113, -36, 50) }));
  // lower half of the beak, the piece, upper half: he really holds it
  const Yl = open(h, { o: .62, d: 6, tongue: '' }), up = upper(h, 6);
  return `<g transform="scale(-1 1)">${bite + big(String(F) + e + Yl) + chunk + big(up) + [[108, 6, 6, 20], [124, 0, 4, 60], [116, 22, 5, 10], [-2, 18, 4, 0]].map(q => crumb(...q)).join('')}</g>`;
}
export default () => svg(1200, 330, '<rect width="1200" height="330" fill="#F2A33C"/>', ...[0, 1, 2].map(i => at(200 + i * 400, 240, 0, 1.9, `<path d="M-100 -100H100M-100 0H100" stroke="#8A4316" stroke-width="1"/>` + squeezedNabs(i))));
