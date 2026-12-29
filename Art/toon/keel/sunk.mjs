// Captain Keel when he has lost by a knock-out: up to the shoulders in the foam in the corner in front of the camera, as big as when he cheers there. Same coordinates as rivals/acting.mjs (origin = where the sill would be, looks to the left).
//   sunk(0)  a fountain: cheeks like balloons, half shut eyes, and a thin jet that lands exactly on his own cap, which has learned to swim
//   sunk(1)  hic! He hops, one bubble, wide eyes at me; cap, starfish and the fish in his goggles hop with him
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, put, bold, sw, LW, rng, sample, poly } from '../rivals/ink.mjs';
import { torso, arm, head, held, HS, U } from '../rivals/chefs.mjs';
import { fist, union } from '../rivals/hands.mjs';
import { ladle, drop, fish, TEAL, TEAL_S, TEAL_G } from '../rivals/props.mjs';
import { cap, fur, STR } from '../rivals/keel_head.mjs';
const W = 'keel', S = HS[W] * 1.1, spin = ([x, y], a) => { const r = a * Math.PI / 180, c = Math.cos(r), s = Math.sin(r); return [x * c - y * s, x * s + y * c]; };
const HEAD = [{ x: -16, y: -44, rot: 5 }, { x: -18, y: -58, rot: -3 }];
const on = i => ([px, py]) => { const h = HEAD[i], [a, b] = spin([px * S, (py - 146) * S], h.rot); return [h.x + a, h.y - 106 + b]; };

