// surge.mjs: what a served burger sends across the bay, and the shutter that comes down when the friend's line is lost. No plate coordinates.
import * as B from './paint.mjs';
import { puffs, drops } from './crest.mjs';
const { rng, R, C, P, tone, fx, blur, grad, surf, flat, dab, clip, mul, glow, board, box, lerp, clamp } = B;
const hash = i => { const v = Math.sin(i * 83.3 + 7.1) * 43758.5453; return v - Math.floor(v); }, TAU = Math.PI * 2;
export const SURGES = 4;

/** A long swell seen from the front, 0, 0 = middle of its foot, 700 wide, 78 high. Four frames of one loop, 8 fps. */
export function surge(i) {
  const p = i / SURGES, W = 350, hump = x => Math.pow(Math.cos(clamp(Math.abs(x) / W) * Math.PI / 2), 1.35), top = x => -78 * hump(x) - 4 * hump(x) * Math.sin(x / 31 + p * TAU), foot = x => 10 + 13 * hump(x) + 2.5 * Math.sin(x / 23 - p * TAU);
  const xs = Array.from({ length: 57 }, (_, k) => lerp(-W, W, k / 56)), d = C([...xs.map(x => [x, top(x)]), ...xs.slice().reverse().map(x => [x, foot(x)])]);
  const g = grad([[0, '#C9F9EA'], [.22, '#6ED8D6'], [.55, '#2FA5BC'], [1, '#1E82A5']]), side = grad([[0, '#000'], [.16, '#fff'], [.84, '#fff'], [1, '#000']], 0, 0, 1, 0), down = grad([[0, '#fff'], [.7, '#fff'], [1, '#222']]), m = B.uid('su'), n = B.uid('sv'), area = 'x="-360" y="-130" width="720" height="170"';
  let a = '', b = '', o = `<g transform="translate(0 7)" opacity=".45">${blur(P(d, '#146283'), 6)}</g>` + g.def + fx('e1', P(d, g.fill));
  for (let k = 0; k < 46; k++) { const u = hash(k), v = hash(k + 60), x = lerp(-W * .92, W * .92, u), y = lerp(top(x) + 8, foot(x) - 4, v), t = Math.atan2(top(x + 12) - top(x - 12), 24) * 180 / Math.PI * (1 - v); a += P(flat(x, y, 60 + 90 * hash(k + 9), 4 + 8 * hash(k + 19), t, rng(k), { rag: 1.4, taper: .6, bend: -3 }), tone(['#E3FFF4', '#8FE6DE', '#38AFC2', '#17759A'], v * .9 + .25 * (hash(k + 29) - .3)), .4 + .3 * hash(k + 39)); }
  // water runs up the front, more of it in the middle
  for (let k = 0; k < 15; k++) { const x = lerp(-230, 230, (k + hash(k + 5) * .7) / 15), h = -top(x), s = (hash(k + 71) + p) % 1, y = lerp(foot(x) - 6, top(x) + 12, s), l = h * .42 * Math.sin(s * Math.PI); if (l > 6) b += P(dab(x + x * .03, y, l * 1.5, 7, rng(k), 90 - x * .16), k % 3 ? '#C9F9EA' : '#1C7FA2', .34); }
  o += clip(d, fx('silkH', a) + fx('e1', b));
  // crest: every puff keeps its place and only swells and shrinks, fat ones in the middle
  const F = [], D = []; for (let k = 0; k < 44; k++) { const x = lerp(-290, 290, (k + hash(k + 3) * .8) / 44), h = hump(x), q = (4 + 13 * h * (.45 + .75 * hash(k + 13))) * (1 + .22 * Math.sin(p * TAU + k * 2.4)); F.push([x, top(x) - q * .25 + 3 * hash(k + 33), q, k]); if (k % 3 === 0 && h > .35) F.push([x + 6, top(x) + q * .9 + 5 * hash(k + 43), q * .62, k + 60]); }
  o += fx('e1', puffs(F.sort((s, t) => s[1] - t[1])));
  for (let k = 0; k < 9; k++) { const s = (p + hash(k + 81)) % 1, x = lerp(-190, 190, hash(k + 91)); D.push([x + 26 * s * Math.sign(x), top(x) - 14 - 34 * Math.sin(s * Math.PI) * hump(x), (3 + 4 * hash(k + 95)) * (1 - .5 * s)]); }
  let t = ''; for (let k = 0; k < 26; k++) { const x = lerp(-310, 310, (k + hash(k + 103)) / 26) + 5 * Math.sin(p * TAU + k), h = hump(x); t += P(dab(x, foot(x) - 3 - 7 * hash(k + 123) * h, (30 + 70 * hash(k + 113)) * (.5 + h * .6), 3 + 5 * h * hash(k + 133), rng(k), 2 - 4 * hash(k + 143)), '#F3FFFA', .5 + .4 * hash(k + 153)); }
  o += fx('e1', t) + drops(D);
  return `${side.def}${down.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="${side.fill}"/></mask><mask id="${n}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="${down.fill}"/></mask><g mask="url(#${m})"><g mask="url(#${n})">${o}</g></g>`;
}

