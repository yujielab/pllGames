// The big wave shuts its mouth over the camera: we look OUT of it. Two jaws that close like an eyelid, and the uvula that hangs before the lens.
// 0, 0 = the line on which both meet, in the middle of the window. Both end in the flat colour ROOF 520 units away from it: from there on the code goes on with a plain rectangle.
import * as K from './gulper.mjs';
const { C, P, INK, line, soft, blur, clip, grad, glow, fx, puffs, fingers, drops, hash, lerp, cel, shine, place } = K;
export const ROOF = '#24070F';
const DEEP = '#3A0D1C', WINE = '#6B1D2E', FLESH = '#8A2A3C', ROSE = '#A83A50';
const stroke = (d, w, c = INK) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;

// the edge of a jaw as a curve through these points, moved by dy and made flatter or deeper by k
const TOP = [[-960, 120], [-800, 66], [-600, -20], [-380, -84], [-130, -112], [130, -112], [380, -84], [600, -20], [800, 66], [960, 120]];
const LOW = [[-960, -120], [-800, -58], [-610, 26], [-390, 78], [-130, 98], [130, 98], [390, 78], [610, 26], [800, -58], [960, -120]];
const edge = (E, dy = 0, k = 1) => E.map(([x, y]) => [x, y * k + dy]);
const area = (E, y) => C([[-1000, y, 'c'], [-1000, E[0][1], 'c'], ...E, [1000, E[E.length - 1][1], 'c'], [1000, y, 'c']]);
const at = (E, t) => { const u = t * (E.length - 1), i = Math.min(E.length - 2, Math.floor(u)), f = u - i, e = f * f * (3 - 2 * f); return [lerp(E[i][0], E[i + 1][0], f), lerp(E[i][1], E[i + 1][1], (f + e) / 2)]; };

// foam that sits on the outer rim of a lip. dir 1 = it hangs down, -1 = it stands up
function rim(E, dir, { n = 58, size = 34, seed = 0 } = {}) {
  const L = [], F = [];
  for (let i = 0; i < n; i++) { const [x, y] = at(E, (i + hash(i + 7 + seed) * .7) / n), q = size * (.5 + .75 * hash(i + 31 + seed)); L.push([x, y + dir * q * .25, q, i + seed]); }
  if (dir > 0) for (let i = 0; i < 15; i++) { const [x, y] = at(E, (i + .3 + hash(i + 60) * .5) / 15); F.push([x, y + 6, 90 + (hash(i + 61) - .5) * 22, 70 + 120 * hash(i + 62), 13 + 9 * hash(i + 63), (hash(i + 64) - .5) * 9]); }
  return fx('e1', fingers(F) + puffs(L.sort((a, b) => a[2] - b[2])));
}
// the lip from inside: water with the light of the day behind it
function lipBand(E, dir, w = 62) {
  const inner = edge(E, -dir * w), d = C([...E, ...[...inner].reverse()]), g = grad([[0, '#9BEBE2'], [.45, '#3FB7C6'], [1, '#1B7391']], 0, dir > 0 ? 1 : 0, 0, dir > 0 ? 0 : 1);
  let l = ''; for (let i = 0; i < 46; i++) { const t = (i + hash(i + 3)) / 46, a = at(E, t), b = at(inner, t); l += line([[a[0], a[1] - dir * 8], [lerp(a[0], b[0], .5), lerp(a[1], b[1], .5)], [b[0], b[1] + dir * (6 + 14 * hash(i + 5))]], 4 + 5 * hash(i + 9), { color: i % 3 ? '#C9F9EC' : '#17627F', taper: [.2, .1], opacity: .5 }); }
  return g.def + P(d, g.fill) + clip(d, l) + stroke(C(E, false), 9) + stroke(C(inner, false), 9);
}

