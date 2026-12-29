// Minnow from head to foot for the result picture. Chef units (about 950 tall with hat, feet on y = 0), scaled by S to stand beside cuvenWins() / cuvenLoses() of ../result.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, at, bold, flipLight, rotp, LW } from './ink.mjs';
import { minnowHead, skin, tearDrop } from './bighead.mjs';
import { boot, fist } from './parts2.mjs';
import { spatula } from './tools.mjs';
import { grab } from '../../lib/hands.mjs';
import { trayHand } from './hands3.mjs';
import { burger } from './food_burger.mjs';
export const S = .8, HS = .77, HW = .9, SIT = S * .94;     // size of the figure, of her head as the loser and as the winner; the loser as a whole   // times .9 (winner) and .765 (loser), the size they have in the 1536 x 1080 result picture
const TROU = { fill: '#1F3F78', shade: '#0B1A40', shadeOp: .8, glow: '#5C86CC', glowOp: .6, sx: 9, sy: 8, blur: 7, w: 5 }, TEE = { fill: '#FFFDF6', shade: '#8FA6D6', sx: 12, sy: 11, blur: 8, w: 5 }, STR = '#1B3A6B', FOLD = '#C8904C';
const CLOTH = { fill: '#FFEFCB', shade: '#D9A65E', glow: '#FFFDF2', glowOp: .8, sx: 13, sy: 14, blur: 9, w: 5 }, BOW = { fill: '#FFEFCB', shade: '#D9A65E', sx: 5, sy: 6, blur: 4, w: 5 };
const pocket = (x, y, r, s) => at(x, y, r, s, cel(C([[-46, -44, 's'], [0, -40], [46, -46, 's'], [44, 20], [28, 40], [0, 46], [-30, 40], [-44, 18]]), { fill: '#FF6B57', shade: '#C23A3A', glow: '#FFB49E', sx: 7, sy: 8, blur: 5, w: 5.4 }) +
  line([[-40, -30], [0, -26], [40, -32]], 3.2, { color: '#A82F35' }) + cel(poly([[0, -26], [15, 10], [-15, 10]]), { fill: '#FFFDF6', w: 3.6, detail: dab(poly([[0, -26], [15, 10], [0, 10]]), '#D5DDEE') }) + cel(poly([[-35, -1], [0, 10], [35, -1], [18, 25], [-18, 25]]), { fill: '#FFFDF6', w: 3.6, detail: dab(poly([[35, -1], [0, 10], [0, 25], [18, 25]]), '#D5DDEE') }));
