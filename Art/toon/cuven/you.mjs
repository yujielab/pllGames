// YOU! A hand that points at the player. All four cooks use it when they laugh at him (gloat).
// Contract as in lib/hands.mjs: (0, 0) = the middle of the fingertip, the hand lies behind it to the upper right, fig.wrist = where the arm ends (behind the cuff). wag -1 .. 1 swings the finger. k = ink, light = -1 for a mirrored hand.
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
// Seen from the side: a straight finger that swells towards us, two rolled fingers below it, the thumb locks them (no thumb in the air, that would be a pistol).
// turn = degrees the whole hand is turned about the fingertip (the light stays where it is): 0 points to the lower left, 30 degrees below the horizon; -20 steeper down, 20 almost level. Mirrored (flip -1, light -1) for somebody who looks to the right.
// bend = degrees the wrist is bent towards the rolled fingers: 78: the arm comes from the side; 110: straight from below, the hand hangs over it
export function you({ wag = 0, turn = 0, bend = 78, k, light } = {}) {
  const h = kit({ k, light }), F = h.F, L = h.light, R = about(turn - 30, 0, 0), swing = about(wag * 11, 108, -14), far = Math.max(0, bend - 78) * 1.25, cuff = p => about(bend, 156, 20)(p).map(([x, y, ...r]) => [x + Math.cos(bend * D) * far, y + Math.sin(bend * D) * far, ...r]), heel = about(bend * .5, 150, 16);
  const band = () => h.part(tube(R(cuff(bend > 90 ? [[178, -22, 13.5], [185, 12, 16], [180, 47, 13.5]] : [[174, -14, 13.5], [187, 12, 16.5], [178, 46, 14]])), { cap0: .95, cap1: .95 }).d, { sx: 5, sy: 7, blur: 4, w: 4.8 });      // cuff: behind the hand, or, when the hand hangs over, a band in front of the wrist
  if (bend <= 90) band();
  const f = tube(R([[128, -18, 19.5], ...swing([[92, -18, 20.5], [46, -10, 22.5], [0, 0, 25.5]])])), dark = soft(`<path d="${f.d}" transform="translate(${5 * L} 13)" fill="#5C6FA8" opacity=".62"/>`, 5);
  h.fused([R([[92, -18], [110, -41], [146, -43], ...heel([[172, -30], [183, 8], [172, 46]]), [146, 72], [110, 62], [90, 30]])], { over: dark });
  // two fingers rolled in, one under the other
  for (const q of [[[156, 58, 15], [128, 63, 18.5], [100, 58, 18]], [[150, 26, 16], [118, 27, 20.5], [84, 24, 20]]]) { const t = tube(R(q)), [b] = R([q[0]]); h.part(t.d, { sx: 5, sy: 8, blur: 4.5, w: 4.8, ink: tail(t, 7, 7), over: dark + fade(b[0], b[1], 15, 14) }); }
  if (bend > 90) band();
  // the thumb lies across them
  const th = tube(R([[162, -10, 17], [147, 14, 18], [118, 40, 18.5]])), [r] = R([[162, -10]]); h.part(th.d, { sx: 4, sy: 6, blur: 4, w: 4.8, ink: tail(th, 8, 8), over: fade(r[0], r[1], 21, 18) });
  // the finger
  const [m] = R([[132, -18]]), tip = R(swing([[0, 0]]))[0]; h.part(f.d, { sx: 7, sy: 11, blur: 7, shadeOp: .68, w: 5.4, contour: 4.4, ink: tail(f, 6, 6), over: fade(m[0], m[1], 20, 19, 5) + shine(tip[0] - 8 * L, tip[1] - 9, 9, 5.5, -40, 1) });
  for (const [t, a, b] of [[.56, 0, 6], [.64, 1, 5]]) F.raw(h.line(f.cross(t, -7).slice(a, b), 4.6, { taper: [.12, .3] }));              // the joint
  const [w, u] = R(cuff([[178, 8], [240, 8]]));
  F.wrist = [w[0], w[1], 60 + turn];
  F.back = [w[0] + (u[0] - w[0]) * .6, w[1] + (u[1] - w[1]) * .6];                                                                         // a point the arm has to pass before it enters the cuff
  return F;
}
// the last two points of the arm (before the cuff, in the cuff) when the middle of the fingertip lies at `tip`; s = size, side -1 = mirrored, body = { x, y, rot } of the torso the arm is drawn in.
// It is a right hand seen from the side of the thumb, so it belongs to the arm on the LEFT of the picture; mirrored to the one on the right.
export const wristOf = (tip, s, side, o, { x = 0, y = 0, rot = 0 } = {}) => { const F = you(o), c = Math.cos(rot * D), n = Math.sin(rot * D); return [F.back, F.wrist].map(([u, v]) => { const p = tip[0] + side * u * s - x, q = tip[1] + v * s - y; return [p * c + q * n, q * c - p * n]; }); };
export default () => T.svg(1300, 420, '<rect width="1300" height="420" fill="#5A3826"/>', [[you(), 1, 1], [you({ wag: 1 }), 1, 1], [you({ turn: -20 }), 1, 1], [you({ wag: -1, light: -1 }), 1, -1], [you(), .42, 1]].map(([f, s, d], i) => `<g transform="translate(${[60, 330, 600, 1080, 1130][i]} ${i === 4 ? 200 : 290}) scale(${s * d} ${s})">${f}</g>`).join(''));
