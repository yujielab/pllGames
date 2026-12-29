// The two rivals behind their order windows, and their portraits.
//   windowChef(who, mood, { water })   who 'keel' | 'cuven', mood 'cook' | 'gloat' | 'soaked' | 'cheer'; origin on the ledge line, middle; about 300 x 330
//   portrait(who, mood)                mood 'calm' | 'happy' | 'panic' | 'angry'; about 260 tall, origin = centre of the porthole it belongs to
//   porthole(cx, cy, r, who, mood)     the portrait in a brass porthole, hat and ears pop out over the upper rim
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, at, put, turn, bold, sw } from './ink.mjs';
import { cuvenHeadFig, PIV, fur as cfur } from './cuven_head.mjs';
import { keelHeadFig, fur as kfur, navy, cream, gold, STR } from './keel_head.mjs';
import { fist, pump, openHand, ledgeHand, pointYou, openTube, fused, union, GLOVE } from './hands.mjs';
import { rimLight, elbow } from '../cuven/rim.mjs';
import { spatula, spatulaToss, ladle, ladleToss, patty, drop, juice, sea, TEAL, TEAL_S, TEAL_G, CORAL } from './props.mjs';
export const U = .66;                                   // ink weight in window units (1 = the full-size figures)
const STRIPE = '#17355E', TEE = { fill: '#FFFDF6', shade: '#8C97C8', shadeOp: .7 };
const APR = { fill: '#FFF1D4', shade: '#D9A873', shadeOp: .6, glow: '#fff', glowOp: .8, sx: 9, sy: 9, blur: 7, lx: 6, ly: 6, w: 5 }, FOLD = '#C9955C';
const strap = p => cel(tube(p, { cap0: 0, cap1: 0 }).d, { fill: '#FFE3B0', shade: '#D9A873', sx: 2, sy: 3, blur: 2, w: 4.6 });

// ---------- costume ----------
export const boatPatch = `<g transform="translate(0 15) scale(.17)" stroke="${INK}" stroke-width="15" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>`;
const fishPatch = `<path d="${C([[-21, 3], [-10, -10], [4, -9], [14, 0], [24, -10, 's'], [23, 14, 's'], [14, 5], [3, 14], [-11, 13]])}" fill="#FFFDF6" stroke="${INK}" stroke-width="3" stroke-linejoin="round"/><circle cx="-10" cy="0" r="2.6" fill="${INK}"/>`;
const pocket = (x, y, r, s, who) => at(x, y, r, s, cel(C([[-34, -27, 'c'], [0, -23], [34, -27, 'c'], [32, 10], [22, 24], [0, 28], [-22, 24], [-32, 10]]), who === 'cuven' ? { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 5, sy: 5, blur: 4, lx: 4, ly: 4, w: 4.8 } : { fill: TEAL, shade: TEAL_S, glow: TEAL_G, sx: 5, sy: 5, blur: 4, lx: 4, ly: 4, w: 4.8 }) +
  `<path d="M-29 -18Q0 -14 29 -18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="5 4"/>` + (who === 'cuven' ? boatPatch : `<g transform="translate(-1 3) scale(.92)">${fishPatch}</g>`));

