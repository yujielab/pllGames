// water.mjs: the water between the piers with ONE big rolling cartoon wave. tide -1 (at our counter) .. +1 (over the rival's deck).
import * as B from './paint.mjs';
import { SEA } from './far.mjs';
import { foam, foamLine } from './shop.mjs';
import { tube } from '../../lib/toon.mjs';
const { rng, R, C, P, mix, tone, fx, blur, glow, grad, strokes, flat, dab, clip, dry, mul, sample, poly, lerp, clamp } = B;
const TOPY = 436, W = 2350;
const q3 = (t, a, b, c) => t < 0 ? lerp(b, a, -t) : lerp(b, c, t);                // value at -1, 0, +1
/** Where the wave stands: foot line y, scale and x of the crest (plate coordinates). Same numbers the game needs to put spray or a surfer on it. */
export const wavePos = tide => { const t = clamp(tide, -1, 1); return { x: q3(t, 850, 850, 900), y: q3(t, 566, 488, 422), s: q3(t, 1.55, 1.1, .86) }; };

function near() {                                                               // darker, longer ripples in front; fades into the far sea
  const r = rng(51), g = grad([[0, SEA[3], 0], [.35, '#38A8BC', .55], [1, '#2389A6', .95]]); let o = g.def + `<rect x="0" y="${TOPY}" width="${W}" height="${580 - TOPY}" fill="${g.fill}"/>`, a = '', b = '';
  for (let i = 0; i < 90; i++) { const u = r(), y = TOPY + 14 + u * 110; a += P(flat(R(r, -40, W + 40), y, R(r, 110, 260), 5 + u * 13, R(r, -1.5, 1.5), r, { rag: 1.4, taper: .5, bend: R(r, -4, 4) }), tone(['#7BD6D6', '#46B4C4', '#2590AC', '#1D7C9C'], u * .5 + R(r, 0, .5)), R(r, .3, .6)); }
  for (let i = 0; i < 80; i++) { const u = r(), y = TOPY + 14 + u * 90, x = R(r, -20, W + 20), l = R(r, 26, 90) * (.7 + u * .6); b += P(dab(x, y, l, 2.4 + u * 3, r, R(r, -2, 2)), '#F2FBF4', R(r, .4, .85)) + (r() < .4 ? P(dab(x + l * .5, y + 6, l * .5, 2 + u * 2, r), '#F2FBF4', .5) : ''); }
  return o + fx('silkH', a) + fx('e1', b);
}
// One foam finger: root on the lip, fat, curling, with a round tip like a glove finger
const finger = (x, y, ang, len, w, curl) => { const a = ang * Math.PI / 180, S = []; let px = x, py = y, q = a; for (let i = 0; i <= 5; i++) { S.push([px, py, w * [1.7, 1.25, .98, .84, .74, .56][i]]); px += Math.cos(q) * len / 5; py += Math.sin(q) * len / 5; q += curl * (.5 + i * .35) * Math.PI / 180; } return S; };
const fingers = (list, cap0 = 1) => { const T = list.map(a => finger(...a)), D = T.map(s => tube(s, { cap0 }).d).join(''), hi = T.map(s => tube(s.slice(0, 5).map(([x, y, w]) => [x - w * .34, y - w * .36, w * .36])).d).join(''); return [D, hi]; };