export const SLATS = 7, SLAT = 25;
/** Roller shutter for the window of the shop: seven slats of 25 and a rail at the bottom. 0, 0 = middle of the lower edge of the rail; cut it into slats and it rolls. */
export function shutter() {
  const W = 288, r = rng(41), BLUE = ['#C6DBE4', '#93B4C8', '#6C93AF', '#4C7191'], H = 14 + SLATS * SLAT; let o = '';
  for (let k = 0; k < SLATS; k++) { const y = -H + k * SLAT; o += P(`M${-W / 2},${y}H${W / 2}V${y + SLAT + 1}H${-W / 2}Z`, '#3E5A78') + clip(`M${-W / 2},${y}H${W / 2}V${y + SLAT}H${-W / 2}Z`, surf(box(-W / 2 - 3, y + 1, W + 6, SLAT - 3, r, { j: .7, amp: .8 }), BLUE, { n: 26, len: 90, w: 5, wob: 1, base: .02 + .1 * hash(k), ax: .18, ay: .5, vary: .34, hi: .8, lo: .55, seed: 500 + k, ew: 2.6 }) + mul(P(`M${-W / 2},${y}H${W / 2}V${y + 6}H${-W / 2}Z`, '#5F6FA0', .35))); }
  // two patches of rust, two rivet rows, a rail with a handle
  o += fx('e1', P(dab(-92, -H + 71, 40, 7, r, 3), '#B9785C', .55) + P(dab(74, -H + 146, 54, 6, r, -2), '#B9785C', .5) + P(dab(-88, -H + 78, 7, 26, r, 0), '#B9785C', .3));
  for (let k = 0; k < SLATS; k++) for (const x of [-W / 2 + 11, W / 2 - 11]) o += `<circle cx="${x}" cy="${-H + k * SLAT + 12.5}" r="2.6" fill="#3E5A78"/><circle cx="${x - .7}" cy="${-H + k * SLAT + 11.8}" r="1.2" fill="#E4F0F4"/>`;
  o += surf(box(-W / 2 - 4, -15, W + 8, 15, r, { j: .8, amp: .5 }), ['#FFF6DE', '#EAD9B4', '#CDB690', '#9A8470'], { n: 24, len: 70, w: 5, ay: .5, hi: .7, lo: .7, seed: 520, ew: 2.6 }) + P(C([[-26, -9], [-22, -4], [22, -4], [26, -9], [30, -8], [25, 1], [-25, 1], [-30, -8]]), '#4F5F78') + P(C([[-24, -8], [-20, -5.6], [20, -5.6], [24, -8], [20, -3.4], [-20, -3.4]]), '#C9DCE4', .8);
  return o;
}

/** The rope its sign hangs on, 0, 0 = lower end, 90 long, with a knot. */
export const signRope = () => fx('e1', P(box(-4, -88, 10, 90, rng(3), { j: .4, amp: .7 }), '#8E7053') + P(box(-4, -88, 7, 90, rng(4), { j: .4, amp: .6 }), '#E6CEA0')) + Array.from({ length: 11 }, (_, k) => `<path d="M-4,${-84 + k * 8}l8,5" stroke="#A9865C" stroke-width="2.4" stroke-linecap="round"/>`).join('') + fx('e1', P(dab(0, -2, 20, 15, rng(5)), '#8E7053') + P(dab(-1, -4, 15, 10, rng(6)), '#E6CEA0'));
/** A glint of the sun on the water: 0 a dash, 1 a star. Pale, for blending over the sea. */
export const glint = i => i ? P(C([[0, -17, 's'], [2.4, -2.6], [21, 0, 's'], [2.4, 2.6], [0, 17, 's'], [-2.4, 2.6], [-21, 0, 's'], [-2.4, -2.6]]), '#FFFFFF') + glow(0, 0, 13, 9, '#FFF6D0', .9) : P(dab(0, 0, 46, 5.5, rng(2)), '#FFFFFF', .95) + P(dab(16, 5, 20, 3, rng(3)), '#FFFDF0', .8);
