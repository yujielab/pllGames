// screen.mjs: things that cover the picture. ink(seed) glossy splat (inked), fog(seed) painted swirls (no ink lines), burst(text) comic burst with a word.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, at, svg, sample, poly, rng, uid, text } from '../../lib/toon.mjs';
import { strokes } from '../../lib/paint.mjs';
const orient = p => { let a = 0; p.forEach((q, i) => { const n = p[(i + 1) % p.length]; a += q[0] * n[1] - n[0] * q[1]; }); return a < 0 ? p.slice().reverse() : p; };
const pts = d => d.replace(/[MZ]/g, '').split('L').map(q => q.split(',').map(Number));
// ---------- ink: origin = centre, about 560 x 560 with drips ----------
export function inkShape(seed = 1, { arms = 9, drips = 4, k = 1 } = {}) {
  const r = rng(seed * 97 + 5), P = [], dots = [], blobs = [], N = arms;
  for (let i = 0; i < N; i++) { // fat lobes, some long, some short: pow!
    const a = Math.PI * (.86 + 1.28 * (i + .5 + (r() - .5) * .7) / N), big = r(), L = 176 + big * big * 96 + (i % 2) * 16, w = 17 + r() * 17, c = Math.cos(a) * 1.16, s = Math.sin(a) * .94;
    P.push(tube([[c * 92, s * 92, w * 3], [c * 138, s * 138, w * 1.5], [c * (138 + (L - 138) * .55), s * (138 + (L - 138) * .55), w * .82], [c * L, s * L, w]]).d);
    blobs.push([c * L, s * L, w]);
    if (r() < .5) { const q = L + w + 20 + r() * 26, e = 7 + r() * 9; dots.push([c * q, s * q, e, a]); }
  }
  P.push(poly(sample([...Array(11)].map((_, i) => { const a = i / 11 * Math.PI * 2, m = 124 + r() * 34; return [Math.cos(a) * m * 1.2, Math.sin(a) * m * .98]; }), true, 5)));
  const dr = []; for (let i = 0; i < drips; i++) { const x = -132 + (i + .2 + r() * .6) * 264 / drips, l = 176 + r() * 130, w = 12 + r() * 8; P.push(tube([[x, 40, w * 2.4], [x, 112, w * 1.7], [x + 2, 112 + (l - 112) * .6, w * .8], [x, l, w * 1.4]]).d); dr.push([x, l, w]); }
  const all = [...P.map(d => orient(pts(d))), ...dots.map(([x, y, e, a]) => orient(sample([[x + Math.cos(a) * e * 1.5, y + Math.sin(a) * e * 1.5], [x - Math.sin(a) * e, y + Math.cos(a) * e], [x - Math.cos(a) * e * 1.2, y - Math.sin(a) * e * 1.2], [x + Math.sin(a) * e, y - Math.cos(a) * e]], true, 3)))];
  return { d: all.map(p => poly(p.map(q => [q[0] * k, q[1] * k]))).join(''), dr, blobs, dots };
}
export function ink(seed = 1, o = {}) {
  const { d, dr, blobs } = inkShape(seed, o), c = '#fff';
  const gl = line([[-122, -8], [-112, -58], [-70, -92], [-30, -100]], 24, { color: c, taper: [.6, .5] }) + shine(12, -102, 13, 9, 8, 1) + line([[96, 62], [116, 30], [120, -4]], 11, { color: '#A796F5', taper: [.2, .2], opacity: .9 }) + line([[-60, 92], [-20, 104], [30, 100]], 9, { color: '#A796F5', taper: [.2, .2], opacity: .7 }) +
    blobs.map(([x, y, w]) => shine(x - w * .34, y - w * .36, w * .3, w * .2, -30, .95)).join('') + dr.map(([x, l, w]) => shine(x - w * .5, l - w * .3, w * .26, w * .6, 8, .95) + line([[x - w * .3, 116], [x - w * .34, 150]], 5, { color: '#8E7DE6', taper: [.3, .3] })).join('');
  return `<path d="${d}" fill="none" stroke="#FFFDF6" stroke-width="17" stroke-linejoin="round" opacity=".85"/><path d="${d}" fill="${INK}" stroke="${INK}" stroke-width="9" stroke-linejoin="round" transform="translate(1.4 2)"/>` + cel(d, { fill: '#35296A', shade: '#0F0826', shadeOp: .95, glow: '#7C68D8', glowOp: .8, sx: 15, sy: 17, lx: 9, ly: 9, blur: 9, w: 0, over: gl });
}
// ---------- fog: soft painted swirls, origin = centre, about 760 x 360. Self-contained, no paintDefs needed ----------
export function fog(seed = 1, { op = 1 } = {}) {
  const r = rng(seed * 31 + 7), q = uid('fg'), b = uid('fb'), b2 = uid('fb');
  const spiral = (x, y, R, dir, turns, lead) => { const p = [], n = 22, a1 = lead < 0 ? Math.PI * .5 : Math.PI * .5; p.push([x + lead * R * 2.5, y + R * .82], [x + lead * R * 1.2, y + R * 1.02]); for (let i = 0; i <= n; i++) { const u = i / n, a = a1 + dir * u * turns * Math.PI * 2, m = R * (1 - u * .86); p.push([x + Math.cos(a) * m * 1.22, y + Math.sin(a) * m * .92]); } return p; };
  const S = [[-196, -26, 92, 1, 1.35, 1], [66, -78, 70, -1, 1.25, -1], [222, 26, 88, -1, 1.35, -1], [-32, 72, 62, 1, 1.2, 1], [-318, 62, 48, 1, 1.15, 1], [344, -62, 42, -1, 1.15, -1]].map(([x, y, R, d, t, l]) => [x + (r() - .5) * 46, y + (r() - .5) * 34, R * (.88 + r() * .26), d, t, l]);
  let mass = '', mid = '', hi = '', sh = '';
  for (const [x, y, R] of S) mass += `<ellipse cx="${x}" cy="${y}" rx="${R * 1.62}" ry="${R * 1.22}"/>`;
  mass += '<ellipse cx="0" cy="34" rx="380" ry="96"/>';
  for (const s of S) { const p = spiral(...s), w = s[2] * .42; mid += line(p, w * 1.25, { color: '#F6FBFF', taper: [.05, .35], peak: .5 }); sh += line(p.map(a => [a[0] + w * .3, a[1] + w * .52]), w * .8, { color: '#8FA3D6', taper: [.05, .2], peak: .5 }); hi += line(p.map(a => [a[0] - w * .1, a[1] - w * .2]), w * .42, { color: '#FFFFFF', taper: [.05, .2], peak: .45 }); }
  return `<g opacity="${op}"><defs><filter id="${q}" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="2.4" result="s"/><feTurbulence type="fractalNoise" baseFrequency=".02 .03" numOctaves="3" seed="${seed * 3 + 2}" result="n"/><feDisplacementMap in="s" in2="n" scale="13" xChannelSelector="R" yChannelSelector="G"/></filter><filter id="${b}" x="-30%" y="-40%" width="160%" height="180%"><feGaussianBlur stdDeviation="24"/></filter><filter id="${b2}" x="-10%" y="-20%" width="120%" height="140%"><feGaussianBlur stdDeviation="7"/></filter></defs>` +
    `<g fill="#D9E3F6" opacity=".9" filter="url(#${b})">${mass}</g><g filter="url(#${b2})" opacity=".75">${sh}</g><g filter="url(#${q})" opacity=".96">${mid}</g><g filter="url(#${q})">${hi}</g></g>`;
}
// ---------- burst ----------
export function burst(word, { size: want = 96, seed = word.charCodeAt(0), rot = -5 } = {}) {
  const size = 96;
  const ch = [...word], step = size * 1.02, wide = ch => /[！!]/.test(ch) ? .62 : 1, tot = ch.reduce((s, c) => s + wide(c), 0) * step, r = rng(seed), n = 17;
  const star = (g, s) => { const q = rng(seed + s), o = []; for (let i = 0; i < n * 2; i++) { const a = (i + (i % 2 ? 0 : (q() - .5) * .5)) / (n * 2) * Math.PI * 2 - .4, k = i % 2 ? 0 : size * (.3 + q() * .3), rx = tot * .56 + size * .12 + g, ry = size * .66 + g; o.push([Math.cos(a) * (rx + k), Math.sin(a) * (ry + k * .92)]); }
    return 'M' + o[0].map(v => v.toFixed(1)) + o.map((p, i) => { const e = o[(i + 1) % o.length], m = [(p[0] + e[0]) / 2 * .965, (p[1] + e[1]) / 2 * .965]; return `Q${m.map(v => v.toFixed(1))} ${e.map(v => v.toFixed(1))}`; }).join('') + 'Z'; };
  const F = new Fig({ contour: 3.6, dx: 2.4, dy: 4 }); F.part(star(size * .15, 0), { fill: '#FF6B57', shade: '#C22B45', glow: '#FFB39A', sx: 8, sy: 9, blur: 6, w: 5.5 }); F.raw(cel(star(-size * .05, 0), { fill: '#FFD23F', shade: '#F79A22', shadeOp: .7, glow: '#FFF7B4', glowOp: .9, sx: 12, sy: 12, lx: 9, ly: 9, blur: 10, w: 4 }));
  let x = -tot / 2 + size * .02, a = '', b = ''; ch.forEach((c, i) => { const w = wide(c) * step, y = size * .36 + (i % 2 ? -1 : 1) * size * .035, s = size * (i % 2 ? 1.06 : 1), cx = x + w / 2 + (wide(c) < 1 ? size * .2 : 0), t = (i % 2 ? 5 : -5); x += w;
    a += text(c, cx, y, { size: s, fill: INK, stroke: INK, sw: size * .2, rot: t }) + text(c, cx + size * .03, y + size * .05, { size: s, fill: INK, stroke: INK, sw: size * .2, rot: t }); b += text(c, cx, y, { size: s, fill: '#FFFDF6', stroke: '#FFFDF6', sw: 0, rot: t }); });
  return at(0, 0, rot, want / size, F + a + b);
}
export default () => svg(1500, 1100, '<rect width="1500" height="1100" fill="#BFE8EA"/>', at(300, 300, 0, 1, ink(1)), at(850, 300, 0, 1, ink(2)), `<rect x="60" y="720" width="820" height="340" fill="#C98B5A"/>`, at(460, 880, 0, 1, fog(1)), at(1240, 180, 0, 1, burst('拍它！')), at(1240, 480, 0, 1, burst('擦掉！')), at(1240, 780, 0, 1, burst('稳住！')));
