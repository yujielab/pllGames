// flood.mjs: losing happens on our own planks. The water that comes over the rope, as a strip that repeats every LAP units and can be drawn out and pulled back in height;
// the lace of foam it leaves behind; wet wood; single puddles; what runs into the gaps. Units of the counter. Strips: 0, 0 = lower edge of the rope, y down the planks.
import * as B from '../paint.mjs';
import { puffs } from '../crest.mjs';
const { rng, R, C, P, tone, fx, blur, grad, flat, dab, poly, lerp, clamp, uid } = B;
export const LAP = 1176;
const TAU = Math.PI * 2, W = '#fff', hash = i => { const v = Math.sin(i * 97.3 + 3.1) * 43758.5453; return v - Math.floor(v); };

// ---------- drawing on a drum: what crosses one end is there at the other end too, and the wobble of the edges repeats as well ----------
const TURNS = [-LAP, 0, LAP], round = body => TURNS.map(d => `<g transform="translate(${d} 0)">${body}</g>`).join('');
const DRUM = `x="-120" y="-60" width="${LAP + 240}" height="420"`;
function hand(body, q = .03, s = 5, seed = 7) {
  const id = uid('fd'); return `<filter id="${id}" filterUnits="userSpaceOnUse" ${DRUM} color-interpolation-filters="sRGB"><feTurbulence x="0" y="-60" width="${LAP}" height="420" type="fractalNoise" baseFrequency="${q}" numOctaves="3" seed="${seed}" stitchTiles="stitch" result="t"/><feTile in="t" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="${s}" xChannelSelector="R" yChannelSelector="G"/><feGaussianBlur stdDeviation=".5"/></filter><g filter="url(#${id})">${body}</g>`;
}
const soft = (body, sd) => blur(body, sd, [-120, -60, LAP + 240, 420]);

// ---------- the front of the water: round tongues side by side, sharp where two of them meet ----------
const BASE = 74, TONGUES = [[60, 150, 40], [235, 118, 76], [410, 142, 50], [590, 128, 94], [745, 104, 58], [900, 140, 84], [1062, 116, 46], [1140, 88, 66]];   // middle, half width, length
export const front = x => { let m = 0; for (const [c, w, h] of TONGUES) for (const d of TURNS) { const u = (x - c - d) / w; if (Math.abs(u) < 1) m = Math.max(m, h * Math.pow(1 - u * u, .62)); } return BASE + m; };
/** The wave before this one: other tongues, not so far down. */
const older = x => 34 + .46 * (front(LAP * 1.36 - x) - 20);
const under = (f, dy = 0) => poly([[-LAP, -60], ...TURNS.flatMap(d => Array.from({ length: LAP / 6 }, (_, i) => [i * 6 + d, f(i * 6) + dy])), [2 * LAP, -60]]);

/** Foam is a white skin with holes: whole at the front, more and larger holes further back, threads in the end. It lies along the line `f` and reaches `deep` units back. */
function lace(f, seed, deep, op = .95, full = 9) {
  const r = rng(seed), m = uid('la'); let holes = '';
  for (let i = 0; i < deep * full; i++) {
    const x = r() * LAP, t = Math.pow(r(), .78), y = f(x) - 4 - t * deep, a = lerp(2.4, 11.5, Math.pow(t, .7)) * R(r, .7, 1.25), ph = r() * 6;
    holes += C(Array.from({ length: 8 }, (_, j) => { const q = j / 8 * TAU + ph, z = R(r, .82, 1.14); return [x + Math.cos(q) * a * 1.45 * z, y + Math.sin(q) * a * .72 * z]; }));
  }
  // bites out of the front, so that it is no cut line
  for (let i = 0; i < 60; i++) { const x = r() * LAP; holes += dab(x, f(x) + 1, R(r, 8, 26), R(r, 2, 6), r); }
  return `<mask id="${m}" maskUnits="userSpaceOnUse" ${DRUM}>${hand(P(under(f), W) + P(under(f, -deep), '#000') + round(P(holes, '#000')), .035, 7, seed % 50)}</mask><g mask="url(#${m})"><rect ${DRUM} fill="#F4FCF9" opacity="${op}"/></g>`;
}
/** Fat drops of foam in a row, big at the tips of the tongues, small where they meet, with single ones that have rolled ahead. */
function rim(size, seed) {
  const L = [], put = (x, y, q, i) => TURNS.forEach(d => L.push([x + d, y, q, i])); let x = 0, i = 0;
  while (x < LAP - 3) { const h = front(x), low = clamp((h - BASE) / 90), q = size * (.46 + .6 * low) * (.5 + .95 * Math.pow(hash(i + seed), 1.4)); put(x, h - q * .5 + 1.6 * Math.sin(i), q, i); if (hash(i + 70) > .72) put(x + 7, h - q * 1.5, q * .7, i + 500); if (hash(i + 90) > .8) put(x + 4, h + q * .9 + 3 + 5 * hash(i), 1.6 + 1.8 * hash(i + 33), i + 900); x += q * 1.0; i++; }
  return L.sort((a, b) => a[1] - b[1]);
}

