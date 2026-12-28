// Minnow in the face-off: big bust leaning in to the right, nose tip at NOSE in the 1536 x 1080 frame, same frame, hand on the bun and spatula as faceCuven() in ../faceoff.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, mix, bold, at, sw, put } from './ink.mjs';
import { SKIN, SKIN_S, SKIN_G, CREASE, BLUSH, HAIR, HAIR_S, HAIR_G, BROW, GOLD, skin, hat, tearDrop } from './minnow.mjs';
import { fist, claim, spatula } from './duel_hands.mjs';
export const NOSE = [744, 480];
const NAVY = '#17355E', TEE = { fill: '#FFFDF6', shade: '#8C97C8', shadeOp: .7 }, APR = { fill: '#FFF1D4', shade: '#D9A873', shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 14, blur: 12, w: 5.5 }, ST = '#C9955C', RIM = '#FFC46E';
const rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: RIM, taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
// egg eye with the hazel iris, straight angry lid
function eyeD(cx, cy, w, h, { rot = 0, px = 0, py = 0, iw = .5, ih = .5, lid = [-40, -10], under = 0, twitch = 0 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .34], [w / 2, h * .04], [w * .36, h * .4], [0, h / 2], [-w * .36, h * .4], [-w / 2, h * .04], [-w * .4, -h * .34]]), id = uid('e'), gr = uid('i'), rx = 88 * iw / 2 * Math.min(1, w / 70), ry = h * ih / 2;
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath><radialGradient id="${gr}" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#DDE06A"/><stop offset=".5" stop-color="#C2943A"/><stop offset="1" stop-color="#7E5426"/></radialGradient></defs><path d="${e}" fill="#FFFEF9"/><g clip-path="url(#${id})">` +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#${gr})" stroke="${INK}" stroke-width="${sw(4)}"/><ellipse cx="${px}" cy="${py - ry * .05}" rx="${rx * .64}" ry="${ry * .66}" fill="${INK}"/><ellipse cx="${px - rx * .3}" cy="${py - ry * .3}" rx="${rx * .3}" ry="${ry * .26}" fill="#fff"/><circle cx="${px + rx * .4}" cy="${py + ry * .42}" r="${rx * .15}" fill="#fff"/>` +
    soft(`<path d="M${-w} ${lid[0]}L${w} ${lid[1]}" stroke="#7F93C8" stroke-width="22" opacity=".6"/>`, 5) +
    `<path d="M${-w} ${-h}H${w}V${lid[1]}Q0 ${(lid[0] + lid[1]) / 2 + 5} ${-w} ${lid[0]}Z" fill="${mix(SKIN, SKIN_S, .25)}"/><path d="M${-w} ${lid[0]}Q0 ${(lid[0] + lid[1]) / 2 + 5} ${w} ${lid[1]}" fill="none" stroke="${INK}" stroke-width="${sw(10)}"/>` +
    (under ? `<path d="M${-w} ${h}V${h / 2 - under}Q0 ${h / 2 - under * 1.9} ${w} ${h / 2 - under}V${h}Z" fill="${mix(SKIN, SKIN_S, .12)}"/><path d="M${-w} ${h / 2 - under}Q0 ${h / 2 - under * 1.9} ${w} ${h / 2 - under}" fill="none" stroke="${INK}" stroke-width="${sw(4.4)}"/>` : '') +
    `</g><clipPath id="${id}b"><path d="M${-w} ${lid[0]}Q0 ${(lid[0] + lid[1]) / 2 + 5} ${w} ${lid[1]}V${h / 2 - under + (under ? 0 : 20)}Q0 ${h / 2 - under * 1.9 + (under ? 0 : 20)} ${-w} ${h / 2 - under + (under ? 0 : 20)}Z"/></clipPath><path d="${e}" fill="none" stroke="${CREASE}" stroke-width="3" opacity=".35"/><path d="${e}" clip-path="url(#${id}b)" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/></g>`;
}
// head turned almost to the profile: the button nose is the tip. Chin near (0,0), nose tip at TIP
export const TIP = [170, -146];
export function duelHead(k = 0) {
  const F = new Fig({ contour: 3.8 }), hair = { fill: HAIR, shade: HAIR_S, shadeOp: .72, glow: HAIR_G, glowOp: .6, sx: 12, sy: 13, lx: 9, ly: 10, blur: 7, w: 5.5 }, d = k ? 7 : 0, gy = -160 + d;
  F.part(C([[-96, -306], [-116, -338], [-140, -350], [-176, -338, 'c'], [-150, -368], [-112, -370], [-76, -340]]), { ...hair, sx: 4, sy: 5, blur: 3 });
  F.part(C([[-84, -316], [-96, -360], [-122, -388], [-164, -400, 'c'], [-116, -416], [-72, -392], [-48, -350], [-40, -320]]), { ...hair, sx: 5, sy: 5, blur: 3, over: line([[-122, -402], [-92, -386], [-74, -356]], 6, { color: HAIR_G, taper: [.1, .2] }) });
  // bob, blown back by the lunge
  F.part(C([[0, -352], [-86, -336], [-150, -284], [-182, -210], [-194, -146], [-212, -112], [-248, -100, 's'], [-216, -74], [-172, -56], [-116, -44], [-60, -50, 's'], [-40, -120], [60, -200], [96, -260], [92, -310], [56, -344]]), { ...hair, over: line([[-158, -226], [-168, -170], [-170, -126]], 11, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[-140, -150], [-150, -106], [-130, -74], [-90, -62]], 5, { color: HAIR_S, opacity: .8, taper: [.05, .4] }) + line([[-172, -112], [-184, -92], [-206, -92]], 5, { color: HAIR_S, opacity: .8, taper: [.05, .3] }) });
  // far lens and far eye peep out behind the bridge of the nose
  const lens = (x, y, rx, ry, r) => { const q = `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="none" stroke=`; return `${q}"${INK}" stroke-width="${sw(10)}"/>${q}"${GOLD}" stroke-width="5.2"/>`; };
  F.edge(ellipse(112, -196, 27, 56), 1.5); F.raw(eyeD(112, -196, 52, 114, { rot: 4, px: 9, py: 10, iw: .62, ih: .5, lid: k ? [22, -4] : [6, -34], under: k ? 16 : 8 }));
  // face
  const face = [[-70, -290], [-92, -200], [-98, -126], [-86, -70], [-46, -24], [16, -8], [68, -10], [102, -27], [116, -54], [114, -80], [120, -100], [112, -122], [100, -150], [98, -196], [106, -240], [100, -290], [40, -330]];
  F.part(C(face), { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 16, sy: 15, blur: 12, w: 5.5, over: soft(`<ellipse cx="-34" cy="-92" rx="32" ry="21" fill="${BLUSH}" opacity=".55"/>`, 8) + rim([[100, -30], [68, -13], [16, -11], [-42, -26]], 9, .8) });
  // ear
  const ear = [[-72, -174], [-90, -196], [-114, -193], [-124, -166], [-113, -137], [-95, -122], [-82, -126]];
  F.part(C(ear), { fill: SKIN, shade: SKIN_S, sx: 0, sy: 7, blur: 4, shadeOp: .4, w: 5, ink: C(ear, false), over: line([[-83, -163], [-96, -178], [-109, -167], [-104, -148], [-94, -154]], 4, { color: CREASE }) }); F.raw(dab('M-72-206L-85-190L-86-174L-68-158L-60-200Z', SKIN));
  // eye
  F.raw(eyeD(28, -192, 100, 132, { rot: -3, px: 20, py: 14, iw: .62, ih: .5, lid: k ? [-22, 26] : [-56, 6], under: k ? 20 : 9 }), line([[-20, k ? -200 : -214], [-36, k ? -206 : -222], [-46, k ? -218 : -238]], 7, { taper: [1, .1], peak: .05 }), line([[-22, k ? -188 : -196], [-38, k ? -190 : -200], [-52, k ? -198 : -208]], 7, { taper: [1, .1], peak: .05 }));
  // clenched grin that climbs up the cheek, tongue tip in the corner
  const g = C([[-26, -114 - d * .4, 'c'], [2, -84], [44, -70], [84, -74], [112, -88, 'c'], [106, -56], [76, -38], [34, -36], [-4, -58]]);
  F.raw(cel(g, { fill: '#FFFEF9', shade: '#C9BFD0', shadeOp: .7, sx: 2, sy: 7, blur: 4, w: 5.2, over: line([[-18, -92], [10, -64], [50, -53], [108, -72]], 4.2, { color: '#A79BBE', taper: [.4, .4] }) }),
    line([[-38, -120 - d * .4], [-29, -111 - d * .4], [-15, -110]], 6, { taper: [.2, .4] }), line([[40, -25], [56, -21], [72, -25]], 4, { color: CREASE, taper: [.1, .1] }));
  F.raw([[-52, -112], [-38, -100], [-56, -92], [-22, -92], [-36, -80]].map(([x, y]) => dab(ellipse(x, y, 3.8, 3.2), '#C96F3E', .85)).join(''));
  // glasses
  const temple = `M-32 ${gy - 6}Q-50 ${gy - 14} -84 ${gy - 14 - d}`;
  F.raw(`<path d="${temple}" fill="none" stroke="${INK}" stroke-width="${sw(9.5)}" stroke-linecap="round"/><path d="${temple}" fill="none" stroke="${GOLD}" stroke-width="4.8" stroke-linecap="round"/>`, lens(28, gy, 60, 61, -3), lens(120, gy + 1, 30, 56, 4), line([[-16, gy + 16], [-9, gy + 32], [5, gy + 42]], 6.5, { color: '#fff', taper: [.3, .3] }), line([[104, gy + 20], [108, gy + 32], [116, gy + 40]], 5, { color: '#fff', taper: [.3, .3] }));
  if (k) F.raw(`<g transform="translate(72 ${gy - 44})">${dab(C([[0, -26, 'c'], [4, -4, 's'], [26, 0, 'c'], [4, 4, 's'], [0, 26, 'c'], [-4, 4, 's'], [-26, 0, 'c'], [-4, -4, 's']]), '#fff')}</g>`);
  // button nose, the tip of everything
  const nose = [[104, -158], [126, -170], [152, -169], [169, -153], [167, -134], [149, -121], [124, -119], [106, -130]];
  F.part(C(nose), { fill: mix(SKIN, '#F58A6A', .32), shade: '#D2553A', shadeOp: .6, sx: 9, sy: 11, blur: 6, w: 5.2, over: shine(132, -155, 11, 6, -8) + rim([[167, -142], [150, -127], [124, -123]], 5, .7) });
  // fringe
  const fr = C([[-86, -170, 's'], [-118, -208], [-134, -262], [-104, -326], [-20, -360], [60, -350], [110, -312], [128, -262], [126, -224, 's'], [108, -250], [74, -266], [30, -274], [-8, -302, 's'], [-26, -276], [-52, -250], [-76, -214]]);
  F.part(fr, { ...hair, over: line([[-104, -240], [-82, -280], [-42, -310]], 9, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[18, -308], [70, -294], [106, -254]], 7, { color: HAIR_G, opacity: .7, taper: [.1, .1] }) });
  { const id = uid('hs'); F.raw(`<clipPath id="${id}"><path d="${fr}"/></clipPath><g clip-path="url(#${id})">${soft(`<path d="M-70-348L10-320L86-314L110-358Z" fill="${HAIR_S}" opacity=".75"/>`, 7)}</g>`); }
  F.raw(line([[-34, -264 + d], [16, -262 + d], [72, -222 + d]], 17, { color: BROW, taper: [.35, .75], peak: .6 }), line([[96, -224 + d], [116, -240 + d], [144, -250 + (k ? -4 : 0)]], 15, { color: BROW, taper: [.8, .3], peak: .3 }));
  F.sub(hat(), { x: 4, y: -334, rot: 4 + (k ? 3 : 0), s: .84 });
  return F;
}
const form = (sp, b = 26) => { const t = tube(sp, { cap0: .32, cap1: 0 }); return { t, P: (u, v, c) => { const a = t.at(u), w = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * b, q = [a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]; return c ? [...q, c] : q; } }; };
const pocketBoat = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#FF6B57', shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`;
// striped sleeve with a white roll
function sleeve(F, spine, bands) { const t = tube(spine, { cap0: .5, cap1: .2 }), e = t.at(.98), h = spine[spine.length - 1][2], n = e.tan, v = (s, k) => [e.p[0] + n[0] * k - n[1] * s, e.p[1] + n[1] * k + n[0] * s];
  F.part(t.d, { ...TEE, w: 5.2, sx: 4, sy: 14, blur: 8, detail: bands.map(([a, b]) => dab(t.band(a, b, 14), NAVY)).join('') });
  F.part(tube([[...v(-h, 2), 13], [...v(0, 13), 15], [...v(h, 2), 13]]).d, { ...TEE, w: 5, sx: 6, sy: 7, blur: 4 }); }
