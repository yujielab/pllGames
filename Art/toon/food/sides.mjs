// sides.mjs: fries(), slush(), tray(w), flag(level, target). Origin: bottom centre of each object.
import { K } from '../../lib/toon.mjs';
import { INK, C, cel, Fig, line, dab, shine, ellipse, mix, tube, soft, rng, clip, front, scatter, poly, TAU } from './parts.mjs';
const WOOD = { f: '#D99A5E', s: '#8C4A26', g: '#FFD79E', ink: '#8A4A24' };

// ---------- fries ----------
// one stick: base point, lean in degrees, length, width; lit front, darker right side, pale cut end
function fry(x, y, a, len, w = 23, bend = 0, tone = 0) {
  const s = w * 0.42, f = mix('#FFD250', '#F7B53A', tone), h = -len, b = bend, m = h * 0.5;
  const all = C([[-w / 2, 0, 'c'], [-w / 2 + b, m], [-w / 2, h, 's'], [-w / 2 + s, h - 9, 's'], [w / 2 + s, h - 7, 's'], [w / 2 + s + b, m], [w / 2 + s, 0, 'c']]);
  const side = C([[w / 2, 0, 'c'], [w / 2 + b, m], [w / 2, h, 'c'], [w / 2 + s + 6, h - 12, 'c'], [w / 2 + s + b + 6, m], [w / 2 + s + 6, 0, 'c']]);
  const end = C([[-w / 2, h, 'c'], [-w / 2 + s, h - 11, 'c'], [w / 2 + s + 4, h - 10, 'c'], [w / 2, h, 'c']]);
  return `<g transform="translate(${x} ${y}) rotate(${a})">` + cel(all, { fill: f, shade: '#E07A1E', shadeOp: 0.5, sx: 2, sy: 0, blur: 3, glow: '#FFF3A8', glowOp: 0.6, lx: 4, ly: 2, w: 4.6,
    detail: dab(side, '#EE9A2C') + soft(`<path d="M-30 ${h - 20}H40V${h + 16}H-30Z" fill="#E58A22" opacity=".55"/>`, 7) + dab(end, '#FFEFA6'),
    over: `<path d="M${w / 2} 0Q${w / 2 + b * 1.5} ${m} ${w / 2} ${h}L${-w / 2} ${h}M${w / 2} ${h}L${w / 2 + s} ${h - 9}" fill="none" stroke="#B8641A" stroke-width="2.6" stroke-linejoin="round"/>` + line([[-w / 2 + 6 + b * 0.8, m * 1.5], [-w / 2 + 6 + b, m * 1.2]], 4.5, { color: '#fff', taper: [0.6, 0.5], opacity: 0.9 }) }) + `</g>`;
}
export function fries() {
  const F = new Fig({ contour: 4 });
  // little turned wooden stand
  const stand = C([[-78, -30], [-84, -22], [-78, -9], [-40, 0], [0, 2], [40, 0], [78, -9], [84, -22], [78, -30], [40, -42], [-40, -42]]);
  F.part(stand, { fill: WOOD.f, shade: WOOD.s, shadeOp: 0.6, glow: WOOD.g, sx: 10, sy: 10, blur: 5, w: 5, over: dab(ellipse(0, -29, 80, 15), '#F0BB80') + `<ellipse cx="0" cy="-29" rx="80" ry="15" fill="none" stroke="${WOOD.ink}" stroke-width="3"/>` + dab(ellipse(4, -28, 46, 9), '#8C4A26', 0.75) + line([[-66, -14], [-46, -8], [-24, -5]], 6, { color: '#FFE9C4', taper: [0.3, 0.2] }) });
  // cone, back wall inside
  const lipY = -218, back = C([[-104, lipY - 6, 'c'], [-86, lipY - 38], [-20, lipY - 56], [60, lipY - 50], [104, lipY - 30, 'c'], [60, lipY + 26], [-60, lipY + 22]]);
  F.part(back, { fill: '#F3D9BE', shade: '#B5745A', shadeOp: 0.5, sx: 0, sy: -14, blur: 8, w: 5 });
  // sticks, back to front
  const S = [[-50, -186, -14, 146, 21, -3, .5], [-14, -186, -4, 176, 21, 2, .4], [26, -186, 5, 160, 21, 0, .6], [58, -190, 14, 142, 20, 3, .5],
    [-60, -184, -21, 114, 21, 2, .3], [-32, -184, -10, 138, 22, 3, .1], [8, -184, 1, 146, 22, -3, .2], [44, -188, 11, 122, 21, 0, .2], [60, -198, 21, 116, 20, 3, .4],
    [-56, -178, -17, 88, 22, 0, 0], [-18, -178, -6, 104, 23, -2, 0], [24, -180, 6, 94, 23, 2, 0], [54, -190, 17, 84, 21, 0, .1]];
  // silhouette behind the sticks
  for (const [x, y, a, l, w] of S) { const r = a * Math.PI / 180, s = w * 0.42, m = (px, py) => [x + px * Math.cos(r) - py * Math.sin(r), y + px * Math.sin(r) + py * Math.cos(r)]; F.edge(poly([m(-w / 2, 0), m(-w / 2, -l), m(-w / 2 + s, -l - 9), m(w / 2 + s, -l - 7), m(w / 2 + s, 0)])); }
  S.forEach((q, i) => { F.raw(fry(...q)); const [x, y, a, l] = q; F.raw(`<g transform="translate(${x} ${y}) rotate(${a})">` + (i % 3 === 0 ? [[-3, .84]] : i % 3 === 1 ? [[1, .72], [-5, .52]] : [[3, .62]]).map(([u, v]) => `<rect x="${u - 3}" y="${-l * v}" width="6" height="6" rx="1.5" transform="rotate(${i * 31} ${u} ${-l * v + 3})" fill="#fff" stroke="#C98A3A" stroke-width="1.3"/>`).join('') + `</g>`); if (i === 3 || i === 8) F.raw(soft(`<path d="M-78 -232Q0 -262 84 -250L78 -190H-70Z" fill="#B5541A" opacity=".5"/>`, 11)); });
  // cone, front wall: stripes run into the tip
  const cone = C([[-104, lipY - 6, 'c'], [-62, lipY + 14], [0, lipY + 22], [58, lipY + 10], [104, lipY - 30, 'c'], [76, -130], [36, -28, 's'], [0, -22], [-34, -28, 's'], [-72, -132]]);
  const N = 13, tip = [2, 16], ray = (i, k) => { const a = Math.PI * (1 - i / N); return [tip[0] + (Math.cos(a) * 118 - tip[0]) * k, tip[1] + (lipY - 10 + Math.sin(a) * 34 - tip[1]) * k]; };
  const stripes = [2, 4, 6, 8, 10].map(i => `<path d="M${ray(i, 1.5)}L${ray(i + 1, 1.5)}L${tip}Z" fill="#FF6B57"/>`).join('');
  F.part(cone, { fill: '#FFFDF6', shade: '#C8746A', shadeOp: 0.62, glow: '#fff', glowOp: 0.35, sx: 22, sy: 8, blur: 11, lx: 10, ly: 6, w: 5.5, detail: stripes + `<path d="${C([[-108, lipY - 6], [-62, lipY + 14], [0, lipY + 22], [58, lipY + 10], [108, lipY - 32]], false)}" transform="translate(0 7)" fill="none" stroke="#fff" stroke-width="5" opacity=".9"/>`,
    over: `<path d="M104 -254L130 -120L-8 -20Q50 -120 58 -214Z" fill="#A8405A" opacity=".16"/>` + line([[60, lipY + 10], [50, -140], [6, -34]], 4, { taper: [1, 0.3], peak: 0.05 }) + line([[-88, lipY + 18], [-74, -160], [-58, -118]], 9, { color: '#fff', taper: [0.4, 0.2], opacity: 0.9 }) });
  return String(F);
}

