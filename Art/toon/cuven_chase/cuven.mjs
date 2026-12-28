// Cuven, version "sea dog": a big shaggy Newfoundland. World units: feet on y = 0, up is negative, about 1000 tall, facing right.
//   cuven()          full-body hero pose, markup without background
//   cuvenShadow()    its contact shadow, to be placed first with the same transform
//   cuvenHead(mood)  'happy' | 'surprised' | 'sly'; about 420 tall, origin in the middle of the head
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g } from '../../lib/toon.mjs';
import { growSleeve } from './sleeves.mjs';
import { chase, chaseShadow } from './chase.mjs';
import { takeFig } from './heads2.mjs';
import { paperBoat, headFig, fur, lock, FUR, FUR_S, FUR_G, CRM, CRM_S, PAPER, CORAL, PIV } from './head.mjs';
export const NAVY = '#17355E', APR = '#FFF1D4', APR_S = '#D9A873', YEL = '#FFC93C', YEL_S = '#D97A17', GLV = '#FFFDF6', GLV_S = '#A9B4DC';
export const glove = (o = {}) => ({ fill: GLV, shade: GLV_S, shadeOp: .75, sx: 9, sy: 11, blur: 6, w: 5, ...o });

export function boot(F, x, y, rot, s = 1) {
  const B = new Fig({ contour: 4 });
  B.part(C([[-46, -132], [46, -132], [48, -84], [84, -84], [138, -62], [152, -26], [140, -2, 's'], [-46, -2, 's'], [-58, -24], [-46, -70]]), { fill: YEL, shade: YEL_S, shadeOp: .7, glow: '#FFF3B0', glowOp: .9, sx: 14, sy: 16, lx: 9, ly: 10, blur: 8, w: 5.5,
    detail: dab(poly([[-80, -16], [170, -16], [170, 20], [-80, 20]]), '#F09A22'),
    over: `<path d="M-70 -17H170" stroke="${INK}" stroke-width="3.5"/>` + line([[46, -86], [34, -74], [18, -70]], 4, { color: '#B5630F' }) + shine(98, -62, 20, 8, 18) + shine(-28, -92, 5, 20, 2, .7) });
  B.part(C([[-54, -146], [0, -152], [54, -146], [56, -120], [0, -114], [-56, -120]]), { fill: '#FFDB6B', shade: YEL_S, shadeOp: .6, sx: 8, sy: 8, blur: 5, w: 5 });
  F.sub(B, { x, y, rot, s });
}

