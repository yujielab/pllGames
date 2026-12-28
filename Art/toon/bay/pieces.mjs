// pieces.mjs: loose pieces of the bay. Strips of sea in plate coordinates; splash, boat, buoy, far gull, foam patches and drops around 0, 0.
import * as B from './paint.mjs';
import { SEA, boat } from './far.mjs';
import { foamLine } from './shop.mjs';
import { puffs, fingers, drops } from './crest.mjs';
import { tube } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, surf, flat, dab, clip, dry, box, mul, sample, poly, lerp, clamp } = B;
const hash = i => { const v = Math.sin(i * 91.7 + 4.3) * 43758.5453; return v - Math.floor(v); };

// ---------- strips of sea: 2650 wide (x -242 .. 2408), ends fade out, so they can slide 150 to either side ----------
const A0 = -242, A1 = 2408;
const fade = (y, h, body, stops) => { const g = grad([[0, '#000'], [.05, '#fff'], [.95, '#fff'], [1, '#000']], 0, 0, 1, 0), v = grad(stops), a = B.uid('sf'), b = B.uid('sg'), q = `x="${A0}" y="${y}" width="${A1 - A0}" height="${h}"`; return `${g.def}${v.def}<mask id="${a}" maskUnits="userSpaceOnUse" ${q}><rect ${q} fill="${g.fill}"/></mask><mask id="${b}" maskUnits="userSpaceOnUse" ${q}><rect ${q} fill="${v.fill}"/></mask><g mask="url(#${a})"><g mask="url(#${b})">${body}</g></g>`; };
export function seaBack() {                                                     // long quiet ripples, melts into the far sea at y 430
  const y = 428, h = 156, r = rng(51), g = grad([[0, SEA[3]], [.35, '#38A8BC'], [1, '#2389A6']]); let o = g.def + `<rect x="${A0}" y="${y}" width="${A1 - A0}" height="${h}" fill="${g.fill}"/>`, a = '', b = '';
  for (let i = 0; i < 110; i++) { const u = r(); a += P(flat(R(r, A0 - 20, A1 + 20), y + 14 + u * 120, R(r, 110, 260), 5 + u * 13, R(r, -1.5, 1.5), r, { rag: 1.4, taper: .5, bend: R(r, -4, 4) }), tone(['#7BD6D6', '#46B4C4', '#2590AC', '#1D7C9C'], u * .5 + R(r, 0, .5)), R(r, .3, .6)); }
  for (let i = 0; i < 96; i++) { const u = r(), yy = y + 20 + u * 100, x = R(r, A0, A1), l = R(r, 26, 90) * (.7 + u * .6); b += P(dab(x, yy, l, 2.4 + u * 3, r, R(r, -2, 2)), '#F2FBF4', R(r, .4, .85)) + (r() < .4 ? P(dab(x + l * .5, yy + 6, l * .5, 2 + u * 2, r), '#F2FBF4', .5) : ''); }
  return fade(y, h, o + fx('silkH', a) + fx('e1', b), [[0, '#000'], [.32, '#999'], [.55, '#fff'], [1, '#fff']]);
}
export function seaFront() {                                                    // the near swell: a row of short, plump waves, top at y 462, nothing to see below 500 (our counter)
  const L = 189.3, y0 = 484, top = [], r = rng(57); for (let x = A0; x <= A1; x += 8) { const v = (x - A0) / L, n = Math.floor(v), t = v - n, k = .55 + .6 * hash(n), s = t < .62 ? Math.pow(Math.sin(t / .62 * Math.PI / 2), 1.7) : Math.pow(Math.cos((t - .62) / .38 * Math.PI / 2), 1.2); top.push([x, y0 - 21 * s * k]); }
  const d = poly([...top, [A1, 590], [A0, 590]]), g = grad([[0, '#4CBFCB'], [.16, '#2B9DB6'], [.45, '#1D82A3'], [1, '#1A779A']]); let o = `<g transform="translate(0 -5)" opacity=".5">${blur(P(d, '#1C6D92'), 5, [A0, 420, A1 - A0, 190])}</g>` + g.def + fx('e1', P(d, g.fill)), a = '', f = '', c = [];
  for (let i = 0; i < 170; i++) { const u = r(), x = R(r, A0, A1); a += P(flat(x, y0 - 12 + u * 60, R(r, 70, 190), 4 + u * 9, R(r, -3, 3), r, { rag: 1.4, taper: .6, bend: R(r, -5, 2) }), tone(['#8FE4DE', '#46B7C6', '#2391AF', '#156C93'], u * .55 + R(r, 0, .5)), R(r, .4, .7)); }
  for (let n = 0; n < 15; n++) { const k = .55 + .6 * hash(n), x = A0 + n * L + L * .62; c.push([[x - 70, y0 - 9 * k + 1], [x - 36, y0 - 18 * k], [x + 2, y0 - 21 * k], [x + 34, y0 - 15 * k], [x + 58, y0 - 4 * k + 2]]); for (let j = 0; j < 3; j++) f += P(dab(x - 40 + j * 30, y0 + 8 + j * 6, 90 - j * 14, 3.4, r, -2), '#E9FBF5', .75); }
  return fade(436, 154, o + clip(d, fx('silkH', a) + fx('e1', f)) + c.map((l, n) => foamLine(l, 6 + 5 * hash(n + 9), n + 3)).join(''), [[0, '#fff'], [1, '#fff']]);
}

