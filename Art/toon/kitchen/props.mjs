// props.mjs: everything inked in the galley except the food on the griddle.
import { INK, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, rng, poly, text, clip, eye, uid, scatter, at } from '../../lib/toon.mjs';
import { blur, glow, grad } from '../../lib/paint.mjs';
import { mince, fleck, meatBall } from './meat.mjs';
export const STEEL = { fill: '#C3CFDA', shade: '#5F7391', glow: '#FFFFFF' };
export const shadow = (d, sd = 10, op = .55, c = '#6B4358') => `<g style="mix-blend-mode:multiply">${blur(`<path d="${d}" fill="${c}" opacity="${op}"/>`, sd)}</g>`;
const rivet = (x, y, r = 6) => dab(ellipse(x + 1, y + 1.6, r + .6), INK, .8) + dab(ellipse(x, y, r), '#DCE5EC') + dab(ellipse(x + r * .22, y + r * .25, r * .62), '#9FB0C2') + shine(x - r * .3, y - r * .35, r * .4, r * .34, -20, 1);
const L = (d, c, w, op = 1) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`;

// ---------- griddle: x 560-1215, y 400-880 ----------
export const IRON = [[626, 434, 20], [1150, 434, 20], [1180, 752, 26], [594, 752, 26]];
export function griddle() {
  const F = new Fig({ contour: 4.5 }), iron = rpoly(IRON), hole = rpoly([[620, 424, 24], [1156, 424, 24], [1187, 757, 30], [587, 757, 30]]);
  const frame = rpoly([[602, 402, 26], [1174, 402, 26], [1214, 772, 30], [1214, 790, 16], [560, 790, 16], [560, 772, 30]]);
  // feet, then the front panel
  for (const x of [612, 1162]) F.part(C([[x - 30, 846, 'c'], [x + 30, 846, 'c'], [x + 25, 866], [x + 34, 880, 's'], [x, 885], [x - 34, 880, 's'], [x - 25, 866]]), { fill: '#5B6880', shade: '#262A44', glow: '#B8C6D8', blur: 5, sx: 8, sy: 8, w: 5 });
  const panel = C([[566, 780, 'c'], [1208, 780, 'c'], [1204, 836], [1190, 856, 's'], [1060, 862], [887, 864], [710, 862], [584, 856, 's'], [570, 836]]);
  F.part(panel, { ...STEEL, fill: '#B3C1CF', shadeOp: .8, glowOp: .5, sx: 14, sy: 18, blur: 9, w: 5.5, detail: soft(dab('M560,776H1220V800H560Z', '#5F7391', .75), 6) });
  // fire box: a mail-slot window with cartoon flames
  const win = rrect(676, 806, 176, 42, 20); let fl = '';
  const flame = (x, h, w, c, s = 0) => dab(C([[x - w, 856], [x - w * .9, 846 - h * .2], [x - w * .1 + s, 850 - h, 's'], [x + w * .45, 846 - h * .42], [x + w, 856]]), c);
  for (const [x, h, s] of [[692, 26, -3], [716, 34, 3], [742, 28, -2], [768, 37, 4], [794, 29, -3], [818, 35, 3], [840, 25, 2]]) fl += flame(x, h, 16, '#FF7A3C', s) + flame(x, h * .72, 11, '#FFC93C', s * .7) + flame(x + 1, h * .42, 6.5, '#FFF6CF', s * .4);
  F.raw(cel(win, { fill: '#3B1B2C', detail: soft(dab(ellipse(764, 850, 90, 26), '#FF5A2C', .9), 8) + fl, over: soft(dab('M670,800H860V812H670Z', INK, .7), 4), w: 5 }), L('M690,853.5H838', '#F2F6F9', 3, .75));
  // two enamel knobs
  for (const [x, rot] of [[614, -38], [648, 20]]) F.raw(cel(ellipse(x, 826, 15.5), { fill: '#FF6B57', shade: '#B22B44', glow: '#FFC2A8', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.4 }), `<g transform="rotate(${rot} ${x} 826)">` + cel(rrect(x - 4.5, 809, 9, 33, 4.5), { fill: '#FFF7E8', shade: '#C9A998', sx: 3, sy: 2, blur: 1.5, w: 3.2 }) + '</g>');
  // brass plate
  const pl = rpoly([[962, 803, 9], [1174, 801, 9], [1177, 849, 9], [961, 851, 9]]);
  F.raw(dab(pl, INK, .55).replace('<path', '<path transform="translate(2 4)"'), cel(pl, { fill: '#F6C552', shade: '#B06A1E', glow: '#FFF3B8', glowOp: .9, sx: 7, sy: 9, lx: 6, ly: 6, blur: 5, w: 4.6, detail: dab('M1000,790L1030,790L1004,860L974,860ZM1042,790L1052,790L1026,860L1016,860Z', '#FFF8D8', .6) }),
    L(rpoly([[968, 809, 5], [1168, 807, 5], [1171, 843, 5], [967, 845, 5]]), '#A8641F', 2, .8), text('海鸥号', 1034, 836.5, { size: 34, font: 'HuangYou', fill: '#2C1A24', spacing: 3 }), text('1998', 1121, 836.5, { size: 29, font: 'Lilita', fill: '#2C1A24', spacing: 1 }), dab(ellipse(977, 826, 3.4), '#8A4E1A'), dab(ellipse(1162, 825, 3.4), '#8A4E1A'));
  // steel frame
  F.part(frame, { ...STEEL, shadeOp: .75, glowOp: .9, sx: 12, sy: 14, lx: 8, ly: 8, blur: 7, w: 5.5, over: L('M580,768L598,520L610,424Q613,411 628,410L900,409', '#FFFFFF', 5, .95) + L('M940,409H1010', '#FFFFFF', 5, .9) + L('M575,776H1199', '#EFF5F9', 4, .8) });
  // the iron bed lies a little lower than the frame: inner wall, then the plate
  F.raw(cel(hole, { fill: '#55617C', shade: '#1E1C33', shadeOp: .9, sx: -6, sy: -14, blur: 5, w: 5 }));
  const sheen = (x, y, rx, ry, rot, op, sd, c = '#C9D6EC') => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${rot} ${x} ${y})" fill="${c}" opacity="${op}"/>`, sd);
  const slick = (pts, op = .55) => dab(C(pts), '#8E9CBC', op * .55);
  F.raw(cel(iron, { fill: '#474B62', shade: '#161226', shadeOp: .85, sx: 34, sy: 26, blur: 26, glow: '#7C87A6', glowOp: .75, lx: 20, ly: 18, w: 4.5, line: '#17121F',
    detail: sheen(760, 480, 250, 46, -9, .34, 24) + sheen(1010, 620, 200, 30, -9, .22, 22) + sheen(690, 720, 150, 24, -4, .2, 16) + soft(dab('M700,420L820,420L640,770L520,770ZM860,420L900,420L720,770L680,770ZM1080,420L1170,420L1010,770L900,770Z', '#C4D4F2', .15), 7) + sheen(890, 600, 330, 150, 0, .13, 40, '#FF9A5A') +
      // scraped, polished steel strokes following the bed
      [[[650, 470], [780, 456], [930, 452], 5], [[668, 488], [740, 480], [800, 477], 3], [[860, 584], [980, 574], [1120, 576], 4], [[628, 612], [700, 604], [820, 602], 4], [[850, 602], [905, 598], [960, 598], 2.5], [[1000, 726], [1080, 720], [1150, 722], 4], [[830, 734], [890, 730], [950, 731], 3]].map(q => line(q.slice(0, 3), q[3], { color: '#AEBBD4', opacity: .42, taper: [.05, .05] })).join('') +
      slick([[884, 470], [930, 460], [968, 474], [950, 494], [900, 496], [872, 486]]) + slick([[876, 556], [912, 546], [930, 560], [908, 574], [880, 570]]) + slick([[1128, 610], [1150, 600], [1160, 620], [1146, 640], [1126, 630]]) + slick([[612, 590], [628, 580], [636, 600], [622, 616], [608, 608]]),
    over: line([[896, 476], [920, 468], [946, 472]], 4.5, { color: '#fff', opacity: .85, taper: [.3, .1] }) + shine(960, 480, 4, 2.6, 0, .85) + line([[886, 560], [902, 552], [918, 555]], 3.6, { color: '#fff', opacity: .8, taper: [.3, .1] }) + shine(1140, 610, 6, 3, -30, .7) + shine(620, 592, 4.5, 2.4, -40, .7) +
      line([[640, 470], [644, 454], [658, 448], [700, 446]], 6, { color: '#E8EFFA', opacity: .9, taper: [.2, .05] }) }));
  for (const [x, y] of [[588, 505], [581, 600], [573, 700], [1187, 505], [1195, 600], [1203, 700], [720, 412], [887, 412], [1054, 412], [680, 773], [820, 773], [960, 773], [1100, 773]]) F.raw(rivet(x, y, 5.6));
  return shadow(C([[570, 830], [900, 850], [1220, 810], [1262, 850], [1240, 905], [900, 916], [560, 902]]), 14, .7) + F;
}

