// What the big wave with a face (Gulper) is made of. Water and foam are painted, everything that is alive is inked.
// 0, 0 = foot of the crest on the water line, it rolls to the right.
import * as W from './crest.mjs';
import * as B from './paint.mjs';
import { eye, line, tube, cel, soft, shine, INK, Fig } from '../../lib/toon.mjs';
import { fused, GLOVE } from '../rivals/hands.mjs';
const { rng, C, P, mix, tone, fx, blur, glow, grad, dab, clip, mul, sample, poly, lerp, clamp } = B;
const { puffs, fingers, drops, string, RIDGE, lineY, wrap, hash } = W;
export { B, W, INK, line, tube, eye, cel, soft, shine, puffs, fingers, drops, string, RIDGE, lineY, wrap, hash, rng, C, P, mix, tone, fx, blur, glow, grad, dab, clip, mul, sample, poly, lerp, clamp };
export const LID = '#5BCFD3', WINE = '#6B1D2E', DEEP = '#3A0D1C', TNG = '#F4747C', TNG_S = '#C23A57', WHITE = '#FBFFFC', FOAM_S = '#8FD3DC';

// ---------- inked parts ----------
const under = (d, w, dx = 1.8, dy = 2.8) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const stroke = (d, w) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
export const eggPts = (w, h) => [[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]];
export const place = (pts, x, y, a = 0, sx = 1, sy = sx) => { const c = Math.cos(a * Math.PI / 180), s = Math.sin(a * Math.PI / 180); return pts.map(([u, v, ...k]) => [x + u * sx * c - v * sy * s, y + u * sx * s + v * sy * c, ...k]); };
export const egg = (e, grow = 0, dy = 0) => place(eggPts(e.w + 2 * grow, e.h + 2 * grow), e.x, e.y + dy, e.rot);