// ---------- a wave slaps over the back edge of our counter: 0, 0 = middle of the rope, planks below ----------
const SPLASH = [ // crown height, spread of its foot, reach of the water on the planks, opacity of that water, drops: distance and fall
  { h: 52, w: 158, run: 0, op: 0, rag: 0, d: 0, fall: 0 }, { h: 122, w: 215, run: 10, op: .95, rag: 0, d: 116, fall: -6 }, { h: 168, w: 270, run: 30, op: .95, rag: .3, d: 176, fall: 0 },
  { h: 104, w: 316, run: 58, op: .92, rag: 1, d: 205, fall: 46 }, { h: 26, w: 345, run: 74, op: .8, rag: 1.6, d: 220, fall: 118 }, { h: 0, w: 320, run: 82, op: .5, rag: 2, d: 0, fall: 0 }];
export function splashFrame(i) {
  const { h, w, run, op, rag, d, fall } = SPLASH[i], rim = []; let o = '';
  if (run) { // sheet of water on the planks with a foam rim, its tongues grow and then break up
    const n = 26, up = [], dn = []; for (let k = 0; k <= n; k++) { const u = k / n, x = lerp(-w, w, u), e = Math.pow(Math.sin(u * Math.PI), .6); up.push([x, (i === 5 ? 20 : -4) - 5 * e]); dn.push([x * (1 + run * .0012), (i === 5 ? 26 : 6) + run * e * (.55 + .45 * Math.abs(Math.sin(k * .62 + .5)))]); }
    const D = C([[...up[0], 's'], ...up.slice(1, -1), [...up[n], 's'], ...dn.slice(1, -1).reverse()]), g = grad([[0, '#BFF1E8', .95], [.5, '#6FD0D4', .84], [1, '#A9E6E2', .75]]); let s = '';
    for (let k = 0; k < 18; k++) { const x = lerp(-w * .85, w * .85, hash(k + 3)), y = 6 + hash(k + 40) * run * .62; s += P(dab(x, y, 34 + 60 * hash(k + 80), 3 + 3 * hash(k + 60), rng(k)), k % 4 ? '#F4FFFA' : '#3FA9BE', .75); }
    o += `<g opacity="${op}"><g transform="translate(5 8)">${blur(P(D, '#54728C', .42), 5)}</g>${g.def}${fx('e1', P(D, g.fill))}${clip(D, fx('e1', s))}</g>`;
    if (i < 5) { const fr = rim; dn.slice(1, -1).forEach(([x, y], k) => { fr.push([x, y, (3 + 8.5 * hash(k + 7)) * (i === 4 ? .8 : 1), k]); if (k % 2) fr.push([x + 9, y - 4, 3 + 4 * hash(k + 13), k + 50]); }); }
    else { const bits = []; for (let k = 0; k < 16; k++) { const u = hash(k + 21), x = lerp(-w * .9, w * .9, u); bits.push([x, 8 + run * Math.sin(u * Math.PI) * (.3 + .6 * hash(k + 5)), 2.4 + 4 * hash(k + 8), k]); } o += fx('e1', puffs(bits)); }
  }
  if (h) {
    // crown: one sheet of water, its points end in foam. A dark one behind, a pale one in front
    const make = (list, base, id) => { const p = [], tips = [], caps = []; let last = null; for (const [q, x0, a, l0, w1] of list) { const wd = w1 * 1.3; const l = h * l0, x = x0 * w, t = a * Math.PI / 180, dx = Math.cos(t), dy = Math.sin(t), nx = -dy, ny = dx, bend = (dx < 0 ? -1 : 1) * l * (.1 + rag * .14), droop = rag * rag * l * .16, at = (u, v, b) => [x + dx * l * u + nx * wd * v + b * bend, base + dy * l * u + ny * wd * v + b * droop];
        if (last != null) p.push([(last + x) / 2, base - (10 + 12 * hash(q + id)) * Math.min(1, h / 90)]); p.push(at(.34, -1.25, .05), at(.7, -.8, .45), at(.94, -.86, .95), at(1.1, -.1, 1.25), at(.98, .8, 1.1), at(.72, .7, .55), at(.36, 1.2, .05)); last = x; const e = at(1.1, 0, 1.3), c = at(.98, -.2, 1.05); caps.push([c[0], c[1], wd * .78, q + id], [c[0] - wd * .55, c[1] + wd * .3, wd * .5, q + id + 4], [c[0] + wd * .55, c[1] + wd * .36, wd * .46, q + id + 6]); if (l > 24) tips.push([e[0] + dx * wd * 1.5, e[1] + dy * wd * 1.5, wd * .42], ...(q % 2 ? [[e[0] + dx * wd * 2.6 + bend * .2, e[1] + dy * wd * 2.4, wd * .26]] : [])); }
      const a = list[0][1] * w - 34, b = list[list.length - 1][1] * w + 34; return [C([[a, base + 6, 's'], ...p, [b, base + 6, 's'], [b * .8, base + 20], [0, base + 26], [a * .8, base + 20]]), tips, caps]; };
    const [bk, bt, bc] = make([[1, -.78, -142, .5, 11], [2, -.46, -116, .88, 16], [4, -.06, -95, 1.04, 18], [5, .28, -76, .76, 14], [6, .55, -62, .92, 15], [7, .8, -42, .5, 11]], -4, 10), [fr, ft, fc] = make([[1, -.92, -154, .34, 10], [2, -.66, -132, .56, 13], [3, -.4, -114, .5, 12], [4, -.13, -100, .78, 16], [5, .16, -82, .6, 13], [6, .43, -68, .74, 15], [7, .68, -52, .46, 12], [8, .92, -30, .32, 9]], 3, 30);
    const g1 = grad([[0, '#D6F6EC'], [.5, '#5FCBD0'], [.85, '#4BBBC6', .9], [1, '#4BBBC6', 0]]), g3 = grad([[0, '#2F92B0', .7], [.6, '#2F92B0', .5], [.85, '#2F92B0', 0], [1, '#2F92B0', 0]]), g2 = grad([[0, '#FFFFFF'], [.4, '#D3F5EE'], [.78, '#8FDCDC', .95], [1, '#8FDCDC', 0]]);
    o += g1.def + g2.def + g3.def + fx('e1', P(bk, g1.fill) + puffs(bc.map(([x, y, q, k]) => [x, y, q * .82, k]), { body: '#E3F8F3', shade: '#58B5C8' })) + drops(bt) + `<g transform="translate(4 5)">${fx('e1', P(fr, g3.fill))}</g>` + fx('e1', P(fr, g2.fill) + puffs(fc)) + drops(ft);
    const cl = [], z = Math.min(1, h / 80); for (let k = 0; k < 40; k++) { const u = hash(k + 100), e = Math.sin(u * Math.PI); cl.push([lerp(-w * 1.02, w * 1.02, u), 3 - e * (hash(k + 30) * 16 - 5), (4 + 9 * hash(k + 61)) * (.4 + .6 * e) * (.55 + .45 * z), k + 60]); } o += fx('e1', puffs(cl.sort((a, b) => a[1] - b[1])));
  }
  if (rim.length) o += fx('e1', puffs(rim));
  if (d) { const D = []; for (let k = 0; k < 26; k++) { const a = (-162 + 144 * hash(k + 11)) * Math.PI / 180, e = d * (.72 + .5 * hash(k + 17)), y = Math.sin(a) * e * .95 + fall * (.6 + .8 * hash(k + 29)); if (y > 60) continue; D.push([Math.cos(a) * e * 1.75, y, (2.8 + 5 * hash(k + 31)) * (i === 4 ? .85 : 1)]); } o += drops(D); }
  if (i > 2) for (let k = 0; k < 9; k++) { const x = lerp(-w * 1.1, w * 1.1, hash(k + 71)), y = 62 + 44 * hash(k + 72), z = 5 + 4 * hash(k + 73); o += P(dab(x + 2, y + 3, z * 3.4, z * 1.3, rng(k)), '#54728C', .4) + P(dab(x, y, z * 3.2, z * 1.3, rng(k)), '#BDEBE6', .92) + P(dab(x - z * .5, y - z * .2, z * 1.2, z * .4, rng(k)), '#FFFFFF', .95); }
  return o;
}