// ---------- ice box: x 300-535, y 430-900 ----------
export function icebox() {
  const F = new Fig({ contour: 4.5 });
  const BLUE = { fill: '#3E97DC', shade: '#1E4F9C', glow: '#A8DDF8' };
  // open lid, seen from inside, leaning back
  F.part(C([[318, 556, 'c'], [309, 520], [306, 458], [318, 438, 's'], [410, 429], [510, 435, 's'], [526, 456], [526, 520], [519, 556, 'c']]), { ...BLUE, shadeOp: .7, blur: 8, sx: 10, sy: 8, lx: 7, ly: 7 });
  F.raw(cel(C([[333, 556, 'c'], [326, 510], [325, 466], [337, 452, 's'], [418, 446], [496, 450, 's'], [508, 466], [509, 512], [504, 556, 'c']]), { fill: '#F6FBFB', shade: '#8FB6D4', shadeOp: .8, sx: -6, sy: -16, blur: 9, w: 4, over: L('M345,470Q416,461 488,468', '#C9E0EA', 4) + dab('M352,484L384,482L362,540L340,540Z', '#fff', .8) }));
  // front of the box
  const body = C([[306, 716, 'c'], [530, 716, 'c'], [526, 800], [517, 868], [504, 890, 's'], [418, 897], [332, 890, 's'], [319, 868], [310, 800]]);
  F.part(body, { fill: '#FBFCF6', shade: '#8DA9CC', shadeOp: .85, glow: '#FFFFFF', sx: 18, sy: 18, blur: 11, detail: dab('M290,762Q418,782 550,760V836Q418,856 290,838Z', '#3E97DC') + L('M296,800q13,-15 26,0t26,0t26,0t26,0t26,0t26,0t26,0t26,0t26,0', '#EAF6F8', 5.5, .95) + L('M290,761Q418,781 550,759M290,838Q418,856 550,836', INK, 3.4) + soft(dab('M290,700H550V748Q418,762 290,748Z', '#5C74A8', .6), 6),
    over: dab(C([[325, 754, 's'], [333, 752, 's'], [341, 858, 's'], [334, 860, 's']]), '#fff', .7) });
  // the blue rim: top face, then the lip that stands out over the front
  F.part(C([[299, 700, 'c'], [418, 706], [537, 700, 'c'], [538, 724, 's'], [418, 736], [298, 724, 's']]), { fill: '#2F86D6', shade: '#173F86', glow: '#A8DDF8', sx: 8, sy: 7, blur: 4, w: 5.5 });
  F.part(C([[315, 548, 's'], [418, 542], [521, 548, 's'], [530, 620], [538, 702, 's'], [418, 713], [298, 702, 's'], [306, 620]]), { ...BLUE, fill: '#56AEE8', shadeOp: .6, sx: 9, sy: 6, blur: 6, lx: 6, ly: 6, over: L('M306,698L314,622L321,566', '#fff', 4, .8) });
  // opening
  const hole = rpoly([[331, 560, 18], [505, 560, 18], [516, 694, 24], [320, 694, 24]]);
  const r = rng(6); let ice = '';
  const cube = (x, y, s, rot, c) => { const p = [[-s, -s * .55], [s * .35, -s * .8], [s, -s * .1], [s * .7, s * .75], [-s * .6, s * .7]].map(q => { const a = rot; return [x + q[0] * Math.cos(a) - q[1] * Math.sin(a), y + q[0] * Math.sin(a) + q[1] * Math.cos(a)]; }), m = [x - s * .05, y - s * .05];
    return cel(rpoly(p, 5), { fill: c, shade: '#5AA3D2', shadeOp: .8, sx: 6, sy: 7, blur: 3, w: 2.8, line: '#3A6FA6', over: L(`M${p[0]}L${m}L${p[2]}M${m}L${p[4]}`, '#FFFFFF', 2.4, .9) + shine(p[0][0] * .5 + m[0] * .5, p[0][1] * .5 + m[1] * .5, s * .24, s * .14, -20, 1) }); };
  const pts = scatter({ x: 326, y: 566, w: 184, h: 126, count: 40, min: 21, seed: 5 }).sort((a, b) => a[1] - b[1]);
  for (const [x, y, k] of pts) ice += cube(x, y, 15 + k * 7, k * 9, ['#EAF8FB', '#CFEFF8', '#F8FEFE'][Math.floor(k * 3)]);
  // wax paper with six balls
  const paper = C([[350, 588, 's'], [384, 582, 's'], [418, 589, 's'], [452, 582, 's'], [488, 588, 's'], [486, 616, 's'], [496, 644, 's'], [494, 680, 's'], [458, 674, 's'], [418, 683, 's'], [378, 674, 's'], [343, 681, 's'], [343, 646, 's'], [349, 618, 's']]);
  const inner = soft(dab(paper, '#4E86B6', .6).replace('<path', '<path transform="translate(4 7)"'), 4) + cel(paper, { fill: '#FFF3D2', shade: '#D9A971', shadeOp: .6, sx: 6, sy: 7, blur: 5, w: 3.6, detail: soft(dab(ellipse(420, 646, 72, 36), '#F0A08C', .5), 9) + L('M350,600L372,616M492,602L474,618M488,680L470,664M346,682L362,668', '#CFA56E', 2.6, .9) });
  let balls = ''; for (const [x, y, q, sd] of [[376, 612, .3, 6], [420, 607, .31, 9], [463, 612, .3, 14], [371, 655, .325, 21], [420, 652, .335, 27], [468, 655, .325, 33]]) balls += dab(ellipse(x + 4, y + 19, 25, 8), '#8A3C3C', .4) + at(x, y + 22, sd * 17 % 40 - 20, q, meatBall(sd, { lite: true, w: 12 }));
  F.raw(cel(hole, { fill: '#BFE6F2', w: 5, detail: ice + inner + balls, over: soft(L('M319,700L330,575Q332,561 346,561H492Q506,561 507,578', '#2E6496', 14, .55), 6) }));
  F.raw(L('M312,716Q418,728 520,716', '#CDEBFA', 4.5, .9));
  // tag on a string
  F.raw(L('M356,731C354,746 358,756 366,766M480,730C483,746 478,756 470,764', '#FFF7E8', 7), L('M356,731C354,746 358,756 366,766M480,730C483,746 478,756 470,764', INK, 2.6));
  const tag = rpoly([[352, 764, 11], [482, 756, 11], [487, 828, 11], [355, 835, 11]]);
  F.raw(dab(tag, '#16305E', .5).replace('<path', '<path transform="translate(5 8)"'), cel(tag, { fill: '#FFF3D6', shade: '#D9A35F', shadeOp: .55, sx: 6, sy: 7, blur: 5, w: 5, detail: L(rpoly([[360, 772, 7], [474, 764.5, 7], [479, 821, 7], [363, 827, 7]]), '#FF6B57', 5) }),
    text('牛肉', 420, 815, { size: 52, font: 'HuangYou', fill: '#17355E', rot: -3.5, spacing: 3 }));
  for (const [x, y] of [[356, 727], [480, 726]]) F.raw(cel(ellipse(x, y, 7), { fill: '#FFC93C', shade: '#B8701C', sx: 2, sy: 3, blur: 1.5, w: 3.4 }));
  // a lazy curl of cold air over the front
  const mist = soft(line([[330, 690], [352, 704], [380, 692], [404, 701], [430, 693]], 13, { color: '#F4FCFF', opacity: .85, taper: [.1, .1] }) + line([[466, 690], [486, 702], [506, 694], [522, 705]], 11, { color: '#F4FCFF', opacity: .85, taper: [.1, .1] }), 3);
  return shadow(C([[312, 870], [530, 860], [580, 880], [565, 914], [420, 924], [308, 912]]), 12, .7) + F + mist;
}

