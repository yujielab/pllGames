// Minnow's head for the room, turned almost to the profile: same parts and proportions as bighead.mjs, the button nose is the tip of everything. Chin near (0, 0), nose tip at TIP.
//   roomHead(mood)   mood = key of ROOM or an object: look, near / far, shut, mouth (key of MOUTHS or of MORE), jaw, my / mx (mouth moves), brows, drop (glasses slide), tilt, lift, lock, sag (hair down), hat [x, y, rot], blush, glint, tears, dent, puff
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, soft, uid, mix, sw } from './ink.mjs';
import { SKIN, SKIN_S, SKIN_G, CREASE, BLUSH, HAIR_S, HAIR_G, BROW, hat, tearDrop } from './minnow.mjs';
import { lens, temple, button, freckles, MOUTHS, MOUTH, DEEP, TNG, TNG_S, TEETH, skin, hairOf } from './bighead.mjs';
export const TIP = [173, -126];
const RIMC = '#FFC46E', rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: RIMC, taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
export const star4 = (x, y, r, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot})"><path d="${C([[0, -r, 'c'], [r * .2, -r * .2, 's'], [r, 0, 'c'], [r * .2, r * .2, 's'], [0, r, 'c'], [-r * .2, r * .2, 's'], [-r, 0, 'c'], [-r * .2, -r * .2, 's']])}" fill="#fff" stroke="${INK}" stroke-width="${sw(3.4)}" stroke-linejoin="round" paint-order="stroke"/></g>`;
const tick = (a, b) => line(a, 6.5, { taper: [.2, .5] }) + (b ? line(b, 6.5, { taper: [.2, .3] }) : '');
const notch = (x, y0, y1, w = 15, r = 6) => `<path d="M${x - w / 2 + 1.5} ${y0}Q${x - w / 2} ${(y0 + y1) / 2} ${x - w / 2} ${y1 - 6}Q${x - w / 2} ${y1 + 1} ${x - w / 2 - r} ${y1 + 3}H${x + w / 2 + r}Q${x + w / 2} ${y1 + 1} ${x + w / 2} ${y1 - 6}Q${x + w / 2} ${(y0 + y1) / 2} ${x + w / 2 - 1.5} ${y0}Z" fill="${MOUTH}"/><path d="M${x - w / 2 + 1.5} ${y0}Q${x - w / 2} ${(y0 + y1) / 2} ${x - w / 2} ${y1 - 6}M${x + w / 2 - 1.5} ${y0}Q${x + w / 2} ${(y0 + y1) / 2} ${x + w / 2} ${y1 - 6}" fill="none" stroke="${INK}" stroke-width="${sw(3.4)}" stroke-linecap="round"/>`;
const TONGUE = [[52, -52], [22, -46, 's'], [17, -30], [24, 8], [36, 46], [62, 66], [93, 58], [107, 26], [101, -14], [92, -34], [86, -48, 's']];
// mouths that only the room needs, in the coordinates of this head
const MORE = {
  grin() {           // clenched, climbs up the cheek: I dare you
    const m = C([[-46, -108, 'c'], [-14, -78], [34, -64], [80, -68], [113, -88, 'c'], [112, -52], [86, -26], [36, -18], [-12, -36]]);
    return cel(m, { fill: TEETH, w: 6, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 7, blur: 4 }) + notch(50, -64, -46, 11, 0) + line([[-36, -86], [2, -54], [48, -42], [112, -66]], 4.6, { taper: [.5, .6] }) + tick([[-60, -114], [-52, -103], [-39, -101]], [[104, -100], [115, -93], [119, -82]]);
  },
  yawn(j) {          // the whole head is one hole; j opens it, the chin goes down with it
    const b = j - 22, m = C([[-36, -84, 's'], [-10, -104], [38, -108], [84, -102], [110, -76], [112, -26 + b * .4], [96, b - 22], [54, b], [4, b - 6], [-30, b - 38], [-42, -36 + b * .2]]);
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="38" cy="${-46 + b * .35}" rx="52" ry="34" fill="${DEEP}" opacity=".9"/>`, 9) + cel(C([[28, -112], [31, -84], [38, -64], [47, -64], [53, -84], [57, -112]]), { fill: '#A2324A', w: 0, sx: 3, sy: 4, blur: 2 }) +
      cel(C([[-46, b + 40], [-36, b - 34], [-8, b - 52], [26, b - 42], [52, b - 48], [84, b - 48], [108, b - 20], [106, b + 40]]), { fill: TNG, shade: TNG_S, w: 0, sx: 6, sy: 7, blur: 5, over: line([[30, b - 40], [33, b - 22], [28, b - 2]], 5, { color: TNG_S }) }) +
      dab(C([[-62, -76, 'c'], [-22, -136], [88, -136], [130, -66, 'c'], [98, -72], [64, -82], [20, -84], [-22, -72]]), TEETH) + notch(42, -114, -84.5, 15) + line([[-40, -64], [-22, -72], [20, -84], [64, -82], [98, -72], [114, -60]], 4, { taper: [.6, .6] }) });
  },
  wavy() { return line([[-44, -46], [-26, -64], [-6, -52], [14, -36], [34, -52], [54, -66], [74, -52], [92, -40], [108, -52]], 10.5, { taper: [.5, .5], peak: .5 }) + tick([[-54, -52], [-47, -42], [-36, -39]], [[100, -62], [112, -56], [115, -45]]) + line([[22, -20], [38, -15], [54, -20]], 4.4, { color: CREASE, taper: [.1, .1] }); },
  aside() {          // bored: the whole mouth has wandered to one side and pushes the cheek out
    return line([[30, -38], [54, -44], [80, -58], [106, -84]], 11.5, { taper: [.5, .6] }) + tick([[20, -49], [23, -37], [33, -31]], [[92, -98], [109, -93], [115, -76]]) + line([[52, -24], [66, -21], [79, -26]], 4.6, { color: CREASE, taper: [.1, .1] });
  },
  hello(j) {
    const m = C([[-46, -106, 'c'], [-10, -86], [40, -82], [84, -88], [114, -104, 'c'], [116, -54], [96, -10 + j * .8], [48, 4 + j], [-4, -8 + j * .9], [-38, -50 + j * .3]]);
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="38" cy="-34" rx="60" ry="20" fill="${DEEP}" opacity=".8"/>`, 8) + cel(C([[-26, 34 + j], [-10, -12 + j * .8], [18, -26 + j * .8], [42, -20 + j * .8], [68, -28 + j * .8], [96, -10 + j * .8], [98, 40 + j]]), { fill: TNG, shade: TNG_S, w: 0, sx: 5, sy: 6, blur: 4, over: line([[44, -18 + j * .8], [44, -4 + j * .85], [40, 8 + j]], 4.5, { color: TNG_S }) }) +
      dab(C([[-60, -122, 'c'], [-10, -94], [40, -90], [84, -96], [130, -126, 'c'], [122, -76], [78, -53], [10, -50], [-32, -70]]), TEETH) + notch(48, -88, -51, 15) + line([[-50, -86], [-32, -70], [10, -50], [78, -53], [122, -76]], 4, { taper: [.6, .6] }) }) + tick([[-60, -112], [-53, -101], [-40, -99]], [[104, -116], [116, -110], [121, -97]]);
  },
  teeth(j) {         // laughs at you: nothing but teeth, open like a piano
    const m = C([[-46, -108, 'c'], [-12, -88], [38, -84], [84, -90], [114, -106, 'c'], [119, -54], [100, -8 + j * .8], [48, 8 + j], [-6, -4 + j * .9], [-40, -48 + j * .3]]), low = [[-46, -34 + j * .7], [-4, -18 + j], [48, -12 + j], [96, -24 + j], [122, -44 + j * .7]];
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="40" cy="${-26 + j * .3}" rx="50" ry="13" fill="${DEEP}" opacity=".8"/>`, 6) + dab(C([...low, [130, 40 + j], [-60, 40 + j]].map((q, i) => i > 4 ? [...q, 'c'] : q)), TEETH) + line(low, 4, { taper: [.6, .6] }) +
      dab(C([[-60, -124, 'c'], [-12, -96], [38, -92], [84, -98], [132, -128, 'c'], [125, -72], [80, -47], [8, -44], [-37, -68]]), TEETH) + notch(48, -90, -45, 15) + line([[-52, -84], [-37, -68], [8, -44], [80, -47], [125, -72]], 4, { taper: [.6, .6] }) }) + tick([[-59, -114], [-52, -103], [-39, -101]], [[104, -118], [116, -112], [121, -99]]);
  },
  smug() {           // small and very pleased, one front tooth shows
    return cel(C([[30, -58, 's'], [48, -58], [70, -66, 's'], [71, -42], [52, -34], [34, -39]]), { fill: TEETH, w: 5 }) + line([[-10, -64], [28, -57], [72, -66], [104, -96]], 10.5, { taper: [.4, .4] }) + tick([[-21, -75], [-17, -63], [-6, -58]], [[93, -109], [107, -103], [111, -88]]) + line([[34, -20], [50, -16], [66, -21]], 4.4, { color: CREASE, taper: [.1, .1] });
  },
  bleh(j) {          // tongue right out at you
    const m = C([[-40, -100, 'c'], [-8, -80], [40, -76], [84, -82], [112, -98, 'c'], [110, -54], [84, -26], [36, -18], [-10, -34]]);
    return cel(m, { fill: MOUTH, w: 6, detail: dab(C([[-54, -114, 'c'], [-8, -88], [40, -84], [84, -90], [128, -118, 'c'], [118, -72], [72, -54], [12, -52], [-26, -66]]), TEETH) + notch(44, -82, -52, 14) + line([[-44, -80], [-26, -66], [12, -52], [72, -54], [118, -72]], 4, { taper: [.6, .6] }) }) + tick([[-54, -106], [-47, -95], [-34, -93]], [[102, -110], [114, -104], [119, -91]]) +
      cel(C(TONGUE), { fill: '#FF7D86', shade: '#C23A57', glow: '#FFC0C0', sx: 7, sy: 9, blur: 5, w: 5.5, ink: C(TONGUE.slice(1, -1), false), over: line([[54, -40], [60, -8], [64, 26]], 5.5, { color: '#C23A57', taper: [.7, .1] }) + shine(44, 24, 6, 11, 20) });
  },
  crooked() {        // the finger has shoved it over to the far side
    return cel(C([[26, -84, 's'], [48, -92], [66, -80], [86, -94], [112, -82, 's'], [118, -58], [104, -32], [84, -38], [64, -20], [40, -28], [24, -50]]), { fill: MOUTH, w: 6, detail: dab(C([[14, -100], [66, -104], [128, -104], [126, -70], [100, -66], [84, -74], [64, -58], [44, -66], [22, -62]]), TEETH) + line([[20, -62], [44, -66], [64, -58], [84, -74], [100, -66], [120, -68]], 4, { taper: [.6, .6] }) + dab(ellipse(76, -24, 26, 14), TNG) });
  },
};
const HAPPY = [[[-54, -256], [-12, -280], [40, -266]], [[84, -272], [110, -284], [138, -262]]], WORRY = [[[-54, -244], [-12, -264], [42, -282]], [[84, -284], [110, -268], [140, -246]]];
export const ROOM = {
  grin: { mouth: 'grin', look: [.6, .04], brows: [[[-62, -258], [-4, -262], [70, -214]], [[84, -214], [110, -240], [142, -252]]] },
  glare: { mouth: 'grin', look: [.66, .22], drop: 5, near: { lid: .3, lidRot: 13, under: .13 }, far: { lid: .3, lidRot: -15, under: .13 }, brows: [[[-50, -252], [4, -246], [74, -198]], [[84, -198], [110, -228], [144, -244]]], glint: 1 },
  blink: { mouth: 'grin', shut: 'blink', brows: [[[-62, -254], [-4, -258], [70, -212]], [[84, -212], [110, -238], [142, -248]]] },
  wait: { turn: -3, mouth: 'aside', look: [.74, -.34], near: { lid: .33, lidRot: -3 }, far: { lid: .33, lidRot: 3 }, brows: [[[-56, -256], [-6, -270], [46, -256]], [[84, -286], [110, -302], [136, -282]]], puff: .8 },
  yawn: { turn: -5, mouth: 'yawn', jaw: 80, shut: 'blink', lift: 8, tears: 1, brows: [[[-58, -258], [-16, -278], [38, -286]], [[84, -286], [110, -284], [138, -264]]] },
  oh: { turn: 3, mouth: 'wavy', look: [.1, .22], near: { pw: .56, ph: .66 }, far: { pw: .56, ph: .66 }, brows: WORRY, sag: 1 },
  hello: { turn: -2, mouth: 'hello', jaw: 20, look: [.5, -.05], near: { pw: .95, ph: 1.1 }, far: { pw: .95, ph: 1.1 }, lift: 6, brows: HAPPY, lock: 12, blush: .7 },
  tease_0: { mouth: 'bleh', near: { look: [1.02, .36], pw: .62, ph: .72 }, far: { look: [-.86, .1], pw: .74, ph: .72 }, lift: 2, brows: [[[-54, -256], [-12, -280], [40, -266]], [[84, -272], [110, -284], [138, -262]]], lock: 8, blush: .7 },
  tease_1: { turn: -4, mouth: 'teeth', jaw: 26, shut: 'joy', lift: 12, brows: [[[-56, -266], [-12, -290], [40, -276]], [[84, -280], [110, -292], [138, -270]]], blush: .85, lock: 6 },
  tease_2: { turn: -7, mouth: 'smug', look: [.6, .34], near: { lid: .36, lidRot: 3 }, far: { lid: .32, lidRot: -4 }, brows: [[[-56, -254], [-4, -262], [50, -240]], [[84, -294], [110, -314], [140, -290]]], star: [54, -47], blush: .6 },
  poked: { turn: 4, mouth: 'crooked', look: [.1, .05], near: { pw: .38, ph: .42 }, far: { pw: .38, ph: .42 }, big: 1.05, tilt: -9, lift: 10, dent: 1, brows: [[[-58, -284], [-12, -312], [36, -302]], [[86, -304], [112, -318], [140, -296]]], hat: [18, -342, 14], lock: -14 },
};
export function roomHead(mood = 'grin', extra = {}) {
  const m = { ...(typeof mood === 'string' ? ROOM[mood] : mood), ...extra }, u = m.lift || 0, j = m.jaw || 0, F = new Fig({ contour: 3.8 }), hair = hairOf(m.wet), g = m.sag || 0, gy = -174 - u + (m.drop || 0), [hx, hy, hr] = m.hat || (g ? [16, -300, 12] : [15, -306, 6]);
  // three fat tufts; they hang when she is sad
  const l = m.lock || 0, L = a => a.map(([x, y, c]) => { const ox = -70, oy = -296, k = Math.min(1, Math.hypot(x - ox, y - oy) / 60), A = l * k * Math.PI / 180, cx = x - ox, cy = y - oy, r = [ox + cx * Math.cos(A) - cy * Math.sin(A), oy + cx * Math.sin(A) + cy * Math.cos(A)]; return c ? [...r, c] : r; });
  const tuft = (p, s) => F.part(C(L(p)), { ...hair, sx: 6, sy: 6, blur: 4, over: line(L(s), 7, { color: HAIR_G, taper: [.1, .15] }) });
  if (g) {
    tuft([[-104, -266], [-140, -284], [-184, -262], [-214, -212], [-222, -160, 'c'], [-188, -188], [-156, -222], [-120, -236]], [[-190, -244], [-160, -268], [-130, -264]]);
    tuft([[-50, -300], [-66, -336], [-104, -346], [-150, -326], [-190, -284, 'c'], [-148, -290], [-112, -296], [-86, -270]], [[-138, -322], [-104, -332], [-78, -320]]);
    tuft([[-26, -308], [-34, -350], [-58, -380], [-102, -396, 'c'], [-56, -410], [-10, -390], [10, -350], [14, -310]], [[-52, -395], [-20, -378], [-6, -346]]);
  } else {
    tuft([[-110, -272], [-142, -290], [-178, -284], [-210, -260, 'c'], [-206, -302], [-174, -330], [-130, -330], [-90, -304]], [[-192, -298], [-162, -313], [-130, -308]]);
    tuft([[-52, -302], [-62, -342], [-57, -376], [-36, -408, 'c'], [-16, -376], [-10, -344], [-16, -302]], [[-44, -380], [-48, -354], [-44, -328]]);
    tuft([[-98, -286], [-116, -328], [-142, -358], [-190, -378, 'c'], [-138, -402], [-88, -384], [-58, -342], [-44, -296]], [[-150, -379], [-114, -368], [-88, -334]]);
  }
  // bob, blown back by the lunge
  F.part(C(g ? [[10, -320], [-80, -314], [-148, -270], [-184, -196], [-192, -130], [-196, -70], [-206, -14, 's'], [-176, -22], [-150, -42], [-118, -14], [-88, -34], [-64, -66, 's'], [-40, -130], [60, -200], [100, -250], [96, -296], [62, -316]]
    : [[10, -320], [-80, -314], [-150, -270], [-186, -196], [-197, -142], [-210, -108], [-252, -92, 's'], [-222, -54], [-166, -34], [-106, -42], [-64, -64, 's'], [-40, -130], [60, -200], [100, -250], [96, -296], [62, -316]]),
    { ...hair, over: line([[-162, -214], [-172, -164], [-172, -122]], 12, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[-140, -140], [-148, -100], [-124, -66]], 6, { color: HAIR_S, opacity: .8, taper: [.05, .4] }) + (g ? '' : line([[-180, -104], [-200, -84], [-222, -82]], 6, { color: HAIR_S, opacity: .7, taper: [.05, .3] })) });
  const eye = (side, o = {}) => { const s = o.shut || m.shut; return { look: m.look, side, ...o, shut: s === 'yawn' ? 'pain' : s, water: m.water }; };
  // face: the same egg, seen from the side; the far cheek bulges behind the mouth
  const pf = (m.puff || 0) * 10, face = C([[-84, -262], [-98, -196], [-108, -132], [-101, -76 + j * .2], [-68, -24 + j * .7], [-14, 2 + j], [36, 4 + j], [84, -12 + j * .9], [118 + pf * .4, -46 + j * .5], [124 + pf, -84], [118, -116], [112, -160], [114, -210], [112, -254], [74, -294], [0, -306], [-58, -292]]);
  F.part(face, { ...skin({ sx: 17, sy: 15, blur: 12, w: 5.5, shadeOp: .5 }), over: soft(`<ellipse cx="-68" cy="${-88 - u}" rx="29" ry="21" fill="${BLUSH}" opacity="${m.blush || .5}"/>`, 8) + rim([[116, -46 + j * .6], [84, -16 + j * .9], [36, -1 + j], [-14, -3 + j]], 9, .8) });
  // far lens peeps out in front of the face, so it lies over the contour
  const G = lens(110, gy - 4, 36 * (m.big || 1), 59 * (m.big || 1), 5, eye(1, m.far)) + temple(`M-52 ${gy - 8}Q-68 ${gy - 14} -88 ${gy - 12 - (m.drop || 0)}`) + lens(12, gy, 63 * (m.big || 1), 65 * (m.big || 1), -3, { ...eye(-1, m.near) });
  // ear
  const ear = [[-86, -176], [-102, -198], [-128, -195], [-140, -166], [-128, -136], [-108, -122], [-92, -128]];
  F.part(C(ear), { ...skin({ sx: 0, sy: 7, blur: 4, shadeOp: .4 }), ink: C(ear, false), over: line([[-97, -164], [-111, -180], [-125, -168], [-119, -148], [-108, -155]], 4.4, { color: CREASE }) });
  F.raw(soft(dab('M-84-206L-98-190L-99-174L-80-154L-72-200Z', SKIN), 1.6));
  if (m.dent) F.raw(dent(-54, -92));
  else F.raw(freckles([[-88, -108 - u], [-70, -96 - u], [-91, -84 - u * .6]]));
  const M = MORE[m.mouth] ? MORE[m.mouth](j) : `<g transform="translate(16 2) scale(.9 .98)">${MOUTHS[m.mouth](j)}</g>`;
  F.raw(`<g transform="translate(${m.mx || 0} ${(m.my || 0) - u * .7})">${M}</g>`);
  F.raw(m.tilt ? `<g transform="rotate(${m.tilt} 60 ${gy})">${G}</g>` : G);
  if (m.glint) F.raw(star4(-46, gy - 34, 25, 8));
  if (m.star) F.raw(star4(...m.star, 31, 12));
  // button nose in front of the bridge and of both rims
  const ny = -126 - u * .5, N = [[99, -6], [108, -20], [130, -27], [154, -25], [172, -10], [172, 9], [155, 24], [130, 26], [108, 17]].map(([x, y]) => [x, y + ny]);
  F.part(C(N), { fill: mix(SKIN, '#F5805E', m.red ? .7 : .36), shade: '#D2553A', shadeOp: .6, sx: 9, sy: 10, blur: 6, w: 5.2, over: shine(128, ny - 11, 11, 6.5, -8) + rim([[169, ny + 4], [152, ny + 19], [126, ny + 21]], 5, .7) });
  // fringe
  const fr = C(g ? [[-92, -146, 's'], [-122, -188], [-136, -246], [-104, -304], [-16, -330], [70, -320], [122, -282], [142, -230], [144, -172, 's'], [126, -212], [108, -248, 's'], [84, -262], [54, -274], [16, -282], [-22, -292, 's'], [-46, -266], [-62, -222, 's'], [-76, -242], [-90, -200]]
    : [[-92, -158, 's'], [-122, -196], [-136, -248], [-104, -306], [-16, -332], [70, -322], [122, -286], [142, -240], [142, -204, 's'], [126, -230], [108, -252, 's'], [84, -266], [54, -278], [16, -286], [-22, -296, 's'], [-46, -276], [-74, -250], [-90, -210]]);
  F.part(fr, { ...hair, shadeOp: .42, over: line([[-108, -224], [-86, -266], [-46, -294]], 10, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[24, -284], [80, -268], [114, -230]], 8, { color: HAIR_G, opacity: .7, taper: [.1, .1] }) });
  if (hy > -322) { const id = uid('hs'); F.raw(`<clipPath id="${id}"><path d="${fr}"/></clipPath><g clip-path="url(#${id})">${soft(`<path d="M-56-322L14-292L82-290L104-330Z" fill="${HAIR_S}" opacity=".6"/>`, 6)}</g>`); }
  F.raw(line(m.brows[0], 19, { color: BROW, taper: [.4, .75], peak: .5 }), line(m.brows[1], 17, { color: BROW, taper: [.75, .4], peak: .4 }));
  F.sub(hat({ droop: m.droop || 0 }), { x: hx, y: hy, rot: hr, s: .82 });
  if (m.tears) F.raw(tearDrop(-64, gy + 30, .84, 14), tearDrop(160, gy - 6, .66, -14));
  return F;
}
// a finger has just been here: a hollow as in dough, its upper wall in shade, its lower rim in the light, short lines fly off
const dent = (x, y) => dab(ellipse(x, y, 33, 28), '#F2A982') + `<g>${soft(`<path d="M${x - 33} ${y + 4}A33 28 0 0 1 ${x + 30} ${y - 11}Q${x - 4} ${y - 16} ${x - 33} ${y + 4}Z" fill="#B95E3C"/>`, 3)}${soft(`<path d="M${x - 24} ${y + 19}Q${x + 14} ${y + 20} ${x + 32} ${y - 6}Q${x + 38} ${y + 22} ${x + 2} ${y + 31}Z" fill="#FFF0D8"/>`, 3)}</g>` + line([[x + 33, y - 6], [x + 20, y - 25], [x - 6, y - 31], [x - 29, y - 17], [x - 34, y + 6], [x - 26, y + 21]], 7, { taper: [.15, .2] }) + line([[x - 10, y + 32], [x + 12, y + 31], [x + 28, y + 19]], 5, { color: CREASE, taper: [.2, .2] }) +
  [[[47, -2], [76, 0]], [[41, 27], [64, 44]], [[16, 43], [27, 68]]].map(([[a, b], [c, d]]) => line([[x + a, y + b], [x + (a + c) / 2, y + (b + d) / 2], [x + c, y + d]], 8, { taper: [.8, .2] })).join('');
