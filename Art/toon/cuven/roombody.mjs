// Cuven from the waist up for the room, leaning in to the right, in the coordinates of the 1536 x 1080 frame. The head is drawn separately (roomhead.mjs) and turns on NECK.
//   roomBody({ t })    t = 1: the tail and the spatula twitch            roomShadow()  body and head as one dark shape before the low sun
//   tall(draw)         stretches the lowest strip, so that the figure reaches y 1170 on tall screens
import { INK, C, cel, Fig, line, dab, tube, soft, poly, clip, uid, flipLight } from '../result/toon.mjs';
import { grip, union } from '../../lib/hands.mjs';
import { fur, lock, FUR_G } from '../faceoff/base_cuven.mjs';
import { bend } from '../rivals/cuven_head.mjs';
import { rim } from '../faceoff/head_keel.mjs';
import { growSleeve } from '../faceoff/sleeves.mjs';
import { claim, spatula } from '../faceoff/hands.mjs';
import { rimLight, tuft } from './fur.mjs';
export const NECK = [500, 578], NOSE = [748, 480];
const NAVY = '#17355E', APR = '#FFF1D4', APR_S = '#D9A873', GLV = '#FFFDF6', ST = '#C9955C';
const form = (sp, b = 26) => { const t = tube(sp, { cap0: .8, cap1: 0 }); return { t, P: (u, v, c) => { const a = t.at(u), w = Math.sin(Math.max(0, Math.min(1, v)) * Math.PI) * b, q = [a.l[0] + (a.r[0] - a.l[0]) * v + a.tan[0] * w, a.l[1] + (a.r[1] - a.l[1]) * v + a.tan[1] * w]; return c ? [...q, c] : q; } }; };
const pocket = (x, y, r, s) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s})">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: '#FF6B57', shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5,
  over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="9" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`;
// a furry limb with tufts on it: one outline round everything, light along the sunny side
export function furry(F, shapes, o = {}, w = 5) { const d = union(...shapes); F.edge(d, w * .5 + 4); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${w * 2 - 1}" stroke-linejoin="round"/>`, cel(d, fur({ ...o, w: 0, over: rimLight(d, 5.5, 5.5) + (o.over || '') }))); }