// two eyes, near one first. mood: { look, lid, lidRot, under, pw, ph, shut: 'joy' | 'tight' | 'blink' } or one of these per eye
export function eyes(E, moods = {}) {
  let o = '';
  for (const i of [1, 0]) {
    const e = E[i], m = Array.isArray(moods) ? moods[i] : moods, { look = [.4, .2], lid = 0, lidRot = 0, under: un = 0, pw = .5, ph = .48, shut } = m, d = C(egg(e, 1));
    if (!shut) { o += under(d, 6) + eye(e.x, e.y, e.w, e.h, { rot: e.rot, look, lid, lidRot: i ? -lidRot : lidRot, under: un, lidColor: LID, pw, ph, line: 6 }); continue; }
    // shut: the lid is a bulge of water with one fat line of ink
    const g = grad([[0, '#D8FCF1'], [.3, '#86E3DC'], [.75, '#45BECB'], [1, '#2B9FBA']], .1, 0, .7, 1), q = pts => place(pts, e.x, e.y, e.rot, e.w / 100, e.h / 140);
    o += under(d, 6) + g.def + P(d, g.fill) + clip(d, fx('e1', line(q([[-40, 4], [-34, -44], [-6, -64]]), 9, { color: '#F6FFFB', taper: [.1, .1] })));
    if (shut === 'joy') o += line(q([[-42, 30], [-30, 0], [0, -14], [30, 0], [42, 30]]), 11, { taper: [.35, .35], peak: .5 }) + line(q([[-26, 42], [0, 26], [26, 42]]), 4.5, { color: '#2389A6', taper: [.1, .1] });
    if (shut === 'blink') o += line(q([[-45, 8], [-26, 30], [4, 36], [30, 26], [46, 4]]), 10, { taper: [.4, .4], peak: .5 });
    if (shut === 'tight') { const s = i ? -1 : 1; o += line(q([[-34 * s, -26], [34 * s, 4]]), 11, { taper: [.5, .8], peak: .6 }) + line(q([[34 * s, 4], [-34 * s, 32]]), 11, { taper: [.8, .5], peak: .3 }) + line(q([[36 * s, -30], [44 * s, -8]]), 5, { color: '#2389A6' }); }
    o += stroke(d, 6);
  }
  return o;
}
// ---------- the same eyes in pieces, for the game: ball, pupil, lids. 0, 0 = middle of the eye, upright ----------
export const EYES = [{ x: 0, y: 0, w: 88, h: 128, rot: 0 }, { x: 0, y: 0, w: 74, h: 114, rot: 0 }];
export const ball = i => { const d = C(egg(EYES[i], 1)); return under(d, 6) + P(d, '#FFFDF6') + clip(d, blur(`<path d="${d}" fill="none" stroke="#9CC3D8" stroke-width="16" opacity=".5" transform="translate(-3 -5)"/>`, 6)) + stroke(d, 6); };
export const pupil = () => { const rx = 22, ry = 30.5; return `<ellipse rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${-rx * .3}" cy="${-ry * .42}" rx="${rx * .34}" ry="${ry * .3}" fill="#fff"/><circle cx="${rx * .34}" cy="${ry * .42}" r="${rx * .15}" fill="#fff" opacity=".85"/>`; };
// lid k of eye i: 0 a little, 1 half, 2 nearly shut, 3 shut, 4 half and sad, 5 half and cross, 6 shut for joy, 7 pressed shut
const LIDS = [[.2, 0], [.42, 0], [.7, 0], null, [.4, -14], [.4, 15]];
export function lid(i, k) {
  const e = EYES[i], d = C(egg(e, 1)), l = LIDS[k];
  if (!l) { let o = ''; const E = [EYES[0], EYES[1]].map((q, n) => n === i ? q : { ...q, x: 9999 }); o = eyes(E, { shut: ['blink', '', '', 'joy', 'tight'][k - 3] }); return clip(C(egg(e, 9, 1)), o); }
  const [t, a] = l, y = -e.h / 2 + e.h * t, q = [[-e.w, y], [0, y + e.h * .1], [e.w, y]], g = grad([[0, '#A9EFE6'], [.5, LID], [1, '#3DB4C4']]), r = i ? -a : a;
  return g.def + clip(d, `<g transform="rotate(${r})"><path d="M${-e.w} ${-e.h}H${e.w}V${y}Q0 ${y + e.h * .2} ${-e.w} ${y}Z" fill="${g.fill}"/>${line([[-e.w * .7, y + 1], [0, y + e.h * .1], [e.w * .7, y + 1]], 7.5, { taper: [.9, .9] })}</g>` + fx('e1', line(place([[-34, -30], [-26, -50], [-6, -60]], 0, 0, 0, e.w / 100, e.h / 140), 6, { color: '#F6FFFB', taper: [.1, .1], opacity: t > .3 ? .9 : 0 }))) + stroke(d, 6);
}
// brow of foam: thick at the nose, thin outside. flip -1 = the near one
export function brow(x, y, w, rot, { flip = 1, h = 1 } = {}) {
  const at = ([a, b, ...k]) => [a * w * flip, b * w * h, ...k];
  const d = C([[-.5, .15], [-.48, -.06], [-.37, -.19], [-.25, -.12, 's'], [-.2, -.28], [-.05, -.36], [.09, -.24, 's'], [.16, -.31], [.28, -.28], [.35, -.13, 's'], [.44, -.13], [.51, -.01], [.42, .12], [.2, .07], [-.05, .05], [-.28, .15], [-.42, .23]].map(at));
  return `<g transform="translate(${x} ${y}) rotate(${rot})">${under(d, 8)}${P(d, WHITE)}${clip(d, P(C([[-.5, .3], [-.3, .06], [0, -.05], [.3, 0], [.5, -.1], [.5, .3]].map(at)), FOAM_S, .8))}${stroke(d, 5)}</g>`;
}
// both brows on their bulges. b = [[dy, turn], [dy, turn]]: positive turn = angry, negative = pleading
export const brows = (E, b = [[0, 0], [0, 0]], s = 1) => brow(E[1].x + E[1].w * .1 + (b[1][2] ?? 0), E[1].y - E[1].h / 2 - 6 + b[1][0], 70 * s, 10 - b[1][1]) + brow(E[0].x - 2 + (b[0][2] ?? 0), E[0].y - E[0].h / 2 - 6 + b[0][0], 82 * s, -8 + b[0][1], { flip: -1 });

