// light.mjs: the light on our own pier, as white masks that the game tints for its three keys (clear morning, golden hour, storm) and lays over the planks of counter.mjs.
// Units of the counter. deck_sun: 0, 0 = on the rope, above the middle of the burger; deck_shade: 0, 0 = on the rope, middle of the plate; deck_pool: its middle.
import * as B from '../paint.mjs';
import { tube } from '../../../lib/toon.mjs';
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
/** The shadow that the breaking crest throws ahead of itself on the planks: its own outline with claws of foam and drops in front, darkest at the rope, brushed out towards the edge. 0, 0 = middle of the upper edge.
 *  The game stretches it downwards about 1.6 times as much as sideways, so claws and drops are drawn that much lower than they look. */
export function billow() {
  const r = rng(77), Q = 1.6, m = uid('bw'), area = 'x="-840" y="-20" width="1680" height="460"', X = Array.from({ length: 169 }, (_, i) => -840 + i * 10);
  // the edge of the lip hangs in round bellies, none like the other: [where two of them meet, how low they meet, how deep the belly to the right of it hangs, where the belly is lowest]
  const B = [[-930, 262, 40, .55], [-706, 250, 62, .4], [-404, 272, 30, .62], [-236, 256, 66, .5], [96, 246, 44, .66], [306, 270, 60, .38], [634, 252, 44, .58], [872, 262, 40, .5], [1000, 262, 0, .5]];
  const lip = x => { let i = 0; while (i < B.length - 2 && x > B[i + 1][0]) i++; const [x0, a, q, c] = B[i], [x1, b] = B[i + 1], t = Math.min(1, Math.max(0, (x - x0) / (x1 - x0))), u = t < c ? .5 * t / c : .5 + .5 * (t - c) / (1 - c); return lerp(a, b, t) + q * Math.pow(Math.sin(Math.PI * u), .8) + 6 * Math.sin(x * .037) + 3 * Math.sin(x * .091 + 1); };
  const slope = x => (lip(x + 14) - lip(x - 14)) * Q / 28;
  // a claw of foam: thick at the root, bent like a hook, with a round tip
  const claw = (x, y, a, l, w, bend) => { const S = []; let px = x, py = y * Q, q = a * Math.PI / 180; for (let i = 0; i <= 6; i++) { S.push([px, py, w * [2.1, 1.5, 1.12, .94, .84, .78, .7][i]]); px += Math.cos(q) * l / 6; py += Math.sin(q) * l / 6; q += bend * (.5 + i * .34) * Math.PI / 180; } return [tube(S, { cap1: 1 }).d, S[6]]; };
  let claws = '', dr = ''; const drop = (x, y, a, b) => { dr += `<ellipse cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" rx="${a.toFixed(1)}" ry="${b.toFixed(1)}" transform="rotate(${R(r, -30, 30).toFixed(0)} ${x.toFixed(1)} ${y.toFixed(1)})"/>`; };
  for (let i = 0; i < B.length - 1; i++) { const [x0, , q] = B[i], x1 = B[i + 1][0], side = i % 2 ? 1 : -1, n = Math.round((x1 - x0) / 50);
    for (let k = 0; k < n; k++) { const t = (k + .5 + R(r, -.2, .2)) / n, x = x0 + (x1 - x0) * t; if (Math.abs(x) > 806) continue; const mid = Math.sin(Math.PI * t), big = [.62, 1, .5, .84, .42][(k + i * 2) % 5], l = (30 + 84 * mid) * big * R(r, .9, 1.15) + 14, w = (9 + 6.5 * mid) * (.6 + .46 * big), nrm = 90 + Math.atan(slope(x)) * 180 / Math.PI * .8, [d, e] = claw(x, lip(x) - 9, nrm - side * 10, l, w, side * R(r, 9, 15)); claws += `<path d="${d}"/>`;
      if (big > .55 && r() < .8) { const c = Math.cos(nrm * Math.PI / 180), v = Math.sin(nrm * Math.PI / 180), g = R(r, 24, 40); drop(e[0] + c * g, e[1] + v * g, w * R(r, .5, .72), w * R(r, .55, .85)); if (r() < .5) drop(e[0] + c * g * 1.9 + R(r, -16, 16), e[1] + v * g * 1.9, w * R(r, .24, .4), w * R(r, .26, .44)); } } }
  const rim = poly([[-900, -40], ...X.map(x => [x, lip(x)]), [900, -40]]), core = poly([[-900, -40], ...X.map(x => [x, lip(x) - 30 - 9 * Math.sin(x * .021 + 2) - 5 * Math.sin(x * .058)]), [900, -40]]);
  // brushed out: strokes along the edge carry the dark into the thin rim and the thin rim into the dark, and light comes through the water higher up
  let on = '', off = '', thin = ''; const along = (x, up, l, w) => P(flat(x, lip(x) - up, l, w, Math.max(-15, Math.min(15, Math.atan(slope(x) / Q) * 180 / Math.PI)) + R(r, -3, 3), r, { rag: 1.6, taper: .5 }), '#fff', 1);
  for (let i = 0; i < 90; i++) on += along(R(r, -830, 830), R(r, 14, 30), R(r, 44, 110), R(r, 4, 10));
  for (let i = 0; i < 80; i++) off += along(R(r, -830, 830), R(r, 34, 62), R(r, 40, 120), R(r, 3, 8));
  for (let i = 0; i < 40; i++) thin += along(R(r, -820, 820), R(r, 70, 165), R(r, 90, 200), R(r, 6, 13));
  const deep = grad([[0, W, 1], [.45, W, .94], [.8, W, .84], [1, W, .74]], 0, 0, 0, 400, true), dark = (body, q) => `<g opacity="${q}" style="filter:brightness(0)">${body}</g>`;
  return `${deep.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${area}><rect ${area} fill="#000"/><g opacity=".6">${fx('e1', P(rim, W) + `<g fill="#fff" transform="scale(1 ${1 / Q})">${claws}${dr}</g>`)}</g>${fx('e1', P(core, W))}<g opacity=".8">${fx('silkH', on)}</g>${dark(fx('silkH', off), .34)}${dark(fx('silkH', thin), .13)}</mask><g mask="url(#${m})"><rect x="-822" y="0" width="1644" height="420" fill="${deep.fill}"/></g>`;
}
