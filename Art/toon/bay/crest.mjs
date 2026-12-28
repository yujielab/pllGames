// crest.mjs: the big rolling wave as an animated sprite. Six frames of one loop, drawn new for every frame. No plate coordinates:
// 0, 0 = foot of the crest on the water line, the wave rolls to the right, crest about 175 high, body from x -560 to 640.
// One lip needs 7 steps from the top of the crest to the foot, a new one starts every 6, so the loop never stops rolling.
import * as B from './paint.mjs';
import { SEA } from './far.mjs';
import { tube } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, flat, dab, clip, mul, sample, poly, lerp, clamp } = B;
export const FRAMES = 6;
export const wrap = v => ((v % 1) + 1) % 1, hash = i => { const v = Math.sin(i * 127.1 + 11.7) * 43758.5453; return v - Math.floor(v); };

// ---------- foam ----------
// Every puff has its own number, so its outline stays the same while it travels.
export function puffs(list, { shade = '#7FC3D3', body = '#F3FBF7', hi = '#FFFFFF' } = {}) {
  let a = '', b = '', c = '';
  for (const [x, y, q, id = 0] of list) { if (q < 1) continue; const r = rng(900 + id * 7), e = (k, dx, dy) => { const o = [], n = 8, ph = r() * 6; for (let i = 0; i < n; i++) { const t = i / n * 6.283 + ph, j = R(r, .9, 1.08); o.push([x + dx * q + Math.cos(t) * q * k * 1.08 * j, y + dy * q + Math.sin(t) * q * k * .94 * j]); } return C(o); };
    a += e(1.08, .2, .34); b += e(1, 0, 0); if (q > 4) c += e(.52, -.24, -.3); }
  return P(a, shade) + P(b, body) + P(c, hi, .95);
}
// Fat foam finger with a round tip: x, y root, a direction in degrees, n length, w half width, q curl in degrees
const finger = ([x, y, a, n, w, q]) => { const S = []; let px = x, py = y, t = a * Math.PI / 180; for (let i = 0; i <= 5; i++) { S.push([px, py, w * [1.7, 1.25, 1, .88, .84, .78][i]]); px += Math.cos(t) * n / 5; py += Math.sin(t) * n / 5; t += q * (.5 + i * .35) * Math.PI / 180; } return S; };
export function fingers(list) {
  const T = list.filter(f => f[3] > 3).map(finger); if (!T.length) return '';
  const d = T.map(s => tube(s).d).join(''), h = T.map(s => tube(s.slice(0, 5).map(([x, y, w]) => [x - w * .3, y - w * .34, w * .42])).d).join('');
  return `<g transform="translate(3 5)">${P(d, '#7FC3D3')}</g>` + P(d, '#F3FBF7') + P(h, '#FFFFFF', .95);
}
const bead = (x, y, q) => [[x - q, y], [x, y - q * 1.12], [x + q, y], [x, y + q]];
export const drops = list => { let a = '', b = ''; for (const [x, y, q] of list) { a += C(bead(x, y, q)); b += C(bead(x - q * .25, y - q * .3, q * .42)); } return `<g transform="translate(1.6 2.6)">${P(a, '#5FB4C9')}</g>` + P(a, '#E4F8F5') + P(b, '#FFFFFF'); };

