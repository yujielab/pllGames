// Granny Swell wins: she surfs her board on the dry pier, right at its nose. Four frames of one loop. Ground between the feet = 0,0, drawn facing LEFT and mirrored, so she looks to the RIGHT like cuvenWins().
// Buttons and score boards stand close to her: in the finished picture nothing goes further to the right than 200 (here: x -200), nothing further to the left than 450. So both arms go up: the burger outside, the shaka beside her hat.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, put, flipLight, clip } from './ink.mjs';
import { head, FOAM, YEL, CORAL, star, NAVY } from './head.mjs';
import { MOODS } from './moods.mjs';
import { arm, shaka, palmUp } from './body.mjs';
import { cape, trunk, leg, skirt, rot2 } from './body_full.mjs';
import { burger } from '../result/food_burger.mjs';
const CO = '#C98B5A';
// the board seen from the side and a little from above, nose to the left, 622 long: from x -182 to 440
const BX = x => (x + 372) * .886 - 182;
function board() {
  const F = new Fig({ contour: 4.5 }), d = C([[-372, -58, 's'], [-330, -40], [-220, -18], [-40, -8], [160, -10], [280, -22], [330, -36, 's'], [300, -50], [160, -58], [-60, -56], [-240, -58], [-330, -64]]);
  F.part(tube([[230, -16, 10], [250, 6, 10], [276, 16, 6]]).d, { fill: NAVY, w: 5 });
  F.part(d, { fill: '#FFF4D6', shade: '#D98A5A', shadeOp: .7, glow: '#fff', sx: 4, sy: 12, blur: 6, w: 5.5, detail: dab(poly([[-400, -90], [-236, -90], [-262, 20], [-400, 20]]), CORAL) + dab(poly([[-226, -90], [-200, -90], [-226, 20], [-252, 20]]), YEL) + dab(poly([[190, -90], [214, -90], [240, 20], [212, 20]]), YEL) + dab(poly([[226, -90], [420, -90], [420, 20], [250, 20]]), CORAL),
    over: line([[-352, -55], [-230, -45], [-40, -42], [160, -44], [312, -42]], 5, { color: CO, taper: [.3, .3] }) + line([[-322, -57], [-270, -52], [-214, -50]], 7, { color: '#fff', opacity: .85 }) });
  return F;
}
// neck, hip, head [x, y, rot], knees and feet; arms: L = the shaka arm (front), R = the burger arm (behind)
export const K = [
  { b: 5, by: -2, neck: [36, -336], hip: [84, -196], hd: [30, -450, -9], kL: [-36, -204], kR: [214, -176], fL: [-60, -36, .4], fR: [176, -20, 1], L: [[-92, -322], [-150, -404], [-150, -506], [-120, -586]], hL: [-116, -596, 4], R: [[152, -366], [246, -392], [306, -460], [308, -530]], hR: [308, -538, 9], fl: [26, 2], fr: [30, -20], mid: 12, sway: [.1, .5], sw: 26, j: 20, lag: [7, 3], cl: [8, 2] },
  { b: 0, by: 0, neck: [58, -394], hip: [22, -224], hd: [66, -510, 5], kL: [-56, -190], kR: [150, -178], fL: [-58, -32, .5], fR: [166, -28, .5], L: [[-80, -376], [-146, -454], [-148, -552], [-116, -630]], hL: [-112, -640, 6], R: [[172, -404], [268, -428], [324, -512], [330, -604]], hR: [330, -612, -2], fl: [-4, -14], fr: [2, -16], mid: 0, sway: 0, sw: -10, j: 34, lag: [0, -8], cl: [0, -6] },
  { b: -5, by: -2, neck: [80, -340], hip: [16, -204], hd: [90, -452, 10], kL: [-64, -178], kR: [160, -196], fL: [-62, -23, .8], fR: [172, -40, .4], L: [[-50, -324], [-134, -388], [-146, -486], [-118, -568]], hL: [-113, -578, 9], R: [[196, -336], [290, -356], [346, -444], [344, -560]], hR: [344, -568, -5], fl: [-34, -30], fr: [-22, 4], mid: -16, sway: [-.6, -.3], sw: -30, j: 22, lag: [-7, 3], cl: [-8, 2] },
  { b: 0, by: -26, neck: [62, -412], hip: [58, -246], hd: [66, -530, 2], kL: [[-68, -300], [-126, -264]], kR: [140, -192], fL: [-108, -82, .76], fR: [138, -32, 1], L: [[-76, -398], [-142, -480], [-144, -582], [-114, -662]], hL: [-110, -672, 2], R: [[172, -424], [268, -450], [326, -534], [324, -626]], hR: [324, -634, 3], fl: [-20, -40], fr: [22, -52], mid: 0, sway: [-.5, .7], sw: 12, j: 40, lag: [2, 9], cl: [0, 10] },
];
function dancer(n) {
  const q = K[n], G = new Fig({ contour: 4.5 }), F = new Fig({ contour: 4.5 });
  G.sub(board(), { sx: .886, x: BX(0), rot: q.b, y: q.by * .25 - Math.abs(q.b) * 2 });
  const on = (x, y) => [x, y - x * Math.sin(-q.b * Math.PI / 180) * .55 + (n === 3 ? 0 : 0)];
  arm(F, [[q.neck[0] + 66, q.neck[1] + 52], ...q.R], 31);
  leg(F, [q.hip[0] + 44, q.hip[1] - 8], q.kR, ...on(q.fR[0], q.fR[1]), { up: q.fR[2], flower: [20, '#FFE48A', CORAL] });
  trunk(F, q.neck, q.hip);
  leg(F, [q.hip[0] - 44, q.hip[1] - 2], q.kL, ...on(q.fL[0], q.fL[1]), { up: q.fL[2], flower: [-15, FOAM, CORAL], rot: n === 3 ? 10 : 0, fold: n === 3 && [[-52, -250], [-74, -259], [-98, -266]] });
  skirt(F, q.hip[0], q.hip[1], { sw: q.sw, rot: (q.hip[0] - q.neck[0]) * -.12, lift: n === 3 ? 22 : 6 });
  arm(F, [[q.neck[0] - 62, q.neck[1] + 50], ...q.L], 31);
  cape(F, q.neck[0], q.neck[1], (q.hd[2] || 0) * .8, { fl: q.fl, fr: q.fr, mid: q.mid, sway: q.sway, w: .94, hs: .8, h: 26 });
  put(F, 1, () => palmUp(at(0, -44, 0, 1, burger(212))), { x: q.hR[0], y: q.hR[1], rot: q.hR[2], s: .96, flip: -1 });
  put(F, 1, () => shaka(), { x: q.hL[0], y: q.hL[1], rot: q.hL[2], s: .92 });
  const m = MOODS.cheer, low = n % 2 === 0;
  put(F, 1, () => head({ ...m, j: q.j, lag: q.lag, cl: q.cl, by: low ? -14 : -26, ...(low ? { mouth: 'grin', eyes: 'open', ey: { look: [n ? .1 : -.6, n ? -.2 : .1] }, near: n ? {} : { kind: 'joy' }, mo: { w: 6, twinkle: 1.3 } } : { mo: { flap: n === 3 ? 10 : 0 } }) }), { x: q.hd[0], y: q.hd[1], rot: q.hd[2], s: 1 });
  G.sub(F, { y: q.by }); return G;
}
const sw = l => l.map(p => line(p, 8, { taper: [.05, .3], peak: .6 })).join('');
const wag = (x, y) => [[[x + 26, y - 2], [x + 34, y - 19], [x + 32, y - 38]], [[x + 45, y + 4], [x + 55, y - 19], [x + 52, y - 45]]];                    // the hand shakes: two arcs at the little finger
const FXL = [sw([[[432, -474], [446, -442], [446, -404]], [[372, -70], [396, -84], [410, -106]], ...wag(-36, -710)]),
  sw([[[220, -888], [206, -906], [196, -928]], [[328, -908], [328, -930], [332, -954]], [[428, -876], [442, -892], [452, -912]]]),                          // ta-da
  sw([[[352, -96], [378, -106], [396, -124]], ...wag(-23, -685)]), sw([[[424, -40], [440, -22], [444, 0]], [[-172, -34], [-186, -20], [-190, 0]], ...wag(-34, -815)])];
export const winHead = n => ({ x: K[n].hd[0], y: K[n].hd[1] + K[n].by, rot: K[n].hd[2], s: 1 });
export const SW = .98;
export const winShadow = n => soft(`<ellipse cx="122" cy="0" rx="${n === 3 ? 230 : 280}" ry="16" fill="#4B3F6E" opacity="${n === 3 ? .3 : .42}"/><ellipse cx="122" cy="6" rx="${n === 3 ? 280 : 325}" ry="24" fill="#4B3F6E" opacity=".18"/>`, 7);
export const grannyWins = (n = 0) => g({ sx: -SW, sy: SW }, flipLight(() => winShadow(n) + dancer(n).toString() + FXL[n]));
