// meat.mjs: raw beef texture, shared by the ice box and the griddle. Matches toon/food (mince strands, white flecks).
import { C, cel, Fig, line, dab, shine, rng, scatter, INK } from '../../lib/toon.mjs';
export const TAU = Math.PI * 2;
// lumpy closed rim: n plump lobes, 's' valleys between them unless soft is set
export function rim({ cx = 0, cy = 0, rx, ry, n = 16, amp = 6, seed = 1, irr = .7, tight = false, drop = 0 }) {
  const r = rng(seed), out = [], w = Array.from({ length: n }, () => 1 + (r() - .5) * irr * 1.5), tot = w.reduce((a, b) => a + b); let a = r();
  for (let i = 0; i < n; i++) { const da = w[i] / tot * TAU, h = amp * (.45 + r() * .9), P = (q, k) => { const s = Math.sin(q); return [cx + Math.cos(q) * (rx + k), cy + s * (ry + k * .7) + Math.max(0, s) * drop * (k / amp + .3)]; };
    const v = P(a, -amp * .25 * r()); out.push(tight ? [...v, 's'] : v, P(a + da * .3, h), P(a + da * .72, h * (.8 + r() * .3))); a += da; }
  return out;
}
export function mince(list, { dark = '#B02A40', light = '#F27672', w = 9, hi = true } = {}) {
  return list.map(([x, y, a, l = 1], i) => { const c = Math.cos(a), s = Math.sin(a) * .72, L = 13 * l, b = i % 2 ? 6 : -6, p = [[x - c * L, y - s * L], [x + s * b * .6, y - Math.abs(c) * b], [x + c * L, y + s * L]];
    return line(p.map(q => [q[0] + 1.4, q[1] + 3.2]), w + 2, { color: dark, taper: [.7, .7], opacity: .85 }) + line(p, w, { color: light, taper: [.75, .75] }) + (hi ? line([p[0], p[1]].map(q => [q[0] + 1, q[1] - 2]), w * .32, { color: '#fff', taper: [.4, .2], opacity: .65 }) : ''); }).join('');
}
export const fleck = l => l.map(([x, y, rx, ry = rx * .6, r = 0]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" fill="#FFD9CF"/>`).join('');
// a ball of beef, 180 wide, origin bottom centre. lite = fewer strands for tiny copies
export function meatBall(seed = 6, { lite = false, w = 5.5 } = {}) {
  const cy = -78, F = new Fig({ contour: lite ? 7 : 4 }), d = C(rim({ cy, rx: 85, ry: 76, n: 14, amp: 6, seed, irr: .8 }));
  const pts = scatter({ x: -82, y: cy - 74, w: 164, h: 148, count: lite ? 15 : 42, min: lite ? 36 : 20, seed: seed + 3, inside: (x, y) => (x / 78) ** 2 + ((y - cy) / 68) ** 2 < 1 });
  const fl = scatter({ x: -70, y: cy - 60, w: 140, h: 120, count: lite ? 5 : 8, min: 40, seed: seed + 8, inside: (x, y) => (x / 70) ** 2 + ((y - cy) / 60) ** 2 < 1 });
  F.part(d, { fill: '#E4525A', shade: '#8E1836', shadeOp: .75, glow: '#FFB3A6', glowOp: .75, sx: 22, sy: 24, blur: 13, lx: 12, ly: 12, w,
    detail: mince(pts.map(([x, y, k]) => [x, y, Math.atan2(y - cy, x) + Math.PI / 2 + (k - .5) * 2, (lite ? 1.35 : .75) + k * .5]), { w: lite ? 14 : 9, hi: !lite }) + fleck(fl.map(([x, y, k]) => [x, y, (lite ? 9 : 5.5) + k * 2, undefined, k * 90 - 45])),
    over: dab(C([[-60, cy - 22], [-48, cy - 46], [-28, cy - 58], [-22, cy - 53], [-38, cy - 38], [-47, cy - 17], [-55, cy - 11]]), '#fff', .88) + shine(-8, cy - 62, 7, 4.5, -10, .88) });
  return String(F);
}
