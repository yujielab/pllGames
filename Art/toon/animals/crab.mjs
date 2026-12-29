// crab.mjs: he found a pickle slice and wears it like a hat. Walks sideways to the RIGHT, eyes on us. 0, 0 = the ground under his middle, large units (scale CS on the sheet).
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, at, svg } from '../../lib/toon.mjs';
import { blush } from '../gull/parts.mjs';
export const CS = .5; const W = 6.6, D = Math.PI / 180;
const R = { fill: '#FF6A3D', shade: '#A3234A', shadeOp: .7, glow: '#FFD08A', glowOp: .9, sx: 15, sy: 17, lx: 12, ly: 12, blur: 11, w: W }, RS = { ...R, sx: 6, sy: 7, lx: 5, ly: 5, blur: 5 }, BEL = '#FFE3BE';
// one leg with two joints: hip, knee high outside, tip on the ground
const leg = (F, x, y, kx, ky, tx, ty) => { F.part(tube([[x, y, 11], [(x + kx) / 2, (y + ky) / 2 - 6, 11], [kx, ky, 10]]).d, RS); F.part(C([[kx - 11, ky - 8], [kx + 10, ky - 8], [(kx + tx) / 2 + 9, (ky + ty) / 2], [tx, ty, 's'], [(kx + tx) / 2 - 9, (ky + ty) / 2 + 2]]), RS); };
// a claw, open like a pair of tongs; root 0,0, opens upwards
const claw = (F, x, y, rot, s = 1, flip = 1, gap = 1) => { const G = new Fig({ contour: 4.2, dx: 0, dy: 0 });
  G.part(C([[-16, 6, 's'], [-40, -20], [-52, -62], [-36, -104], [-6, -120 + 6 * gap, 's'], [-12 - 6 * gap, -90], [-6, -66, 's'], [8, -84], [30 + 8 * gap, -100, 's'], [40, -70], [34, -30], [16, 6, 's']]), { ...R, sx: 9, sy: 11, lx: 8, ly: 8, blur: 7, over: line([[-40, -52], [-34, -82], [-20, -98]], 9, { color: '#fff', taper: [.4, .3], opacity: .85 }) + [[-9, -86], [-6, -74]].map(([u, v]) => `<circle cx="${u - 6 * gap}" cy="${v}" r="4" fill="#FFE3BE"/>`).join('') }); F.sub(G, { x, y, rot, sx: s * flip, sy: s }); };
const pickle = (x, y, rot) => { const F = new Fig({ contour: 4.2, dx: 2, dy: 3 });
  // a thick crinkled slice, seen from above at an angle: edge, then the face with its seeds
  const wave = (rx, ry, y0, n = 18, a = 5) => Array.from({ length: n * 2 }, (_, i) => { const t = i / (n * 2) * Math.PI * 2, k = 1 + (i % 2 ? a : -a) / 100; return [Math.cos(t) * rx * k, y0 + Math.sin(t) * ry * k]; });
  F.part(C(wave(104, 34, 16)), { fill: '#3F8F3C', shade: '#174F2C', shadeOp: .8, glow: '#A9DE6B', sx: 8, sy: 10, lx: 6, ly: 6, blur: 6, w: W });
  F.part(C(wave(104, 34, -2)), { fill: '#7DBB45', shade: '#3A7A35', shadeOp: .7, glow: '#E3F7A0', sx: 8, sy: 8, lx: 6, ly: 6, blur: 6, w: W, over: dab(ellipse(0, -4, 78, 23), '#BFE07A') + dab(ellipse(-4, -6, 60, 16), '#D9EE9F') + [[-46, -8, 20], [-18, -14, 80], [14, -13, 100], [42, -8, 160], [26, 3, 40], [-6, 5, 0], [-36, 3, 150]].map(([a, b, r]) => `<ellipse cx="${a}" cy="${b}" rx="9" ry="3.8" transform="rotate(${r % 40 - 20} ${a} ${b})" fill="#FFFBE0" stroke="#6E9A3C" stroke-width="2.6"/>`).join('') + line([[-82, -14], [-58, -24], [-24, -28]], 7, { color: '#fff', taper: [.3, .3], opacity: .85 }) });
  return at(x, y, rot, 1, String(F)); };