// A string of foam that runs along a line without a visible start: the pattern repeats every m puffs and moves on by one repeat per loop.
// line(t) = [x, y] for t 0..1, size(t) = envelope, reps = how often the pattern fits in
export function string(line, size, p, { reps = 5, m = 11, id = 300, jit = 4 } = {}) {
  const N = reps * m, L = [], up = [], dn = [];
  for (let i = -m; i < N; i++) { const j = ((i % m) + m) % m, t = (i + p * m) / N; if (t < 0 || t > 1) continue; const c = j / m * Math.PI * 2, amp = .5 + .32 * Math.sin(c + 1) + .3 * Math.sin(2 * c + .4) + .25 * (hash(j + id) - .5), z = size(t) * clamp(Math.min(t, 1 - t) * 12), [x, y] = line(t), q = z * clamp(amp, .16, 1.15); L.push([x + (hash(j + id + 30) - .5) * z * .6, y + (hash(j + id + 60) - .5) * jit - q * .2, q, id + j]); up.push([x, y - q * .5 - .4]); dn.push([x, y + q * .55 + .4]); }
  return P(poly([...up, ...dn.reverse()].map(([x, y]) => [x + 1, y + 2.6])), '#7FC3D3') + puffs(L.sort((a, b) => b[2] - a[2])).replace('fill="#F3FBF7"/>', 'fill="#F3FBF7"/>' + P(poly([...up, ...dn]), '#F3FBF7'));
}
// ---------- the shapes ----------
export const BACK = [[-560, 14], [-450, 2], [-340, -24], [-240, -64], [-160, -108], [-86, -144], [-10, -164]];
export const RIDGE = [[-10, -164], [60, -156], [120, -124], [190, -94], [270, -74], [370, -46], [480, -26], [570, -8], [640, 8]];
export const lineY = (line, x) => { let i = 0; while (i < line.length - 2 && x > line[i + 1][0]) i++; const a = line[i], b = line[i + 1], u = clamp((x - a[0]) / (b[0] - a[0])), e = u * u * (3 - 2 * u); return lerp(a[1], b[1], (u + e) / 2); };
// The falling sheet of water: middle line and half width, one row per step. Row 0 is a swelling on the crest, row 7 the last rags of it.
export const LIP = [
  [[-104, -118, 6], [-58, -140, 16], [-14, -153, 20], [28, -157, 18], [60, -152, 14], [84, -140, 9]],
  [[-104, -118, 6], [-46, -146, 20], [20, -165, 25], [84, -168, 23], [132, -154, 17], [160, -132, 9]],
  [[-104, -116, 6], [-40, -148, 21], [40, -172, 27], [122, -172, 25], [182, -148, 18], [216, -110, 9]],
  [[-104, -114, 6], [-36, -142, 20], [48, -160, 27], [140, -150, 26], [204, -108, 19], [226, -48, 10]],
  [[-104, -112, 6], [-34, -134, 18], [52, -144, 23], [138, -124, 23], [200, -74, 19], [206, -10, 12]],
  [[-104, -110, 5], [-32, -126, 15], [52, -128, 18], [134, -100, 18], [186, -48, 17], [186, 10, 13]],
  [[-100, -104, 4], [-30, -118, 9], [50, -112, 11], [122, -80, 12], [166, -34, 12], [170, 12, 10]],
];
export function lipSheet(row, seed) {
  const s = LIP[row], t = tube(s, { cap0: 1, cap1: .7 }), g = grad([[0, '#E2FFF1'], [.42, '#8CE6DC'], [1, '#35AFC2']], .1, 0, .55, 1), old = row === 6, r = rng(seed); let l = '';
  for (let i = 0; i < 11; i++) { const v = -.8 + i * .16, a = .1 + hash(i + 3) * .25, b = .72 + hash(i + 9) * .26, q = []; for (let k = 0; k <= 6; k++) { const c = t.at(lerp(a, b, k / 6)); q.push([lerp(c.p[0], v < 0 ? c.l[0] : c.r[0], Math.abs(v)), lerp(c.p[1], v < 0 ? c.l[1] : c.r[1], Math.abs(v)), [.4, 1.6, 2.4, 2.8, 2.4, 1.6, .4][k] * (.7 + hash(i) * .8)]); } l += P(tube(q).d, v < -.2 ? '#F6FFF8' : i % 2 ? '#B9F2E6' : '#2A98B3', .45 + hash(i + 20) * .3); }
  const m = B.uid('lm'), mg = grad([[0, '#000'], [.08, '#000'], [.34, '#fff'], [1, '#fff']], 0, 0, 1, 0);
  return { t, body: `${mg.def}<mask id="${m}" maskUnits="userSpaceOnUse" x="-130" y="-210" width="360" height="260"><rect x="-130" y="-210" width="360" height="260" fill="${mg.fill}"/></mask>${g.def}<g mask="url(#${m})" opacity="${old ? .85 : 1}">${fx('e1', P(t.d, g.fill))}${clip(t.d, fx('e1', l))}</g>` };
}
// dark water behind a lip that is thrown far out, so that nothing of the background shows between sheet and hollow
export const hood = row => { const s = LIP[row]; if (row < 1 || row > 4) return ''; const e = [lerp(s[3][0], s[4][0], .55), lerp(s[3][1], s[4][1], .55)]; return fx('e1', P(C([[-10, -120, 'c'], [s[2][0], s[2][1], 's'], [s[3][0], s[3][1], 's'], [...e, 'c'], [e[0] + 8, lineY(RIDGE, e[0]) + 12, 'c'], [80, -96], [10, -100, 'c']]), '#39B5BE')); };
// White edge of the sheet: a chain of puffs on top that grows towards the tip, fingers at the tip
export function lipFoam(row, t) {
  const L = [], F = [], grow = [.6, .9, 1.05, 1.15, 1.15, 1, .7][row], rib = [];
  for (let i = 0; i <= 12; i++) { const u = .12 + .86 * i / 12, c = t.at(u), k = .8; rib.push([lerp(c.p[0], c.l[0], k), lerp(c.p[1], c.l[1], k), (1.5 + 6.5 * u * u) * grow]); }
  const under = tube(rib).d;
  for (let i = 0; i < 15; i++) { const h = hash(i + 41), u = .2 + .78 * (i + hash(i + 23) * .7) / 15, c = t.at(u), k = .82 + (hash(i + 77) - .5) * .5, e = .25 + .75 * Math.pow(u, 1.2), q = (i % 3 === 0 ? 17 : i % 3 === 1 ? 9 : 12.5) * e * grow * (.8 + h * .45); L.push([lerp(c.p[0], c.l[0], k), lerp(c.p[1], c.l[1], k) - q * .15, q, i]); }
  const e = t.at(1), a = Math.atan2(e.tan[1], e.tan[0]) * 180 / Math.PI, len = [16, 38, 58, 56, 26, 0, 0][row], w = [7, 9, 11, 11.5, 11, 0, 0][row];
  if (len) for (const [u, v, da, k, q] of [[.8, -.9, -44, .8, 16], [.93, -.95, -26, 1.05, 14], [1, -.45, -6, 1.15, 12], [1, .35, 14, 1, 14], [.95, .95, 30, .8, 18], [.84, 1, 46, .55, 20], [.72, 1, 58, .36, 20]]) { const c = t.at(u), s = v < 0 ? c.l : c.r, ta = Math.atan2(c.tan[1], c.tan[0]) * 180 / Math.PI; F.push([lerp(c.p[0], s[0], Math.abs(v)), lerp(c.p[1], s[1], Math.abs(v)), lerp(a, ta, .6) + da, len * k, w * (.8 + .2 * k), q * (1 - row * .1)]); }
  for (let i = 0; i < 6; i++) { const v = -1 + i * .4, c = v < 0 ? e.l : e.r; L.push([lerp(e.p[0], c[0], Math.abs(v)), lerp(e.p[1], c[1], Math.abs(v)), (6 + 5 * hash(i + 70)) * grow, i + 30]); }
  return fx('e1', fingers(F) + P(under, '#7FC3D3') + puffs(L.sort((p, q) => q[2] - p[2])) + P(under, '#F3FBF7'));
}
// Where the sheet hits the sea: a fan that shoots up, stands, falls apart. k = steps since the hit (0 .. 5)
const HX = 184, HY = 0;
export function burst(k) {
  const H = [34, 92, 104, 62, 0, 0][k], S = [.55, .9, 1.15, 1.35, 1.5, 1.6][k], F = [], L = [], D = [];
  if (H) for (const [x, a, h, w, q] of [[-62, -146, .5, 8, -14], [-40, -124, .78, 10, -10], [-14, -106, .95, 12, -5], [14, -84, 1.1, 13, 5], [42, -62, .92, 12, 10], [66, -44, .74, 10, 14], [92, -26, .52, 8, 18]]) F.push([HX + x * S, HY - 6, a, H * h, w * [.8, 1, 1, .8][k], q * (1 + k * .5)]);
  const n = 24, amp = [10, 17, 20, 17, 11, 7][k]; for (let i = 0; i < n; i++) { const u = (i + hash(i + 15) * .7) / n * 2 - .97, e = 1 - u * u * .75; L.push([HX + 14 * k + u * 104 * S, HY + 2 - (hash(i + 5) * [20, 40, 46, 30, 8, 4][k] * e * (1 - Math.abs(u) * .5)), amp * e * (.4 + hash(i + 90) * .85), i + 50]); }
  if (k > 3) { let q = ''; for (let i = 0; i < 9; i++) { const u = (i + hash(i + 25)) / 9 * 2 - 1; q += P(dab(HX + 14 * k + u * 100 * S, HY + 10 + (i % 3) * 6, (64 + 40 * hash(i + 26)) * (k > 4 ? .75 : 1), k > 4 ? 4 : 7, rng(i)), '#F3FBF7', .92); } return fx('e1', q + puffs(k > 4 ? [] : L.filter(l => l[2] > 5.5))); }
  if (k > 0 && k < 4) for (let i = 0; i < 12; i++) { const a = (-165 + i * 13.6) * Math.PI / 180, e = [0, 104, 142, 150][k] * (.78 + hash(i + 33) * .42), fall = [0, 0, 14, 58][k]; const y = HY + Math.sin(a) * e * .92 + fall; if (y < HY - 12) D.push([HX + Math.cos(a) * e * 1.05, y, (3.4 + hash(i + 12) * 4.6) * (k === 3 ? .8 : 1)]); }
  return fx('e1', fingers(F) + puffs(L.sort((p, q) => p[1] - q[1]))) + drops(D);
}

