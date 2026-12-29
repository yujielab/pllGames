// Cuven when he has lost by a knock-out: up to the shoulders in the foam, in the corner in front of the camera, as big as when he cheers there. Same coordinates as rivals/acting.mjs (origin = where the sill would be, looks to the right).
//   sunk(0)  he spits a thin jet into the sail of his own paper hat, and it sails away; the fish at the helm salutes
//   sunk(1)  hic! He hops, one bubble, eyes at me; boat, fish and starfish hop with him
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, uid, at, put, bold, sw, LW, rng, sample } from '../rivals/ink.mjs';
import { torso, arm, head, HS, U } from '../rivals/chefs.mjs';
import { PIV, FUR, paperBoat } from '../rivals/cuven_head.mjs';
import { drop } from '../rivals/props.mjs';
import { spatula } from '../rivals/props.mjs';
import { grip } from '../../lib/hands.mjs';
import { starfish } from '../result/props.mjs';
import { dash } from './window.mjs';
const W = 'cuven', S = HS[W] * 1.17, TOP = -64, D = Math.PI / 180;
const HEAD = [{ x: -36, y: 8, rot: -7 }, { x: -32, y: -10, rot: 4 }];   // the window ends about 200 units to the left of the origin: the spatula must stay inside
const on = i => ([u, v]) => { const h = HEAD[i], a = h.rot * D, p = (u - PIV[0]) * S, q = (v - PIV[1]) * S; return [h.x + p * Math.cos(a) - q * Math.sin(a), h.y - 118 + p * Math.sin(a) + q * Math.cos(a)]; };
// ---------- goggles that hang crooked: the lower lens is half full of water ----------
const goggles = i => (eyes, wide) => {
  const g = (i ? -7 : -12) * D, R = p => p.map(([x, y, ...r]) => [356 + (x - 356) * Math.cos(g) - (y - 210) * Math.sin(g), 212 + (x - 356) * Math.sin(g) + (y - 210) * Math.cos(g), ...r]), F = new Fig({ contour: 3.4 });
  const YEL = { fill: '#FFC93C', shade: '#D97A17', glow: '#FFF3B0', sx: 8, sy: 9, lx: 7, ly: 7, blur: 5, w: 5 }, out = C(R([[214, 214], [224, 138], [286, 104], [366, 112], [440, 100], [482, 142], [486, 210], [466, 280], [424, 300], [372, 276], [316, 318], [250, 300]]));
  const g1 = C(R([[236, 214], [246, 152], [294, 124], [344, 134], [356, 184], [350, 244], [330, 284], [292, 298], [254, 278]])), g2 = C(R([[380, 184], [386, 138], [426, 120], [458, 144], [466, 196], [456, 254], [430, 278], [396, 262], [382, 226]]));
  const strap = p => cel(tube(R(p), { cap0: 0, cap1: 0 }).d, { fill: '#2A2F52', shade: '#0E1026', w: 4.6, sx: 4, sy: 8, blur: 4 });
  F.raw(strap([[110, 246, 19], [170, 228, 19], [240, 216, 19]]), strap([[470, 184, 17], [500, 172, 15]]));
  F.part(out, YEL);
  // the water stands level whatever the head does; what is under water looks bigger
  const lv = -HEAD[i].rot * D, L = (x, y) => [300 + x * Math.cos(lv) - y * Math.sin(lv), (i ? 226 : 214) + x * Math.sin(lv) + y * Math.cos(lv)], w = [[-90, 4], [-56, -5], [-22, 3], [14, -4], [50, 4], [90, -3]].map(q => L(...q)), top = C(w, false), sea = `${top}L${L(90, 140)}L${L(-90, 140)}Z`;
  const skin = `<rect x="150" y="60" width="380" height="300" fill="${FUR}"/>`, streak = (x, y, h, k) => { const [[a, b], [c, d]] = R([[x, y], [x + h * .42, y - h]]); return `<path d="M${a} ${b}L${c} ${d}h${k}L${a + k} ${b}Z" fill="#fff" opacity=".5"/>`; };
  const lens = (d, body) => { const q = uid('gl'); return `<clipPath id="${q}"><path d="${d}"/></clipPath><g clip-path="url(#${q})">${body}</g><path d="${d}" fill="none" stroke="${INK}" stroke-width="${sw(4.6)}"/>`; }, id = uid('gw');
  F.raw(lens(g2, skin + eyes + `<path d="${g2}" fill="#5FD6EE" opacity=".12"/>` + streak(396, 268, 120, 13)));
  F.raw(lens(g1, skin + wide + `<path d="${g1}" fill="#5FD6EE" opacity=".1"/><clipPath id="${id}"><path d="${sea}"/></clipPath><g clip-path="url(#${id})">${skin}<g transform="translate(298 216) scale(1.16) translate(${i ? -308 : -316} -214)">${wide}</g><path d="${sea}" fill="#1FA9CC" opacity=".38"/>${soft(`<path d="${C(w.map(([x, y]) => [x, y + 13]), false)}" fill="none" stroke="#D6FAF3" stroke-width="14" opacity=".7"/>`, 4)}</g>` +
    `<path d="${top}" fill="none" stroke="#fff" stroke-width="8"/>` + (i ? [[262, 268, 7], [274, 250, 4.6]] : [[340, 262, 7], [330, 246, 4.6]]).map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="#EAFBF7" stroke="#1D7FA6" stroke-width="3"/>`).join('') + streak(264, 282, 150, 12)));
  const [[a, b], [c, d]] = R([[252, 132], [446, 118]]); F.raw(shine(a, b, 15, 6, -40, .9), shine(c, d, 11, 5, 20, .9));
  return F.toString();
};
// ---------- the captain: a small round fish that stands in the paper boat and salutes. origin = where it stands ----------
function captain(i) {
  const F = new Fig({ contour: 4 }), P = { fill: '#FF8F6B', shade: '#C83A50', glow: '#FFE0B8', glowOp: .85, sx: 9, sy: 9, lx: 7, ly: 7, blur: 5, w: 5 }, Y = { ...P, fill: '#FFC24A', shade: '#E2701E', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3 };
  F.part(C([[-18, -92, 's'], [-10, -128], [22, -126, 's'], [24, -88]]), Y);
  F.part(C([[-36, 44], [-46, -8], [-40, -64], [-4, -96], [34, -66], [44, -8], [36, 44]]), { ...P, over: dab(C([[-26, 60], [-28, 6], [-4, -14], [22, 6], [24, 60]]), '#FFF0D8') });
  // big eyes that look back at the man in the water
  for (const [x, q] of [[-20, 1], [12, .94]]) F.raw(cel(ellipse(x, -50, 16 * q, 20 * q), { fill: '#FFFDF6', w: 4.4 }), dab(ellipse(x + (i ? -2 : -7), -48 + (i ? 2 : 0), i ? 6 : 8.5, i ? 7.5 : 11), INK), shine(x - (i ? 4 : 9), -53, 2.8, 3.6));
  F.raw(i ? cel(ellipse(-4, -16, 7.5, 9), { fill: '#6B1D2E', w: 4 }) : line([[-24, -22], [-6, -10], [16, -22]], 6, { taper: [.4, .4] }));
  // the salute
  F.part(tube(i ? [[34, -16, 9], [66, -30, 14], [82, -66, 11]] : [[32, -14, 9], [76, -34, 14], [62, -70, 14], [22, -84, 10]]).d, Y);
  return F;
}
const boat = i => { const F = new Fig({ contour: 4 }); paperBoat(F, { fig: captain(i), x: 66, y: -92 + (i ? -14 : 0), rot: i ? 4 : 6, s: .98 }); return F; };
// ---------- water: a painted surface with foam on it, the lower edge melts away ----------
function surface(i) {
  const b = i ? 2.5 : -1.5, T = [[-226, 7], [-200, 0], [-168, -7], [-130, -4], [-96, 3], [-50, 7], [4, 8], [56, 5], [102, 0], [148, 3], [190, 1], [226, -5], [256, 5]].map(([x, y], j) => [x, TOP + y + (j % 2 ? b : -b)]), id = uid('sf'), s = sample(T, false, 3), r = rng(i ? 23 : 21), foam = [], G = (x, m, w) => Math.exp(-(((x - m) / w) ** 2)); let t = 0;
  while (t < s.length) { const p = s[Math.floor(t)], e = Math.max(0, Math.min(1, (248 - Math.abs(p[0] - 14)) / 60)), k = Math.max(G(p[0], -150, 34), G(p[0], 230, 26) * .9, G(p[0], 30, 60) * .3), q = (4.6 + r() * 5.4 + k * 5) * (.45 + .55 * e); foam.push([p[0] + (r() - .5) * 4, p[1] + (r() - .5) * 5, q]); t += q * (.34 + r() * .2); }
  const dots = (dx, dy, c) => foam.map(([x, y, q]) => `<circle cx="${(x + dx).toFixed(1)}" cy="${(y + dy).toFixed(1)}" r="${q.toFixed(1)}" fill="${c}"/>`).join(''), streak = (p, w, c, o) => line(p.map(([x, y]) => [x, TOP + y]), w, { color: c, opacity: o, taper: [.05, .05] });
  const body = C([...T, [256, TOP + 26], [200, TOP + 50], [104, TOP + 62], [6, TOP + 65], [-92, TOP + 62], [-182, TOP + 50], [-232, TOP + 26]]);
  return `<linearGradient id="${id}" x1="0" y1="${TOP - 8}" x2="0" y2="${TOP + 66}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#7BE6DF" stop-opacity=".9"/><stop offset=".4" stop-color="#35BDCF" stop-opacity=".9"/><stop offset=".8" stop-color="#1D8EC0" stop-opacity=".66"/><stop offset="1" stop-color="#1D8EC0" stop-opacity="0"/></linearGradient>` +
    soft(`<path d="${body}" fill="url(#${id})"/>`, 5) + soft(`<path d="${C(T.map(([x, y]) => [x * .97, y + 13]), false)}" fill="none" stroke="#D6FAF3" stroke-width="10" opacity=".7"/>`, 3) +
    streak([[-196, 24], [-152, 30], [-104, 25]], 6, '#C9F6F0', .85) + streak([[-62, 30], [-8, 37], [54, 31]], 6.5, '#C9F6F0', .8) + streak([[92, 24], [140, 30], [196, 22]], 6, '#C9F6F0', .85) +
    dots(2, 4.5, '#86CFE0') + dots(0, 0, '#FFFDF6') + [[-222, -14, 3.4], [-96, -11, 3], [84, -14, 3.4], [248, -16, 3], [-60, 19, 3], [66, 20, 3.4]].map(([x, y, q]) => `<circle cx="${x}" cy="${TOP + y}" r="${q}" fill="#FFFDF6"/>`).join('');
}
export function sunk(i = 0) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), P = on(i), h = HEAD[i], b = i ? { x: 172, y: TOP - 12, rot: -5, s: .5 } : { x: 174, y: TOP - 2, rot: 9, s: .5 }, w = i ? [-142, -140] : [-146, -122];
    put(F, U, () => boat(i), b);
    F.sub(torso(W, G => { arm(G, W, [[50, -88], [84, -66], [94, -30], [90, 0]], { cut: .7, tuft: 0 }); arm(G, W, [[-46, -88], [-104, -52], [w[0] + 8, w[1] + 66], [w[0] + 4, w[1] - 4]], { cut: .44, at: .7 }); }), { x: -4, y: i ? 2 : 10, rot: i ? 2 : -2 });
    head(F, W, i ? 'hic' : 'spout', { ...h, s: S, act: { bare: 1, limp: 1, wear: goggles(i), ear: i ? [16, -18] : [4, 4] } });
    const tool = new Fig({ contour: 3.4 }); tool.sub(spatula()); starfish(tool, 0, -168, i ? -16 : 10, 1.05);
    F.sub(grip(tool, { tilt: i ? 6 : 2, k: U / .56, light: -1 }), { x: w[0], y: w[1], rot: i ? -4 : 2, sx: -.56, sy: .56 });
    // under water one sees him dimly, further down not at all
    const m = uid('mw'), g = uid('mg'), body = `<linearGradient id="${g}" x1="0" y1="${TOP + 6}" x2="0" y2="${TOP + 48}" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${m}" maskUnits="userSpaceOnUse" x="-400" y="-500" width="800" height="600"><path d="M-400-500H400V100H-400Z" fill="url(#${g})"/></mask><g mask="url(#${m})">${F}</g>`;
    if (!i) { // the jet: thin, with a soft bow, and what flies off the sail
      const a = P([544, 412]), c = [b.x - 13, b.y - 52], j = tube([[a[0], a[1], 3], [a[0] + (c[0] - a[0]) * .3, a[1] - 22, 3.8], [a[0] + (c[0] - a[0]) * .68, a[1] - 24, 4.6], [c[0] - 3, c[1] - 2, 6]]);
      T.part(j.d, { fill: '#9BE3F5', shade: '#2FA3D0', glow: '#fff', sx: 2, sy: 3, lx: 2, ly: 2, blur: 1.2, w: 4.6 });
      T.raw(bold(U, () => [[-20, -28, -40, .42], [0, -42, 4, .5], [-26, -4, -82, .34], [16, -30, 40, .34]].map(([x, y, r, s]) => drop(c[0] + x, c[1] + y, r, s)).join('')));
    } else { // the bubble
      const [x, y] = P([640, 352]), r = 21; T.raw(cel(ellipse(x, y, r, r), { fill: '#BDEFF7', shade: '#4FB6D6', shadeOp: .7, glow: '#fff', sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: 4.6, opacity: .92 }), shine(x - 8, y - 9, 5.5, 3.6, -40), shine(x + 9, y + 9, 2.4, 2.4));
      // the jolt goes through the whole dog
      for (const [a, q] of [[-114, 112], [-90, 118], [-66, 112]]) { const c = Math.cos(a * D), n = Math.sin(a * D), [ox, oy] = P([310, 300]); T.raw(dash([[ox + c * q, oy + n * q], [ox + c * (q + 9), oy + n * (q + 9)], [ox + c * (q + 19), oy + n * (q + 19)]], 3.4, 1)); }
    }
    return `<g>${body}${surface(i)}${T}</g>`;
  });
}
