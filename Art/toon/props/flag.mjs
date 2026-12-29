// flag.mjs: the clock of one patty: a small pole that grows out of the iron, a star on its tip = the goal, a pennant that climbs. All pieces in units of the griddle (iron 550 wide).
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, clip, uid, mix, WOOD, BRASS, S } from '../duelhud/parts.mjs';
export const TIP = -96;                                                       // middle of the star
const five = (R, k = .56, y = 0) => C(Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, q = i % 2 ? R * k : R; return [Math.cos(a) * q, y + Math.sin(a) * q, ...(i % 2 ? [] : ['s'])]; }), true, .2);
/** Pole and foot, no star. Origin = where it stands. Foot of brass, 34 wide, bolted to the iron; the last fifth of the way is painted coral. */
export function pole() {
  const F = new Fig({ contour: 2.4, dx: 1.1, dy: 1.6 }), l = -5, r = 5;
  F.part(C([[-15.5, -5], [-13, 3, 's'], [0, 5.5], [13, 3, 's'], [15.5, -5], [8, -10.5], [0, -11.5], [-8, -10.5]]), { ...S(BRASS, .7), blur: 1.6, w: 3.6, over: line([[-11, -4], [-7, -7.500], [-2, -8.500]], 2.4, { color: '#FFF6C8', taper: [.4, .3] }) });
  F.part(poly([[l, TIP + 4], [l, -9], [-2, -7], [2, -7], [r, -9], [r, TIP + 4]]), { ...S(WOOD, .6), blur: 1.2, sy: 0, ly: 0, w: 3.6, detail: `<path d="M-9 ${TIP}H9V${TIP + 30}H-9Z" fill="#FF6B57"/><path d="M-9 ${TIP + 28}H9V${TIP + 32}H-9Z" fill="${INK}"/><path d="M1.800 ${TIP}H9V${TIP + 28}H1.800Z" fill="#C2364A"/>` });
  F.raw(line([[-2, -66], [-2, -14]], 2, { color: '#FFE9C8', taper: [.3, .3] }));
  return F.toString();
}
/** The star on the tip: 34 wide, off = dull brass, on = gold. Same outline, origin = middle. */
export const star = on => new Fig({ contour: 2.2, dx: .9, dy: 1.4 }).part(five(16), on ? { fill: '#FFD23C', shade: '#EE9414', glow: '#FFF7C0', glowOp: 1, sx: 2.6, sy: 3, lx: 2, ly: 2.2, blur: .8, w: 3.6, over: shine(-4.500, -3.500, 3, 2, -30, 1) + shine(-1, -9, 1.300, 1.800, 0, 1) } : { fill: '#C9A062', shade: '#86592C', glow: '#E8CB94', sx: 2.6, sy: 3, lx: 2, ly: 2.2, blur: .8, w: 3.6 }).toString();
/** Short rays round the lit star. Origin = middle, hole in the middle for a star of 34; they turn slowly. */
export const rays = () => Array.from({ length: 10 }, (_, i) => { const a = (i + .5) * Math.PI / 5, e = i % 2 ? 32 : 37, P = q => [Math.cos(a) * q, Math.sin(a) * q]; return line([P(22), P(e)], 8, { taper: [.6, .85], peak: .7 }) + line([P(23.600), P(e - 1.800)], 4.200, { color: '#FFE27A', taper: [.6, .85], peak: .7 }); }).join('');