// foam torn off by the wind: long wisps [[x, y], ...] that thin out, with a few drops at their ends
export const wisps = list => fx('e1', list.map(q => { const w = q.map(([x, y], i) => [x, y, [11, 13, 9, 5, 1][i] ?? 1]), d = tube(w).d; return `<path d="${d}" transform="translate(2 4)" fill="#7FC3D3"/>` + P(d, '#F6FFFC'); }).join('')) + drops(list.map((q, i) => { const [x, y] = q[q.length - 1]; return [x - 12 - 7 * (i % 3), y - 4 + 5 * (i % 2), 3 + (i * 7) % 4]; }));
// tongue: pts = outline, the first and the last `root` points lie in the throat and get no line
export function tongue(pts, mid, { w = 5.5, root = [2, 2] } = {}) {
  const d = C(pts), o = C(pts.slice(root[0], pts.length - root[1]), false), g = grad([[0, '#FFA3A6'], [.45, TNG], [1, '#DC5870']], .1, 0, .6, 1);
  return g.def + `<g transform="translate(1.8 2.8)">${stroke(o, w + 3)}</g>` + P(d, g.fill) + clip(d, blur(`<path d="${d}" fill="none" stroke="${TNG_S}" stroke-width="30" opacity=".55" transform="translate(4 6)"/>`, 7) + line(mid, 6, { color: TNG_S, taper: [.15, .1] }) + line(place(mid.slice(0, 3), -6, -13), 7, { color: '#FFC3C0', taper: [.1, .1], opacity: .8 })) + stroke(o, w);
}
// the open mouth: outline in ink, dark roof, tongue etc. inside
export function mouth(pts, inside = '', { roof, w = 6 } = {}) {
  const d = C(pts), g = grad([[0, DEEP], [.4, WINE], [1, '#8A2A3C']]);
  return g.def + under(d, w + 2) + P(d, g.fill) + clip(d, (roof ? blur(P(C(roof), '#24070F', .85), 9) : '') + inside) + stroke(d, w);
}
export const uvula = (x, y, s = 1) => { const q = p => place(p, x, y, 0, s), d = C(q([[-13, -30], [-7, -8], [-15, 12], [0, 28], [15, 12], [7, -8], [13, -30]])); return cel(d, { fill: '#D9506A', shade: '#8E2340', sx: 4, sy: 4, blur: 3, w: 4.5 }) + shine(...q([[-5, 10]])[0], 3.5, 6, 20, .8); };
export const drool = (x, y, s = 1) => { const q = p => place(p, x, y, 0, s); return cel(C(q([[0, -20, 's'], [9, 2], [6, 12], [0, 15], [-6, 12], [-9, 2]])), { fill: '#CFF3FA', shade: '#5FB4DD', glow: '#fff', sx: 3, sy: 3, lx: 2, ly: 2, blur: 2, w: 4.4 }); };

// A glove of foam: a palm and four fingers as tubes, every finger [[x, y, half width], ...]. The wrist ends in a ruffle of foam.
export function glove(x, y, { rot = 0, s = 1, flip = 1, palm, fingers: F, lines = [], wrist = [0, 8] }) {
  const f = new Fig({ contour: 3.2 }); fused(f, [palm, ...F.map(q => tube(q).d)], { ...GLOVE, shade: FOAM_S, shadeOp: .8 }, 5.2); f.raw(lines.map(q => line(q, 5)).join(''));
  const [u, v] = wrist, c = C([[u - 40, v + 6], [u - 44, v - 12], [u - 28, v - 22], [u - 14, v - 14, 's'], [u, v - 26], [u + 16, v - 14, 's'], [u + 30, v - 22], [u + 44, v - 8], [u + 38, v + 10], [u + 22, v + 20], [u + 8, v + 12, 's'], [u - 8, v + 22], [u - 24, v + 14, 's']]);
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * flip} ${s})">${f.toString()}${under(c, 8)}${P(c, WHITE)}${clip(c, P(C([[u - 46, v + 24], [u - 30, v + 2], [u, v - 6], [u + 30, v + 2], [u + 46, v - 10], [u + 40, v + 30]]), FOAM_S, .8))}${stroke(c, 5)}</g>`;
}

