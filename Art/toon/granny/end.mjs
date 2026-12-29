// Granny Swell at the end of a knock-out, big in the corner in front of the camera. Same origin and units as the shop window (0,0 = middle of the sill, she looks to the LEFT); the line of foam lies at about y -52. The camera cuts everything beyond x 196 and below y -34 (Match/Director/Victor.swift).
// sunkGranny(0): she has lost and could not care less: she waters the flowers of her cap.  sunkGranny(1): hic. Everybody looks at us, the goldfish in her goggles and the starfish on the spatula too.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, sw, at, put, bold, uid, sample, rng } from './ink.mjs';
import { head, capFig, granEye, lashes, lensPath, G, SKIN, SKIN_S, FOAM, YEL, CORAL, NAVY, SIL, SIL_S, SWIRL } from './head.mjs';
import { arm } from './body.mjs';
import { U, trunk, cape, swish, crownAt } from './window.mjs';
import { spatula, fish, drop } from './props.mjs';
import * as H from '../../lib/hands.mjs';
const TOP = -52;                                                  // the surface of the water
// ---------- hair without a cap: glued to the skull by the water, one hair stands up in protest ----------
function wetHair(S, n) {
  const h = { fill: '#D3D9F1', shade: '#7C87C4', glow: '#fff', sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: 4.6 };      // wet hair is darker than dry brows
  const a = n ? tube([[6, -128, 9], [10, -166, 7.5], [2, -204, 6.5], [16, -236, 3]]) : tube([[6, -128, 9], [20, -160, 8], [50, -172, 7], [72, -152, 6], [60, -136, 3]]);
  S.part(a.d, h);
  S.part(C([[-117, -58, 's'], [-112, -92], [-82, -128], [-34, -148], [20, -147], [74, -128], [110, -88], [120, -52, 's'], [92, -92], [50, -112], [6, -117], [-46, -113], [-88, -92]]), { ...h, fill: '#B7C0E4', shade: '#6F7ABB' });
  // the locks, from the back to the front: every one ends in a wet tip
  for (const [p, hook] of [[[[92, -84, 9], [112, -40, 15], [117, 14, 13], [115, 56, 8]], -8], [[[-92, -84, 9], [-114, -44, 13], [-120, 2, 12], [-116, 36, 7]], 8], [[[20, -140, 9], [74, -122, 15], [114, -76, 15], [130, -20, 13], [132, 26, 8]], 12], [[[-14, -141, 9], [-72, -124, 15], [-114, -78, 15], [-131, -26, 13], [-134, 14, 8]], -12], [[[14, -139, 9], [54, -120, 15], [84, -86, 13], [92, -58, 7]], 7], [[[-8, -140, 9], [-50, -120, 15], [-82, -88, 13], [-94, -60, 7]], -7], [[[2, -139, 9], [18, -120, 14], [40, -100, 12], [46, -78, 6]], 6], [[[4, -140, 9], [-10, -120, 14], [-32, -102, 12], [-36, -80, 6]], -6]]) {
    const e = p[p.length - 1], t = tube([...p, [e[0] + hook, e[1] + 13, 1.5]], { cap0: .6, cap1: 0 }); S.part(t.d, { ...h, contour: 2, over: line(p.slice(0, 4).map(([x, y]) => [x + 2, y + 1]), 4.4, { color: SWIRL, taper: [.1, .2], peak: .5 }) }); }
  S.raw(shine(-52, -128, 15, 5.5, -28, .95));
}
// ---------- the goggles have slipped, one glass is half full, somebody lives in it ----------
const specs = ({ a, tilt, level, n }) => (N, L, eyes) => {
  const back = m => G(0, 0, -a, 1, G(-10, 12, 0, 1, m)), rim = { fill: '#2F86D6', shade: '#12386E', glow: '#9BD0FF', sx: 6, sy: 7, blur: 4, lx: 5, ly: 5, w: 5 };
  const glass = (cx, cy, w, h, more, gl) => { const id = uid('gl'), P = lensPath(w, h, .8); return G(cx, cy, 0, 1, cel(lensPath(w, h, 1), rim) + `<clipPath id="${id}"><path d="${P}"/></clipPath><g clip-path="url(#${id})"><path d="${P}" fill="${SKIN}"/>` + G(-cx, -cy, 0, 1, back(eyes)) + more + gl + `</g><path d="${P}" fill="none" stroke="${INK}" stroke-width="${sw(4.8)}"/>`); };
  // the water stays level, whatever the head does; under water everything is bigger
  const id = uid('wa'), lv = level, full = G(0, 0, -a - tilt, 1, `<clipPath id="${id}"><path d="${C([[-110, lv + 3, 's'], [-40, lv + 4], [-14, lv - 3], [16, lv + 4], [40, lv - 1], [110, lv + 2, 's'], [110, 110, 's'], [-110, 110, 's']])}"/></clipPath><g clip-path="url(#${id})"><rect x="-110" y="-60" width="220" height="180" fill="${SKIN}"/>` +
    G(0, 0, tilt, 1, G(6, lv, 0, 1.2, G(-6, -lv, 0, 1, G(-10, 12, 0, 1, eyes)))) + `<rect x="-110" y="-60" width="220" height="180" fill="#49C6E8" opacity=".62"/>` + `</g>` + line([[-70, lv + 5], [-40, lv + 4], [-14, lv - 3], [16, lv + 4], [40, lv - 1], [70, lv + 2]], 6, { color: '#fff', taper: [1, 1] }) +
    at(n ? 8 : 4, lv + 25, n ? 8 : -6, .48, bold(1.35, () => (n ? stare() : fish()).toString())) + `<circle cx="-34" cy="${lv + 16}" r="3.6" fill="#fff" opacity=".9"/><circle cx="-29" cy="${lv + 29}" r="2.6" fill="#fff" opacity=".9"/>`);
  const blink = (w, h) => `<path d="M${w * .2} ${-h * .5}L${w * .5} ${-h * .5}V${-h * .3}L${w * .36} ${h * .02}L${w * .12} ${-h * .06}Z" fill="#fff" opacity=".34"/><path d="M${-w * .5} ${h * .2}L${-w * .36} ${h * .5}H${-w * .5}Z" fill="#fff" opacity=".5"/>`;
  return G(10, -12, a, 1, cel(tube([[-154, 5, 9], [-136, 6, 9], [-112, 4, 9]], { cap0: .3 }).d, { fill: NAVY, w: 4.4 }) + cel(tube([[42, -4, 9], [82, -14, 9], [124, -31, 9]], { cap1: .3 }).d, { fill: NAVY, w: 4.4 }) + cel(ellipse(-39, 0, 15, 9), { fill: NAVY, w: 4 }) + glass(-75, 2, 104, 134, '', blink(100, 130)) + glass(2, 0, 116, 146, full, blink(110, 140)));
};
// the goldfish from the front: two eyes and a mouth like an o
function stare() {
  const F = new Fig({ contour: 3.4 }), P = { fill: '#FF8F6B', shade: '#C83A50', glow: '#FFE0B8' }, Y = { fill: '#FFC24A', shade: '#E2701E', sx: 4, sy: 4, blur: 3, w: 4.8 };
  for (const d of [-1, 1]) F.part(C([[34 * d, 4, 's'], [64 * d, -14 + 4 * d], [70 * d, 14, 's'], [40 * d, 22]]), Y);
  F.part(C([[-10, -34, 's'], [0, -58], [12, -34, 's']]), Y);
  F.part(ellipse(0, 0, 45, 38), { ...P, sx: 9, sy: 11, blur: 6, w: 5 });
  for (const d of [-1, 1]) F.raw(cel(ellipse(21 * d, -10, 18, 20), { fill: FOAM, w: 4.4 }), dab(ellipse(18 * d, -8, 8, 10), INK), shine(18 * d - 3, -12, 3, 3.6));
  F.raw(cel(ellipse(0, 20, 8, 9), { fill: '#6B1D2E', w: 4.4 }));
  return F;
}
// a starfish that has fallen in love with the spatula. origin = its middle
export function starfish(awake) {
  const F = new Fig({ contour: 3.6 }), p = []; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180, q = i === 0 ? 62 : 58; for (const [da, r] of [[-.16, .92], [0, 1.06], [.16, .92], [.628, .5]]) p.push([Math.cos(a + da) * q * r, Math.sin(a + da) * q * r]); }
  const dots = []; for (let i = 0; i < 5; i++) { const a = (-90 + i * 72) * Math.PI / 180; for (const [r, z] of [[46, 3.6], [34, 4.4]]) if (!(i === 0 && r < 40)) dots.push(`<circle cx="${(Math.cos(a) * r).toFixed(1)}" cy="${(Math.sin(a) * r).toFixed(1)}" r="${z}" fill="#FFE3A8"/>`); }
  F.part(C(p), { fill: '#FF9A3D', shade: '#D2452E', glow: '#FFE1A0', sx: 8, sy: 9, lx: 6, ly: 6, blur: 5, w: 5, over: dots.join('') });
  if (awake) { for (const d of [-1, 1]) F.raw(cel(ellipse(12 * d, -7, 11, 13), { fill: FOAM, w: 4 }), dab(ellipse(12 * d, -5, 5.5, 7), INK), shine(12 * d - 2, -8, 2, 2.4)); F.raw(cel(ellipse(0, 16, 5, 6), { fill: '#6B1D2E', w: 3.6 })); }
  else for (const d of [-1, 1]) F.raw(line([[5 * d, -7], [12 * d, -1], [20 * d, -7]], 5, { taper: [.3, .3] }));
  if (!awake) F.raw(line([[-9, 9], [0, 15], [9, 9]], 5, { taper: [.3, .3] }), dab(ellipse(-20, 5, 5, 3.4), '#FF6F66', .8), dab(ellipse(20, 5, 5, 3.4), '#FF6F66', .8));
  return F;
}
const tool = n => { const F = new Fig({ contour: 3.4 }); F.sub(spatula()); F.sub(starfish(n), { x: n ? 0 : 4, y: -176, rot: n ? -12 : 14, s: .98 }); return F; };
// ---------- water: a painted surface with foam on it, the lower edge melts away ----------
function surface(n) {
  const b = n ? 2.5 : -1.5, T = [[-262, TOP + 7], [-218, TOP - 2], [-168, TOP - 7], [-128, TOP - 4], [-92, TOP + 4], [-54, TOP + 7], [0, TOP + 9], [56, TOP + 7], [98, TOP + 1], [132, TOP - 7], [164, TOP - 4], [196, TOP + 3], [218, TOP + 8]].map(([x, y], i) => [x, y + (i % 2 ? b : -b)]), id = uid('sf');
  const S = sample(T, false, 3), r = rng(11), foam = []; let t = 0;
  while (t < S.length) { const p = S[Math.floor(t)], e = Math.min(1, (242 - Math.abs(p[0] + 21)) / 50), near = Math.max(Math.exp(-(((p[0] - 142) / 34) ** 2)), Math.exp(-(((p[0] + 152) / 70) ** 2)) * .8), q = (4.6 + r() * 5.4 + near * 5) * (.45 + .55 * Math.max(0, e)); foam.push([p[0] + (r() - .5) * 4, p[1] + (r() - .5) * 5, q]); t += q * (.34 + r() * .2); }
  const dots = (dx, dy, m, c) => foam.map(([x, y, q]) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${(q * m).toFixed(1)}" fill="${c}"/>`).join('');
  const body = C([...T, [222, TOP + 26], [176, TOP + 48], [90, TOP + 58], [0, TOP + 61], [-96, TOP + 58], [-198, TOP + 47], [-264, TOP + 24]]), streak = (p, w, c, o) => line(p, w, { color: c, opacity: o, taper: [.05, .05] });
  return `<linearGradient id="${id}" x1="0" y1="${TOP - 8}" x2="0" y2="${TOP + 62}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7BE6DF" stop-opacity=".9"/><stop offset=".4" stop-color="#35BDCF" stop-opacity=".88"/><stop offset=".8" stop-color="#1D8EC0" stop-opacity=".62"/><stop offset="1" stop-color="#1D8EC0" stop-opacity="0"/></linearGradient>` +
    soft(`<path d="${body}" fill="url(#${id})"/>`, 5) + soft(`<path d="${C(T.map(([x, y]) => [x * .97, y + 13]), false)}" fill="none" stroke="#D6FAF3" stroke-width="10" opacity=".7"/>`, 3) +
    streak([[-190, TOP + 26], [-150, TOP + 31], [-104, TOP + 26]], 6, '#C9F6F0', .85) + streak([[-66, TOP + 32], [-10, TOP + 38], [52, TOP + 32]], 6.5, '#C9F6F0', .8) + streak([[92, TOP + 24], [138, TOP + 28], [180, TOP + 20]], 6, '#C9F6F0', .85) +
    dots(2, 4.5, 1, '#86CFE0') + dots(0, 0, 1, '#FFFDF6') + [[-222, TOP - 14, 3.4], [-96, TOP - 12, 3], [100, TOP - 18, 3.6], [184, TOP - 14, 3], [-60, TOP + 20, 3], [66, TOP + 21, 3.4]].map(([x, y, q]) => `<circle cx="${x}" cy="${y}" r="${q}" fill="#FFFDF6"/>`).join('');
}
const IN = -22;                                                   // so far the whole picture stands to the left of the window's middle
export const sunkHead = n => n ? { x: 24 + IN, y: -186, rot: -3, s: .62, top: -74 } : { x: 24 + IN, y: -174, rot: 7, s: .62, top: -64 };
export function sunkGranny(n = 0) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), h = { ...sunkHead(n), x: 24 }, c = Math.cos(h.rot * Math.PI / 180), s = Math.sin(h.rot * Math.PI / 180), P = (x, y) => [h.x + h.s * (x * c - y * s), h.y + h.s * (x * s + y * c)], id = uid('sk');
    const lift = n ? -20 : -12, hand = { x: 155, y: n ? -124 : -114, rot: n ? -1 : -4 }, k = new Fig();
    // what floats, what stands in the water
    put(k, U, () => { const q = new Fig({ contour: 4 }); q.sub(capFig({ gog: false, lag: n ? [3, -5] : [0, 5] })); return q; }, { x: n ? -176 : -174, y: n ? -4 : -9, rot: n ? 7 : -9, s: .5 }); F.sub(k);
    trunk(F, { dx: 16, dy: lift }); arm(F, [[72, -78 + lift], [118, -30], [146, -46], [hand.x, hand.y + 8]]);
    cape(F, { dx: 16, dy: lift, l: 8, r: 8, sway: n ? [-.3, .3] : .05 });
    const N = n ? { x: 10, y: -14, w: 84, h: 120, rot: 5, look: [0, -.16], pw: .46, ph: .4 } : { kind: 'joy', y: -26 }, L = n ? { x: -62, y: -13, w: 74, h: 112, rot: -4, look: [.02, -.16], pw: .5, ph: .42 } : { kind: 'joy', y: -26 };
    put(F, U, () => head({ brC: '#fff', mouth: n ? 'hic' : 'spout', puff: n ? 0 : 30, j: 0, cap: false, hair: 'limp', onCap: S => wetHair(S, n), near: N, far: L, by: n ? -40 : -22, brN: n ? -4 : -4, brF: n ? 6 : 6, blushK: n ? .9 : .6, cl: n ? [0, -8] : [2, 0], specs: specs({ a: n ? 18 : 15, tilt: h.rot, level: n ? 16 : 6, n }) }), h);
    T.sub(H.grip(() => bold(U / .57, () => tool(n).toString()), { tilt: 9, k: U / .57 }), { ...hand, s: .57 });
    let fx = '';
    if (!n) {                                                      // the jet: from the lips in a high bow on to the flowers
      const [x, y] = P(-130, 72), Z = [-186, -122], m = (x + Z[0]) / 2, J = tube([[x, y, 2.2], [x - 18, y - 28, 2.6], [m, y - 46, 3], [Z[0] + 20, Z[1] - 32, 3.4], [...Z, 4.2]], { cap0: 0, cap1: 0 });
      fx = `<path d="${J.d}" fill="${INK}" stroke="${INK}" stroke-width="6" stroke-linejoin="round"/>` + cel(J.d, { fill: '#9BE4FA', shade: '#2F86D6', shadeOp: .7, sx: .6, sy: 2, blur: 1, w: 0 }) + line([[x - 5, y - 11], [x - 19, y - 31], [m, y - 47.5], [Z[0] + 22, Z[1] - 36]], 2.4, { color: '#fff', taper: [.3, .3] });
      fx += drop(Z[0] - 20, Z[1] - 12, -52, .36) + drop(Z[0] + 18, Z[1] - 2, 60, .3) + drop(Z[0] - 5, Z[1] - 24, -10, .28) + drop(Z[0] - 34, Z[1] + 4, -80, .26);
    } else {
      const B = [-96, -140, 19];
      fx = `<circle cx="${B[0] + 1}" cy="${B[1] + 1.6}" r="${B[2]}" fill="none" stroke="${INK}" stroke-width="6"/><circle cx="${B[0]}" cy="${B[1]}" r="${B[2]}" fill="#CFF6FF" fill-opacity=".72" stroke="${INK}" stroke-width="3.4"/>` + line([[B[0] - 11, B[1] + 2], [B[0] - 8.5, B[1] - 8], [B[0] - 1, B[1] - 12]], 4.6, { color: '#fff', taper: [.3, .2] }) + `<circle cx="${B[0] + 8}" cy="${B[1] + 8}" r="2.6" fill="#fff"/>` +
        swish([[P(-150, -96), P(-168, -108), P(-190, -112)], [P(-140, -130), P(-154, -148), P(-172, -160)], [P(150, -100), P(168, -112), P(190, -116)], [P(142, -132), P(154, -150), P(170, -164)]]);
    }
    // everything that is in the water fades away downwards
    return `<linearGradient id="${id}g" x1="0" y1="${TOP + 6}" x2="0" y2="${TOP + 42}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="-400" y="-500" width="800" height="600"><rect x="-400" y="-500" width="800" height="600" fill="url(#${id}g)"/></mask>` +
      `<g transform="translate(${IN} 0)"><g mask="url(#${id})">${F}</g>${surface(n)}${T}${fx}</g>`;
  });
}
// ---------- her cap alone, dry, as it sits on the head: it floats, turns and falls. 0,0 = the middle of its lower rim, units of the window ----------
export const hat = () => bold(U, () => { const F = new Fig(); put(F, U, () => { const q = new Fig({ contour: 4 });
  q.part(C([[-124, -58, 's'], [-74, -69], [-4, -76], [72, -64], [128, -46, 's'], [70, -80], [-8, -95], [-76, -84]]), { fill: '#A92C44', shade: '#5E1230', shadeOp: .7, sx: -4, sy: -7, blur: 4, w: 5 });      // a thin strip of its inside: one sees that nobody is in it
  q.sub(capFig()); return q; }, { x: 0, y: 34, s: .6 }); return F.toString(); });