const endOf = t => { const q = t.at(1); return { x: q.p[0], y: q.p[1], rot: Math.atan2(q.tan[1], q.tan[0]) * 180 / Math.PI + 90 }; };
// arm from the shoulder; hand = Fig with its wrist at the origin, pointing up
function arm(F, spine, hand, { turn = 0, s = .88 } = {}) {
  const t = tube(spine.map(p => [p[0], p[1], 19])); F.part(t.d, skin());
  const sl = tube([0, .5, 1].map((u, i) => [...t.at(u * .34).p, [26, 30, 31][i]]), { cap0: .8, cap1: 0 }), e = sl.at(1), n = e.tan, r = 31, p = v => [e.p[0] - n[1] * v + n[0] * (1 - (v / r) ** 2) * 6, e.p[1] + n[0] * v + n[1] * (1 - (v / r) ** 2) * 6];
  F.part(sl.d, { ...TEE, sx: 7, sy: 8, blur: 6, detail: [[.26, .48], [.74, .94]].map(([a, b]) => dab(sl.band(a, b, 9), STR)).join('') });
  F.part(tube([[...p(-r), 9.5], [...p(0), 10.5], [...p(r), 9.5]]).d, { ...TEE, sx: 4, sy: 5, blur: 3 });
  const q = endOf(t); if (hand) F.sub(hand, { x: q.x, y: q.y, rot: q.rot + turn, s }); return q;
}
// leg from the hip; the boot sits on the shin's end, r = its turn (0 = flat on the ground when the shin ends at y -97)
function leg(F, spine, r = 0, s = .84) {
  const t = tube(spine.map((p, i) => [p[0], p[1], p[2] ?? [42, 34, 27][Math.min(2, i)]])); F.part(t.d, TROU);
  const q = t.at(1), c = rotp([4 * s, -116 * s], r); F.sub(boot(), { x: q.p[0] - c[0], y: q.p[1] - c[1], rot: r, s });
}
// trunk around the waist (0,0). sw = hem swing, up = hem flies up, out = flare, bow = strings
function trunk(F, { hem = 0, up = 0, out = 0, str = 0, soaked = 0 } = {}, under) {
  // strings
  const w = str; F.part(tube([[-60, 2, 6], [-108, 30 - w, 8], [-138, 78 - w * 1.8, 9], [-188, 90 - w * 2.6, 10]], { cap1: 0 }).d, BOW);
  F.part(C([[-58, 0, 's'], [-100, -36 - w * .4], [-140, -22 - w * .5], [-136, 10 - w * .4], [-98, 16]]), { ...BOW, over: line([[-66, -1], [-98, -12], [-120, -9]], 3.5, { color: FOLD }) });
  F.part(C([[-58, 2, 's'], [-108, 14], [-128, 48 - w * .3], [-104, 62 - w * .3], [-76, 38]]), { ...BOW, over: line([[-66, 8], [-92, 26], [-106, 40]], 3.5, { color: FOLD }) });
  F.part(C([[-10, -177, 's'], [-56, -159], [-78, -115], [-66, -55], [-64, 15], [58, 15], [66, -55], [96, -105], [92, -149], [48, -177, 's'], [18, -163]]), { ...TEE, detail: [0, 1, 2, 3, 4].map(i => `<path d="M-108 ${-125 + i * 32}Q12 ${-99 + i * 32} 112 ${-137 + i * 33}" fill="none" stroke="${STR}" stroke-width="15"/>`).join('') });
  F.raw(line([[-10, -178], [18, -163], [48, -178]], 11, { color: STR, taper: [.8, .8] }));
  F.raw(cel(tube([[-16, -177, 6], [-24, -145, 6.5], [-30, -111, 7]], { cap0: 0, cap1: 0 }).d, { ...BOW, w: 4.6 }), cel(tube([[54, -177, 6], [72, -149, 6.5], [76, -113, 7]], { cap0: 0, cap1: 0 }).d, { ...BOW, w: 4.6 }));
  F.part(C([[-44, -115, 's'], [18, -101], [88, -121, 's'], [88, -67], [68, -15], [62, 13], [-60, 13], [-56, -55]]), { ...CLOTH, over: line([[-40, -102], [18, -88], [82, -107]], 3.2, { color: FOLD }) });
  const K = a => a.map(([x, y, c]) => { const k = Math.max(0, y) / 160, r = [x * (1 + out * k) + hem * k * k, y - up * k * k]; return c ? [...r, c] : r; });
  F.part(C(K([[-64, -6], [2, 2], [66, -4], [88, 48], [104, 112], [98, 160, 's'], [46, 166], [-4, 174], [-56, 170], [-108, 160, 's'], [-106, 106], [-86, 42]])), { ...CLOTH, over: line(K([[-52, 20], [-76, 82], [-84, 140]]), 5, { color: FOLD, taper: [.1, .4] }) + line(K([[68, 14], [80, 70], [80, 126]]), 4.5, { color: FOLD, taper: [.1, .4] }) + line(K([[-30, 118], [-34, 142], [-32, 164]]), 4.5, { color: FOLD, taper: [.1, .5] }) });
  F.raw(cel(tube([[-65, -9, 9], [2, 7, 10], [70, 1, 9]], { cap0: 0, cap1: 0 }).d, { ...BOW, w: 4.6 })); { const [px, py] = K([[8, 82]])[0]; F.raw(pocket(px, py, hem * .1, .82)); }
}
const swish = l => l.map(p => line(p, 8, { taper: [.05, .4], peak: .7 })).join('');
// the fist on her hip, seen from behind; the spatula hangs in it like a sword
const hip = tilt => grab(bold(LW.k / .8, () => at(0, 0, 0, .8, spatula().toString())), { tilt, k: LW.k, light: LW.light });
const tray = (lift = 0, rot = 0) => trayHand(new Fig({ contour: 0 }).raw(at(4, -88 - lift, rot, 1, burger(212))));
const shadow = (w, op, x = 0) => soft(`<ellipse cx="${x}" cy="4" rx="${w}" ry="${w * .1}" fill="#4B3F6E" opacity="${op}"/><ellipse cx="${x}" cy="7" rx="${w * 1.6}" ry="${w * .14}" fill="#4B3F6E" opacity="${op * .42}"/>`, 7);

