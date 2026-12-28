// Minnow in the shop window, from the waist up. Same scale and sill as windowChef() in ../rivals: origin on the ledge line, middle, about 330 tall. Nothing is drawn below y = 0.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, at, put, turn, bold, sw } from './ink.mjs';
import { minnowHead, skin, tearDrop } from './minnow.mjs';
import { fist, pump, openHand, sillHand, pointYou, openTube } from './gloves.mjs';
import { giggleHand, cupHand } from './hands2.mjs';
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
  F.part(t.d, { ...TEE, sx: 3, sy: 6, blur: 5, w: 5, ink: openTube(t, 8, 5, 2), detail: [[.14, .32], [.56, .76]].map(([p, q]) => dab(t.band(p, q, 6), STRIPE)).join('') });
  F.part(tube([[...v(-h, 1), 6], [...v(0, 5), 6.8], [...v(h, 1), 6]]).d, { ...TEE, sx: 3, sy: 4, blur: 3, w: 4.6 });
  const q = a.at(1); return { x: q.p[0], y: q.p[1], rot: Math.atan2(q.tan[1], q.tan[0]) * 180 / Math.PI + 90 };
}
const swish = l => bold(U, () => l.map(p => line(p, 5, { taper: [.1, .1], peak: .5 })).join(''));
const holding = (tool, y = -62, rot = 0, s = .94) => () => fist(bold(U / HD / s, () => at(4, y, rot, s, tool().toString())));
const HANDS = { pump, open: openHand, giggle: giggleHand, cup: cupHand };

