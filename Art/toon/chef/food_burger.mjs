// (copy of resul./food_parts.mjs) burger.mjs: heroBurger() about 620 wide, burger(size) a simplified one. Origin: bottom centre of the heel.
import { BUN, LEAF, TOM, CHZ, SAU, MEAT, INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, rng, front, rim, hole, seeds, ruffle, svg, TAU, arcPts, pol } from './food_parts.mjs';

export function heroBurger() {
  const F = new Fig({ contour: 4 });
  // ---- heel
  const heel = C([[-250, -128], [-274, -92], [-264, -44], [-212, -12], [-110, -2], [0, 2], [110, -2], [210, -16], [262, -50], [272, -96], [250, -128]]);
  const crumb = C([...arcPts(0, -98, 276, 60, Math.PI, 0, 14), [276, -140, 'c'], [-276, -140, 'c']]);
  F.part(heel, { fill: BUN.f, shade: BUN.s, glow: BUN.g, sx: 18, sy: 22, blur: 12, lx: 12, ly: 10, w: 5,
    detail: soft(`<path d="M-280 -60Q0 40 280 -60V20H-280Z" fill="${BUN.crown}" opacity=".55"/>`, 9) + dab(crumb, BUN.crumb) +
      `<path d="M-276 -98A276 60 0 0 0 276 -98" fill="none" stroke="${BUN.toast}" stroke-width="7"/>` +
      Array.from({ length: 15 }, (_, i) => { const x = -238 + i * 34, y = front(276, 60, -108)(x); return `<ellipse cx="${x}" cy="${y - (i * 7 % 5)}" rx="${4 + i % 3}" ry="2.6" fill="#E9B568"/>`; }).join(''),
    over: line([[-232, -52], [-196, -30], [-140, -18]], 11, { color: '#FFF3C8', taper: [0.4, 0.3], opacity: 0.9 }) + shine(-116, -14, 7, 4.5, 8) });
  // ---- sauce oozing over the heel
  const ooze = C([[-150, -110, 'c'], [-160, -62], [-140, -34], [-116, -42], [-104, -56], [-60, -50], [-10, -46], [60, -46], [116, -46], [136, -26], [154, -10], [174, -18], [178, -44], [206, -58], [222, -76], [226, -120, 'c']]);
  F.part(ooze, { fill: SAU.f, shade: SAU.s, glow: SAU.g, sx: 5, sy: 7, blur: 4, lx: 5, ly: 5, w: 4.5, contour: 0, over: shine(-146, -52, 4.5, 9, 6) + shine(148, -28, 4.5, 9, -4) });
  // ---- patty: crisp lace first, then the thick body
  const lace = rim({ cy: -112, rx: 300, ry: 53, n: 46, amp: 11, seed: 21, drop: 7, irr: 1.1 });
  const lip = front(300, 53, -112), holes = [[-268, 5, .8], [-226, 7, .45], [-122, 7.5, .15], [-84, 4.5, 0], [-44, 7, 0], [108, 7.5, -.1], [146, 4.5, -.2], [250, 6.5, -.6]].map(([x, r, a]) => [x, lip(x) - 6, r, r * 0.5, a]);
  F.part(C(lace) + holes.map(h => hole(...h)).join(''), { fill: '#C46C2C', shade: '#6A2A14', shadeOp: 0.85, glow: '#FFB45E', glowOp: 0.7, sx: 2, sy: 4, lx: 3, ly: 4, blur: 2.6, w: 3.6, contour: 0,
    over: [[-206, 7, 20], [-158, 5, 12], [-10, 6, 0], [80, 7, -3], [186, 6, -16], [222, 4, -22]].map(([x, r, a]) => shine(x, lip(x) - 5, r, 2.4, a, 0.9)).join('') });
  const meat = C([[-292, -206], [-308, -168], [-296, -128], [-264, -110, 's'], [-234, -94], [-194, -97, 's'], [-158, -82], [-112, -88, 's'], [-62, -76], [-14, -83, 's'], [40, -75], [92, -85, 's'], [142, -80], [186, -95, 's'], [224, -93], [260, -112, 's'], [296, -128], [309, -168], [292, -208], [0, -236]]);
  F.part(meat, { fill: MEAT.f, shade: MEAT.s, shadeOp: 0.75, glow: MEAT.g, glowOp: 0.75, sx: 16, sy: 24, blur: 9, lx: 9, ly: 9, w: 5,
    detail: soft(`<path d="M-320 -140Q-160 -84 0 -84T320 -140V-40H-320Z" fill="${MEAT.dk}" opacity=".85"/>`, 9) + crust([[-276, -140, 15, 8, .5], [-218, -116, 20, 9, .3], [-150, -104, 13, 7, .1], [-92, -96, 20, 9, .1], [-26, -92, 14, 8, 0], [28, -100, 11, 6, 0], [82, -92, 20, 9, 0], [152, -102, 16, 8, -.1], [214, -114, 20, 9, -.3], [272, -138, 13, 8, -.6]]),
    over: line([[-296, -164], [-290, -140], [-272, -126]], 9, { color: '#FFD9A8', taper: [0.4, 0.2], opacity: 0.95 }) + shine(-252, -128, 10, 5, 24, 0.95) + line([[-138, -128], [-104, -122], [-64, -118]], 7, { color: '#FFE3BE', taper: [0.3, 0.2] }) + shine(-44, -115, 5, 3.6, 4, 0.95) + shine(-92, -98, 7, 3.4, 4, 0.8) + line([[92, -116], [124, -118], [150, -122]], 7, { color: '#FFE3BE', taper: [0.3, 0.2], opacity: 0.9 }) + shine(166, -125, 4.5, 3.4, -8, 0.9) + shine(124, -100, 7, 3.4, -5, 0.65) + shine(254, -132, 9, 4, -24, 0.6) });
  // ---- cheese with three lazy tongues
  const cheese = C([[-300, -236, 'c'], [-314, -200], [-300, -174], [-262, -158], [-226, -146], [-216, -118], [-210, -78], [-190, -58], [-166, -70], [-158, -104], [-146, -134], [-108, -140], [-62, -134], [-14, -126], [10, -98], [16, -44], [40, -16], [68, -30], [74, -74], [84, -112], [112, -130], [156, -138], [182, -128], [190, -102], [206, -86], [226, -98], [232, -130], [258, -156], [300, -176], [314, -204], [300, -240, 'c']]);
  F.part(cheese, { fill: CHZ.f, shade: CHZ.s, shadeOp: 0.75, glow: CHZ.g, glowOp: 0.8, sx: 9, sy: 13, blur: 6, lx: 8, ly: 8, w: 5,
    over: soft(`<path d="M-320 -240Q-160 -150 0 -150T320 -240V-280H-320Z" fill="#E87A12" opacity=".75"/>`, 7) + line([[-198, -128], [-200, -100], [-194, -80]], 10, { color: '#fff', taper: [0.4, 0.5] }) + shine(-188, -68, 5, 5, 0) + line([[30, -98], [32, -66], [38, -42]], 11, { color: '#fff', taper: [0.4, 0.5] }) + shine(46, -29, 5.5, 5.5, 0) + line([[203, -124], [205, -110], [209, -102]], 8, { color: '#fff', taper: [0.5, 0.5] }) + line([[-130, -128], [-96, -130], [-60, -124]], 6, { color: '#fff', taper: [0.3, 0.2], opacity: 0.9 }) });
  // ---- lettuce: a dark leaf behind, a fresh one in front
  const back = ruffle({ cy: -226, rx: 304, ry: 56, seed: 3, top: 60, w: 4.5, fill: '#4FA63C', shade: '#1F6B36', glow: '#8FD04A', folds: false,
    lobes: [[188, 164, 24, 2], [164, 143, 28, 3], [143, 124, 26, 3], [124, 103, 28, 3], [103, 86, 26, 3], [86, 66, 28, 3], [66, 48, 26, 3], [48, 28, 28, 3], [28, 6, 26, 2], [6, -8, 20, 1]] });
  const lett = ruffle({ cy: -240, rx: 300, ry: 54, seed: 5, top: 66, w: 5,
    lobes: [[191, 168, 24, 2], [168, 144, 36, 3], [144, 131, 20, 2], [131, 101, 44, 4], [101, 87, 22, 2], [87, 58, 42, 4], [58, 44, 22, 2], [44, 20, 38, 3], [20, -10, 24, 2]] });
  F.edge(back.d).edge(lett.d).raw(back.art, lett.art);
  // ---- tomato slices
  const slice = (cx, cy, rx, ry, th, art = '') => {
    const rimD = C([[cx - rx, cy], [cx - rx - 2, cy + th * 0.5], [cx - rx * 0.92, cy + th + ry * 0.32], [cx - rx * 0.6, cy + th + ry * 0.78], [cx, cy + th + ry], [cx + rx * 0.6, cy + th + ry * 0.78], [cx + rx * 0.92, cy + th + ry * 0.32], [cx + rx + 2, cy + th * 0.5], [cx + rx, cy], [cx, cy - ry]]);
    F.part(rimD, { fill: TOM.f, shade: TOM.s, shadeOp: 0.7, glow: TOM.g, sx: 9, sy: 9, blur: 5, lx: 6, ly: 5, w: 5, contour: 0,
      over: dab(ellipse(cx, cy - 1, rx - 1, ry), '#FF7F62') + art + `<path d="M${cx - rx} ${cy}A${rx} ${ry} 0 0 0 ${cx + rx} ${cy}" fill="none" stroke="#FFC4A4" stroke-width="4"/>` +
        line([[cx - rx + 9, cy + th * 0.55 + 4], [cx - rx * 0.78, cy + th * 0.5 + ry * 0.55], [cx - rx * 0.45, cy + th * 0.5 + ry * 0.86]], 7, { color: '#fff', taper: [0.3, 0.3] }) + shine(cx - rx * 0.28, cy + th * 0.5 + ry * 0.95, 5, 3.5, 6) });
  };
  slice(-172, -304, 130, 38, 24); slice(176, -304, 128, 38, 24, dab(C([[196, -334], [236, -330], [274, -316], [280, -304], [256, -300], [214, -308], [190, -320]]), '#E9463C') + dab(C([[262, -292], [240, -286], [206, -278], [186, -282], [200, -294], [236, -298]]), '#E9463C') + [[232, -318, 20], [252, -309, 30], [214, -322, 10], [226, -288, -14]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="6" ry="3" transform="rotate(${r} ${x} ${y})" fill="#FFE09A"/>`).join('')); slice(4, -294, 138, 38, 25);
  // ---- crown, a touch tilted
  const G = new Fig({ contour: 4 });
  const sauce = C([[-262, -300, 'c'], [-250, -268], [-216, -252], [-170, -246], [-140, -228], [-128, -206], [-108, -204], [-98, -224], [-86, -242], [-30, -236], [60, -236], [130, -240], [150, -218], [166, -212], [180, -226], [190, -248], [232, -260], [262, -300, 'c']]);
  G.part(sauce, { fill: SAU.f, shade: SAU.s, glow: SAU.g, glowOp: 0.7, sx: 5, sy: 8, blur: 4, lx: 5, ly: 5, w: 4.5, contour: 0, over: line([[-126, -238], [-122, -224], [-116, -214]], 7, { color: '#fff', taper: [0.4, 0.5] }) + line([[156, -238], [159, -228], [164, -221]], 6, { color: '#fff', taper: [0.4, 0.5] }) });
  const bun = C([[-290, -326], [-282, -392], [-236, -464], [-140, -516], [-6, -534], [130, -518], [230, -466], [280, -392], [290, -324], [264, -282], [168, -254], [0, -244], [-168, -254], [-264, -282]]);
  const list = [[95, 82, 20], [42, 68, 10], [140, 66, -20], [90, 60, 30], [55, 47, -25], [118, 46, 12], [12, 44, 10], [84, 38, -10], [30, 30, 20], [58, 25, 25], [112, 24, -22], [138, 27, 20], [84, 14, 30], [38, 8, -20], [136, 6, 10], [62, 0, 12], [108, 0, -15], [14, 12, 15]];
  G.part(bun, { fill: BUN.f, shade: BUN.s, shadeOp: 0.7, glow: BUN.g, glowOp: 0.75, sx: 30, sy: 26, blur: 17, lx: 16, ly: 14, w: 5.5,
    detail: soft(`<ellipse cx="30" cy="-480" rx="250" ry="104" fill="${BUN.crown}" opacity=".7"/>`, 30),
    over: soft(`<path d="M-310 -312Q-190 -268 0 -264Q160 -266 250 -296L300 -240H-310Z" fill="#FFDD8E"/>`, 8) + seeds(list, { a: 268, b: 226, y0: -318, t: 0.36, L: 18, W: 11 }) +
      dab(C([[-256, -366], [-238, -416], [-190, -458], [-160, -468], [-158, -448], [-202, -414], [-226, -368], [-232, -342], [-250, -340]]), '#fff', 0.94) + shine(-126, -484, 16, 8, -20, 0.94) });
  F.sub(G, { rot: -3.2, x: -6, y: -38 });
  return F.toString();
}
export function crust(list, color = '#42181A') { return list.map(([x, y, rx, ry, r = 0], i) => { const q = rng(i * 7 + 3), n = 8; return dab(C(Array.from({ length: n }, (_, k) => { const a = k / n * TAU, m = 0.75 + q() * 0.5, X = Math.cos(a) * rx * m, Y = Math.sin(a) * ry * m; return [x + X * Math.cos(r) - Y * Math.sin(r), y + X * Math.sin(r) + Y * Math.cos(r)]; })), color, 0.75); }).join(''); }

// Small burger: same recipe, few big shapes, line weight set for the final size (still about 3 px at 140 wide).
export function burger(size = 140) {
  const k = size / 300, w = Math.max(3, Math.min(5.5, size * 0.02)) / k, F = new Fig({ contour: w * 0.62, dx: w * 0.25, dy: w * 0.4 }), B = 4;
  F.part(C([[-122, -72], [-136, -48], [-124, -18], [-86, -3], [0, 0], [86, -3], [124, -18], [136, -48], [122, -72]]), { fill: BUN.f, shade: BUN.s, shadeOp: 0.7, glow: BUN.g, sx: 9, sy: 13, blur: 6, w, over: line([[-112, -30], [-92, -17], [-64, -11]], 8, { color: '#FFF3C8', taper: [0.4, 0.3] }) });
  F.part(C([[-146, -98], [-152, -74], [-138, -52, 's'], [-116, -38], [-92, -43, 's'], [-66, -29], [-36, -35, 's'], [-6, -25], [28, -34, 's'], [62, -28], [90, -42, 's'], [118, -38], [138, -53, 's'], [152, -74], [146, -98]]), { fill: MEAT.f, shade: MEAT.s, shadeOp: 0.75, glow: MEAT.g, glowOp: 0.8, sx: 8, sy: 12, blur: 5, lx: 5, ly: 5, w, over: shine(-128, -66, 7, 4, 28) + shine(-20, -46, 8, 4, 2, 0.85) + shine(104, -56, 6, 3.5, -16, 0.7) });
  F.part(C([[-146, -112, 'c'], [-150, -92], [-112, -76], [-104, -50], [-88, -32], [-70, -46], [-64, -68], [-20, -66], [22, -64], [34, -34], [52, -12], [70, -32], [76, -66], [112, -74], [150, -92], [146, -112, 'c']]), { fill: CHZ.f, shade: CHZ.s, shadeOp: 0.7, glow: CHZ.g, glowOp: 0.8, sx: 5, sy: 7, blur: 4, lx: 5, ly: 5, w, over: line([[-93, -70], [-93, -56], [-89, -46]], 9, { color: '#fff', taper: [0.5, 0.5] }) + line([[44, -56], [47, -40], [52, -28]], 9, { color: '#fff', taper: [0.5, 0.5] }) });
  const L = ruffle({ cy: -116, rx: 144, ry: 27, top: 34, w, cr: 3.4, fw: w * 0.62, seed: 5, folds: false, lobes: [[190, 160, 16, 2], [160, 126, 22, 3], [126, 104, 13, 1], [104, 64, 25, 3], [64, 42, 14, 1], [42, 12, 22, 3], [12, -10, 15, 1]] });
  F.edge(L.d).raw(L.art, line([[-62, -92], [-60, -104], [-56, -118]], w * 0.9, { taper: [1, 0.1], peak: 0.02 }), line([[66, -92], [64, -104], [58, -118]], w * 0.9, { taper: [1, 0.1], peak: 0.02 }), line([[-108, -106], [-94, -98], [-84, -95]], 6, { color: '#F6FFD2', taper: [0.3, 0.3] }), line([[-28, -90], [-10, -84], [6, -83]], 6, { color: '#F6FFD2', taper: [0.3, 0.3] }));
  F.part(C([[-134, -146], [-136, -130], [-112, -118], [-60, -110], [0, -108], [60, -110], [112, -118], [136, -130], [134, -146]]), { fill: TOM.f, shade: TOM.s, glow: TOM.g, sx: 6, sy: 6, blur: 3, lx: 4, ly: 4, w, over: line([[-118, -128], [-92, -120], [-62, -116]], 6, { color: '#fff', taper: [0.3, 0.3] }) });
  const G = new Fig({ contour: w * 0.62, dx: w * 0.25, dy: w * 0.4 });
  G.part(C([[-138, -166], [-133, -204], [-104, -240], [-58, -260], [0, -266], [60, -258], [106, -238], [133, -202], [138, -166], [122, -144], [70, -133], [0, -130], [-70, -133], [-122, -144]]), { fill: BUN.f, shade: BUN.s, shadeOp: 0.7, glow: BUN.g, glowOp: 0.8, sx: 14, sy: 13, blur: 8, lx: 8, ly: 8, w, detail: soft(`<ellipse cx="14" cy="-240" rx="118" ry="50" fill="${BUN.crown}" opacity=".7"/>`, 14), over: soft('<path d="M-150 -156Q0 -132 150 -156V-120H-150Z" fill="#FFDD8E"/>', 5) +
    seeds([[88, 74, 20], [30, 58, -10], [132, 54, 10], [78, 40, -15], [34, 24, 25], [118, 22, -12], [72, 6, 15]], { a: 130, b: 112, y0: -162, t: 0.36, L: 13, W: 8.4, w: 3 }) +
    line([[-120, -178], [-112, -208], [-86, -232]], 15, { color: '#fff', taper: [0.7, 0.6] }) + shine(-58, -246, 8, 5, -18, 0.95) }), 0;
  F.sub(G, { rot: -3, x: -2, y: -4 });
  return `<g transform="scale(${k})">${F}</g>`;
}
