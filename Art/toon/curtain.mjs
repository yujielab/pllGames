// curtain.mjs: the breaker that rolls across the whole window when the screen changes. It runs from right to left, painted like the sea in the bay.
// Window height = 1000 units, y = 0 is the upper edge. Between front and tail lies plain water in the colour SEA (= Palette.sea = launch screen): both pictures end in it at x = 0.
import * as B from './pranks/gouache.mjs';
import { fingers, clumps, drops } from './pranks/roller.mjs';
import { tube } from '../lib/toon.mjs';
const { rng, R, C, P, fx, blur, glow, grad, clip, lerp, foam, dab } = B;
export const SEA = '#2F86D6';
const LIGHT = ['#D9FFF0', '#A6EFDC', '#7FDDD6', '#49C8CB'], DEEP = ['#1F6FBE', '#1B62A8', '#2A8FD0'];

// The stream climbs the hollow face and folds over: outer and inner border of it, from the joint to the tip of the lip
const OUT = [[0, 40], [-70, 20], [-140, -4], [-230, 4], [-340, 44], [-450, 112], [-556, 214], [-622, 322]];
const INN = [[0, 1010], [-300, 985], [-452, 890], [-300, 716], [-236, 556], [-300, 392], [-430, 300], [-566, 322]];
const stream = (s, k = 0) => OUT.map((p, i) => [lerp(p[0], INN[i][0], s) + k * Math.sin(i * 1.7 + s * 9), lerp(p[1], INN[i][1], s) + k * Math.cos(i * 1.3 + s * 7)]);
const strand = (pts, a, b, w) => { const q = B.sample(pts, false, 12), i = Math.floor(a * (q.length - 1)), j = Math.max(i + 6, Math.floor(b * (q.length - 1))), S = q.slice(i, j + 1).filter((_, n) => n % 4 === 0); return tube(S.map(([x, y], n) => [x, y, Math.max(.5, w * Math.sin(Math.PI * (n + .4) / S.length))])).d; };

export function front() {
  const d = C([[0, -60, 'c'], [-90, -40], ...OUT.slice(2), [-640, 372], [-600, 350], ...INN.slice(2, 7).reverse(), [-600, 960], [-730, 1012], [-740, 1060, 'c'], [0, 1060, 'c']]), r = rng(5);
  const g = grad([[0, '#BDF6E4'], [.2, '#6FDAD6'], [.46, '#2FA9CC'], [.8, SEA], [1, SEA]], -640, 200, 40, 560, true);
  let o = g.def + fx('e1', P(d, g.fill)), a = '';
  // deep water in the hollow of the face, sun through the lip
  a += blur(P(tube(INN.slice(1).map(([x, y], i) => [x + 34, y + (i > 4 ? -26 : 0), [60, 120, 130, 120, 90, 44, 12][i]])).d, '#0F5F8E', .62), 26) + glow(-430, 120, 260, 120, '#E9FFF4', .7, 28);
  for (let i = 0; i < 120; i++) { const s = r(), u = r() * .62, w = R(r, 2, 9); a += P(strand(stream(s, 6), u, Math.min(1, u + R(r, .2, .42)), w), s > .72 ? (i % 3 ? DEEP[i % 3] : '#49C8CB') : i % 4 ? LIGHT[i % 4] : DEEP[i % 3], R(r, .28, .62)); }
  a += fx('e1', P(strand(stream(.9), .3, .98, 10), '#F2FFF8', .8) + P(strand(stream(.62, 5), .42, .96, 6), '#F2FFF8', .55));
  // the joint: pure sea colour
  const j = grad([[0, SEA, 0], [.55, SEA, .75], [1, SEA, 1]], -300, 0, -6, 0, true); a += j.def + P('M-300,-80H6V1080H-300Z', j.fill);
  o += clip(d, a);
  // fingers of foam hang from the lip, longest at its tip; a roll of foam lies on it, another one runs ahead at its foot
  const L = [], tip = B.sample([...OUT.slice(5), [-606, 352], [-536, 322], [-452, 304], [-372, 330], [-318, 372]], false, 31);
  tip.forEach(([x, y], i) => { const e = i / tip.length; if (e > .3) L.push([x, y - 6, 112 - e * 26 + R(r, -12, 12), R(r, .55, 1.15) * lerp(196, 26, Math.pow((e - .3) / .7, .8)), lerp(28, 9, (e - .3) / .7) * R(r, .8, 1.1), R(r, 2, 12)]); });
  o += fingers(L) + clumps([...OUT.slice(1), [-604, 350]], 46, 12, { step: 13, up: 18, dn: 16 }) + clumps([[-600, 348], [-536, 326], [-452, 306], [-376, 328], [-314, 372]], 30, 4, { step: 10, up: 12, dn: 6 });
  o += fingers([[-690, 992, 200, 90, 17, -14], [-640, 960, 214, 104, 20, -12], [-560, 934, 226, 84, 16, -10], [-716, 1012, 186, 74, 14, -8]]) + clumps([[-330, 936], [-450, 938], [-580, 972], [-720, 1012]], 44, 9, { step: 12, up: 30, dn: 14 });
  const D = []; for (let k = 0; k < 34; k++) { const v = r(); D.push(v < .6 ? [R(r, -760, -520), R(r, 330, 640), R(r, 5, 14)] : [R(r, -800, -640), R(r, 800, 980), R(r, 5, 12)]); } return o + drops(D);
}

