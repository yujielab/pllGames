// toon.mjs with one global ink weight, so that heads, hands and bodies drawn at different scales end up with the same line.
// bold(k, fn) runs fn with every ink line k times as heavy.
import * as T from '../../lib/toon.mjs';
export * from '../../lib/toon.mjs';
export const LW = { k: 1 };
export const bold = (k, fn) => { const o = LW.k; LW.k = k; try { return fn(); } finally { LW.k = o; } };
export const cel = (d, o = {}) => T.cel(d, { ...o, w: (o.w ?? 5.5) * LW.k });
export class Fig extends T.Fig {
  constructor({ contour = 4.5, dx = 1.6, dy = 2.4, ...r } = {}) { super({ contour: contour * LW.k, dx: dx * LW.k, dy: dy * LW.k, ...r }); }
  edge(d, w) { return super.edge(d, w === undefined ? this.contour : w * LW.k); }
  part(d, o = {}) { if (o.contour !== 0) this.edge(d, o.contour); this.body.push(cel(d, o)); return this; }
}
export const line = (p, w = 5, o = {}) => T.line(p, w * (!o.color || o.color === T.INK ? LW.k : 1 + (LW.k - 1) * .6), o);
export const eye = (x, y, w, h, o = {}) => T.eye(x, y, w, h, { ...o, line: (o.line ?? 4.5) * LW.k });
export const sw = w => +(w * LW.k).toFixed(2);
// put a figure drawn at scale s on F, with ink that ends up `u` times the standard weight
export const put = (F, u, fn, { x = 0, y = 0, rot = 0, s = 1, flip = 1 } = {}) => F.sub(bold(u / s, fn), { x, y, rot, sx: s * flip, sy: s });
export const turn = (F, fig, px, py, rot) => { const a = rot * Math.PI / 180; return F.sub(fig, { x: px - px * Math.cos(a) + py * Math.sin(a), y: py - px * Math.sin(a) - py * Math.cos(a), rot }); };
