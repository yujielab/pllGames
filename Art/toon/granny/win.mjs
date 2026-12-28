// Granny Swell wins: she surfs her board on the dry pier. Four frames of one loop. Ground between the feet = 0,0, drawn facing LEFT and mirrored, so she looks to the RIGHT like cuvenWins().
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, put, flipLight, clip } from './ink.mjs';
import { head, FOAM, YEL, CORAL, star, NAVY } from './head.mjs';
import { MOODS } from './moods.mjs';
import { arm, shaka, palmUp } from './body.mjs';
import { cape, trunk, leg, skirt, rot2 } from './body_full.mjs';
import { burger } from '../result/food_burger.mjs';
const CO = '#C98B5A';
// the board seen from the side and a little from above, nose to the left
function board() {
  const F = new Fig({ contour: 4.5 }), d = C([[-372, -58, 's'], [-330, -40], [-220, -18], [-40, -8], [160, -10], [280, -22], [330, -36, 's'], [300, -50], [160, -58], [-60, -56], [-240, -58], [-330, -64]]);
  F.part(tube([[230, -16, 10], [250, 6, 10], [276, 16, 6]]).d, { fill: NAVY, w: 5 });
  F.part(d, { fill: '#FFF4D6', shade: '#D98A5A', shadeOp: .7, glow: '#fff', sx: 4, sy: 12, blur: 6, w: 5.5, detail: dab(poly([[-400, -90], [-236, -90], [-262, 20], [-400, 20]]), CORAL) + dab(poly([[-226, -90], [-200, -90], [-226, 20], [-252, 20]]), YEL) + dab(poly([[190, -90], [214, -90], [240, 20], [212, 20]]), YEL) + dab(poly([[226, -90], [420, -90], [420, 20], [250, 20]]), CORAL),
    over: line([[-352, -55], [-230, -45], [-40, -42], [160, -44], [312, -42]], 5, { color: CO, taper: [.3, .3] }) + line([[-322, -57], [-270, -52], [-214, -50]], 7, { color: '#fff', opacity: .85 }) });
  return F;
}
// neck, hip, head [x, y, rot], knees and feet; arms: L = the shaka arm (front), R = the burger arm (behind)
const K = [
  { b: 6, by: -2, neck: [-58, -338], hip: [30, -196], hd: [-116, -436, -16], kL: [-150, -210], kR: [150, -178], fL: [-200, -52, .3], fR: [140, -20, 1], L: [[-168, -330], [-248, -318], [-318, -352]], hL: [-324, -358, -52], R: [[74, -372], [178, -396], [246, -464], [240, -540]], hR: [240, -546, 12], fl: [30, 2], fr: [34, -24], mid: 12, sway: [.1, .5], sw: 26, j: 20, lag: [8, 3], cl: [9, 2] },
  { b: 0, by: 0, neck: [-4, -396], hip: [-24, -224], hd: [-26, -514, -3], kL: [-132, -184], kR: [104, -178], fL: [-132, -30, .5], fR: [128, -28, .5], L: [[-120, -388], [-206, -410], [-270, -474]], hL: [-276, -482, -22], R: [[110, -408], [200, -432], [246, -512], [236, -592]], hR: [234, -598, -2], fl: [-6, -12], fr: [2, -16], mid: 0, sway: 0, sw: -10, j: 34, lag: [0, -8], cl: [0, -6] },
  { b: -6, by: -2, neck: [62, -340], hip: [-26, -204], hd: [88, -450, 17], kL: [-150, -170], kR: [126, -196], fL: [-158, -14, 1], fR: [146, -42, .3], L: [[-54, -372], [-142, -404], [-206, -480]], hL: [-212, -488, 0], R: [[176, -338], [276, -340], [346, -400], [352, -478]], hR: [352, -484, -10], fl: [-36, -34], fr: [-26, 6], mid: -16, sway: [-.6, -.3], sw: -30, j: 22, lag: [-8, 3], cl: [-9, 2] },
  { b: 0, by: -26, neck: [10, -414], hip: [20, -246], hd: [8, -534, 6], kL: [[-146, -300], [-206, -262]], kR: [104, -192], fL: [-214, -92, .8], fR: [100, -32, 1], L: [[-110, -414], [-190, -446], [-240, -526]], hL: [-244, -534, 6], R: [[112, -426], [204, -450], [256, -526], [252, -606]], hR: [250, -612, 4], fl: [-22, -40], fr: [22, -52], mid: 0, sway: [-.5, .7], sw: 12, j: 40, lag: [2, 9], cl: [0, 10] },
];
function dancer(n) {
  const q = K[n], G = new Fig({ contour: 4.5 }), F = new Fig({ contour: 4.5 });
  G.sub(board(), { rot: q.b, y: q.by * .25 - Math.abs(q.b) * 2 });
  const on = (x, y) => [x, y - x * Math.sin(-q.b * Math.PI / 180) * .55 + (n === 3 ? 0 : 0)];
  arm(F, [[q.neck[0] + 66, q.neck[1] + 52], ...q.R], 31);
  leg(F, [q.hip[0] + 44, q.hip[1] - 8], q.kR, ...on(q.fR[0], q.fR[1]), { up: q.fR[2], flower: [20, '#FFE48A', CORAL] });
  trunk(F, q.neck, q.hip);
  leg(F, [q.hip[0] - 44, q.hip[1] - 2], q.kL, ...on(q.fL[0], q.fL[1]), { up: q.fL[2], flower: [-15, FOAM, CORAL], rot: n === 3 ? 10 : 0 });
  skirt(F, q.hip[0], q.hip[1], { sw: q.sw, rot: (q.hip[0] - q.neck[0]) * -.12, lift: n === 3 ? 22 : 6 });
  arm(F, [[q.neck[0] - 62, q.neck[1] + 50], ...q.L], 31);
  cape(F, q.neck[0], q.neck[1], (q.hd[2] || 0) * .8, { fl: q.fl, fr: q.fr, mid: q.mid, sway: q.sway, w: .94, hs: .8, h: 26 });
  put(F, 1, () => palmUp(at(0, -44, 0, 1, burger(212))), { x: q.hR[0], y: q.hR[1], rot: q.hR[2], s: .96, flip: -1 });
  put(F, 1, () => shaka(), { x: q.hL[0], y: q.hL[1], rot: q.hL[2], s: .98 });
  const m = MOODS.cheer, low = n % 2 === 0;
  put(F, 1, () => head({ ...m, j: q.j, lag: q.lag, cl: q.cl, by: low ? -14 : -26, ...(low ? { mouth: 'grin', eyes: 'open', ey: { look: [n ? .1 : -.6, n ? -.2 : .1] }, near: n ? {} : { kind: 'joy' }, mo: { w: 6, twinkle: 1.3 } } : { mo: { flap: n === 3 ? 10 : 0 } }) }), { x: q.hd[0], y: q.hd[1], rot: q.hd[2], s: 1 });
  G.sub(F, { y: q.by }); return G;
}
const sw = l => l.map(p => line(p, 8, { taper: [.05, .3], peak: .6 })).join('');
const FXL = [sw([[[-436, -396], [-456, -360], [-458, -318]], [[-468, -410], [-492, -370], [-494, -324]], [[322, -20], [356, -34], [378, -60]]]), sw([[[-392, -540], [-412, -508], [-416, -470]]]), sw([[[-340, -540], [-360, -508], [-364, -470]], [[-420, -40], [-440, -64], [-444, -92]], [[440, -480], [456, -444], [454, -404]]]), sw([[[-344, -30], [-376, -22], [-404, -26]], [[330, -14], [360, -8], [388, -14]], [[-318, -572], [-342, -548], [-356, -512]]])];
export const SW = .98;
export const winShadow = n => soft(`<ellipse cx="0" cy="0" rx="${n === 3 ? 270 : 320}" ry="16" fill="#4B3F6E" opacity="${n === 3 ? .3 : .42}"/><ellipse cx="0" cy="6" rx="${n === 3 ? 330 : 380}" ry="24" fill="#4B3F6E" opacity=".18"/>`, 7);
export const grannyWins = (n = 0) => g({ sx: -SW, sy: SW }, flipLight(() => winShadow(n) + dancer(n).toString() + FXL[n]));
