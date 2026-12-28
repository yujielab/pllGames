// Granny Swell in the shop window. Same coordinates as windowChef() in toon/rivals: origin on the ledge line in the middle, about 300 x 330, she looks to the LEFT. Nothing is drawn below y = 0.
// spillGranny(frame): the part of the flood that runs over the front of the sill (belongs to 'soaked').
// windowGranny(pose, frame) with pose cook 0-3, gloat 0-1, soaked 0-1, cheer 0-1, ouch 0, serve 0, blink 0 (cook 0 with the eyes shut), start 0 (somebody has poked her), fist 0-1 (just you wait, young man).
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, sw, at, put, bold, uid, flipLight } from './ink.mjs';
import { head, FOAM, YEL, YEL_S, CORAL, G, star, roll, limp } from './head.mjs';
import { MOODS } from './moods.mjs';
import { wet, APR, FOLD, hibiscus, poncho, pocket, arm, shaka, palmUp } from './body.mjs';
import { fist, pump, openHand, sillHand, pointOut } from './hands.mjs';
import { spatula, spatulaToss, patty, drop, juice, sea } from './props.mjs';
import { burger } from '../result/food_burger.mjs';
const U = .66, HS = .6;
const hd = (F, mood, { x = 0, y = 0, rot = 0, s = HS, ...o } = {}) => { const m = MOODS[mood], q = { ...m, ...o, ey: { ...m.ey, ...o.ey }, near: { ...m.near, ...o.near }, far: { ...m.far, ...o.far }, mo: { ...m.mo, ...o.mo } }; return put(F, U, () => head(q), { x, y: y - 164, rot, s }); };
const held = (tool, y = -62, rot = 0, s = .94) => fist(at(4, y, rot, s, tool().toString()));
const swish = l => l.map(p => line(p, 5, { taper: [.1, .1], peak: .5 })).join('');
// trunk with apron; b = belly push, dy = shoulders up or down
function trunk(F, { dx = 0, dy = 0 } = {}) {
  const P = p => p.map(([x, y, c]) => { const k = Math.max(0, Math.min(1, -y / 110)); return [x + dx * k, y + dy * k, c]; });
  F.part(C(P([[-34, -118], [30, -120], [66, -104], [90, -62], [98, -14], [98, 50], [-98, 50], [-98, -10], [-90, -60], [-68, -102]])), { ...wet, sx: 14, sy: 9, blur: 8});
  F.part(C(P([[-60, -70, 'c'], [2, -62], [66, -72, 'c'], [70, -44], [78, -14], [82, 40], [-80, 40], [-78, -14], [-68, -42]])), { ...APR, over: line([[-64, -30], [-68, -10], [-68, 10]], 4.5, { color: FOLD }) + line([[66, -30], [71, -10], [71, 10]], 4.5, { color: FOLD }) });
  F.raw(pocket(0, -17, 1, .84));
}
const cape = (F, { dx = 0, dy = 0, l = 0, r = 0, sway = 0 } = {}) => poncho(F, { N: [[-46, -112], [-26, -104], [0, -101], [26, -104], [46, -114]].map(([x, y]) => [x + dx, y + dy]), H: [[-104 + dx, -70 + dy + l], [-62 + dx * .8, -55 + dy], [0 + dx * .7, -49 + dy], [62 + dx * .8, -55 + dy], [106 + dx, -72 + dy + r]], Bu: [[-10, -8], [-5, 1], [0, 3], [5, 1], [12, -8]], n: 17, h: 13, k: .52, sway });

