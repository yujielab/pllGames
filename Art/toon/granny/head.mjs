// Granny Swell's head for every pose of the game. Same construction as granny.mjs (origin = middle of the face, chin about 118, flowers up to -235, facing LEFT),
// with separate controls for eyes, mouth, brows, cap and curls, so that she can act.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, sw, uid } from './ink.mjs';
export const SKIN = '#F9C39B', SKIN_S = '#E08455', SKIN_G = '#FFE8CF', CORAL = '#FF6B57', CORAL_S = '#C22F48', CORAL_G = '#FFB59E', YEL = '#FFC93C', YEL_S = '#E8872A', FOAM = '#FFFDF6';
export const TEAL = '#1DB3AE', TEAL_S = '#5B93C9', TEAL_G = '#8DEBDB', SIL = '#F3F4FB', SIL_S = '#8E98CC', NAVY = '#17355E', LIDC = '#5CCBD2', SWIRL = '#6E78B4';
const f = n => +(+n).toFixed(2);
export const G = (x, y, r, s, m) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})">${m}</g>`;
export const star = (x, y, r, fill = '#fff', k = .2) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return `<path d="${poly(p)}" fill="${fill}" stroke="${fill}" stroke-width="${f(r * .08)}" stroke-linejoin="round"/>`; };
const curlLine = (x, y, r, a0 = 0, dir = 1, w = 4) => line(Array.from({ length: 9 }, (_, i) => { const a = (a0 + dir * i * 42) * Math.PI / 180, q = r * (1 - i * .095); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), w, { color: SWIRL, taper: [.1, .5], peak: .6 });
const HAIR = { fill: SIL, shade: SIL_S, glow: '#fff', sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.6 };
export const roll = (F, x, y, r, a0 = 200, dir = 1, contour) => F.part(C(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + a0, q = r * (i % 2 ? 1.03 : .98); return [x + Math.cos(a) * q, y + Math.sin(a) * q * .96]; })),
  { ...HAIR, contour, over: curlLine(x + r * .04, y + r * .06, r * .62, a0, dir, r * .2) });
// a wet curl: pulled long by its own weight, one small hook left at the end
export const limp = (F, x, y, l, r, bend = 0, hook = 1) => { const t = tube([[x, y, r * .8], [x + bend * .5, y + l * .5, r], [x + bend, y + l, r * .82], [x + bend + hook * r * .8, y + l + r * .8, r * .5]]);
  F.part(t.d, { ...HAIR, over: line([[x - r * .1, y + r], [x + bend * .5 - r * .2, y + l * .5], [x + bend - r * .1, y + l * .9]], r * .24, { color: SWIRL, taper: [.2, .2] }) }); };
export const stream = (F, pts, w, r = w * 1.05, a0 = 120) => { const t = tube(pts.map((p, i) => [...p, w * (1 - .34 * i / (pts.length - 1))])), e = pts[pts.length - 1]; F.part(t.d, { ...HAIR, over: line(pts.map(([x, y]) => [x, y - w * .1]), w * .3, { color: SWIRL, taper: [.2, .3] }) }); roll(F, e[0] + r * .3, e[1], r, a0, 1); };
export function rubber(F, x, y, r, rot, col, sh, gl, mid, sq = 1, gale = 0) {
  const n = 5, pts = [], W = u => gale ? u > 0 ? u * (1 + .5 * gale) : u * (1 - .42 * gale) : u;
  for (let i = 0; i < n; i++) { const a = rot + i * 72; for (const [da, q] of [[-36, .62], [-20, .96], [0, 1.04], [20, .96]]) { const t = (a + da) * Math.PI / 180; pts.push([x + W(Math.cos(t) * r * q * sq), y + Math.sin(t) * r * q * (1 - .1 * gale), da === -36 ? 's' : undefined]); } }
  let det = ''; for (let i = 0; i < n; i++) { const t = (rot - 36 + i * 72) * Math.PI / 180; det += line([[x + W(Math.cos(t) * r * .64 * sq), y + Math.sin(t) * r * .64], [x + W(Math.cos(t) * r * .34 * sq), y + Math.sin(t) * r * .34]], 3.4, { taper: [1, .2], peak: .1 }); }
  F.part(C(pts), { fill: col, shade: sh, glow: gl, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.5, over: det });
  F.raw(cel(ellipse(x, y, r * .33 * sq, r * .33), { fill: mid, shade: '#B8651F', sx: 3, sy: 4, blur: 2, w: 3.6, over: shine(x - r * .1, y - r * .12, f(r * .1), f(r * .07), -20) }));
}
export const FLOWERS = [[-112, -152, 28, 10, YEL, YEL_S, '#FFEFA8', CORAL, .9], [108, -110, 31, 40, '#FFF3E4', '#E79AA8', '#fff', YEL], [-62, -186, 30, 55, '#FFF3E4', '#E79AA8', '#fff', YEL], [70, -162, 34, 5, YEL, YEL_S, '#FFEFA8', CORAL], [2, -198, 36, 30, '#FF9FB6', '#D3447A', '#FFD9E2', YEL]];
export const lensPath = (w, h, k) => C([[-w * .42 * k, -h * .42 * k], [0, -h * .52 * k], [w * .42 * k, -h * .42 * k], [w * .52 * k, 0], [w * .36 * k, h * .46 * k], [0, h * .52 * k], [-w * .36 * k, h * .46 * k], [-w * .52 * k, 0]]);
export const goggle = (x, y, w, h, r) => G(x, y, r, 1, cel(lensPath(w, h, 1), { fill: '#2F86D6', shade: '#12386E', glow: '#9BD0FF', sx: 4, sy: 5, blur: 3, lx: 4, ly: 4, w: 4.6 }) +
  cel(lensPath(w, h, .7), { fill: '#6FE0E6', shade: '#1D86B8', sx: 7, sy: 8, blur: 5, w: 3.4, over: `<path d="M${-w * .3} ${h * .4}L${-w * .02} ${-h * .5}L${w * .12} ${-h * .5}L${-w * .16} ${h * .4}Z" fill="#fff" opacity=".85"/>` }));