// p: see POSES. Drawn back to front: far arm (screen right), body, near arm, head, hands, water
export function minnowWindow(p) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), id = uid('w'), b = p.body || {}, bt = { x: b.x || 0, y: b.y || 0, rot: b.rot || 0, sx: 1 / (b.sy || 1), sy: b.sy || 1 };
    const hand = (G, h, e) => { if (!h) return; const o = { x: e.x + (h.dx || 0), y: e.y + (h.dy || 0), rot: e.rot + (h.turn || 0), s: h.s || HD, flip: h.flip || 1 }; put(G, U, h.hold ? holding(h.hold, h.ty ?? -62, h.trot || 0, h.ts || .94) : HANDS[h.kind], o); };
    let ef, en;
    if (p.farArm && !p.farFront) { ef = arm(F, p.farArm); if (!p.farHand?.front) hand(F, p.farHand, ef); }
    F.sub(torso(), bt);
    if (p.farArm && p.farFront) { ef = arm(F, p.farArm); hand(F, p.farHand, ef); }
    if (p.nearArm && !p.nearFront) { en = arm(F, p.nearArm); if (!p.nearHand?.front) hand(F, p.nearHand, en); }
    const h = p.head; put(F, U, () => new Fig().sub(minnowHead(h.mood, h.x2), {}), { x: 8 + (h.x || 0), y: -118 + (h.y || 0), rot: h.rot || 0, s: h.s || HS, sy: h.sy || 1 });
    if (p.nearArm && p.nearFront) { en = arm(F, p.nearArm); hand(F, p.nearHand, en); }
    if (p.nearHand?.front && !p.nearFront) hand(F, p.nearHand, en);
    if (p.farHand?.front) hand(F, p.farHand, ef);
    if (p.more) p.more(F);
    for (const [x, flip, s, y] of p.ledge || []) put(T, U, sillHand, { x, y: y ?? -4, s: s || .56, flip });
    if (p.point) put(T, U, pointYou, p.point);
    const lx = bold(U, () => (p.fx ? p.fx() : ''));
    return `<g><clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${F}${lx}${p.water !== undefined ? sea(330, { seed: 2, sway: p.water }) : ''}${T}</g></g>`;
  });
}
// the part of the flood that runs over the front of the sill; goes with soaked_0..1, in front of the ledge
export const minnowSpill = i => { const id = uid('w'); return bold(U, () => `<clipPath id="${id}"><path d="M-600-9H600V300H-600Z"/></clipPath><g clip-path="url(#${id})">${sea(330, { seed: 2, sway: i })}</g>`); };
const flying = (x, y, rot, sy = 1, sx = 1) => F => put(F, U, () => new Fig().sub(patty(), { sx, sy }), { x, y, rot, s: .5 });
const drops = l => l.map(q => drop(...q)).join('');
const N0 = [[-40, -96], [-86, -88], [-112, -62], [-104, -48]];
export const POSES = {
  // tongue in the corner of the mouth, glasses slide further down with every jolt. One toss: load, fling, hang, fall
  cook_0: { body: { x: -12, y: 7, rot: 3, sy: .96 }, farArm: [[34, -86], [61, -44], [91, -26], [90, -52]], farHand: { hold: spatulaToss, turn: -4 }, nearArm: [[-50, -84], [-92, -96], [-122, -80], [-107, -48]], ledge: [[-112, -1]],
    head: { mood: 'focus', x: -26, y: 17, rot: 6, sy: .97, x2: { look: [.95, .5], drop: 4, swing: -8, hat: [22, -334, 9] } }, more: flying(127, -170, 4, .78, 1.1), fx: () => swish([[[78, -190], [74, -178], [78, -166]], [[178, -186], [183, -174], [179, -162]]]) },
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
  gloat_0: { body: { x: -8, y: -2, rot: -4 }, farArm: [[36, -96], [86, -80], [128, -80], [138, -108]], nearArm: [[-52, -96], [-96, -108], [-128, -88], [-112, -52]], ledge: [[-118, -1, .6]], point: { x: 78, y: -72, s: .74, flip: 1 },
    head: { mood: 'laugh', x: -26, y: -2, rot: -13, s: .54, x2: { swing: 10, fly: 10, hat: [22, -346, 14], lock: 6 } }, fx: () => swish([[[-158, -36], [-168, -44], [-172, -58]], [[-162, -12], [-174, -14], [-184, -20]]]) + tearDrop(-112, -262, .5, -30) },
  gloat_1: { body: { x: -4, y: 6, rot: 3, sy: .96 }, farArm: [[40, -88], [88, -68], [130, -72], [138, -104]], nearArm: [[-46, -88], [-100, -84], [-144, -100], [-140, -138]], nearHand: { kind: 'open', flip: -1, s: .54, turn: 4 }, point: { x: 74, y: -74, s: .8, flip: 1 },
    head: { mood: 'laugh2', x: -4, y: 20, rot: 6, s: .54, x2: { jaw: 26, swing: -6, hat: [22, -332, 8], lock: -6 } }, fx: () => tearDrop(-100, -200, .42, -20) },
  soaked_0: { body: { y: -6 }, farArm: [[42, -98], [100, -88], [126, -110], [122, -146]], farHand: { kind: 'pump', turn: 8 }, nearArm: [[-44, -98], [-104, -86], [-134, -108], [-122, -150]], nearHand: { hold: spatula, flip: -1, turn: -8 }, water: 0,
    head: { mood: 'angry', x: 0, y: -22, rot: 4, x2: { water: .8, wet: 1, droop: 1, drop: 6, tideTilt: 6, fish: { x: 4, rot: -12, s: 1.05 } } }, fx: () => swish([[[-160, -216], [-168, -234], [-166, -254]], [[-174, -210], [-184, -232], [-182, -258]]]) + drops([[-98, -150, 0, .5], [150, -200, 30, .55], [96, -196, 14, .4], [-166, -168, -30, .45]]) },
  soaked_1: { body: { y: 2 }, farArm: [[42, -92], [102, -78], [136, -100], [134, -132]], farHand: { kind: 'pump', turn: 14 }, nearArm: [[-44, -92], [-106, -84], [-142, -110], [-138, -154]], nearHand: { hold: spatula, flip: -1, turn: -14 }, water: 1,
    head: { mood: 'angry', x: 4, y: -14, rot: -3, x2: { jaw: 14, water: .8, wet: 1, droop: 1, drop: 8, tideTilt: -7, swing: 8, fish: { x: -6, y: -6, rot: 14, s: 1.05, bend: 5 } } }, fx: () => swish([[[-184, -212], [-196, -228], [-198, -248]], [[-196, -202], [-212, -220], [-216, -244]]]) + drops([[-90, -168, -10, .4], [164, -178, 40, .5], [108, -214, 10, .5], [-172, -140, -40, .5]]) },
  cheer_0: { body: { y: 10, sy: .93 }, farArm: [[42, -86], [96, -72], [122, -96], [104, -130]], farHand: { kind: 'pump', turn: 10 }, nearArm: [[-44, -86], [-102, -74], [-130, -100], [-114, -138]], nearHand: { hold: spatula, flip: -1, turn: -8 },
    head: { mood: 'happy', x: -2, y: 16, rot: 4, sy: .97, x2: { swing: 0, fly: -4, hat: [22, -332, 9] } }, fx: () => '' },
  cheer_1: { body: { y: -20, sy: 1.06 }, farArm: [[42, -116], [92, -120], [124, -158], [122, -204]], farHand: { kind: 'open', flip: -1, turn: 2 }, nearArm: [[-44, -116], [-98, -120], [-130, -160], [-126, -212]], nearHand: { hold: spatula, flip: -1, turn: -2 },
    head: { mood: 'cheer', x: 0, y: -34, rot: -5, x2: { swing: 0, fly: 26, hat: [30, -388, 20], lock: 14 } }, fx: () => swish([[[-160, -246], [-166, -266], [-162, -286]], [[166, -230], [174, -248], [172, -268]]]) },
  ouch: { body: { x: 8, y: 6, rot: 6, sy: .95 }, farArm: [[50, -90], [104, -98], [136, -128], [134, -166]], farHand: { kind: 'open', flip: -1, turn: 10 }, nearArm: [[-34, -90], [-88, -98], [-122, -134], [-130, -168]], nearHand: { kind: 'open', flip: 1, turn: -14 },
    head: { mood: 'ouch', x: 14, y: 12, rot: 13, sy: .9, x2: { drop: -10, tilt: -14, swing: 20, fly: 26, hat: [20, -424, 34], lock: 24 } }, fx: () => swish([[[-82, -286], [-96, -302], [-112, -312]], [[-52, -306], [-58, -324], [-68, -338]], [[-100, -262], [-120, -268], [-134, -268]]]) },
  serve: { body: { x: -6, y: -4, rot: 2 }, farArm: [[42, -98], [92, -94], [126, -124], [118, -168]], farHand: { hold: handBell, turn: 12, ty: -50, ts: .9 }, nearArm: [[-48, -96], [-100, -76], [-120, -110], [-92, -146]], nearHand: { kind: 'cup', turn: -8, front: 1, s: .5 },
    head: { mood: 'call', x: -8, y: -6, rot: 5, x2: { far: { shut: 'joy' }, look: [.6, -.2], drop: 6, hat: [22, -342, 13], swing: -4 } }, fx: () => swish([[[96, -300], [92, -318], [96, -334]], [[182, -296], [198, -306], [212, -308]], [[186, -262], [202, -262], [216, -256]]]) },
};
// somebody has poked her: up in the air, glasses and all
POSES.start = { body: { y: -16, sy: 1.05 }, farArm: [[42, -112], [94, -108], [128, -140], [128, -184]], farHand: { kind: 'open', flip: -1, turn: 10 }, nearArm: [[-44, -112], [-98, -108], [-132, -138], [-132, -182]], nearHand: { kind: 'open', flip: 1, turn: -10 },
  head: { mood: 'panic', x: 2, y: -26, rot: 4, x2: { swing: 0, fly: 28, hat: [34, -404, 22], lock: 22, drop: -12, tilt: -10 } }, fx: () => swish([[[-172, -214], [-184, -230], [-190, -250]], [[172, -218], [184, -234], [190, -254]], [[-150, -274], [-158, -292], [-158, -310]], [[158, -278], [166, -296], [166, -314]]]) };