export function roomBody({ t: tw = 0 } = {}) {
  const F = new Fig({ contour: 4.5 });
  // wagging tail: he enjoys this
  const wg = p => bend(p, [140, 1080], 9 * tw, 260), tail = C(wg([[190, 1120], [150, 1010], [100, 960], [60, 900, 'c'], ...lock([60, 900], [44, 800], [28, 880], 1, .16), ...lock([28, 880], [-16, 800], [-10, 890], 1, .16), ...lock([-10, 890], [-66, 850], [-40, 930], 1, .16), ...lock([-40, 930], [-88, 940], [-30, 990], 1, .16), [10, 1050], [90, 1120]]));
  F.part(tail, fur({ over: rimLight(tail, 7, 5) + line(wg([[130, 1060], [60, 990], [16, 900]]), 10, { color: FUR_G, opacity: .45 }) }));
  // far arm, on its way to the burger
  furry(F, [tube([[450, 720, 42], [506, 796, 40], [568, 806, 38], [612, 762, 34]]).d, [[610, 806], ...tuft([600, 834], [[[600, 884], [562, 846]], [[536, 886], [514, 830]]], -1, .2), [530, 796], [590, 790]]], { sx: 9, sy: 12 });
  { const t = tube([[440, 680, 56], [494, 750, 56], [530, 790, 50]], { cap0: .3, cap1: .2 }), e = t.at(.97), m = [(e.l[0] + e.r[0]) / 2 + e.tan[0] * 17, (e.l[1] + e.r[1]) / 2 + e.tan[1] * 17];
    F.part(t.d, { fill: '#E9EAF6', shade: '#8C97C8', shadeOp: .7, w: 5, sx: 4, sy: 14, blur: 7, detail: [[.3, .46], [.68, .84]].map(([a, b]) => dab(t.band(a, b, 12), NAVY)).join('') });
    F.part(tube([[...e.l, 14], [...m, 16], [...e.r, 14]]).d, { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', w: 5, sx: 5, sy: 6, lx: 5, ly: 5, blur: 3 }); }
  // trunk: one leaning pear, hips far back
  const B = form([[470, 590, 86, 52], [388, 696, 150, 104], [300, 830, 182, 178], [246, 980, 184], [226, 1130, 178]]), P = B.P;
  F.part(B.t.d, { fill: GLV, shade: '#8C97C8', shadeOp: .7, sx: 24, sy: 14, blur: 14, w: 5.5, detail: Array.from({ length: 9 }, (_, i) => dab(B.t.band(.06 + i * .092, .06 + i * .092 + .038, 30), NAVY)).join(''), over: rim([P(.12, .0), P(.17, .0), P(.23, .0)], 9) });
  { const cr = []; for (let i = 0; i <= 14; i++) cr.push(P(.58, i / 14)); // trousers show behind the apron
    F.raw(clip(B.t.d, cel(poly([...cr, ...[.6, .7, .8, .9, 1].map(u => P(u, 1.12)), P(1, -.1), P(.6, -.1)]), { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 8, blur: 9, lx: 14, ly: 8, w: 0 })), `<path d="${B.t.d}" fill="none" stroke="${INK}" stroke-width="5.5"/>`); }
  // near arm, swung high behind him with the spatula; the elbow is shaggy
  furry(F, [tube([[270, 706, 42], [176, 760, 42], [92, 722, 40], [78, 626, 37], [120, 552, 34]]).d, [[150, 760], ...tuft([140, 792], [[[100, 838], [94, 786]], [[34, 812], [58, 752]], [[8, 744], [44, 694]]], -1, .22), [70, 680], [110, 720]]], { sx: 10, sy: 12, over: line([[88, 706], [70, 648], [86, 590]], 7, { color: FUR_G, opacity: .45 }) });
  growSleeve(F, [[383, 688, 97], [330, 670, 92], [246, 704, 74], [170, 750, 56]], '', {}, { top: .1, low: .46, bands: [[.05, .15], [.32, .42], [.6, .7], [.87, .96]], fold: null });
  const sp = flipLight(() => { const S = new Fig({ contour: 4 }); spatula(S, 0, 16, 0, .9); return S.toString(); });
  F.sub(grip(sp, { tilt: -11 - 5 * tw, light: -1 }), { x: 124, y: 562, rot: 7 + 2 * tw, sx: -1.16, sy: 1.16 });
  // apron: straps first, they run over the shoulder
  const ap = { fill: APR, shade: APR_S, shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 14, blur: 12, w: 5.5 };
  const strap = q => cel(tube(q.map(a => [...a, 12])).d, { fill: APR, shade: APR_S, w: 5, sx: 4, sy: 4, blur: 3 });
  F.raw(clip(B.t.d, strap([P(.36, .07), P(.26, .03), P(.18, -.04), P(.12, -.16)])), `<path d="${poly([.1, .14, .18, .22, .26, .3, .34, .38].map(u => P(u, 0)), false)}" fill="none" stroke="${INK}" stroke-width="5.5"/>`, strap([P(.38, .5), P(.24, .6), P(.06, .7)]));
  F.part(C([P(.58, -.04, 'c'), P(.58, .2), P(.58, .4), P(.58, .6), P(.58, .8, 'c'), P(.8, .84), P(1.05, .82, 'c'), P(1.05, .5), P(1.05, -.14, 'c'), P(.8, -.1)]), { ...ap, over: line([P(.62, .7), P(.76, .74), P(.9, .72)], 7, { color: ST }) + line([P(.62, .06), P(.74, .02), P(.88, .03)], 6, { color: ST }) + line([P(.62, .56), P(.7, .58), P(.8, .56)], 5, { color: ST }) });
  F.part(C([P(.33, .0, 'c'), P(.33, .28), P(.33, .55, 'c'), P(.46, .66), P(.6, .8, 'c'), P(.6, .5), P(.6, .02, 'c'), P(.46, -.02)]), { ...ap, over: line([P(.355, .04), P(.355, .28), P(.355, .53)], 3, { color: ST, taper: [1, 1] }) + line([P(.54, .72), P(.5, .6), P(.48, .5)], 5, { color: ST }) });
  F.part(tube([[...P(.58, -.04), 11], [...P(.595, .25), 14], [...P(.595, .6), 14], [...P(.58, 1.02), 12]], { cap0: .5, cap1: .5 }).d, { fill: '#FFE3B0', shade: APR_S, sx: 3, sy: 6, blur: 3, w: 5 });
  { const p = P(.77, .36); F.raw(pocket(p[0], p[1], 6, 1.02)); }
  // shadow of the head on neck and shoulder
  F.raw(clip(B.t.d, `<g style="mix-blend-mode:multiply">` + soft('<ellipse cx="512" cy="598" rx="112" ry="62" transform="rotate(18 512 598)" fill="#6F79B4" opacity=".7"/>', 13) + '</g>'));
  claim(F, 588, 736, -16, .67, 1);
  return F;
}
// Everything below y 1086 is a stretched strip; Cuven's tail ends in a point where it begins.
const Y = 1086, H = 8, K = 11;
export function tall(draw, t = 0, ink = INK) { const a = uid('bu'), b = uid('bu');
  return `<clipPath id="${a}"><path d="M-200-100H1800V${Y}H-200Z"/></clipPath><clipPath id="${b}"><path d="M48 ${Y - .1}H1800V${Y + H}H48Z"/></clipPath><g transform="translate(0 ${Y}) scale(1 ${K}) translate(0 ${-Y})"><g clip-path="url(#${b})">${draw()}</g></g><g clip-path="url(#${a})">${draw()}</g><path d="M${33.4 + t * 3.4} ${Y - .5}H53V${Y + 24}L48 ${Y + 21}Z" fill="${ink}"/>`; }
// Body and head as one flat shape before the low sun: warm rim on every edge that looks at it. ONE colour, no ink; the code puts two white eyes on EYES.
export const EYES = [580, 391];
export function roomShadow(head) {
  const id = uid('rs'), body = roomBody().toString(), all = () => body + `<g transform="translate(${NECK})">${head}</g><path d="M590 300L662 326L700 420L690 452L600 440Z"/>`;
  return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-300" y="0" width="1500" height="1400" color-interpolation-filters="sRGB"><feFlood flood-color="#2A1F52"/><feComposite in2="SourceAlpha" operator="in" result="d"/><feOffset in="SourceAlpha" dx="-9" dy="3" result="o"/><feComposite in="SourceAlpha" in2="o" operator="out" result="r"/><feFlood flood-color="#FFB27A"/><feComposite in2="r" operator="in" result="w"/><feMerge><feMergeNode in="d"/><feMergeNode in="w"/></feMerge></filter><g filter="url(#${id})">${tall(all, 0, '#2A1F52')}</g>`;
}
