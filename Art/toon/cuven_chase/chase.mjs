// Cuven running flat out to the right after the gull.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at } from '../../lib/toon.mjs';
import { fur, lock, paperBoat, FUR_S, FUR_G, PIV, CORAL } from './head.mjs';
import { growSleeve } from './sleeves.mjs';
import { roarFig } from './heads2.mjs';
const NAVY = '#17355E', APR = '#FFF1D4', APR_S = '#D9A873', YEL = '#FFC93C', YEL_S = '#D97A17', GLV = '#FFFDF6', GLV_S = '#A9B4DC', SHIRT_S = '#8C97C8';
const TR = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 12, blur: 7, w: 5 };
const CUFF = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 4.5, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3 };
const gl = (o = {}) => ({ fill: GLV, shade: GLV_S, shadeOp: .75, sx: 8, sy: 10, blur: 6, w: 5, ...o });
const DART = '#6F79AC';

export function boot(F, x, y, rot, s = 1, sole = false) {
  const B = new Fig({ contour: 4 });
  B.part(C([[-46, -132], [46, -132], [48, -84], [84, -84], [138, -62], [152, -26], [140, -2, 's'], [-46, -2, 's'], [-58, -24], [-46, -70]]), { fill: YEL, shade: YEL_S, shadeOp: .7, glow: '#FFF3B0', glowOp: .9, sx: 14, sy: 16, lx: 9, ly: 10, blur: 8, w: 5.5,
    detail: sole ? '' : dab(poly([[-80, -16], [170, -16], [170, 20], [-80, 20]]), '#F09A22'),
    over: (sole ? '' : `<path d="M-70 -17H170" stroke="${INK}" stroke-width="3.5"/>`) + line([[46, -86], [34, -74], [18, -70]], 4, { color: '#B5630F' }) + shine(98, -62, 20, 8, 18) + shine(-28, -92, 5, 20, 2, .7) });
  if (sole) { // the underside swings into view: a fat rubber sole with bold treads
    const d = C([[-60, -12], [-30, -30], [20, -26], [70, -36], [126, -36], [156, -8], [140, 24], [84, 34], [28, 20], [-26, 24], [-56, 10]]);
    B.part(d, { fill: '#F09A22', shade: '#B4560F', shadeOp: .7, sx: 8, sy: 8, blur: 5, w: 5.5, glow: '#FFD27A', glowOp: .8, lx: 5, ly: 5,
      over: [[-34, -14, -32, 10], [-10, -18, -8, 12], [56, -20, 54, 14], [82, -24, 80, 20], [108, -24, 106, 18], [131, -18, 129, 8]].map(q => `<path d="M${q[0]} ${q[1]}Q${q[0] + 9} ${(q[1] + q[3]) / 2} ${q[2]} ${q[3]}" stroke="#A44E10" stroke-width="8" fill="none" stroke-linecap="round"/>`).join('') });
  }
  B.part(C([[-54, -146], [0, -152], [54, -146], [56, -120], [0, -114], [-56, -120]]), { fill: '#FFDB6B', shade: YEL_S, shadeOp: .6, sx: 8, sy: 8, blur: 5, w: 5 });
  F.sub(B, { x, y, rot, s });
}
function spatula(F, x, y, rot, s = 1) {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, 50, 11], [0, -122, 10]]).d, { fill: CORAL, shade: '#B72F33', glow: '#FFB3A2', sx: 5, sy: 4, lx: 4, ly: 3, blur: 3, w: 5 });
  S.part(tube([[0, -118, 6], [0, -206, 6]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  S.part(C([[-28, -196, 's'], [28, -196, 's'], [46, -218], [56, -326, 's'], [-56, -326, 's'], [-46, -218]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 12, sy: 10, blur: 0, shadeOp: .6, w: 5.5,
    over: [-24, 0, 24].map(q => `<rect x="${q - 6}" y="-298" width="12" height="58" rx="6" fill="${INK}"/>`).join('') });
  F.sub(S, { x, y, rot, s });
}
// striped sleeve with a rolled cuff for the far arm
function sleeve(F, spine, r = 14) {
  const t = tube(spine, { cap0: .28, cap1: .2 }), e = t.at(.97), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
  F.part(t.d, { fill: '#E9EAF6', shade: SHIRT_S, shadeOp: .7, w: 4.5, sx: -2, sy: 15, blur: 7, detail: [[.3, .45], [.66, .82]].map(([a, b]) => dab(t.band(a, b, 12), NAVY)).join('') });
  F.part(tube([[...e.l, r], [...m, r + 2], [...e.r, r]]).d, CUFF);
}
// fist round a handle: wrist below at (0, 62), three fingers curl down over the handle, thumb locks them from below
function fist(F, x, y, rot, s, tool) {
  const H = new Fig({ contour: 4 });
  H.part(tube([[-34, 66, 17], [0, 74, 21], [34, 66, 17]]).d, gl({ sx: 5, sy: 6, blur: 4 }));
  H.part(C([[-58, -20], [-40, -50], [0, -58], [46, -50], [68, -16], [62, 26], [34, 58], [-26, 58], [-54, 24]]), gl());
  F.sub(H, { x, y, rot, s });
  spatula(F, x, y, tool, s);
  const K = new Fig({ contour: 4 });
  for (const q of [[[42, -44, 19], [50, -12, 21], [44, 20, 19]], [[4, -54, 20], [10, -16, 22], [6, 22, 20]], [[-34, -48, 19], [-30, -14, 21], [-32, 18, 19]]]) K.part(tube(q).d, gl({ sx: 6, sy: 7, blur: 4 }));
  K.part(tube([[60, 34, 17], [24, 44, 20], [-20, 36, 19]]).d, gl({ sx: 5, sy: 7, blur: 4 }));
  F.sub(K, { x, y, rot, s });
}
// wide open grabbing hand; wrist at the origin, reaching to +x, back of the glove towards us
function grab(F, x, y, rot, s) {
  const H = new Fig({ contour: 4 }), f = q => H.part(tube(q, { cap0: 0 }).d, gl({ sx: 6, sy: 9, blur: 5 }));
  f([[70, 34, 24], [104, 78, 24], [152, 96, 24]]);                       // thumb
  f([[92, -40, 20], [136, -92, 23], [196, -104, 22]]);
  f([[108, -14, 20], [172, -42, 23], [236, -30, 23]]);
  f([[104, 16, 20], [168, 14, 23], [222, 42, 22]]);
  const palm = [[2, -26], [30, -48], [74, -60], [112, -44], [126, -10], [122, 24], [96, 50], [60, 56], [26, 42], [0, 26]];
  H.edge(C(palm));
  H.raw(cel(C(palm), { fill: GLV, w: 0, detail: soft(`<path d="${C([[0, 30], [26, 46], [60, 58], [96, 52]], false)}" fill="none" stroke="${GLV_S}" stroke-width="16" opacity=".75"/>`, 5) }), `<g fill="none" stroke="${INK}" stroke-width="5" stroke-linecap="round"><path d="${C([[2, -26], [30, -48], [76, -60]], false)}"/><path d="${C([[0, 26], [26, 42], [50, 54]], false)}"/></g>`,
    line([[117, -41], [105, -35], [93, -35]], 5, { taper: [1, .1], peak: .1 }), line([[124, -6], [112, -4], [98, -8]], 5, { taper: [1, .1], peak: .1 }), line([[105, 45], [97, 35], [93, 23]], 5, { taper: [1, .1], peak: .1 }),
    ...[[[40, -24], [66, -32], [90, -30]], [[42, -4], [70, -6], [94, -6]], [[40, 16], [62, 18], [82, 14]]].map(q => line(q, 5, { color: DART, taper: [.2, .2] })));
  F.sub(H, { x, y, rot, s });
}
const drop = (x, y, rot, s) => at(x, y, rot, s, `<path d="${C([[0, -34, 'c'], [12, -8], [17, 10], [0, 26], [-17, 10], [-12, -8]])}" fill="${INK}" stroke="${INK}" stroke-width="8" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(C([[0, -34, 'c'], [12, -8], [17, 10], [0, 26], [-17, 10], [-12, -8]]), { fill: '#8FDCF7', shade: '#3B9FD6', glow: '#fff', sx: 5, sy: 5, lx: 3, ly: 3, blur: 3, w: 4.5, over: shine(-6, 8, 3.5, 7, 10) }));

// gouache dust: no ink, a warm shadow side and a few loose brush curls
export function dust(x, y, s, flip = 1) {
  const lobes = [[-88, -20, 34], [-46, -50, 46], [12, -62, 54], [66, -38, 42], [104, -14, 28], [0, -22, 60], [-50, -10, 36], [54, -10, 38]], c = (k, dx, dy) => lobes.map(([a, b, r]) => `<circle cx="${a + dx}" cy="${b + dy}" r="${r * k}"/>`).join('');
  return `<g transform="translate(${x} ${y}) scale(${s * flip} ${s})"><g fill="#D3A878">${c(1.06, 3, 5)}</g><g fill="#FFF6E2">${c(1, 0, 0)}</g>` +
    soft(`<g fill="#E9C79A">${[[96, 0, 22], [40, 6, 34], [-20, 12, 34], [-74, 2, 22]].map(q => `<ellipse cx="${q[0]}" cy="${q[1]}" rx="${q[2] * 1.4}" ry="${q[2] * .6}"/>`).join('')}</g>`, 7) +
    line([[-60, -28], [-78, -44], [-62, -72], [-34, -68], [-30, -46]], 7, { color: '#D3A878', taper: [.1, .4] }) + line([[14, -40], [0, -66], [20, -92], [48, -80], [44, -56]], 7, { color: '#D3A878', taper: [.1, .4] }) + line([[74, -20], [66, -38], [82, -52], [96, -42]], 6, { color: '#D3A878', taper: [.1, .4] }) + `</g>`;
}
export const BODY = [[96, -520], [20, -532], [-70, -506], [-160, -444], [-226, -368], [-236, -296], [-196, -230], [-110, -196], [-10, -206], [90, -262], [176, -344], [206, -430], [170, -496]];

export function chase({ fx = true } = {}) {
  const F = new Fig({ contour: 4.5 });
  // far leg, kicked out behind, sole up
  F.part(tube([[-190, -262, 76], [-300, -196, 60], [-404, -178, 45]]).d, { ...TR, fill: '#1F3D70' });
  boot(F, -512, -206, 104, .95, true);
  // tail
  F.part(C([[-200, -400], [-280, -404], [-350, -440], [-410, -486, 'c'], ...lock([-410, -486], [-486, -530], [-460, -474], 1, .16), ...lock([-460, -474], [-566, -486], [-510, -434], 1, .16), ...lock([-510, -434], [-592, -404], [-500, -386], 1, .16), ...lock([-500, -386], [-540, -334], [-430, -344], 1, .16), [-350, -330], [-280, -300], [-220, -290]]),
    fur({ over: line([[-250, -356], [-340, -384], [-420, -424], [-490, -446]], 10, { color: FUR_G, opacity: .45 }) + line([[-300, -330], [-380, -358], [-440, -372]], 5, { color: FUR_S, opacity: .7 }) }));
  // far arm and the grabbing hand
  F.part(tube([[170, -370, 44], [262, -338, 40], [350, -356, 38], [394, -404, 36]]).d, fur({ sx: 9, sy: 12 }));
  sleeve(F, [[120, -384, 50], [200, -350, 54], [262, -334, 47]], 13);
  F.part(tube([[362, -430, 17], [388, -410, 21], [412, -386, 17]]).d, gl({ sx: 6, sy: 6, blur: 4 }));
  grab(F, 390, -418, -22, 1.1);
  // seat and near leg, heel first
  F.part(C([[-160, -430], [-240, -390], [-282, -320], [-272, -240], [-210, -186], [-110, -170], [-20, -220], [-60, -400]]), TR);
  F.part(tube([[-110, -252, 84], [10, -222, 72], [130, -186, 56], [214, -112, 43]]).d, TR);
  boot(F, 300, -22, -44, .95);
  // shirt
  const body = C(BODY), st = [];
  for (let i = 0; i < 11; i++) { const o = -330 + i * 47; st.push(`<path d="M${o} -160Q${o + 46} 0 ${o} 160" stroke="${NAVY}" stroke-width="19" fill="none"/>`); }
  F.part(body, { fill: GLV, shade: SHIRT_S, shadeOp: .7, sx: 16, sy: 22, blur: 13, w: 5.5, detail: `<g transform="translate(-10 -360) rotate(-36)">${st.join('')}</g>` });
  // apron skirt, flapping back over the thigh
  F.part(C([[-160, -348, 'c'], [-110, -290], [-60, -240, 'c'], [20, -222], [90, -236, 'c'], [98, -190], [66, -124, 'c'], [-20, -122], [-80, -92], [-150, -84], [-210, -120], [-270, -118], [-332, -150, 'c'], [-262, -200], [-214, -270]]), { fill: APR, shade: APR_S, shadeOp: .65, glow: '#fff', glowOp: .7, sx: 14, sy: 16, blur: 10, w: 5.5,
    over: line([[66, -142], [-10, -142], [-80, -112], [-150, -104], [-210, -138], [-268, -138], [-310, -154]], 3, { color: '#C9955C', taper: [1, 1] }) + line([[-140, -290], [-180, -220], [-236, -172]], 6, { color: '#C9955C' }) + line([[-100, -240], [-126, -180], [-160, -140]], 6, { color: '#C9955C' }) });
  F.raw(`<g transform="translate(-10 -166) rotate(6) scale(.66)">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 6.5,
    over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="11" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`);
  // bib on the leaning chest
  F.part(C([[120, -470, 'c'], [160, -450], [196, -440, 'c'], [160, -352], [84, -284], [10, -232], [-70, -210, 'c'], [-104, -250], [-156, -322, 'c'], [-60, -312], [40, -354], [100, -416]]), { fill: APR, shade: APR_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 14, sy: 18, blur: 11, w: 5.5, over: line([[-136, -314], [-58, -298], [44, -340], [112, -408]], 3, { color: '#C9955C', taper: [1, 1] }) + line([[-66, -236], [-38, -264], [2, -280]], 6, { color: '#C9955C' }) + line([[6, -226], [36, -254], [76, -272]], 6, { color: '#C9955C' }) });
  // waist tie, bow and streaming strings
  for (const q of [[[-176, -350, 10], [-250, -356, 9], [-320, -330, 9], [-390, -340, 9], [-452, -312, 8]], [[-176, -346, 10], [-240, -322, 9], [-300, -286, 9], [-362, -286, 9], [-410, -256, 8]]]) F.part(tube(q).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 5, blur: 3, w: 4.5, contour: 3 });
  F.part(tube([[-172, -348, 11], [-138, -280, 13], [-76, -228, 14], [4, -212, 13], [78, -238, 10]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 4.5 });
  // near arm with the spatula, swung high behind
  const arm = tube([[-110, -496, 41], [-200, -512, 39], [-292, -524, 37], [-352, -572, 35], [-364, -624, 33]]).d;
  F.part(arm, fur({ sx: 8, sy: 12 }));
  growSleeve(F, [[40, -430, 74], [-20, -462, 66], [-80, -486, 60], [-146, -506, 52]], arm, fur({ sx: 8, sy: 12 }), { top: .1, low: .35, bands: [[0, .1], [.3, .4], [.58, .68], [.85, .95]] });
  fist(F, -352, -668, 8, 1.02, -45);
  // head, hat, drops
  const HD = new Fig().sub(roarFig(), { x: -PIV[0], y: -PIV[1] });
  F.sub(HD, { x: 140, y: -452, rot: -4, s: .74 });
  const H = new Fig({ contour: 4 }); paperBoat(H); F.sub(H, { x: -190, y: -806, rot: -26, s: .84 });
  let pre = '', post = '';
  if (fx) {
    pre = [[-440, -640, 170], [-420, -560, 110], [-470, -296, 130], [-330, -935, 150]].filter(q => q[2]).map(([x, y, l]) => line([[x - l, y], [x - l / 2, y - 1], [x, y]], 7, { taper: [0, .4], peak: .8 })).join('') + dust(-580, -10, .36) + dust(-430, -14, .82) + dust(-270, -8, .55, -1);
    post = drop(-60, -590, -84, .9) + drop(40, -905, -66, 1) + drop(-40, -930, -74, .7);
  }
  return g({ s: .92 }, pre, F.toString(), post);
}
export const chaseShadow = () => soft(`<ellipse cx="60" cy="0" rx="300" ry="22" fill="#17355E" opacity=".34"/>`, 8);
export default () => svg(1500, 1150, `<rect width="1500" height="1150" fill="#BFE8EA"/>`, g({ x: 750, y: 1050 }, chaseShadow(), chase()));
