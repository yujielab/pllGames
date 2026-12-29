// Minnow in the shop window, from the waist up. Same scale and sill as windowChef() in ../rivals: origin on the ledge line, middle, about 330 tall. Nothing is drawn below y = 0.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, at, put, turn, bold, flipLight, sw, LW } from './ink.mjs';
import { minnowHead, MOODS, skin, tearDrop, hat } from './bighead.mjs';
import { pump, openHand, sillHand } from './gloves.mjs';
import { giggleHand, cupHand } from './hands2.mjs';
import { trayHand } from './hands3.mjs';
import { burger } from './food_burger.mjs';
import { grip, nose as noseHand, whistle, hang } from '../../lib/hands.mjs';
import { you, wristOf } from '../cuven/you.mjs';
import { spatula, spatulaToss, patty, drop, juice, sea, handBell, CORAL } from './tools.mjs';
export const U = .66, HS = .5, HD = .53;   // ink weight, head scale, hand scale
const STRIPE = '#17355E', TEE = { fill: '#FFFDF6', shade: '#8C97C8', shadeOp: .7 }, FOLD = '#C9955C';
const APR = { fill: '#FFF1D4', shade: '#D9A873', shadeOp: .6, glow: '#fff', glowOp: .8, sx: 9, sy: 9, blur: 7, lx: 6, ly: 6, w: 5 };
const strap = p => cel(tube(p, { cap0: 0, cap1: 0 }).d, { fill: '#FFE3B0', shade: '#D9A873', sx: 2, sy: 3, blur: 2, w: 4.6 });
const pocket = (x, y, r, s) => at(x, y, r, s, cel(C([[-34, -27, 'c'], [0, -23], [34, -27, 'c'], [32, 10], [22, 24], [0, 28], [-22, 24], [-32, 10]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 5, sy: 5, blur: 4, lx: 4, ly: 4, w: 4.8 }) +
  `<path d="M-29 -18Q0 -14 29 -18" fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="2" stroke-dasharray="5 4"/><g transform="translate(0 15) scale(.17)" stroke="${INK}" stroke-width="15" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>`);
// narrower than the two old hands: small shoulders, apron a size too big
export function torso(near) {
  const F = new Fig();
  F.part(tube([[2, -104, 16], [8, -140, 15]], { cap0: 0, cap1: 0 }).d, skin({ sx: 4, sy: 2 }));
  F.part(C([[-18, -124, 's'], [-44, -114], [-60, -88], [-58, -50], [-64, 50], [68, 50], [62, -48], [66, -88], [54, -114], [30, -124, 's'], [6, -112]]), { ...TEE, sx: 10, sy: 7, blur: 7, w: 5.2, detail: [0, 1, 2, 3, 4, 5].map(i => `<path d="M-90 ${-94 + i * 25}Q0 ${-74 + i * 25} 90 ${-100 + i * 26}" stroke="${STRIPE}" stroke-width="10.5" fill="none"/>`).join('') });
  F.raw(line([[-19, -124], [6, -112], [31, -124]], 8, { color: STRIPE, taper: [.8, .8] }));
  if (near) near(F);
  F.raw(strap([[-22, -122, 5], [-32, -100, 5.4], [-34, -76, 5.4]]), strap([[34, -122, 5], [42, -100, 5.4], [42, -78, 5.4]]));
  F.part(C([[-42, -82, 'c'], [4, -75], [52, -84, 'c'], [54, -50], [66, -16], [72, 44], [-70, 44], [-62, -14], [-47, -48]]), { ...APR, over: line([[-40, -73], [4, -66], [51, -75]], 2.6, { color: FOLD, taper: [1, 1] }) + line([[-50, -34], [-57, -12], [-57, 12]], 4, { color: FOLD }) + line([[54, -36], [60, -12], [60, 12]], 4, { color: FOLD }) });
  F.raw(pocket(4, -30, -1, .92));
  return F;
}
// thin rubber-hose arm with a striped sleeve and a white roll; returns the end so that a hand can follow it
export function arm(F, spine, { cut = .36, w = 11.5 } = {}) {
  const a = tube(spine.map(([x, y]) => [x, y, w]), { cap0: 0 }); F.part(a.d, skin({ sx: 5, sy: 6, lx: 4, ly: 4, blur: 4 }));
  const S = [0, .25, .5, .75, 1].map(u => [...a.at(u * cut).p, w + 5 + u * 3]), t = tube(S, { cap0: .4, cap1: .2 }), e = t.at(1), n = e.tan, h = S[4][2], v = (s, k) => [e.p[0] + n[0] * k - n[1] * s, e.p[1] + n[1] * k + n[0] * s];
  F.part(t.d, { ...TEE, sx: 3, sy: 6, blur: 5, w: 5, detail: [[.14, .32], [.56, .76]].map(([p, q]) => dab(t.band(p, q, 6), STRIPE)).join('') });
  F.part(tube([[...v(-h, 1), 6], [...v(0, 5), 6.8], [...v(h, 1), 6]]).d, { ...TEE, sx: 3, sy: 4, blur: 3, w: 4.6 });
  const q = a.at(1); return { x: q.p[0], y: q.p[1], rot: Math.atan2(q.tan[1], q.tan[0]) * 180 / Math.PI + 90 };
}
// a place on the head (head coordinates) -> the place in the window
export const onHead = (p, X, Y) => { const h = p.head, s = h.s || HS, a = (h.rot || 0) * Math.PI / 180, x = X * s, y = Y * s * (h.sy || 1); return { x: 8 + (h.x || 0) + x * Math.cos(a) - y * Math.sin(a), y: -118 + (h.y || 0) + x * Math.sin(a) + y * Math.cos(a) }; };
const TOUCH = { nose: [112, 84], whistle: [90, 116] };
const swish = l => bold(U, () => l.map(p => line(p, 5, { taper: [.1, .1], peak: .5 })).join(''));
// every tool stands straight in its own drawing (the tossing spatula is bent, `in` turns its handle upright), tilt = how it leans in the fist
const LEAN = new Map([[spatula, { tilt: 12 }], [spatulaToss, { tilt: 25, in: -25 }], [handBell, { tilt: 14 }]]);
const holding = (tool, h) => () => { const o = LEAN.get(tool), s = h.ts || .94; return grip(bold(LW.k / s, () => at(0, 0, o.in || 0, s, tool().toString())), { tilt: h.tilt ?? o.tilt, k: LW.k, light: LW.light }); };
const shared = (fn, o) => () => fn({ ...o, k: LW.k, light: LW.light });
// waiter's hand with the burger that is just being served; PLATE = middle and width of the burger seen from the wrist, in the units of the hand
export const PLATE = [4, -88 - 188 * .443, 188 * .92];
const tray = () => trayHand(new Fig({ contour: 0 }).raw(at(4, -88, 0, 1, burger(188))));
// one white feather with a grey tip: the gull was here
const feather = (x, y, rot, s = .5) => at(x, y, rot, s, bold(1 / s * U, () => new Fig({ contour: 3.4 }).part(C([[0, 46], [-20, 26], [-26, -6], [-16, -38], [6, -62, 'c'], [18, -34], [20, -2], [12, 28]]), { fill: '#FFFDF6', shade: '#8FA4CB', sx: 6, sy: 6, blur: 4, w: 5, detail: dab(C([[-30, -34], [6, -26], [30, -40], [10, -80], [-24, -60]]), '#8E98B4') }).raw(line([[-1, 66], [0, 30], [-2, -8], [3, -44]], 5, { taper: [.6, .1] }), line([[-24, 2], [-14, 8], [-8, 10]], 4, { taper: [.5, .1] }), line([[19, 6], [10, 12], [4, 13]], 4, { taper: [.5, .1] })).toString()));
// wind from the right with flecks of foam in it
const gust = () => bold(U, () => [[[222, -300], [150, -330], [40, -352]], [[232, -232], [196, -240], [156, -234]], [[240, -84], [196, -92], [150, -84]], [[-128, -44], [-176, -40], [-236, -50]], [[-206, -196], [-226, -196], [-252, -202]]].map(p => line(p, 6, { color: '#DFF6F4', taper: [.05, .6], peak: .2 })).join('')) +
  [[196, -282, 9], [212, -272, 6], [150, -196, 8], [163, -188, 5], [206, -150, 10], [222, -141, 6], [-180, -254, 8], [-194, -247, 5], [-206, -120, 9], [-222, -112, 6]].map(([x, y, r]) => `<circle cx="${x + 1}" cy="${y + 3}" r="${r}" fill="#86CFE0"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF6"/>`).join('');
// a raised fist: three fingers rolled in, the thumb across them (the hand that holds the spatula, without the spatula)
const clench = () => new Fig({ contour: 0 }).sub(grip('', { handle: null, tilt: 6, k: LW.k / .94, light: LW.light }), { s: .94 });
const HANDS = { pump, clench, open: openHand, giggle: giggleHand, cup: cupHand, sill: sillHand, tray, nose: shared(noseHand, {}), whistle: shared(whistle, {}) };

// p: see POSES. Drawn back to front: far arm (screen right), body, near arm, head, hands, water
// mirror: the same person turned round, she looks to the left and the light stays where it is
export const minnowWindow = p => p.mirror ? `<g transform="scale(-1 1)">${flipLight(() => paint(p))}</g>` : paint(p);
function paint(p) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), id = uid('w'), b = p.body || {}, bt = { x: b.x || 0, y: b.y || 0, rot: b.rot || 0, sx: 1 / (b.sy || 1), sy: b.sy || 1 };
    const hand = (G, h, e) => { if (!h) return; const o = { x: e.x + (h.dx || 0), y: e.y + (h.dy || 0), rot: e.rot + (h.turn || 0), s: h.s || HD, flip: h.flip || 1 }; put(G, U, h.hold ? holding(h.hold, h) : HANDS[h.kind], o); };
    const reach = h => { const q = onHead(p, ...h.at), a = (h.turn || 0) * Math.PI / 180, z = h.s || HD, [wx, wy] = TOUCH[h.kind].map((v, i) => i ? v : v * (h.flip || 1)); return { ...q, w: [q.x + z * (wx * Math.cos(a) - wy * Math.sin(a)), q.y + z * (wx * Math.sin(a) + wy * Math.cos(a))] }; };
    const touch = (h, spine) => { const r = reach(h); arm(F, [...spine, r.w], { cut: h.cut ?? .36 }); return { x: r.x, y: r.y, rot: 0 }; };
    let ef, en;
    if (p.farArm && !p.farFront) { ef = arm(F, p.farArm); if (!p.farHand?.front) hand(F, p.farHand, ef); }
    if (p.body !== null) F.sub(torso(), bt);
    if (p.farArm && p.farFront && !p.farHand?.at) { ef = arm(F, p.farArm); hand(F, p.farHand, ef); }
    if (p.nearArm && !p.nearFront) { en = arm(F, p.nearArm); if (!p.nearHand?.front) hand(F, p.nearHand, en); }
    const h = p.head; put(F, U, () => new Fig().sub(minnowHead(h.mood, h.x2), {}), { x: 8 + (h.x || 0), y: -118 + (h.y || 0), rot: h.rot || 0, s: h.s || HS, sy: h.sy || 1 });
    if (p.nearArm && p.nearFront) { en = arm(F, p.nearArm); hand(F, p.nearHand, en); }
    if (p.farHand?.at) hand(F, p.farHand, touch(p.farHand, p.farArm));
    if (p.nearHand?.front && !p.nearFront) hand(F, p.nearHand, en);
    if (p.farHand?.front) hand(F, p.farHand, ef);
    if (p.more) p.more(F);
    for (const [x, flip, s, y] of p.ledge || []) put(T, U, sillHand, { x, y: y ?? -4, s: s || .56, flip });
    if (p.point) { const q = p.point, o = { wag: q.wag, turn: q.turn }; arm(F, [...q.arm, ...wristOf([q.x, q.y], q.s, q.flip, o)]); put(T, U, shared(you, o), q); }
    if (p.hang) for (const h of p.hang) { const e = arm(T, h.arm, { cut: h.cut ?? .3 }); put(T, U, shared(hang, { sway: h.sway || 0 }), { x: e.x, y: e.y, rot: e.rot - 180, s: h.s || .48, flip: h.flip || 1 }); }
    const lx = bold(U, () => (p.fx ? p.fx() : ''));
    return `<g>${p.hang ? T : ''}<clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${F}${lx}${p.water !== undefined ? sea(330, { seed: 2, sway: p.water }) : ''}${p.hang ? '' : T}</g></g>`;
  });
}
// where the lowest topping of the burger on her head lies: just above the eyebrows. [x, y, tilt, width]
const side = (p, [x, y, r, w]) => (p.mirror ? [-x, y, -r, w] : [x, y, r, w]).map(v => +v.toFixed(1));
export const crownOf = p => { const q = onHead(p, 2, -290); return side(p, [q.x, q.y, p.head.rot || 0, 288 * (p.head.s || HS)]); };
// middle between the two lenses, their tilt, the distance of their middles (for rings of ink round the eyes)
export const eyesOf = p => { const m = { ...MOODS[p.head.mood], ...p.head.x2 }, gy = -172 - (m.lift || 0) + (m.drop || 0), t = (m.tilt || 0) * Math.PI / 180, q = onHead(p, 30 - 7.5 * Math.cos(t), gy - 7.5 * Math.sin(t)); return side(p, [q.x, q.y, (p.head.rot || 0) + (m.tilt || 0), 117 * (p.head.s || HS)]); };
// middle of the cheek that is turned to the player, its tilt, its width (for the print of a fin)
export const cheekOf = p => { const q = onHead(p, -74, -82 - (MOODS[p.head.mood].lift || 0)); return side(p, [q.x, q.y, p.head.rot || 0, 84 * (p.head.s || HS)]); };
// the paper hat alone, dry, as big as in the window; origin = middle of its lower rim
export const loneHat = () => { const s = .88 * HS; return `<g transform="scale(${s}) translate(0 -16)">${bold(U / HS, () => hat().toString())}</g>`; };
// middle, tilt and width of the bun on her hand when she serves
export const plateOf = p => { const q = tube(p.nearArm.map(([x, y]) => [x, y, 11.5]), { cap0: 0 }).at(1), h = p.nearHand, r = Math.atan2(q.tan[1], q.tan[0]) * 180 / Math.PI + 90 + (h.turn || 0), a = r * Math.PI / 180, [X, Y, W] = PLATE.map(v => v * h.s); return [q.p[0] + X * Math.cos(a) - Y * Math.sin(a), q.p[1] + X * Math.sin(a) + Y * Math.cos(a), r, W]; };
const flying = (x, y, rot, sy = 1, sx = 1) => F => put(F, U, () => new Fig().sub(patty(rot), { sx, sy }), { x, y, rot, s: .5 });
const drops = l => l.map(q => drop(...q)).join('');
const N0 = [[-40, -96], [-86, -88], [-112, -62], [-104, -48]];
export const POSES = {
  // tongue in the corner of the mouth, glasses slide further down with every jolt. One toss: load, fling, hang, fall
  cook_0: { body: { x: -12, y: 7, rot: 3, sy: .96 }, farArm: [[34, -86], [66, -38], [106, -26], [108, -64]], farHand: { hold: spatulaToss, turn: -4 }, nearArm: [[-50, -84], [-92, -96], [-122, -80], [-107, -48]], ledge: [[-112, -1]],
    head: { mood: 'focus', x: -26, y: 17, rot: 6, sy: .97, x2: { look: [.95, .5], drop: 4, swing: -8, hat: [22, -334, 9] } }, more: flying(145, -182, 4, .78, 1.1), fx: () => swish([[[92, -204], [87, -192], [90, -180]], [[196, -198], [201, -186], [197, -174]]]) },
  cook_1: { body: { x: -14, y: -4, rot: -2, sy: 1.03 }, farArm: [[34, -96], [67, -78], [99, -92], [102, -138]], farHand: { hold: spatulaToss, turn: 2 }, nearArm: [[-50, -100], [-92, -112], [-122, -90], [-107, -48]], ledge: [[-112, -1]],
    head: { mood: 'focus', x: -32, y: -10, rot: -5, sy: 1.03, x2: { mouth: 'tongueUp', look: [1, -.45], near: {}, far: {}, drop: 14, tilt: 3, swing: 6, fly: -6, hat: [20, -350, 15], lock: -8, brows: [[[-66, -266], [-28, -284], [14, -266]], [[48, -262], [80, -274], [108, -254]]] } }, more: flying(136, -276, -24, 1.12, .92),
    fx: () => juice(114, -246, 14, .7) + juice(152, -240, -10, .85) + swish([[[90, -206], [86, -226], [90, -246]], [[182, -210], [187, -232], [183, -252]]]) },
  cook_2: { body: { x: -14, y: 0, rot: -1 }, farArm: [[34, -92], [65, -66], [97, -72], [98, -112]], farHand: { hold: spatulaToss, turn: 8 }, nearArm: [[-50, -96], [-92, -110], [-124, -88], [-107, -48]], ledge: [[-112, -1]],
    head: { mood: 'focus', x: -34, y: -4, rot: -9, x2: { mouth: 'tongueUp', look: [.8, -.95], near: {}, far: {}, drop: 24, tilt: 6, swing: 10, fly: 14, hat: [22, -340, 10], lock: 6, brows: [[[-70, -272], [-32, -292], [10, -276]], [[50, -272], [82, -284], [110, -262]]] } }, more: flying(122, -300, 158),
    fx: () => juice(94, -254, 24, .7) + juice(142, -250, -20, .8) + swish([[[70, -290], [72, -308], [84, -322]], [[172, -312], [174, -294], [164, -280]]]) },
  cook_3: { body: { x: -13, y: 3, rot: 2, sy: .99 }, farArm: [[34, -90], [61, -52], [93, -46], [94, -80]], farHand: { hold: spatulaToss, turn: 2 }, nearArm: [[-50, -90], [-92, -104], [-123, -84], [-107, -48]], ledge: [[-112, -1]],
    head: { mood: 'focus', x: -30, y: 4, rot: 0, x2: { look: [1, -.15], near: {}, far: {}, drop: 28, tilt: 7, swing: 2, fly: 4, hat: [22, -334, 9], lock: 10 } }, more: flying(130, -238, 192, 1.05, .96),
    fx: () => swish([[[104, -282], [102, -298], [106, -314]], [[132, -288], [132, -306], [134, -320]], [[158, -280], [160, -296], [158, -310]]]) },
  // behind her hand
  giggle_0: { body: { y: 4, sy: .97 }, farArm: [[42, -92], [92, -72], [92, -32], [46, -34]], farFront: 1, farHand: { kind: 'pump', turn: -8 , s: .5 }, nearArm: [[-44, -92], [-94, -66], [-88, -96], [-46, -112]], nearFront: 1, nearHand: { kind: 'giggle', turn: -8, s: .47 },
    head: { mood: 'snigger', x: -4, y: 10, rot: 6, x2: {} }, fx: () => swish([[[-100, -196], [-108, -206], [-112, -220]], [[-110, -176], [-122, -182], [-130, -192]]]) },
  giggle_1: { body: { y: -4, sy: 1.02 }, farArm: [[42, -98], [92, -80], [94, -38], [46, -40]], farFront: 1, farHand: { kind: 'pump', turn: -8, s: .5 }, nearArm: [[-44, -98], [-96, -74], [-90, -104], [-46, -121]], nearFront: 1, nearHand: { kind: 'giggle', turn: -6, s: .47 },
    head: { mood: 'peek', x: -4, y: 0, rot: 3, x2: { swing: 4, fly: 6 } }, fx: () => swish([[[-104, -210], [-112, -220], [-116, -234]], [[-114, -190], [-126, -196], [-134, -206]]]) },
  // out loud: slaps the sill, points at you
  gloat_0: { body: { x: -8, y: -2, rot: -4 }, nearArm: [[-52, -96], [-96, -108], [-128, -88], [-112, -52]], ledge: [[-118, -1, .6]], point: { x: 184, y: -82, s: .64, flip: -1, turn: -22, wag: -.3, arm: [[36, -96], [80, -96]] },
    head: { mood: 'laugh2', x: -24, y: -4, rot: -10, s: .54, x2: { jaw: 32, look: [.22, .26], drop: 6, tilt: 0, swing: 10, fly: 10, hat: [28, -344, 14], lock: 6 } }, fx: () => swish([[[-158, -36], [-168, -44], [-172, -58]], [[-162, -12], [-174, -14], [-184, -20]]]) },
  gloat_1: { body: { x: -6, y: 5, rot: -1, sy: .97 }, nearArm: [[-50, -90], [-96, -114], [-130, -104], [-114, -76]], ledge: [[-120, -1, .6, -22]], point: { x: 184, y: -76, s: .64, flip: -1, turn: -16, wag: .8, arm: [[38, -90], [80, -92]] },
    head: { mood: 'laugh', x: -20, y: 8, rot: -4, s: .54, x2: { jaw: 30, swing: -6, hat: [28, -334, 9], lock: -6 } }, fx: () => swish([[[144, -74], [148, -62], [158, -52]], [[198, -118], [209, -112], [216, -100]], [[-168, -26], [-176, -18], [-180, -6]], [[-74, -20], [-70, -12], [-70, -2]]]) + tearDrop(-122, -236, .5, -30) + tearDrop(108, -262, .44, 30) },
  soaked_0: { body: { y: -6 }, farArm: [[42, -98], [100, -88], [126, -110], [122, -146]], farHand: { kind: 'clench', turn: 8 }, nearArm: [[-44, -98], [-104, -86], [-134, -108], [-122, -150]], nearHand: { hold: spatula, flip: -1, turn: -8 }, water: 0,
    head: { mood: 'angry', x: 0, y: -22, rot: 4, x2: { water: .8, wet: 1, droop: 1, drop: 6, tideTilt: 6, fish: { x: 4, rot: -12, s: 1.05 } } }, fx: () => swish([[[-160, -216], [-168, -234], [-166, -254]], [[-174, -210], [-184, -232], [-182, -258]]]) + drops([[-98, -150, 0, .5], [150, -200, 30, .55], [96, -196, 14, .4], [-166, -168, -30, .45]]) },
  soaked_1: { body: { y: 2 }, farArm: [[42, -92], [102, -78], [136, -100], [134, -132]], farHand: { kind: 'clench', turn: 14 }, nearArm: [[-44, -92], [-106, -84], [-142, -110], [-138, -154]], nearHand: { hold: spatula, flip: -1, turn: -14 }, water: 1,
    head: { mood: 'angry', x: 4, y: -14, rot: -3, x2: { jaw: 14, water: .8, wet: 1, droop: 1, drop: 8, tideTilt: -7, swing: 8, fish: { x: -6, y: -6, rot: 14, s: 1.05, bend: 5 } } }, fx: () => swish([[[-184, -212], [-196, -228], [-198, -248]], [[-196, -202], [-212, -220], [-216, -244]]]) + drops([[-90, -168, -10, .4], [164, -178, 40, .5], [108, -214, 10, .5], [-172, -140, -40, .5]]) },
  cheer_0: { body: { y: 10, sy: .93 }, farFront: 1, farArm: [[42, -86], [108, -66], [146, -90], [140, -124]], farHand: { kind: 'clench', turn: 6, front: 1 }, nearArm: [[-44, -86], [-112, -66], [-152, -92], [-148, -126]], nearFront: 1, nearHand: { hold: spatula, flip: -1, turn: -10 },
    head: { mood: 'happy', x: -2, y: 16, rot: 4, sy: .97, x2: { swing: 0, fly: -4 } }, fx: () => '' },
  cheer_1: { body: { y: -20, sy: 1.06 }, farFront: 1, farArm: [[42, -116], [104, -114], [146, -150], [150, -196]], farHand: { kind: 'open', flip: -1, turn: 4, front: 1 }, nearArm: [[-44, -116], [-108, -114], [-150, -150], [-152, -200]], nearFront: 1, nearHand: { hold: spatula, flip: -1, turn: -4 },
    head: { mood: 'cheer', x: 0, y: -34, rot: -5, x2: { swing: 0, fly: 26, hat: [30, -388, 20], lock: 14 } }, fx: () => swish([[[-186, -238], [-194, -256], [-192, -276]], [[196, -226], [206, -244], [206, -264]]]) },
  ouch: { body: { x: 8, y: 6, rot: 6, sy: .95 }, farArm: [[50, -90], [112, -92], [158, -118], [166, -156]], farHand: { kind: 'open', flip: -1, turn: 12 }, nearArm: [[-34, -90], [-88, -98], [-126, -130], [-138, -162]], nearHand: { kind: 'open', flip: 1, turn: -14 },
    head: { mood: 'ouch', x: 14, y: 12, rot: 13, sy: .9, x2: { drop: -10, tilt: -14, swing: 20, fly: 26, hat: [20, -424, 34], lock: 24 } }, fx: () => swish([[[-82, -286], [-96, -302], [-112, -312]], [[-52, -306], [-58, -324], [-68, -338]], [[-100, -262], [-120, -268], [-134, -268]]]) },
  serve: { body: { x: 0, y: -4, rot: 2 }, farArm: [[44, -98], [104, -92], [142, -120], [140, -164]], farHand: { hold: handBell, turn: 8, ts: .9 }, nearArm: [[-44, -98], [-104, -78], [-144, -92], [-138, -132]], nearHand: { kind: 'tray', turn: 0, front: 1, s: .56 },
    head: { mood: 'call', x: 14, y: -6, rot: 5, x2: { far: { shut: 'joy' }, look: [.1, .1], hat: [30, -338, 13], swing: -4 } }, fx: () => swish([[[122, -304], [118, -322], [122, -338]], [[206, -300], [222, -310], [236, -312]], [[210, -266], [226, -266], [240, -260]]]) },
  // thumb on her nose, fingers wiggling, tongue out: na-na-na
  tease: { body: { x: -6, y: 0, rot: -4 }, nearArm: [[-50, -94], [-94, -106], [-126, -86], [-112, -50]], ledge: [[-118, -1, .58]], farFront: 1, farArm: [[42, -92], [106, -56], [128, -84]], farHand: { kind: 'nose', at: [57, -131], turn: 6, s: .56 },
    head: { mood: 'tease', x: -14, y: -2, rot: -8, x2: { swing: 8, fly: 6, lock: 8 } }, fx: () => swish([[[70, -276], [82, -284], [96, -286]], [[142, -238], [152, -228], [158, -214]]]) },
  // two fingers in the mouth: a whistle that goes through the whole bay
  whistle: { body: { x: -2, y: 2, rot: 3 }, nearArm: [[-48, -92], [-94, -104], [-126, -84], [-112, -50]], ledge: [[-118, -1, .58]], farFront: 1, farArm: [[44, -90], [104, -94], [132, -62], [104, -36]], farHand: { kind: 'whistle', at: [25, -40], turn: -14, s: .5, cut: .32 },
    head: { mood: 'whistle', x: 0, y: 0, rot: 6, x2: { swing: -4, lock: 6 } }, fx: () => swish([[[142, -208], [158, -220], [178, -230]], [[156, -178], [178, -182], [200, -182]], [[158, -146], [178, -142], [196, -134]]]) },
  // nobody has won: chin on the sill, arms over the edge, she stares at the wave. The arms hang over the front of the sill: this picture belongs in front of the ledge
  stunned: { body: null, hang: [{ arm: [[-30, -34], [-92, -52], [-128, -26], [-126, 14]], sway: .2, flip: -1, cut: .52 }, { arm: [[40, -34], [104, -50], [142, -24], [138, 14]], sway: .1, cut: .52 }],
    head: { mood: 'stunned', x: -2, y: 113, rot: 2, x2: {} }, fx: () => '' },
};
// somebody has poked her: up in the air, glasses and all
POSES.start = { body: { y: -16, sy: 1.05 }, farArm: [[42, -112], [104, -104], [146, -136], [148, -180]], farHand: { kind: 'open', flip: -1, turn: 10 }, nearArm: [[-44, -112], [-102, -106], [-142, -136], [-144, -178]], nearHand: { kind: 'open', flip: 1, turn: -10 },
  head: { mood: 'panic', x: 2, y: -26, rot: 4, x2: { swing: 0, fly: 28, hat: [34, -404, 22], lock: 22, drop: -12, tilt: -10 } }, fx: () => swish([[[-206, -222], [-216, -238], [-220, -258]], [[210, -224], [220, -240], [224, -260]], [[-176, -288], [-184, -306], [-184, -324]], [[182, -290], [190, -308], [190, -326]]]) };