// near = function that draws the near sleeve between shirt and apron
export function torso(who, near) {
  const F = new Fig();
  if (who === 'cuven') {
    F.part(C([[-26, -122], [24, -124], [62, -108], [80, -70], [86, -20], [84, 50], [-84, 50], [-90, -16], [-84, -66], [-66, -106]]), { ...TEE, sx: 12, sy: 8, blur: 8, w: 5.5,
      detail: [0, 1, 2, 3, 4, 5].map(i => `<path d="M-120 ${-104 + i * 25}Q0 ${-78 + i * 25} 120 ${-110 + i * 26}" stroke="${STRIPE}" stroke-width="11" fill="none"/>`).join('') });
    if (near) near(F);
    F.raw(strap([[-26, -120, 6], [-36, -100, 6], [-38, -76, 6]]), strap([[42, -122, 6], [50, -100, 6], [50, -78, 6]]));
    F.part(C([[-46, -84, 'c'], [6, -76], [60, -86, 'c'], [64, -52], [80, -18], [86, 40], [-84, 40], [-76, -14], [-54, -48]]), { ...APR, over: line([[-44, -74], [6, -67], [59, -76]], 2.6, { color: FOLD, taper: [1, 1] }) + line([[-62, -34], [-70, -12], [-70, 10]], 4.5, { color: FOLD }) + line([[66, -34], [74, -12], [74, 10]], 4.5, { color: FOLD }) });
  } else {
    F.part(C([[-26, -120], [30, -122], [66, -108], [88, -68], [100, -18], [100, 50], [-98, 50], [-98, -14], [-84, -66], [-62, -106]]), { ...navy, sx: 14, sy: 9, blur: 8, w: 5.5 });
    F.raw(cel(C([[-40, -118], [44, -120], [30, -92], [2, -62, 'c'], [-28, -90]]), { ...cream, sx: 5, sy: 5, blur: 4, w: 4.8 }));
    F.raw(cel(C([[-40, -122], [-62, -98, 'c'], [-40, -76], [-2, -58, 'c'], [-20, -86], [-26, -112]]), { ...navy, sx: 3, sy: 4, blur: 3, w: 4.8 }), cel(C([[42, -124], [68, -100, 'c'], [44, -76], [2, -58, 'c'], [24, -86], [32, -112]]), { ...navy, sx: 4, sy: 5, blur: 3, w: 4.8 }));
    if (near) near(F);
    F.raw(strap([[-46, -114, 6], [-54, -92, 6], [-48, -68, 6]]), strap([[52, -116, 6], [60, -92, 6], [54, -70, 6]]));
    F.part(C([[-56, -76, 'c'], [2, -66], [62, -78, 'c'], [66, -48], [78, -16], [82, 40], [-80, 40], [-76, -14], [-62, -46]]), { ...APR, over: line([[-54, -66], [2, -57], [61, -68]], 2.6, { color: FOLD, taper: [1, 1] }) + line([[-60, -30], [-66, -10], [-66, 10]], 4.5, { color: FOLD }) + line([[62, -30], [70, -10], [70, 10]], 4.5, { color: FOLD }) });
    F.raw(...[[-83, -42], [86, -44], [-90, -8], [93, -10]].map(([x, y]) => cel(ellipse(x, y, 6, 6.5), { ...gold, w: 4, sx: 2, sy: 2, blur: 1.5 })));
  }
  F.raw(pocket(who === 'cuven' ? 4 : 2, -29, -1, .98, who));
  return F;
}
// rubber-hose arm with sleeve; spine runs shoulder -> wrist
export function arm(F, who, spine, { cut = .42, w = 14, tuft = 1, at: el = cut + .2 } = {}) {
  const sp = spine.map(([x, y], i) => [x, y, w - 1.5 * Math.min(1, i / (spine.length - 1))]), a = tube(sp, { cap0: 0 });
  if (who === 'cuven') { const S = tuft ? [a.d, elbow(a, el, w, .85)] : [a.d]; fused(F, S, cfur({ sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, over: rimLight(union(...S), 2.6 * LW.light, 2.6) })); }
  else F.part(a.d, { ...kfur, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 5, detail: [.66, .78].map(t => dab(a.band(t, t + .05, 6), STR)).join('') });
  const S = [0, .25, .5, .75, 1].map((u, i) => [...a.at(u * cut).p, w + (who === 'cuven' ? 5 + u * 2 : 4 + u * 2)]), t = tube(S, { cap0: .4, cap1: .2 }), ink = openTube(t, 9, 6, 2), e = t.at(1);
  const ring = (k, r, o) => { const n = e.tan, v = s => [e.p[0] + n[0] * k - n[1] * s, e.p[1] + n[1] * k + n[0] * s], h = S[4][2]; return tube([[...v(-h), r], [e.p[0] + n[0] * (k + 5), e.p[1] + n[1] * (k + 5), r + .8], [...v(h), r]]).d; };
  if (who === 'cuven') {
    F.part(t.d, { ...TEE, sx: 0, sy: 7, blur: 5, w: 5, ink, detail: [[0, .12], [.36, .54], [.76, .92]].map(([p, q]) => dab(t.band(p, q, 6), STRIPE)).join('') });
    F.part(ring(1, 7), { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 4.6, sx: 3, sy: 3, lx: 3, ly: 3, blur: 2 });
  } else {
    F.part(t.d, { ...navy, sx: 0, sy: 7, lx: 0, ly: 6, blur: 5, w: 5, ink, over: `<path d="${t.band(.7, .84, 6)}" fill="#FFC93C" stroke="${INK}" stroke-width="${sw(3.6)}"/>` });
    F.part(ring(-2, 6.5), { ...navy, w: 4.6, sx: 3, sy: 3, lx: 3, ly: 3, blur: 2 }); F.part(ring(7, 6), { ...navy, w: 4.6, sx: 3, sy: 3, lx: 3, ly: 3, blur: 2 });
  }
}
export const HS = { cuven: .335, keel: .53 };
export const LAST = {};   // where the last head of Cuven was put: { x, y, rot, s, px, py (pivot in the drawing of the head), mood, act }, for the crown marks
export const head = (F, who, mood, { x = 0, y = 0, rot = 0, s = HS[who], act } = {}) => who === 'cuven' ? (LAST.cuven = { x, y: y - 118, rot, s, px: PIV[0], py: PIV[1], mood, act }) && put(F, U, () => new Fig().sub(cuvenHeadFig(mood, act), { x: -PIV[0], y: -PIV[1] }), { x, y: y - 118, rot, s }) : put(F, U, () => new Fig().sub(keelHeadFig(mood, act), { x: 0, y: -146 }), { x, y: y - 106, rot, s });
export const held = (tool, y = -62, rot = 0, s = 1) => bold(LWk() / s, () => at(4, y, rot, s, tool().toString()));
import { LW } from './ink.mjs';
const LWk = () => LW.k;
export const swish = l => l.map(p => line(p, 5, { taper: [.1, .1], peak: .5 })).join('');