export function crest(frame = 0) {
  const p = wrap(frame / FRAMES), hullD = C([[...BACK[0], 'c'], ...BACK.slice(1), ...RIDGE.slice(1, -1), [...RIDGE[RIDGE.length - 1], 'c'], [480, 30], [240, 46], [0, 48], [-240, 44], [-440, 32]]);
  const eg = grad([[0, '#000'], [.13, '#fff'], [.84, '#fff'], [.99, '#000']], 0, 0, 1, 0), bg = grad([[0, '#fff'], [.78, '#fff'], [1, '#000']]), m1 = B.uid('we'), m2 = B.uid('wb'), X0 = -570, WW = 1220, Y0 = -230, HH = 290;
  let o = `${eg.def}${bg.def}<mask id="${m1}" maskUnits="userSpaceOnUse" x="${X0}" y="${Y0}" width="${WW}" height="${HH}"><rect x="${X0}" y="${Y0}" width="${WW}" height="${HH}" fill="${eg.fill}"/></mask><mask id="${m2}" maskUnits="userSpaceOnUse" x="${X0}" y="${Y0}" width="${WW}" height="${HH}"><rect x="${X0}" y="${Y0}" width="${WW}" height="${HH}" fill="${bg.fill}"/></mask><g mask="url(#${m1})"><g mask="url(#${m2})">`;
  // back of the wave: sunlit from the upper left, brush marks climb to the crest
  const g = grad([[0, '#A6F0E1'], [.24, '#56CDD0'], [.6, '#259DB9'], [1, '#1C7FA2']]); o += g.def + fx('e2', P(hullD, g.fill)); let a = '', rim = '';
  for (let i = 0; i < 64; i++) { const v = Math.pow(hash(i), .85), t = wrap(hash(i + 100) + p * (1 + i % 2)), x = lerp(-560, 10, t), top = lineY(BACK, x), y = lerp(top + 5, 42, v), k = Math.sin(t * Math.PI), an = Math.atan2(lineY(BACK, x + 20) - lineY(BACK, x - 20), 40) * 180 / Math.PI * (1 - v * .85); a += P(dab(x, y, (60 + hash(i + 7) * 100) * k, (6 + hash(i + 8) * 11) * k, rng(i), an), tone(['#C9F8E9', '#84E1D9', '#3FB9C8', '#2193B2', '#17759A'], v * .8 + (hash(i + 9) - .4) * .35), .35 + hash(i + 11) * .35); }
  o += clip(hullD, fx('silkH', a) + fx('e1', P(tube([[-470, 8, .5], [-340, -18, 4], [-240, -58, 6], [-160, -102, 8], [-86, -138, 8], [-20, -158, 3]]).d, '#E9FFF4', .85)));
  // the hollow: deep water under the lip, green where the sun shines through the crest
  const face = C([[-20, -128, 'c'], [30, -138], [86, -136], [124, -110], [190, -82], [270, -62], [370, -36], [480, -17], [570, 0], [630, 10, 'c'], [470, 26], [300, 36], [130, 36], [30, 24], [-34, -6], [-64, -46], [-58, -92]]), fg = grad([[0, '#6EDCCB'], [.2, '#2FB1BA'], [.48, '#14789B'], [.78, '#115F86'], [1, '#2089A8']], .1, 0, .3, 1);
  o += fg.def + hood(frame % FRAMES) + fx('e1', P(face, fg.fill)); let b = '';
  // water is sucked up the face: lens-shaped streaks run along the curves, two or three on each
  for (let i = 0; i < 17; i++) { const u = i / 16, px = lerp(-40, 540, Math.pow(u, 1.15)), top = lineY(RIDGE, px + 30) + 14, c = sample([[px + 70 + u * 150, 30 - u * 14], [px + 10 + u * 50, 18 - 8 * u], [px - 14 + u * 20, top * .3], [px + 4 + u * 40, top * .72], [px + 34 + u * 120, top]], false, 5);
    for (let j = 0; j < 2; j++) { const t = wrap(hash(i + 60) + (j + p) / 2 + hash(i + 61) * 0), z = clamp((t * 2) % 2 / 2), k = Math.sin(z * Math.PI), i0 = Math.floor(clamp(z - .24) * (c.length - 1)), i1 = Math.ceil(clamp(z + .24) * (c.length - 1)); if (i1 - i0 < 4 || k < .08) continue; const q = []; for (let n = 0; n <= 6; n++) { const s = c[Math.round(lerp(i0, i1, n / 6))]; q.push([...s, [.3, 2, 3.4, 4, 3.2, 1.8, .3][n] * k * (1.3 - u * .55) * (.6 + hash(i * 3 + j) * .9)]); } b += P(tube(q).d, ['#B4F6E2', '#46C5CA', '#0C507C'][(i + j) % 3], (.75 - .3 * u) * (.5 + .5 * k)); } }
  let dk = ''; for (let i = 0; i < 26; i++) dk += P(dab(-20 + 190 * hash(i + 310), -78 + 92 * hash(i + 330), 50 + 80 * hash(i + 350), 7 + 9 * hash(i + 370), rng(i), -28 + 40 * hash(i + 390)), i % 2 ? '#1D77A0' : '#082F5C', .3);
  o += clip(face, mul(glow(40, -34, 150, 86, '#0B3F70', .75)) + fx('silkH', dk) + fx('e1', b) + glow(210, -76, 230, 40, '#D8FFE6', .45)) + '</g>';
  // the left wall of the tube: a bright edge that shows where the wave turns over
  o += fx('e1', P(tube([[-34, -118, .5], [-66, -84, 3.4], [-70, -42, 5], [-38, 0, 5], [28, 28, 3.4], [120, 40, .5]]).d, '#C6F8E8', .9)) + '</g>';
  // foam on the far shoulder runs down to the right
  o += fx('e1', string(t => { const x = lerp(110, 590, t); return [x, lineY(RIDGE, x) - 1]; }, t => 15 - 9 * t, p, { reps: 4, m: 9, id: 300, jit: 3 }));
  // lace that slides down the back
  const lace = []; let ribs = ''; for (let j = 0; j < 4; j++) { const t = wrap(j / 4 + p / 4 * 1), x0 = lerp(-90, -470, t), v = .16 + .15 * j % .45, k = Math.sin(clamp(t * .9 + .1) * Math.PI); for (let i = 0; i < 5; i++) { const x = x0 - i * 26, y = lerp(lineY(BACK, x), 44, .14 + .6 * hash(j + 50)); ribs += P(dab(x, y + 5 * Math.sin(i * 2 + j), 46 * k, (6 - i * .8) * k, rng(j * 5 + i), Math.atan2(lineY(BACK, x + 20) - lineY(BACK, x - 20), 40) * 40), '#F2FCF6', .8 * k); } }
  o += clip(hullD, fx('e1', ribs));
  // the lips: the one that falls and, in the last step, the next one on the crest
  const rows = frame % FRAMES === 0 ? [6, 0] : [frame % FRAMES]; let top = '';
  for (const row of rows) { const l = lipSheet(row, 5); o += (row ? clip(face, blur(P(tube(LIP[row].map(([x, y, w]) => [x - 12, y + 20, w * 1.1])).d, '#0C4C7C', row === 6 ? .3 : .55), 8)) : '') + l.body; o += lipFoam(row, l.t); }
  // crest foam that never leaves the top, and tufts blown back from it
  o += fx('e1', string(t => { const x = lerp(30, -330, t); return [x, lineY(BACK, x) - 3]; }, t => 13 * (1 - t) + 4, p, { reps: 3, m: 9, id: 340, jit: 4 }));
  const cr = []; for (let i = 0; i < 6; i++) { const t = wrap(hash(i + 140) + p), k = Math.sin(Math.min(1, t * 1.5 + .1) * Math.PI * .95); if (t < .66) cr.push([lerp(20 + i * 8, -90 - i * 14, t), -176 - 32 * Math.sin(t * 3.4) - i * 3, (5 + 5 * hash(i + 150)) * k, i + 140]); } o += fx('e1', puffs(cr));
  // foot: a rolling string of foam, then the splash where the sheet lands (it hits in frame 4)
  o += fx('e1', string(t => [lerp(-470, 560, t), 38 + 5 * Math.sin(t * 17) - 8 * t], t => 5 + 13 * Math.sin(t * Math.PI), p, { reps: 6, m: 11, id: 380, jit: 7 }));
  o += burst((frame + 6 - 4) % 6);
  // spray thrown from the tip of the crest
  const D = []; for (let i = 0; i < 13; i++) { const t = wrap(p + hash(i + 200)) / .8; if (t > 1) continue; const vx = lerp(-60, 170, hash(i + 210)), vy = -(70 + 70 * hash(i + 220)), x = 70 + 90 * hash(i + 230) + vx * t, y = -160 + vy * t + 120 * t * t; D.push([x, y, (3 + 5 * hash(i + 240)) * (1 - .4 * t)]); }
  return o + drops(D);
}
