// crayon.mjs: what the hand writes on an order: wax crayon on paper. Band behind the next row, tick, cross; finished rows as a pale print.
import { INK, K, Fig, tube, sample, poly, at, uid, starPath } from '../duelhud/parts.mjs';
import { MINI } from '../food/minis.mjs';
const N = n => +n.toFixed(2);
/** One stroke of a wax crayon along a spine [[x, y, half width], ...]: ragged edges and ends, grains of paper that the wax has not reached. */
export function stroke(spine, color, seed, { grain = 1, rag = 1.3, op = 1, end = 5, fine = 1 } = {}) {
  const r = K.rng(seed), s = sample(spine.map(p => [p[0], p[1]]), false, 2.6), n = s.length, cum = [0]; for (let i = 1; i < n; i++) cum.push(cum[i - 1] + Math.hypot(s[i][0] - s[i - 1][0], s[i][1] - s[i - 1][1]));
  const len = cum[n - 1], at0 = spine.map(p => { let b = 0, d = 1e9; s.forEach((q, i) => { const e = Math.hypot(q[0] - p[0], q[1] - p[1]); if (e < d) { d = e; b = i; } }); return cum[b]; });
  const half = u => { let i = 0; while (i < spine.length - 2 && u > at0[i + 1]) i++; const t = Math.max(0, Math.min(1, (u - at0[i]) / ((at0[i + 1] - at0[i]) || 1))), e = t * t * (3 - 2 * t); return spine[i][2] + (spine[i + 1][2] - spine[i][2]) * e; };
  const F = i => { const a = s[Math.max(0, i - 1)], b = s[Math.min(n - 1, i + 1)], l = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1; return [(b[0] - a[0]) / l, (b[1] - a[1]) / l]; }, L = [], R = []; let a = 0, b = 0;
  for (let i = 0; i < n; i++) { const [tx, ty] = F(i), h = half(cum[i]); a = a * .45 + (r() - .5) * 2 * rag; b = b * .45 + (r() - .5) * 2 * rag; L.push([s[i][0] + ty * (h + a), s[i][1] - tx * (h + a)]); R.push([s[i][0] - ty * (h + b), s[i][1] + tx * (h + b)]); }
  const cap = (p, q, t, d) => { const m = Math.max(3, Math.round(Math.hypot(q[0] - p[0], q[1] - p[1]) / 3)), o = []; for (let i = 1; i < m; i++) { const u = i / m, k = Math.sin(u * Math.PI) ** .6 * end * (.35 + r() * .9); o.push([p[0] + (q[0] - p[0]) * u + t[0] * k * d, p[1] + (q[1] - p[1]) * u + t[1] * k * d]); } return o; };
  const d = poly([...L, ...cap(L[n - 1], R[n - 1], F(n - 1), 1), ...R.slice().reverse(), ...cap(R[0], L[0], F(0), -1)]), id = uid('cr'); let holes = '';
  const area = len * 2 * spine.reduce((q, p) => q + p[2], 0) / spine.length, count = Math.round(area / 34 * grain);
  for (let i = 0; i < count; i++) { const u = r() * len, j = Math.min(n - 1, Math.max(0, cum.findIndex(c => c >= u))), [tx, ty] = F(j), h = half(u), v = Math.sign(r() - .5) * Math.sqrt(r()) * h * 1.04, w = fine * (1.2 + r() * 3.6) * (u < 9 || u > len - 9 ? 1.6 : 1), t = .5 + r() * .8, x = s[j][0] + ty * v, y = s[j][1] - tx * v, g = (r() - .5) * .5, cx = tx + g * ty, cy = ty - g * tx;
    holes += `<path d="M${N(x - cx * w)} ${N(y - cy * w)}L${N(x + cx * w)} ${N(y + cy * w)}" stroke-width="${N(t * 1.7 * fine)}"/>`; }
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-300" y="-300" width="600" height="600"><path d="${d}" fill="#fff"/><g stroke="#000" stroke-linecap="round">${holes}</g></mask><path d="${d}" fill="${color}" mask="url(#${id})"${op < 1 ? ` opacity="${op}"` : ''}/>`;
}
/** Behind the row that comes next: three strokes over one another, 240 x 62, origin = middle. */
export const band = () => stroke([[-113, -16, 12], [-40, -18.5, 13], [50, -18, 12.5], [111, -20.5, 12]], '#FFC93C', 3, { grain: .8 }) + stroke([[112, 1.5, 12.5], [30, 3, 13], [-50, 1.5, 13], [-116, 3.5, 12]], '#FFC93C', 8, { grain: .7 }) + stroke([[-110, 20, 11], [-20, 18.5, 12], [60, 19.5, 11.5], [114, 17.5, 11]], '#FFC93C', 21, { grain: .8 }) +
  stroke([[-104, -7.5, 2.2], [-20, -8, 2.8], [60, -7.5, 2.4], [100, -9, 1.6]], '#F5AE1E', 5, { grain: 1.4, rag: .8, end: 3 }) + stroke([[-98, 11, 1.8], [0, 10.5, 2.6], [96, 9.5, 2]], '#F5AE1E', 6, { grain: 1.4, rag: .8, end: 3 });