// a small fist, but a very angry one
POSES.fist_0 = { body: { x: -4, y: -2, rot: -2 }, farArm: [[40, -96], [92, -100], [126, -130], [116, -172]], farHand: { kind: 'pump', turn: 2, front: 1, s: .56 }, nearArm: [[-50, -92], [-96, -106], [-128, -86], [-112, -50]], ledge: [[-116, -1, .58]],
  head: { mood: 'angry', x: -10, y: 2, rot: 5, x2: { swing: 6, fly: 6, hat: [22, -336, 8], lock: 8 } }, fx: () => swish([[[166, -204], [176, -220], [176, -240]], [[180, -184], [194, -198], [198, -216]], [[72, -196], [66, -212], [68, -226]]]) };
POSES.fist_1 = { body: { x: -2, y: 5, rot: 1, sy: .97 }, farArm: [[42, -90], [98, -82], [136, -100], [128, -140]], farHand: { kind: 'pump', turn: 20, front: 1, s: .56 }, nearArm: [[-48, -88], [-96, -100], [-128, -82], [-112, -50]], ledge: [[-116, -1, .58]],
  head: { mood: 'angry', x: -4, y: 13, rot: 9, x2: { jaw: 16, swing: -6, fly: -4, hat: [22, -330, 6], lock: -6 } }, fx: () => swish([[[178, -152], [188, -168], [188, -188]], [[86, -172], [80, -186], [82, -200]]]) };
// the first frame of the toss with the eyes shut
POSES.blink = { ...POSES.cook_0, head: { ...POSES.cook_0.head, x2: { ...POSES.cook_0.head.x2, shut: 'blink' } } };
