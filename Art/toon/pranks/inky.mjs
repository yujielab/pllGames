// inky.mjs: the octopus prank. squid(i) pops up, aims, squirts (origin = middle of the ripple). inkball(). splat(kind, stage) with a hand rubbed through it. boom(i) empty comic bursts.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, svg, sample, poly, rng, uid } from '../../lib/toon.mjs';
import { blush } from './gull_parts.mjs';
import { drop } from './sea.mjs';
import { inkShape } from './screen.mjs';
const W = 6.5, lerp = (a, b, t) => a + (b - a) * t, D = Math.PI / 180;
const VIO = { fill: '#35296A', shade: '#0F0826', shadeOp: .95, glow: '#7C68D8', glowOp: .8 };
const puff = (l, w = 8) => l.map(p => line(p, w, { taper: [.1, .1] })).join('');

// ---------- octopus ----------
const O = { fill: '#FF6F5E', shade: '#A82455', shadeOp: .7, glow: '#FFC2A2', glowOp: .85, sx: 20, sy: 20, lx: 14, ly: 14, blur: 14, w: W }, OS = { ...O, sx: 9, sy: 10, lx: 7, ly: 7, blur: 7 };
const suckers = (t, side, a = .3, b = .92, n = 5) => Array.from({ length: n }, (_, i) => { const u = a + (b - a) * i / (n - 1), c = t.at(u), q = c[side], r = 9 - 4.5 * i / (n - 1); return `<ellipse cx="${c.p[0] + (q[0] - c.p[0]) * .5}" cy="${c.p[1] + (q[1] - c.p[1]) * .5}" rx="${r}" ry="${r * .82}" fill="#FFD9C2" stroke="#C23A56" stroke-width="3"/>`; }).join('');
const arm = (F, sp, side) => { const t = tube(sp); F.part(t.d, { ...OS, over: suckers(t, side) }); };
const lids = { lidColor: '#FFA58A', line: 5.6 };
const ringD = [[-262, 16, 's'], [-226, 4], [-190, 16, 's'], [-146, -6], [-104, 8, 's'], [-62, -8], [-20, 12, 's'], [30, -8], [74, 10, 's'], [118, -8], [160, 14, 's'], [206, 0], [264, 14, 's']];
// part: 'all', or 'body' without the water, 'back' and 'front' = the ripple behind and in front of him
export function squid(i = 1, part = 'all') {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 }), k = [.12, 1, -.12][i], up = [26, 0, -22][i], lean = [8, 0, 0][i], cr = '#B32C52', Y = y => y < -186 ? y - up : y;
  const back = new Fig({ contour: 3.8, dx: 1.6, dy: 2.6 }).part(C([[-262, 16, 's'], [-236, -22], [-204, -16, 's'], [-176, -44], [-130, -34, 's'], [-90, -58], [90, -58], [128, -34, 's'], [174, -46], [206, -16, 's'], [238, -24], [264, 14, 's'], [120, 40], [-120, 40]]), { fill: '#FFFDF6', shade: '#7FC8DC', sx: 6, sy: 10, blur: 7, w: W });
  // arms: 0 flung up in joy, 1 one points at the target, 2 braced on the rim
  const A = [[[[-108, 16, 27], [-206, -30, 25], [-250, -130, 22], [-216, -218, 18], [-250, -286, 14], [-288, -276, 9]], [[108, 16, 28], [210, -34, 26], [246, -138, 22], [212, -222, 18], [252, -284, 14], [290, -268, 9]]],
    [[[-128, 16, 27], [-216, -6, 25], [-272, -66, 22], [-266, -140, 18], [-232, -186, 14], [-200, -176, 9]], [[128, 16, 28], [230, -12, 26], [300, -76, 22], [330, -160, 18], [300, -214, 15], [262, -204, 10]]],
    [[[-104, 12, 27], [-186, -44, 26], [-246, -52, 23], [-282, -8, 20], [-300, 40, 17], [-272, 60, 12]], [[104, 12, 28], [190, -48, 26], [250, -52, 23], [284, -6, 20], [300, 42, 17], [270, 62, 12]]]][i];
  if (i < 2) { arm(F, A[0], i ? 'r' : 'r'); arm(F, A[1], i ? 'l' : 'l'); }
  // big round head; the cheeks below are balloons when he aims and hollow otherwise
  const M = k > .5 ? [[100, -196], [144, -186], [196, -154], [214, -102], [194, -52], [146, -26, 's'], [112, -6], [108, 14, 'c']] : i ? [[128, -214 - up], [112, -150], [92, -104], [100, -54], [124, -14], [132, 14, 'c']] : [[152, -236 - up], [140, -168], [112, -112], [102, -62], [116, -16], [128, 14, 'c']], m2 = M.map(([x, y, m]) => [-x * 1.01, y, ...(m ? [m] : [])]).reverse();
  const dome = k > .5 ? [[-96, -222], [-86, -282], [-38, -324], [22, -330], [74, -300], [98, -244]] : i ? [[-126, -282 - up], [-84, -334 - up], [-14, -354 - up], [62, -344 - up], [114, -300 - up], [134, -258 - up]] : [[-146, -296 - up], [-96, -350 - up], [-14, -368 - up], [70, -358 - up], [130, -310 - up], [152, -266 - up]];
  F.part(C([...dome, ...M, ...m2]), { ...O, sx: 22, sy: 24,
    detail: (k > .5 ? soft(`<circle cx="-138" cy="-112" r="58" fill="#FF9478"/><circle cx="132" cy="-114" r="54" fill="#FF9478"/>`, 12) : '') + blush(-lerp(74, 134, Math.max(0, k)), -92, 32, 25, .95) + blush(lerp(74, 128, Math.max(0, k)), -94, 32, 25, .95) + [[62, -288, 11], [80, -258, 7], [40, -306, 6]].map(([x, y, r]) => `<circle cx="${x + lean}" cy="${Y(y)}" r="${r}" fill="#E24A57"/>`).join(''),
    over: (k > .5 ? line([[-68, -236], [-54, -280], [-22, -304]], 16, { color: '#fff', taper: [.5, .4], opacity: .92 }) + shine(8, -312, 10, 6, 6, .92) : line(i ? [[-104, -254 - up], [-90, -300 - up], [-52, -328 - up]] : [[-126, -262 - up], [-112, -308 - up], [-76, -338 - up]], 17, { color: '#fff', taper: [.5, .4], opacity: .92 }) + shine(i ? -18 : -44, i ? -336 - up : -352 - up, 11, 6, 0, .92)) + (k > .5 ? line([[-190, -106], [-184, -140], [-156, -162]], 15, { color: '#fff', taper: [.5, .4], opacity: .95 }) + shine(-134, -168, 8, 5, -10, .95) + line([[122, -162], [144, -162], [164, -150]], 11, { color: '#fff', taper: [.5, .4], opacity: .9 }) : '') });
  if (k > .5) F.raw(line([[-146, -27], [-118, -34], [-98, -50]], 6, { taper: [.9, .1], peak: .1 }), line([[144, -27], [116, -34], [96, -50]], 6, { taper: [.9, .1], peak: .1 }));
  const lipO = { fill: '#D92F55', shade: '#7E1440', glow: '#FF9AA6', sx: 8, sy: 9, lx: 6, ly: 6, blur: 6, w: W };
  let front = '';
  if (i === 0) { // surprise! big grin
    F.raw(eye(-42, -206, 96, 132, { rot: -4, look: [-.1, .35], ...lids, pw: .4, ph: .4 }), eye(54, -208, 96, 132, { rot: 5, look: [-.1, .35], ...lids, pw: .4, ph: .4 }), line([[-104, -306], [-62, -344], [-14, -324]], 19, { taper: [.3, .5] }), line([[34, -328], [82, -348], [122, -308]], 19, { taper: [.5, .3] }));
    F.raw(cel(C([[-86, -122, 's'], [-42, -104], [4, -100], [52, -106], [94, -126, 's'], [78, -66], [42, -32], [2, -24], [-38, -34], [-72, -68]]), { fill: '#6B1D2E', w: W, detail: dab(C([[-96, -130, 'c'], [-40, -104], [4, -100], [50, -106], [104, -134, 'c'], [80, -84], [42, -72], [4, -68], [-34, -72], [-72, -82]]), '#FFFDF6') + line([[-76, -84], [-34, -72], [4, -68], [42, -72], [84, -86]], 5, { taper: [1, 1] }) + `<path d="${C([[-40, 10], [-26, -40], [4, -50], [34, -40], [46, 10]])}" fill="#F0656A" stroke="${INK}" stroke-width="5"/>` }), line([[-100, -134], [-94, -118], [-80, -114]], 6.5, { taper: [.2, .2] }), line([[108, -138], [102, -122], [88, -116]], 6.5, { taper: [.2, .2] }));
  } else if (i === 1) { // one eye shut, taking aim
    F.raw(cel(C([[-40, -242], [-8, -226], [0, -184], [-14, -148], [-40, -138], [-68, -148], [-80, -186], [-72, -226]]), { fill: '#FFA58A', shade: '#C23A56', glow: '#FFD9C2', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }), line([[-78, -184], [-58, -170], [-36, -168], [-14, -174], [-2, -188]], 11, { taper: [.6, .6] }), line([[-84, -170], [-96, -164]], 6), line([[-80, -156], [-92, -146]], 6),
      eye(44, -194, 86, 118, { rot: 5, look: [-.55, .6], lid: .2, lidRot: -10, under: .1, ...lids, pw: .36, ph: .38 }), line([[-98, -252], [-60, -250], [-14, -226]], 20, { taper: [.3, .7], peak: .7 }), line([[14, -256], [62, -292], [108, -280]], 20, { taper: [.7, .3], peak: .3 }));
    F.raw(new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C([[14, -70, 's'], [32, -72, 's'], [34, -50], [42, -32], [34, -14], [18, -14], [12, -32], [16, -50]]), { ...VIO, sx: 3, sy: 3, lx: 3, ly: 3, blur: 2, w: 4, over: shine(20, -30, 3, 6, 10, .95) }).toString());
    F.raw(at(-2, -84, -3, 1, new Fig({ contour: 3.4, dx: 2, dy: 3 }).part(C([[-46, 2, 's'], [-40, -18], [-20, -28], [0, -18, 's'], [20, -29], [40, -18], [46, 2, 's'], [36, 20], [0, 26], [-36, 20]]), { ...lipO, over: line([[-46, 2], [-22, 5], [0, 0], [22, 5], [46, 2]], 7, { taper: [.6, .6] }) + shine(-20, -14, 10, 4.5, -16, .95) + shine(-10, 15, 11, 3.6, 4, .7) }).toString()), line([[-66, -106], [-56, -86], [-62, -64]], 6, { color: cr, taper: [.1, .1] }), line([[60, -108], [52, -88], [58, -66]], 6, { color: cr, taper: [.1, .1] }));
  } else { // everything goes into the shot
    for (const [x, m] of [[-42, 1], [42, -1]]) F.raw(cel(ellipse(x, -170, 40, 44), { fill: '#FFA58A', shade: '#C23A56', glow: '#FFD9C2', sx: 6, sy: 8, lx: 5, ly: 5, blur: 6, w: 5.6 }), line([[x - 30 * m, -196], [x + 16 * m, -170], [x - 30 * m, -146]], 12, { taper: [.4, .4] }));
    F.raw(line([[-96, -244], [-54, -236], [-10, -208]], 20, { taper: [.3, .7], peak: .7 }), line([[12, -208], [58, -238], [100, -246]], 20, { taper: [.7, .3], peak: .3 }), line([[-88, -128], [-66, -104], [-70, -74]], 7, { color: cr, taper: [.1, .1] }), line([[88, -128], [66, -104], [70, -74]], 7, { color: cr, taper: [.1, .1] }));
    const J = new Fig({ contour: 4, dx: 2, dy: 3 }), lip = new Fig({ contour: 3.6, dx: 2, dy: 3 });
    lip.part(C([[-54, -84], [-46, -112], [-20, -124, 's'], [0, -118, 's'], [22, -124, 's'], [48, -110], [56, -82], [44, -56], [0, -46], [-44, -56]]), { ...lipO, over: shine(-26, -108, 12, 5, -18, .95) });
    const jet = [tube([[0, -78, 22], [-10, -26, 30], [-34, 56, 58]]), tube([[-8, -62, 14], [-64, -4, 15], [-128, 52, 26]]), tube([[8, -62, 14], [44, 0, 17], [66, 74, 30]]), tube([[6, -66, 10], [70, -14, 9], [116, 26, 15]])];
    const d = jet.map(t => t.d).join(''); J.raw(cel(ellipse(0, -84, 37, 26), { fill: '#6B1D2E', w: 5 }), `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="17" stroke-linejoin="round"/>`, cel(d, { ...VIO, sx: 11, sy: 12, lx: 8, ly: 8, blur: 7, w: 0, over: line([[-14, -44], [-30, -8], [-58, 36]], 13, { color: '#fff', taper: [.2, .6] }) + shine(-138, 42, 7, 5, -30) + shine(56, 62, 8, 6, -30) + shine(110, 20, 5, 4) + line([[14, -30], [16, 20], [4, 74]], 6, { color: '#A796F5', taper: [.2, .2], opacity: .9 }) }));
    front = String(lip) + J + [[-178, 84, 13], [-92, 112, 11], [112, 94, 13], [158, 48, 9], [24, 126, 9], [-190, 40, 8]].map(([x, y, r]) => cel(ellipse(x, y, r * 1.1, r), { ...VIO, sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 5, over: shine(x - r * .35, y - r * .35, r * .28, r * .2) })).join('');
  }
  if (i === 2) { arm(F, A[0], 'r'); arm(F, A[1], 'l'); }
  const v = [puff([[[-156, -330], [-172, -358]], [[-104, -372], [-110, -402]], [[136, -372], [148, -402]], [[180, -328], [202, -354]]]), puff([[[-126, -286], [-150, -306]], [[-138, -248], [-170, -254]], [[140, -290], [164, -312]], [[-98, -322], [-112, -350]], [[104, -326], [118, -356]], [[148, -252], [180, -260]]]), puff([[[-150, -210], [-184, -226]], [[150, -210], [184, -226]], [[-124, -270], [-150, -298]], [[124, -270], [150, -298]]])][i];
  const ring = new Fig({ contour: 3.8, dx: 1.6, dy: 2.6 }).part(C([...ringD, [246, 34], [204, 40, 's'], [150, 54], [84, 46, 's'], [20, 60], [-60, 48, 's'], [-134, 56], [-196, 40, 's'], [-248, 34]]), { fill: '#35C0CE', shade: '#1B6FA0', shadeOp: .8, glow: '#A6F0EE', sx: 8, sy: 16, blur: 9, w: W,
    detail: `<path d="${C(ringD, false)}" fill="none" stroke="#FFFDF6" stroke-width="30" stroke-linejoin="round"/>`, over: line([[-150, 38], [-100, 34], [-40, 38]], 5, { color: '#B9F6F0' }) + line([[60, 34], [110, 36], [160, 32]], 5, { color: '#B9F6F0' }) });
  const w = [[[-170, -180, 14, -30], [168, -196, 14, 30], [-60, -400, 12, -8], [70, -404, 12, 10], [-318, -190, 11, -40], [322, -180, 11, 40]], [[-300, -220, 11, -30], [214, -300, 11, 24]], []][i].map(a => drop(...a)).join('');
  if (part !== 'all') return part === 'back' ? back : part === 'front' ? ring : F + v + w + front;
  return i === 2 ? back + ring + F + v + front : back + F + ring + v + w + front;
}

