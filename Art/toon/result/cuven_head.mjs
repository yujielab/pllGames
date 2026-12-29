// Cuven the sea dog: head construction. Drawn on a 640 canvas, 3/4 view to the right; pivot (nape) at PIV.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, poly, clip, lightSide } from './toon.mjs';
export const FUR = '#2D3A72', FUR_S = '#12132F', FUR_G = '#7BA0EE', CRM = '#F3EADB', CRM_S = '#C39A86', TAN = '#E8A050', TAN_S = '#B5652A';
export const PAPER = '#FCF1D3', PAPER_S = '#E3C88F', PAPER_D = '#CDAA6B', CORAL = '#FF6B57';
export const PIV = [300, 452];
import { bend } from '../rivals/cuven_head.mjs';
import { rimLight } from '../cuven/rim.mjs';
const lit = d => rimLight(d, 7 * lightSide(), 7.5);   // the crisp light on the sunny side of the fur
// Fur lock on an outline walked clockwise: valley a -> tip t -> valley b. dir 1: the first side is the full, convex one; -1: the second.
export function lock(a, t, b, dir = 1, k = .2) {
  const m = (p, q, s) => [(p[0] + q[0]) / 2 + (q[1] - p[1]) * s, (p[1] + q[1]) / 2 - (q[0] - p[0]) * s];
  return [m(a, t, dir > 0 ? k : -k * .55), [...t.slice(0, 2), 'c'], m(t, b, dir > 0 ? -k * .55 : k), [...b.slice(0, 2), 'c']];
}
export const fur = (o = {}) => ({ fill: FUR, shade: FUR_S, shadeOp: 0.75, glow: FUR_G, glowOp: 0.55, sx: 18, sy: 18, lx: 11, ly: 12, blur: 9, w: 5, ...o });

// ---------- the paper boat. Origin = middle of the hull bottom, about 250 wide ----------
export function paperBoat(F) {
  const P = (...a) => a, L = [-134, -92], R = [136, -100], bl = [-78, 0], br = [82, 0], top = [2, -168];
  const inL = [-58, -58], inR = [60, -60], mid = [2, -40];
  const chart = `<g fill="none" stroke="#7CC6E2" stroke-width="3.2" opacity=".9"><path d="M-150 -40C-90 -70 -40 -10 20 -34S110 -60 150 -40"/><path d="M-150 -18C-90 -48 -40 12 20 -12S110 -38 150 -18"/><path d="M-150 -62C-100 -92 -60 -50 -10 -70"/></g>`;
  const chartP = `<g fill="none" stroke="#7CC6E2" stroke-width="3.2" opacity=".9"><path d="M-50 -120C-24 -140 10 -108 50 -128"/><path d="M-60 -96C-26 -116 10 -84 60 -104"/><path d="M-70 -72C-26 -92 10 -60 70 -80"/></g>`;
  // inner back wall seen between the tips and the peak
  F.part(poly([L, [0, -74], R, br, bl]), { fill: PAPER_D, w: 4.5 });
  // the peak: two flat planes with a sharp crease
  const peak = poly([top, [66, -46], [2, -30], [-64, -46]]);
  F.part(peak, { fill: PAPER, w: 5, detail: chartP + dab(poly([top, [80, -40], [2, -20]]), PAPER_S, .8), over: `<path d="M2 -168V-30" stroke="#B08A4E" stroke-width="3"/>` });
  // front hull: straight folded edges, one crease on each side of the middle
  const hull = poly([L, mid, R, br, bl]);
  F.part(hull, { fill: PAPER, w: 5, detail: dab(poly([mid, R, br, [24, 0]]), PAPER_S, .75) + chart,
    over: `<path d="M${L}L${mid}L${R}" fill="none" stroke="${CORAL}" stroke-width="15"/><path d="M-104 -52L-60 -26L6 -14L62 -30L108 -66" fill="none" stroke="${CORAL}" stroke-width="4.5" stroke-dasharray="2 10" stroke-linecap="round"/>` +
      `<path d="M2 -34L-34 0M2 -34L38 0" stroke="#B08A4E" stroke-width="2.6"/>` });
}