export function wave(tide = 0) {
  const t = clamp(tide, -1, 1), { x: X, y: Y, s: S } = wavePos(t), r = rng(63), up = Math.max(0, t), dn = Math.max(0, -t), T = p => [X + p[0] * S, Y + p[1] * S, ...(p[2] != null ? [p[2]] : [])], c = (q, cl = true) => C(q.map(T), cl), k = S;
  // crest line from the left tail over the top to the receding right shoulder
  const back = [[-640, 10], [-500, 0], [-370, -24], [-250, -66], [-150, -114], [-70, -146], [10, -158]];
  const ridge = [[10, -158], [70, -140], [122, -106], [190, -80], [270, -66], [380, -36], [500, -24], [650, -2], [760, 9]];
  const body = [...back, ...ridge.slice(1)], hull = c([[-640, 10, 'c'], ...back.slice(1), ...ridge.slice(1, -1), [760, 9, 'c'], [600, 30], [380, 44], [140, 50], [-140, 48], [-420, 34]]);
  const g = grad([[0, '#8FE4DA'], [.28, '#4EC6CC'], [.62, '#2BA0BA'], [1, '#2287A6']]); let o = '';
  const eg = grad([[0, '#000'], [.1, '#fff'], [.78, '#fff'], [.97, '#000']], 0, 0, 1, 0), eid = B.uid('we');
  o += `${eg.def}<mask id="${eid}" maskUnits="userSpaceOnUse" x="${X - 660 * S}" y="${Y - 220 * S}" width="${1440 * S}" height="${330 * S}"><rect x="${X - 660 * S}" y="${Y - 220 * S}" width="${1440 * S}" height="${330 * S}" fill="${eg.fill}"/></mask><g mask="url(#${eid})">`;
  // soft shadow of the wave on the sea
  o += mul(blur(P(c([[-420, 40, 's'], [100, 36], [520, 34, 's'], [160, 72], [-200, 66]]), '#1C6D92', .5), 10));
  o += g.def + fx('e2', P(hull, g.fill));
  // back of the wave: brush marks climb the slope, light where the sun hits the upper left
  let a = ''; for (let i = 0; i < 120; i++) { const u = r(), v = Math.pow(r(), .8), px = lerp(-600, 30, u), top = lineY(back, px), py = lerp(top, 40, v), ang = Math.atan2(lineY(back, px + 20) - lineY(back, px - 20), 40) * 180 / Math.PI * (1 - v * .85); const [x, y] = T([px, py]); a += P(flat(x, y, R(r, 60, 150) * k, R(r, 7, 17) * k, ang + R(r, -4, 4), r, { rag: 1.3, taper: .5, bend: -4 }), tone(['#BDF3E4', '#7FDDD6', '#48BECB', '#2B9FBA', '#1F83A4'], v * .75 + u * .12 + R(r, -.16, .2)), R(r, .35, .7)); }
  o += clip(hull, fx('silkH', a));
  // the hollow face: dark deep water under the lip, glowing green near the top where the sun shines through
  const faceTop = [[0, -146], [60, -132], [122, -98], [190, -73], [270, -59], [380, -30], [500, -19], [650, 1]], face = c([[-6, -112, 'c'], [40, -122], [84, -118], ...faceTop.slice(2, -1), [660, 4, 'c'], [470, 22], [280, 32], [120, 34], [30, 22], [-24, -4], [-52, -40], [-48, -78]]);
  const fg = grad([[0, '#7FE3CF'], [.2, '#38BDBE'], [.5, '#1B86A2'], [.8, '#176F92'], [1, '#2A93AE']], .1, 0, .3, 1); o += fg.def + fx('e1', P(face, fg.fill));
  let b = ''; for (let i = 0; i < 21; i++) { const u = i / 20, px = lerp(-34, 560, Math.pow(u, 1.2)) + R(r, -10, 10), h = -lineY(faceTop, px), w = 1 + u; for (let j = 0; j < 2; j++) { const q = px + R(r, -8, 8), p = [[q + 34 + u * 130, -h + 5 + u * 8], [q + 6 + u * 40, -h * .68], [q - 12, -h * .2], [q + 2 + u * 40, 13 + 6 * (1 - u)], [q + 50 + u * 170, 27 - u * 14]].map(T), d = tube(p.map(([x, y], n) => [x, y, [.5, 2.4, 4.6, 3, .5][n] * k * (1.25 - u * .55) * R(r, .5, 1.6)])).d; b += P(d, r() < .5 ? '#A4EEDB' : r() < .5 ? '#49C8CB' : '#0F5F86', R(r, .3, .6) * (1 - u * .45)); } }
  o += clip(face, fx('e1', b) + glow(...T([200, -70]), 260 * k, 46 * k, '#D8FFE6', .5) + mul(glow(...T([10, -50]), 90 * k, 90 * k, '#0E4F7C', .75)));
  o += '</g>' + fx('e1', P(tube([[-10, -108, .5], [-46, -80, 2.4], [-52, -40, 4], [-22, -4, 4], [34, 24, 2.6], [120, 35, .5]].map(([x, y, w]) => [...T([x, y]), w * k])).d, '#BDF3E4', .85) + P(tube([[-58, -72, .4], [-62, -36, 3], [-32, 2, 3.4], [30, 34, .4]].map(([x, y, w]) => [...T([x, y]), w * k])).d, '#7FDDD6', .7));
  // the lip: thrown forward over the hollow, sunlit skin on top, foam fingers at the edge
  const drop = lerp(0, 10, dn) - 12 * up, lip = [[-96, -136], [-40, -156], [20, -166], [84, -158 + drop * .3], [136, -130 + drop * .6], [166, -92 + drop], [168, -62 + drop, 's'], [146, -74 + drop], [118, -96 + drop * .6], [74, -112], [22, -110], [-28, -96], [-70, -92]], lipD = c(lip);
  const mid = B.uid('lm'), mg = grad([[0, '#000'], [.2, '#000'], [.37, '#fff'], [1, '#fff']], 0, 0, 1, 0), lg = grad([[0, '#D2F8EA'], [.45, '#79DBD6'], [1, '#3BB3C4']], .1, 0, .6, 1); o += clip(face, mul(blur(P(c([[-60, -90], [20, -98], [90, -92], [150, -60 + drop], [130, -44 + drop], [60, -70], [-30, -60]]), '#0E4F7C', .6), 7 * k))) + `${mg.def}<mask id="${mid}" maskUnits="userSpaceOnUse" x="${X - 200 * S}" y="${Y - 260 * S}" width="${500 * S}" height="${330 * S}"><rect x="${X - 200 * S}" y="${Y - 260 * S}" width="${500 * S}" height="${330 * S}" fill="${mg.fill}"/></mask>` + lg.def + `<g mask="url(#${mid})">` + fx('e1', P(lipD, lg.fill));
  let l = ''; for (let i = 0; i < 18; i++) { const v = i / 15; const sp = [[-90, -128], [-20, -140], [50, -140], [110, -116 + drop * .5], [156, -74 + drop]].map(([x, y], n) => T([x + R(r, -4, 4), y + (v - .5) * [16, 30, 38, 26, 14][n]])); l += P(tube(sp.map(([x, y], n) => [x, y, [.4, 2, 2.6, 2.2, .6][n] * k * R(r, .5, 1.3)])).d, v < .4 ? '#F4FFF6' : r() < .5 ? '#A8EEE2' : '#2F9FB8', R(r, .35, .7)); }
  o += clip(lipD, fx('e1', l)) + '</g>';
  // foam: fingers first, then the crest clumps that hide their roots
  const F = [[156, -122, 20 - 34 * up, 40, 8.5, 15], [172, -98, 38 - 30 * up, 52, 10, 15], [176, -74, 62 - 28 * up, 46, 10.5, 17], [160, -70, 88 - 18 * up, 46, 9.5, 20], [140, -82, 94 - 8 * up, 38, 8.5, 20], [116, -97, 100, 26, 8.5, 20], [92, -108, 104, 15, 7, 18]].map(([x, y, a1, n, w, q]) => [...T([x, y + drop * clamp((x - 40) / 110)]), a1, n * S, w * S, q]);
  const [fd, fh] = fingers(F);
  o += `<g transform="translate(${3 * k} ${5 * k})">${fx('e1', P(fd, '#6FB9CC'))}</g>` + fx('e1', P(fd, '#F4FCF8')) + P(fh, '#FFFFFF', .9);
  const crest = sample([[-190, -98], [-120, -132], [-50, -158], [14, -170], [80, -164 + drop * .3], [132, -138 + drop * .6], [160, -106 + drop], [160, -84 + drop], [136, -87 + drop], [104, -105 + drop * .5], [74, -112]].map(T), false, 6 * k), cl = [];
  crest.forEach(([x, y], i) => { const u = i / crest.length, q = (u < .72 ? 4 + 11 * Math.pow(Math.sin(u / .72 * Math.PI * .72 + .1), 1.1) : lerp(8.4, 3.4, (u - .72) / .28)) * k; if (i % 2 === 0 || u > .75) cl.push([x + R(r, -3, 3) * k, y + R(r, -3, 5) * k, q * R(r, .6, 1.2)]); });
  // tufts blown off the top
  for (const [dx, dy, q] of [[-34, -172, 9], [-14, -184, 6], [44, -184, 10], [58, -198, 5.5], [104, -172, 8], [122, -188, 4.5], [-88, -156, 6], [150, -152, 7]]) cl.push([...T([dx, dy + drop * .2]), q * S * (r() * .3 + .85)]);
  o += foamLine([[104, -112], [150, -88], [200, -77], [280, -63], [390, -34], [500, -23]].map(T), 11 * k, 3) + foamLine([[520, -20], [570, -13], [640, -2]].map(T), 6 * k, 5) + foam(cl.sort((p, q) => q[2] - p[2]), 8);
  // foam streaming down the back
  o += foamLine([[-560, 3], [-440, -10], [-320, -40], [-230, -78], [-170, -108]].map(T), 5.5 * k, 6);
  let v = ''; for (const [v0, x0, x1, w] of [[.1, -330, -90, 4.2], [.22, -300, -50, 5], [.36, -360, -70, 4], [.52, -260, -40, 4.4], [.7, -420, -90, 3.6]]) for (let px = x0; px < x1;) { const l = R(r, 16, 52), m = px + l / 2, sl = Math.atan2(lineY(back, m + 24) - lineY(back, m - 24), 48) * 180 / Math.PI * (1 - v0 * .85), fade = Math.sin(clamp((m - x0) / (x1 - x0)) * Math.PI); v += P(dab(...T([m, lerp(lineY(back, m), 42, v0) + 4 * Math.sin(m / 21)]), l * k, w * k * R(r, .6, 1.3) * (.4 + .6 * fade), r, sl), '#F2FCF6', .35 + .45 * fade); px += l * R(r, .75, 1.6); }
  o += clip(hull, fx('e1', v));
  // churning foot, big where the lip lands
  o += foamLine([[-300, 40], [-160, 50], [0, 54], [150, 52], [300, 46], [420, 42]].map(T), 9 * k, 9) + foamLine([[330, 34], [420, 29], [520, 22]].map(T), 6 * k, 2);
  const boil = []; for (let i = 0; i < 26; i++) { const u = r(), px = 150 + (r() + r() - 1) * 120; boil.push([...T([px, 34 + (r() - .5) * 26]), (4 + 11 * u * (1 - Math.abs(px - 150) / 170)) * k]); } boil.sort((p, q) => p[1] - q[1]); o += foam(boil, 14);
  if (up > .3) { const z = (up - .3) / .7, Bz = []; for (let i = 0; i < 46; i++) { const u = r(), e = Math.sin(u * Math.PI); Bz.push([...T([lerp(130, 470, u), lerp(-54, -6, u) - R(r, -6, 26) * e * z]), R(r, 4, 14) * z * (.35 + .65 * e) * k]); }
    const J = [[190, -66, -84, 40, 9, 16], [240, -58, -66, 52, 10, 18], [296, -46, -74, 40, 9, 20], [350, -34, -58, 36, 8, 20], [404, -26, -50, 24, 6, 22]].map(([x, y, a1, n, w, q]) => [...T([x, y]), a1, n * S * z, w * S * (.4 + .6 * z), q]), [jd, jh] = fingers(J);
    o += `<g transform="translate(3 4)">${fx('e1', P(jd, '#6FB9CC'))}</g>` + fx('e1', P(jd, '#F4FCF8')) + P(jh, '#FFFFFF', .9) + foam(Bz.sort((p, q) => p[1] - q[1]), 21); }
  // flying drops
  let d = '', dh = ''; for (let i = 0; i < 13; i++) { const an = R(r, -150, -10) * Math.PI / 180, e = R(r, 54, 118), x = 96 + Math.cos(an) * e * 1.25, y = -132 + drop + Math.sin(an) * e * .62, q = R(r, 2.4, 6.4) * k, [px, py] = T([x, y]); d += B.C([[px - q, py], [px, py - q * 1.15], [px + q, py], [px, py + q]]); dh += B.C([[px - q * .6, py - q * .2], [px - q * .1, py - q * .8], [px + q * .2, py - q * .2], [px - q * .2, py + q * .2]]); }
  return o + `<g transform="translate(1.5 2.5)">${P(d, '#6FB9CC')}</g>` + P(d, '#EAFAF6') + P(dh, '#FFFFFF');
}
function lineY(line, x) { let i = 0; while (i < line.length - 2 && x > line[i + 1][0]) i++; const a = line[i], b = line[i + 1], u = clamp((x - a[0]) / (b[0] - a[0])), e = u * u * (3 - 2 * u); return lerp(a[1], b[1], (u + e) / 2); }

