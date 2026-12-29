// Minnow in the room: big bust leaning in to the right in the 1536 x 1080 frame, nose tip at NOSE, one hand on the bun, the spatula high behind her.
// roomBody() = everything but the head; roomFace(mood) = the head on its place; NECK = the point on which the head turns; minnowDuel(k) = both.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, uid, mix, bold, at, sw, put } from './ink.mjs';
import { skin } from './bighead.mjs';
import { roomHead, TIP, ROOM } from './duelhead.mjs';
import { claim } from './duel_hands.mjs';
import { grip, CORAL } from '../../lib/hands.mjs';
export const NOSE = [744, 480];
const NAVY = '#17355E', TEE = { fill: '#FFFDF6', shade: '#8C97C8', shadeOp: .7 }, APR = { fill: '#FFF1D4', shade: '#D9A873', shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 14, blur: 12, w: 5.5 }, ST = '#C9955C', RIM = '#FFC46E';
const rim = (p, w = 10, op = .85) => soft(line(p, w * 1.6, { color: RIM, taper: [.2, .1], peak: .4, opacity: op }), 3.5) + line(p, w * .55, { color: '#FFF0BE', taper: [.1, .1], peak: .4, opacity: op });
const form = (sp, b = 26) => { const t = tube(sp, { cap0: .32, cap1: 0 }); return { t, P: (u, v, c) => { const a = t.at(u), w = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * b, q = [a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]; return c ? [...q, c] : q; } }; };
const pocketBoat = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#FF6B57', shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`;
// striped sleeve with a white roll
function sleeve(F, spine, bands) { const t = tube(spine, { cap0: .5, cap1: .2 }), e = t.at(.98), h = spine[spine.length - 1][2], n = e.tan, v = (s, k) => [e.p[0] + n[0] * k - n[1] * s, e.p[1] + n[1] * k + n[0] * s];
  F.part(t.d, { ...TEE, w: 5.2, sx: 4, sy: 14, blur: 8, detail: bands.map(([a, b]) => dab(t.band(a, b, 14), NAVY)).join('') });
  F.part(tube([[...v(-h, 2), 13], [...v(0, 13), 15], [...v(h, 2), 13]]).d, { ...TEE, w: 5, sx: 6, sy: 7, blur: 4 }); }
