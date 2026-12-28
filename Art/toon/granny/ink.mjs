// The ink of toon/rivals/ink.mjs (one global line weight) on the toolkit of toon/result/toon.mjs (light that can be mirrored).
// bold(k, fn): every ink line k times as heavy. flipLight(fn): light from the upper RIGHT, for figures that are mirrored afterwards.
import * as T from '../result/toon.mjs';
export * from '../result/toon.mjs';
export const LW = { k: 1 };
export const bold = (k, fn) => { const o = LW.k; LW.k = k; try { return fn(); } finally { LW.k = o; } };
export const cel = (d, o = {}) => T.cel(d, { ...o, w: (o.w ?? 5.5) * LW.k });
export class Fig extends T.Fig {
  constructor({ contour = 4.5, dx = 1.6, dy = 2.4, ...r } = {}) { super({ contour: contour * LW.k, dx: dx * LW.k, dy: dy * LW.k, ...r }); }
  edge(d, w) { return super.edge(d, w === undefined ? this.contour : w * LW.k); }
  part(d, o = {}) { if (o.contour !== 0) this.edge(d, o.contour); this.body.push(cel(d, o)); return this; }
}
export const line = (p, w = 5, o = {}) => T.line(p, w * (!o.color || o.color === T.INK ? LW.k : 1 + (LW.k - 1) * .6), o);
export const sw = w => +(w * LW.k).toFixed(2);
// put a figure drawn at scale s on F, with ink that ends up `u` times the standard weight; a mirrored piece gets mirrored light, so that it is right again on F
export const put = (F, u, fn, { x = 0, y = 0, rot = 0, s = 1, flip = 1, sq = 1 } = {}) => F.sub(flip < 0 ? T.flipLight(() => bold(u / s, fn)) : bold(u / s, fn), { x, y, rot, sx: s * flip / sq, sy: s * sq });
