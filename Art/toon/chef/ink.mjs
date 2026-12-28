// toon.mjs with a global ink weight (bold) and a switch for figures that are mirrored afterwards (flipLight), so that every Minnow, big or small, has one line and one light.
import * as T from '../../lib/toon.mjs';
export * from '../../lib/toon.mjs';
export const LW = { k: 1, light: 1 };
export const bold = (k, fn) => { const o = LW.k; LW.k = k; try { return fn(); } finally { LW.k = o; } };
export const flipLight = fn => { const o = LW.light; LW.light = -o; try { return fn(); } finally { LW.light = o; } };
export const cel = (d, o = {}) => T.cel(d, { ...o, sx: (o.sx ?? 16) * LW.light, lx: (o.lx ?? 12) * LW.light, w: (o.w ?? 5.5) * LW.k });
export class Fig extends T.Fig {
  constructor({ contour = 4.5, dx = 1.6, dy = 2.4, ...r } = {}) { super({ contour: contour * LW.k, dx: dx * LW.k * LW.light, dy: dy * LW.k, ...r }); }
  edge(d, w) { return super.edge(d, w === undefined ? this.contour : w * LW.k); }
  part(d, o = {}) { if (o.contour !== 0) this.edge(d, o.contour); this.body.push(cel(d, o)); return this; }
}
export const line = (p, w = 5, o = {}) => T.line(p, w * (!o.color || o.color === T.INK ? LW.k : 1 + (LW.k - 1) * .5), o);
export const sw = w => +(w * LW.k).toFixed(2);
// put a figure drawn at scale s on F, with ink that ends up `u` times the standard weight
export const put = (F, u, fn, { x = 0, y = 0, rot = 0, s = 1, flip = 1, sy = 1 } = {}) => F.sub(flip < 0 ? flipLight(() => bold(u / s, fn)) : bold(u / s, fn), { x, y, rot, sx: s * flip, sy: s * sy });
export const turn = (F, fig, px, py, rot, dx = 0, dy = 0) => { const a = rot * Math.PI / 180; return F.sub(fig, { x: dx + px - px * Math.cos(a) + py * Math.sin(a), y: dy + py - px * Math.sin(a) - py * Math.cos(a), rot }); };
export const rotp = ([x, y, ...r], deg, px = 0, py = 0) => { const a = deg * Math.PI / 180, c = Math.cos(a), s = Math.sin(a); return [px + (x - px) * c - (y - py) * s, py + (x - px) * s + (y - py) * c, ...r]; };