const CLOTH = { cream: { fill: '#FFF3D6', shade: '#D6AE72', glow: '#FFFFFF', fold: '#E3C48E', ring: '#FFF3D6' }, coral: { fill: '#FF6B57', shade: '#BE3048', glow: '#FFC0A8', fold: '#D8434C', ring: '#FF6B57' }, late: { fill: '#A87350', shade: '#6A3A34', glow: '#DDAA78', fold: '#8A583E', ring: '#A87350' } };
/** The pennant, frame i of 4, cream | coral | late. Origin = middle of its collar on the pole, cloth 38 long to the right. late = it burns: singed cloth, a flame where the tip was, a glowing hem. */
export function pennant(i, look = 'cream') {
  const f = i / 4 * Math.PI * 2, c = CLOTH[look], late = look === 'late', L = 38, u = x => (x - 6) / (L - 6), off = x => Math.sin(u(x) * 4.4 - f) * 4.600 * Math.pow(Math.max(0, u(x)), .8), half = x => 13.500 * (1 - u(x) * .94);
  const X = [6, 12, 18, 25, 32], top = X.map(x => [x, off(x) - half(x)]), bot = X.map(x => [x, off(x) + half(x)]).reverse(); let d, burn = '', fire = '';
  if (!late) d = C([[...top[0], 'c'], ...top.slice(1), [L + 1 + Math.cos(f), off(L), 'c'], ...bot.slice(0, 4), [...bot[4], 'c']]);
  else { const cut = [[29, -1.04], [25, -.7], [31, -.5], [26.500, -.12], [33.500, .1], [28, .42], [30, .85], [22.500, .7], [20.500, 1.04]].map(([x, v]) => [x, off(x) + half(x) * v]); // the ragged edge that has burnt away
    d = poly([...top.slice(0, 4), ...cut, ...bot.slice(2)]);
    // what the fire eats: four flames one inside the other, blown to the tip like a torch, and a glowing hem below; the outline stays that of the rag
    const lick = Math.cos(f), sway = Math.sin(f), flame = (a, k) => { const at = (x, v, c) => { const X = a + (x - 14) * k; return [X, off(X) + half(x) * v * k, ...(c ? [c] : [])]; };
      return C([at(14.500, -.86), at(18.500, -.95), at(25 + lick, -1.12, 'c'), at(24.500, -.72), at(30 + sway, -.98, 'c'), at(29.500, -.45), at(33.500 - lick * .4, .1, 'c'), at(29, .7), at(28.500 - sway, 1.12, 'c'), at(22, .9), at(17, .97), at(12.500, .95), at(15.500, .5), at(12.800, .16, 's'), at(16.500, -.1), at(13.200, -.5, 's')]); };
    fire = dab(flame(11.200, 1.090), '#3A1B20') + dab(flame(12.600, 1.060), '#F4502F') + dab(flame(13.500, .860), '#FF981F') + dab(flame(14.400, .600), '#FFE756');
    const hem = [8, 12, 17].map(x => [x, off(x) + half(x) - 2.800]); burn = line(hem, 7.500, { color: '#3A1B20', taper: [.8, 1] }) + line(hem, 5, { color: '#F4502F', taper: [.8, 1] }) + line(hem, 2.400, { color: '#FFC63A', taper: [.8, 1] }); }
  let folds = ''; for (let k = -1; k < 3; k++) { const v = (Math.PI * (1.15 + 2 * k) + f) / 4.4, x = 6 + v * (L - 6); if (v > .1 && v < .85) folds += `<path d="${C([[x - 3, off(x) - 16], [x + 2, off(x)], [x - 2, off(x) + 16], [x + 3.500, off(x) + 16], [x + 7.500, off(x)], [x + 2.500, off(x) - 16]])}" fill="${c.fold}"/>`; }
  return new Fig({ contour: 2.200, dx: 1, dy: 1.500 }).part(d, { fill: c.fill, shade: c.shade, shadeOp: .7, glow: c.glow, sx: 1.500, sy: 3, lx: 1.500, ly: 2, blur: 1, w: 3.400, over: folds + burn }).raw(fire)
    .part(C([[-7.500, -13, 's'], [0, -14.500], [7.500, -13, 's'], [8, 0], [7.500, 12, 's'], [0, 14], [-7.500, 12, 's'], [-8, 0]]), { fill: c.ring, shade: c.shade, shadeOp: .8, glow: c.glow, sx: 3, sy: 2, lx: 2, ly: 1.500, blur: 1, w: 3.400, over: late ? dab(C([[9, 1], [4.500, 4], [2, 3], [-1, 8], [-5, 9.500], [-6, 15], [9, 15]]), '#5B3230', .75) : shine(-3.300, -5, 1.600, 3.600, 0, .95) }).toString();
}