// swim cap with rubber flowers. lag [dx, dy]: the flowers trail behind the head; gog false = the goggles are on the nose now
export function capFig({ gog = true, lag = [0, 0], fl = FLOWERS, wilt = 0, gale = 0 } = {}) {
  const S = new Fig({ contour: 4 }), strap = tube([[-140, -96, 8], [-90, -124, 9], [-20, -138, 9], [60, -126, 9], [136, -84, 8]], { cap0: 0, cap1: 0 });
  S.part(C([[-122, -58, 'c'], [-130, -108], [-94, -162], [-8, -186], [76, -166], [124, -114], [126, -48, 'c'], [72, -80], [-8, -95], [-76, -85]]), { fill: CORAL, shade: CORAL_S, glow: CORAL_G, sx: 16, sy: 16, blur: 10, lx: 12, ly: 10, w: 5.5,
    over: gog ? cel(strap.d, { fill: NAVY, w: 4 }) : line([[-84, -132], [-50, -156], [-10, -164]], 11, { color: '#fff', opacity: .7, taper: [.3, .2] }) });
  S.raw(cel(tube([[-124, -60, 8], [-76, -85, 9], [-8, -96, 9], [70, -81, 9], [128, -50, 8]]).d, { fill: '#FF8A74', shade: CORAL_S, sx: 3, sy: 6, blur: 3, w: 4.5 }));
  if (gog) S.raw(cel(ellipse(-34, -136, 14, 7), { fill: NAVY, w: 4 }), goggle(-74, -129, 64, 48, -16), goggle(8, -138, 72, 52, 4));
  for (const [x, y, r, a, ...c] of fl) { const h = Math.min(1, Math.max(0, (-y - 90) / 100)); rubber(S, x * (1 + wilt * .05) + lag[0] * h, y + lag[1] * (.4 + h * .6) + wilt * (8 + Math.abs(x) * .16), r * (1 - wilt * .06), a + lag[0] * 1.6 + wilt * x * .3, ...c.slice(0, 4), c[4] ?? 1, gale); }
  return S;
}
export const lashes = (x, y, w, h, r, d, k = 1) => { let o = line(Array.from({ length: 9 }, (_, i) => { const t = (-100 + i * 11.5) * Math.PI / 180; return [Math.cos(t) * w * .49 * d, Math.sin(t) * h * .5]; }), 11, { taper: [.2, .3], peak: .7 });
  for (const [a, l] of [[-14, 20], [-34, 27], [-55, 28]]) { const t = a * Math.PI / 180, e = [Math.cos(t) * w * .47 * d, Math.sin(t) * h * .5], n = [Math.cos(t * .8) * d, Math.sin(t * .8)], q = l * k; o += line([e, [e[0] + n[0] * q * .6, e[1] + n[1] * q * .4], [e[0] + n[0] * q * 1.02, e[1] + n[1] * q * .9 - 8]], 8, { taper: [1, .08], peak: .08 }); } return G(x, y, r, 1, o); };
