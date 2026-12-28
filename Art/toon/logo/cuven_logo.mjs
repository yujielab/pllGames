// The brand of Cuven Hamburger. logo(), roofSign(), icon() return SVG markup without a background.
//   logo()     origin = middle, box x -861..861, y -511..511
//   roofSign() origin = middle of the bottom edge, box x -276..276, y -489..0
//   icon()     box 0..1024 x 0..1024, full bleed
import { svg, at, rng, rrect, poly, soft, uid } from '../../lib/toon.mjs';
import * as P from '../../lib/paint.mjs';
import { logo } from './logo.mjs'; import { roofSign } from './sign.mjs'; import { icon } from './icon.mjs';
export { logo, roofSign, icon };
const shadow = (d, dx = 5, dy = 9, sd = 8, op = 0.32) => soft(`<path d="${d}" transform="translate(${dx} ${dy})" fill="#17355E" opacity="${op}"/>`, sd);
const pic = (x, y, s, body) => shadow(rrect(x, y, s, s, 2)) + `<svg x="${x}" y="${y}" width="${s}" height="${s}" viewBox="0 0 1024 1024">${body}</svg>`;
// cumulus with many round heads: cool body, warm light on the upper left of every head, foot melting into the sky
function puff(cx, cy, w, h, seed) {
  const r = rng(seed), n = 9, B = [];
  for (let i = 0; i < n; i++) { const u = i / (n - 1), e = Math.sin(Math.PI * (0.1 + 0.8 * u)), q = h * (0.17 + 0.2 * e) * (0.8 + r() * 0.45); B.push([cx + (u - 0.5) * w * 0.86, cy - h * 0.12 * e, q]); if (i > 1 && i < n - 2) B.push([cx + (u - 0.5) * w * 0.72 + (r() - 0.5) * 20, cy - h * (0.28 + 0.26 * e * (0.6 + r() * 0.7)), q * (0.75 + r() * 0.35)]); }
  B.sort((a, b) => a[1] - b[1]); const g = P.grad([[0, '#fff'], [0.62, '#fff'], [1, '#000']]), m = uid('pf');
  const el = (p, dx, dy, k, c, o = 1) => `<ellipse cx="${(p[0] + dx * p[2]).toFixed(1)}" cy="${(p[1] + dy * p[2]).toFixed(1)}" rx="${(p[2] * k * 1.08).toFixed(1)}" ry="${(p[2] * k).toFixed(1)}" fill="${c}" opacity="${o}"/>`;
  const body = P.rough(B.map(p => el(p, 0, 0, 1, '#C3DDEA')).join(''), 2) + P.rough(B.map(p => el(p, -0.06, -0.08, 0.93, '#E6F1F4')).join(''), 2) + P.blur(B.map(p => el(p, -0.16, -0.2, 0.68, '#FFFDF4', 0.95)).join(''), h * 0.022) + P.rough(B.filter((_, i) => i % 2 === 0).map(p => el(p, -0.26, -0.34, 0.4, '#FFFFFF', 0.8)).join(''), 1);
  return `<mask id="${m}" maskUnits="userSpaceOnUse" x="${cx - w}" y="${cy - h * 1.4}" width="${w * 2}" height="${h * 2}">${g.def}<rect x="${cx - w}" y="${cy - h * 1.4}" width="${w * 2}" height="${h * 1.72}" fill="${g.fill}"/></mask><g mask="url(#${m})">${body}</g>`;
}
function ground() {
  const W = 1700, H = 1200, sky = rrect(0, 0, W, 950, 0), g = P.grad([[0, '#58B4E4'], [0.55, '#9ED8EC'], [1, '#FFF0CF']]);
  let o = P.paintDefs() + g.def + `<rect width="${W}" height="${H}" fill="${g.fill}"/>`;
  o += P.strokes(sky, [], { n: 90, len: 420, w: 60, wob: 5, op: [0.12, 0.3], seed: 5, where: (x, y, r) => y < 300 ? ['#4DAAE0', '#7CC8EA', '#66BBE6'][Math.floor(r() * 3)] : y < 620 ? ['#A9DEEE', '#8FD1EA', '#C4E8EE'][Math.floor(r() * 3)] : ['#FFF3D6', '#D6EDE8', '#FFE9C7'][Math.floor(r() * 3)] });
  o += P.glow(120, 40, 620, 420, '#FFF6D8', 0.75);
  o += puff(860, 250, 460, 210, 4) + puff(150, 770, 560, 230, 8) + puff(980, 770, 620, 250, 15) + puff(1560, 740, 520, 260, 21);
  o += P.water(0, 800, W, 400, { seed: 3, n: 230 });
  return o;
}
function planks(x, y, w, h, n, seed) {
  let o = `<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="#6E4128"/>`; const q = h / n;
  for (let i = 0; i < n; i++) { const a = y + i * q, d = poly([[x, a + 2 + (i * 37 % 3)], [x + w, a + 1 + (i * 53 % 4)], [x + w, a + q - 2], [x, a + q - 3]]); o += P.painted(d, { hi: '#DDA26C', mid: '#C48552', lo: '#9C6240', dir: 0, n: 26, len: 190, w: 13, seed: seed + i, edge: 0.7, angle: [0, 0, 0, 1] }) + P.dry([[x + 10, a + q * 0.4], [x + w / 2, a + q * 0.46], [x + w - 12, a + q * 0.38]], q * 0.5, '#7E4A2C', { op: 0.35, bristles: 5, seed: seed + i * 3 }); }
  return o;
}
export default () => {
  const L = logo(), I = icon(), k = 200 / 1722;
  const wood = rrect(50, 860, 330, 270, 4), white = rrect(430, 860, 330, 270, 4);
  // a bit of painted roof for the sign to stand on
  const roof = poly([[930, 1118], [1640, 1112], [1700, 1200], [860, 1200]]);
  return svg(1700, 1200, ground(), 
    P.painted(roof, { hi: '#6FB6EA', mid: '#3F8FD6', lo: '#2467AE', dir: 80, n: 90, len: 70, w: 30, seed: 6 }) + P.painted(poly([[915, 1096], [1655, 1090], [1662, 1124], [908, 1130]]), { hi: '#FFFDF2', mid: '#EFE6D2', lo: '#CFC4B8', n: 24, w: 10, seed: 9 }),
    P.paper(0, 0, 1700, 1200, 0.13),
    soft('<ellipse cx="1306" cy="1106" rx="262" ry="13" fill="#17355E" opacity=".45"/>', 7),
    at(1290, 1106, 0, 0.98, roofSign()),
    at(600, 415, 0, 0.655, L),
    shadow(wood), `<clipPath id="wd"><path d="${wood}"/></clipPath><g clip-path="url(#wd)">${planks(44, 856, 342, 280, 4, 11)}${P.paper(50, 860, 330, 270, 0.14)}</g>`, shadow(white), `<path d="${white}" fill="#fff"/>`,
    at(215, 995, 0, k, L), at(595, 995, 0, k, L),
    pic(1220, 60, 420, I), pic(1520, 510, 120, I), pic(1580, 660, 60, I));
};