// ---------- diving goggles, pushed aside: two lenses, the near one is half full of water and somebody lives in it
const RIM = { fill: TEAL, shade: TEAL_S, glow: TEAL_G, sx: 8, sy: 9, lx: 6, ly: 6, blur: 5 };
const goggles = i => ([far, near]) => {
  const a = i ? 9 : 14, P = pts => pts.map(([x, y, c]) => { const [u, v] = spin([(x - 15) * 1.14, (y + 17) * 1.14], a); return c ? [u + 17, v - 13, c] : [u + 17, v - 13]; }), id = uid('gg'), lv = i ? -15 : -HEAD[0].rot;
  const o1 = P([[18, -84], [60, -74], [80, -38], [76, 10], [52, 44], [12, 48], [-22, 34], [-36, 2], [-34, -46], [-16, -76]]), g1 = P([[18, -68], [50, -60], [64, -34], [61, 4], [43, 29], [13, 33], [-12, 22], [-21, -2], [-19, -40], [-7, -63]]);
  const o2 = P([[-76, -80], [-48, -74], [-32, -44], [-34, 4], [-50, 34], [-80, 38], [-106, 22], [-116, -10], [-113, -50], [-100, -74]]), g2 = P([[-76, -66], [-56, -61], [-46, -38], [-48, 0], [-58, 20], [-79, 24], [-97, 11], [-103, -12], [-101, -44], [-92, -62]]);
  const band = p => cel(tube(P(p).map(([x, y]) => [x, y, 13]), { cap0: 0, cap1: 0 }).d, { fill: '#2A2F52', shade: '#0E1026', w: 4.6, sx: 4, sy: 7, blur: 4 }), F = new Fig({ contour: 3.4 });
  // the water stands level, whatever the head does; what is under water looks bigger
  const Y = i ? 12 : -10, w = [[-60, 6], [-26, -3], [8, 3], [40, -4], [70, 2], [110, -3]].map(([x, y]) => { const [u, v] = spin([x - 15, y], lv); return [u + 15, v + Y]; }), top = C(w, false), low = spin([95, 160], lv), low2 = spin([-75, 160], lv), water = `${top}L${low[0] + 15} ${low[1]}L${low2[0] + 15} ${low2[1]}Z`;
  const f = i ? [52, -26, -52, .32] : [46, 20, 6, .33];
  F.part(union(...[o1, o2].map(o => poly(sample(o, true, 4)))), { ...RIM, w: 5 });
  const lens = (g, body) => { const q = uid('gl'), d = C(P0(g)); return `<clipPath id="${q}"><path d="${d}"/></clipPath><g clip-path="url(#${q})">${body}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>`; }, P0 = g => g;
  const skin = `<rect x="-160" y="-140" width="300" height="260" fill="${fur.fill}"/>`, streak = (x, y, h, w1) => { const [u, v] = [x, y]; return `<path d="M${u} ${v}l${h * .42} ${-h}h${w1}l${-h * .42} ${h}Z" fill="#fff" opacity=".38"/>`; };
  F.raw(lens(g2, skin + far + `<path d="M-200-200H200V200H-200Z" fill="#5FD6EE" opacity=".12"/>` + streak(-112, 14, 62, 9)));
  F.raw(lens(g1, skin + near + `<path d="M-200-200H200V200H-200Z" fill="#5FD6EE" opacity=".1"/><clipPath id="${id}"><path d="${water}"/></clipPath><g clip-path="url(#${id})">${skin}<g transform="translate(15 -17) scale(1.16) translate(-15 17)">${near}</g><path d="${water}" fill="#2FB9D6" opacity=".5"/>` +
    soft(`<path d="${C(w.map(([x, y]) => [x, y + 9]), false)}" fill="none" stroke="#D6FAF3" stroke-width="9" opacity=".6"/>`, 3) + `</g><path d="${top}" fill="none" stroke="#fff" stroke-width="5"/>` + at(f[0], f[1], f[2], f[3], bold(LW.k / f[3] * .62, () => fish().toString())) +
    (i ? [[40, 4, 3.4], [33, -4, 2.6]] : [[24, 8, 3.6], [18, -2, 2.6]]).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EAFBF7" stroke="#1D7FA6" stroke-width="1.6"/>`).join('') + streak(-22, 2, 58, 9)));
  return band([[74, -26], [112, -34], [150, -46]]) + band([[-110, -24], [-128, -28], [-146, -34]]) + F + shine(...P([[-6, -72]])[0], 9, 4.5, -24, .9) + shine(...P([[-98, -66]])[0], 6, 3.5, -40, .9);
};
// what the cap leaves behind: a wet parting and one hair that stands up
const tuft = i => (t => `<path d="${t.d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(10)}" stroke-linejoin="round"/><path d="${t.d}" fill="#E98632"/>`)(tube(i ? [[12, -128, 9], [10, -172, 6.5], [30, -204, 4.5], [54, -198, 2]] : [[12, -128, 9], [2, -166, 6.5], [18, -192, 4.5], [44, -190, 2]])) +
  cel(C([[66, -128], [30, -146], [-14, -144], [-52, -132], [-86, -104, 'c'], [-58, -112], [-44, -96, 'c'], [-28, -114], [-6, -98, 'c'], [6, -116], [30, -102, 'c'], [38, -118], [70, -108, 'c']]), { fill: '#E98632', shade: '#B9471A', glow: '#FFC27A', sx: 5, sy: 7, blur: 4, w: 5, over: [[[-34, -134], [-52, -122], [-64, -112]], [[2, -138], [-4, -122], [-6, -108]], [[36, -136], [36, -124], [32, -112]]].map(p => line(p, 3.4, { color: '#B9471A', taper: [.3, .1] })).join('') });

// ---------- a starfish that has found a nice cool spoon
function star(i) {
  const F = new Fig({ contour: 3.6 }), p = []; for (let j = 0; j < 10; j++) { const a = -Math.PI / 2 + j * Math.PI / 5 + [.1, .04, -.06, .02, .08, 0, -.08, 0, .04, 0][j], r = j % 2 ? 27 : [60, 0, 56, 0, 62, 0, 58, 0, 60][j] + (i ? 5 : 0); p.push([Math.cos(a) * r, Math.sin(a) * r]); }
  F.part(C(p, true, .34), { fill: '#FF7D8E', shade: '#B8355C', glow: '#FFD0C4', glowOp: .8, sx: 7, sy: 8, lx: 5, ly: 5, blur: 4, w: 5, over: [[0, -40], [0, -28], [37, -12], [27, -8], [-37, -12], [-27, -8], [23, 33], [16, 24], [-23, 33], [-16, 24]].map(([x, y], j) => `<circle cx="${x}" cy="${y}" r="${j % 2 ? 2.8 : 3.8}" fill="#FFE3DC" opacity=".95"/>`).join('') });
  if (i) F.raw([[-9, -5], [9, -5]].map(([x, y]) => `<ellipse cx="${x}" cy="${y}" rx="7.5" ry="9.5" fill="#FFFDF6" stroke="${INK}" stroke-width="${sw(3.6)}"/><circle cx="${x - 1}" cy="${y + 1}" r="3.2" fill="${INK}"/>`).join(''), cel(ellipse(0, 13, 4.5, 5.5), { fill: '#6B1D2E', w: 3.6 }));
  else F.raw(line([[-16, -5], [-10, 0], [-3, -5]], 4.6, { taper: [.4, .4] }), line([[4, -5], [11, 0], [17, -5]], 4.6, { taper: [.4, .4] }), line([[-9, 9], [0, 15], [10, 8]], 4.4, { taper: [.4, .4] }));
  return F;
}

// ---------- the sea around him: painted like sea() of rivals/props.mjs, a mound of its own with a soft lower edge
const CREST = [[-290, 6], [-268, -36], [-236, -70], [-196, -90], [-152, -88], [-112, -82], [-60, -80], [0, -84], [56, -80], [100, -84], [142, -96], [184, -98], [226, -80], [258, -44], [282, 4]];
function water(bob) {
  const T = CREST.map(([x, y]) => [x, y + bob * Math.cos(x / 44) * 5]), d = `${C(T, false)}L282 40L-290 40Z`, g = uid('g'), id = uid('w'), r = rng(11), P = sample(T, false, 3).filter(([, y]) => y < -20), foam = []; let t = 0;
  while (t < P.length) { const p = P[Math.floor(t)], big = Math.abs(p[0]) > 108, q = (big ? 9.5 : 6) + r() * (big ? 8 : 6); foam.push([p[0] + (r() - .5) * 3, p[1] + (r() - .5) * 4, q]); t += q * (.36 + r() * .2); }
  const dots = (dy, c) => foam.map(([x, y, q]) => `<circle cx="${(x + (dy ? 2 : 0)).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${q.toFixed(1)}" fill="${c}"/>`).join(''), li = (p, w, c, o) => line(p, w, { color: c, opacity: o, taper: [.05, .05] });
  return `<defs><linearGradient id="${g}" x1="0" y1="-100" x2="0" y2="10" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7BE6DF" stop-opacity=".8"/><stop offset=".34" stop-color="#35BDCF" stop-opacity=".9"/><stop offset="1" stop-color="#1D8EC0"/></linearGradient><clipPath id="${id}"><path d="${d}"/></clipPath></defs><path d="${d}" fill="url(#${g})"/><g clip-path="url(#${id})">` +
    soft(`<path d="${C(T.map(([x, y]) => [x, y + 18]), false)}" fill="none" stroke="#D6FAF3" stroke-width="12" opacity=".6"/>`, 4) + li([[-226, -44], [-190, -30], [-120, -34], [-70, -50]], 8, '#C9F6F0', .8) + li([[-40, -44], [10, -34], [70, -44]], 7, '#C9F6F0', .7) + li([[96, -50], [150, -40], [206, -58]], 8, '#C9F6F0', .8) + li([[-170, -14], [-110, -8], [-40, -16]], 6, '#A7ECEC', .7) + li([[20, -14], [90, -8], [170, -18]], 6, '#A7ECEC', .7) + '</g>' + dots(4.5, '#86CFE0') + dots(0, '#FFFDF6');
}
// collar of foam in front of something that swims: uneven puffs in two rows, the shadow only under the middle
const ring = (x, y, w, seed) => { const r = rng(seed), P = []; let u = -1; while (u < 1) { const q = 5 + r() * 8.5; P.push([x + u * w, y + Math.sqrt(Math.max(0, 1 - u * u)) * w * .17 + (r() - .5) * 5, q * (1 - Math.abs(u) * .25), u]); u += q * .95 / w; }
  const o = ([a, b, q], dx, dy, c) => `<circle cx="${(a + dx).toFixed(1)}" cy="${(b + dy).toFixed(1)}" r="${q.toFixed(1)}" fill="${c}"/>`; return P.filter(p => Math.abs(p[3]) < .74).map(p => o(p, 1.5, 4.5, '#86CFE0')).join('') + P.map(p => o(p, 0, 0, '#FFFDF6')).join(''); };
const jet = pts => { const n = pts.length - 1, t = tube(pts.map(([x, y], i) => [x, y, 3.6 + 3.4 * i / n]), { cap0: 0, cap1: .6 }), hi = line(pts.slice(1, -1).map(([x, y]) => [x - .5, y - 1.6]), 2.6, { color: '#fff', taper: [.2, .2] }); return `<path d="${t.d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round" transform="translate(1 1.6)"/>` + cel(t.d, { fill: '#9BE4F8', shade: '#2F8FD6', glow: '#fff', sx: 0, sy: 3, lx: 0, ly: 2, blur: 1.5, w: 4.4 }) + hi; };
// where the jet hits the cap
const splash = (x, y) => (d => `<path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="${sw(6)}" stroke-linejoin="round" transform="translate(1 1.6)"/>` + cel(d, { fill: '#C4F1FB', shade: '#3FA3DC', glow: '#fff', sx: 0, sy: 4, blur: 2, w: 4.2 }))(C([[x - 27, y + 1], [x - 25, y - 9, 'c'], [x - 15, y - 3], [x - 12, y - 19, 'c'], [x - 3, y - 5], [x + 6, y - 6], [x + 15, y - 17, 'c'], [x + 17, y - 3], [x + 28, y - 8, 'c'], [x + 27, y + 2], [x + 12, y + 7], [x - 12, y + 7]])) + drop(x - 34, y - 22, -44, .42) + drop(x - 14, y - 36, -14, .36) + drop(x + 34, y - 24, 40, .4);
const bubble = (x, y, r) => `<circle cx="${x + 1.4}" cy="${y + 2}" r="${r}" fill="none" stroke="${INK}" stroke-width="${sw(6.4)}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#C9F4FB" fill-opacity=".62" stroke="${INK}" stroke-width="${sw(4.8)}"/>` + soft(`<circle cx="${x + r * .2}" cy="${y + r * .24}" r="${r * .62}" fill="#fff" opacity=".35"/>`, 3) + line([[x - r * .62, y + r * .04], [x - r * .5, y - r * .42], [x - r * .08, y - r * .66]], 6.5, { color: '#fff', taper: [.3, .3] }) + shine(x + r * .42, y + r * .46, r * .16, r * .1, -40, .95);

export function sunk(i = 0) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), h = HEAD[i], up = i ? -44 : -32, o = on(i), m = uid('m'), g = uid('g');
    const wrist = i ? [126, -166] : [134, -138], cx = i ? -192 : -198, cy = i ? -84 : -76, cr = i ? 9 : -7;
    arm(F, W, [[46, -96 + up], [98, -72 + up], [142, -92 + up * .8], wrist]);
    F.sub(torso(W, G => arm(G, W, [[-46, -92], [-96, -80], [-124, -40], [-112, 10]])), { x: -10, y: up, rot: i ? -1 : 1 });
    head(F, W, i ? 'hic' : 'sunk', { x: h.x, y: h.y, rot: h.rot, s: S, act: { goggles: goggles(i), bald: tuft(i), ear: i ? [-4, 4] : [0, 0], wsk: i ? 6 : 0 } });
    put(F, U, () => fist(held(ladle, -62, 0, .94)), { x: wrist[0], y: wrist[1] + 2, rot: i ? 2 : 7, s: .56 });
    const [bx, by] = spin([-6, -62 - 148 * .94 + 8], i ? 2 : 7); put(F, U, () => star(i), { x: wrist[0] + 4 * .56 + bx * .56, y: wrist[1] + 2 + by * .56 - (i ? 5 : 0), rot: i ? -14 : 12, s: .56 });
    // the cap swims in front of the crest, with a collar of foam
    put(T, U, () => { const c = new Fig(), q = new Fig(); cap(q, {}); c.sub(q, { x: 0, y: 72 }); return c; }, { x: cx, y: cy + 4, rot: cr, s: HS[W] * 1.04 });
    const mouth = o([-70, 106]), land = [cx + 8, cy - 76], ap = [(mouth[0] + land[0]) / 2 - 2, mouth[1] - 50];
    const fx = i ? bubble(-168, -234, 27) + drop(-232, -196, -18, .5) + drop(-152, -186, 16, .42) + drop(-196, -216, 0, .55) + line([[-160, -318], [-173, -330], [-181, -347]], 5, { taper: [.1, .1] }) + line([[-138, -338], [-147, -352], [-149, -369]], 5, { taper: [.1, .1] }) + line([[104, -340], [114, -353], [117, -369]], 5, { taper: [.1, .1] }) :
      jet([mouth, [mouth[0] - 26, mouth[1] - 33], ap, [land[0] + 24, (ap[1] + land[1]) / 2 - 8], land]) + splash(land[0] - 3, land[1] + 1);
    const all = F + water(i ? 1 : -.3) + T + ring(cx - 2, cy - 3, 76, i ? 5 : 8) + fx;
    return `<defs><linearGradient id="${g}" x1="0" y1="-38" x2="0" y2="8" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-400" y="-500" width="800" height="560"><rect x="-400" y="-500" width="800" height="560" fill="url(#${g})"/></mask></defs><g mask="url(#${m})">${all}</g>`;
  });
}
export const crownSunk = i => { const [x, y] = on(i)([5, i ? -132 : -118]); return [Math.round(x), Math.round(y), HEAD[i].rot, Math.round(236 * S)]; };