/** The water itself: a clear film with the boards shining through, dark at the rope, foam at its front. */
export function water() {
  const r = rng(701), body = under(front), g = grad([[0, '#146C8C', .8], [.2, '#2186A2', .66], [.55, '#45AEBD', .5], [1, '#93DEDC', .5]], 0, -14, 0, 172, 1), c = uid('fw'); let s = '', v = '', f = '';
  for (let i = 0; i < 90; i++) { const x = r() * LAP, h = front(x), t = Math.pow(r(), .9); s += P(flat(x, lerp(4, h - 14, t), R(r, 50, 150), R(r, 3, 9), R(r, -5, 5), r, { rag: 1.4, taper: .6, bend: R(r, -5, 6) }), tone(['#DDF8F2', '#7ED7D8', '#2389A6', '#145F85'], clamp(R(r, 0, .95) - t * .25)), R(r, .2, .46)); }
  for (let i = 0; i < 26; i++) { const x = (i + r()) * LAP / 26, h = front(x); v += P(dab(x, lerp(16, h * .72, r()), R(r, 34, 78), R(r, 5, 13), r, 90 + R(r, -5, 5)), '#E9FFFB', R(r, .16, .34)); }
  for (let i = 0; i < 74; i++) { const x = (i + r()) * LAP / 74; f += P(flat(x, R(r, 2, 16), R(r, 14, 34), R(r, 2.4, 6), 90 + R(r, -8, 8), r, { rag: 1.2, taper: .5 }), i % 3 ? '#F1FCF8' : '#1B7596', R(r, .4, .85)); }
  const top = []; for (let i = 0, x = 0; x < LAP - 3; i++) { const q = 2.4 + 4.4 * hash(i + 300); for (const d of TURNS) top.push([x + d, 1 + 3.5 * Math.sin(i * 1.3), q, i]); x += q * 1.5; }
  return `<g opacity=".44">${soft(P(under(front, 7), '#173A5C'), 3.2)}</g><mask id="${c}m" maskUnits="userSpaceOnUse" ${DRUM}><rect ${DRUM} fill="#fff"/></mask>` + g.def + P(body, g.fill) +
    `<clipPath id="${c}"><path d="${body}"/></clipPath><g clip-path="url(#${c})">${soft(round(v), 1.6)}${hand(round(s))}${lace(older, 713, 34, .62, 7)}${lace(front, 711, 50, .92)}</g>` + hand(round(f), .04, 4, 5) + puffs(top) + puffs(rim(12, 40), { shade: '#5FAFC6' });
}
/** What stays on the boards when the water draws back: threads and bubbles, fading. */
export function trace() {
  const L = []; for (let i = 0, x = 0; x < LAP - 3; i++) { const q = 1.6 + 3.4 * hash(i + 610); if (hash(i + 640) > .42) for (const d of TURNS) L.push([x + d, front(x) - 2 + 3 * Math.sin(i * 1.7), q, i]); x += q * 2.1; }
  return lace(front, 717, 26, .9, 13) + puffs(L, { shade: '#9CCBD6' });
}

// ---------- wet wood: a white mask over the whole plate, x and y of the counter; dark where the water stands in the gaps, frayed along the grain ----------
/** The gaps between the planks of counter.mjs, as its own numbers; `gap(u, y)` = where they run. */
export const GAPS = [-1740, -1525.1, -1304.3, -1086.7, -872.7, -682.5, -510.7, -329.8, -138.2, 53.9, 259.5, 478, 670.1, 883.2, 1090.3, 1276, 1468.1, 1662.7];
export const gap = (u, y) => 860 + u * (y + 900) / 1950;
export function wet(reach = 190) {
  const r = rng(731), g = grad([[0, W, .92], [.6, W, .74], [1, W, .5]], 0, 505, 0, 520 + reach * 1.3, 1); let a = '', b = '';
  GAPS.slice(0, -1).forEach((u, i) => {
    const w = GAPS[i + 1] - u, at = (q, y) => [gap(u + w * q, y), y], n = 7, end = Array.from({ length: n + 1 }, (_, j) => { const q = j / n, side = Math.pow(Math.abs(q * 2 - 1), 3); return at(q, 520 + reach * (.62 + .3 * hash(i * 9 + j) + .42 * side)); });
    a += C([[...at(0, 501), 'c'], [...at(1, 501), 'c'], [...at(1, 540), 's'], ...end.reverse(), [...at(0, 540), 's']]);
    for (let k = 0; k < 9; k++) { const q = r(), y = 520 + reach * R(r, .5, 1.12), t = Math.atan2(gap(u, 1000) - gap(u, 520), 480); b += P(flat(...at(q, y), R(r, 60, 150), R(r, 5, 13), 90 - t * 57.3, r, { rag: 1.5, taper: .5 }), W, R(r, .25, .6)); }
  });
  const lines = GAPS.map((u, i) => { const l = 700 + 330 * hash(i + 3); return P(poly([[gap(u, 508) - 3, 508], [gap(u, 508) + 3, 508], [gap(u, l) + 2.6, l], [gap(u, l) - 1, l]]), W, .95); }).join('');
  return g.def + fx('e2', P(a, g.fill) + b) + blur(lines, 1.4, [-460, 480, 2470, 620]);
}