// ---------- painted parts ----------
// water that swells up round the eyes, open below, where it melts into the crest
export function mounds(E, { grow = [17, 15], seed = 3, melt = 50 } = {}) {
  let o = '';
  for (const i of [1, 0]) {
    const e = E[i], q = egg(e, grow[i], -3), d = C([...q.slice(0, 3), [q[3][0] + 10, q[3][1] + melt * .7], [q[4][0], q[4][1] + melt], [q[5][0] - 14, q[5][1] + melt * .7], ...q.slice(6)]);
    const g = grad([[0, '#D3FBEF'], [.22, '#8FE7DE'], [.55, '#4CC5CE'], [1, '#2A9DB8']], .1, 0, .75, 1), r = rng(seed + i); let a = '';
    for (let k = 0; k < 16; k++) { const t = -2.6 + k * .33, z = .86 + .2 * r(), x = e.x + Math.cos(t) * (e.w / 2 + grow[i] * .6) * z, y = e.y + Math.sin(t) * (e.h / 2 + grow[i] * .6) * z; a += P(dab(x, y, 40 + 30 * r(), 5 + 6 * r(), r, t * 180 / Math.PI + 90), tone(['#F1FFF9', '#9BEBE0', '#3FB9C8', '#1F8DAE'], clamp(.5 + .5 * Math.cos(t - .7) + (r() - .5) * .3)), .5); }
    const s = egg(e, grow[i] - 5, -3), rim = sample([s[6], s[7], s[0], s[1]], false, 6);
    o += g.def + fx('e1', P(d, g.fill)) + clip(d, fx('e1', a) + (i ? blur(P(C(egg(E[0], grow[0] + 8, 4)), '#1B7FA3', .5), 7) : '')) + fx('e1', line(rim, 7, { color: '#F6FFFB', taper: [.1, .1], peak: .4, opacity: .95 }));
  }
  return o;
}
// The body behind everything: its back climbs from the left up to the crest, the shoulder runs out to the right. back = points from the tail to the top.
export function body(back, right, p, { gap = 0 } = {}) {
  const eg = grad([[0, '#000'], [.13, '#fff'], [.84, '#fff'], [.99, '#000']], 0, 0, 1, 0), bg = grad([[0, '#fff'], [.86, '#fff'], [1, '#000']]), m1 = B.uid('we'), m2 = B.uid('wb'), box = 'x="-570" y="-480" width="1220" height="540"';
  const hullD = C([...back, ...right, ...RIDGE.slice(3, -1), [...RIDGE[RIDGE.length - 1], 'c'], [480, 30], [240, 46], [0, 48], [-240, 44], [-440, 32]]);
  let o = `${eg.def}${bg.def}<mask id="${m1}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="${eg.fill}"/></mask><mask id="${m2}" maskUnits="userSpaceOnUse" ${box}><rect ${box} fill="${bg.fill}"/></mask><g mask="url(#${m1})"><g mask="url(#${m2})">`;
  const g = grad([[0, '#B9F5E8'], [.3, '#6BDAD8'], [.55, '#3BB6C6'], [.8, '#2496B4'], [1, '#1C7FA2']]); o += g.def + fx('e2', P(hullD, g.fill)); let a = '';
  const S = sample(back.map(q => q.slice(0, 2)), false, 6), n = S.length - 1, X0 = S[0][0], X1 = S[n][0];
  for (let i = 0; i < 90; i++) { const v = Math.pow(hash(i), .8), t = wrap(hash(i + 100) + p * (1 + i % 2)), j = Math.round(t * n * .95), s = S[j], q = S[Math.min(n, j + 3)], bx = lerp(X0, X1 + 40, Math.pow(t, .8)), x = lerp(s[0] + 5, bx, v), y = lerp(s[1] + 6, 44, v), k = Math.sin(clamp(t * 1.04) * Math.PI), an = Math.atan2(q[1] - s[1], q[0] - s[0]) * 180 / Math.PI * (1 - v * .8); a += P(dab(x, y, (60 + hash(i + 7) * 90) * k * (t > .8 ? .6 : 1), (6 + hash(i + 8) * 11) * k, rng(i), an), tone(['#D6FBEF', '#8AE4DC', '#3FB9C8', '#2193B2', '#17759A'], v * .8 + (hash(i + 9) - .4) * .35), .35 + hash(i + 11) * .35); }
  const rim = S.filter((_, i) => i > n * .1 && i % 5 === 0).map((q, i, A) => [q[0] + 5, q[1] + 6, 8 * Math.pow(Math.sin((i + .5) / A.length * Math.PI), .7)]);
  o += clip(hullD, fx('silkH', a) + fx('e1', P(tube(rim).d, '#EDFFF7', .9)));
  // lace that slides down the back
  let ribs = ''; for (let j = 0; j < 4; j++) { const t = wrap(j / 4 + p / 4), x0 = lerp(-150, -470, t), v = (.16 + .15 * j) % .45, k = Math.sin(clamp(t * .9 + .1) * Math.PI); for (let i = 0; i < 5; i++) { const x = x0 - i * 26, y = lerp(lineY(W.BACK, x), 44, .3 + .5 * hash(j + 50)); ribs += P(dab(x, y + 5 * Math.sin(i * 2 + j), 46 * k, (6 - i * .8) * k, rng(j * 5 + i), -14), '#F2FCF6', .8 * k); } }
  return { S, n, open: o + clip(hullD, fx('e1', ribs)), hullD, close: '</g></g>' };
}
// deep water in front of the wave, under its lip and to the right of it
export function hollow(p, { from = -999 } = {}) {
  const faceD = C([[-20, -128, 'c'], [30, -138], [86, -136], [124, -110], [190, -82], [270, -62], [370, -36], [480, -17], [570, 0], [630, 10, 'c'], [470, 26], [300, 36], [130, 36], [30, 24], [-34, -6], [-64, -46], [-58, -92]]), fg = grad([[0, '#6EDCCB'], [.2, '#2FB1BA'], [.48, '#14789B'], [.78, '#115F86'], [1, '#2089A8']], .1, 0, .3, 1);
  let b = '', dk = '';
  for (let i = 0; i < 17; i++) { const u = i / 16, px = lerp(-40, 540, Math.pow(u, 1.15)), top = lineY(RIDGE, px + 30) + 14, c = sample([[px + 70 + u * 150, 30 - u * 14], [px + 10 + u * 50, 18 - 8 * u], [px - 14 + u * 20, top * .3], [px + 4 + u * 40, top * .72], [px + 34 + u * 120, top]], false, 5);
    for (let j = 0; j < 2; j++) { const t = wrap(hash(i + 60) + (j + p) / 2), z = clamp((t * 2) % 2 / 2), k = Math.sin(z * Math.PI), i0 = Math.floor(clamp(z - .24) * (c.length - 1)), i1 = Math.ceil(clamp(z + .24) * (c.length - 1)); if (i1 - i0 < 4 || k < .08) continue; const q = []; for (let m = 0; m <= 6; m++) { const s = c[Math.round(lerp(i0, i1, m / 6))]; q.push([...s, [.3, 2, 3.4, 4, 3.2, 1.8, .3][m] * k * (1.3 - u * .55) * (.6 + hash(i * 3 + j) * .9)]); } b += P(tube(q).d, ['#B4F6E2', '#46C5CA', '#0C507C'][(i + j) % 3], (.75 - .3 * u) * (.5 + .5 * k)); } }
  for (let i = 0; i < 26; i++) dk += P(dab(-20 + 190 * hash(i + 310), -78 + 92 * hash(i + 330), 50 + 80 * hash(i + 350), 7 + 9 * hash(i + 370), rng(i), -28 + 40 * hash(i + 390)), i % 2 ? '#1D77A0' : '#082F5C', .3);
  return { d: faceD, art: fg.def + fx('e1', P(faceD, fg.fill)) + clip(faceD, mul(glow(40, -34, 150, 86, '#0B3F70', .75)) + fx('silkH', dk) + fx('e1', b) + glow(210, -76, 230, 40, '#D8FFE6', .45)) };
}
export const shoulderFoam = p => fx('e1', string(t => { const x = lerp(110, 590, t); return [x, lineY(RIDGE, x) - 1]; }, t => 15 - 9 * t, p, { reps: 4, m: 9, id: 300, jit: 3 }));
export const footFoam = p => fx('e1', string(t => [lerp(-470, 560, t), 38 + 5 * Math.sin(t * 17) - 8 * t], t => 5 + 13 * Math.sin(t * Math.PI), p, { reps: 6, m: 11, id: 380, jit: 7 }));
export const backFoam = (S, p, { a = .3, b = .7, size = 13 } = {}) => { const n = S.length - 1; return fx('e1', string(t => { const q = S[Math.round(lerp(b, a, t) * n)]; return [q[0], q[1] - 2]; }, t => size * (1 - t) + 4, p, { reps: 3, m: 9, id: 340, jit: 4 })); };
// foam along any line, the same puffs in every frame
export const garland = (pts, size, p, { reps = 2, m = 9, id = 420, jit = 4 } = {}) => { const s = sample(pts, false, 5); return fx('e1', string(t => s[Math.round(clamp(t) * (s.length - 1))], typeof size === 'function' ? size : t => size * (.45 + .55 * Math.sin(t * Math.PI)), p, { reps, m, id, jit })); };