// a small fist, but a very angry one
POSES.fist_0 = { body: { x: -4, y: -2, rot: -2 }, farArm: [[40, -96], [100, -98], [142, -126], [138, -168]], farHand: { kind: 'clench', turn: 2, front: 1, s: .56 }, nearArm: [[-50, -92], [-96, -106], [-128, -86], [-112, -50]], ledge: [[-116, -1, .58]],
  head: { mood: 'angry', x: -10, y: 2, rot: 5, x2: { swing: 6, fly: 6, hat: [22, -336, 8], lock: 8 } }, fx: () => swish([[[186, -204], [196, -220], [196, -240]], [[200, -184], [214, -198], [218, -216]], [[112, -254], [106, -268], [108, -284]]]) };
POSES.fist_1 = { body: { x: -2, y: 5, rot: 1, sy: .97 }, farArm: [[42, -90], [104, -80], [146, -98], [142, -138]], farHand: { kind: 'clench', turn: 20, front: 1, s: .56 }, nearArm: [[-48, -88], [-96, -100], [-128, -82], [-112, -50]], ledge: [[-116, -1, .58]],
  head: { mood: 'angry', x: -4, y: 13, rot: 9, x2: { jaw: 16, swing: -6, fly: -4, hat: [22, -330, 6], lock: -6 } }, fx: () => swish([[[178, -152], [188, -168], [188, -188]], [[196, -134], [208, -148], [210, -166]]]) };