// One jump: crouch, take off, the highest point, landing on one foot. The burger is the trophy: the arm on the outer side (left) lifts it free against the sky, the other fist stays on her hip, because beside it stands the score board
export const DANCE = [
  { waist: [-8, -292], rot: 6, sy: .95, legs: [[[-46, -240], [-140, -190], [-112, -97]], [[34, -240], [136, -196], [92, -99]]], toes: [0, 0], trunk: { hem: -8, out: .22, str: -10 }, sh: [170, .5],
    near: [[-54, -128], [-166, -80], [-276, -122], [-292, -214]], far: [[74, -130], [154, -110], [166, -44], [118, -12]], tray: [0, 4], nt: 4, tilt: 12,
    head: { mood: 'happy', x: 26, y: -152, rot: 5, x2: { swing: 0, fly: -6, jaw: 14, drop: 4, hat: [22, -332, 10] } } },
  { waist: [4, -452], rot: 3, sy: 1.05, legs: [[[-34, -396], [-56, -286], [-116, -196]], [[40, -396], [66, -266], [34, -149]]], toes: [44, 32], trunk: { hem: -10, out: -.06, up: -14, str: -40 }, sh: [130, .36],
    near: [[-54, -132], [-166, -118], [-276, -164], [-300, -262]], far: [[74, -134], [152, -120], [164, -50], [116, -16]], tray: [8, -3], nt: -2, tilt: 14,
    head: { mood: 'cheer', x: 26, y: -168, rot: -5, x2: { look: [-.62, -.62], swing: -4, fly: -22, hat: [22, -330, 9], lock: -16, drop: 10 } }, fx: [[[-420, -958], [-438, -974], [-448, -996]], [[-300, -1054], [-302, -1076], [-308, -1098]], [[-194, -970], [-178, -986], [-170, -1008]]] },
  { waist: [6, -508], rot: -5, sy: 1, legs: [[[-36, -462], [-152, -436], [-196, -330]], [[44, -462], [132, -448], [100, -340]]], toes: [52, -14], trunk: { hem: 16, out: .5, up: 58, str: 40 }, sh: [96, .24],
    near: [[-54, -128], [-166, -118], [-276, -152], [-302, -236]], far: [[74, -130], [154, -142], [172, -68], [120, -20]], tray: [54, -12], nt: 0, tilt: 2,
    head: { mood: 'laugh', x: 20, y: -170, rot: -8, x2: { swing: 0, fly: 34, hat: [34, -392, 24], lock: 16, drop: 16, tilt: 4 } }, fx: [[[-250, -250], [-262, -210], [-258, -170]], [[160, -232], [168, -194], [164, -158]]] },
  { waist: [-14, -330], rot: -8, sy: .98, legs: [[[-46, -282], [-66, -190], [-30, -98]], [[40, -286], [102, -262], [138, -188]]], toes: [0, -58], trunk: { hem: 34, out: .16, up: 24, str: 16 }, sh: [140, .46, -10],
    near: [[-54, -128], [-166, -100], [-268, -132], [-290, -218]], far: [[74, -130], [154, -112], [166, -46], [118, -14]], tray: [0, 10], nt: -4, tilt: 12,
    head: { mood: 'laugh2', x: 24, y: -164, rot: 8, x2: { swing: 12, fly: 8, jaw: 26, drop: 20, tilt: 5, hat: [20, -334, 6], lock: 8 } }, fx: [[[152, -328], [186, -320], [214, -300]]] },
];
const HX = 2, HY = -290;     // on the head: middle of the line above the eyebrows
export const crownWin = i => { const p = DANCE[i], h = p.head, a = rotp([HX * HW, HY * HW], h.rot), b = rotp([(h.x + a[0]) / p.sy, (h.y - 8 + a[1]) * p.sy], p.rot), k = S * .9; return [(p.waist[0] + b[0]) * k, (p.waist[1] + b[1]) * k, p.rot + h.rot, 288 * HW * k]; };
export function minnowWin(i) {
  const p = DANCE[i];
  return `<g transform="scale(${S * .9})">` + shadow(...p.sh) + bold(1, () => {
    const G = new Fig({ contour: 4.4 }), U = () => new Fig({ contour: 4.4 }), T = { x: p.waist[0], y: p.waist[1], rot: p.rot, sx: 1 / p.sy, sy: p.sy };
    leg(G, p.legs[1], p.toes[1]); leg(G, p.legs[0], p.toes[0]);
    let F = U(); trunk(F, p.trunk); G.sub(F, T);
    F = U(); arm(F, p.far, hip(p.tilt), { s: .84 }); G.sub(F, T);
    F = U(); arm(F, p.near, tray(...p.tray), { turn: p.nt, s: .96 }); F.sub(new Fig().part(tube([[18, -150, 28], [22, -186, 26]], { cap0: 0, cap1: 0 }).d, skin()), {});
    F.sub(bold(1 / HW, () => minnowHead(p.head.mood, p.head.x2)), { x: p.head.x, y: p.head.y - 8, rot: p.head.rot, s: HW }); G.sub(F, T);
    return (p.fx ? swish(p.fx) : '') + G.toString();
  }) + `</g>`;
}