function pose(who, mood) {
  const F = new Fig(), T = new Fig(), cu = who === 'cuven', d = cu ? 1 : -1, m = p => p.map(([x, y]) => [x * d, y]);   // drawn for Cuven, mirrored for Keel
  const near = (F, p, o) => arm(F, who, m(p), o), body = (...l) => F.sub(torso(who, G => l.forEach(p => near(G, p)))), tool = cu ? spatula : ladle; let fx = '', back = '';
  if (mood === 'cook') {
    arm(F, who, m([[56, -88], [90, -46], [112, -58], [98, -88]]));
    body(cu ? [[-46, -90], [-98, -94], [-134, -64], [-122, -34]] : [[-50, -90], [-104, -88], [-136, -50], [-108, -24]]);
    head(F, who, 'cook', { x: cu ? -30 : 34, y: 2, rot: -5 * d });
    put(F, U, () => fist(held(cu ? spatulaToss : ladleToss, -62, 0, .94)), { x: 96 * d, y: -84, rot: 0, s: .56 });
    if (cu) put(T, U, ledgeHand, { x: -112 * d, y: 0, s: .62, flip: -d });
    else put(F, U, pump, { x: -112 * d, y: -24, rot: 78 * d, s: .56 });
    const px = 128 * d, py = -252; put(F, U, patty, { x: px, y: py, rot: -20 * d, s: .5 });
    fx = bold(U, () => juice(px - 22, py + 34, 10, .7) + juice(px + 14, py + 40, -6, .9) + swish([[[px - 52, py + 4], [px - 58, py - 14], [px - 50, py - 32]], [[px + 50, py + 14], [px + 57, py - 4], [px + 50, py - 22]]]));
  } else if (mood === 'gloat') {
    body([[44, -86], [98, -102], [142, -94], [152, -58]], [[-46, -84], [-100, -94], [-140, -66], [-124, -36]]);
    head(F, who, 'gloat', { x: -22 * d, y: 20, rot: -9 * d, s: HS[who] * 1.13 });
    put(T, U, ledgeHand, { x: -114 * d, y: 0, s: .66, flip: -d });
    put(T, U, pointYou, { x: 84 * d, y: -22, s: .86, flip: d });
    fx = bold(U, () => swish([[[-160 * d, -34], [-168 * d, -44], [-170 * d, -58]], [[-158 * d, 4], [-170 * d, 2], [-180 * d, -4]]]));
  } else if (mood === 'soaked') {
    arm(F, who, m([[56, -96], [112, -84], [126, -112]])); body([[-46, -96], [-104, -80], [-138, -104], [-126, -140]]);
    head(F, who, 'soaked', { x: 4 * d, y: -18, rot: 4 * d });
    put(F, U, pump, { x: 128 * d, y: -112, rot: 12 * d, s: .56, flip: d });
    put(F, U, () => fist(held(tool, -62, 0, .94)), { x: -126 * d, y: -138, rot: -8 * d, s: .56, flip: -d });
    fx = bold(U, () => swish([[[-168 * d, -196], [-176 * d, -214], [-174 * d, -234]], [[-182 * d, -190], [-192 * d, -212], [-190 * d, -238]]]) + drop(-96 * d, -128, 0, .55) + drop(150 * d, -190, 30 * d, .6) + drop(118 * d, -205, 14 * d, .42) + drop(-168 * d, -150, -30 * d, .5));
  } else {
    arm(F, who, m([[56, -92], [112, -88], [138, -122], [126, -164]])); put(F, U, cu ? pump : openHand, { x: 126 * d, y: -166, rot: (cu ? 10 : -2) * d, s: cu ? .62 : .56, flip: -d });
    body([[-46, -90], [-106, -92], [-140, -124], [-126, -166]]);
    head(F, who, 'cheer', { x: 0, y: -14, rot: -6 * d });
    put(F, U, () => fist(held(tool, -62, 0, .94)), { x: -126 * d, y: -162, rot: -6 * d, s: .56, flip: -d });
    fx = bold(U, () => swish([[[-166 * d, -232], [-172 * d, -252], [-168 * d, -272]], [[166 * d, -196], [174 * d, -214], [172 * d, -234]]]));
  }
  return { F, T, fx, back };
}
export function windowChef(who = 'keel', mood = 'cook', { water = mood === 'soaked' ? 330 : 0 } = {}) {
  return bold(U, () => {
    const { F, T, fx } = pose(who, mood), id = uid('w');
    return `<g><clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${F}</g>${fx}${water ? sea(water, { seed: who === 'keel' ? 0 : 2 }) : ''}${T}</g>`;
  });
}
export function portrait(who = 'keel', mood = 'calm', { ink = .95, act = {}, rot = 0, bare = 0 } = {}) {
  const cu = who === 'cuven', s = cu ? .385 : .6, F = new Fig();
  return bold(ink, () => {
    if (!bare) F.sub(torso(who), { x: cu ? -14 : 8, y: 178, s: 1.12 });
    put(F, ink, () => new Fig().sub(cu ? cuvenHeadFig(mood, { eyeK: 1.1, ...act }) : keelHeadFig(mood, { wk: .74, ...act }), cu ? { x: -326, y: -304 } : { x: 8, y: -10 }), { s, y: cu ? -6 : -12, rot: { calm: 0, happy: cu ? -5 : 5, panic: 0, angry: cu ? 4 : -4, tease: -7, poked: 5 }[mood] ?? rot });
    if (cu) LAST.cuven = { x: 0, y: -6, rot: { happy: -5, angry: 4, tease: -7, poked: 5 }[mood] ?? (mood in { calm: 1, panic: 1 } ? 0 : rot), s, px: 326, py: 304, mood, act };
    return `<g>${F}</g>`;
  });
}
export function porthole(cx, cy, r, who, mood) {
  const i = r * .84, id = uid('ph'), s = i / 104, B = { fill: '#FFC43A', shade: '#C26A12', glow: '#FFF0A6' }, W = r / 90, k = i - 1.5, q0 = Math.sqrt(k * k - r * r * .0144);
  return bold(W * .75, () => new Fig({ contour: 3.4 }).part(ellipse(cx, cy, r), { ...B, sx: 7 * W, sy: 8 * W, lx: 5 * W, ly: 5 * W, blur: 5 * W, shadeOp: .7, glowOp: .8, w: 5 }).toString() +
    cel(ellipse(cx, cy, i), { fill: who === 'cuven' ? '#FFE3A8' : '#8FDDEB', shade: who === 'cuven' ? '#F09A4A' : '#2F86D6', glow: '#fff', sx: 8 * W, sy: 9 * W, lx: 6 * W, ly: 6 * W, blur: 7 * W, shadeOp: .6, w: 4.6 })) +
    [25, 65, 115, 155, 205, 335].map(a => { const q = a * Math.PI / 180, z = (r + i) / 2; return `<circle cx="${cx + Math.cos(q) * z}" cy="${cy + Math.sin(q) * z}" r="${3 * W}" fill="#8A4A10"/>`; }).join('') +
    `<clipPath id="${id}"><path d="M${cx - r * 1.7} ${cy - r * 2.4}H${cx + r * 1.7}V${cy - r * .12}H${cx + q0}A${k} ${k} 0 1 1 ${cx - q0} ${cy - r * .12}H${cx - r * 1.7}Z"/></clipPath><g clip-path="url(#${id})">${at(cx, cy, 0, s, portrait(who, mood))}</g>`;
}
