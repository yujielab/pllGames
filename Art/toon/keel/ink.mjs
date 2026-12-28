// Line and paint for all new pictures of Captain Keel: the toolkit with flipLight() (light for mirrored figures) and bold() (ink weight for things drawn at another scale) in one place.
import * as T from '../result/toon.mjs';
import * as R from '../rivals/ink.mjs';
export * from '../result/toon.mjs';
export const LW = { k: 1 };
// bold(k, fn): every ink line inside fn is k times as heavy. Works for the parts of the window figures (rivals/) too.
export const bold = (k, fn) => { const o = LW.k; LW.k = k; try { return R.bold(k, fn); } finally { LW.k = o; } };
export const sw = w => +(w * LW.k).toFixed(2);
export const cel = (d, o = {}) => T.cel(d, { ...o, w: (o.w ?? 5.5) * LW.k });
export class Fig extends T.Fig {
  constructor({ contour = 4.5, dx = 1.6, dy = 2.4, ...r } = {}) { super({ contour: contour * LW.k, dx: dx * LW.k, dy: dy * LW.k, ...r }); }
  edge(d, w) { return super.edge(d, w === undefined ? this.contour : w * LW.k); }
  part(d, o = {}) { if (o.contour !== 0) this.edge(d, o.contour); this.body.push(cel(d, o)); return this; }
}
export const line = (p, w = 5, o = {}) => T.line(p, w * (!o.color || o.color === T.INK ? LW.k : 1 + (LW.k - 1) * .6), o);
// put a figure drawn at scale s on F, with ink that ends up u times the standard weight
export const put = (F, u, fn, { x = 0, y = 0, rot = 0, s = 1, flip = 1 } = {}) => F.sub(bold(u / s, fn), { x, y, rot, sx: s * flip, sy: s });