// ---------- puddles: each lies on one board, the sky is in it ----------
const PUDDLE = [[[-62, -8], [-40, -25], [-6, -30], [34, -24], [60, -9], [66, 9], [44, 23], [16, 21], [-4, 30], [-36, 26], [-60, 12]], [[-40, -14], [-12, -22], [22, -19], [44, -6], [40, 10], [14, 18], [-20, 16], [-44, 6]], [[-74, 0], [-52, -17], [-20, -14], [4, -24], [40, -21], [72, -4], [62, 14], [28, 13], [6, 22], [-30, 17], [-58, 15]]];
export const PUDDLES = PUDDLE.length;
export function puddle(i) {
  const d = C(PUDDLE[i]), g = grad([[0, '#D9F1F2', .74], [.3, '#9CCBD8', .5], [.62, '#4E8CA8', .42], [1, '#2F6C8C', .5]], .3, 0, .6, 1), c = uid('pu'), r = rng(750 + i), w = Math.max(...PUDDLE[i].map(p => p[0]));
  // soaked wood round it, the film with the bright sky at its far side, one crisp light where the surface bends down at the near rim
  return fx('e2', `<g opacity=".34"><g transform="scale(1.13 1.2)">${P(d, '#2C5876')}</g></g>`) + g.def + fx('e1', P(d, g.fill)) + `<clipPath id="${c}"><path d="${d}"/></clipPath><g clip-path="url(#${c})">${fx('e1', P(dab(-w * .22, -11, w * .8, 4.4, r, -4), W, .8) + P(dab(w * .22, -3, w * .5, 2.4, r, -3), W, .5) + P(dab(-w * .3, 9, w * .5, 2.6, r, -3), '#1F5F80', .4))}</g>` +
    fx('e1', P(dab(w * .5, 15, w * .62, 2.6, r, -18), '#F4FFFD', .85) + P(dab(-w * .52, 14, w * .34, 1.8, r, 12), '#F4FFFD', .5));
}
/** What runs off through a gap: a glittering thread, 0, 0 = its upper end, 200 long. The game stretches, thins and turns it. */
export function run() {
  const g = grad([[0, '#D9F7F2', .1], [.12, '#D9F7F2', .9], [.7, '#9FE0E2', .85], [1, '#9FE0E2', 0]]), r = rng(771); let o = '';
  for (let i = 0; i < 12; i++) o += P(dab(R(r, -1.6, 1.6), 12 + i * 15 + R(r, -5, 5), R(r, 9, 24), R(r, 1.2, 2.2), r, 90), i % 3 ? '#FFFFFF' : '#1E7192', R(r, .75, 1));
  return g.def + P(poly([[-1.2, 0], [1.2, 0], [2.4, 26], [2.9, 70], [2.2, 130], [.4, 200], [-.4, 200], [-1.9, 140], [-2.8, 84], [-2.2, 30]]), g.fill) + o + puffs([[-2.6, 20, 2, 1], [2.6, 46, 1.7, 2], [-2.6, 88, 1.6, 3]], { shade: '#6DB7CB' });
}
/** The ring that a drop leaves on wet wood. */
export const ring = () => fx('e1', `<g fill="none" stroke-linecap="round"><ellipse rx="26" ry="9.5" stroke="#2C6C8E" stroke-width="3" opacity=".45" cy="1.6"/><ellipse rx="26" ry="9.5" stroke="#EAFBFA" stroke-width="2.6" stroke-dasharray="52 7 31 5"/><ellipse rx="13" ry="4.4" stroke="#EAFBFA" stroke-width="1.8" opacity=".7"/></g>`);
