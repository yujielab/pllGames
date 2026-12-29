// patty.mjs: patty(state) with 'ball' | 'raw' | 'cooking' | 'done' | 'burnt', about 240 wide, seen from above in three-quarter view. Origin: bottom centre.
import { INK, C, cel, Fig, line, dab, shine, ellipse, mix, tube, soft, rng, rim, pol, scatter, TAU, MEAT } from './food_parts.mjs';
import { crust } from './food_burger.mjs';
import { ready } from '../food/states.mjs';
// short curly strands of mince: a dark groove below, a lit strand above
function mince(list, { dark, light, w = 9 }) {
  return list.map(([x, y, a, l = 1], i) => {
    const c = Math.cos(a), s = Math.sin(a) * 0.72, L = 13 * l, b = i % 2 ? 6 : -6, p = [[x - c * L, y - s * L], [x + s * b * 0.6, y - Math.abs(c) * b], [x + c * L, y + s * L]];
    return line(p.map(q => [q[0] + 1.4, q[1] + 3.2]), w + 2, { color: dark, taper: [0.7, 0.7], opacity: 0.85 }) + line(p, w, { color: light, taper: [0.75, 0.75] }) + line([p[0], p[1]].map(q => [q[0] + 1, q[1] - 2]), w * 0.32, { color: '#fff', taper: [0.4, 0.2], opacity: 0.65 });
  }).join('');
}
const steam = (x, y, h, d = 1, op = 0.8) => soft(line([[x, y], [x + 11 * d, y - h * 0.3], [x - 7 * d, y - h * 0.62], [x + 8 * d, y - h]], 11, { color: '#fff', taper: [0.2, 0.05], opacity: op }), 1.6);
const bubble = (x, y, r) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#FFE2A0" fill-opacity=".85" stroke="${INK}" stroke-width="2.6"/>` + shine(x - r * 0.3, y - r * 0.35, r * 0.32, r * 0.26, -20, 1);
const bead = (x, y, rx, ry = rx * 0.62) => dab(ellipse(x + 1, y + 2, rx, ry), '#2A0D12', 0.35) + dab(ellipse(x, y, rx, ry), '#F0A35A', 0.9) + shine(x - rx * 0.3, y - ry * 0.3, rx * 0.42, ry * 0.4, -10, 1);
// thick little disc: side wall + top face, both from one wobbly rim
function disc({ rx, ry, cy, th, n, amp, seed, side, top, sideShade, topShade, topGlow, topArt = '', topOver = '', sideOver = '', contour = 1.2 }) {
  let t = rim({ cy, rx, ry, n, amp, seed, irr: 0.7, valley: undefined }).map(p => p.slice(0, 2));
  const ix = t.reduce((m, p, i) => p[0] > t[m][0] ? i : m, 0); t = [...t.slice(ix), ...t.slice(0, ix)];           // start at the right end, front half first
  const lx = t.reduce((m, p, i) => p[0] < t[m][0] ? i : m, 0), all = [t[0], ...t.slice(0, lx + 1).map((p, i) => [p[0] * 0.99, p[1] + th * (i && i < lx ? 1 : 0.75)]), ...t.slice(lx)];
  const F = new Fig({ contour });
  F.part(C(all), { fill: side, shade: sideShade, shadeOp: 0.7, sx: 6, sy: 7, blur: 4, w: 5, over: sideOver });
  F.raw(cel(C(t), { fill: top, shade: topShade, shadeOp: 0.6, glow: topGlow, glowOp: 0.7, sx: 11, sy: 9, lx: 8, ly: 6, blur: 7, w: 3.6, detail: topArt, over: topOver }));
  return F;
}
const fleck = l => l.map(([x, y, rx, ry = rx * 0.6, r = 0]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#FFD9CF"/>`).join('');
const spread = (n, seed, k = 0.84, min = 24) => { const f = scatter({ x: -112, y: -50, w: 224, h: 100, count: n, min, seed, inside: (x, y) => (x / 112) ** 2 + (y / 50) ** 2 < k * k }); return f; };

export function patty(state = 'done') {
  if (state === 'done') return `<g transform="translate(0 -57) scale(1.2)">${ready()}</g>`;                  // the same meat as on the griddle
  if (state === 'ball') {
    const F = new Fig({ contour: 4 }), cy = -86;
    const d = C(rim({ cy, rx: 93, ry: 82, n: 15, amp: 6, seed: 6, irr: 0.8, valley: undefined }).map(p => p.slice(0, 2)));
    const pts = scatter({ x: -88, y: cy - 78, w: 176, h: 156, count: 44, min: 21, seed: 9, inside: (x, y) => (x / 84) ** 2 + ((y - cy) / 74) ** 2 < 1 });
    F.part(d, { fill: '#E4525A', shade: '#8E1836', shadeOp: 0.75, glow: '#FFB3A6', glowOp: 0.75, sx: 22, sy: 24, blur: 13, lx: 12, ly: 12, w: 5.5,
      detail: mince(pts.map(([x, y, k]) => [x, y, Math.atan2(y - cy, x) + Math.PI / 2 + (k - 0.5) * 2, 0.75 + k * 0.5]), { dark: '#B02A40', light: '#F27672' }) + fleck([[-40, cy - 34, 7, 4.4, 30], [22, cy - 52, 6, 4, -20], [52, cy - 10, 7, 4, 60], [-60, cy + 18, 6, 4, -30], [-8, cy + 8, 6.5, 4, 10], [30, cy + 38, 6, 3.6, -20], [-28, cy + 50, 6, 3.6, 20]]),
      over: dab(C([[-66, cy - 26], [-54, cy - 50], [-32, cy - 63], [-26, cy - 58], [-42, cy - 42], [-52, cy - 20], [-60, cy - 14]]), '#fff', 0.85) + shine(-12, cy - 68, 6, 4, -10, 0.85) });
    return String(F);
  }
  if (state === 'raw') {
    const cy = -66, pts = spread(26, 5, 0.84, 24).map(([x, y, k]) => [x, y + cy, k * 6.3, 0.75 + k * 0.4]);
    return String(disc({ rx: 112, ry: 48, cy, contour: 3.6, th: 18, n: 15, amp: 6.5, seed: 12, side: '#D9414F', sideShade: '#8E1836', top: '#EE6467', topShade: '#A32444', topGlow: '#FFC0B0',
      topArt: mince(pts, { dark: '#C0374A', light: '#F98A82', w: 8 }) + fleck([[-62, cy - 6, 7, 3.6, 10], [-18, cy - 26, 6, 3.2, -14], [36, cy - 14, 7, 3.6, 24], [70, cy + 6, 6, 3.2, -20], [4, cy + 14, 7, 3.4, 0], [-42, cy + 26, 6, 3.2, 14], [44, cy + 28, 5.5, 3, -10]]),
      topOver: line([[-94, cy + 2], [-84, cy - 20], [-56, cy - 34]], 7, { color: '#fff', taper: [0.3, 0.3], opacity: 0.9 }) + shine(-40, cy - 38, 5, 3, -14, 0.9) }));
  }
  const cook = state === 'cooking', burnt = state === 'burnt', cy = -70, F = new Fig({ contour: 3.6 });
  const lace = rim({ cy: -47, rx: 113, ry: 43, n: 26, amp: 8, seed: burnt ? 31 : 24, drop: 3, irr: 1 });
  const lc = cook ? { fill: '#E59A45', shade: '#A64E1E', glow: '#FFDD92' } : burnt ? { fill: '#3A3036', shade: '#120C14', glow: '#7A6A70' } : { fill: '#A3521F', shade: '#451810', glow: '#F09A4A' };
  F.part(C(lace), { ...lc, shadeOp: 0.8, glowOp: 0.8, sx: 1, sy: 3, lx: 3, ly: 3, blur: 2.4, w: 3.4, contour: 2.4 });
  if (cook) {
    const D = disc({ rx: 97, ry: 39, cy, th: 17, n: 15, amp: 4, seed: 8, side: '#A85A3C', sideShade: '#5A231C', top: '#B87358', topShade: '#7A3428', topGlow: '#F2BE96',
      topArt: soft(ellipse(-4, cy - 3, 66, 25).replace(/^(.*)$/, '<path d="$1" fill="#EC6E66"/>'), 7) + mince(spread(20, 5, 0.7, 23).map(([x, y, k]) => [x * 0.86, y * 0.82 + cy, k * 6.3, 0.75 + k * 0.4]), { dark: '#A33F3E', light: '#EE8A78', w: 7.5 }),
      topOver: bead(-52, cy + 10, 8) + bead(-10, cy - 20, 7) + bead(40, cy + 14, 8) + bead(62, cy - 8, 6) + bead(6, cy + 24, 5) + line([[-86, cy + 1], [-76, cy - 17], [-52, cy - 29]], 6.5, { color: '#fff', taper: [0.3, 0.3], opacity: 0.9 }) });
    F.sub(D); F.raw(bubble(-104, -24, 6.5), bubble(-88, -12, 4.2), bubble(-58, -4, 5), bubble(12, -2, 6), bubble(76, -10, 5), bubble(110, -30, 6.5), bubble(97, -16, 4));
    return steam(-46, -112, 58, 1, 0.75) + steam(34, -114, 72, -1, 0.75) + F;
  }
  const M = burnt ? { side: '#2B2229', sideShade: '#0B070D', top: '#40353C', topShade: '#0F0A12', topGlow: '#8D7C84' } : { side: MEAT.dk, sideShade: '#24090F', top: '#7C3619', topShade: '#2A0D0E', topGlow: '#E88A3C' };
  const patches = [[-62, -2, 17, 8, .2], [-22, -22, 20, 7, 0], [30, -10, 22, 9, .1], [68, 6, 14, 7, -.3], [-30, 16, 20, 8, 0], [22, 24, 18, 6, 0], [54, -24, 11, 5, .2], [-72, -20, 9, 4, .4]].map(([x, y, a, b, r]) => [x, y * 0.92 + cy, a, b, r]);
  if (burnt) {
    const ember = [[[-56, -6], [-40, 3, 'c'], [-26, -7, 'c'], [-8, 2]], [[16, -21], [30, -12, 'c'], [24, -2, 'c'], [46, 7, 'c'], [64, 2]], [[-34, 19], [-14, 12, 'c'], [2, 21, 'c'], [20, 17]]];
    F.sub(disc({ rx: 97, ry: 39, cy, th: 17, n: 17, amp: 5, seed: 14, ...M, topArt: crust(patches, '#1A1218') + ember.map(e => { const p = e.map(q => [q[0], q[1] + cy, ...q.slice(2)]); return soft(line(p, 12, { color: '#FF6B3A', opacity: 0.75 }), 3) + line(p, 6.5, { color: '#140C12' }) + line(p, 2.8, { color: '#FF9A4A' }); }).join(''),
      topOver: line([[-79, cy + 1], [-69, cy - 14], [-48, cy - 25]], 6, { color: '#D9CDD4', taper: [0.3, 0.3], opacity: 0.85 }) }));
    const wisp = (pts, w, op) => soft(line(pts, w, { color: '#5C5468', taper: [0.25, 0.1], peak: 0.6, opacity: op }), 2.6) + soft(line(pts.map(p => [p[0] - w * 0.16, p[1] - 2]), w * 0.42, { color: '#B7AFC0', taper: [0.2, 0.05], peak: 0.6, opacity: op }), 2.2);
    return wisp([[-34, cy - 4], [-18, cy - 30], [-44, cy - 62], [-22, cy - 98], [-40, cy - 136]], 25, 0.85) + wisp([[36, cy - 4], [22, cy - 26], [44, cy - 54], [26, cy - 84], [38, cy - 112]], 20, 0.8) + F;
  }
  F.sub(disc({ rx: 97, ry: 39, cy, th: 17, n: 16, amp: 4, seed: 8, ...M, topArt: crust(patches, '#45160F') + patches.map(([x, y, a]) => line([[x - a * 0.5, y - 5], [x, y - 8], [x + a * 0.5, y - 5]], 3.4, { color: '#D9823F', opacity: 0.85 })).join(''),
    topOver: dab(C([[-79, cy + 3], [-74, cy - 11], [-54, cy - 24], [-41, cy - 26], [-49, cy - 18], [-65, cy - 6], [-71, cy + 4]]), '#fff', 0.92) + shine(-28, cy - 29, 7, 3.2, -10, 0.92) + bead(6, cy + 8, 8.5) + bead(46, cy + 17, 7) + bead(-40, cy + 22, 6) + bead(70, cy - 5, 5.5) + bead(14, cy - 23, 5.5),
    sideOver: shine(-58, cy + 38, 8, 2.8, 18, 0.6) }));
  F.raw(shine(-90, -28, 5, 2.4, 40, 0.9), shine(-48, -10, 7, 2.4, 14, 0.9), shine(3, -6, 6, 2.2, 0, 0.85), shine(56, -11, 5, 2.2, -14, 0.7));
  return String(F);
}