// ---------- small things ----------
export const boatSprite = () => fx('e1', boat(0, 0, 1, '#E07A62', '#8FB9CC', 5));
/** Red buoy, 0, 0 = the water line. Painted like the shop, with a soft lit side. */
export function buoy() {
  const r = rng(71), RED = ['#FF9C80', '#EF6A52', '#CF4B42', '#96363F']; let o = P(dab(3, 9, 74, 12, r), '#146283', .45) + '<circle cx="0" cy="-62" r="9" fill="none" stroke="#4F6A86" stroke-width="6"/><path d="M-8,-65A9 9 0 0 1 2,-71" fill="none" stroke="#D5E4EA" stroke-width="2.6" stroke-linecap="round"/>';
  const body = C([[-24, 6, 'c'], [-25, -8, 's'], [-15, -44], [-9, -52, 's'], [9, -52, 's'], [15, -44], [25, -8, 's'], [24, 6, 'c']]), band = C([[-22, -18, 'c'], [0, -13], [22, -18, 'c'], [17, -36, 'c'], [0, -32], [-17, -36, 'c']]);
  o += fx('e1', surf(body, RED, { n: 14, len: 40, w: 7, dir: 82, base: .02, ax: .7, ay: .1, seed: 72, hi: .6, lo: .6, ew: 3 }) + clip(body, P(band, '#FFF8E8') + P(C([[6, -40], [24, -40], [28, 4], [10, 4]]), '#8E7C9C', .28)) + P(C([[-16, -12], [-13, -36], [-8, -46], [-7, -20], [-11, -8]]), '#FFFFFF', .55));
  return o + fx('e1', puffs([[-26, 7, 6.5, 1], [-15, 10, 7.5, 2], [-3, 11, 6, 3], [9, 11, 8, 4], [22, 8, 6.4, 5], [33, 8, 3.4, 6], [-36, 9, 3, 7]])) + P(dab(-44, 15, 30, 3.4, r), '#F2FBF6', .8) + P(dab(44, 17, 36, 3.4, r), '#F2FBF6', .8);
}
/** Tiny gull in the distance, flying to the left. up 1 wings high, 0 wings down */
export function farbird(i) {
  const W = i ? [[2, -1], [-8, 7], [-20, 13], [-25, 20]] : [[2, -2], [-7, -13], [-19, -19], [-27, -17]], V = i ? [[4, -1], [17, 4], [28, 13], [31, 21]] : [[4, -2], [15, -16], [27, -23], [36, -22]], wing = (p, c) => P(tube([[...p[0], 4.6], [...p[1], 4.2], [...p[2], 2.6], [...p[3], .5]]).d, c), tip = p => P(tube([[lerp(p[1][0], p[2][0], .7), lerp(p[1][1], p[2][1], .7), 3], [...p[2], 2.7], [...p[3], .5]]).d, '#3F4F6E');
  return wing(V, '#B4C6D6') + tip(V) + P(C([[-15, -2], [-9, -6], [2, -5], [14, 0], [22, 2, 's'], [14, 5], [0, 6], [-10, 4]]), '#FFFDF6') + P(C([[-6, 3], [4, 4.4], [15, 3], [6, 6.6], [-4, 5.6]]), '#B4C6D6') + P(C([[-14, -3, 'c'], [-21, .5, 'c'], [-13.5, 1.6, 'c']]), '#F2A53C') + `<circle cx="-10.5" cy="-2.2" r="1.2" fill="#26304A"/>` + wing(W, '#E9F1F4') + tip(W);
}
/** Lace of foam lying on the water */
export function foamPatch(i) {
  const T = [[[[-104, 6], [-60, 0], [-16, 5], [22, 1]], [[-18, 17], [30, 13], [78, 17], [108, 13]], [[-66, 27], [-30, 24], [6, 27]]], [[[-34, 0], [8, 4], [50, 0], [92, 4]], [[-92, 13], [-50, 16], [-8, 12]]], [[[-140, 8], [-92, 3], [-44, 8]], [[-62, 20], [-6, 15], [48, 20], [96, 16]], [[60, 5], [100, 1], [142, 5]], [[-20, 32], [18, 29], [56, 32]]]][i], r = rng(80 + i); let o = '';
  for (let k = 0; k < 8; k++) o += P(dab(R(r, -96, 96), R(r, -2, 30), R(r, 26, 74), R(r, 2.6, 4.6), r), '#EEFBF6', R(r, .55, .85)); return fx('e1', o) + T.map((l, n) => foamLine(l, [9, 8, 5, 5][n], 4 + i * 3 + n)).join('');
}
/** One drop for particles: round, falling, flying */
export function drop(i) {
  const d = [C([[0, -10], [9.4, -1], [6.6, 8], [0, 10.4], [-6.6, 8], [-9.4, -1]]), C([[0, -19, 's'], [4.4, -7], [9.6, 3], [6, 11.4], [0, 13], [-6, 11.4], [-9.6, 3], [-4.4, -7]]), C([[-15, -8, 's'], [-4, -8], [8, -4], [12, 4], [6, 11], [-3, 8], [-9, 1]])][i], g = grad([[0, '#E6FBF6'], [.5, '#8EDDE0'], [1, '#3FA9C2']], .15, 0, .8, 1), c = [[-2.6, -3], [-2.6, 1.6], [1, .4]][i];
  return g.def + `<path d="${d}" fill="${g.fill}" stroke="#2A86A6" stroke-width="2.2" stroke-linejoin="round"/>` + `<ellipse cx="${c[0]}" cy="${c[1]}" rx="2.6" ry="3.6" transform="rotate(24 ${c[0]} ${c[1]})" fill="#fff"/>` + `<circle cx="${c[0] + 5}" cy="${c[1] + 6}" r="1.4" fill="#fff" opacity=".9"/>`;
}
