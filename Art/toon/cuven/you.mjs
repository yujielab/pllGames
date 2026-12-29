// YOU! A hand that points straight at the player. The long finger of the first version read as a forearm at real size; here the finger is a big ball in front, the fist right behind it, the thumb locks the curled fingers.
// Contract as in lib/hands.mjs: (0, 0) = the fingertip, the hand lies behind it to the upper right, fig.wrist = where the arm ends (the arm comes out from behind the fist). wag -1 .. 1 swings the finger. k = ink, light = -1 for a mirrored hand.
import * as T from '../../lib/toon.mjs';
import { GLOVE, union } from '../../lib/hands.mjs';
const { INK, C, tube, poly, sample, shine, soft } = T, D = Math.PI / 180;
const kit = ({ k = 1, light = 1 } = {}) => {
  const cel = (d, o = {}) => T.cel(d, { ...GLOVE, ...o, sx: (o.sx ?? GLOVE.sx) * light, lx: (o.lx ?? 6) * light, w: (o.w ?? 5) * k }), F = new T.Fig({ contour: 3.6 * k, dx: 1.6 * k * light, dy: 2.4 * k });
  return { F, k, light, line: (p, w = 5, o = {}) => T.line(p, w * k, o), part(d, o = {}) { if (o.contour !== 0) F.edge(d, (o.contour ?? 3.6) * k); F.raw(cel(d, o)); },
    fused(shapes, o = {}, w = 5) { const d = union(...shapes); F.edge(d, (w * .5 + 3.4) * k); F.raw(`<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${(w * 2 - 1) * k}" stroke-linejoin="round"/>`, cel(d, { ...o, w: 0 })); } };
};
const about = (a, px, py) => p => { const c = Math.cos(a * D), s = Math.sin(a * D); return p.map(([x, y, ...r]) => [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c, ...r]); };
const pts = d => d.slice(1, -1).split('L').map(q => q.split(',').map(Number)), tail = (t, a, b = a) => { const p = pts(t.d).slice(0, -17); return poly(p.slice(a, p.length - b), false); };
const fade = (x, y, rx, ry, sd = 4) => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="${GLOVE.fill}"/>`, sd);
// turn = degrees the whole hand is turned about the fingertip (the light stays where it is): 0 points to the lower left, -32 almost straight down at somebody who stands below, 20 more to the side
export function you({ wag = 0, turn = 0, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, L = h.light, R = about(turn, 0, 0), [T0, B] = R(about(wag * 12, 80, -48)([[0, 0], [72, -44]])), mid = u => [T0[0] + (B[0] - T0[0]) * u, T0[1] + (B[1] - T0[1]) * u];
  h.part(tube(R([[98, -124, 13.5], [134, -108, 16], [152, -70, 13.5]]), { cap0: .95, cap1: .95 }).d);                                     // cuff
  const f = tube([[...mid(1.12), 28.5], [...mid(.75), 34.5], [...mid(.36), 39.5], [...T0, 42.5]]), dark = soft(`<path d="${f.d}" transform="translate(${8 * L} 13)" fill="#5C6FA8" opacity=".6"/>`, 6);
  h.fused([R([[44, -70], [66, -104], [102, -112], [132, -92], [146, -54], [144, -10], [130, 30], [92, 44], [60, 30], [44, -16]])], { over: dark });
  // the thumb rests on the side of the finger
  const th = tube(R([[118, -80, 17], [84, -92, 18.5], [48, -76, 18]])), [r] = R([[120, -76]]); h.part(th.d, { sx: 4, sy: 6, blur: 4, w: 4.8, ink: tail(th, 9, 9), over: fade(r[0], r[1], 24, 20) });
  // the other two are rolled in, one on top of the other
  for (const q of [[[134, 22, 17], [102, 34, 19.5], [62, 34, 18]], [[142, -18, 19], [106, -4, 22.5], [58, 0, 21]]]) h.part(tube(R(q)).d, { sx: 5, sy: 8, blur: 4.5, w: 4.8, over: dark });
  // the finger comes at us
  const arc = (t, a, b) => h.line(f.cross(t, -11).slice(a, b).filter((_, i) => i % 2 === 0), 5, { taper: [.12, .12] }), m = mid(1.16);
  h.part(f.d, { sx: 12, sy: 14, blur: 9, shadeOp: .68, w: 5.8, contour: 4.6, ink: tail(f, 0, 5), over: fade(m[0], m[1], 21, 20, 5) + shine(T0[0] - 14 * L, T0[1] - 16, 13, 8.5, -40, 1) });
  F.raw(arc(.24, 3, 11), arc(.37, 4, 10));
  const [w] = R([[128, -92]]);
  F.wrist = [w[0], w[1], 58 + turn];
  return F;
}
export default () => T.svg(1300, 420, '<rect width="1300" height="420" fill="#8A5A3A"/>', [[you(), 1], [you({ wag: 1 }), 1], [you({ turn: -34 }), 1], [you({ turn: -34, wag: 1 }), 1], [you({ turn: -34 }), .45]].map(([f, s], i) => `<g transform="translate(${[80, 330, 610, 850, 1100][i]} 290) scale(${s})">${f}</g>`).join(''));