/** Right: one rough tick, thin down, thick up. */
export const tick = () => stroke([[-18.5, -3, 3], [-13, 5, 4.4], [-7.5, 12.5, 4.8], [-3, 10, 4.8], [4.5, -2, 4.6], [12.5, -12.5, 3.8], [21, -21, 2.2]], '#2F7D4F', 15, { grain: 2.6, rag: .6, end: 2.2, fine: .46 });
/** Wrong: two rough strokes. */
export const cross = () => stroke([[-16, -15.5, 3.4], [-3, -2.5, 5], [15.5, 15, 3.6]], '#D9322F', 4, { grain: 2.4, rag: .6, end: 2.2, fine: .46 }) + stroke([[16.5, -16, 3.2], [1.5, -.5, 5], [-15, 15.5, 4]], '#D9322F', 9, { grain: 2.4, rag: .6, end: 2.2, fine: .46 });

/** This comes next: a fat red arrow to the left, cut out of paper and inked like the gold star. It stands beside red tomatoes and must never look like a part of the food, so it has a line of its own and leaves a gap (tip at -17). */
export const arrow = () => {
  const d = 'M-15.200 1.100C-10.500 -4.200 -5.400 -9.600 .400 -14.400C1.800 -15.500 3.700 -14.700 3.600 -12.900L3.200 -7C8 -7.200 13 -7.500 17.200 -7.300C18.700 -7.200 19.300 -6.300 19.200 -4.900C18.900 -1.600 18.900 1.800 19.300 5C19.500 6.600 18.700 7.400 17.200 7.400C12.900 7.300 8.200 7.300 3.900 7.700L4.500 13.900C4.700 15.700 2.900 16.500 1.400 15.300C-4.300 11.200 -10.200 6.600 -15.200 1.100Z';
  return new Fig({ contour: 1.5, dx: .9, dy: 1.6 }).part(d, { fill: '#F2453A', shade: '#B3202C', glow: '#FF8B78', sx: 1.6, sy: 3.4, lx: 1.4, ly: 2.6, blur: .6, w: 3.4 }).toString();
};
/** Marks that have to stand on food or planks and not on a sheet of paper: the crayon cross on a torn round of cream paper. */
export const tagged = () => { const r = K.rng(5), o = []; for (let i = 0; i < 26; i++) { const a = i / 26 * Math.PI * 2, q = 23.5 + (r() - .5) * 2.6; o.push([Math.cos(a) * q, Math.sin(a) * q]); } const d = poly(o); return `<path d="${d}" transform="translate(1.200 2)" fill="${INK}" stroke="${INK}" stroke-width="5.500" stroke-linejoin="round"/><path d="${d}" fill="#FFF3D6" stroke="${INK}" stroke-width="3.200" stroke-linejoin="round"/>${at(0, 0, 0, .84, cross())}`; };

// ---------- how well a layer lies: four marks, 60 across, that differ in shape and not only in colour ----------
const wax = { grain: 2.4, rag: .8, end: 3, fine: .62 };
/** Nothing lost: the gold star of the teacher, cut out of paper, with a tick that breaks out of it. */
export function markGold() {
  const d = starPath(-1, 1, 29.500, .6, -96), t = tube([[-13, 1, 3.400], [-8.500, 7, 4], [-4, 12, 4.300], [2, 3, 4.100], [10, -8, 3.600], [19, -19, 2.600]]).d;
  return new Fig({ contour: 3, dx: 1.4, dy: 2.2 }).part(d, { fill: '#FFCB35', shade: '#EE9A17', glow: '#FFF3B0', sx: 4, sy: 4.500, lx: 3, ly: 3, blur: 1, w: 4.200 }).toString() + `<path d="${t}" fill="${INK}"/>`;
}
export const markGood = () => stroke([[-25, -4, 4.200], [-17.500, 7, 6], [-10, 17, 6.600], [-4, 13.500, 6.600], [6, -2.500, 6.300], [17, -17, 5.200], [28.500, -28.500, 3]], '#2F7D4F', 15, wax);
/** Points lost: a tick with a shaky hand. */
export const markFlaw = () => { const w = []; for (let i = 0; i <= 14; i++) { const t = i / 14, q = Math.sin(t * Math.PI * 2 * 1.75) * 6.800 * Math.min(1, t * 5); w.push([-13 + 40 * t + .76 * q, 18 - 45 * t + .66 * q, 5 - 1.600 * t]); } return stroke([[-27, -3, 3.600], [-20, 9, 4.800], ...w], '#EC7414', 15, { ...wax, grain: 1.300, rag: .6 }); };
export const markWrong = () => at(0, 0, 0, 1.4, cross());

// line #A8957F, everything else close to the paper: the brown print of a finished row
const LUT = [[.60, .70, .80, .885, .94, .975, .99], [.52, .62, .73, .825, .89, .93, .945], [.42, .52, .64, .735, .79, .83, .85]];
const pale = body => { const id = uid('pp'); return `<filter id="${id}" filterUnits="userSpaceOnUse" x="-75" y="-40" width="150" height="80" color-interpolation-filters="sRGB"><feColorMatrix values=".42 .47 .11 0 0 .30 .58 .12 0 0 .30 .47 .23 0 0 0 0 0 1 0"/><feComponentTransfer>${['R', 'G', 'B'].map((c, i) => `<feFunc${c} type="table" tableValues="${LUT[i].join(' ')}"/>`).join('')}</feComponentTransfer></filter><g filter="url(#${id})">${body}</g>`; };
/** The small pictures of the ticket once more, as a pale print. */
export const PRINT = Object.fromEntries(Object.keys(MINI).map(n => [n, () => pale(String(MINI[n]()))]));