// ---------- slush ----------
const RED = { f: '#FF4F64', s: '#B8143F', g: '#FF9C9C' }, YEL = { f: '#FFD93B', s: '#F08A1C', g: '#FFF7B0' };
// one lump of crushed ice: a small faceted pebble
function ice(x, y, r, rot, tone) {
  const q = rng(Math.round(x * 7 + y * 13 + 999)), n = 5, p = Array.from({ length: n }, (_, i) => { const a = rot + i / n * TAU + q() * 0.4, m = r * (0.8 + q() * 0.4); return [x + Math.cos(a) * m, y + Math.sin(a) * m * 0.85]; });
  const c = [x - r * 0.12, y - r * 0.1], F = (i, op) => `<path d="M${p[i]}L${p[(i + 1) % n]}L${c}Z" fill="#fff" opacity="${op}"/>`;
  return `<g stroke-linejoin="round"><path d="${poly(p)}" fill="${tone}" stroke="${tone}" stroke-width="4" opacity=".75"/>` + p.map((v, i) => F(i, v[1] < y && v[0] < x + r * 0.4 ? 0.75 : v[1] < y ? 0.45 : 0.14)).join('') + `</g>`;
}
export function slush() {
  const F = new Fig({ contour: 4 }), RY = -252, wall = t => 60 + (98 - 60) * t; // half width at height share t
  // straw behind the dome, bent at the neck
  const straw = tube([[26, -300, 11], [50, -372, 11], [66, -424, 11], [84, -450, 11], [122, -466, 11]], { cap0: 0, cap1: 0 });
  F.part(straw.d, { fill: '#FFFDF6', shade: '#C98A8A', shadeOp: 0.6, sx: 5, sy: 2, blur: 3, w: 5,
    detail: Array.from({ length: 9 }, (_, i) => { const t = 0.02 + i * 0.115, a = straw.at(t), b = straw.at(t + 0.055), c = straw.at(t + 0.105), d = straw.at(t + 0.05); return `<path d="M${a.l}L${b.l}L${c.r}L${d.r}Z" fill="#FF6B57"/>`; }).join('') });
  const e = straw.at(1); F.raw(`<g transform="translate(${e.p}) rotate(-22)">` + cel(ellipse(0, 0, 5, 11), { fill: '#A33B3F', w: 4 }) + `</g>`);
  // umbrella: stick, then canopy
  const ang = -20, u = (x, y) => { const a = ang * Math.PI / 180; return [-62 + x * Math.cos(a) - y * Math.sin(a), -304 + x * Math.sin(a) + y * Math.cos(a)]; };
  F.part(tube([[...u(0, 14), 4], [...u(0, -60), 4], [...u(0, -112), 3.4]], { cap0: 0 }).d, { fill: '#F0BB80', shade: WOOD.s, sx: 2, sy: 1, blur: 1, w: 3.6 });
  const rib = [-66, -42, -14, 16, 44, 66], yb = [-52, -42, -38, -38, -42, -52], tipU = u(0, -112);
  const canopy = C([[...tipU, 'c'], [...u(-34, -92)], [...u(-68, -50), 'c'], [...u(-54, -53)], [...u(-42, -41), 'c'], [...u(-28, -46)], [...u(-14, -37), 'c'], [...u(1, -43)], [...u(16, -37), 'c'], [...u(30, -46)], [...u(44, -41), 'c'], [...u(55, -53)], [...u(68, -50), 'c'], [...u(34, -92)]]);
  F.part(canopy, { fill: '#35C6CF', shade: '#14738F', shadeOp: 0.6, glow: '#C9FBF6', sx: 9, sy: 7, blur: 5, lx: 6, ly: 5, w: 4.6,
    detail: [1, 3].map(i => `<path d="M${tipU}Q${u((rib[i]) * 0.72, -84)} ${u(rib[i], yb[i] + 10)}L${u(rib[i + 1], yb[i + 1] + 10)}Q${u(rib[i + 1] * 0.72, -84)} ${tipU}Z" fill="#FFFDF6"/>`).join(''),
    over: [1, 2, 3, 4].map(i => line([tipU, u(rib[i] * 0.66, -84), u(rib[i], yb[i])], 3, { taper: [0.5, 1], peak: 0.8 })).join('') + line([u(-52, -62), u(-36, -84), u(-18, -98)], 6, { color: '#fff', taper: [0.4, 0.3] }) });
  F.raw(cel(ellipse(...tipU, 5, 5), { fill: '#FF6B57', w: 3.6 }));
  // dome of slush
  const dome = C([[-90, RY + 6, 'c'], [-94, RY - 14], [-82, RY - 36, 's'], [-72, RY - 58], [-44, RY - 70, 's'], [-24, RY - 88], [8, RY - 86, 's'], [36, RY - 84], [56, RY - 64, 's'], [80, RY - 50], [86, RY - 28, 's'], [97, RY - 12], [90, RY + 6, 'c'], [0, RY + 30]]);
  const lumps = (box, count, min, seed, inside, tone) => scatter({ ...box, count, min, seed, inside }).map(([x, y, k]) => ice(x, y, 8 + k * 6, k * 6, tone)).join('');
  F.part(dome, { fill: YEL.f, shade: YEL.s, shadeOp: 0.7, glow: YEL.g, sx: 18, sy: 14, blur: 9, lx: 10, ly: 9, w: 5.5,
    detail: lumps({ x: -80, y: RY - 76, w: 160, h: 84 }, 22, 24, 6, (x, y) => (x / 84) ** 2 + ((y - RY) / 76) ** 2 < 0.95, '#FFC928'), over: dab(C([[-70, RY - 28], [-60, RY - 48], [-40, RY - 58], [-36, RY - 52], [-52, RY - 38], [-60, RY - 22]]), '#fff', 0.92) + shine(-14, RY - 74, 7, 4, -8, 0.95) });
  // cup
  const cup = C([[-100, RY, 'c'], [-82, -130], [-64, -16, 's'], [-40, -2], [0, 2], [40, -2], [64, -16, 's'], [82, -130], [100, RY, 'c'], [60, RY + 21], [0, RY + 27], [-60, RY + 21]]);
  const inner = C([[-93, RY + 4, 'c'], [-75, -130], [-58, -28, 's'], [-34, -17], [0, -14], [34, -17], [58, -28, 's'], [75, -130], [93, RY + 4, 'c'], [60, RY + 24], [0, RY + 30], [-60, RY + 24]]);
  const red = C([[-110, -146, 'c'], [-70, -134], [-40, -146], [-8, -132], [26, -142], [58, -128], [110, -140, 'c'], [90, 10, 'c'], [-90, 10, 'c']]);
  const juice = clip(inner, `<path d="${inner}" fill="${YEL.f}"/>` + soft(`<path d="M-120 -186H120V-120H-120Z" fill="#FF8A3C"/>`, 12) + dab(red, RED.f) + soft(`<path d="M-120 -60H120V10H-120Z" fill="${RED.s}" opacity=".5"/>`, 16) +
    lumps({ x: -84, y: RY + 26, w: 168, h: 84 }, 20, 25, 3, () => true, '#FFC928') + lumps({ x: -70, y: -126, w: 140, h: 104 }, 22, 25, 8, () => true, '#FF6E7C') +
    [[-18, -164, 3.6], [34, -96, 4], [-34, -74, 3.4], [10, -48, 3], [-50, -186, 3.4], [58, -178, 3]].map(([x, y, r]) => `<circle cx="${x}" cy="${y}" r="${r}" fill="none" stroke="#fff" stroke-width="2" opacity=".9"/>`).join(''));
  F.part(cup, { fill: '#DDF6F8', shade: '#3C6C9A', shadeOp: 0.42, sx: 16, sy: 8, blur: 8, w: 5.5, detail: juice + `<path d="${inner}" fill="none" stroke="#fff" stroke-width="3" opacity=".65"/>`,
    over: dab(C([[-82, RY + 34, 's'], [-68, RY + 38, 's'], [-54, -110], [-46, -46, 's'], [-54, -44, 's'], [-66, -110]]), '#fff', 0.72) + dab(C([[-58, RY + 42, 's'], [-51, RY + 43, 's'], [-44, -128, 's'], [-49, -130, 's']]), '#fff', 0.6) + line([[80, RY + 50], [70, -140], [60, -70]], 6, { color: '#fff', taper: [0.3, 0.2], opacity: 0.6 }) + line([[-40, -8], [0, -5], [34, -8]], 4, { color: '#fff', taper: [0.3, 0.3], opacity: 0.9 }) });
  // rim lip in front of the dome and one slow drip
  const lip = C([[-104, RY - 4], [-60, RY + 17], [0, RY + 23], [60, RY + 17], [104, RY - 4], [105, RY + 6], [62, RY + 29], [0, RY + 35], [-62, RY + 29], [-105, RY + 6]]);
  F.part(lip, { fill: '#F2FDFE', shade: '#6FA9C8', shadeOp: 0.7, sx: 3, sy: 4, blur: 2, w: 4.4, contour: 2, over: line([[-88, RY + 11], [-60, RY + 22], [-24, RY + 28]], 4, { color: '#fff' }) });
  const drip = C([[24, RY + 17, 's'], [24, RY + 34], [30, RY + 54], [42, RY + 62], [53, RY + 52], [54, RY + 30], [57, RY + 14, 's'], [41, RY + 12]]);
  F.raw(clip(drip, dab(drip, YEL.f) + soft(`<path d="M10 ${RY}H70V${RY + 20}H10Z" fill="#F7B02A"/>`, 5) + soft(`<path d="M46 ${RY + 14}L49 ${RY + 50}L36 ${RY + 64}H70V${RY + 14}Z" fill="${YEL.s}" opacity=".7"/>`, 4)), line([[24, RY + 20], [24, RY + 36], [30, RY + 54], [42, RY + 62], [53, RY + 52], [54, RY + 34], [57, RY + 17]], 4.8, { taper: [0.5, 0.5] }), shine(34, RY + 40, 3.6, 9, 4, 0.95));
  return String(F);
}