/** Water between the piers, with the wave. Draw after the rival's shop (and his chef and ledge), before counter(). */
export const water = ({ tide = 0 } = {}) => near() + wave(tide);

/** What comes over our own counter: draw AFTER counter(), only visible for tide < -0.25. */
export function splash({ tide = 0 } = {}) {
  const k = clamp((-tide - .25) / .75); if (k <= 0) return '';
  const r = rng(91), Y = 512, x0 = 1010 - 330 * k, x1 = 1010 + 380 * k, cx = 1000, top = [], bot = [], n = 24;
  for (let i = 0; i <= n; i++) { const u = i / n, x = lerp(x0, x1, u), e = Math.sin(u * Math.PI); top.push([x, Y - 8 * e]); bot.push([x, Y + 6 + e * (26 + 34 * k) * (.5 + .5 * Math.abs(Math.sin(i * .72 + .6)))]); }
  const d = C([[...top[0], 's'], ...top.slice(1, -1), [...top[n], 's'], ...bot.slice(1, -1).reverse()]), g = grad([[0, '#BFF1E8', .95], [.5, '#6FD0D4', .82], [1, '#A9E6E2', .75]]);
  let o = `<g transform="translate(5 7)">${mul(blur(P(d, '#54728C', .5), 5))}</g>` + g.def + fx('e1', P(d, g.fill)), s = '';
  for (let i = 0; i < 20; i++) { const u = r(), x = lerp(x0 + 60, x1 - 60, u); s += P(dab(x, Y + R(r, 6, 46), R(r, 30, 90), R(r, 3, 6), r, R(r, -3, 3)), r() < .7 ? '#F4FFFA' : '#3FA9BE', .7); }
  o += clip(d, fx('e1', s)) + foamLine(bot.slice(1, -1), 6.5, 4);
  // a cartoon crown of water: one sheet whose points end in round drops, a pale one in front of a deeper one
  const crown = (list, base, sd) => { const z = rng(sd), pts = [], tips = []; let last = null;
    for (const [x0, a, l0, w0] of list) { const l = l0 * k * R(z, .9, 1.1), w = w0 * (.55 + .45 * k), an = a * Math.PI / 180, dx = Math.cos(an), dy = Math.sin(an), nx = -dy, ny = dx, px = cx + x0 * k, b = (dx < 0 ? -1 : 1) * l * .14, at = (u, v, bend) => [px + dx * l * u + nx * w * v + b * bend, base + dy * l * u + ny * w * v + Math.abs(b) * bend * .5];
      const p = [at(.42, -.62, .05), at(.78, -.42, .5), at(.94, -.72, 1), at(1.1, 0, 1.25), at(.96, .72, 1.05), at(.78, .42, .5), at(.42, .62, .05)];
      if (last) pts.push([(last + px) / 2, base - R(z, 8, 20) * k]); pts.push(...p); last = px; const t = at(1.1, 0, 1.25); if (l > 40) tips.push([t[0] + dx * w * 1.5, t[1] + dy * w * 1.5, w * .5], ...(z() < .5 ? [[t[0] + dx * w * 2.8 + b * .3, t[1] + dy * w * 2.4, w * .28]] : [])); }
    const a = cx + list[0][0] * k - 26 * k, e = cx + list[list.length - 1][0] * k + 26 * k; return [C([[a, base + 6, 's'], ...pts, [e, base + 6, 's'], [lerp(a, e, .8), base + 22], [cx, base + 30], [lerp(a, e, .2), base + 22]]), tips]; };
  const [bk, bt] = crown([[-250, -140, 62, 10], [-176, -118, 104, 13], [-104, -108, 80, 11], [-24, -93, 126, 15], [64, -83, 92, 12], [140, -72, 118, 14], [220, -54, 78, 11], [286, -40, 46, 8]], Y - 4, 5), [fr, ft] = crown([[-300, -152, 42, 8], [-214, -132, 74, 11], [-140, -112, 58, 9], [-66, -102, 98, 14], [18, -88, 74, 11], [100, -78, 96, 13], [180, -62, 62, 10], [256, -48, 64, 9], [324, -32, 32, 6]], Y + 2, 9);
  const g1 = grad([[0, '#D6F6EC'], [.55, '#74D3D4'], [.8, '#5CC6CC', .8], [1, '#5CC6CC', 0]]), g2 = grad([[0, '#FFFFFF'], [.5, '#E4F9F3'], [.74, '#B5EBE6', .95], [1, '#9FE2E0', 0]]), g4 = grad([[0, '#F2FCF8', .9], [.6, '#F2FCF8', .6], [.75, '#F2FCF8', 0], [1, '#F2FCF8', 0]]), g3 = grad([[0, '#3E9DB6'], [.6, '#3E9DB6', .8], [.85, '#3E9DB6', 0], [1, '#3E9DB6', 0]]);
  o += g1.def + g2.def + g3.def + g4.def + fx('e1', P(bk, g1.fill)) + `<path d="${bk}" fill="none" stroke="${g4.fill}" stroke-width="3"/>` + foam(bt, 3) + `<g transform="translate(3 4)" opacity=".8">${fx('e1', P(fr, g3.fill))}</g>` + fx('e1', P(fr, g2.fill)) + clip(fr, blur(`<path d="${fr}" transform="translate(-5 -5)" fill="none" stroke="#5CC3CC" stroke-width="7" opacity=".4"/>`, 2.5)) + foam(ft, 4);
  const cl = []; for (let i = 0; i < 64; i++) { const u = r(), e = Math.sin(u * Math.PI); cl.push([lerp(x0 + 20, x1 - 20, u), Y + 4 - e * R(r, -12, 12) * k, R(r, 4, 12) * (.4 + .6 * e) * (.5 + .5 * k)]); } o += foam(cl.sort((a, b) => a[1] - b[1]), 6);
  let q = '', h = ''; for (let i = 0; i < 30; i++) { const a = R(r, -165, -15) * Math.PI / 180, e = R(r, 90, 170) * k, x = cx + Math.cos(a) * e * 2.2, y = Y + Math.sin(a) * e * .8, z = R(r, 2.4, 6.5); q += C([[x - z, y], [x, y - z * 1.15], [x + z, y], [x, y + z]]); h += C([[x - z * .6, y - z * .2], [x - z * .1, y - z * .8], [x + z * .2, y - z * .2], [x - z * .2, y + z * .2]]); }
  // a few drops that landed on the planks
  for (const [x, y, z] of [[-300, 62, 8], [-160, 78, 6], [40, 84, 9], [210, 74, 7], [360, 56, 8], [-60, 96, 5]]) { const px = cx + x * k, py = Y + y; o += P(dab(px + 2, py + 3, z * 3.4, z * 1.3, r), '#54728C', .4) + P(dab(px, py, z * 3.2, z * 1.3, r), '#BDEBE6', .9) + P(dab(px - z * .5, py - z * .2, z * 1.2, z * .4, r), '#FFFFFF', .95); }
  return o + `<g transform="translate(2 3)">${P(q, '#6FB9CC')}</g>` + P(q, '#EAFAF6') + P(h, '#FFFFFF');
}