// ---------- bin: hangs on the rope at the counter edge, x 1090-1210, y 905-1015 ----------
export function claw(x, y, rot, s = 1) {
  const F = new Fig({ contour: 5 }), red = { fill: '#FF6B4A', shade: '#B5203C', glow: '#FFC19A', shadeOp: .75, glowOp: .8 };
  F.part(tube([[-2, 150, 11], [4, 104, 11], [-6, 66, 11], [2, 36, 12], [0, 16, 13]]).d, { ...red, blur: 4, sx: 6, sy: 5, lx: 4, ly: 4, w: 5 });
  F.raw(line([[-14, 62], [-4, 66], [7, 63]], 4), line([[-11, 34], [2, 39], [14, 34]], 4));
  // big lower jaw + thumb jaw
  F.part(C([[-6, 22], [-34, 6], [-44, -28], [-34, -60], [-12, -82], [4, -88, 's'], [-4, -64], [-8, -44, 's'], [2, -36], [14, -34, 's'], [24, -44], [40, -72, 's'], [52, -40], [48, -10], [30, 14], [12, 23]]), { ...red, blur: 9, sx: 14, sy: 14, lx: 9, ly: 9, w: 5.5, over: dab(C([[-34, -22], [-30, -46], [-17, -62], [-19, -46], [-27, -20]]), '#fff', .9) + shine(-29, -8, 4, 5, 0, .9) + [[14, -8], [24, -16], [8, 2]].map(p => dab(ellipse(p[0], p[1], 3.2), '#B5203C', .6)).join('') });
  F.raw(line([[-10, 6], [6, 10], [20, 2]], 3.4, { color: '#A81C38' }));
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${F}</g>`;
}
export function bin() {
  const F = new Fig({ contour: 4.5 }), Z = { fill: '#B9C9D4', shade: '#4F6687', glow: '#FFFFFF' };
  // steel bracket that holds the bin on the panelling
  for (const k of [-1, 1]) { const x = 1147 + k * 57; F.part(rrect(x - 11, 994, 24, 34, 6), { ...STEEL, fill: '#98A9BB', sx: 4, sy: 4, blur: 2.5, w: 4.4, contour: 2.5, over: rivet(x + k * 5, 1005, 3.6) + rivet(x + k * 5, 1021, 3.6) }); }
  // body
  const inside = ellipse(1147, 958, 56, 15);
  F.part(C([[1090, 956, 'c'], [1112, 968], [1147, 973], [1182, 968], [1204, 956, 'c'], [1199, 1010], [1190, 1046, 's'], [1148, 1056], [1104, 1046, 's'], [1095, 1010]]), { ...Z, shadeOp: .85, sx: 15, sy: 10, blur: 8, detail: [1112, 1131, 1153, 1175, 1192].map(x => line([[x, 966], [x + (1147 - x) * .06, 1010], [x + (1147 - x) * .12, 1054]], 6, { color: '#6B82A0', opacity: .75, taper: [.7, .5] }) + line([[x + 6, 968], [x + 6 + (1147 - x) * .06, 1010], [x + 6 + (1147 - x) * .12, 1052]], 4, { color: '#fff', opacity: .7, taper: [.6, .4] })).join('') });
  F.part(inside, { fill: '#2A2138', contour: 2, w: 5, detail: '' });
  // two curious eyes in the dark, and the waving claw
  const CR = { fill: '#FF6B4A', shade: '#B5203C', glow: '#FFC19A', sx: 3, sy: 3, lx: 3, ly: 3, blur: 2, w: 4 };
  const eyes = eye(1121, 921, 28, 40, { rot: -7, look: [.7, -.45], line: 4 }) + eye(1147, 918, 28, 40, { rot: 6, look: [.7, -.45], line: 4 });
  const stalks = cel(tube([[1124, 972, 6.5], [1121, 936, 6]]).d, CR) + cel(tube([[1144, 974, 6.5], [1147, 934, 6]]).d, CR);
  const Cl = claw(1203, 884, 24, .74);
  const front = cel(C([[1091, 957, 'c'], [1112, 968], [1147, 973], [1182, 968], [1203, 957, 'c'], [1203, 964], [1182, 976], [1147, 981], [1112, 976], [1091, 964]]), { fill: '#E8F0F4', shade: '#7F97B4', sx: 6, sy: 3, blur: 2, w: 4.4 });
  // lid pushed up on the left
  const lid = new Fig({ contour: 4 });
  lid.part(C([[-64, 4, 's'], [-50, -12], [-24, -21], [6, -23], [36, -18], [58, -6], [66, 7, 's'], [44, 15], [4, 19], [-42, 14]]), { ...Z, blur: 6, sx: 10, sy: 8, w: 5, over: L('M-44,-4Q0,-19 48,-3', '#6B82A0', 3.2, .8) + dab(C([[-48, -6], [-28, -15], [-8, -18], [-26, -10]]), '#fff', .95) });
  lid.raw(cel(tube([[-15, -20, 4.5], [-9, -36, 4.5], [11, -37, 4.5], [18, -21, 4.5]]).d, { ...STEEL, sx: 2, sy: 2, blur: 1.5, w: 3.6 }));
  const wave = line([[1272, 846], [1280, 860], [1280, 876]], 5) + line([[1290, 836], [1301, 855], [1300, 880]], 5);
  return shadow(C([[1100, 960], [1200, 956], [1232, 1000], [1222, 1062], [1150, 1070], [1106, 1060]]), 10, .6, '#2C3F70') + F + stalks + eyes + `<g transform="translate(1131 893) rotate(-15)">${lid}</g>` + clip('M1000,700H1400V969H1000Z', Cl) + front + wave;
}

// ---------- the copper heat lamp over the shelf ----------
export function lamp() {
  const X = 1040, F = new Fig({ contour: 4 }), COP = { fill: '#F0925A', shade: '#99382F', glow: '#FFDDB0', shadeOp: .8, glowOp: .85 };
  const cone = grad([[0, '#FFE39A', .75], [1, '#FFC860', 0]]), li = `${cone.def}<g style="mix-blend-mode:soft-light">${blur(`<path d="M${X - 70},150L${X + 70},150L${X + 190},300L${X - 190},300Z" fill="${cone.fill}"/>`, 12)}</g>` + glow(X, 170, 150, 90, '#FFE9A8', .75);
  F.raw(line([[X + 7, -10], [X + 1, 20], [X, 52]], 7, { taper: [1, 1] }), line([[X + 6, -10], [X, 20], [X - 1, 52]], 2.2, { color: '#8E84A0', taper: [1, 1] }));
  F.part(rrect(X - 14, 46, 28, 24, 7), { fill: '#FFC93C', shade: '#A85F1C', glow: '#FFF3B8', blur: 3, sx: 5, sy: 4, w: 4.6 });
  // underside with the glowing bulb
  F.part(ellipse(X, 142, 84, 17), { fill: '#7A2E2A', w: 5, detail: soft(dab(ellipse(X, 146, 64, 15), '#FFB648', 1), 5) });
  F.raw(cel(ellipse(X, 146, 25, 19), { fill: '#FFF7CE', shade: '#FFB93C', shadeOp: .9, sx: 5, sy: 6, blur: 4, w: 4 }));
  F.part(C([[X - 88, 142, 's'], [X - 78, 112], [X - 48, 78], [X - 18, 66, 's'], [X, 63], [X + 18, 66, 's'], [X + 48, 78], [X + 78, 112], [X + 88, 142, 's'], [X + 50, 130], [X, 126], [X - 50, 130]]), { ...COP, sx: 17, sy: 10, lx: 10, ly: 9, blur: 9, w: 5.5, over: dab(C([[X - 66, 112], [X - 50, 90], [X - 28, 78], [X - 34, 92], [X - 54, 118]]), '#fff', .85) + shine(X - 16, 76, 6, 3.4, -20, .85) + L(`M${X - 80},131Q${X},108 ${X + 80},131`, '#A8432F', 3.2, .85) });
  return li + F + glow(X, 160, 95, 46, '#FFF3C0', .7);
}

// ---------- onions, bottles ----------
export function onions() {
  const F = new Fig({ contour: 4 }), X = 607;
  F.raw(cel(ellipse(X, 82, 7.5), { fill: '#FFC93C', shade: '#A85F1C', sx: 2, sy: 3, blur: 1.5, w: 4 }));
  F.part(tube([[X, 84, 3.5], [X - 5, 100, 4.5], [X + 5, 122, 6], [X - 4, 150, 7], [X + 3, 200, 7], [X, 268, 6]]).d, { fill: '#E4B76F', shade: '#96582A', w: 4, sx: 3, sy: 2, blur: 2, over: [96, 108, 120, 132, 144].map((y, i) => line([[X - 10, y + 7], [X, y], [X + 10, y - 5]], 2.6, { color: '#96582A' })).join('') });
  const onion = (x, y, s, rot, c) => { const o = new Fig({ contour: 5 }), p = c === 'red' ? { fill: '#C9487C', shade: '#6A1846', glow: '#FFB7D0', v: '#8E2458' } : { fill: '#F5AE45', shade: '#B4521C', glow: '#FFE9A6', v: '#C9701F' };
    o.part(tube([[0, -34, 6], [3, -48, 5], [-2, -62, 3]]).d, { fill: '#E4B76F', shade: '#96582A', w: 5, sx: 3, sy: 2, blur: 2 });
    o.part(C([[0, -42, 's'], [18, -30], [36, -8], [34, 18], [12, 33], [-12, 33], [-34, 18], [-36, -8], [-18, -30]]), { ...p, shadeOp: .8, glowOp: .75, sx: 11, sy: 9, blur: 7, w: 6, over: [-1, 0, 1].map(k => line([[k * 4, -38], [k * 22, 0], [k * 9, 32]], 3.4, { color: p.v })).join('') + dab(C([[-26, -4], [-20, -18], [-11, -25], [-14, -12], [-20, 4]]), '#fff', .9) });
    o.raw(line([[-5, 33], [-8, 42]], 3), line([[1, 34], [1, 44]], 3), line([[6, 33], [10, 41]], 3)); return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${o}</g>`; };
  return shadow(C([[X + 6, 140], [X + 44, 180], [X + 48, 290], [X + 14, 322], [X - 16, 290]]), 9, .45, '#7C8DA8') + F + onion(X + 17, 176, .58, -22) + onion(X - 18, 196, .6, 20) + onion(X + 17, 226, .62, -16, 'red') + onion(X - 17, 248, .62, 16) + onion(X + 4, 280, .68, -4);
}
export function bottles() {
  // oil: a tall wobbly bottle with a cork; pepper mill; both stand at the back of the counter on the right
  const F = new Fig({ contour: 4.5 }), X = 1262, Y = 442;
  F.part(C([[X - 15, Y - 176, 'c'], [X + 15, Y - 176, 'c'], [X + 14, Y - 122], [X + 30, Y - 98], [X + 38, Y - 66], [X + 36, Y - 6, 's'], [X, Y + 4], [X - 36, Y - 6, 's'], [X - 38, Y - 66], [X - 30, Y - 98], [X - 14, Y - 122]]), { fill: '#BFE0B8', shade: '#3C8A72', glow: '#F4FFF0', sx: 11, sy: 8, blur: 7,
    detail: dab(`M${X - 50},${Y - 88}Q${X},${Y - 78} ${X + 50},${Y - 90}V${Y + 20}H${X - 50}Z`, '#F7C23B') + dab(ellipse(X, Y - 85, 37, 7), '#FFE58A') + soft(dab(ellipse(X + 16, Y - 14, 24, 18), '#E08A1C', .8), 6), over: dab(C([[X - 27, Y - 72], [X - 19, Y - 98], [X - 12, Y - 104], [X - 17, Y - 70], [X - 18, Y - 22], [X - 27, Y - 24]]), '#fff', .85) + shine(X - 6, Y - 140, 3.4, 18, 0, .85) });
  F.part(rrect(X - 18, Y - 184, 36, 13, 6), { fill: '#D9F0D2', shade: '#3C8A72', w: 4.6, sx: 5, sy: 3, blur: 3 });
  F.part(C([[X - 11, Y - 184, 's'], [X - 13, Y - 206, 's'], [X + 13, Y - 207, 's'], [X + 11, Y - 184, 's']]), { fill: '#E9BC82', shade: '#98582F', w: 4.6, sx: 4, sy: 3, blur: 3 });
  // label with a painted olive sprig (no words)
  F.raw(cel(C([[X - 27, Y - 62, 's'], [X, Y - 57], [X + 28, Y - 62, 's'], [X + 28, Y - 22, 's'], [X, Y - 16], [X - 27, Y - 22, 's']]), { fill: '#FFF7E4', shade: '#D9AE74', sx: 6, sy: 4, blur: 3, w: 3.6, over: line([[X - 15, Y - 32], [X, Y - 38], [X + 16, Y - 48]], 3, { color: '#3E9A3B' }) + [[-8, -45, 30], [4, -30, 40], [12, -39, 20]].map(([a, b, t]) => `<ellipse cx="${X + a}" cy="${Y + b}" rx="7" ry="3.6" transform="rotate(${t} ${X + a} ${Y + b})" fill="#6DBE45"/>`).join('') }));
  // pepper mill
  const M = 1342, N = 466, W = { fill: '#F0705A', shade: '#96243F', glow: '#FFC6B0' };
  F.part(ellipse(M, N - 126, 11), { fill: '#FFC93C', shade: '#A85F1C', glow: '#FFF3B8', sx: 4, sy: 4, blur: 3, w: 4.6 });
  F.part(C([[M - 21, N - 84, 's'], [M - 27, N - 100], [M - 14, N - 117], [M + 14, N - 117], [M + 27, N - 100], [M + 21, N - 84, 's']]), { ...W, sx: 8, sy: 6, blur: 5, over: shine(M - 13, N - 105, 5, 7, 25, .9) });
  F.part(C([[M - 18, N - 85, 'c'], [M + 18, N - 85, 'c'], [M + 14, N - 60], [M + 24, N - 34], [M + 29, N - 4, 's'], [M, N + 4], [M - 29, N - 4, 's'], [M - 24, N - 34], [M - 14, N - 60]]), { ...W, sx: 9, sy: 6, blur: 6, over: dab(C([[M - 15, N - 34], [M - 9, N - 56], [M - 5, N - 58], [M - 9, N - 32], [M - 13, N - 10], [M - 20, N - 11]]), '#fff', .85) + L(`M${M - 28},${N - 14}Q${M},${N - 7} ${M + 28},${N - 14}`, '#96243F', 3.4) });
  F.raw(cel(rrect(M - 19, N - 88, 38, 9, 4), { fill: '#FFC93C', shade: '#A85F1C', sx: 5, sy: 2, blur: 2, w: 3.8 }));
  return shadow(ellipse(X + 22, Y - 2, 56, 14), 8, .7) + shadow(ellipse(M + 20, N - 2, 46, 13), 8, .7) + F;
}

