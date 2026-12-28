// layers.mjs: the backgrounds of title, room and result as sheets at different depths, for Stage/Backdrop.swift, and what the air is made of: beams, birds, glints, dust.
// Everything is drawn in the coordinates of the 1536 x 1080 frame (plate x -407 .. 1943).
import * as B from './title/paint.mjs'; import * as S from './title/sea.mjs'; import { shop } from './title/shop.mjs'; import { deck, edge, posts } from './title/deck.mjs';
import * as F from '../toon/faceoff/bg.mjs'; import * as Q from '../toon/faceoff/brush.mjs';
import { at } from '../lib/toon.mjs'; import { grained } from './grain.mjs';
const { fx, glow, rng, R, P, C, poly, blur } = B, put = (x, b) => `<g transform="translate(${x} 0)">${b}</g>`, X0 = -407, W = 2350;

export const titleSky = () => B.defs() + put(-407, S.sky()) + put(-159, S.sun() + S.banks() + S.wisps()) + put(-407, S.sea()) + glow(300, 100, 1000, 640, '#FFF3CC', .2) + B.paper(X0, 0, W, 1080);
export const titleShore = () => B.defs() + grained(B, `<clipPath id="ts"><rect x="${X0}" y="0" width="${W}" height="566"/></clipPath><g clip-path="url(#ts)">${put(-159, S.shore())}</g>`);
export const titleCloud = i => B.defs() + S.oneCloud([0, 2, 3][i]);
export const titleShop = () => B.defs() + grained(B, at(-226, 268, 0, .60, shop()));
const RAIL = [[-330, 690, 2], [-90, 696, -2], [150, 688, 2], [420, 694, -3], [690, 688, 2], [960, 696, 3], [1230, 688, -2], [1490, 694, 2], [1760, 690, -2]];
export const titlePier = () => B.defs() + grained(B, fx('e1', posts(RAIL)) + fx('e1', deck()) + fx('e1', edge()) + `<rect x="${X0}" y="800" width="${W}" height="262" fill="#FFE9C7" opacity=".16"/>`);

export const roomSky = () => Q.defs() + put(X0, F.sky() + F.haze() + F.sun() + `<rect x="0" y="656" width="${W}" height="424" fill="#3C96A8"/>` + Q.paper(0, 0, W, 1080));
// the hills at both sides stand in the water as a soft purple reflection
export const roomSea = () => Q.defs() + grained(Q, put(X0, `<clipPath id="rs"><rect x="0" y="${F.HZ}" width="${W}" height="430"/></clipPath>` + F.hills() + F.sea() + `<g style="mix-blend-mode:multiply" clip-path="url(#rs)">${F.shades() + glow(120, F.HZ, 1000, 74, '#8E72A6', .95) + glow(2230, F.HZ, 1000, 74, '#8E72A6', .95)}</g>`));
export const roomPiers = () => Q.defs() + grained(Q, put(X0, F.piers()));
export const roomBarrel = () => Q.defs() + grained(Q, put(X0, F.barrel(false)));
export const roomCloud = i => Q.defs() + F.oneCloud(i);

/** A shaft of light, 0, 0 = where it comes in, 1000 long, wider below, soft all around. White, to be tinted. */
export function beam() {
  const m = B.uid('bm'), g = B.grad([[0, '#fff', 0], [.08, '#fff', .9], [.4, '#fff', .55], [1, '#fff', 0]]);
  return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-300" y="-20" width="600" height="1060">${blur(P(poly([[-34, -40], [34, -40], [178, 1040], [-178, 1040]]), '#fff'), 26, [-320, -120, 640, 1240])}</mask><g mask="url(#${m})">${g.def}<rect x="-300" y="0" width="600" height="1000" fill="${g.fill}"/></g>`;
}
/** Light that the water throws on a wall: a net of soft, bright lines. Two of them that slide over each other look like moving water. */
export function caustics() {
  const r = rng(23), N = 8, M = 5, w = 1200, h = 640, q = []; let o = '';
  for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) q.push([(i + (j % 2) * .5 + R(r, -.3, .3)) * w / N, (j + R(r, -.28, .28)) * h / M]);
  const at = (i, j) => q[j * (N + 1) + i];
  const arc = (a, b, s) => { const mx = (a[0] + b[0]) / 2 + (b[1] - a[1]) * s, my = (a[1] + b[1]) / 2 - (b[0] - a[0]) * s; return `M${a[0].toFixed(1)} ${a[1].toFixed(1)}Q${mx.toFixed(1)} ${my.toFixed(1)} ${b[0].toFixed(1)} ${b[1].toFixed(1)}`; };
  let d = ''; for (let j = 0; j <= M; j++) for (let i = 0; i <= N; i++) { const a = at(i, j); if (i < N) d += arc(a, at(i + 1, j), R(r, -.22, .22)); if (j < M) { d += arc(a, at(i, j + 1), R(r, -.22, .22)); const k = i + (j % 2 ? 1 : -1); if (k >= 0 && k <= N && r() < .75) d += arc(a, at(k, j + 1), R(r, -.2, .2)); } }
  const line = (sw, sd, op) => blur(`<path d="${d}" fill="none" stroke="#fff" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round" opacity="${op}"/>`, sd, [-80, -80, w + 160, h + 160]);
  o = line(20, 9, .5) + line(7, 3, .8);
  // melts away at all sides
  const m = B.uid('ca'); return `<radialGradient id="${m}g" cx=".5" cy=".5" r=".5"><stop offset=".35" stop-color="#fff"/><stop offset="1" stop-color="#000"/></radialGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="0" y="0" width="${w}" height="${h}"><rect width="${w}" height="${h}" fill="url(#${m}g)"/></mask><g mask="url(#${m})">${o}</g>`;
}
/** A speck of dust in the light. */
export const mote = () => `<radialGradient id="mo"><stop offset="0" stop-color="#fff"/><stop offset=".35" stop-color="#fff" stop-opacity=".75"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient><circle r="12" fill="url(#mo)"/>`;
