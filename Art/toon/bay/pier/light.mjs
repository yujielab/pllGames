// light.mjs: the light on our own pier, as white masks that the game tints for its three keys (clear morning, golden hour, storm) and lays over the planks of counter.mjs.
// Units of the counter. deck_sun: 0, 0 = on the rope, above the middle of the burger; deck_shade: 0, 0 = on the rope, middle of the plate; deck_pool: its middle.
import * as B from '../paint.mjs';
const { rng, R, C, P, fx, blur, grad, flat, dab, poly, lerp, uid } = B;
const W = '#fff';

// ---------- the sun that falls in under the awning ----------
export const SUN = { left: [[-430, -4], [-268, 610]], right: [[178, -4], [474, 610]] };
const at = (e, t) => [lerp(e[0][0], e[1][0], t), lerp(e[0][1], e[1][1], t)], turn = e => Math.atan2(e[1][1] - e[0][1], e[1][0] - e[0][0]) * 180 / Math.PI;
/** A slab of light with brushed sides: a firm edge that breaks into bristle marks here and there. Nothing of it lies above the rope. */
export function sun() {
  const r = rng(611), { left: l, right: q } = SUN, down = grad([[0, W, 1], [.72, W, 1], [1, W, .8]]), m = uid('ps'), area = 'x="-560" y="-60" width="1200" height="720"';
  let rim = '', cut = '', deep = '';
  for (let i = 0; i < 40; i++) { const e = i % 2 ? q : l, s = i % 2 ? 1 : -1, t = r(), [x, y] = at(e, t); rim += P(flat(x + s * R(r, -30, 5), y, R(r, 130, 280), R(r, 9, 24), turn(e) + R(r, -1.2, 1.2), r, { rag: 1.5, taper: .3 }), W, R(r, .45, .95)); }
  for (let i = 0; i < 22; i++) { const e = i % 2 ? q : l, s = i % 2 ? 1 : -1, t = r(), [x, y] = at(e, t); cut += P(flat(x - s * R(r, 3, 24), y, R(r, 90, 200), R(r, 2.6, 6), turn(e) + R(r, -1.2, 1.2), r, { rag: 1.6, taper: .5 }), '#000', R(r, .25, .6)); }
  for (let i = 0; i < 64; i++) { const t = r(), u = R(r, .06, .94), a = at(l, t), b = at(q, t); deep += P(flat(lerp(a[0], b[0], u), a[1], R(r, 110, 240), R(r, 18, 46), lerp(turn(l), turn(q), u) + R(r, -2, 2), r, { rag: 1.2, taper: .3 }), '#000', R(r, .03, .11)); }
  return `${down.def}<clipPath id="${m}c"><rect x="-560" y="0" width="1200" height="640"/></clipPath><mask id="${m}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#000"/>${blur(P(poly([at(l, 0), at(q, 0), at(q, 1), at(l, 1)]), W), 3.4)}${fx('silkV', rim)}${fx('e2', cut)}${fx('e2', deep)}</mask><g clip-path="url(#${m}c)"><g mask="url(#${m})"><rect ${area} fill="${down.fill}"/></g></g>`;
}
/** Where light turns into shade the boards glow warm: a thin fringe along the right side of the slab. */
export function fringe() {
  const r = rng(641), { right: q } = SUN, m = uid('pf'); let o = '';
  for (let i = 0; i < 34; i++) { const t = (i + r()) / 34, [x, y] = at(q, t); o += P(flat(x + R(r, -7, 9), y, R(r, 90, 190), R(r, 5, 13), turn(q) + R(r, -1, 1), r, { rag: 1.4, taper: .4 }), W, R(r, .3, .7)); }
  return `<clipPath id="${m}"><rect x="100" y="0" width="500" height="620"/></clipPath><g clip-path="url(#${m})">${blur(fx('silkV', o), 2.2)}</g>`;
}

// ---------- the shadow of the awning along the rope ----------
export const SCALLOP = 94;                                                                          // the width of one scallop of awningTop()
/** Scallops lean a little to the right, away from the sun. Darkest under the rope. */
export function shade(x0 = -1300, x1 = 1300) {
  const r = rng(631), pts = []; let x = Math.floor(x0 / SCALLOP) * SCALLOP, i = 0;
  for (; x <= x1; x += SCALLOP, i++) { const s = 4 * Math.sin(i * 1.7), k = SCALLOP; pts.push([x, 47 + s * .4, 'c'], [x + k * .2, 69 + s], [x + k * .54, 80 + s], [x + k * .88, 68 + s]); }
  const d = C([[x0 - 60, -14, 'c'], [x0 - 60, 47, 'c'], ...pts, [x1 + 60, 47, 'c'], [x1 + 60, -14, 'c']]), g = grad([[0, W, 1], [.45, W, .9], [1, W, .8]]); let s = '', o = '';
  for (let k = 0; k < 210; k++) { const X = R(r, x0, x1), y = R(r, 4, 70); s += P(flat(X, y, R(r, 40, 96), R(r, 6, 14), R(r, -4, 4), r, { rag: 1.3 }), '#000', R(r, .05, .16)); }
  for (let k = 0; k < 90; k++) { const X = R(r, x0, x1); o += P(flat(X, R(r, 50, 84), R(r, 26, 60), R(r, 2.4, 5), R(r, -14, 14), r, { rag: 1.4 }), W, R(r, .3, .6)); }
  const m = uid('pd'), area = `x="${x0 - 60}" y="-40" width="${x1 - x0 + 120}" height="160"`;
  return `${g.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#000"/>${fx('e2', blur(P(d, W), 1.7, [x0 - 80, -50, x1 - x0 + 160, 180]))}<g clip-path="url(#none)">${fx('e1', o)}</g>${fx('silkH', s)}</mask><g mask="url(#${m})"><rect x="${x0 - 60}" y="-14" width="${x1 - x0 + 120}" height="104" fill="${g.fill}"/></g>`;
}

// ---------- a pool of lamp light ----------
/** Round and soft, brightest in the middle. The game flattens it on the boards. */
export function pool(r = 126) {
  const q = uid('pl'); return `<radialGradient id="${q}">${Array.from({ length: 13 }, (_, i) => { const t = i / 12; return `<stop offset="${t.toFixed(3)}" stop-color="#fff" stop-opacity="${(Math.pow(1 - t * t, 1.7) * (1 - .28 * t)).toFixed(3)}"/>`; }).join('')}</radialGradient><circle r="${r}" fill="url(#${q})"/>`;
}
/** The shadow that a wall of water throws ahead of itself on the planks: straight above, seven round lobes of foam below, all of them different. 0, 0 = middle of the upper edge. */
export function billow() {
  const wide = [178, 262, 196, 306, 206, 296, 196], notch = [246, 268, 236, 272, 240, 276, 232, 262], fat = [.36, .41, .34, .4, .38, .39, .35]; let x = 820, d = `M-820,0H820V${notch[7]}`;
  for (let i = 6; i >= 0; i--) { const w = wide[i], a = notch[i + 1], b = notch[i], h = w * fat[i] * 1.34, k = i % 2 ? .06 : -.02; d += `C${x + w * .07},${a + h * (1 + k)} ${x - w * 1.07},${b + h * (1 - k)} ${x - w},${b}`; x -= w; }
  return `<path d="${d}Z" fill="#fff"/>`;
}