// ---------- flying blob, nose to the LEFT, tail to the right ----------
export function inkball() {
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }), o = { ...VIO, sx: 12, sy: 13, lx: 9, ly: 9, blur: 8, w: 0, contour: 8 };
  const d = C([[-92, 4], [-78, -46], [-34, -72], [18, -66], [66, -48], [110, -52], [150, -66, 's'], [160, -52], [124, -30], [104, -16], [150, -10], [204, -18, 's'], [208, -2], [158, 14], [104, 18], [128, 34], [164, 42, 's'], [156, 56], [104, 52], [56, 52], [6, 68], [-42, 62], [-80, 42]]);
  F.part(d, { ...o, over: line([[-66, -8], [-56, -36], [-24, -52]], 17, { color: '#fff', taper: [.6, .5] }) + shine(8, -52, 9, 6, 6, 1) + line([[-40, 46], [-6, 52], [30, 42]], 7, { color: '#A796F5', taper: [.2, .2], opacity: .9 }) + line([[60, -36], [92, -40]], 5, { color: '#A796F5', taper: [.3, .3] }) });
  for (const [x, y, r] of [[196, 34, 12], [232, -40, 9], [190, -70, 7], [250, 10, 6]]) F.part(ellipse(x, y, r * 1.3, r), { ...o, sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, contour: 6, over: shine(x - r * .5, y - r * .35, r * .3, r * .2) });
  return `<path d="${d}" fill="none" stroke="#FFFDF6" stroke-width="22" stroke-linejoin="round" opacity=".85"/>` + F;
}