// ---------- spatula ----------
// Blade seen from slightly above, tip up at y -92, neck at (0, 0), handle runs along `spine` from the neck.
export function blade(w = 86, h = 74, o = {}) {
  const d = C([[-w, -h, 's'], [-w * .3, -h - 5], [w * .3, -h - 5], [w, -h, 's'], [w * .97, -h * .45], [w * .82, -12, 's'], [w * .3, 0], [0, 3], [-w * .3, 0], [-w * .82, -12, 's'], [-w * .97, -h * .45]]);
  const slot = x => rpoly([[x * 1.08 - 5, -h * .82], [x * 1.08 + 5, -h * .82], [x * .92 + 5.5, -h * .3], [x * .92 - 5.5, -h * .3]], 5);
  return cel(d, { fill: '#D3DEE8', shade: '#5F7391', shadeOp: .75, glow: '#FFFFFF', glowOp: .9, sx: 12, sy: 9, lx: 8, ly: 6, blur: 7, w: 5.5, detail: dab(`M${-w * .9},${-h * 1.2}L${-w * .5},${-h * 1.2}L${-w * .75},10L${-w * 1.1},10Z`, '#fff', .75), over: [-42, -14, 14, 42].map(x => dab(slot(x * w / 86), o.slot || '#4A2A3A')).join('') + [-42, -14, 14, 42].map(x => L(`M${x * w / 86 * 1.08 + 6.5},${-h * .8}L${x * w / 86 * .92 + 7},${-h * .32}`, '#FFFFFF', 2.4, .9)).join('') });
}
export function spatula() { // at rest: lies on the counter in front of the griddle
  const F = new Fig({ contour: 4 }), st = tube([[720, 916, 6], [752, 909, 6], [790, 916, 6.5]]), ha = tube([[786, 915, 9], [830, 918, 12], [880, 919, 13], [902, 919, 11]]);
  const B = C([[600, 896, 's'], [660, 893], [704, 902, 's'], [722, 915], [704, 929, 's'], [660, 936], [596, 932, 's'], [593, 914]]);
  F.part(B, { fill: '#D3DEE8', shade: '#5F7391', shadeOp: .8, glow: '#fff', sx: 6, sy: 7, blur: 5, over: [[905], [914], [923]].map(([y]) => dab(rrect(626, y - 2.4, 58, 5, 2.5), '#4A3A50')).join('') + L('M606,900Q650,897 690,903', '#fff', 3.6) });
  F.part(st.d, { ...STEEL, sx: 3, sy: 4, blur: 2, w: 4.6 }); F.part(ha.d, { fill: '#FF6B57', shade: '#A8243F', glow: '#FFC6B0', sx: 5, sy: 8, blur: 4, w: 5, over: L('M806,911Q840,908 878,911', '#fff', 4, .85) + dab(ellipse(892, 919, 4), INK) });
  return shadow(C([[604, 926], [740, 920], [905, 926], [912, 940], [740, 938], [606, 946]]), 6, .6) + F;
}
