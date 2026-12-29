// keys.mjs: things under the finger: wooden keys of the number pad, the box for a digit, the red clock without its halo.
import { INK, K, cel, Fig, line, ellipse, rrect, uid, WOOD, S } from '../duelhud/parts.mjs';
import { lifebuoy } from '../duelhud/pieces.mjs';
const disc = (r, y, seed) => K.blob({ cx: 0, cy: y, rx: r, n: 16, jitter: .012, seed });
const LOOK = {
  up: { rim: { ...S(WOOD, 1.1) }, face: { fill: '#FFF1D2', shade: '#DDB27A', glow: '#FFFFFF' }, vein: '#A9683A' },
  down: { rim: { ...S(WOOD, 1), fill: '#C98A5A', shade: '#8E5030', glow: '#E5B483' }, face: { fill: '#F2DCB0', shade: '#B98C56', glow: '#FFF6E0' }, vein: '#8E5030' },
  off: { rim: { ...S(WOOD, 1), fill: '#DDBF8C', shade: '#B8925C', glow: '#EBD5AC' }, face: { fill: '#EBD3A2', shade: '#CFAE74', glow: '#F4E4C0' }, vein: '#B8925C' },
};
/** Round wooden key, 109 across: up = stands 7 high, down = pushed in (the light comes from above, so the upper rim throws its shade on the face), off = pushed in and the colour of sand, opaque. Origin = middle; face at -4, pushed in at +4. */
export function key(state = 'up') {
  const up = state === 'up', o = up ? -4 : 4, r = 49, l = LOOK[state], F = new Fig({ contour: up ? 3.4 : 2.6, dx: up ? 1.4 : .6, dy: up ? 2.2 : .9 }), id = uid('ky');
  if (up) F.part(disc(r, 4, 4), { fill: '#B57043', shade: '#6E3C28', sx: 4, sy: 2, blur: 2, w: 4.6 });
  F.part(disc(r, o, 4), { ...l.rim, blur: 3, w: 4.6, detail: [[-45, -13, -41, 7], [43.500, -17, 45, 6], [-22, -43.500, -7, -47], [17, 45, 31, 38]].map(([a, b, c, d]) => line([[a, b + o], [(a + c) / 2 - 1, (b + d) / 2 + o - 1], [c, d + o]], 2.6, { color: l.vein })).join('') });
  F.raw(cel(ellipse(0, o, r - 9.500), up ? { ...l.face, shadeOp: .7, sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: 3.6 } : { ...l.face, shadeOp: .8, glowOp: .8, sx: -4, sy: -5, lx: -4, ly: -4, blur: 3, w: 0 }));
  if (!up) F.raw(`<clipPath id="${id}"><path d="${ellipse(0, o, r - 9.500)}"/></clipPath><g clip-path="url(#${id})"><path d="M-60 -60H60V60H-60ZM${-34} ${o + 6}A39 39 0 1 0 ${44} ${o + 6}A39 39 0 1 0 ${-34} ${o + 6}Z" fill="${l.face.shade}" fill-rule="evenodd"/></g><path d="${ellipse(0, o, r - 9.500)}" fill="none" stroke="${INK}" stroke-width="3.600"/>`);
  else F.raw(line([[-30, o - 14], [-23, o - 25], [-11, o - 32]], 5.6, { color: '#fff', taper: [.5, .4] }));
  return F.toString();
}
/** The clock of the last thirty seconds: as before, without the blurred halo. */
export const buoyRed = () => String(lifebuoy({ urgent: true })).replace(/^(<filter[^]*?<\/g>)+/, '');
/** Box for one digit: base 92 x 114. on = the digit comes here next: frame of gold, larger by 4 on every side, no halo (the paper sun may turn behind it). */
export function field(on = false) {
  const w = on ? 98 : 92, h = on ? 120 : 114, i = on ? 11 : 9, d = rrect(-w / 2, -h / 2, w, h, 16), inn = rrect(-w / 2 + i, -h / 2 + i, w - 2 * i, h - 2 * i, 8);
  return new Fig({ contour: 3.4, dx: 1.5, dy: 2.4 }).part(d, on ? { fill: '#FFC93C', shade: '#D07A12', glow: '#FFF3B0', sx: 4, sy: 5, lx: 4, ly: 4, blur: 2.5, w: 4.4 } : { fill: '#EBCB96', shade: '#B07A44', glow: '#FFF0D0', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 4.4 }) + cel(inn, { fill: on ? '#FFFFFF' : '#FFF8E6', shade: on ? '#F3CF85' : '#DDB680', shadeOp: .8, sx: -4, sy: -5, blur: 1.5, w: 3.2 }) + `<path d="M-20 33H20" stroke="${on ? '#FF6B57' : '#DDB680'}" stroke-width="6" stroke-linecap="round"/>`;
}