// ---------- splats: origin = centre, about 620 wide ----------
const KIND = {
  a: { shape: inkShape(1, { arms: 9, drips: 4 }), sw: [[[[-340, 90], [-210, -20], [-50, -50], [110, 0], [260, 120]]], [[[230, -190], [80, -150], [-70, -160], [-210, -210]]], [[[-240, 190], [-90, 130], [60, 160], [210, 230]], [[-330, -70], [-180, -90], [0, -90], [190, -70], [330, -20]]]] },
  b: { shape: inkShape(4, { arms: 10, drips: 3 }), sw: [[[[320, -190], [200, -60], [40, 20], [-130, 30], [-300, -40]]], [[[-240, 160], [-110, 150], [40, 170], [180, 130], [290, 60]]], [[[-300, -170], [-150, -100], [10, -90], [160, -130], [280, -210]], [[-200, 280], [-60, 260], [80, 280], [200, 260]]]] },
  c: { shape: inkShape(14, { arms: 8, drips: 5 }), sw: [[[[-180, -240], [-60, -110], [20, 20], [60, 160], [70, 300]]], [[[-300, -90], [-190, 20], [-120, 130], [-80, 280]]], [[[40, -260], [150, -120], [200, 30], [200, 210]], [[230, -200], [300, -60], [330, 60]]]] },
};
const offset = (pts, k) => { const s = sample(pts, false, 9); return s.map((p, i) => { const a = s[Math.max(0, i - 1)], b = s[Math.min(s.length - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [p[0] - (b[1] - a[1]) / l * k, p[1] + (b[0] - a[0]) / l * k]; }); };
const HW = 132;                                        // width of the wiping hand
export function splat(kind = 'a', stage = 0) {
  const { shape: { d, dr, blobs }, sw } = KIND[kind], c = '#fff', r = rng(kind.charCodeAt(0) * 7), base = VIO;
  const gl = (kind === 'c' && stage > 1 ? '' : line([[-122, -8], [-112, -58], [-70, -92], [-30, -100]], 24, { color: c, taper: [.6, .5] })) + shine(12, -102, 13, 9, 8, 1) + line([[96, 62], [116, 30], [120, -4]], 11, { color: '#A796F5', taper: [.2, .2], opacity: .9 }) + line([[-60, 92], [-20, 104], [30, 100]], 9, { color: '#A796F5', taper: [.2, .2], opacity: .7 }) +
    blobs.map(([x, y, w]) => shine(x - w * .34, y - w * .36, w * .3, w * .2, -30, .95)).join('') + dr.map(([x, l, w]) => shine(x - w * .5, l - w * .3, w * .26, w * .6, 8, .95) + line([[x - w * .3, 116], [x - w * .34, 150]], 5, { color: '#8E7DE6', taper: [.3, .3] })).join('');
  const paint = cel(d, { ...base, sx: 15, sy: 17, lx: 9, ly: 9, blur: 9, w: 0, over: gl });
  const full = `<path d="${d}" fill="none" stroke="#FFFDF6" stroke-width="17" stroke-linejoin="round" opacity=".85"/><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round" transform="translate(1.4 2)"/>` + paint;
  if (!stage) return full;
  const swipes = sw.slice(0, stage).flat(), last = stage === 3;
  // four fingers next to each other, each starts and stops a little earlier or later
  const finger = [], gaps = []; swipes.forEach((p, n) => { const L = sample(p, false, 9).length; [-1.5, -.5, .5, 1.5].forEach((q, j) => { const s = offset(p, q * HW / 4), a = Math.floor([5, 1, 0, 4][j] + r() * 2), b = Math.floor([5, 0, 2, 7][j] + r() * 2); finger.push(poly(s.slice(a, L - b), false)); });
    [-1, -.52, 0, .46, 1].forEach((q, j) => { const s = offset(p, q * HW / 4), m = s.length; for (let u = r() * .15; u < .92;) { const l = .16 + r() * .4, i0 = Math.floor(u * m), i1 = Math.min(m - 1, Math.floor((u + l) * m)); if (i1 - i0 > 3) gaps.push([s.filter((_, i) => i >= i0 && i <= i1 && (i - i0) % 3 === 0), [7, 3, 5, 3.5, 6][j] * (.6 + r() * .8), (.32 + r() * .4) * (last ? .9 : 1)]); u += l + .05 + r() * .16; } }); });
  const st = (w, col, x = '') => finger.map(p => `<path d="${p}" fill="none" stroke="${col}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round"${x}/>`).join(''), w0 = HW / 4 * 1.32, m = uid('wm'), m2 = uid('wm'), m3 = uid('wm'), cp = uid('wc');
  const box = 'maskUnits="userSpaceOnUse" x="-520" y="-520" width="1040" height="1040"', full0 = '<rect x="-520" y="-520" width="1040" height="1040" fill="#fff"/>';
  const streaks = gaps.map(([p, w, op]) => line(p, w, { color: '#2A1F5C', taper: [.1, .05], opacity: +op.toFixed(2) })).join('');
  return `<defs><clipPath id="${cp}"><path d="${d}"/></clipPath><mask id="${m}" ${box}>${full0}${st(w0, '#000')}</mask><mask id="${m2}" ${box}><rect x="-520" y="-520" width="1040" height="1040" fill="#000"/>${st(w0 + 3, '#fff')}</mask></defs>` +
    `<mask id="${m3}" ${box}><rect x="-520" y="-520" width="1040" height="1040" fill="#000"/>${soft(`<path d="${d}" fill="#fff" stroke="#fff" stroke-width="16"/>`, 12)}</mask>` +
    `<g mask="url(#${m2})"><g mask="url(#${m3})"><rect x="-520" y="-520" width="1040" height="1040" fill="#4A3C96" opacity="${[0, .27, .23, .17][stage]}"/>${soft(st(w0 * .4, '#EDE9FF', ' opacity=".16"'), 5)}${streaks}</g></g>` +
    `<g mask="url(#${m})"><g${last ? ' opacity=".93"' : ''}>${full}</g><g clip-path="url(#${cp})">${st(w0 + 20, '#150C36')}${st(w0 + 9, '#7F6CDD', ' opacity=".8"')}</g></g>`;
}

// ---------- empty burst; i = 0, 1, 2 for two, three, four characters: 300, 420, 560 wide ----------
export function boom(i = 1) {
  const [rx0, ry0, n, seed] = [[94, 74, 15, 5], [146, 84, 18, 6], [206, 98, 22, 3]][i];
  const star = (g, s) => { const q = rng(seed + s), o = []; for (let j = 0; j < n * 2; j++) { const a = (j + (j % 2 ? 0 : (q() - .5) * .5)) / (n * 2) * Math.PI * 2 - .4, k = j % 2 ? 0 : 30 + q() * 32; o.push([Math.cos(a) * (rx0 + g + k), Math.sin(a) * (ry0 + g + k * .92)]); }
    return 'M' + o[0].map(v => v.toFixed(1)) + o.map((p, j) => { const e = o[(j + 1) % o.length], c = [(p[0] + e[0]) / 2 * .965, (p[1] + e[1]) / 2 * .965]; return `Q${c.map(v => v.toFixed(1))} ${e.map(v => v.toFixed(1))}`; }).join('') + 'Z'; };
  const F = new Fig({ contour: 3.2, dx: 2, dy: 3.6 }); F.part(star(13, 0), { fill: '#FF6B57', shade: '#C22B45', glow: '#FFB39A', sx: 7, sy: 8, blur: 5, w: 4.8 });
  F.raw(cel(star(-6, 0), { fill: '#FFD23F', shade: '#F79A22', shadeOp: .7, glow: '#FFF7B4', glowOp: .9, sx: 11, sy: 11, lx: 9, ly: 9, blur: 9, w: 3.6, detail: soft(`<ellipse cx="-6" cy="-6" rx="${rx0 * .72}" ry="${ry0 * .6}" fill="#FFF0A0" opacity=".75"/>`, 14) }));
  return at(0, 0, -4, 1, F);
}
export default () => svg(2700, 3000, '<rect width="2700" height="3000" fill="#8FC9D2"/><rect y="1500" width="1300" height="1500" fill="#6B6470"/>', ...[0, 1, 2].map(i => at(420 + i * 720, 520, 0, 1, squid(i))), at(2480, 300, 0, 1, inkball()), ...['a', 'b', 'c'].flatMap((k, j) => [0, 1, 2, 3].map(s => at(340 + s * 670, 960 + j * 640 + 100, 0, .92, splat(k, s)))), ...[0, 1, 2].map(i => at(420 + i * 640, 2860, 0, .9, boom(i))));