export function burger(F, x, y, rot, s) {
  const B = new Fig({ contour: 4 });
  B.part(C([[-88, -30, 's'], [88, -30, 's'], [84, -8], [60, 4], [-60, 4], [-84, -8]]), { fill: '#EDA04A', shade: '#B55A1E', sx: 8, sy: 10, blur: 5, w: 5 });
  B.part(C([[-94, -52], [0, -58], [94, -52], [100, -38], [92, -24], [0, -20], [-92, -24], [-100, -38]]), { fill: '#8A4527', shade: '#4A1D14', glow: '#C77645', sx: 8, sy: 8, blur: 5, w: 5 });
  B.part(C([[-98, -68, 's'], [98, -68, 's'], [94, -50], [66, -44], [42, -14], [20, -40], [-8, -42], [-36, -24], [-60, -42], [-90, -48]]), { fill: '#FFC22E', shade: '#E98A14', glow: '#FFEA94', sx: 6, sy: 6, lx: 5, ly: 5, blur: 4, w: 4.5 });
  B.part(C([[-88, -84, 's'], [0, -88], [88, -84, 's'], [91, -72], [82, -64], [0, -62], [-82, -64], [-91, -72]]), { fill: '#F2503F', shade: '#B3252B', w: 4.5, sx: 5, sy: 5, blur: 4 });
  const let_ = [[-100, -88]]; for (let i = 0; i <= 8; i++) let_.push([100 - i * 25, i % 2 ? -80 : -66 - (i % 4 ? 5 : 0)]);
  B.part(C([[-96, -92], [0, -98], [96, -92], ...let_.slice(1)]), { fill: '#7BCB49', shade: '#3C8A2C', glow: '#C5F08A', sx: 5, sy: 6, lx: 4, ly: 5, blur: 4, w: 4.5 });
  const seeds = [[-46, -132, -30], [-14, -152, -8], [26, -148, 14], [54, -128, 34], [4, -124, 6], [-66, -110, -40]];
  B.part(C([[-96, -96], [-88, -138], [-46, -168], [0, -174], [48, -167], [90, -136], [96, -96], [84, -86], [0, -82], [-84, -86]]), { fill: '#F5A94C', shade: '#BF5E1C', shadeOp: .7, glow: '#FFE0A0', glowOp: .8, sx: 16, sy: 18, lx: 12, ly: 12, blur: 9, w: 5.5,
    over: seeds.map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="5.5" transform="rotate(${r} ${a} ${b})" fill="#FFF3CF" stroke="#B86420" stroke-width="2"/>`).join('') + shine(-58, -138, 6, 15, 42, .85) });
  F.sub(B, { x, y, rot, s });
}

// open palm-up glove with the burger on it. Origin = wrist, the arm arrives from the lower left.
export function palm(F, x, y, rot, s) {
  const H = new Fig({ contour: 4 }), fin = sp => tube(sp, { cap0: 0 }).d, gl = glove();
  H.part(fin([[106, -58, 19], [168, -74, 21], [206, -116, 21]]), gl);
  H.part(fin([[108, -44, 19], [180, -52, 22], [230, -88, 22]]), gl);
  burger(H, 62, -58, 4, .95);
  // palm and near finger are one shape
  H.part(C([[-33, -16], [-30, -46, 's'], [-4, -60], [60, -58], [118, -50], [160, -48], [198, -72], [226, -84], [242, -66], [232, -38], [196, -10], [150, 4], [100, 16], [50, 22], [6, 14]]), { ...gl, sx: 8, sy: 12 });
  H.raw(line([[84, -14], [110, -8], [138, -12]], 4, { color: '#8F98C4' }));
  // thumb hugs the bun; its base melts into the palm
  const thumb = [[-10, -12], [-33, -20], [-40, -50], [-46, -88], [-38, -124], [-14, -136], [4, -122], [2, -92], [14, -66], [44, -46]];
  H.edge(C(thumb));
  H.raw(`<path d="${C([...thumb, [30, -20]])}" fill="${GLV}"/>`, soft(`<path d="${C([[-2, -118], [-8, -90], [6, -62], [36, -46]], false)}" fill="none" stroke="${GLV_S}" stroke-width="7" opacity=".7"/>`, 3), `<path d="${C([[-33, -20], [-40, -50], [-46, -88], [-38, -124], [-14, -136], [4, -122], [2, -92], [14, -66], [44, -46]], false)}" fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"/>`);
  F.sub(H, { x, y, rot, s });
}

export function spatula(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, 0, 11], [0, -90, 10]]).d, { fill: CORAL, shade: '#B72F33', glow: '#FFB3A2', sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, w: 5 });
  S.part(tube([[0, -86, 6], [0, -236, 6]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  S.part(C([[-28, -226, 's'], [28, -226, 's'], [46, -248], [56, -356, 's'], [-56, -356, 's'], [-46, -248]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 12, sy: 10, blur: 0, shadeOp: .6, w: 5.5,
    over: [-24, 0, 24].map(q => `<rect x="${q - 6}" y="-328" width="12" height="58" rx="6" fill="${INK}"/>`).join('') });
  F.sub(S, { x, y, rot, s });
}

// short striped sleeve with a rolled navy cuff, stripes wrap around the tube
export function sleeve(F, spine, cuffR = 15) {
  const t = tube(spine, { cap0: .28, cap1: .2 }), e = t.at(.97);
  const m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
  F.part(t.d, { fill: GLV, shade: '#8C97C8', shadeOp: .7, w: 4.5, sx: -2, sy: 15, blur: 7, detail: [[.1, .27], [.5, .67]].map(([a, b]) => dab(t.band(a, b, 12), NAVY)).join('') });
  F.part(tube([[...e.l, cuffR], [...m, cuffR + 2], [...e.r, cuffR]]).d, { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 4.5, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3 });
}

const lean = (deg, px, py, up) => { const a = deg * Math.PI / 180, c = Math.cos(a), q = Math.sin(a); return { x: px - px * c + py * q, y: up + py - px * q - py * c, rot: deg }; };
export function cuven() {
  const G = new Fig({ contour: 4.5 }), UP = -34, BOW = lean(5.5, -60, -250 , -34), F0 = () => new Fig({ contour: 4.5 }); let F = F0(), TR = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 8, blur: 7, w: 5 };
  spatula(F, -186, -300, -44, 1);
  // tail: a big feathered plume that carries on the line of the back
  F.part(C([[-110, -170], [-180, -132], [-240, -112, 'c'], ...lock([-240, -112], [-336, -78], [-306, -122], 1, .14), ...lock([-306, -122], [-416, -118], [-376, -158], 1, .16), ...lock([-376, -158], [-474, -198], [-424, -222], 1, .16),
    ...lock([-424, -222], [-498, -300], [-442, -300], 1, .16), [-478, -340], [-470, -396, 'c'], [-430, -362], [-384, -296], [-318, -240], [-230, -240], [-150, -290]]),
    fur({ over: line([[-180, -196], [-290, -172], [-390, -230], [-444, -350]], 10, { color: FUR_G, opacity: .45 }) + line([[-250, -140], [-320, -142], [-366, -168]], 5, { color: FUR_S, opacity: .7 }) }));
  G.sub(F, { y: UP }); F = F0();
  F = G;
  // front leg, heel down and toe up
  F.part(tube([[40, -250, 70], [112, -186, 54], [146, -104, 41]]).d, TR);
  boot(F, 168, -8, -20, .9);
  F = F0();
  // arm that presents the burger
  F.part(tube([[140, -480, 40], [214, -396, 37], [292, -368, 35], [354, -402, 33], [384, -458, 32]]).d, fur({ sx: 9, sy: 12 }));
  F.part(tube([[357, -472, 17], [383, -455, 20], [408, -438, 17]]).d, glove({ sx: 6, sy: 6, blur: 4 }));
  palm(F, 392, -476, -9, 1);
  sleeve(F, [[110, -510, 50], [180, -478, 52], [230, -428, 48]]);
  // near arm, hand behind the back
  const arm = tube([[-110, -500, 40], [-220, -478, 39], [-300, -416, 38], [-278, -334, 36], [-170, -284, 33]]).d, armPaint = fur({ sx: 10, sy: 12, over: line([[-290, -350], [-312, -404], [-280, -450]], 7, { color: FUR_G, opacity: .4 }) });
  F.part(arm, armPaint);
  G.sub(F, BOW); F = F0();
  F = G;
  // near leg and seat
  F.part(tube([[-96, -260, 78], [-108, -186, 60], [-104, -108, 43]]).d, TR);
  boot(F, -100, 0, 0, .92);
  F = F0();
  F.part(C([[-206, -340], [-216, -270], [-186, -200], [-110, -170], [10, -176], [110, -220], [160, -320]]), TR);
  // barrel body in the striped tee
  const body = C([[0, -600], [120, -606], [196, -530], [218, -430], [190, -330], [70, -280], [-80, -296], [-196, -350], [-202, -420], [-156, -480], [-66, -556]]);
  const st = []; for (let i = 0; i < 9; i++) { const y = -640 + i * 46; st.push(`<path d="M-300 ${y - 26}Q-150 ${y + 34} 20 ${y + 40}T320 ${y - 10}" stroke="${NAVY}" stroke-width="19" fill="none"/>`); }
  F.part(body, { fill: GLV, shade: '#8C97C8', shadeOp: .7, sx: 24, sy: 16, blur: 13, w: 5.5, detail: `<g transform="rotate(9 0 -440)">${st.join('')}</g>` });
  // near sleeve grows out of the shoulder: its root runs from the neck to the armpit as one of the navy stripes; the arm comes out of the open cuff and goes behind the back again
  growSleeve(F, [[-58, -526, 66, 86], [-92, -536, 63, 76], [-138, -526, 58, 62], [-196, -488, 49]], arm, armPaint, { top: 0, low: .2, bands: [[0, .11], [.31, .42], [.6, .7], [.86, .95]],
    fold: [[-84, -454], [-62, -451], [-34, -466]], keep: [[-222, -540], [-420, -640], [-420, -300], [-222, -300], [-222, -402], [-186, -440]] });
  // apron: straps, skirt with a swing, bib, waist tie
  for (const sp of [[[34, -520, 11], [6, -560, 11], [0, -610, 11]], [[172, -520, 10], [174, -560, 10], [152, -600, 10]]]) F.part(tube(sp).d, { fill: APR, shade: APR_S, w: 4.5, contour: 0 });
  F.part(C([[-162, -316, 'c'], [-20, -290], [90, -290], [196, -330, 'c'], [222, -270], [262, -200, 'c'], [214, -184], [150, -166], [60, -150], [-40, -152], [-130, -172], [-184, -196, 'c'], [-172, -262]]), { fill: APR, shade: APR_S, shadeOp: .65, glow: '#fff', glowOp: .7, sx: 20, sy: 14, blur: 12, w: 5.5,
    over: line([[-166, -212], [-40, -172], [60, -170], [236, -210]], 3, { color: '#C9955C', taper: [1, 1] }) + line([[-112, -280], [-124, -240], [-128, -204]], 6, { color: '#C9955C' }) + line([[172, -300], [180, -250], [204, -212]], 6, { color: '#C9955C' }) });
  F.part(C([[26, -526, 'c'], [106, -510], [180, -532, 'c'], [194, -430], [176, -328, 'c'], [90, -276], [-30, -276], [-134, -300, 'c'], [-60, -372], [0, -446]]), { fill: APR, shade: APR_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 14, blur: 12, w: 5.5,
    over: line([[30, -508], [104, -493], [178, -512]], 3, { color: '#C9955C', taper: [1, 1] }) });
  F.part(tube([[-204, -346, 10], [-120, -296, 13], [30, -274, 13], [140, -300, 12], [204, -340, 10]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 4.5 });
  // pocket with paper-boat patch
  F.raw(`<g transform="translate(54 -226) rotate(-2) scale(.84)">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
    over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`);
  // head
  F.sub(new Fig().sub(headFig('happy'), { x: -PIV[0], y: -PIV[1] }), { x: 78, y: -590, rot: 9, s: .74 });
  G.sub(F, BOW);
  return G.toString();
}
export const cuvenShadow = () => soft(`<ellipse cx="50" cy="0" rx="270" ry="24" fill="#17355E" opacity=".38"/><ellipse cx="-330" cy="4" rx="100" ry="12" fill="#17355E" opacity=".16"/>`, 7);
export const cuvenHead = (mood = 'happy') => g({ s: .69 }, new Fig().sub(headFig(mood), { x: -300, y: -230 }).toString());
// the cartoon take: head about 480 tall, origin in the middle of the head; hat, sweat and ink burst around it
export function cuvenTake() {
  const F = new Fig(), H = new Fig({ contour: 4 }); paperBoat(H);
  F.sub(takeFig(), { x: -330, y: -330 }).sub(H, { x: 26, y: -640, rot: 14, s: 1.05 });
  const b = [[186, 340, 130], [168, 360, 80], [203, 360, 90], [150, 350, 130], [-6, 320, 130], [12, 330, 80], [-22, 350, 90], [30, 330, 130], [218, 410, 120], [-37, 400, 120]].map(([a, d, l]) => { const c = Math.cos(a * Math.PI / 180), q = Math.sin(a * Math.PI / 180); return line([[c * d, q * d], [c * (d + l / 2), q * (d + l / 2)], [c * (d + l), q * (d + l)]], 17, { taper: [.03, .03], peak: .62 }); }).join('');
  return g({ s: .6 }, b, F.toString());
}
export { chase, chaseShadow };
export default () => svg(1900, 1200, `<rect width="1900" height="1200" fill="#BFE8EA"/>`, g({ x: 640, y: 1090, s: 1.02 }, chaseShadow(), chase()),
  g({ x: 1545, y: 430, s: .8 }, cuvenTake()), g({ x: 1520, y: 1165, s: .52 }, cuvenShadow(), cuven()));