const EDGE = [[70, -60], [120, 20], [196, 150], [290, 330], [404, 520], [548, 704], [716, 872], [900, 1016], [960, 1060]];
export function tail() {
  const d = C([[0, -60, 'c'], ...EDGE.map((p, i) => i && i < EDGE.length - 1 ? p : [...p, 'c']), [0, 1060, 'c']]), r = rng(8), off = (k, w = 0) => EDGE.map(([x, y], i) => [x - k * .8 + w * Math.sin(i * 2.1 + k), y + k * .55]);
  const g = grad([[0, SEA], [.42, SEA], [.72, '#35B2C4'], [1, '#B9F4E4']], 60, 640, 470, 400, true); let a = '';
  for (let i = 0; i < 90; i++) { const k = 12 + 300 * r() * r(), u = R(r, 0, .8); a += P(strand(off(k, 5), u, u + R(r, .1, .26), R(r, 2, 8)), k > 170 ? DEEP[i % 3] : LIGHT[i % 4], R(r, .3, .65)); }
  const j = grad([[0, SEA, 1], [.4, SEA, .7], [1, SEA, 0]], 4, 0, 210, 0, true); let o = g.def + fx('e1', P(d, g.fill)) + clip(d, a + j.def + P('M-6,-80H212V1080H-6Z', j.fill));
  // broken strings of foam run along with the edge, each of them thinner than the one before
  for (const [k, w, s] of [[70, 13, 3], [140, 10, 14], [226, 7, 25]]) { const q = B.sample(off(k, 9), false, 5), F = []; for (let i = 6; i < q.length - 6;) { const n = Math.floor(R(r, 18, 60)); for (let j = 0; j < n && i + j < q.length; j++) { const e = Math.sin(Math.PI * (j + .5) / n); if (r() < .72 && q[i + j][0] > 34) F.push([q[i + j][0] + R(r, -4, 4), q[i + j][1], w * e * R(r, .35, 1.1)]); } i += n + Math.floor(R(r, 6, 26)); } o += foam(F, s); }
  // the edge itself: rags of foam that are dragged behind, in groups of two or three
  const T = [], e = B.sample(EDGE.slice(1, -1), false, 26); for (let i = 2; i < e.length - 1; i += Math.floor(R(r, 5, 11))) for (let j = 0, n = 1 + Math.floor(r() * 3); j < n; j++) { const [x, y] = e[Math.min(e.length - 1, i + j)]; T.push([x - 16, y - 8, 42 - 22 * i / e.length + R(r, -10, 10) - j * 11, R(r, 60, 170) * (1 - j * .24), R(r, 12, 22), R(r, 3, 9)]); }
  o += fingers(T) + clumps(EDGE, 44, 21, { step: 11, up: 16, dn: 22 });
  const D = []; for (let k = 0; k < 26; k++) { const [x, y] = EDGE[1 + Math.floor(r() * 6)]; D.push([x + R(r, 60, 150), y - R(r, 0, 70), R(r, 4, 11)]); } return o + drops(D);
}
/// Brush marks that drift through the plain water between the two.
export const flow = i => { const r = rng(40 + i * 7); let o = ''; for (let k = 0; k < 9; k++) { const y = (k - 4) * 17 + R(r, -8, 8), x = R(r, -170, 170), l = R(r, 220, 520), w = R(r, 5, 15); o += P(tube([[x - l / 2, y + 8, .6], [x - l * .2, y - 7, w * .7], [x + l * .15, y + 6, w], [x + l / 2, y - 5, .6]]).d, k % 3 === 1 ? DEEP[1] : ['#7FC9F0', '#5AAEE8', '#A9E3F5'][k % 3], R(r, .45, .8)); } return fx('e1', o); };
export const bubble = i => { const q = [17, 10][i]; return P(C([[-q, 0], [0, -q], [q, 0], [0, q]]), '#BDEBF7', .5) + `<circle r="${q}" fill="none" stroke="#F2FBFF" stroke-width="${3.6 - i}"/>` + P(dab(-q * .34, -q * .42, q * .8, q * .34, rng(3), -35), '#FFFFFF'); };
export const bead = i => drops([[0, 0, [15, 9][i], [1.15, 1.6][i]]]);
export const defs = B.defs;