const POSE = {
  // three patties in the air at any time; the right hand catches them and passes them on below the ledge, the spatula sends them up again. She does not even break a sweat.
  cook(F, T, n, eyes) {
    const dy = [2, -3, -1, 3][n], sx = [-3, -1, 2, 1][n], L = [[-126, -116], [-128, -106], [-124, -96], [-122, -88]][n], R = [[136, -92], [136, -44], [132, -62], [134, -98]][n], lr = [6, 0, -4, -10][n];
    trunk(F, { dy, dx: sx });
    arm(F, [[-62, -84 + dy], [-104, -50], [-140, -50 + (L[1] + 100) * .4], [L[0] - 2, L[1] + 8]]); arm(F, n === 1 || n === 2 ? [[62, -84 + dy], [98, -58], [R[0] - 6, R[1] + 6]] : [[62, -84 + dy], [104, -48], [146, -48 + (R[1] + 94) * .4], [R[0] + 1, R[1] + 8]]);
    cape(F, { dx: sx, dy, l: [-6, -2, 2, 4][n], r: [2, 6, 2, -4][n], sway: [.12, -.1, -.16, .06][n] });
    hd(F, 'cook', { eyes, x: sx * 1.6, y: dy * 1.4 + 15, s: .58, rot: [-3, 0, 4, 1][n], lag: [[4, 5], [2, -6], [-5, -4], [-2, 5]][n], cl: [[2, 5], [2, -4], [-3, -4], [-2, 4]][n], ey: { look: [[-.75, -.55], [-.5, -.95], [.3, -.95], [.55, -.6]][n] }, j: [9, 3, 5, 14][n], by: [-10, -4, -8, -14][n], mo: { twinkle: [0, .6, 1, .5][n] } });
    put(T, U, () => held(spatulaToss), { x: L[0], y: L[1], rot: lr, s: .56, flip: -1 });
    const air = [0, 1, 2].map(i => (i + n / 4) / 3 + .02), pos = t => [-158 + 308 * t, -206 - 122 * (1 - Math.abs(2 * t - 1) ** 2.7) + 30 * t], full = (x, y, r, q = 1) => put(T, U, patty, { x, y, rot: r, s: .36, sq: q });
    const load = n === 0 || n === 3;
    put(T, U, () => palmUp(), { x: R[0], y: R[1], rot: [4, 14, 8, -4][n], s: .54 });
    if (n === 0) full(142, -141, 4, .84);
    if (n === 3) full(-156, -168, -6, .9);
    air.forEach((t, i) => { if (n === 0 && i === 0) return full(-156, -206, -10, 1.08); const [x, y] = pos(t); full(x, y, -52 + t * 104, [.94, .72, .95, .8][(i + n) % 4]); });
    const s = n % 2 ? 4 : 0; return swish([[[-196, -196 - s], [-206, -220 - s], [-200, -246 - s]], [[176, -164 + s], [188, -190 + s], [184, -214 + s]]]) + (n === 0 ? juice(-180, -170, 20, .6) + juice(-134, -168, -14, .7) : n === 1 ? juice(-176, -196, 40, .6) + juice(-124, -190, -20, .55) : '');
  },
  blink: (F, T) => POSE.cook(F, T, 0, 'joy'),
  // head thrown back, she holds her side and points straight at you
  gloat(F, T, n) {
    const d = n ? 5 : -4;
    trunk(F, { dy: n ? 4 : -2, dx: 8 });
    arm(F, n ? [[60, -84 + d], [108, -92], [142, -72], [122, -46]] : [[60, -84 + d], [108, -94], [146, -84], [138, -58]]);
    arm(F, n ? [[-52, -84 + d], [-90, -108], [-116, -108], [-124, -84]] : [[-52, -86 + d], [-92, -118], [-122, -122], [-136, -96]]);
    cape(F, { dx: 8, dy: d, l: n ? 2 : -8, r: n ? 6 : -8, sway: n ? .16 : -.12 });
    hd(F, 'gloat', { x: n ? 16 : 22, y: n ? 22 : 4, rot: n ? 5 : 15, s: HS * 1.08, j: n ? 28 : 48, lag: n ? [3, 8] : [4, -8], cl: n ? [2, 8] : [-3, -8], mo: { flap: n ? 0 : 12, w: n ? 3 : 0 }, by: n ? -20 : -32 });
    put(T, U, () => sillHand(), { x: n ? 114 : 132, y: n ? -2 : -50, rot: n ? 0 : 22, s: .62 });
    put(T, U, pointOut, { x: n ? -122 : -134, y: n ? -81 : -93, s: n ? .5 : .56, rot: n ? -26 : -18, flip: -1 });
    return swish(n ? [[[166, -36], [175, -46], [178, -58]], [[172, -14], [184, -20], [194, -30]], [[72, -28], [66, -36], [64, -46]]] : [[[172, -76], [180, -92], [178, -110]], [[196, -84], [204, -102], [202, -122]], [[-24, -326], [-14, -336], [0, -340]]]) + (n ? drop(-92, -230, -60, .42) + drop(142, -226, 58, .42) : drop(-104, -252, -46, .5) + drop(162, -272, 44, .5));
  },
  // up to the chest in the sea: one hand wrings out the hair, the fist shakes at you
  soaked(F, T, n) {
    trunk(F, { dy: n ? -2 : 2 });
    arm(F, n ? [[-60, -92], [-116, -86], [-146, -108], [-140, -142]] : [[-60, -92], [-112, -84], [-136, -100], [-126, -124]]);
    arm(F, [[60, -92], [116, -80], [152, -116], [n ? 134 : 128, n ? -172 : -176]]);
    cape(F, { dy: n ? -4 : 0, l: -18, r: -22, sway: n ? .1 : -.1 });
    hd(F, 'soaked', { x: n ? -6 : -2, y: n ? -20 : -14, rot: n ? -7 : -3, j: n ? 24 : 10, lag: n ? [-3, 4] : [3, -2], hair: 'wrung', angry: n ? 2.2 : 1, onCap: C => crab(C, 60, -206, n) });
    put(F, U, pump, { x: n ? -142 : -126, y: n ? -144 : -126, rot: n ? -16 : 6, s: .6, flip: -1 });
    wring(F, n ? 124 : 118, n ? -204 : -208, n);
    const w = n ? 1 : -1; return swish(n ? [[[-186, -186], [-196, -206], [-194, -228]], [[-176, -214], [-182, -230], [-178, -246]]] : [[[-164, -196], [-172, -212], [-168, -228]], [[-176, -166], [-186, -182], [-186, -200]]]) + (n ? drop(-112, -236, -30, .5) + drop(-184, -126, -70, .4) + drop(108, -128, 30, .5) + drop(168, -132, -34, .45) + drop(92, -152, 48, .36) : drop(-170, -146, -50, .5) + drop(106, -138, 14, .5));
  },
  // hang loose: shaka in one hand, spatula in the other
  cheer(F, T, n) {
    const d = n ? -10 : 3;
    trunk(F, { dy: d, dx: n ? 4 : -4 });
    arm(F, n ? [[60, -88 + d], [112, -92], [142, -132], [132, -176]] : [[60, -88 + d], [112, -82], [146, -112], [142, -156]]); arm(F, n ? [[-60, -88 + d], [-112, -92], [-140, -130], [-130, -170]] : [[-60, -88 + d], [-110, -82], [-144, -108], [-142, -148]]);
    cape(F, { dy: d, dx: n ? 4 : -4, l: n ? -16 : -4, r: n ? -14 : -4, sway: n ? [-.4, .4] : [.12, -.12] });
    hd(F, 'cheer', { x: n ? 2 : -4, y: n ? -12 : 4, rot: n ? 6 : -6, j: n ? 34 : 18, lag: n ? [4, 7] : [-3, -5], cl: n ? [-2, 7] : [2, -5], mo: { flap: n ? 0 : 6 }, by: n ? -26 : -18 });
    put(F, U, () => shaka(), { x: n ? 134 : 144, y: n ? -178 : -158, rot: n ? 2 : 20, s: .6 });
    put(F, U, () => held(spatula), { x: n ? -130 : -142, y: n ? -172 : -150, rot: n ? 8 : -10, s: .56, flip: -1 });
    return swish(n ? [[[196, -200], [206, -216], [206, -236]], [[182, -262], [184, -276], [178, -290]]] : [[[-190, -206], [-198, -226], [-194, -246]], [[196, -156], [206, -170], [208, -188]]]);
  },
  // hit: cap off, one eye shut, the gold tooth takes a flight
  ouch(F, T) {
    trunk(F, { dy: 8, dx: 10 });
    arm(F, [[60, -78], [112, -78], [146, -116], [150, -152]]); arm(F, [[-56, -78], [-108, -66], [-146, -92], [-156, -130]]);
    cape(F, { dy: 8, dx: 8, l: -14, r: -14, sway: [-.5, .5] });
    hd(F, 'ouch', { x: 12, y: 24, rot: 13, lag: [-8, 8], cl: [5, -4] });
    put(F, U, openHand, { x: 150, y: -152, rot: 26, s: .54 }); put(F, U, openHand, { x: -156, y: -130, rot: -34, s: .54, flip: -1 });
    T.sub(tooth(), { x: -142, y: -238, rot: -28, s: 1.05 });
    return swish([[[-100, -164], [-114, -186], [-128, -204]], [[-114, -156], [-130, -174], [-146, -190]]]);
  },
  // straight up in the air, both hands with her
  start(F, T) {
    trunk(F, { dy: -12 });
    arm(F, [[60, -100], [112, -90], [146, -124], [142, -166]]); arm(F, [[-58, -100], [-108, -90], [-144, -122], [-142, -164]]);
    cape(F, { dy: -13, l: -20, r: -20, sway: [-.45, .45] });
    hd(F, 'panic', { x: 4, y: -14, rot: 4, s: HS * .98, lag: [-7, 9], cl: [5, -5] });
    put(F, U, openHand, { x: 142, y: -167, rot: 16, s: .54 }); put(F, U, openHand, { x: -143, y: -165, rot: -14, s: .54, flip: -1 });
    return swish([[[-198, -190], [-210, -206], [-216, -226]], [[196, -194], [208, -210], [214, -230]], [[-170, -250], [-178, -268], [-178, -286]], [[176, -252], [184, -270], [184, -288]]]);
  },
  // one hand on the sill, the other one shows you what a surfer's fist looks like
  fist(F, T, n) {
    const d = n ? 5 : -2;
    trunk(F, { dy: d, dx: -4 });
    arm(F, [[60, -84 + d], [108, -94], [142, -72], [122, -46]]);
    arm(F, n ? [[-52, -84 + d], [-104, -76], [-140, -96], [-132, -134]] : [[-52, -84 + d], [-102, -92], [-134, -126], [-122, -168]]);
    cape(F, { dx: -4, dy: d, l: n ? -2 : -12, r: 2, sway: n ? .14 : -.12 });
    hd(F, 'soaked', { x: n ? -2 : 4, y: n ? 14 : 6, rot: n ? -7 : -3, j: n ? 22 : 12, gog: 'up', hair: undefined, lag: n ? [3, 6] : [-3, -5], cl: n ? [2, 6] : [-2, -5], angry: n ? 1.6 : 1 });
    put(T, U, () => sillHand(), { x: 114, y: -2, s: .62 });
    put(T, U, pump, { x: n ? -133 : -122, y: n ? -134 : -168, rot: n ? -20 : -2, s: .6, flip: -1 });
    return swish(n ? [[[-184, -146], [-194, -160], [-196, -180]], [[-90, -168], [-84, -182], [-86, -198]]] : [[[-172, -198], [-182, -214], [-182, -234]], [[-186, -178], [-200, -192], [-204, -210]], [[-74, -200], [-68, -216], [-70, -230]]]);
  },
  // order up: hand bell in one hand, the burger on the other
  serve(F, T) {
    trunk(F, { dx: -4 });
    arm(F, [[62, -86], [116, -84], [146, -122], [136, -160]]);
    cape(F, { dx: -4, l: 0, r: -10, sway: .1 });
    arm(F, [[-60, -84], [-104, -72], [-126, -44], [-124, -28]]);
    hd(F, 'serve', { x: -4, y: 2, rot: -7, lag: [3, -3], cl: [2, 0], ey: { look: [-.6, .1] } });
    put(F, U, () => held(bell, -62, 0, .92), { x: 136, y: -160, rot: 30, s: .58 });
    put(T, U, () => palmUp(at(0, -46, 0, .92, bold(1, () => burger(190)))), { x: -122, y: -24, rot: -4, s: .62 });
    return swish([[[136, -290], [128, -304], [126, -320]], [[158, -304], [158, -320], [164, -336]], [[252, -232], [266, -230], [280, -234]], [[246, -208], [260, -200], [274, -198]]]);
  },
};
function bell() {                                            // grip at 0,0, mouth of the bell up, clapper swinging out
  const F = new Fig({ contour: 3.4 }), B = { fill: YEL, shade: '#C26A12', glow: '#FFF3B0', sx: 9, sy: 9, lx: 6, ly: 6, blur: 5, w: 5 };
  F.part(tube([[0, 56, 13], [0, 20, 11], [0, -44, 10]]).d, { fill: CORAL, shade: '#B22E33', glow: '#FFC0A8', sx: 4, sy: 4, blur: 3, w: 5 });
  F.part(tube([[0, -128, 5], [14, -160, 5]]).d, { ...B, w: 4.6 }); F.part(ellipse(18, -168, 16, 16), { ...B, fill: '#E9A524', w: 4.8 });
  F.part(C([[-20, -40], [20, -40], [42, -62], [52, -100], [78, -132, 's'], [0, -146], [-78, -132, 's'], [-52, -100], [-42, -62]]), { ...B, over: line([[-40, -104], [-32, -74], [-16, -54]], 10, { color: '#fff', opacity: .85, taper: [.3, .3] }) });
  F.part(C([[-82, -138], [0, -150], [82, -138], [80, -122], [0, -132], [-80, -122]]), { ...B, sx: 4, sy: 4, blur: 2, fill: '#FFDB6B' });
  return F;
}
const tooth = () => new Fig({ contour: 2.6 }).part(C([[-13, -13, 's'], [0, -10], [13, -13, 's'], [14, 2], [10, 18, 's'], [3, 8], [-3, 8], [-10, 18, 's'], [-14, 2]]), { fill: '#FFC229', shade: '#C9780E', glow: '#FFF3B0', sx: 4, sy: 4, lx: 3, ly: 3, blur: 2, w: 3.4 }).raw(star(-3, -4, 11));
// the wrung hank of hair with a gloved fist round it, water squirts out below
function wring(F, x, y, n) {
  const k = n ? 7 : 0;
  put(F, U, () => { const H = new Fig({ contour: 4 }), hair = { fill: '#F3F4FB', shade: '#8E98CC', glow: '#fff', sx: 6, sy: 6, blur: 4, w: 4.8 }, t = tube([[-96, -60, 30], [-50, -84, 34], [0, -64, 27], [24, -8, 15], [18, 46, 26], [2 - k, 92, 24], [-14 - k * 2, 132, 9]]);
    H.part(t.d, { ...hair, over: [.12, .23, .34, .45, .6, .7, .8, .9].map(q => line([t.at(q).l, t.at(q + .045).p, t.at(q + .1).r], 7, { color: '#6E78B4', taper: [.2, .2] })).join('') }); return H; }, { x, y, s: .58 });
  put(F, U, () => fist(''), { x: x + 11, y: y + 30, rot: n ? 14 : 4, s: .58 });
}
export function crab(F, x, y, n, rot = 12, s = 1) {
  const c = { fill: '#FF8A4C', shade: '#C23A2E', glow: '#FFD9A0', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.6 }, A = new Fig({ contour: 3.6 }), u = n ? -8 : 4;
  for (const d of [-1, 1]) { A.part(tube([[26 * d, 4, 6], [46 * d, -6, 6], [50 * d, -22 + u * d, 6]]).d, c); A.part(C([[44 * d, -24 + u * d], [36 * d, -44 + u * d], [46 * d, -58 + u * d, 'c'], [52 * d, -42 + u * d, 'c'], [64 * d, -54 + u * d, 'c'], [66 * d, -36 + u * d], [56 * d, -22 + u * d]]), c);
    A.part(tube([[24 * d, 14, 5], [42 * d, 18, 5], [48 * d, 30, 4]]).d, c); A.part(tube([[12 * d, -14, 4], [13 * d, -26, 4]]).d, c); }
  A.part(C([[-38, 0], [-22, -18], [0, -21], [22, -18], [38, 0], [24, 20], [0, 24], [-24, 20]]), { ...c, over: line([[-10, 6], [0, 10], [10, 6]], 4, { taper: [.3, .3] }) });
  for (const d of [-1, 1]) A.raw(cel(ellipse(13 * d, -32, 10, 11), { fill: FOAM, w: 4 }), dab(ellipse(13 * d - 3, -31, 5, 6), INK));
  F.sub(A, { x, y, rot, s });
}
export function windowGranny(pose = 'cook', n = 0) {
  return bold(U, () => { const F = new Fig(), T = new Fig(), fx = POSE[pose](F, T, n), id = uid('w');
    return `<g><clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${F}${pose === 'soaked' ? sea(330, { seed: 0, bob: n ? 1 : -.4 }) : ''}${T}${fx}</g></g>`; });
}
export const FRAMES = { cook: 4, gloat: 2, soaked: 2, cheer: 2, ouch: 1, serve: 1, blink: 1, start: 1, fist: 2 };
export const spillGranny = n => { const id = uid('w'); return bold(U, () => `<clipPath id="${id}"><path d="M-600-9H600V300H-600Z"/></clipPath><g clip-path="url(#${id})">${sea(330, { seed: 0, bob: n ? 1 : -.4 })}</g>`); };
// chest up, for the porthole; the head goes on top
export function chest() { const F = new Fig(); trunk(F); cape(F); return F; }