// one eye: egg, iris glint, lid as a slanted turquoise curtain. li = lid height at the two sides (0 open .. 1 shut), un = lower lid
export function granEye(cx, cy, w, h, { rot = 0, look = [0, 0], li = null, un = 0, pw = .64, ph = .62, big = 0, lw = 4.8 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), id = uid('ge');
  const X = look[0] * w * .25, Y = h * .06 + look[1] * h * .22, rx = w * pw / 2, ry = h * ph / 2, ly = v => -h / 2 + h * v, uy = h / 2 - h * un;
  return G(cx, cy, rot, 1, `<clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="${FOAM}"/><g clip-path="url(#${id})"><ellipse cx="${f(X)}" cy="${f(Y)}" rx="${f(rx)}" ry="${f(ry)}" fill="${INK}"/>` +
    `<path d="M${f(X - rx * .72)} ${f(Y + ry * .32)}Q${f(X)} ${f(Y + ry * 1.35)} ${f(X + rx * .72)} ${f(Y + ry * .32)}Q${f(X)} ${f(Y + ry * .92)} ${f(X - rx * .72)} ${f(Y + ry * .32)}Z" fill="#3E8FE0" opacity=".9"/>` +
    (big ? star(X - rx * .2, Y - ry * .3, rx * .72, '#fff', .26) : `<ellipse cx="${f(X - rx * .28)}" cy="${f(Y - ry * (li ? .12 : .4))}" rx="${f(rx * .38)}" ry="${f(ry * .33)}" fill="#fff"/>`) + `<circle cx="${f(X + rx * .36)}" cy="${f(Y + ry * .44)}" r="${f(rx * .16)}" fill="#fff" opacity=".85"/>` +
    (li ? `<path d="M${-w} ${-h}H${w}V${f(ly(li[1]))}Q0 ${f((ly(li[0]) + ly(li[1])) / 2 + h * .06)} ${-w} ${f(ly(li[0]))}Z" fill="${LIDC}" stroke="${INK}" stroke-width="${sw(lw * 1.25)}"/>` : '') +
    (un ? `<path d="M${-w} ${h}H${w}V${f(uy)}Q0 ${f(uy - h * .14)} ${-w} ${f(uy)}Z" fill="${SKIN}" stroke="${INK}" stroke-width="${sw(lw * .85)}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${sw(lw)}"/>`);
}
const lidPaint = (x, y, w, h, r) => G(x, y, r, 1, `<path d="${C([[-w * .44, -h * .2, 'c'], [-w * .38, -h * .47], [0, -h * .5 - 12], [w * .4, -h * .47], [w * .47, -h * .2, 'c'], [0, 0]])}" fill="${LIDC}"/>`);
// eye shut by laughter (arch), or squeezed (chevron), with a turquoise lid and lashes at the outer side
const arch = (x, y, w, r, d, k = 1) => G(x, y, r, 1, `<path d="${C([[-w * .5, 4, 'c'], [-w * .34, -34 * k], [0, -52 * k], [w * .34, -34 * k], [w * .5, 4, 'c'], [w * .26, -18 * k], [0, -27 * k], [-w * .26, -18 * k]])}" fill="${LIDC}"/>` + line([[-w * .5, 8], [-w * .32, -16 * k], [0, -29 * k], [w * .32, -16 * k], [w * .5, 8]], 11, { taper: [.35, .35] }) +
  [[.5, 6, 22, 3], [.42, -8, 22, -10], [.28, -20, 18, -20]].map(([u, v, a, b]) => line([[w * u * d, v], [(w * u + a * .6) * d, v + b * .5], [(w * u + a) * d, v + b]], 8, { taper: [1, .08], peak: .08 })).join(''));
const chev = (x, y, w, r, d) => G(x, y, r, 1, line([[w * .44 * d, -30], [w * .06 * d, -14], [-w * .36 * d, 0, 'c'], [w * .06 * d, 10], [w * .46 * d, 22]], 13, { taper: [.25, .25], peak: .5 }) + line([[w * .5 * d, -4], [w * .3 * d, -5], [w * .12 * d, -2]], 8, { taper: [.2, .2] }));
export const brow = (p, w, c = '#D5DAF0') => line(p, w + 7, { taper: [.5, .5] }) + line(p, w, { color: c, taper: [.4, .4] });
const nose = () => cel(C([[-42, 15], [-24, 22], [-18, 38], [-28, 54], [-46, 57], [-62, 49], [-67, 34], [-58, 20]]), { fill: '#FFBD97', shade: '#E8704A', glow: '#FFE3CF', sx: 8, sy: 8, blur: 5, lx: 5, ly: 5, w: 5, detail: dab(C([[-70, 26], [-54, 12], [-34, 12], [-24, 23], [-33, 30], [-43, 27], [-52, 33], [-64, 34]]), '#fff') });
export const gold = (p, ink) => dab(C(p), '#FFC229') + line(ink, 3, { color: '#C9780E', taper: [.7, .7] });
const crease = (...l) => l.map(p => line(p, 6, { taper: [.2, .5] })).join('');

// ---------- mouths. j = how far the jaw has dropped ----------
export const mouths = {
  grin(j, { w = 0, twinkle = 1 } = {}) {
    const lo = (p, k = 1) => [p[0], p[1] + j * k, p[2]].filter(v => v !== undefined);
    const m = C([[-94 - w, 40, 'c'], [-60, 62], [-8, 66], [48 + w, 38, 'c'], lo([54 + w, 66], .5), lo([32 + w * .6, 99], .9), lo([-14, 112]), lo([-62 - w * .6, 97], .9), lo([-92 - w, 68], .5)]);
    const top = [[-102 - w, 30, 'c'], [-60, 54], [-8, 58], [56 + w, 28, 'c']], low = [[60 + w, 58], [32, 77], [-12, 86], [-58, 79], [-101 - w, 52]];
    return cel(m, { fill: '#6B1D2E', w: 5.2, detail: dab(C([[-52, 130], [-44, 104], [-16, 94], [2, 100], [22, 92], [42, 105], [44, 130]].map(p => lo(p, .85))), '#FF8790') + line([lo([2, 101], .85), lo([1, 114], .85)], 3.4, { color: '#C93A55', taper: [1, .1], peak: .1 }) +
      dab(C([...top, [...low[0], 'c'], ...low.slice(1, 4), [...low[4], 'c']]), FOAM) + line(low, 3.4, { taper: [1, 1] }) + gold([[4, 62, 'c'], [25, 52, 'c'], [28, 72, 's'], [24, 79, 's'], [10, 84, 's'], [4, 79, 's']], [[4, 66], [4, 79], [10, 84], [24, 79], [28, 72], [25, 52]]) }) +
      crease([[-107 - w, 32], [-101 - w, 44], [-87 - w, 46]], [[43 + w, 25], [57 + w, 33], [54 + w, 48]]) + (twinkle ? star(27, 77, 18 * twinkle) + star(27, 77, 10 * twinkle, '#FFF3B0') : '');
  },
  // head back, mouth wide open to the sky: seen a little from below, the tongue flaps
  laugh(j, { w = 8, flap = 0 } = {}) {
    const m = C([[-98 - w, 34, 'c'], [-56, 44], [-8, 46], [54 + w, 28, 'c'], [60 + w, 62 + j * .4], [36 + w * .6, 100 + j * .9], [-14, 112 + j], [-66 - w * .6, 100 + j * .9], [-98 - w, 64 + j * .4]]), y = 84 + j * .62 - flap;
    return cel(m, { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-66, 150 + j], [-62, y + 24], [-36, y], [-6, y + 9], [22, y - 3], [48, y + 20], [50, 150 + j]]), '#FF8790') + line([[-6, y + 11], [-6, y + 22], [-10, y + 32]], 4, { color: '#C93A55', taper: [1, .1], peak: .1 }) +
      dab(C([[-110 - w, 20, 'c'], [-56, 36], [-8, 38], [64 + w, 14, 'c'], [66 + w, 50, 'c'], [34, 66], [-12, 74], [-60, 68], [-108 - w, 46, 'c']]), FOAM) + line([[66 + w, 50], [34, 66], [-12, 74], [-60, 68], [-108 - w, 46]], 3.4, { taper: [1, 1] }) +
      gold([[6, 46, 'c'], [28, 40, 'c'], [31, 60, 's'], [27, 68, 's'], [12, 72, 's'], [6, 67, 's']], [[6, 50], [6, 67], [12, 72], [27, 68], [31, 60], [28, 40]]) }) + crease([[-111 - w, 26], [-105 - w, 38], [-92 - w, 41]], [[48 + w, 14], [63 + w, 22], [60 + w, 38]]);
  },
  sly(j, { tongue = 0 } = {}) {
    return line([[-88, 62], [-70, 76], [-40, 83], [-4, 80], [30, 64], [48, 44]], 6.5, { taper: [.4, .4] }) + (tongue ? cel(C([[-14, 80, 'c'], [6, 77], [28, 65, 'c'], [38, 76], [36, 94], [20, 104], [0, 100], [-12, 90]]), { fill: '#FF8790', shade: '#C93A55', sx: 5, sy: 6, blur: 4, w: 4.6, over: line([[8, 78], [17, 92]], 3.4, { color: '#C93A55', taper: [.8, .1], peak: .2 }) }) : '') +
      line([[-98, 60], [-90, 64], [-82, 58]], 6, { taper: [.2, .3] }) + line([[36, 34], [50, 42], [58, 56]], 6, { taper: [.2, .2] }) + line([[-34, 100], [-18, 104], [-2, 101]], 4, { color: '#C2663F' });
  },
  // gritted teeth, corners pulled down (angry) or up (duelling)
  grit(j, { up = 0 } = {}) {
    const c = up ? -14 : 14, p = [[-98, 62 + c, 'c'], [-62, 62 - c * .5], [-14, 62 - c], [32, 58 - c * .5], [58, 50 + c, 'c'], [58, 80 + c], [32, 104 + j * .5], [-14, 110 + j * .5], [-66, 106 + j * .5], [-98, 88 + c * .6]];
    const mid = [[-100, 78 + c * .8], [-58, 84 - c * .2 + j * .2], [-14, 86 - c * .4 + j * .2], [28, 81 - c * .2 + j * .2], [60, 66 + c]];
    return cel(C(p), { fill: FOAM, shade: '#B9B2CE', sx: 5, sy: 7, blur: 4, w: 5.4, detail: gold([[4, 40, 'c'], [27, 38, 'c'], [27, 82 - c * .2 + j * .2, 'c'], [4, 85 - c * .3 + j * .2, 'c']], [[4, 50], [4, 84 - c * .3 + j * .2, 'c'], [27, 82 - c * .2 + j * .2, 'c'], [27, 44]]), over: line(mid, 4.4, { taper: [1, 1] }) }) +
      crease([[-109, 60 + c], [-101, 68 + c], [-91, 66 + c]].map(q => q), [[50, 40 + c], [64, 46 + c], [62, 60 + c]]);
  },
  // shouting: a wide bean with the corners down, upper teeth, tongue
  roar(j, { w = 0 } = {}) {
    const m = [[-96 - w, 92 + j * .3], [-92 - w, 66], [-54, 52], [-10, 50], [34, 46], [60 + w, 58], [62 + w, 84 + j * .3], [36, 112 + j * .8], [-14, 116 + j], [-66, 114 + j * .8]];
    return cel(C(m), { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-60, 150 + j], [-52, 108 + j * .7], [-26, 96 + j * .7], [-6, 103 + j * .7], [16, 94 + j * .7], [40, 106 + j * .7], [44, 150 + j]]), '#FF8790') + dab(C([[-120, 40], [66 + w, 20], [84 + w, 70, 'c'], [36, 68], [-12, 74], [-58, 74], [-112 - w, 82, 'c']]), FOAM) + line([[84 + w, 70], [36, 68], [-12, 74], [-58, 74], [-112 - w, 82]], 3.6, { taper: [1, 1] }) +
      gold([[4, 40, 'c'], [27, 38, 'c'], [28, 66, 's'], [24, 73, 's'], [10, 77, 's'], [4, 72, 's']], [[4, 54], [4, 72], [10, 77], [24, 73], [28, 66], [27, 50]]) }) + crease([[-108 - w, 74], [-104 - w, 88], [-106 - w, 100]], [[70 + w, 46], [76 + w, 62], [74 + w, 78]]);
  },
  // teeth that chatter
  wavy(j) {
    const t = [-92, -66, -40, -14, 12, 36, 56], q = i => i % 2 ? 7 : -7, p = [...t.map((x, i) => [x, 58 + q(i) - Math.abs(x + 16) * .02]), ...t.slice().reverse().map((x, i) => [x, 98 + j * .5 + q(i)])];
    return cel(C(p), { fill: FOAM, shade: '#B9B2CE', sx: 4, sy: 6, blur: 4, w: 5.4, detail: gold([[4, 44, 'c'], [27, 40, 'c'], [28, 72, 'c'], [4, 76, 'c']], [[4, 50], [4, 77, 'c'], [28, 73, 'c'], [27, 44]]), over: line(t.map((x, i) => [x + (i ? i === 6 ? 6 : 0 : -4), 78 + j * .25 + q(i + 1)]), 4.4, { taper: [1, 1] }) });
  },
  // nyah: a cheeky open grin, the tip of the tongue sticks out over the lip
  bleh(j) {
    const m = C([[-94, 44, 'c'], [-58, 60], [-10, 63], [46, 40, 'c'], [54, 64], [40, 92 + j * .6], [-4, 106 + j], [-58, 98 + j * .8], [-90, 72 + j * .3]]);
    return cel(m, { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-104, 30, 'c'], [-58, 51], [-10, 54], [56, 28, 'c'], [58, 56, 'c'], [34, 70], [-12, 79], [-58, 74], [-100, 58, 'c']]), FOAM) + line([[58, 56], [34, 70], [-12, 79], [-58, 74], [-100, 58]], 3.6, { taper: [1, 1] }) + gold([[4, 58, 'c'], [25, 50, 'c'], [28, 68, 's'], [24, 75, 's'], [10, 80, 's'], [4, 75, 's']], [[4, 62], [4, 75], [10, 80], [24, 75], [28, 68], [25, 52]]) }) +
      cel(C([[-44, 90 + j * .5, 'c'], [-20, 84 + j * .4], [8, 88 + j * .5, 'c'], [14, 112 + j], [4, 138 + j], [-20, 148 + j], [-44, 138 + j], [-52, 114 + j]]), { fill: '#FF8790', shade: '#C93A55', glow: '#FFC2C4', sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 5, over: line([[-18, 92 + j * .5], [-20, 112 + j], [-21, 126 + j]], 4.6, { color: '#C93A55', taper: [.8, .1], peak: .2 }) }) +
      crease([[-107, 36], [-101, 48], [-87, 50]], [[41, 27], [55, 35], [52, 50]]);
  },
  // ajar: the jaw has simply been forgotten
  ajar(j) {
    const m = C([[-66, 84], [-52, 66], [-18, 58], [18, 62], [36, 80], [34, 100 + j * .6], [12, 114 + j], [-22, 117 + j], [-54, 109 + j * .8]]);
    return cel(m, { fill: '#6B1D2E', w: 5.2, detail: dab(C([[-60, 150 + j], [-46, 104 + j * .7], [-20, 97 + j * .7], [6, 101 + j * .7], [24, 150 + j]]), '#FF8790') + dab(C([[-80, 46], [50, 40], [48, 76, 'c'], [14, 74], [-20, 73], [-48, 77], [-76, 88, 'c']]), FOAM) + line([[48, 76], [14, 74], [-20, 73], [-48, 77], [-76, 88]], 3.6, { taper: [1, 1] }) + gold([[-2, 50, 'c'], [18, 52, 'c'], [18, 78, 's'], [14, 85, 's'], [2, 85, 's'], [-2, 78, 's']], [[-2, 60], [-2, 78], [2, 85], [14, 85], [18, 78], [18, 60]]) });
  },
  // hic: a small round hole, quite surprised about itself
  hic(j) {
    const m = C([[-52, 84], [-42, 64], [-18, 57], [8, 63], [20, 82], [12, 104 + j], [-14, 112 + j], [-42, 105 + j]]);
    return cel(m, { fill: '#6B1D2E', w: 5.2, detail: dab(C([[-46, 140 + j], [-36, 103 + j * .7], [-16, 95 + j * .7], [4, 101 + j * .7], [14, 140 + j]]), '#FF8790') + dab(C([[-60, 40], [30, 40], [26, 70, 'c'], [6, 73], [-18, 73], [-40, 74], [-60, 79, 'c']]), FOAM) + line([[26, 70], [6, 73], [-18, 73], [-40, 74], [-60, 79]], 3.4, { taper: [1, 1] }) + gold([[-8, 50, 'c'], [9, 50, 'c'], [9, 74, 's'], [5, 80, 's'], [-5, 80, 's'], [-8, 74, 's']], [[-8, 58], [-8, 74], [-5, 80], [5, 80], [9, 74], [9, 58]]) });
  },
  // a gale blows right into it: the lips flutter, the tongue streams out at the other side like a flag
  gale(j) {
    const m = C([[-92, 70], [-82, 46], [-46, 40], [0, 40], [44, 30], [64, 36, 'c'], [70, 62], [58, 92 + j * .5], [20, 112 + j], [-30, 114 + j], [-74, 102 + j * .8]]), id = uid('ga');
    const t = tube([[-40, 142 + j, 20], [-26, 112 + j * .7, 21], [10, 92 + j * .5, 20], [48, 80 + j * .3, 19], [80, 78 + j * .2, 18], [108, 90 + j * .2, 17.5], [136, 82 + j * .2, 15.5]], { cap0: 0 }), mid = [.2, .36, .54, .7, .84].map(q => t.at(q).p);
    return cel(m, { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-110, 20], [-46, 26], [0, 26], [90, 10], [84, 50, 'c'], [30, 60], [-16, 66], [-60, 66], [-110, 66, 'c']]), FOAM) + line([[84, 50], [30, 60], [-16, 66], [-60, 66], [-110, 66]], 3.6, { taper: [1, 1] }) + gold([[4, 40, 'c'], [26, 36, 'c'], [29, 58, 's'], [25, 66, 's'], [10, 70, 's'], [4, 65, 's']], [[4, 46], [4, 65], [10, 70], [25, 66], [29, 58], [26, 42]]) }) +
      `<clipPath id="${id}"><path d="${m}"/><path d="M36-20H260V260H36Z"/></clipPath><g clip-path="url(#${id})">` + cel(t.d, { fill: '#FF8790', shade: '#C93A55', glow: '#FFC2C4', sx: 5, sy: 7, lx: 5, ly: 5, blur: 4, w: 5, over: line(mid, 4.4, { color: '#C93A55', taper: [.2, .2] }) }) + '</g>' + line([[-86, 88 + j * .4], [-74, 102 + j * .8], [-30, 114 + j], [20, 112 + j], [44, 102 + j * .7]], 5.6, { taper: [.6, .5] }) + crease([[-104, 52], [-98, 64], [-103, 78]], [[-112, 60], [-108, 70], [-112, 80]]);
  },
  // round and wide open, in the middle of a word
  open(j) {
    const m = C([[-84, 74], [-70, 49], [-36, 42], [0, 42], [32, 48], [46, 72], [38, 104 + j * .8], [8, 118 + j], [-26, 120 + j], [-62, 110 + j * .9]]), y = 92 + j * .7;
    return cel(m, { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-66, 160 + j], [-60, y + 20], [-34, y], [-10, y + 7], [14, y - 1], [36, y + 18], [40, 160 + j]]), '#FF8790') + line([[-10, y + 9], [-11, y + 20], [-14, y + 30]], 4, { color: '#C93A55', taper: [1, .1], peak: .1 }) +
      dab(C([[-100, 24], [60, 20], [58, 58, 'c'], [26, 66], [-14, 70], [-56, 67], [-98, 62, 'c']]), FOAM) + line([[58, 58], [26, 66], [-14, 70], [-56, 67], [-98, 62]], 3.4, { taper: [1, 1] }) + gold([[2, 44, 'c'], [23, 42, 'c'], [26, 60, 's'], [22, 68, 's'], [8, 72, 's'], [2, 66, 's']], [[2, 50], [2, 66], [8, 72], [22, 68], [26, 60], [23, 48]]) }) + crease([[-98, 60], [-94, 78], [-98, 92]], [[60, 50], [58, 68], [62, 80]]);
  },
  // a trumpet made of lips: she spits a jet of water
  spout() {
    const t = tube([[6, 88, 27], [-36, 88, 19], [-88, 81, 13], [-124, 72, 17.5]], { cap0: 0, cap1: .3 }), p = t.d.slice(1, -1).split('L').map(q => q.split(',').map(Number)), n = p.length - 17, side = [p.slice(Math.round(n * .16), Math.round(n / 2)), p.slice(Math.round(n / 2), Math.round(n * .84))];
    const id = uid('sp'); return `<linearGradient id="${id}g" x1="-46" y1="0" x2="-8" y2="0" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-20" width="260" height="200"><rect x="-200" y="-20" width="260" height="200" fill="url(#${id}g)"/></mask><g mask="url(#${id})">` + cel(t.d, { fill: SKIN, shade: SKIN_S, shadeOp: .6, glow: SKIN_G, sx: 4, sy: 8, blur: 5, lx: 4, ly: 6, w: 5, ink: 'M0 0', detail: soft(`<path d="M-150 30H-62L-54 130H-150Z" fill="#F08C78"/>`, 7) }) + '</g>' + side.map((q, i) => line(q.filter((_, k) => k % 3 === 0 || k === q.length - 1), 6, { taper: i ? [1, .1] : [.1, 1], peak: i ? .3 : .7 })).join('') +
      line([[-60, 73], [-53, 86], [-58, 99]], 4.4, { taper: [.2, .2] }) + line([[-80, 74], [-74, 84], [-78, 94]], 4.4, { taper: [.2, .2] }) + G(-126, 72, 8, 1, cel(ellipse(0, 0, 9, 18), { fill: '#F08C78', shade: '#C24B4B', sx: 2, sy: 4, blur: 2, w: 4.8 }) + dab(ellipse(-1, 0, 4.4, 10.5), '#6B1D2E'));
  },
  // two lips pushed out round something
  tube() { return cel(C([[-52, 82], [-38, 66], [-14, 62], [8, 70], [16, 86], [6, 102], [-18, 108], [-42, 100]]), { fill: '#F08C78', shade: '#C24B4B', glow: '#FFC9B4', sx: 5, sy: 6, blur: 4, lx: 4, ly: 4, w: 4.8, over: dab(C([[-38, 84], [-24, 76], [-4, 80], [2, 90], [-14, 97], [-32, 94]]), '#6B1D2E') }); },
  // sulking: lower lip out
  pout(j) {
    return cel(C([[-46, 92], [-24, 84], [4, 82], [26, 88], [22, 104], [-8, 111], [-38, 107]]), { fill: '#F08C78', shade: '#C24B4B', glow: '#FFC9B4', sx: 5, sy: 6, blur: 4, lx: 4, ly: 4, w: 4.6 }) + line([[-72, 94], [-46, 80], [-14, 76], [18, 78], [44, 90]], 6.5, { taper: [.3, .3] }) + line([[-80, 88], [-74, 97], [-64, 99]], 5.4, { taper: [.2, .3] }) + line([[38, 97], [49, 94], [52, 85]], 5.4, { taper: [.3, .2] });
  },
  // knocked silly: open zigzag, tongue hangs out, the gold tooth has gone
  silly(j) {
    const m = C([[-92, 60], [-60, 50], [-34, 62], [-6, 50], [24, 58], [52, 44], [60, 66], [46, 96 + j * .7], [2, 112 + j], [-54, 108 + j * .8], [-90, 88 + j * .3]]);
    return cel(m, { fill: '#6B1D2E', w: 5.4, detail: dab(C([[-104, 40], [70, 24], [70, 62, 'c'], [46, 72], [30, 74, 'c'], [30, 56, 'c'], [6, 56, 'c'], [6, 78, 'c'], [-30, 82], [-66, 78], [-104, 78, 'c']]), FOAM) + line([[72, 62], [46, 72], [30, 74, 'c'], [30, 58, 'c'], [6, 58, 'c'], [6, 78, 'c'], [-30, 82], [-66, 78], [-104, 78]], 3.6, { taper: [1, 1] }) }) +
      cel(C([[-58, 98 + j * .7], [-30, 88 + j * .7], [4, 98 + j * .7], [6, 126 + j], [-10, 150 + j], [-34, 154 + j], [-52, 136 + j]]), { fill: '#FF8790', shade: '#C93A55', sx: 6, sy: 8, blur: 4, w: 4.8, over: line([[-26, 104 + j * .7], [-28, 122 + j], [-26, 138 + j]], 4, { color: '#C93A55', taper: [.8, .1], peak: .2 }) });
  },
};
// ---------- wet hair, wrung out like a towel ----------
const WET = { fill: '#D3D9F0', shade: '#7480C0', glow: '#F6F8FF' };
// n flat strands twisted round the line `axis` ([x, y, half width]...). The seams run ALONG the hair in a long S from one edge to the other, never in rings across it: rings make an elephant's trunk.
// turns = how often it is twisted on this length, ph = where the twist starts
export function twist(F, axis, { n = 3, turns = 1.6, ph = 0, w = 4.6 } = {}) {
  const t = tube(axis, { cap0: 0, cap1: 0 }), TAU = 2 * Math.PI, A = TAU / n, Q = Math.PI / 2, a0 = ph * TAU, us = Array.from({ length: 91 }, (_, i) => i / 90);
  const P = (u, s) => { const q = t.at(u); return [0, 1].map(i => q.p[i] + (q.r[i] - q.l[i]) / 2 * s); };
  const edge = (u, side) => { let v = (side * Q - a0 - turns * TAU * u) / A; v = 2 * (v - Math.round(v)); return side * (1.08 - .24 * v * v); };      // every strand bulges, a notch where two meet
  const run = (c, from, to) => Array.from({ length: 13 }, (_, i) => from + (to - from) * i / 12).map(q => [(q - c - a0) / (turns * TAU), q]).filter(([u]) => u >= 0 && u <= 1);
  let deep = '', seams = '', gleam = '';
  for (let i = -Math.ceil(turns * n) - 2 * n; i <= 2 * n; i++) {
    const s = run(i * A + A / 2, -Q, Q); if (s.length > 2) { deep += dab(poly([...s.map(([u, q]) => P(u, Math.sin(q) * .9)), ...s.slice().reverse().map(([u, q]) => P(u, Math.sin(Math.min(Q, q + A * .34)) * 1.1))]), '#8E99D0', .62); seams += line(s.map(([u, q]) => P(u, Math.sin(q) * .88)), w * .95, { taper: [.85, .3], peak: .35 }); }
    const h = run(i * A + A * .12, -Q * .72, Q * .5); if (h.length > 3) gleam += line(h.map(([u, q]) => P(u, Math.sin(q))), w * .7, { color: '#fff', taper: [.2, .1], peak: .4 });
  }
  F.part(poly([...us.map(u => P(u, edge(u, -1))), ...us.slice().reverse().map(u => P(u, edge(u, 1)))]), { ...WET, sx: 4, sy: 5, lx: 3, ly: 4, blur: 3, w, over: deep + gleam + seams });
}
// a pointed wet end that has come loose, [x, y, half width]...
export const tip = (F, pts, w = 4.6) => F.part(tube([...pts.slice(0, -1), [...pts[pts.length - 1], 1.4]], { cap0: 0, cap1: 1 }).d, { ...WET, sx: 4, sy: 4, lx: 3, ly: 3, blur: 2.5, w, contour: 2.4, over: line(pts.map(([x, y]) => [x + 1, y]), w * .6, { color: SWIRL, taper: [.6, .1], peak: .3 }) });
// a point of the figure in the coordinates of its head h = { x, y, rot, s }
export const inHead = ({ x, y, rot, s }) => ([px, py, r]) => { const a = -rot * Math.PI / 180, u = px - x, v = py - y, p = [(u * Math.cos(a) - v * Math.sin(a)) / s, (u * Math.sin(a) + v * Math.cos(a)) / s]; return r === undefined ? p : [...p, r / s]; };
// ---------- the whole head ----------
export function head({ mouth = 'grin', j = 9, mo = {}, eyes = 'open', ey = {}, near = {}, far = {}, by = 0, brN = 0, brF = 0, up = 0, capRot = 0, out = 0, drop: dy = 0, lag = [0, 0], cl = [0, 0], gog = 'up', hair = 'curl', fx = 0, fy = 0, blushK = 1, cap = true, onCap = null, wilt = 0, angry = 0, pearl = true, puff = 0, specs = null, brC, gale = 0, fl, wrung = null } = {}) {
  const F = new Fig({ contour: 4 }), T = up < -20, wet = hair !== 'curl' && hair !== 'gale', G1 = hair === 'gale';
  const farC = [[-106, 34, 18, 340], [-136, 16, 19, 290], [-116, 2, 24, 300], [-146, -20, 23, 310], [-126, -44, 28, 320]], nearC = [[98, 48, 18, 200], [130, 38, 20, 150], [148, 4, 24, 190], [110, 14, 23, 160], [146, -38, 27, 200], [114, -26, 27, 170]];
  const sway = y => { const k = Math.max(0, Math.min(1, (y + 70) / 110)); return [cl[0] * k, cl[1] * (.35 + .65 * k)]; };
  if (wet) { if (cap) for (const [x, y, l, r, b, h] of [[-128, -40, 92, 15, -8, -1], [-108, -34, 104, 14, 0, -1], [-142, -54, 62, 16, -10, -1]]) limp(F, x, y, l + cl[1], r, b + cl[0], h); }
  else if (G1) { const q = new Fig({ contour: 4 }); for (const [x, y, r, a] of [[-116, 30, 15, 340], [-124, 6, 18, 290], [-128, -20, 20, 300], [-124, -46, 21, 320]]) roll(q, x, y, r, a, -1); F.sub(q, { x: -26, sx: .78, sy: 1.06 }); }      // pressed flat against the cheek
  else for (const [x, y, r, a] of farC) { const s = sway(y); roll(F, x - out + s[0], y - out * .5 + s[1], r, a + cl[0], -1); }
  const face = C([[-8, -130], [82, -92], ...(gale ? [[106, -40], [122, -14], [110, 10], [124, 36], [108, 58], [108, 84 + j * .4], [82, 98 + j * .6]] : [[108, -26], [110, 30], [84, 82 + j * .6]]), [30, 117 + j], [-24, 125 + j], [-74, 107 + j * .8], [-113, 64 + j * .3], [-120, 24], [-108, -20], [-106, -62], [-74, -112]]);
  if (puff) F.part(C([[-70, 20], [-112, 26], [-134 - puff * .3, 52], [-128 - puff * .3, 82], [-98, 98], [-60, 90]]), { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 9, sy: 9, blur: 7, lx: 7, ly: 7, w: 5.5 });
  F.part(face, { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 16, sy: 16, blur: 11, lx: 12, ly: 12, w: 5.5, over: soft(`<ellipse cx="${74 + fx}" cy="${44 + fy}" rx="29" ry="24" fill="#FF6F66" opacity="${.8 * blushK}"/><ellipse cx="${-108 + fx}" cy="${44 + fy}" rx="18" ry="22" fill="#FF6F66" opacity="${.75 * blushK}"/>`, 7) });
  const A = [];                                               // features, moved together when the head turns
  if (puff) A.push(soft(`<ellipse cx="54" cy="54" rx="40" ry="36" fill="#FFE0C2"/><ellipse cx="62" cy="62" rx="31" ry="27" fill="#FF7C6B" opacity=".9"/>`, 6) + line([[26, 24], [12, 42], [14, 70], [30, 90]], 5.4, { taper: [.2, .15], peak: .5 }) + shine(40, 38, 8, 5.5, -35, .9), line([[-92, 34], [-84, 52], [-88, 74]], 5, { taper: [.15, .15] }));
  A.push(mouths[mouth](j, mo)); if (gale) A.push([[[80, -4], [90, 8], [80, 20], [92, 34], [82, 46]], [[62, 8], [70, 18], [62, 28], [70, 38]]].map(p => line(p, 5, { taper: [.12, .12], peak: .5 })).join(''));       // the cheek ripples like jelly
  // near curls
  const nearHair = new Fig({ contour: 4 });
  const pe = hair === 'wrung' ? [106, 52] : [112 + out + cl[0] * 1.5, 74 + out + (wet ? 6 : 0) + cl[1]];
  if (pearl) nearHair.part(ellipse(...pe, 11.5, 12.5), { fill: '#FFF7EC', shade: '#C9A6B8', sx: 4, sy: 5, blur: 3, w: 4.5, over: shine(pe[0] - 4, pe[1] - 5, 3.6, 2.6, -20) });
  if (hair === 'wrung') { if (wrung) wrung(nearHair); tip(nearHair, [[104, -72, 8], [117, -44, 9], [121, -12, 9.5], [110, 14, 9], [90, 14, 8], [83, -3, 7], [94, -13, 5], [102, -5]]); }      // the twisted rope comes out under the cap; one curl at the temple has kept its shape
  if (hair === 'limp') { if (cap) for (const [x, y, l, r, b, h] of [[104, -34, 86, 15, 4, 1], [146, -52, 74, 16, 14, 1], [126, -42, 112, 16, 6, 1]]) limp(nearHair, x, y, l + cl[1], r, b + cl[0], h); }
  else if (G1) for (const [p, w, r, a] of [[[[92, 44], [140, 40], [184, 52], [220, 42]], 14, 15, 100], [[[96, -62], [150, -86], [200, -78], [250, -100]], 18, 19, 90], [[[98, 16], [150, 4], [204, 18], [252, 2]], 18, 18, 110], [[[98, -24], [156, -38], [216, -26], [276, -44]], 20, 21, 80]]) stream(nearHair, p, w, r, a);
  else if (hair === 'curl') for (const [x, y, r, a] of nearC) { const s = sway(y); roll(nearHair, x + out + s[0], y + out * .3 + s[1], r, a + cl[0], 1); }
  if (T) for (const [x, y, r, a] of [[-104, -84, 25, 320], [104, -90, 27, 170], [-78, -116, 28, 300], [80, -122, 29, 200], [-34, -128, 30, 320], [38, -132, 31, 190], [2, -122, 27, 200]]) roll(nearHair, x, y, r, a, x < 0 ? -1 : 1);
  else if (!wet) for (const [x, y, r, a] of [[-96, -72, 20, 320], [-66, -88, 18, 300], [84, -82, 22, 190], [48, -96, 19, 200]]) roll(nearHair, x, y, r, a, x < 0 ? -1 : 1, 0);
  const capped = new Fig({ contour: 4 });
  if (cap) capped.sub(capFig({ gog: gog === 'up', lag, wilt, gale, ...(fl ? { fl } : {}) }), { y: up, rot: capRot });
  if (onCap) onCap(capped);
  if (!T && !wet && !G1) { roll(capped, 124, -64, 25, 190, 1); roll(capped, -122, -66, 22, 320, -1); }
  // eyes
  const N = { x: 10, y: -12, w: 76, h: 106, rot: 5, ...ey, ...near }, L = { x: -61, y: -11, w: 66, h: 98, rot: -4, ...ey, ...far };
  const lens = [], kind = [L.kind ?? eyes, N.kind ?? eyes];
  const one = (E, k, d) => k === 'joy' ? arch(E.x, E.y + 14, E.w, E.rot, d, E.k ?? 1) : k === 'squeeze' ? chev(E.x, E.y + 6, E.w, E.rot, d) : (E.li ? '' : lidPaint(E.x, E.y, E.w, E.h, E.rot)) + lashes(E.x, E.y, E.w, E.h, E.rot, d, E.big ? 1.15 : 1) + granEye(E.x, E.y, E.w, E.h, E);
  if (gog === 'down') {                                     // goggles over the eyes: thick blue rims, the eyes glare through the glass
    const goggled = (E, k, d) => { const w = E.w + 36, h = E.h + 34, id = uid('gl'), P = lensPath(w, h, .79), y = E.y; return G(E.x, y, E.rot, 1, cel(lensPath(w, h, 1), { fill: '#2F86D6', shade: '#12386E', glow: '#9BD0FF', sx: 6, sy: 7, blur: 4, lx: 5, ly: 5, w: 5 }) + `<clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})"><path d="${P}" fill="${SKIN}"/>` + one({ ...E, x: 0, y: 0, rot: 0 }, k, d) + `<path d="${P}" fill="#5FD6EE" opacity=".1"/><path d="M${w * .1} ${h * .5}L${w * .42} ${-h * .1}L${w * .5} ${-h * .1}V${h * .06}L${w * .26} ${h * .5}Z" fill="#fff" opacity=".6"/></g><path d="${P}" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>`); };
    lens.push(cel(tube([[-128, -30, 9], [-108, -22, 9], [-90, -16, 9]]).d, { fill: NAVY, w: 4.4 }), cel(tube([[52, -18, 9], [90, -30, 9], [128, -50, 9]]).d, { fill: NAVY, w: 4.4 }), cel(ellipse(-28, -10, 14, 8), { fill: NAVY, w: 4 }), goggled(L, kind[0], -1), goggled(N, kind[1], 1));
  } else lens.push(one(L, kind[0], -1), one(N, kind[1], 1));
  if (specs) lens.push(specs(N, L, one(L, kind[0], -1) + one(N, kind[1], 1)));                        // something of her own in front of the eyes, behind the nose
  const face2 = `<g transform="translate(${fx} ${fy})">`;
  const b2 = (pts, r, ox, oy) => { const a = r * Math.PI / 180; return pts.map(([x, y]) => [ox + (x - ox) * Math.cos(a) - (y - oy) * Math.sin(a), oy + (x - ox) * Math.sin(a) + (y - oy) * Math.cos(a) + by]); };
  F.raw(face2 + A.join('') + '</g>'); F.sub(nearHair); F.sub(capped);
  const br = angry ? brow([[-108, -94], [-82, -86], [-48, -56]].map(([x, y], i) => [x, y + by - (i < 2 ? angry * 4 : 0)]), 14) + brow([[-34, -58], [10, -92], [58, -104]].map(([x, y], i) => [x, y + by - (i ? angry * 5 : 0)]), 15) :
    brow(b2([[-100, -80], [-76, -98], [-48, -90]], brF, -74, -90), 9.5, brC) + brow(b2([[-14, -92], [18, -107], [50, -88]], brN, 18, -96), 10, brC);
  F.raw(face2 + lens.join('') + nose() + br + '</g>');
  return F;
}