// the first frame of the toss with the eyes shut
POSES.blink = { ...POSES.cook_0, head: { ...POSES.cook_0.head, x2: { ...POSES.cook_0.head.x2, shut: 'blink' } } };
// he throws, nothing comes down: where is it? Only a feather
POSES.empty = { ...POSES.cook_3, body: { x: -13, y: 0, rot: 0 }, farArm: [[34, -92], [64, -58], [98, -60], [100, -98]], farHand: { hold: spatulaToss, turn: 0 }, more: null,
  head: { mood: 'empty', x: -30, y: 0, rot: -4, x2: { swing: 6, fly: 2, tilt: -4, hat: [24, -336, 11], lock: 4 } }, fx: () => feather(150, -276, 24) + swish([[[120, -262], [114, -272], [114, -286]], [[174, -240], [182, -250], [184, -264]]]) };
// the ring of foam of a great burp goes through the window: hair, cheeks and apron fly, both hands on the hat. Drawn from the right, shown mirrored: she looks to the wave
POSES.blown = { mirror: true, body: { x: -10, y: 2, rot: -9, sy: .98 },
  head: { mood: 'blown', x: -22, y: 4, rot: -11, x2: { gale: 1, lock: -34, tilt: -7, drop: -6, hat: [20, -330, -4] } }, fx: () => gust(),
  more: F => { arm(F, [[38, -96], [116, -100], [132, -206], [34, -290]], { cut: .24 }); arm(F, [[-52, -92], [-142, -100], [-164, -212], [-92, -274]], { cut: .24 }); put(F, U, sillHand, { x: -82, y: -258, rot: -20, s: .5 }); put(F, U, sillHand, { x: 14, y: -278, rot: 2, s: .5, flip: -1 }); } };