export function jawTop() {
  const E = TOP, I = edge(E, -62), d = area(I, -560), g = grad([[0, ROOF], [.12, ROOF], [.5, DEEP], [.82, WINE], [1, FLESH]]);
  // folds of the palate: they follow the lip and part in the middle
  let r = ''; [[-54, .94, 15, 1], [-122, .84, 17, .8], [-198, .72, 17, .55], [-280, .6, 15, .34]].forEach(([dy, k, w, op], i) => { for (const s of [-1, 1]) { const q = [[.06, 8], [.2, -4], [.42, 0], [.66, 6], [.86, 20]].map(([u, v]) => { const [x, y] = at(I, .5 + s * u * .5 * k); return [x, y + dy + v * (1 + i * .3)]; }); r += line(q, w + 10, { color: '#4A1222', taper: [.2, .1], opacity: op }) + line(q.map(([x, y]) => [x, y + 5]), w * .6, { color: ROSE, taper: [.2, .1], opacity: op * .85 }); } });
  const dusk = grad([[0, ROOF], [.35, ROOF], [1, ROOF, 0]]), [mx, my] = at(I, .5), seam = line([[mx, my - 22], [mx + 4, my - 120], [mx, my - 260]], 11, { color: '#4A1222', taper: [.3, .1], opacity: .8 });
  return rim(E, 1) + lipBand(E, 1) + g.def + dusk.def + P(d, g.fill) + clip(d, r + seam + blur(stroke(C(edge(I, -10), false), 26, '#C65368'), 12) + P('M-1000 -560H1000V-250H-1000Z', dusk.fill)) + stroke(C(I, false), 10);
}

export function jawLow() {
  const E = LOW, I = edge(E, 58), d = area(I, 560), g = grad([[0, FLESH], [.2, WINE], [.55, DEEP], [1, ROOF]]);
  // the tongue: one fat hill that comes towards us
  const T = [[-880, 640, 'c'], [-770, 470], [-640, 312], [-470, 212], [-280, 172], [-96, 176], [0, 196], [96, 176], [280, 172], [470, 212], [640, 312], [770, 470], [880, 640, 'c']], t = C(T), top = C(T.slice(1, -1), false), h = grad([[0, '#FFA9A8'], [.2, K.TNG], [.5, '#C94A62'], [.72, WINE], [.83, ROOF], [1, ROOF]]);
  let bumps = ''; for (let i = 0; i < 54; i++) { const s = i % 2 ? 1 : -1, u = .12 + hash(i + 11) * .8, v = hash(i + 12), x = s * (60 + 560 * u), y = 232 + 110 * u * u + v * 190; bumps += `<ellipse cx="${x}" cy="${y}" rx="${7 + 8 * v}" ry="${4 + 5 * v}" fill="#FFC3C0" opacity="${(.5 - .3 * v).toFixed(2)}"/><ellipse cx="${x + 2}" cy="${y + 6}" rx="${8 + 8 * v}" ry="${4 + 4 * v}" fill="${K.TNG_S}" opacity=".35"/>`; }
  const dusk = grad([[0, ROOF, 0], [.9, ROOF], [1, ROOF]]), groove = line([[0, 204], [6, 270], [-4, 370], [2, 470]], 20, { color: K.TNG_S, taper: [.35, .1], peak: .4 }) + line([[-15, 214], [-10, 280], [-18, 380]], 11, { color: '#FFC3C0', taper: [.3, .1], opacity: .7 });
  const wet = shine(-330, 224, 74, 15, -10, .8) + shine(-222, 208, 26, 11, -6, .8) + shine(300, 226, 54, 11, 10, .55);
  return rim(E, -1, { size: 28, seed: 90, n: 52 }) + lipBand(E, -1, 58) + g.def + P(d, g.fill) + clip(d, blur(stroke(C(edge(I, 8), false), 22, '#C65368'), 12)) + stroke(C(I, false), 10) +
    h.def + `<g transform="translate(0 7)">${stroke(top, 15)}</g>` + P(t, h.fill) + clip(t, bumps + groove + blur(stroke(t, 60, K.TNG_S), 22)) + stroke(top, 11) + wet + dusk.def + P('M-1000 330H1000V560H-1000Z', dusk.fill);
}