// Soaked and sulking, chin on her fists. Drawn facing right and mirrored: in the picture she looks to the left. Origin = the seat.
export const crownLose = k => { const a = rotp([HX * HS, HY * HS], 9), q = SIT; return [-(60 + a[0]) * q, (-236 + (k ? 6 : 0) + a[1]) * q, -9, 288 * HS * q]; };
export function minnowLose(k = 0) {
  const body = () => bold(1, () => {
    const G = new Fig({ contour: 4.4 }), y = k ? 6 : 0;
    // far leg, far arm
    leg(G, [[20, -44, 42], [150, -192, 36], [204, -97, 27]], 0);
    { const t = tube([[70, -210 + y, 19], [150, -166, 19], [176, -200, 19], [140, -262 + y, 19]]); G.part(t.d, skin()); }
    // strings, lap of the apron spread on the seat, bent back in stripes
    G.part(tube([[-70, -52, 6], [-120, -40, 8], [-150, -8, 9], [-196, -2, 9]], { cap1: 0 }).d, BOW);
    G.part(C([[-74, -58, 's'], [-112, -92], [-146, -72], [-134, -44], [-100, -42]]), { ...BOW, over: line([[-82, -58], [-110, -66], [-128, -62]], 3.5, { color: FOLD }) });
    G.part(C([[-86, -70], [-92, -24], [-72, 2], [40, 4], [60, -60]]), TROU);
    G.part(C([[-40, -66, 's'], [40, -70], [96, -46], [128, -10, 's'], [84, 4], [20, 2], [-46, 5], [-66, -4, 's'], [-58, -36]]), { ...CLOTH, over: line([[-16, -52], [-26, -26], [-20, -6]], 5, { color: FOLD }) });
    G.part(C([[14, -222 + y, 's'], [-40, -206 + y], [-82, -150 + y * .6], [-90, -90], [-84, -48], [30, -46], [70, -100], [84, -166 + y * .6], [66, -212 + y, 's'], [40, -206 + y]]), { ...TEE, detail: [0, 1, 2, 3, 4, 5].map(i => `<path d="M-120 ${-176 + i * 30 + y * .6}Q-20 ${-168 + i * 30 + y * .6} 110 ${-206 + i * 32 + y * .6}" fill="none" stroke="${STR}" stroke-width="14"/>`).join('') });
    G.raw(cel(tube([[-86, -58, 9], [-20, -48, 10], [40, -52, 9]], { cap0: .5, cap1: 0 }).d, { ...BOW, w: 4.6 }), cel(tube([[6, -218 + y, 7], [-34, -176 + y * .6, 7.5], [-52, -110, 7.5], [-46, -58, 7]], { cap0: 0, cap1: 0 }).d, { ...BOW, w: 4.6 }));
    leg(G, [[-34, -46, 45], [78, -176, 38], [118, -97, 28]], 0);
    // head sunk between the shoulders
    G.sub(new Fig().part(tube([[24, -214 + y, 30], [46, -250 + y, 28]], { cap0: 0, cap1: 0 }).d, skin()), {});
    G.sub(bold(1 / HS, () => minnowHead('sulk', { wet: 1, droop: 1, water: .7, drop: 4, tideTilt: k ? -5 : 4, lock: k ? 26 : 20, redNose: 1, look: k ? [-.5, .5] : [.5, -.2], near: k ? { lid: .3, lidRot: 6 } : { lid: .24, lidRot: 9 }, far: k ? { lid: .3, lidRot: -6 } : { lid: .24, lidRot: -9 }, fish: k ? { x: 6, y: -6, rot: 16, s: 1.1, bend: 6 } : { x: -2, y: 0, rot: -8, s: 1.1 } })), { x: 60, y: -236 + y, rot: 9, s: HS });
    // near arm: elbow on the knee, cheek on the fist
    arm(G, [[-46, -196 + y], [-40, -118 + y * .5], [44, -140 + y * .5], [0, -246 + y]], fist(), { turn: 24, s: .8 });
    return G.toString();
  });
  const dr = (k ? [[-140, -300, .75, 0], [196, -330, .6, 0], [-150, -128, .7, 0], [226, -188, .55, 0]] : [[-142, -236, .8, 0], [196, -262, .7, 0], [-120, -350, .55, 0], [-128, -520, .5, -20]]).map(q => tearDrop(...q)).join('');
  return `<g transform="scale(${SIT})">` + soft(`<ellipse cx="-90" cy="2" rx="210" ry="15" fill="#4B3F6E" opacity=".38"/>`, 6) + `<g transform="scale(-1 1)">${flipLight(() => body() + dr)}</g></g>`;
}