// ---------- tray ----------
export function tray(W = 760) {
  const F = new Fig({ contour: 4.5 }), h = W / 2, H = W * 0.29, th = 34, T = -H - th; // T: y of the back edge
  // plane map: x -1..1, z 0 (back) .. 1 (front edge); past the front edge things hang down
  const M = (x, z) => { const zz = Math.min(z, 1), hw = h * (0.84 + 0.13 * zz), over = Math.max(0, z - 1); return [x * hw * (1 + over * 0.02), T + (H + 2) * (zz * 0.86 + 0.14 * zz * zz) + over * H * 0.62]; };
  const q = (m, y0, y1, r = 34) => K.rpoly([[-h * 0.85 + m, y0], [h * 0.85 - m, y0], [h * 0.985 - m, y1, r * 1.25], [-h * 0.985 + m, y1, r * 1.25]], r), rr = (m, y0, y1) => q(m, y0, y1, Math.max(14, 40 - m * 0.7));
  const body = K.rpoly([[-h * 0.85, T, 40], [h * 0.85, T, 40], [h * 0.985, -th - 8, 60], [h * 0.965, 0, 30], [-h * 0.965, 0, 30], [-h * 0.985, -th - 8, 60]], 30);
  F.part(body, { fill: '#C98B5A', shade: WOOD.s, shadeOp: 0.7, glow: WOOD.g, sx: 12, sy: 14, blur: 8, w: 5.5, detail: [[-0.8, -18], [-0.3, -10], [0.35, -20]].map(([x, y]) => line([[x * h, y], [x * h + 70, y + 3], [x * h + 150, y]], 3.4, { color: WOOD.ink, opacity: 0.6 })).join('') });
  F.raw(cel(rr(0, T, -th), { fill: '#EDB477', shade: '#B8713A', shadeOp: 0.6, glow: '#FFE3B3', sx: 6, sy: 6, blur: 4, w: 4.6 }));
  // hollow
  F.raw(cel(rr(22, T + 15, -th - 15), { fill: '#C6844E', shade: WOOD.s, shadeOp: 0.75, sx: -10, sy: -14, blur: 7, w: 4, detail: [0.18, 0.4, 0.62, 0.84].map(z => `<path d="M${M(-1, z)}L${M(1, z)}" stroke="${WOOD.ink}" stroke-width="3" opacity=".6"/>`).join('') }));
  // check cloth, turned a little, one corner falling over the front edge
  const a = 0.3, ca = Math.cos(a), sa = Math.sin(a), Q = (u, v) => { const x = u * 0.77, z = v * 0.5; return M(x * ca - z * sa * 1.15, 0.71 + x * sa * 0.72 + z * ca * 0.86); }; // u, v in -1..1
  const strip = (f, n = 14) => Array.from({ length: n + 1 }, (_, i) => f(-1 + 2 * i / n));
  const wav = (t, k) => 1 + Math.sin(t * 9 + k) * 0.014;
  const edge = [...strip(t => Q(t, -wav(t, 0))), ...strip(t => Q(wav(t, 2), t)).slice(1), ...strip(t => Q(-t, wav(t, 1))).slice(1), ...strip(t => Q(-wav(t, 3), -t)).slice(1, -1)];
  const nb = 7, bands = [];
  for (let i = 0; i < nb; i++) { const c0 = -1 + 2 * (i + 0.25) / nb, c1 = -1 + 2 * (i + 0.75) / nb; bands.push(poly([...strip(t => Q(t * 1.05, c0)), ...strip(t => Q(-t * 1.05, c1))]), poly([...strip(t => Q(c0, t * 1.05)), ...strip(t => Q(c1, -t * 1.05))])); }
  const cl = poly(edge);
  F.raw(`<g transform="translate(5 9)" opacity=".45">` + soft(dab(cl, '#5A2314'), 4) + `</g>`);
  F.edge(cl, 3); F.raw(cel(cl, { fill: '#FFFDF6', shade: '#8FA8C8', shadeOp: 0.6, sx: 5, sy: 7, blur: 5, w: 4.6, detail: bands.map(d => dab(d, '#FF6B57', 0.55)).join(''),
    over: soft(`<path d="M${-h} ${-th - 1}H${h}V20H${-h}Z" fill="#7A3A58" opacity=".24"/>`, 1.5) }));
  return String(F);
}