// the same boat after a bath: tips hang, the peak has gone soft, a coral fish looks out as captain
export function soggyBoat(F, fd = 0) {
  F.part(C([[-136, -34], [-90, -70], [0, -66], [92, -72], [138, -36], [82, 0], [-78, 0]]), { fill: PAPER_D, w: 4.5 });
  const peak = C([[-58, -44], [-34, -92], [6, -124], [58, -132], [104, -112, 's'], [92, -92], [66, -84], [64, -44], [2, -30]]);
  F.part(peak, { fill: PAPER, w: 5, detail: `<g fill="none" stroke="#7CC6E2" stroke-width="3.2" opacity=".9"><path d="M-50 -84C-10 -110 30 -70 90 -100"/><path d="M-60 -60C-20 -84 30 -46 80 -72"/></g>` + dab(C([[66, -128], [110, -112], [92, -88], [66, -82], [66, -40], [10, -30], [24, -80]]), PAPER_S, .8), over: line([[58, -128], [30, -96], [8, -40]], 3.4, { color: '#B08A4E', taper: [1, 1] }) });
  FISH(F, fd);
  const hull = C([[-144, -26, 's'], [-104, -58], [-56, -46], [2, -30], [60, -48], [108, -62], [146, -30, 's'], [128, -8], [84, 4, 's'], [0, 6], [-80, 4, 's'], [-126, -4]]);
  F.part(hull, { fill: PAPER, shade: '#B98F55', shadeOp: .6, sx: 10, sy: 10, blur: 6, w: 5, detail: `<g fill="none" stroke="#7CC6E2" stroke-width="3.2" opacity=".9"><path d="M-150 -18C-90 -40 -40 10 20 -12S110 -30 150 -14"/></g>`,
    over: `<path d="${C([[-144, -26], [-104, -58], [-56, -46], [2, -30], [60, -48], [108, -62], [146, -30]], false)}" fill="none" stroke="${CORAL}" stroke-width="15"/><path d="M-110 -30Q-60 -26 6 -8Q62 -22 116 -34" fill="none" stroke="${CORAL}" stroke-width="4.5" stroke-dasharray="2 10" stroke-linecap="round"/>` });
}
let FISH = () => {};
export const setFish = f => { FISH = f; };
export function smile(kind) {
  if (kind === 'wet') return line([[296, 452], [318, 432], [352, 424], [392, 430], [432, 432], [476, 414], [504, 384]], 9.5, { taper: [.3, .5] }) + line([[490, 370], [508, 380], [512, 402]], 7, { taper: [.2, .2] }) + line([[372, 468], [404, 460], [434, 464]], 4.5, { color: '#A97C6C' });
  if (kind === 'surprised') {
    const m = C([[404, 392], [446, 404], [462, 440], [444, 484], [400, 500], [358, 482], [346, 438], [364, 402]]);
    return cel(m, { fill: '#6B1D2E', w: 5, detail: dab(C([[350, 520], [366, 476], [402, 466], [440, 480], [450, 520]]), '#F4747C') + dab(C([[340, 380], [402, 376], [466, 384], [456, 416], [404, 422], [352, 416]]), '#FFFDF6') + line([[350, 416], [404, 423], [456, 416]], 3, { taper: [1, 1] }) });
  }
  if (kind === 'sly') {
    const m = C([[262, 428, 'c'], [340, 446], [430, 430], [520, 356, 'c'], [514, 402], [470, 444], [404, 462], [330, 456]]);
    return cel(m, { fill: '#FFFDF6', w: 5, over: dab(C([[330, 470], [400, 450], [470, 428], [530, 380], [530, 480], [400, 500]]), '#D9CFC6', .5) }) +
      line([[266, 404], [254, 422], [258, 444]], 7, { taper: [0.2, 0.2] }) + line([[504, 336], [523, 348], [525, 372]], 7, { taper: [0.2, 0.2] });
  }
  const top = [[236, 378, 'c'], [292, 418], [352, 430], [408, 414], [462, 410], [530, 350, 'c']];
  const m = C([...top, [524, 418], [476, 482], [400, 506], [324, 490], [264, 440]]);
  return cel(m, { fill: '#6B1D2E', w: 5, detail:
      cel(C([[300, 540], [316, 474], [364, 452], [400, 462], [440, 446], [484, 456], [500, 520], [400, 560]]), { fill: '#F4747C', shade: '#C23A57', w: 0, sx: 8, sy: 8, blur: 6, over: line([[402, 466], [398, 488], [392, 510]], 5, { color: '#CF4A62' }) }) +
      dab(C([[226, 368, 'c'], [292, 410], [352, 424], [408, 408], [462, 404], [540, 340, 'c'], [528, 384], [470, 434], [408, 440], [352, 454], [284, 436]]), '#FFFDF6') + line([[256, 414], [290, 438], [352, 454], [408, 440], [470, 433], [524, 386]], 3, { taper: [1, 1] }) }) +
    line([[242, 354], [230, 372], [234, 394]], 7, { taper: [0.2, 0.2] }) + line([[514, 330], [533, 342], [535, 366]], 7, { taper: [0.2, 0.2] });
}

