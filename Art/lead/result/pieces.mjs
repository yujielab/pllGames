// Inked pieces of the result screen: the floating roof signs, the score boards on the mooring post, Nabs eating.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
import { fishSign, burgerSign, floatLine, sunk } from '../../toon/result/props.mjs';
import { mooring } from '../../toon/result/nabs_feast.mjs';
import { S, CARD, COL, clip } from '../../toon/duelhud/parts.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, foot, leg, blush, tuft, fry, crumb, frame, skull } from '../../toon/gull/parts.mjs';
import { cone } from '../../toon/gull/props.mjs';
// the signs carry the loser; same place and size as in toon/result (keelLoses: .84 x .87, cuvenLoses: .88 x .765, mirrored)
export const floatingSign = (home = false) => { const S = new Fig({ contour: 4.5 }), G = new Fig({ contour: 4.5 });
  if (home) { burgerSign(S); G.sub(S, { y: -52, rot: 2, sx: 1, sy: 1.12 }); } else { fishSign(S); G.sub(S, { x: 6, y: 10, rot: -2 }); } return sunk(8, G); };
export const signWater = (home = false) => at(0, 4, 0, 1, floatLine(home ? 900 : 880, { seed: home ? 5 : 3, color: '#4FAFB0' }));
// The score boards on the mooring post, as two pictures: the game nails three boards to the post and turns them over one by one.
// Frame coordinates of lead/result: post top 800, 652; ROWS = middle and turn of the three boards.
export const ROWS = [[698, -1], [781, .6], [864, -.6]];
export function scoreBoard() {
  const w = 440, h = 88, lw = 236, d = K.rpoly([[-w / 2, -h / 2 + 3], [w / 2 - 2, -h / 2 - 2], [w / 2 + 3, h / 2 - 3], [-w / 2 + 3, h / 2 + 1]], 17);
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }).part(d, { ...S(CARD, 1.6), shadeOp: .5, w: 4.8, detail: `<path d="M${-w / 2 - 9} -60H${-w / 2 + lw}L${-w / 2 + lw - 16} 0L${-w / 2 + lw} 60H${-w / 2 - 9}Z" fill="${COL.sea}"/><path d="M${-w / 2 + lw} -60L${-w / 2 + lw - 16} 0L${-w / 2 + lw} 60" fill="none" stroke="${INK}" stroke-width="4"/>` });
  return soft(`<path d="${d}" transform="translate(5 10)" fill="#17355E" opacity=".28"/>`, 7) + F;
}
// One score board: my number stands on turquoise, the rival's on navy, the word on the cream paper between them. mine = 0: I stand on the left side of the picture, 1: on the right.
export function scoreRow(mine = 0) {
  const w = 440, h = 80, e = 118, n = 13, d = K.rpoly([[-w / 2, -h / 2 + 3], [w / 2 - 2, -h / 2 - 2], [w / 2 + 3, h / 2 - 3], [-w / 2 + 3, h / 2 + 1]], 17);
  const ME = { fill: '#2BC4D2', shade: '#0E7FA6', glow: '#C6FBF6', grain: '#1493B3' }, HIM = { fill: '#2A5298', shade: '#10295A', glow: '#8FB4EE', grain: '#16356F' };
  const side = (s, c) => { const x = v => s * (w / 2 - v), f = `M${x(-12)} -60L${x(e)} -60L${x(e - n)} 0L${x(e)} 60L${x(-12)} 60Z`;
    return `<path d="${f}" fill="${c.fill}"/>` + clip(f, soft(`<path d="M${x(-12)} ${-h / 2 - 8}H${x(e + 9)}V${-h / 2 + 8}H${x(-12)}Z" fill="${c.glow}" opacity=".8"/><path d="M${x(-12)} ${h / 2 + 8}H${x(e + 9)}V${h / 2 - 12}H${x(-12)}Z" fill="${c.shade}" opacity=".85"/>`, 4)
      + line([[x(8), -22], [x(40), -25], [x(78), -23]], 3, { color: c.glow, taper: [.5, .6] }) + line([[x(e - 12), 19], [x(66), 23], [x(30), 21]], 2.6, { color: c.grain, taper: [.5, .6] }))
      + `<path d="M${x(e)} -60L${x(e - n)} 0L${x(e)} 60" fill="none" stroke="${INK}" stroke-width="4" stroke-linejoin="round"/>`; };
  const grain = line([[-76, -25], [-20, -28], [58, -26]], 2.4, { color: '#E9CFA0', taper: [.6, .6] }) + line([[-50, 26], [10, 24], [84, 26]], 2.4, { color: '#E2C08A', taper: [.6, .6] });
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }).part(d, { ...S(CARD, 1.4), shadeOp: .45, w: 4.8, over: grain + side(-1, mine ? HIM : ME) + side(1, mine ? ME : HIM) });
  return soft(`<path d="${d}" transform="translate(5 10)" fill="#17355E" opacity=".28"/>`, 7) + F;
}
export const scorePost = () => soft(`<path d="M668 934L934 938L1010 968L960 984L690 964Z" fill="#5B4A78" opacity=".34"/>`, 8) + at(800, 652, 0, .71, mooring(420));
// Nabs on his back, two drawings: 0 = a chip in the beak, eyes on the next one; 1 = chewing with a full cheek, eyes shut, foot up
export function feast(i = 0) {
  const m = i === 1, F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(-128, -196 + (m ? 5 : 0), m ? -13 : -16, 1);
  F.part(C([[120, -40, 's'], [176, -44], [222, -30, 's'], [212, -16], [226, -4, 's'], [180, 4], [110, -4, 's']]), { ...WHITE, sx: 8, sy: 8, blur: 5 });
  leg(F, [[116, -70, 9], [168, -140, 8.5], [200, -96, 8], [208, -34, 8.5]]); foot(F, 208, -28, { s: .84 });
  leg(F, [[100, -90, 9], [156, -164, 8.5], [210, -176, 8], m ? [246, -170, 8.5] : [250, -164, 8.5]]); foot(F, m ? 248 : 252, m ? -166 : -160, { rot: m ? -52 : -30, s: .96 });
  F.part(tube([[-150, -90, 25], [-236, -92, 25], [-276, -156, 23], [-226, -214, 21]]).d, { ...GREY });
  { const [t] = H.pts([[-50, -76]]); tuft(F, t[0], t[1], m ? -26 : -36, .66); }
  const body = C([...H.pts(skull), [-14, -176], [46, m ? -218 : -212], [122, m ? -196 : -190], [162, -112], [134, -34], [58, -6], [-60, -2], [-164, -10], [-204, -52]]);
  F.part(body, { ...WHITE, sx: 24, detail: H.g(blush(-58, 54, 24, 18, .7)) + cel(C([[-240, -120], [-160, -86], [-70, -62], [20, -44], [110, -40], [170, -60], [170, 30], [-240, 30]]), { ...GREY, sx: 8, sy: 10, blur: 9, w: 4.2 }), over: [[84, -130, 5, 20], [102, -104, 4, 60], [-40, -120, 4.5, 10], [-22, -90, 5.4, 40], [66, -70, 4, 0], [-70, -96, 3.6, 0]].map(q => crumb(...q)).join('') });
  F.raw(at(44, m ? -146 : -140, m ? 11 : 9, 1.18, cone()));
  const u = m ? -6 : 0; F.part(tube([[-96, -118, 25], [-84, -52, 24], [-24, -34, 23], [18, -74 + u, 22]]).d, GREY);
  feather(F, [[6, -72 + u, 11], [38, -92 + u, 11.5], [74, -92 + u, 9.5]], { from: .45 }); feather(F, [[10, -90 + u, 11], [38, -114 + u, 11.5], [76, -118 + u, 9.5]], { from: .45 }); feather(F, [[12, -108 + u, 11], [36, -136 + u, 11.5], [68, -146 + u, 9.5]], { from: .45 });
  const o = [];
  if (!m) {
    o.push(eye(-16, -10, 60, 88, { rot: -3, look: [.5, .55], lid: .5, lidRot: 3, lidColor: P.LID, under: .1 }), eye(42, -12, 52, 82, { rot: 4, look: [.5, .55], lid: .48, lidRot: -3, lidColor: P.LID, under: .1 }));
    o.push(line([[-56, -78], [-28, -98], [8, -84]], 18, { taper: [.3, .5] }), line([[40, -96], [68, -108], [92, -80]], 16, { taper: [.5, .3] }));
    o.push(cel(C([[-46, 48], [-24, 28], [22, 14], [70, 18], [118, 34], [144, 54], [146, 78, 's'], [134, 84, 's'], [114, 78], [84, 84], [40, 74], [4, 80], [-30, 70]]), { ...YEL, over: shine(34, 32, 22, 7, 2, .9) }), fry(74, 88, 58, 96, 15, 5), fry(60, 92, 74, 84, 14, -4));
    o.push(cel(C([[-34, 66, 's'], [-14, 80], [14, 80], [40, 74], [66, 82], [88, 84], [108, 78, 's'], [110, 94], [84, 112], [32, 116], [-14, 100]]), { ...YEL, over: `<ellipse cx="80" cy="100" rx="18" ry="8" transform="rotate(-10 80 100)" fill="${P.COR}"/>` }), line([[-54, 40], [-64, 52], [-54, 68]], 5, { taper: [.2, .2] }));
  } else {
    // closed lids: the egg stays, the lid covers it, a happy arc below
    const shut = (x, y, w, h, r) => at(x, y, r, 1, cel(C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), { fill: P.LID, shade: P.GS, shadeOp: .5, sx: 5, sy: 7, blur: 5, w: 4.5 }) + line([[-w * .42, h * .2], [0, h * .02], [w * .42, h * .2]], 6.5, { taper: [.4, .4] }));
    o.push(shut(-16, -10, 60, 88, -3), shut(42, -12, 52, 82, 4), line([[-56, -88], [-28, -108], [8, -96]], 18, { taper: [.3, .5] }), line([[40, -108], [68, -118], [92, -90]], 16, { taper: [.5, .3] }));
    o.push(fry(92, 78, 70, 42, 15, 3));
    o.push(cel(C([[-36, 62, 's'], [-10, 76], [40, 74], [86, 80], [112, 72, 's'], [108, 90], [78, 106], [30, 110], [-16, 96]]), { ...YEL, over: `<ellipse cx="76" cy="95" rx="16" ry="7" transform="rotate(-8 76 95)" fill="${P.COR}"/>` }));
    o.push(cel(C([[-46, 50], [-24, 24], [24, 8], [74, 14], [120, 34], [144, 58], [142, 82, 's'], [128, 84, 's'], [104, 76], [70, 80], [30, 72], [-4, 76], [-32, 70]]), { ...YEL, over: shine(34, 28, 22, 7, 2, .9) }));
    o.push(line([[-56, 34], [-72, 50], [-62, 74]], 6, { taper: [.2, .2] }), line([[-44, 84], [-30, 92], [-16, 92]], 4.5, { taper: [.2, .2] }), soft(`<ellipse cx="-44" cy="64" rx="26" ry="20" fill="#FF7F6B" opacity=".35"/>`, 7));
  }
  o.push((m ? [[-34, 98, 5, 30], [-6, 122, 6.4, 80], [26, 138, 4, 40], [122, 112, 4.6, 10], [62, 134, 6, 60]] : [[-30, 84, 5, 0], [-14, 108, 6.4, 50], [14, 126, 4, 20], [118, 104, 4.6, 80], [40, 128, 6, 100], [-44, 72, 4, 10]]).map(q => crumb(...q)).join(''));
  F.raw(H.g(o.join('')));
  const bits = [[-240, -8, 6, 10], [-212, 2, 4, 60], [-70, 8, 6, 30], [-30, 12, 4, 80], [30, 10, 5, 10], [92, 12, 7, 50], [140, 6, 4, 0]].concat(m ? [[190, -238, 5, 60], [-64, -322, 4, 80], [6, -352, 5, 10]] : [[196, -224, 5, 30], [170, -252, 4, 80], [-20, -330, 5, 10]]).map(q => crumb(...q)).join('');
  return F.toString() + bits + fry(-206, 6, 74, 52, 14, 4);
}