// ---------- flag: the cooking timer ----------
// level 0..1 moves the pennant from the foot to the top; target 1..3 = the notch marked by the brass star
export const FLAG_NOTCH = [-76, -114, -152];
export function flag(level = 0.5, target = 2) {
  const F = new Fig({ contour: 3.6 }), l = Math.max(0, Math.min(1, level)), y0 = -46, y = y0 + (FLAG_NOTCH[2] - y0) * l;
  // round iron weight
  F.part(C([[-44, -26], [-48, -16], [-42, -5], [-22, 1], [0, 2], [22, 1], [42, -5], [48, -16], [44, -26], [24, -36], [0, -39], [-24, -36]]), { fill: '#2F6FB8', shade: '#0E2148', shadeOp: 0.75, glow: '#8CC8FF', sx: 9, sy: 9, blur: 5, lx: 6, ly: 5, w: 5,
    over: dab(ellipse(0, -27, 42, 10), '#5A9FE0', 0.75) + dab(ellipse(1, -28, 14, 4.4), '#17355E', 0.85) + line([[-39, -14], [-28, -8], [-12, -5]], 5.5, { color: '#fff', taper: [0.4, 0.2], opacity: 0.95 }) });
  // pole with three carved notches on its left side
  const L = -8, R = 8, nick = n => [[L, n - 7, 'c'], [L + 8, n, 'c'], [L, n + 7, 'c']];
  F.part(poly([[L, -174], ...nick(FLAG_NOTCH[2]), ...nick(FLAG_NOTCH[1]), ...nick(FLAG_NOTCH[0]), [L - 1, -31], [L, -28.4], [L + 2.4, -26], [L + 5, -25], [R - 5, -25], [R - 2.4, -26], [R, -28.4], [R + 1, -31], [R, -174]]), { fill: '#E3A768', shade: WOOD.s, shadeOp: 0.7, glow: '#FFE3B3', sx: 6, sy: 0, blur: 2.5, lx: 3, ly: 0, w: 4.4,
    over: line([[-2, -168], [-1, -150], [-2, -134]], 2.6, { color: '#FFF0D0' }) });
  F.part(ellipse(0, -180, 11.5, 11), { fill: '#FFC93C', shade: '#C9721A', glow: '#FFF3B0', sx: 5, sy: 5, blur: 3, lx: 3, ly: 3, w: 4.4, over: shine(-4, -184, 3, 2.4, -20, 1) });
  // brass star on the target notch
  const ty = FLAG_NOTCH[target - 1], st = Array.from({ length: 10 }, (_, i) => { const a = -Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 9.4 : 19; return [-30 + Math.cos(a) * r, ty + 1 + Math.sin(a) * r, ...(i % 2 ? [] : ['s'])]; });
  F.raw(line([[-20, ty], [-6, ty]], 6, { taper: [1, 1] }));
  F.part(C(st, true, 0.2), { fill: '#FFC93C', shade: '#B8620E', shadeOp: 0.7, glow: '#FFF6C0', sx: 5, sy: 5, blur: 2.5, lx: 3, ly: 3, w: 4, over: shine(-35, ty - 4, 3.4, 2.4, -30, 1) });
  // pennant: a plump coral wave on a brass ring
  const pen = C([[9, -23, 'c'], [34, -27], [56, -17], [80, -14], [100, -3, 'c'], [74, 2], [54, 8], [32, 18], [9, 17, 'c']]);
  F.sub(new Fig({ contour: 3.2 }).part(pen, { fill: '#FF6B57', shade: '#B8223E', shadeOp: 0.65, glow: '#FFC0A0', sx: 6, sy: 8, blur: 4, lx: 4, ly: 4, w: 4.6, over: soft('<path d="M44 -26Q54 -4 42 20L56 18Q66 -4 58 -26Z" fill="#B8223E" opacity=".45"/>', 3) + line([[17, -15], [30, -18], [42, -14]], 5, { color: '#fff', taper: [0.4, 0.2] }) })
    .part(C([[-12, -23, 's'], [0, -26], [12, -23, 's'], [13, -3], [12, 17, 's'], [0, 21], [-12, 17, 's'], [-13, -3]]), { fill: '#FF6B57', shade: '#B8223E', shadeOp: 0.7, glow: '#FFC0A0', sx: 6, sy: 4, blur: 3, lx: 4, ly: 3, w: 4.4, over: shine(-5, -10, 2.6, 6, 0, 0.9) }), { y: y + 2 });
  return String(F);
}
