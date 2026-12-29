// props.mjs: what the last laughs leave behind. shopSign(): a small board on a string, 0, 0 = the middle of his collar, the letters are set by the code at SIGN. signature(): the octopus signs with a small self-portrait in one line.
// lipPrint(): a kiss on the glass. suitcase(): the luggage of the fish. All in units of the sheet, origin = middle unless said otherwise.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, at, svg, rng } from '../../lib/toon.mjs';
const W = 4.4, D = Math.PI / 180;
export const SIGN = [2, 88, -4, 150];
export function shopSign() {
  const F = new Fig({ contour: 3.2, dx: 1.6, dy: 2.4 }), R = { fill: '#EBC68C', shade: '#A9682F', glow: '#FFF0C4', sx: 1.5, sy: 3, lx: 1.5, ly: 2, blur: 1.5, w: 3.8 };
  for (const sp of [[[-38, -6, 4], [-54, 24, 4], [-74, 56, 4]], [[38, -8, 4], [58, 18, 4], [76, 46, 4]]]) { const t = tube(sp); F.part(t.d, { ...R, detail: [.12, .26, .4, .54, .68, .82, .95].map(u => { const a = t.at(u), b = t.at(Math.min(1, u + .06)); return line([a.l, b.r], 2.4, { color: '#A9682F' }); }).join('') }); }
  const G = new Fig({ contour: 3.6, dx: 1.8, dy: 3 }), board = C([[-94, -34, 's'], [-40, -38], [30, -36], [92, -39, 's'], [97, -30], [94, 4], [97, 32, 's'], [90, 38], [66, 36, 's'], [58, 41, 's'], [46, 37, 's'], [-20, 39], [-90, 36, 's'], [-96, 28], [-93, -4]]);
  G.part(board, { fill: '#C98B5A', shade: '#6F3F2C', shadeOp: .65, glow: '#F3C795', sx: 7, sy: 9, lx: 5, ly: 5, blur: 5, w: W + .4, over: line([[-88, 31], [-20, 33], [50, 31]], 3, { color: '#8A5536', taper: [.2, .2] }) + line([[88, -26], [90, 0], [89, 24]], 3, { color: '#8A5536', taper: [.2, .2] }) });
  G.raw(cel(C([[-83, -25, 's'], [0, -28], [83, -28, 's'], [85, 0], [83, 25, 's'], [0, 28], [-83, 26, 's'], [-85, 0]]), { fill: '#FFF4D8', shade: '#E2B277', shadeOp: .7, sx: 5, sy: 6, blur: 3, w: 3.4, over: line([[-70, 18], [-30, 21], [10, 19]], 2.6, { color: '#EBCB94', taper: [.1, .1] }) + line([[24, -21], [56, -20], [72, -21]], 2.6, { color: '#EBCB94', taper: [.1, .1] }) }));
  for (const [x, y] of [[-76, -31], [77, -33]]) G.raw(cel(ellipse(x, y, 6, 6), { fill: '#F2C14B', shade: '#A9682F', glow: '#FFF6C0', sx: 2, sy: 2, lx: 2, ly: 2, blur: 1, w: 3 }));
  F.sub(G, { x: SIGN[0], y: SIGN[1], rot: SIGN[2] });
  // it was inside the wave: weed on one corner
  const w = new Fig({ contour: 2.8, dx: 1.4, dy: 2 }); for (const sp of [[[-84, 54, 7], [-104, 78, 8], [-94, 108, 7], [-104, 134, 3]], [[-72, 52, 6], [-78, 76, 7], [-68, 98, 6], [-74, 116, 3]]]) w.part(tube(sp).d, { fill: '#3FA66B', shade: '#176046', glow: '#B4EBA6', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 3.8 });
  w.part(C([[-104, 56, 's'], [-88, 40], [-64, 42], [-56, 54], [-72, 64], [-92, 66]]), { fill: '#3FA66B', shade: '#176046', glow: '#B4EBA6', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: 3.8 });
  return F + String(w) + [[62, 142, 6], [84, 150, 4.4]].map(([x, y, r]) => cel(C([[x, y - r * 1.9, 's'], [x + r * .85, y], [x, y + r], [x - r * .85, y]]), { fill: '#8FE3F5', shade: '#2F86D6', glow: '#fff', sx: 2, sy: 2, lx: 1.5, ly: 1.5, blur: 1, w: 3 })).join('');
}
// one stroke of a wide brush: loops of arms, the head, the flourish below. Violet ink with the light rim of the blots
export function signature() {
  const q = [[[-118, 26, 3], [-104, 40, 6], [-84, 34, 8], [-74, 8, 7], [-62, 30, 8], [-46, 40, 8], [-36, 12, 6], [-44, -24, 6], [-36, -58, 9], [-6, -74, 12], [26, -62, 11], [36, -28, 7], [30, 8, 6], [42, 38, 8], [58, 30, 8], [68, 4, 6], [80, 30, 8], [98, 38, 8], [116, 20, 5], [126, -4, 2]],
    [[-112, 78, 2], [-60, 62, 9], [10, 60, 12], [70, 66, 9], [116, 80, 6], [128, 66, 5], [112, 56, 4], [88, 72, 3], [64, 96, 1.5]]].map(sp => tube(sp).d);
  const all = q.join('') + ellipse(-18, -30, 6.5, 9) + ellipse(12, -32, 6.5, 9) + ellipse(142, 34, 7, 6) + ellipse(-134, 60, 5, 4.6) + tube([[-18, -4, 3], [-4, 6, 4.4], [14, -4, 3]]).d;
  return `<path d="${all}" fill="none" stroke="#FFFDF6" stroke-width="11" stroke-linejoin="round" opacity=".9"/><path d="${all}" fill="#35296A" stroke="${INK}" stroke-width="2.4" stroke-linejoin="round"/>` + line([[-32, -50], [-20, -62], [-4, -66]], 5, { color: '#fff', taper: [.3, .2] }) + line([[-46, 62], [6, 58], [50, 60]], 4, { color: '#8E7DE6', taper: [.1, .1] });
}
export function lipPrint() {
  const up = C([[-86, -4, 's'], [-58, -30], [-26, -46], [0, -32, 's'], [28, -48], [60, -30], [88, -6, 's'], [54, -4], [26, 2], [0, -3], [-26, 2], [-56, -2]]), lo = C([[-76, 8, 's'], [-40, 10], [0, 8], [42, 10], [78, 6, 's'], [54, 34], [22, 48], [-6, 50], [-36, 44], [-60, 28]]), r = rng(5), gaps = [];
  for (const [d, y0, y1] of [[up, -44, 0], [lo, 10, 48]]) for (let i = 0; i < 13; i++) { const x = -72 + i * 12 + r() * 5, k = 1 - Math.abs(x) / 100, m = (y0 + y1) / 2; gaps.push([[x, m - (m - y0) * k * .95], [x + (x < 0 ? -3 : 3) * r(), m], [x * .96, m + (y1 - m) * k * .85]].map(p => p)); }
  return `<path d="${up}${lo}" fill="none" stroke="#FFFDF6" stroke-width="12" stroke-linejoin="round" opacity=".92"/><path d="${up}${lo}" fill="#E8304E"/>` + clipTo(up + lo, gaps.map((g, i) => line(g, 2.2 + (i % 3) * 1.3, { color: i % 2 ? '#FF8E94' : '#B3142F', taper: [.1, .1], opacity: .85 })).join('') + line([[-48, -24], [-30, -34], [-14, -30]], 7, { color: '#FFC2C0', taper: [.2, .2] }) + line([[-34, 30], [-10, 38], [16, 36]], 6, { color: '#FFA6A8', taper: [.2, .2] }));
}
const clipTo = (d, body) => { const c = 'lp' + Math.round(d.length); return `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${body}</g>`; };
export function suitcase(o = {}) {
  const F = new Fig({ contour: 3.2, dx: 1.6, dy: 2.4 }), B = { fill: '#8C5BB8', shade: '#3E2470', glow: '#DDB9F2', sx: 7, sy: 8, lx: 5, ly: 5, blur: 5, w: W, ...o };
  F.part(tube([[-20, -36, 4.5], [-18, -54, 4.5], [18, -54, 4.5], [20, -36, 4.5]]).d, { fill: '#C98B5A', shade: '#6F3F2C', sx: 2, sy: 3, blur: 1, w: 3.6 });
  F.part(C([[-58, -34, 's'], [0, -38], [58, -35, 's'], [64, -26], [62, 28], [57, 38, 's'], [0, 41], [-57, 38, 's'], [-63, 28], [-64, -26]]), { ...B, over: dab('M-34-44H-22V46H-34Z', '#F2C14B') + dab('M24-44H36V46H24Z', '#F2C14B') + line([[-34, -40], [-34, 42]], 3) + line([[-22, -40], [-22, 42]], 3) + line([[24, -40], [24, 42]], 3) + line([[36, -40], [36, 42]], 3) + line([[-54, -24], [-52, -30], [-40, -32]], 5, { color: '#fff', taper: [.4, .3], opacity: .85 }) });
  for (const x of [-28, 30]) F.raw(cel(C([[x - 9, -12, 's'], [x + 9, -12, 's'], [x + 9, 6, 's'], [x - 9, 6, 's']]), { fill: '#FFE9A8', shade: '#B0692A', sx: 2, sy: 3, blur: 1, w: 3.2 }));
  F.raw(at(2, 14, -10, 1, cel(C([[-13, -11, 's'], [13, -12, 's'], [14, 11, 's'], [-13, 12, 's']]), { fill: '#35C0CE', shade: '#1B6FA0', sx: 3, sy: 3, blur: 1, w: 3 }) + line([[-8, 3], [-2, -4], [3, 2], [9, -5]], 3, { color: '#FFFDF6', taper: [.5, .5] })));
  return String(F);
}
export default () => svg(1300, 420, '<rect width="1300" height="420" fill="#9FBFC4"/>', at(170, 60, 0, 1.6, shopSign()), at(560, 200, 0, 1.2, signature()), at(860, 200, 0, 1.2, lipPrint()), at(1130, 200, 0, 1.5, suitcase()));
