// nephew.mjs: the roller is the naughty nephew of the big wave (bay/gulper.mjs): the same eyes, small, on its crest, and two arms of water for a hug. Seen from the front.
// face(i): 0, 0 = middle of the crest. 0 up to something, 1 takes a deep breath with his eyes pressed shut, 2 blissful. arm(i): the arm on the RIGHT, 0, 0 = shoulder on the crest; 0 lifted, 1 wide open. xScale -1 = the other one.
import * as K from '../bay/gulper.mjs';
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, at, svg } from '../../lib/toon.mjs';
const { B, P, fx, grad, clip, puffs, drops, garland } = K, WATER = '#1B80A2';
const E = [{ x: -47, y: -74, w: 88, h: 124, rot: -4 }, { x: 46, y: -78, w: 80, h: 116, rot: 6 }];
const defs = () => B.defs();
// a curl of foam on his head: he is still a boy
const curl = (x, y, rot, s = 1) => at(x, y, rot, s, String(new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(C([[-20, 16, 's'], [-22, -10], [-10, -36], [16, -48], [38, -38], [40, -18], [24, -10], [16, -20, 's'], [24, -26], [12, -30], [4, -12], [16, 6], [20, 18, 's']]), { fill: '#FBFFFC', shade: '#8FD3DC', shadeOp: .9, sx: 5, sy: 7, blur: 0, w: 5 })));
export function face(i = 0) {
  const e = i === 1 ? E.map((q, k) => ({ ...q, y: q.y + 12, h: q.h - 22, w: q.w + 4 })) : E;
  let s = curl(4, -140 + (i === 1 ? 26 : 0), i === 1 ? 14 : -4, 1.02) + K.mounds(e, { grow: [15, 14], melt: 34 });
  s += K.eyes(e, i === 0 ? [{ look: [.35, .75], lid: .24, lidRot: 9, pw: .46, ph: .42 }, { look: [.05, .75], lid: .24, lidRot: 9, pw: .48, ph: .43 }] : { shut: i === 1 ? 'tight' : 'joy' });
  s += K.brow(e[1].x + 6, e[1].y - e[1].h / 2 - 8 + [2, 6, -8][i], 78, [-14, -12, 12][i]) + K.brow(e[0].x - 6, e[0].y - e[0].h / 2 - 8 + [2, 6, -8][i], 84, [14, 12, -10][i], { flip: -1 });
  // foam where he looks out of the crest
  s += garland([[-118, -8], [-66, 4], [0, 8], [66, 2], [116, -12]], 17, .2, { reps: 2, m: 10 });
  // mouth on the face of the wave
  if (i === 0) s += line([[-60, 58], [-30, 82], [14, 88], [58, 70], [84, 38]], 12, { taper: [.4, .5], peak: .5 }) + line([[70, 30], [88, 32], [98, 48]], 8, { taper: [.2, .2] }) + line([[-72, 50], [-64, 62], [-52, 66]], 8, { taper: [.2, .2] }) + freckles;
  if (i === 1) { const m = ellipse(2, 74, 22, 27); s += new Fig({ contour: 3, dx: 1.6, dy: 2.4 }).part(ellipse(2, 74, 34, 38), { fill: '#7FE0DC', shade: '#1B80A2', glow: '#F4FFFB', sx: 7, sy: 8, lx: 6, ly: 6, blur: 5, w: 6 }) + cel(m, { fill: '#6B1D2E', shade: '#2A0812', shadeOp: .9, sx: -5, sy: -7, blur: 3, w: 6 }) + [[[-128, 46], [-94, 56], [-54, 66]], [[-124, 108], [-92, 100], [-54, 88]], [[132, 44], [98, 54], [58, 66]], [[128, 108], [96, 100], [58, 88]]].map(q => line(q, 9, { color: '#F6FFFB', taper: [.1, .5], peak: .8 })).join(''); }
  if (i === 2) { const d = [[-78, 40, 's'], [-40, 58], [6, 62], [54, 54], [90, 32, 's'], [84, 76], [48, 112], [4, 120], [-42, 108], [-72, 78]];
    s += K.blush(-104, 40, 30, 20, .8) + K.blush(114, 34, 30, 20, .8) + K.mouth(d, dab(C([[-46, 128], [-28, 96], [6, 88], [42, 94], [60, 128]]), '#F4747C') + line([[-28, 97], [6, 88], [42, 95]], 4.5, { taper: [.4, .4] }) + dab(C([[-20, 50], [-18, 74], [8, 78], [28, 74], [30, 50]]), '#FFFDF6') + line([[-19, 56], [-17, 74], [8, 78], [28, 74], [30, 54]], 4.5, { taper: [.6, .6] }) + line([[6, 60], [7, 77]], 3.6)) + line([[-92, 34], [-80, 32], [-70, 44]], 8, { taper: [.2, .2] }) + line([[82, 24], [94, 26], [100, 40]], 8, { taper: [.2, .2] }); }
  return defs() + s + (i === 1 ? '' : drops([[-126, -96, 6], [128, -110, 7], [142, -76, 4.5]]));
}
const freckles = [[-104, 34], [-90, 44], [-108, 50], [112, 22], [124, 32], [108, 38]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="4.6" ry="3.8" fill="#1B80A2" opacity=".8"/>`).join('');
// ---------- arms ----------
const sleeve = sp => { const t = tube(sp, { cap0: .4, cap1: .6 }), g = grad([[0, '#D6FBEF'], [.35, '#7FE0DC'], [.7, '#39B3C5'], [1, '#1F8DAE']], 0, 0, .5, 1), s = (k, w, a = .06, b = .97) => { const q = []; for (let i = 0; i <= 8; i++) { const c = t.at(a + (b - a) * i / 8); q.push([c.p[0] + (k < 0 ? c.l[0] - c.p[0] : c.r[0] - c.p[0]) * Math.abs(k), c.p[1] + (k < 0 ? c.l[1] - c.p[1] : c.r[1] - c.p[1]) * Math.abs(k), w * Math.sin(Math.PI * (i + .6) / 9.2)]); } return tube(q).d; };
  return g.def + `<path d="${t.d}" transform="translate(4 6)" fill="#145F88" stroke="#145F88" stroke-width="9" stroke-linejoin="round"/><path d="${t.d}" fill="none" stroke="#145F88" stroke-width="7" stroke-linejoin="round"/>` + fx('e1', P(t.d, g.fill)) + clip(t.d, fx('e1', P(s(.62, 7), '#1B80A2', .7) + P(s(.1, 4, .2, .8), '#C9F6EA', .8) + P(s(-.62, 6, .04, .9), '#F6FFFB', .95))); };
const palm = [[-26, -6], [-38, -46], [-30, -84], [4, -96], [36, -82], [42, -44], [26, -6]];
const HAND = [
  { rot: 12, fingers: [[[-20, -76, 17], [-34, -112, 17], [-36, -142, 15]], [[2, -84, 17], [0, -124, 17], [4, -156, 15]], [[24, -76, 16], [32, -112, 16], [42, -138, 14]], [[-30, -44, 15], [-58, -62, 14], [-78, -90, 12]]] },
  { rot: 40, fingers: [[[-20, -76, 17], [-44, -112, 17], [-60, -140, 15]], [[2, -84, 17], [-4, -128, 17], [-8, -162, 15]], [[24, -76, 16], [40, -114, 16], [54, -144, 14]], [[-30, -44, 15], [-64, -52, 14], [-94, -72, 12]]] }];
export const ARM = [[[0, 30, 40], [66, 58, 36], [120, 14, 31], [118, -56, 27]], [[0, 30, 40], [92, 48, 38], [186, 6, 32], [244, -76, 27]]];
export function arm(i = 0) {
  const sp = ARM[i], [x, y] = sp[3], h = HAND[i];
  return defs() + sleeve(sp) + fx('e1', puffs([[-30, 10, 20], [-34, 40, 24], [-22, 68, 22], [4, 82, 17], [-8, -10, 16], [14, -14, 11]].map((q, k) => [...q, 500 + k]))) + K.glove(x + (i ? 6 : 0), y - 6, { rot: h.rot, s: 1.02, palm, fingers: h.fingers, lines: [[[-12, -84], [-18, -104], [-24, -122]], [[13, -86], [15, -104], [18, -124]]] }) + drops(i ? [[150, 84, 8], [206, 60, 6], [286, -20, 7], [70, 108, 6]] : [[132, 78, 8], [168, 30, 6], [60, 112, 6]]);
}
export default () => svg(1500, 1000, '<rect width="1500" height="1000" fill="#4EC6CC"/>', ...[0, 1, 2].map(i => at(250 + i * 500, 260, 0, 1, face(i))), at(560, 800, 0, 1, face(2)), at(690, 800, 0, 1, arm(1)), `<g transform="translate(430 800) scale(-1 1)">${arm(1)}</g>`, at(1180, 800, 0, 1, arm(0)));