// hangs from the roof right before the lens. 0, 0 = its root, which melts into the roof
export function bigUvula() {
  const d = C([[-150, -70, 'c'], [-84, -10], [-44, 70], [-40, 140], [-74, 210], [-70, 290], [0, 330], [70, 290], [74, 210], [40, 140], [44, 70], [84, -10], [150, -70, 'c']]);
  const m = K.B.uid('uv'), g = grad([[0, '#000'], [.12, '#000'], [.42, '#fff'], [1, '#fff']]);
  return `${g.def}<mask id="${m}" maskUnits="userSpaceOnUse" x="-200" y="-90" width="400" height="460"><rect x="-200" y="-90" width="400" height="460" fill="${g.fill}"/></mask><g mask="url(#${m})">${cel(d, { fill: '#E0566F', shade: '#8E2340', glow: '#FF9AA6', sx: 20, sy: 14, lx: 8, ly: 8, blur: 9, w: 12 })}</g>` + shine(-34, 228, 15, 34, 18, .85) + shine(-20, 284, 9, 9, 0, .7);
}

// ring of foam that the burp throws at us: seen from the front, about 500 wide, ragged outside. 0, 0 = its middle
export function foamRing() {
  const L = [], D = [], W = [], n = 34;
  for (let i = 0; i < n; i++) { const a = (i + hash(i + 201) * .6) / n * 6.283, r = 196 + (hash(i + 205) - .5) * 26, q = 30 + 24 * hash(i + 203); L.push([Math.cos(a) * r, Math.sin(a) * r, q, i + 400]); }
  for (let i = 0; i < 26; i++) { const a = (i + hash(i + 211) * .8) / 26 * 6.283, r = 252 + 46 * hash(i + 212); D.push([Math.cos(a) * r, Math.sin(a) * r, 5 + 8 * hash(i + 213)]); }
  for (let i = 0; i < 15; i++) { const a = (i + hash(i + 221) * .6) / 15 * 6.283, d = a * 180 / Math.PI; W.push([Math.cos(a) * 206, Math.sin(a) * 206, d + (hash(i + 222) - .5) * 26, 50 + 46 * hash(i + 223), 12 + 7 * hash(i + 224), (hash(i + 225) - .5) * 16]); }
  const inner = C(Array.from({ length: 24 }, (_, i) => { const a = i / 24 * 6.283, r = 172 + 7 * hash(i + 231); return [Math.cos(a) * r, Math.sin(a) * r]; }));
  return fx('e1', `<path d="${inner}" fill="none" stroke="#5FC4D3" stroke-width="40" opacity=".85"/>`) + fx('e1', fingers(W) + puffs(L.sort((a, b) => a[2] - b[2]))) + drops(D);
}

// the stove pipe of the shop sticks out of the shut mouth like the pipe of an old salt. 0, 0 = where the lips hold it; it leans to the right and up
export function stovePipe() {
  const tube = C([[-13, 10, 'c'], [-14, -34], [-15, -84, 'c'], [15, -86, 'c'], [14, -34], [15, 10, 'c']]), hat = C([[-27, -84, 'c'], [-15, -98], [1, -108], [17, -98], [28, -85, 'c'], [0, -80]]), band = C([[-17, -26, 'c'], [17, -27, 'c'], [17, -16, 'c'], [-17, -15, 'c']]);
  const g = grad([[0, '#E3DAD0'], [.4, '#B3A9A6'], [1, '#6B6476']], 0, 0, 1, 0), all = tube + hat + band;
  return `<g transform="rotate(24)">${g.def}<path d="${all}" transform="translate(2 3)" fill="${INK}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>${P(tube, g.fill)}${P(band, '#8C8490')}${stroke(tube, 5)}${stroke(band, 3.5)}${P(hat, '#8C8490')}${clip(hat, P(C([[-27, -84], [-14, -100], [2, -108], [4, -98], [-8, -88]]), '#E3DAD0'))}${stroke(hat, 5)}</g>`;
}