// her spatula, middle of the grip at (0, 0), blade up
export function roomSpatula() {
  const S = new Fig({ contour: 4 });
  S.part(tube([[0, -60, 6.5], [0, -142, 6.5]], { cap0: 0, cap1: 0 }).d, { fill: '#C9D6E6', w: 4.5 });
  S.part(C([[-27, -132, 's'], [27, -132, 's'], [45, -153], [55, -256, 's'], [-55, -256, 's'], [-45, -153]]), { fill: '#DCE7F2', shade: '#7F93B8', glow: '#fff', glowOp: .9, sx: 11, sy: 9, blur: 0, shadeOp: .6, w: 5.5, over: [-23, 0, 23].map(q => `<rect x="${q - 6}" y="-232" width="12" height="58" rx="6" fill="${INK}"/>`).join('') });
  return S;
}
const HS = 1.15, ROT = 6;
export const NECK = [500, 596];
const RAD = Math.PI / 180, NOSED = { x: NOSE[0] - HS * (TIP[0] * Math.cos(ROT * RAD) - TIP[1] * Math.sin(ROT * RAD)), y: NOSE[1] - HS * (TIP[0] * Math.sin(ROT * RAD) + TIP[1] * Math.cos(ROT * RAD)) };
// where the head stands; some moods turn it a little on the neck (`turn` in degrees)
const place = mood => { const t = (ROOM[mood]?.turn || 0), c = Math.cos(t * RAD), q = Math.sin(t * RAD), x = NOSED.x - NECK[0], y = NOSED.y - NECK[1]; return { x: NECK[0] + x * c - y * q, y: NECK[1] + x * q + y * c, rot: ROT + t, s: HS }; };
// a place on the head -> the place in the frame
export const onFace = (mood, x, y) => { const p = place(mood), a = p.rot * RAD; return [p.x + HS * (x * Math.cos(a) - y * Math.sin(a)), p.y + HS * (x * Math.sin(a) + y * Math.cos(a))]; };
export const crownOf = mood => [...onFace(mood, 4, -272), place(mood).rot, 268 * HS];
export function bodyFig() {
  const F = new Fig({ contour: 4.5 });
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
  // near arm swung high behind her with the spatula
  F.part(tube([[300, 760, 33], [206, 798, 32], [128, 764, 31], [100, 670, 30], [122, 566, 29]]).d, skin({ sx: 9, sy: 11, blur: 7, over: line([[110, 736], [92, 684], [100, 628]], 8, { color: '#FFF1DC', opacity: .7 }) }));
  sleeve(F, [[400, 696, 60], [324, 726, 57], [246, 776, 50]], [[.2, .38], [.6, .8]]);
  F.sub(grip(roomSpatula(), { tilt: 9, handle: CORAL, k: 1 / 1.36 }), { x: 122, y: 572, rot: 3, s: 1.36 });
  // apron
  const strap = q => cel(tube(q.map(b => [...b, 12])).d, { ...APR, w: 5, sx: 4, sy: 4, blur: 3 });
  F.raw(strap([P(.36, .1), P(.26, .1), P(.14, .12), P(.03, .2), [488, 604]]), strap([P(.38, .62), P(.24, .66), P(.1, .73), [540, 640]]));
  // short neck, goes on under the head so that the head can turn
  F.part(tube([[500, 634, 42], [510, 580, 44], [530, 520, 44]], { cap0: 0, cap1: .5 }).d, skin({ sx: 12, sy: 6, blur: 9, w: 5.2, shadeOp: .7 }));
  { const c = [[446, 588], [476, 630], [514, 653], [551, 655]]; F.raw(line(c, 31, { taper: [.85, .85] }), line(c, 20, { color: NAVY, taper: [.85, .85] })); }
  F.part(C([P(.62, .07, 'c'), P(.62, .2), P(.62, .4), P(.62, .6), P(.62, .9, 'c'), P(.8, .97), P(1.02, .97, 'c'), P(1.02, .5), P(1.02, .12, 'c'), P(.8, .1)]), { ...APR, over: line([P(.66, .76), P(.76, .8), P(.88, .78)], 7, { color: ST }) + line([P(.66, .2), P(.76, .18), P(.88, .2)], 6, { color: ST }) });
  F.part(C([P(.34, .03, 'c'), P(.34, .34), P(.34, .67, 'c'), P(.48, .76), P(.64, .9, 'c'), P(.64, .5), P(.64, -.02, 'c'), P(.48, -.0)]), { ...APR, over: line([P(.365, .07), P(.365, .34), P(.365, .64)], 3, { color: ST, taper: [1, 1] }) + line([P(.58, .8), P(.53, .68), P(.5, .58)], 5, { color: ST }) });
  F.part(tube([[...P(.62, -.05), 11], [...P(.635, .25), 14], [...P(.635, .6), 14], [...P(.62, 1.0), 12]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: '#D9A873', sx: 3, sy: 6, blur: 3, w: 5 });
  { const p = P(.79, .44); F.raw(pocketBoat(p[0], p[1], 5, .96)); }
  claim(F, 588, 736, -16, .67, 1);
  return F;
}
export const roomBody = () => bold(1, () => bodyFig().toString());
// the head where it belongs in the frame; chin up = the whole head turns on the neck
export const faceFig = mood => { const F = new Fig({ contour: 4.5 }); F.sub(bold(1 / HS, () => roomHead(mood)), place(mood)); return F; };
export const roomFace = mood => bold(1, () => faceFig(mood).toString());
export const minnowDuel = (k = 0) => roomBody() + roomFace(k ? 'glare' : 'grin');
// Somebody stands there against the sun, but who? One flat shape; the sun stands low behind the barrel, so the light runs down the side of her face.
export const roomShadow = () => `<filter id="msh" filterUnits="userSpaceOnUse" x="-100" y="0" width="1100" height="1300" color-interpolation-filters="sRGB"><feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2.4" intercept="-.7"/></feComponentTransfer><feOffset in="a" dx="-8" dy="2.5" result="o"/><feComposite in="a" in2="o" operator="out" result="r"/><feMorphology in="o" operator="dilate" radius="1" result="p"/><feComposite in="a" in2="p" operator="in" result="q"/><feFlood flood-color="#2A1F52"/><feComposite in2="q" operator="in" result="s"/><feFlood flood-color="#FFB27A"/><feComposite in2="r" operator="in" result="l"/><feMerge><feMergeNode in="s"/><feMergeNode in="l"/></feMerge></filter><g filter="url(#msh)">${roomBody()}${roomFace('grin')}</g>`;