export function minnowDuel(k = 0) {
  const F = new Fig({ contour: 4.5 }), HS = .97, rot = 15 + (k ? 1 : 0), a = rot * Math.PI / 180, hx = NOSE[0] - HS * (TIP[0] * Math.cos(a) - TIP[1] * Math.sin(a)), hy = NOSE[1] - HS * (TIP[0] * Math.sin(a) + TIP[1] * Math.cos(a));
  // apron strings fly behind her
  F.part(tube([[196, 960, 13], [120, 930, 17], [84, 980, 20], [20, 990, 22]], { cap1: 0 }).d, { ...APR, w: 5 });
  F.part(C([[210, 950, 's'], [150, 880], [70, 880], [64, 934], [130, 962]]), { ...APR, w: 5, over: line([[200, 946], [146, 916], [104, 912]], 6, { color: ST }) });
  F.part(C([[210, 956, 's'], [130, 966], [96, 1024], [142, 1056], [190, 1010]]), { ...APR, w: 5, over: line([[200, 968], [158, 992], [136, 1022]], 6, { color: ST }) });
  // far arm to the burger
  F.part(tube([[478, 722, 32], [512, 804, 30], [566, 812, 29], [612, 764, 28]]).d, skin({ sx: 8, sy: 11, blur: 7 }));
  sleeve(F, [[474, 680, 44], [500, 748, 46], [526, 794, 44]], [[.3, .5], [.74, .94]]);
  // trunk
  const B = form([[504, 618, 64, 42], [420, 728, 106, 82], [338, 868, 126, 122], [280, 1010, 134], [262, 1200, 152]]), P = B.P;
  F.part(B.t.d, { ...TEE, sx: 22, sy: 14, blur: 13, w: 5.5, detail: Array.from({ length: 9 }, (_, i) => dab(B.t.band(.07 + i * .092, .07 + i * .092 + .04, 30), NAVY)).join('') });
  { const cr = []; for (let i = 0; i <= 14; i++) cr.push(P(.6, i / 14)); const id = uid('tr'), tr = poly([...cr, ...[.7, .8, .9, 1].map(u => P(u, 1.12)), P(1, -.12), P(.7, -.12)]); // trousers show behind the apron
    F.raw(`<clipPath id="${id}"><path d="${B.t.d}"/></clipPath><g clip-path="url(#${id})">${cel(tr, { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 8, blur: 9, lx: 14, ly: 8, w: 0 })}</g><path d="${B.t.d}" fill="none" stroke="${INK}" stroke-width="5.5"/>`); }
  F.part(C([[466, 600], [494, 560], [520, 520], [590, 560], [566, 606], [548, 634], [514, 630], [484, 618]]), skin({ sx: 12, sy: 4, blur: 9, w: 5.2 }));
  { const c = [[456, 590], [484, 626], [518, 646], [556, 650]]; F.raw(line(c, 29, { taper: [.8, .8] }), line(c, 19, { color: NAVY, taper: [.8, .8] })); }
  // near arm swung high behind her with the spatula
  F.part(tube([[300, 760, 33], [206, 796, 32], [128, 760, 31], [104, 660, 29], [126, 556, 28]]).d, skin({ sx: 9, sy: 11, blur: 7, over: line([[112, 730], [96, 676], [104, 620]], 8, { color: '#FFF1DC', opacity: .7 }) }));
  sleeve(F, [[400, 696, 60], [324, 726, 57], [246, 776, 50]], [[.2, .38], [.6, .8]]);
  fist(F, 128, 488, 6 + k * 3, .94, 1, f => spatula(f, 128, 488, 12 + k * 4, 1));
  // apron
  const strap = q => cel(tube(q.map(b => [...b, 12])).d, { ...APR, w: 5, sx: 4, sy: 4, blur: 3 });
  F.raw(strap([P(.36, .1), P(.26, .1), P(.14, .12), P(.06, .16)]), strap([P(.38, .62), P(.24, .66), P(.08, .74)]));
  F.part(C([P(.62, .07, 'c'), P(.62, .2), P(.62, .4), P(.62, .6), P(.62, .9, 'c'), P(.8, .97), P(1.02, .97, 'c'), P(1.02, .5), P(1.02, .12, 'c'), P(.8, .1)]), { ...APR, over: line([P(.66, .76), P(.76, .8), P(.88, .78)], 7, { color: ST }) + line([P(.66, .2), P(.76, .18), P(.88, .2)], 6, { color: ST }) });
  F.part(C([P(.34, .03, 'c'), P(.34, .34), P(.34, .67, 'c'), P(.48, .76), P(.64, .9, 'c'), P(.64, .5), P(.64, -.02, 'c'), P(.48, -.0)]), { ...APR, over: line([P(.365, .07), P(.365, .34), P(.365, .64)], 3, { color: ST, taper: [1, 1] }) + line([P(.58, .8), P(.53, .68), P(.5, .58)], 5, { color: ST }) });
  F.part(tube([[...P(.62, -.05), 11], [...P(.635, .25), 14], [...P(.635, .6), 14], [...P(.62, 1.0), 12]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: '#D9A873', sx: 3, sy: 6, blur: 3, w: 5 });
  { const p = P(.79, .44); F.raw(pocketBoat(p[0], p[1], 5, .96)); }
  F.sub(bold(1 / HS, () => duelHead(k)), { x: hx, y: hy, rot, s: HS });
  claim(F, 588, 736, -16, .67, 1);
  return bold(1, () => F.toString());
}