// A sheet of falling water along a spine [[x, y, half width], ...], with stripes that follow it
export function lip(spine, { fade = [0, .3], seed = 5, light = '#E2FFF1', mid = '#8CE6DC', dark = '#35AFC2', op = 1, n = 11 } = {}) {
  const t = tube(spine, { cap0: 1, cap1: .7 }), g = grad([[0, light], [.42, mid], [1, dark]], .1, 0, .55, 1); let l = '';
  for (let i = 0; i < n; i++) { const v = -.8 + i * 1.6 / (n - 1), a = .1 + hash(i + 3) * .25, b = .72 + hash(i + 9) * .26, q = []; for (let k = 0; k <= 6; k++) { const c = t.at(lerp(a, b, k / 6)); q.push([lerp(c.p[0], v < 0 ? c.l[0] : c.r[0], Math.abs(v)), lerp(c.p[1], v < 0 ? c.l[1] : c.r[1], Math.abs(v)), [.4, 1.6, 2.4, 2.8, 2.4, 1.6, .4][k] * (.7 + hash(i) * .8)]); } l += P(tube(q).d, v < -.2 ? '#F6FFF8' : i % 2 ? '#B9F2E6' : '#2A98B3', .45 + hash(i + 20) * .3); }
  const m = B.uid('lm'), x0 = Math.min(...spine.map(q => q[0] - q[2])) - 24, w = Math.max(...spine.map(q => q[0] + q[2])) + 30 - x0, mg = grad([[0, '#000'], [.06, '#000'], [Math.max(.07, fade[1]), '#fff'], [1, '#fff']], 0, 0, 1, 0), area = `x="${x0}" y="-520" width="${w}" height="660"`;
  return { t, art: `${mg.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="${fade[1] ? mg.fill : '#fff'}"/></mask>${g.def}<g mask="url(#${m})" opacity="${op}">${fx('e1', P(t.d, g.fill))}${clip(t.d, fx('e1', l))}</g>` };
}
// white edge of a sheet: puffs that grow towards the tip, and fingers at the tip
export function fringe(t, { grow = 1, len = 40, w = 10, id = 0, from = .2, side = 1, droop = 0 } = {}) {
  const L = [], F = [], rib = [], S = c => side > 0 ? c.l : c.r;
  for (let i = 0; i <= 12; i++) { const u = lerp(from - .08, .98, i / 12), c = t.at(u); rib.push([lerp(c.p[0], S(c)[0], .8), lerp(c.p[1], S(c)[1], .8), (1.5 + 6.5 * u * u) * grow]); }
  const ribD = tube(rib).d;
  for (let i = 0; i < 15; i++) { const h = hash(i + 41 + id), u = from + (.98 - from) * (i + hash(i + 23) * .7) / 15, c = t.at(u), k = .82 + (hash(i + 77) - .5) * .5, e = .25 + .75 * Math.pow(u, 1.2), q = (i % 3 === 0 ? 17 : i % 3 === 1 ? 9 : 12.5) * e * grow * (.8 + h * .45); L.push([lerp(c.p[0], S(c)[0], k), lerp(c.p[1], S(c)[1], k) - q * .15, q, i + id]); }
  const e = t.at(1), a = Math.atan2(e.tan[1], e.tan[0]) * 180 / Math.PI;
  if (len) for (const [u, v, da, k, q] of [[.8, -.9, -44, .8, 16], [.93, -.95, -26, 1.05, 14], [1, -.45, -6, 1.15, 12], [1, .35, 14, 1, 14], [.95, .95, 30, .8, 18], [.84, 1, 46, .55, 20], [.72, 1, 58, .36, 20]]) { const c = t.at(u), s = v < 0 ? c.l : c.r, ta = Math.atan2(c.tan[1], c.tan[0]) * 180 / Math.PI; F.push([lerp(c.p[0], s[0], Math.abs(v)), lerp(c.p[1], s[1], Math.abs(v)), lerp(a, ta, .6) + da + droop, len * k, w * (.8 + .2 * k), q]); }
  for (let i = 0; i < 6; i++) { const v = -1 + i * .4, c = v < 0 ? e.l : e.r; L.push([lerp(e.p[0], c[0], Math.abs(v)), lerp(e.p[1], c[1], Math.abs(v)), (6 + 5 * hash(i + 70)) * grow, i + 30 + id]); }
  return fx('e1', fingers(F) + P(ribD, '#7FC3D3') + puffs(L.sort((p, q) => q[2] - p[2])) + P(ribD, '#F3FBF7'));
}
// A round volume of water: cheek, belly, lump. ribs = lines of flow over it
export function mass(d, { ribs = [], light = '#C9F9EC', mid = '#5ECFD3', dark = '#1F8DAE', glowAt, rim, tint } = {}) {
  const g = grad([[0, light], [.28, '#8CE6DC'], [.55, mid], [1, dark]], .15, 0, .7, 1); let l = '';
  ribs.forEach((q, i) => { const s = sample(q, false, 6), n = s.length - 1, w = []; for (let k = 0; k <= 8; k++) w.push([...s[Math.round(k / 8 * n)], [.4, 2, 3.4, 4.2, 4.6, 4.2, 3.4, 2, .4][k] * (.6 + hash(i + 5) * .8)]); l += P(tube(w).d, ['#F6FFF8', '#2A98B3', '#B9F2E6', '#1B80A2'][i % 4], .35 + .3 * hash(i + 40)); });
  const inner = blur(`<path d="${d}" fill="none" stroke="#136A92" stroke-width="46" opacity=".55" transform="translate(-14 -18)"/>`, 14);
  return g.def + fx('e1', P(d, g.fill)) + clip(d, mul(inner, .8) + (tint ? tint : '') + fx('e1', l) + (glowAt ? glow(...glowAt, '#F4FFFB', .75) : '')) + (rim ? fx('e1', line(rim, 9, { color: '#F6FFFB', taper: [.1, .1], peak: .45, opacity: .95 })) : '');
}
// lets a part flow into the water behind it: soft holes [x, y, rx, ry] at its edge
export const melt = (body, holes) => { const m = B.uid('ml'); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-600" y="-560" width="1300" height="700"><rect x="-600" y="-560" width="1300" height="700" fill="#fff"/>${soft(holes.map(([x, y, a, b]) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" fill="#000"/>`).join(''), 18)}</mask><g mask="url(#${m})">${body}</g>`; };
// what stands in the water ends at the water line, softly
export const sunk = (body, y = 40) => { const m = B.uid('sk'), g = grad([[0, '#fff'], [.5, '#fff'], [1, '#000']]); return `${g.def}<mask id="${m}" maskUnits="userSpaceOnUse" x="-600" y="-560" width="1300" height="700"><rect x="-600" y="-560" width="1300" height="${y + 536}" fill="#fff"/><rect x="-600" y="${y - 26}" width="1300" height="30" fill="${g.fill}"/></mask><g mask="url(#${m})">${body}</g>`; };
export const blush = (x, y, rx, ry, op = .6) => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#FF7E86" opacity="${op}"/>`, 9);

// ---------- what comes out of the mouth ----------
// A ring of water and foam that flies to the right: a thick hoop, foam on its front edge, spray that trails behind. i = 0 fresh, 1 wide, 2 torn. 0, 0 = its middle
export function ring(i) {
  const [rx, ry, w] = [[54, 90, 26], [64, 120, 24], [70, 146, 14]][i], r = rng(40 + i), at = (a, k = 1) => [Math.cos(a) * rx * k, Math.sin(a) * ry * k], n = 40, gap = a => i === 2 && Math.sin(a * 3 + .6) > .62;
  const hoop = (a0, a1, f) => { const q = []; for (let k = 0; k <= 22; k++) { const a = lerp(a0, a1, k / 22); q.push([...at(a), f(a)]); } return q; }, half = Math.PI / 2, W0 = a => w * (.72 + .28 * Math.cos(a)) * (1 + .1 * Math.sin(a * 6 + i * 2));
  const whole = hoop(-half * .7, half * 3.42, W0), side = (q, k) => q.map(([x, y, h]) => [x + k * h, y - .25 * h, h * .28]), trail = [];
  for (let k = 0; k < 15; k++) { const a = half * .55 + (Math.PI * 2 - half * 1.1) * (k + r() * .6) / 15; if (gap(a)) continue; const [x, y] = at(a, 1.04), l = (46 + 60 * r()) * [.8, 1, 1.1][i]; trail.push([[x, y, w * .5], [x - l * .45, y * 1.05, w * .34], [x - l, y * 1.09, 1]]); }
  const cut = b => i < 2 ? b : `<g opacity=".9">${b}</g>`, D = Array.from({ length: 16 }, () => { const a = r() * Math.PI * 2, [x, y] = at(a, 1.1 + .3 * r()); return [x - 50 * r(), y, 3 + 6 * r()]; }), F = [];
  for (let k = 0; k < n; k++) { const a = -half * 2 + half * 4 * k / n; if (gap(a)) continue; const [x, y] = at(a, 1.05), z = (.62 + .38 * Math.cos(a)) * (i === 2 ? .8 : 1); F.push([x + w * .5 * Math.cos(a) + 3 * (r() - .5), y + w * .5 * Math.sin(a), (k % 3 ? 9 : 17) * z * (.8 + .5 * r()), 700 + k]); }
  const sheet = (q, c0, c1, c2) => { const g = grad([[0, c0], [.5, c1], [1, c2]], .1, 0, .5, 1), d = tube(q, { cap0: 0, cap1: 0 }).d; return g.def + fx('e1', P(d, g.fill)) + clip(d, fx('e1', P(tube(side(q, -.35)).d, '#F4FFFB', .75) + P(tube(side(q, .4)).d, '#1F8DAE', .45))); };
  return fx('e1', trail.map(q => { const d = tube(q).d; return `<path d="${d}" transform="translate(1 4)" fill="#7FC3D3"/>` + P(d, '#F1FCF8'); }).join('')) + cut(sheet(whole, '#DDFBF1', '#74DAD8', '#2A93B2')) + fx('e1', puffs(F.sort((p, q) => q[2] - p[2]))) + drops(D);
}
// one single bubble for the hiccup, 0, 0 = its middle; i = 1 it bursts
export const burpBubble = i => { const d = C(Array.from({ length: 10 }, (_, k) => { const a = k / 10 * Math.PI * 2; return [Math.cos(a) * 42, Math.sin(a) * 40]; })); if (i) return Array.from({ length: 9 }, (_, k) => { const a = k / 9 * Math.PI * 2 + .2, l = k % 2 ? 12 : 18; return line([[Math.cos(a) * 32, Math.sin(a) * 32], [Math.cos(a) * (36 + l), Math.sin(a) * (36 + l)]], 6, { color: k % 3 ? '#FFFFFF' : '#5FB4C9', taper: [.4, .1] }); }).join(''); const g = `<radialGradient id="bb" cx=".45" cy=".4" r=".6"><stop offset=".55" stop-color="#E9FFFB" stop-opacity=".18"/><stop offset=".85" stop-color="#9FE4EC" stop-opacity=".55"/><stop offset="1" stop-color="#FFFFFF" stop-opacity=".9"/></radialGradient>`; return g + under(d, 6, 1.4, 2.2) .replace(/fill="[^"]*"/, 'fill="none"') + `<path d="${d}" fill="url(#bb)"/>` + line([[-26, 8], [-28, -10], [-14, -26]], 7, { color: '#FFFFFF', taper: [.2, .2] }) + shine(-4, -30, 5, 4, 0, .95) + line([[14, 26], [26, 14], [29, 0]], 4.5, { color: '#FFC9DE', taper: [.1, .1], opacity: .9 }) + stroke(d, 4.6); };
