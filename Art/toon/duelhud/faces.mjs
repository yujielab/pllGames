// faces.mjs: simple stand-in portraits for the portholes, drawn around 0,0 for a glass of radius 60 (the shoulders run out of the picture at the bottom).
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, soft, at, S, COL } from './parts.mjs';
const NAVY = { fill: '#2D3A72', shade: '#12132F', glow: '#7BA0EE' }, CRM = { fill: '#F6ECDB', shade: '#C39A86', glow: '#fff' }, GIN = { fill: '#F9993A', shade: '#C24E14', glow: '#FFD08A' };
const o = (c, k = 1.6, w = 4.4) => ({ ...S(c, k), w }), blush = (x, y) => soft(`<ellipse cx="${x}" cy="${y}" rx="9" ry="7" fill="#F2705A" opacity=".6"/>`, 3);
export function dogFace(mood = 'happy') {
  const F = new Fig({ contour: 3 }), sad = mood !== 'happy';
  F.part(C([[14, -40], [40, -38], [54, -14], [52, 14, 's'], [40, 6], [30, -10]]), o({ ...NAVY, fill: '#25305F' }));
  F.part(C([[-2, -52], [30, -42], [42, -10], [40, 30], [10, 56], [-26, 50], [-42, 20], [-40, -20], [-26, -44]]), o(NAVY));
  F.part(C([[-24, 14], [0, 0], [30, 0], [52, 14], [50, 38], [26, 56], [-6, 54], [-24, 38]]), o(CRM, 1.8));
  F.raw(blush(-15, 20), sad ? line([[2, 40], [14, 32], [28, 38]], 5.5, { taper: [.4, .4] }) :
    cel(C([[-14, 26, 'c'], [12, 33], [44, 21, 'c'], [38, 42], [14, 50], [-6, 42]]), { fill: '#6B1D2E', w: 4, detail: dab(ellipse(16, 50, 17, 9), '#F4747C') + dab(C([[-18, 20, 'c'], [12, 30], [48, 14, 'c'], [42, 30], [12, 38], [-10, 32]]), '#FFFDF6') }),
    eye(-5, -14, 27, 40, { look: sad ? [.6, .5] : [.5, .1], line: 4, pw: .54, ph: .56, lidColor: NAVY.fill }), eye(22, -16, 24, 37, { look: sad ? [.6, .5] : [.5, .1], line: 4, pw: .54, ph: .56, lidColor: NAVY.fill }),
    cel(ellipse(20, 8, 14.5, 10.5), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', sx: 4, sy: 4, blur: 3, lx: 3, ly: 3, w: 4, over: shine(15, 4, 5, 2.8, -14) }),
    line(sad ? [[-22, -36], [-12, -42], [-2, -44]] : [[-20, -38], [-10, -45], [2, -42]], 9, { color: '#E8A050', taper: [.7, .6] }), line(sad ? [[20, -46], [30, -42], [38, -34]] : [[18, -42], [28, -46], [38, -38]], 9, { color: '#E8A050', taper: [.7, .6] }));
  F.part(C([[-20, -44], [-42, -38], [-56, -8], [-58, 22, 's'], [-46, 32, 's'], [-34, 22, 's'], [-28, -2], [-20, -20]]), o(NAVY));
  return at(-2, 3, 0, 1, F.toString());
}
export function catFace(mood = 'sly') {
  const F = new Fig({ contour: 3 }), w = mood === 'worried';
  F.part(C([[-46, -52, 'c'], [-20, -44], [-24, -18], [-44, -14]]), { ...o(GIN), detail: dab('M-42 -44L-26 -34L-38 -18Z', '#F9A890') }).part(C([[46, -52, 'c'], [20, -44], [24, -18], [44, -14]]), { ...o(GIN), detail: dab('M42 -44L26 -34L38 -18Z', '#F9A890') });
  F.part(C([[0, -40], [34, -30], [46, 2], [38, 34], [0, 48], [-38, 34], [-46, 2], [-34, -30]]), { ...o(GIN, 1.8), detail: [[-48, -4, -34, -1], [-48, 6, -36, 7], [48, -4, 35, -1], [48, 6, 37, 7]].map(([a, b, c, d]) => line([[a, b], [c, d]], 6, { color: '#C9541A', taper: [1, .1], peak: .05 })).join('') });
  F.part(C([[-46, 14, 's'], [-26, 14], [0, 10], [26, 14], [46, 14, 's'], [58, 32, 's'], [44, 34], [44, 48, 's'], [28, 44], [0, 54], [-28, 44], [-44, 48, 's'], [-44, 34], [-58, 32, 's']]), o({ ...CRM, fill: '#FFF3DC' }, 1.6));
  const e = { line: 4, pw: .5, ph: .54, lidColor: '#EE8628', look: w ? [-.8, .55] : [-.7, .1], lid: w ? 0 : .3 }, gr = (x, y) => '';
  F.raw(eye(-14, -8, 27, w ? 38 : 34, { ...e, lidRot: 8 }), eye(14, -8, 27, w ? 38 : 34, { ...e, lidRot: -8 }));
  F.raw(w ? cel(C([[-15, 36], [-6, 31], [6, 34], [15, 31], [17, 40], [6, 42], [-6, 45], [-16, 43]]), { fill: '#FFFDF6', w: 4 }) : line([[-16, 32], [0, 37], [22, 27]], 5, { taper: [.3, .3] }),
    cel(C([[-9, 12], [0, 10], [9, 12], [6, 20], [0, 24], [-6, 20]]), { fill: '#F0605A', shade: '#A62A40', sx: 2, sy: 3, blur: 2, w: 3.6, over: shine(-3, 14, 3, 1.8) }));
  // white cap with a navy band
  F.part(C([[-42, -44], [-34, -60], [0, -66], [36, -58], [44, -42], [30, -34], [0, -38], [-30, -34]]), o({ fill: '#FFFDF6', shade: '#8FA9CC', glow: '#fff' }));
  F.part(C([[-32, -40, 's'], [0, -46], [32, -40, 's'], [35, -28, 's'], [0, -34], [-35, -28, 's']]), { ...o({ fill: '#24508F', shade: '#0F2450', glow: '#6FA0E0' }, .8), w: 4 }).raw(cel(ellipse(0, -44, 8, 9), { fill: '#FFC93C', shade: '#C26A12', sx: 2, sy: 3, blur: 2, w: 3.4 }));
  const br = q => w ? [[q * 6, -36], [q * 18, -34], [q * 30, -24]] : [[q * 3, -22], [q * 16, -29], [q * 30, -34]];
  F.raw([-1, 1].map(q => line(br(q), 12, { taper: [.6, .3] }) + line(br(q), 7, { color: '#FFF3DC', taper: [.6, .2] })).join(''));
  return at(0, 7, 0, .97, F.toString());
}