// act: ear [near, far] degrees, hat { x, y, rot }, blink, look, brow dy, fish degrees: small changes for the frames of a loop
export function headFig(mood = 'happy', { ear: [eN, eF] = [0, 0], hat: hd = {}, blink, look, brow: bd = 0, fish: fd = 0 } = {}) {
  const F = new Fig({ contour: 4 }), sur = mood === 'surprised', sly = mood === 'sly', joy = mood === 'joy', wet = mood === 'wet';
  // far ear
  F.part(C(bend(wet ? [[418, 112], [470, 112], [520, 156], [546, 230], [556, 310], [552, 386, 'c'], [538, 330], [534, 300, 'c'], [526, 340], [516, 374, 'c'], [506, 320], [494, 270, 'c'], [470, 240], [446, 200]] : sur ? [[420, 118], [462, 66], [520, 44], [574, 64], [604, 116, 'c'], ...lock([604, 116], [610, 160], [578, 142], 1), ...lock([578, 142], [568, 184], [540, 150], 1), [500, 164], [456, 200]] : [[418, 112], [474, 108], [526, 150], [554, 214], [552, 250, 'c'], ...lock([552, 250], [532, 284], [518, 254], 1), ...lock([518, 254], [492, 276], [484, 240], 1), [446, 200]], [430, 140], eF, 160)), fur({ fill: '#25305F', glowOp: .3 }));
  // skull and cheek ruff
  const skull = C([[300, 58], [392, 78], [456, 156], [474, 250], [474, 330], [452, 420], [390, 480], [316, 500], [276, 490, 'c'],
    ...lock([276, 490], [218, 540], [212, 484], -1), ...lock([212, 484], [140, 522], [156, 444], -1), ...lock([156, 444], [82, 456], [126, 374], -1), [122, 310], [128, 220], [156, 134], [218, 76]]);
  F.part(skull, fur({ over: soft(`<ellipse cx="220" cy="200" rx="46" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + lit(skull) + line([[196, 412], [196, 438], [180, 462]], 5, { color: FUR_S, opacity: .85 }) + line([[234, 446], [238, 468], [228, 490]], 5, { color: FUR_S, opacity: .85 }) }));
  // muzzle, one big soft bean with the chin
  const chinY = sur ? 4 : sly || wet ? -22 : 0;
  const muz = C([[214, 366], [226, 312], [284, 284], [350, 268], [420, 250], [490, 268], [538, 308], [550, 356], [534, 424], [492, 496 + chinY], [402, 536 + chinY], [312, 516 + chinY], [246, 450]]);
  F.part(muz, { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5,
    over: soft(`<ellipse cx="262" cy="362" rx="32" ry="24" fill="#F2705A" opacity=".5"/><ellipse cx="520" cy="322" rx="22" ry="20" fill="#F2705A" opacity=".4"/>`, 9) });
  const X = [smile(mood)];
  if (!sur && !sly && !wet) X.push(line([[374, 522], [402, 527], [430, 521]], 4, { color: '#A97C6C' }));
  X.push(line([[412, 330], [413, 370], [sly ? 404 : 409, sur ? 376 : sly ? 428 : wet ? 424 : 412]], 4.5, { taper: [1, .5] }));
  // eyes
  const L = sly ? { look: [.75, .1], lid: .4, lidRot: 6 } : sur ? { look: [.45, .05], pw: .32, ph: .34 } : { look: [.45, .1], pw: .54, ph: .58 };
  const ew = sur ? 1.1 : 1;
  const lidEye = (cx, cy, w, h, rot, shut) => { const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]);
    return `<g transform="translate(${cx} ${cy}) rotate(${rot})">` + cel(e, { fill: '#5D78CB', shade: '#1F2A62', shadeOp: .6, glow: '#B9CEFF', glowOp: .8, sx: 8, sy: 8, lx: 7, ly: 8, blur: 6, w: 5, over: shut ? line([[-w * .46, h * .1], [-w * .2, h * .26], [w * .1, h * .27], [w * .46, h * .06]], 11, { taper: [.5, .5] }) : line([[-w * .42, h * .27], [-w * .3, h * .02], [0, -h * .12], [w * .3, h * .02], [w * .42, h * .27]], 13, { taper: [.35, .35], peak: .5 }) }) + `</g>`; };
  if (joy) X.push(lidEye(312, 220, 86, 126, -4), lidEye(399, 212, 74, 116, 3));
  else if (wet) X.push(lidEye(399, 212, 74, 116, 3, 1), blink ? lidEye(312, 216, 90, 134, -4, 1) : eye(312, 216, 90, 134, { rot: -4, lidColor: '#4C66B8', line: 5, look: look || [.9, .1], pw: .54, ph: .52, lid: .3, lidRot: 5 }));
  else X.push(eye(312, 218, 84 * ew, 132 * ew, { rot: -4, lidColor: FUR, line: 5, ...L }), eye(398, 210, 74 * ew, 122 * ew, { rot: 3, lidColor: FUR, line: 5, ...L, ...(sly ? { lid: .3, lidRot: -6 } : {}) }));
  // nose
  X.push(cel(C([[414, 258], [456, 264], [472, 290], [452, 322], [414, 336], [376, 324], [356, 294], [372, 266]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: shine(392, 282, 15, 8, -16) }));
  // tan brow spots
  const br = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y + bd}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-36, 12], [-26, -12], [4, -20], [34, -4], [36, 10], [14, 8], [-12, 12], [-26, 22]]), { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 4 }) + `</g>`;
  if (sly) X.push(br(292, 154, 12, 1), br(414, 122, -4, .95)); else if (sur) X.push(br(278, 126, -14, .95), br(426, 116, 12, .9)); else if (wet) X.push(br(284, 142, 12, 1.05), br(424, 118, 4, .92)); else if (joy) X.push(br(276, 122, -20, 1.05), br(430, 112, 20, .96)); else X.push(br(282, 134, -12, 1), br(424, 126, 14, .92));
  F.raw(...X);
  // forehead curl, hanging out from under the hat
  const curl = tube([sur ? [346, 80, 9] : [340, 66, 13], [364, 98, 15], [371, 126, 13], [350, 147, 9.5], [329, 134, 6], [335, 115, 2]], { cap0: .9 });
  F.part(curl.d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, contour: 0, w: 4.5 }));
  // hat, then the fur wave that swells beside it and the forehead curl
  const H = new Fig({ contour: 4 }); (wet ? soggyBoat : paperBoat)(H, fd);
  const h0 = wet ? { x: 366, y: 84, rot: 10, s: 1.2 } : sur ? { x: 392, y: -26, rot: 17, s: 1.1 } : { x: 372, y: 86, rot: 12, s: 1.1 };
  F.sub(H, { x: h0.x + (hd.x || 0), y: h0.y + (hd.y || 0), rot: h0.rot + (hd.rot || 0), s: h0.s });
  if (sur) F.raw(...[[[354, 32], [350, 0]], [[398, 42], [402, 10]], [[442, 62], [454, 32]]].map(p => line(p, 8, { taper: [.6, .6] })));
  // two flicks of spray at the back of the wave; after a bath it hangs smooth
  const spray = wet ? [[146, 62], [204, 6], [268, 2]] : [[130, 122, 'c'], ...lock([130, 122], [84, 104], [134, 84], 1, .24), ...lock([134, 84], [96, 12], [194, 14], 1, .24), [252, 0]];
  const wave = C([...(sur ? [[176, 170, 'c'], [142, 152]] : wet ? [[150, 220, 'c'], [128, 150]] : [[150, 220, 'c'], [128, 164]]), ...spray, [wet ? 310 : 304, wet ? 36 : 30], [314, 92, 'c'], [290, 78], [268, 90], [248, 110], [222, 130], [190, sur ? 150 : 190, 'c']]);
  F.part(wave, fur({ glowOp: .75, sx: 10, sy: 12, over: lit(wave) + line(wet ? [[176, 118], [186, 64], [226, 30], [270, 30]] : [[182, 114], [192, 68], [230, 40], [272, 38]], 10, { color: '#A9C2FF', opacity: .85 }) + (wet ? line([[212, 110], [224, 78], [258, 58]], 6, { color: '#A9C2FF', opacity: .5 }) : '') }));
  // near ear
  if (wet) {
    const far2 = C(bend([[214, 108], [160, 110], [112, 160], [84, 250], [70, 350], [62, 420], [66, 494, 'c'], [84, 446], [92, 420, 'c'], [98, 470], [116, 530, 'c'], [122, 470], [122, 424, 'c'], [140, 456], [162, 500, 'c'], [160, 440], [158, 384, 'c'], [176, 330], [190, 250], [214, 180]], [205, 140], eN, 320));
    F.part(far2, fur({ over: lit(far2) + line(bend([[176, 170], [136, 250], [116, 350]], [205, 140], eN, 320), 9, { color: FUR_G, opacity: .6 }) + line(bend([[166, 230], [146, 300], [142, 380]], [205, 140], eN, 320), 6, { color: FUR_G, opacity: .4 }) + line(bend([[96, 330], [90, 390], [90, 420]], [205, 140], eN, 320), 5, { color: FUR_S, opacity: .8 }) }));
    return F;
  }
  const EARTIP = [[46, 360, 'c'], ...lock([46, 360], [54, 412], [84, 384], -1).slice(0), ...lock([84, 384], [104, 430], [126, 388], -1), ...lock([126, 388], [160, 414], [174, 360], -1)];
  const near = C(bend(sur ? [[214, 112], [160, 62], [84, 40], [20, 66], [-20, 128, 'c'], ...lock([-20, 128], [-34, 178], [6, 160], -1), ...lock([6, 160], [4, 206], [46, 172], -1), ...lock([46, 172], [62, 212], [92, 172], -1), [140, 190], [200, 206]] :
    [[216, 108], [166, 108], [110, 156], [72, 244], [52, 330], ...EARTIP, [184, 300], [190, 240], [214, 180]], [205, 140], eN));
  F.part(near, fur({ over: lit(near) + line(bend(sur ? [[170, 112], [104, 78], [44, 96]] : [[176, 170], [132, 240], [112, 320]], [205, 140], eN), 9, { color: FUR_G, opacity: .45 }) }));
  return F;
}