export function crab(i = 0) {
  const F = new Fig({ contour: 4.6, dx: 2.2, dy: 3.2 }), up = [0, 12, 4, 16][i], tilt = [-4, 3, 6, 0][i], y = -96 - up, caught = i === 3, L = [
    [[-150, 0], [-128, -14], [-74, 0], [104, -20], [150, 0], [186, -6]], [[-168, -10], [-100, 0], [-60, -22], [86, 0], [170, -26], [198, 0]], [[-134, 0], [-120, 0], [-88, -8], [120, 0], [138, -14], [178, 0]], [[-152, 0], [-116, 0], [-72, 0], [76, 0], [120, 0], [158, 0]]][i];
  // legs behind the shell: three on each side, tripping
  const hip = [[-92, 6], [-70, 18], [-44, 26], [44, 26], [70, 18], [92, 6]], knee = [[-172, -58], [-138, -40], [-92, -26], [92, -26], [138, -40], [172, -58]];
  hip.forEach(([hx, hy], k) => leg(F, hx, y + hy, (L[k][0] + knee[k][0]) / 2 + (k < 3 ? -14 : 14), y + knee[k][1] + 40 + L[k][1], L[k][0] * 1.12, L[k][1]));
  // arms: one claw waves, the other one holds the hat
  if (!caught) { F.part(tube([[-104, y - 18, 13], [-168, y - 30, 12], [-196, y - 74, 12]]).d, RS); claw(F, -196, y - 76, [-14, 8, -2][i], .92, 1, [1, .2, 1.4][i]); }
  // eyes on stalks
  for (const [x, q] of [[-34, -8], [36, 8]]) F.part(tube([[x * .9, y - 50, 13], [x + q * .2, y - 92, 11], [x + q * .4, y - (caught ? 150 : 118), 12]]).d, RS);
  const G = new Fig({ contour: 4.6, dx: 0, dy: 0 });
  G.part(C([[-134, -6, 's'], [-122, -44], [-78, -72], [0, -82], [78, -72], [122, -44], [134, -6, 's'], [112, 34], [64, 56], [0, 62], [-64, 56], [-112, 34]]), { ...R, sx: 20, sy: 22, lx: 15, ly: 15, blur: 15, detail: dab(C([[-150, 20], [-80, 26], [0, 30], [80, 26], [150, 20], [120, 80], [-120, 80]]), BEL) + [[-88, -34, 9], [-64, -52, 6], [90, -30, 8], [66, -52, 6], [104, -10, 5]].map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#D93E3A"/>`).join('') + blush(-84, -2, 22, 15, .8) + blush(84, -2, 22, 15, .8), over: line([[-108, -30], [-86, -54], [-46, -66]], 13, { color: '#fff', taper: [.5, .4], opacity: .9 }) + line([[-66, 34], [0, 42], [66, 34]], 5, { color: '#D9A36B', taper: [.1, .1] }) });
  F.sub(G, { x: 0, y, rot: tilt });
  F.part(tube([[106, y - 14, 13], [168, y - 40, 12], [166, y - 104, 12]]).d, RS); claw(F, 164, y - 104, -20, .84, -1, .7);
  const f = [];
  if (caught) {                                     // he feels watched: eyes on their stalks, the hat jumps, one claw before the mouth
    f.push(eye(-42, y - 186, 86, 118, { rot: -4, look: [.05, .12], pw: .3, ph: .27, line: 6 }), eye(48, y - 188, 80, 112, { rot: 5, look: [-.05, .12], pw: .32, ph: .28, line: 6 }), line([[-16, y - 2], [0, y - 8], [16, y - 2]], 9, { taper: [.4, .4] }) + line([[-24, y - 8], [-20, y + 2]], 5.5, { taper: [.2, .2] }) + line([[24, y - 8], [20, y + 2]], 5.5, { taper: [.2, .2] }));
    F.part(tube([[-108, y - 14, 13], [-176, y + 6, 12], [-170, y - 52, 12]]).d, RS); claw(F, -168, y - 52, 24, .8, 1, .2);
  } else {
  f.push(eye(-34, y - 142, 74, 96, { rot: -4, look: [[.2, .5, -.1][i], .1], lid: .4, lidRot: 5, lidColor: '#FF9A6B', pw: .42, ph: .4, line: 6 }), eye(40, y - 144, 68, 90, { rot: 5, look: [[.2, .5, -.1][i], .1], lid: .38, lidRot: -5, lidColor: '#FF9A6B', pw: .44, ph: .42, line: 6 }));
  // closed, very dignified mouth
  f.push(at(0, y, tilt, 1, line([[-34, 4], [-14, -4], [2, 3], [18, -4], [38, 4]], 9, { taper: [.4, .4] }) + line([[-42, -4], [-38, 6], [-28, 8]], 6, { taper: [.2, .2] }) + line([[44, -4], [42, 6], [32, 8]], 6, { taper: [.2, .2] })));
  }
  F.raw(f.join(''));
  if (caught) return String(F) + pickle(4, y - 292, -9) + [[[-116, y - 268], [-138, y - 276]], [[-108, y - 236], [-134, y - 230]], [[118, y - 282], [140, y - 294]], [[114, y - 250], [140, y - 248]]].map(q => line(q, 8, { taper: [.1, .1] })).join('') + cel(C([[-112, y - 188, 's'], [-98, y - 160], [-110, y - 142], [-126, y - 156]]), { fill: '#8FE3F5', shade: '#2F86D6', glow: '#fff', sx: 4, sy: 5, lx: 3, ly: 3, blur: 2, w: 5 });
  return String(F) + pickle(6, y - 194, [-10, -3, 5][i]);
}
export default () => svg(1980, 480, '<rect width="1980" height="480" fill="#BFD6C8"/>', ...[0, 1, 2, 3].map(i => at(260 + i * 490, 450, 0, 1, crab(i))), '<path d="M0 450H1980" stroke="#8A5536" stroke-width="3"/>');
