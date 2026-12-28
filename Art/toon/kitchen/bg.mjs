// bg.mjs: the painted galley (no ink). Drawn 2350 wide; the frame shows x 0-1536 of it, wider phones see more on the right.
import * as P from '../../lib/paint.mjs';
import { C, ellipse, rrect, rpoly, poly, rng, uid, mix, clip, line } from '../../lib/toon.mjs';
export const BGW = 2350, BGH = 1080;
const R = (r, a, b) => a + r() * (b - a);
const mul = (body, op = 1) => `<g style="mix-blend-mode:multiply" opacity="${op}">${body}</g>`;
const fill = (d, c, op = 1) => `<path d="${d}" fill="${c}" opacity="${op}"/>`;
const ring = (cx, cy, a, b) => ellipse(cx, cy, a) + `M${cx - b},${cy}A${b},${b} 0 1 0 ${cx + b},${cy}A${b},${b} 0 1 0 ${cx - b},${cy}Z`;

// ---------- wall ----------
function wall() {
  const r = rng(11), W = 70, H = 62, blue = new Set(['1,1', '3,2', '0,9', '4,8', '2,17', '1,13', '4,14', '0,20', '3,23', '2,27', '4,29', '1,31', '0,26', '3,18']);
  const base = P.grad([[0, '#BFD6DC'], [.4, '#D3DCD6'], [1, '#CFD3CC']], { x2: 1, y2: .2 });
  let tiles = '', motif = '', lights = '', shades = '';
  for (let j = 0; j < 6; j++) for (let i = -1; i < 35; i++) {
    const x = i * W + (j % 2 ? W / 2 : 0) + R(r, -1.5, 1.5) - 6, y = j * H - 34 + Math.sin(i * .55 + j) * 2, q = () => R(r, -1.8, 1.8), a = r();
    const p = [[x + 3 + q(), y + 3 + q()], [x + W - 3 + q(), y + 3 + q()], [x + W - 3 + q(), y + H - 3 + q()], [x + 3 + q(), y + H - 3 + q()]], d = rpoly(p, 8);
    const b = blue.has(`${j},${i}`), cool = Math.max(0, 1 - Math.hypot(x - 330, (y - 60) * 1.4) / 700), warm = Math.max(0, 1 - Math.hypot(x - 1000, (y - 220) * 1.3) / 560);
    let c = mix(mix('#F1EFE4', '#E3EDEC', a), '#D9ECF2', cool * .5); c = mix(c, '#FFE9BE', warm * .75); if (b) c = mix(mix('#86BEDD', '#6FABD3', a), '#A9C9C4', warm * .5);
    tiles += fill(d, c); lights += fill(poly([[p[0][0] + 5, p[0][1] + 3], [p[1][0] - 12, p[1][1] + 3], [p[1][0] - 18, p[1][1] + 7], [p[0][0] + 9, p[0][1] + 8], [p[3][0] + 7, p[3][1] - 14], [p[3][0] + 3, p[3][1] - 9]]), '#FFFFFF', b ? .35 : .6);
    shades += fill(poly([[p[2][0] - 3, p[2][1] - 3], [p[3][0] + 9, p[3][1] - 3], [p[3][0] + 14, p[3][1] - 8], [p[2][0] - 8, p[2][1] - 8], [p[1][0] - 7, p[1][1] + 14], [p[1][0] - 2, p[1][1] + 8]]), b ? '#3E76A8' : '#9FB3BC', .3);
    if (b) { const cx = x + W / 2, cy = y + H / 2, k = (i + j) % 3, s = 'fill="none" stroke="#EAF6F6" stroke-width="4.5" stroke-linecap="round" opacity=".8"';
      motif += k === 0 ? `<path ${s} d="M${cx - 18},${cy + 2}q9,-13 18,0t18,0M${cx - 12},${cy + 13}q6,-8 12,0t12,0"/>` : k === 1 ? `<path d="M${cx - 17},${cy}q14,-16 26,0q-12,16 -26,0zM${cx + 6},${cy}l12,-9v18z" fill="#EAF6F6" opacity=".8"/>` : `<path ${s} d="M${cx},${cy - 14}v28M${cx - 13},${cy - 7}l26,14M${cx - 13},${cy + 7}l26,-14"/>`; }
  }
  const all = 'M-20,-20H2370V345H-20Z';
  return `${base.def}<rect x="-20" y="-20" width="2400" height="370" fill="${base.fill}"/>` + P.rough(tiles + lights + shades + motif, 1) +
    P.strokes(all, ['#FFFFFF', '#CFE3E8', '#F7E7C6', '#BCD2DA'], { n: 150, len: 220, w: 60, op: [.05, .16], wob: 20, seed: 5 }) +
    // ceiling shadow and the ship's beam
    P.painted(C([[-30, -30, 'c'], [2390, -30, 'c'], [2390, 12, 'c'], [1800, 17], [1200, 12], [600, 18], [-30, 11, 'c']]), { hi: '#D8A877', mid: '#B98259', lo: '#93644A', n: 70, len: 260, w: 12, seed: 3 }) +
    mul(P.blur(fill('M-30,14H2390V40H-30Z', '#7E93B5', .5), 12));
}

// ---------- porthole ----------
function porthole(cx, cy, r, { seed = 1, scene = 0 } = {}) {
  const gl = ellipse(cx, cy, r - 21), sky = P.grad([[0, '#86CDE8'], [.55, '#CDEEEC'], [1, '#FFF3D6']]), hz = cy + r * (scene ? .22 : .33);
  const hill = scene === 0 ? P.painted(C([[cx - 10, hz + 6, 'c'], [cx + 14, hz - 13], [cx + 44, hz - 22], [cx + 80, hz - 16], [cx + 110, hz + 6, 'c']]), { hi: '#C3DCA2', mid: '#93C595', lo: '#6BA79A', n: 24, len: 40, w: 10, k: 1, seed: 4 })
    : P.painted(C([[cx - 110, hz + 6, 'c'], [cx - 80, hz - 26], [cx - 46, hz - 30], [cx - 12, hz - 10], [cx + 14, hz + 6, 'c']]), { hi: '#C3DCA2', mid: '#93C595', lo: '#6BA79A', n: 24, len: 40, w: 10, k: 1, seed: 6 });
  const lx = cx + 34, ly = hz - 18, lh = 52, tw = t => 15 - t * 5.5, seg = (a, b, c) => fill(poly([[lx - tw(a), ly - lh * a], [lx + tw(a), ly - lh * a], [lx + tw(b), ly - lh * b], [lx - tw(b), ly - lh * b]]), c);
  const light = scene === 0 ? P.glow(lx, ly - lh - 12, 46, 40, '#FFF1B0', .9) + P.rough(seg(0, 1, '#FFFBEF') + seg(.2, .42, '#FF8573') + seg(.64, .86, '#FF8573') + fill(poly([[lx + 3, ly], [lx + 16, ly], [lx + 9.5, ly - lh], [lx + 3, ly - lh]]), '#5A7FA8', .28) +
    fill(rrect(lx - 14, ly - lh - 5, 28, 7, 2), '#3F6C97') + fill(rrect(lx - 8, ly - lh - 21, 16, 17, 2), '#FFE58A') + fill(C([[lx - 13, ly - lh - 20, 'c'], [lx, ly - lh - 36], [lx + 13, ly - lh - 20, 'c']]), '#FF7864') , 1)
    : P.rough(fill(C([[cx + 8, hz + 17, 'c'], [cx + 62, hz + 17, 'c'], [cx + 52, hz + 31, 'c'], [cx + 18, hz + 31, 'c']]), '#4F86B4') + fill(poly([[cx + 34, hz + 13], [cx + 34, hz - 46], [cx + 68, hz + 13]]), '#FFFAEC') + fill(poly([[cx + 29, hz + 13], [cx + 29, hz - 34], [cx + 7, hz + 13]]), '#FFD7A0'), 1);
  const brass = P.painted(ring(cx, cy, r, r - 21), { hi: '#FBE4A0', mid: '#DDAE57', lo: '#A06E38', n: 60, len: 44, w: 9, dir: (x, y) => Math.atan2(y - cy, x - cx) * 180 / Math.PI + 90, seed, k: 1, edge: .8, op: [.25, .55] });
  let riv = ''; for (let i = 0; i < 8; i++) { const a = i / 8 * 6.283 + .4, x = cx + Math.cos(a) * (r - 10.5), y = cy + Math.sin(a) * (r - 10.5); riv += fill(ellipse(x + 1.2, y + 1.8, 5.4), '#7E5430', .7) + fill(ellipse(x, y, 4.8), '#EBC372') + fill(ellipse(x - 1.5, y - 1.6, 1.9), '#FFF6D2'); }
  const arc = (a, b, q, w, c, o) => `<path d="M${cx + Math.cos(a) * q},${cy + Math.sin(a) * q}A${q},${q} 0 0 1 ${cx + Math.cos(b) * q},${cy + Math.sin(b) * q}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const knob = (x, y, w, h, t) => `<g transform="rotate(${t} ${x} ${y})">` + P.painted(rrect(x - w / 2, y - h / 2, w, h, 7), { hi: '#F6D88C', mid: '#D6A34F', lo: '#976633', n: 8, len: 20, w: 6, seed: 9, edge: .6 }) + '</g>';
  return mul(P.blur(fill(ellipse(cx + 9, cy + 13, r + 2), '#7C8DA8', .6), 9)) + knob(cx - r - 3, cy, 22, 50, 0) + knob(cx + r + 3, cy + 4, 24, 28, 12) +
    clip(gl, `${sky.def}<rect x="${cx - r}" y="${cy - r}" width="${2 * r}" height="${2 * r}" fill="${sky.fill}"/>` + P.glow(cx - 60, cy - 60, 110, 90, '#FFFDEB', .95) +
      P.cloud(cx - 30, cy - 18, 92, 40, { seed: seed + 2 }) + P.cloud(cx + 62, cy - 52, 58, 24, { seed: seed + 5, op: .8 }) + P.water(cx - r, hz, 2 * r, r, { seed, n: 70, near: '#3FA9C4' }) + hill + light +
      `<path d="${ring(cx, cy, r, r - 27)}" fill="#3E6D94" opacity=".28" transform="translate(5 7)"/>` + fill(poly([[cx - 78, cy + 26], [cx - 20, cy - 92], [cx + 4, cy - 92], [cx - 62, cy + 48]]), '#FFFFFF', .2) + fill(poly([[cx - 52, cy + 58], [cx + 18, cy - 90], [cx + 26, cy - 90], [cx - 44, cy + 66]]), '#FFFFFF', .16)) +
    brass + arc(3.5, 4.6, r - 7, 4, '#FFFBE4', .85) + arc(.2, 1.4, r - 17, 3, '#FFE7A8', .6) + riv;
}

// ---------- copper shelf (x 640-1200, top of the board at y 268) ----------
function shelf(x0 = 652, x1 = 1196, y = 268) {
  const cop = { hi: '#FBC79A', mid: '#DB8A58', lo: '#A65B3C' }, w = x1 - x0; let o = mul(P.blur(fill(rrect(x0 + 14, y + 20, w, 34, 14), '#8A7A86', .65), 9));
  for (const x of [x0 + 62, x1 - 62]) o += P.painted(C([[x - 9, y + 20, 'c'], [x + 11, y + 20, 'c'], [x + 10, y + 34], [x + 2, y + 50], [x - 13, y + 57], [x - 17, y + 50], [x - 9, y + 38]]), { ...cop, n: 8, len: 26, w: 8, dir: 90, edge: .6, seed: x | 0 });
  const rail = P.painted(rpoly([[x0 + 8, y - 60], [x0 + w * .35, y - 57], [x0 + w * .7, y - 58], [x1 - 8, y - 61], [x1 - 8, y - 50], [x0 + w * .7, y - 47], [x0 + w * .35, y - 46], [x0 + 8, y - 49]], 4), { ...cop, n: 24, len: 90, w: 5, edge: .5, seed: 2 });
  for (let i = 0; i < 6; i++) { const x = x0 + 14 + (w - 28) * i / 5; o += P.painted(rrect(x - 5, y - 58, 10, 62, 4), { ...cop, n: 5, len: 40, w: 4, dir: 90, edge: .5, seed: 30 + i }) + P.rough(fill(ellipse(x, y - 62, 9.5), '#C97849') + fill(ellipse(x - 2, y - 64, 6.5), '#F4AE7C') + fill(ellipse(x - 4, y - 66, 2.6), '#FFF0DC'), 1); }
  o += rail + P.painted(rpoly([[x0 + 12, y - 8], [x1 - 14, y - 9], [x1 + 2, y + 5], [x0 - 2, y + 4]], 5), { hi: '#FFDDB4', mid: '#EFAA78', lo: '#CB7D52', n: 26, len: 120, w: 7, edge: .4, seed: 5 }) +
    P.painted(rrect(x0 - 3, y + 3, w + 6, 25, 9), { ...cop, n: 40, len: 120, w: 8, seed: 6 }) + P.dry([[x0 + 14, y + 9], [x0 + w / 2, y + 10], [x1 - 40, y + 9]], 6, '#FFF0D4', { op: .8, bristles: 3, seed: 4 });
  for (let i = 0; i < 9; i++) { const x = x0 + 22 + (w - 44) * i / 8; o += fill(ellipse(x + 1, y + 17.5, 4.4), '#8A4930', .8) + fill(ellipse(x, y + 16.5, 3.6), '#F2B283') + fill(ellipse(x - 1, y + 15.4, 1.4), '#FFF3E0'); }
  return o;
}

// ---------- counter ----------
export const EDGE = 938; // where the counter top ends
function counter() {
  const ys = [334, 398, 478, 578, 700, 826, EDGE + 4], r = rng(4); let o = '';
  o += `<rect x="-20" y="330" width="2400" height="760" fill="#8E5F45"/>`;
  for (let j = 0; j < 6; j++) {
    let x = -60 - j * 97; const y0 = ys[j], y1 = ys[j + 1], h = y1 - y0;
    while (x < 2380) {
      const L = R(r, 860, 1380), t = (j + 1) / 6, k = r(), a = R(r, -2.5, 2.5), b = R(r, -2.5, 2.5), g = 1.4 + t * 1.6, sl = (x) => (x - 1100) * .02 * t;
      const d = rpoly([[x + g + sl(x) * -1, y0 + g + a], [x + L * .5, y0 + g - a], [x + L - g - sl(x + L), y0 + g + b], [x + L - g + R(r, -3, 3), y1 - g], [x + L * .5, y1 - g + b], [x + g + R(r, -3, 3), y1 - g + a]], 5);
      const tint = (c) => mix(mix(c, '#F3CFA0', k * .3), '#C08A6A', (1 - k) * .16);
      o += P.painted(d, { hi: tint('#EDC592'), mid: tint('#DDAB76'), lo: tint('#CB9563'), n: 16, len: 330, w: 8 + t * 14, wob: 2, seed: j * 40 + (x | 0) + 99, op: [.12, .34], edge: .55, angle: [0, 0, .1, 1] });
      const gy = y0 + h * R(r, .3, .7), gx = x + L * R(r, .15, .4);
      for (let q = 0; q < 3; q++) { const ax = gx + (q - .4) * L * .22 + R(r, -40, 40), ay = y0 + h * (.22 + .28 * q + R(r, -.06, .06)), l = R(r, 180, 360), bow = R(r, -.08, .08) * h; for (let k = 0; k < 2; k++) o += line([[ax + k * 46, ay + k * h * .085], [ax + l * .5, ay + bow + k * h * .085], [ax + l * (1 - k * .2), ay + k * h * .07]], 2 + 3.2 * t, { color: '#A8714A', opacity: .3, taper: [.05, .05] }); }
      if (r() < .45) { const kx = x + L * R(r, .5, .85), ky = y0 + h * R(r, .35, .65), q = h * .1; o += P.rough(`<g fill="none" stroke="#A8714A" opacity=".5"><ellipse cx="${kx}" cy="${ky}" rx="${q * 2.6}" ry="${q * 1.1}" stroke-width="2.5"/><ellipse cx="${kx}" cy="${ky}" rx="${q * 4.2}" ry="${q * 1.9}" stroke-width="2"/></g><ellipse cx="${kx}" cy="${ky}" rx="${q * 1.2}" ry="${q * .5}" fill="#96623F" opacity=".6"/>`, 1); }
      x += L;
    }
  }
  // where wall and counter meet: a skirting board and its shade
  o += mul(P.blur(fill('M-30,336H2390V372H-30Z', '#94727C', .5), 12)) + P.painted(C([[-30, 312, 'c'], [600, 309], [1300, 313], [2390, 310, 'c'], [2390, 339, 'c'], [1500, 342], [700, 339], [-30, 342, 'c']]), { hi: '#F4D9B0', mid: '#D9AC7C', lo: '#B27F5B', n: 80, len: 260, w: 8, wob: 1, seed: 8, edge: .8 });
  return o;
}
function front() {
  let o = '', r = rng(8);
  // sea-blue panelling below the counter
  for (let i = 0; i < 27; i++) { const x = -30 + i * 90 + R(r, -3, 3); o += P.painted(poly([[x + 2, 968], [x + 88, 968], [x + 87 + R(r, -2, 2), 1100], [x + 3, 1100]]), { hi: '#9CCBDF', mid: '#82B5D2', lo: '#648FB8', dir: 90, n: 12, len: 110, w: 13, seed: 60 + i, edge: .6, wob: 4 }); }
  o += mul(P.blur(fill('M-30,960H2390V1012H-30Z', '#3E5B8C', .75), 12));
  // the thick rounded front lip of the counter
  o += P.painted(C([[-30, EDGE - 3, 'c'], [500, EDGE + 1], [1200, EDGE - 3], [1900, EDGE + 1], [2390, EDGE - 2, 'c'], [2390, 982, 'c'], [1700, 985], [900, 981], [-30, 984, 'c']]), { hi: '#F7D8A6', mid: '#D9A470', lo: '#A97450', n: 110, len: 300, w: 9, wob: 1, seed: 12 }) + P.dry([[-20, EDGE + 5], [800, EDGE + 7], [1600, EDGE + 5], [2380, EDGE + 6]], 8, '#FFF3D6', { op: .75, bristles: 3, seed: 3 });
  // rope
  const yy = x => 961 + Math.sin(x / 95) * 1.6 + Math.sin(x / 31) * .7; let st = '', lo = '', hi = '';
  for (let x = -40; x < 2390; x += 23) { const y = yy(x), j = R(r, -1, 1); st += fill(C([[x - 4, y + 13 + j], [x - 5, y + 2], [x + 6, y - 10], [x + 20, y - 15], [x + 27, y - 9], [x + 26, y + 1], [x + 15, y + 11], [x + 3, y + 16]]), mix('#F1D6A2', '#E2BE84', r()));
    lo += `<path d="M${x + 3},${y + 14}C${x + 14},${y + 11} ${x + 24},${y + 2} ${x + 26},${y - 8}" fill="none" stroke="#96694A" stroke-width="3.6" stroke-linecap="round" opacity=".75"/>`; hi += `<path d="M${x + 1},${y + 1}C${x + 5},${y - 6} ${x + 12},${y - 11} ${x + 19},${y - 12}" fill="none" stroke="#FFF6DA" stroke-width="4" stroke-linecap="round" opacity=".8"/><path d="M${x + 4},${y + 8}C${x + 10},${y + 5} ${x + 18},${y - 1} ${x + 21},${y - 7}" fill="none" stroke="#C99C66" stroke-width="1.8" stroke-linecap="round" opacity=".7"/>`; }
  o += mul(P.blur(fill('M-30,960H2390V990H-30Z', '#6B4A55', .8), 6)) + P.rough(st + lo + hi, 1) + mul(P.blur(fill('M-30,970H2390V980H-30Z', '#8A5B4A', .5), 4));
  for (const x of [66, 470, 872, 1420, 1830, 2240]) o += P.painted(C([[x - 11, 940, 'c'], [x + 11, 940, 'c'], [x + 13, 962], [x + 10, 984, 'c'], [x - 10, 984, 'c'], [x - 13, 962]]), { hi: '#FBE4A0', mid: '#DDAE57', lo: '#A06E38', n: 6, len: 30, w: 7, dir: 90, seed: x, edge: .7 }) + fill(ellipse(x, 948, 3), '#8E6233', .8);
  return o;
}

// ---------- quiet painted things left and right ----------
function board(x, y) { // round-shouldered chopping board leaning on the wall
  const d = C([[-64, 0, 's'], [-70, -90], [-62, -148], [-34, -168], [-19, -182], [-17, -214], [0, -226], [17, -214], [19, -182], [34, -168], [62, -148], [70, -90], [64, 0, 's'], [0, 5]]);
  return `<g transform="translate(${x} ${y}) rotate(-5)">` + mul(P.blur(`<path d="${d}" transform="translate(14 6)" fill="#7F6F80" opacity=".6"/>`, 9)) + `<path d="${d}" transform="translate(6 3)" fill="#9C6A48"/>` +
    P.painted(d, { hi: '#F3D3A3', mid: '#DFAE78', lo: '#BD8557', n: 34, len: 130, w: 11, dir: 90, wob: 4, seed: 21 }) + P.dry([[-30, -20], [-26, -90], [-32, -150]], 26, '#A8714A', { op: .3, bristles: 5, seed: 7 }) + P.dry([[28, -14], [34, -80], [24, -160]], 22, '#A8714A', { op: .25, bristles: 4, seed: 12 }) + fill(ellipse(0, -205, 7.5, 8), '#93715A') + fill(ellipse(1.5, -203.5, 6, 6.2), '#D5E3E4') + '</g>';
}
function towel(x, y, w, h, { rot = 0, seed = 1 } = {}) {
  const d = C([[-w / 2, -h / 2, 's'], [0, -h / 2 + 5], [w / 2, -h / 2 - 4, 's'], [w / 2 + 7, 0], [w / 2 - 2, h / 2, 's'], [w * .1, h / 2 + 6], [-w / 2 - 4, h / 2 + 2, 's'], [-w / 2 + 3, 0]]);
  let s = ''; for (const [t, k] of [[.12, 13], [.21, 5], [.79, 5], [.88, 13]]) s += `<path d="M${-w / 2 - 20},${-h / 2 + h * t}Q0,${-h / 2 + h * t + 7} ${w / 2 + 20},${-h / 2 + h * t - 3}" fill="none" stroke="#7FB2D3" stroke-width="${k}" opacity=".85"/>`;
  return `<g transform="translate(${x} ${y}) rotate(${rot})">` + mul(P.blur(`<path d="${d}" transform="translate(8 11)" fill="#7A5648" opacity=".55"/>`, 7)) + P.painted(d, { hi: '#FFFBEF', mid: '#F1EADB', lo: '#D3D2D2', n: 24, len: 120, w: 20, seed, k: 2, extra: clip(d, s) }) + P.dry([[w * .1, -h / 2 + 12], [w * .16, 0], [w * .08, h / 2 - 8]], 20, '#A9B3C2', { op: .4, bristles: 4, seed: 3 }) + P.dry([[-w * .24, -h / 2 + 16], [-w * .2, 0], [-w * .27, h / 2 - 12]], 14, '#FFFFFF', { op: .8, bristles: 3, seed: 5 }) + '</g>';
}
function hungTowel(x) { // over the front edge
  const d = C([[x - 72, 905, 's'], [x, 899], [x + 74, 907, 's'], [x + 80, 960], [x + 76, 1100, 'c'], [x - 78, 1100, 'c'], [x - 77, 955]]); let s = '';
  for (const [y, k] of [[1034, 15], [1052, 5]]) s += `<path d="M${x - 90},${y}Q${x - 30},${y + 7} ${x},${y}T${x + 90},${y}" fill="none" stroke="#FF9B86" stroke-width="${k}" opacity=".85"/>`;
  return mul(P.blur(`<path d="${d}" transform="translate(12 9)" fill="#4A4668" opacity=".6"/>`, 8)) + P.painted(d, { hi: '#FFFBEF', mid: '#F0E8DA', lo: '#CFCBD0', n: 30, len: 120, w: 18, dir: 88, seed: 31, k: 2, extra: clip(d, s) }) + P.dry([[x - 34, 946], [x - 30, 1010], [x - 38, 1078]], 16, '#A4AABF', { op: .5, bristles: 4, seed: 3 }) + P.dry([[x + 36, 944], [x + 43, 1000], [x + 36, 1078]], 20, '#A4AABF', { op: .5, bristles: 5, seed: 5 }) + mul(P.blur(fill(C([[x - 74, 938], [x, 933], [x + 78, 940], [x + 78, 962], [x, 956], [x - 76, 960]]), '#9A94AE', .5), 6));
}
function lemons(x, y) { // enamel bowl
  const lem = (a, b, t, k) => `<g transform="translate(${a} ${b}) rotate(${t}) scale(${k})">` + P.painted(C([[-40, 0], [-30, -17], [0, -26], [28, -18], [38, -4, 's'], [45, 1], [38, 6, 's'], [28, 18], [0, 25], [-30, 17]]), { hi: '#FFEFA0', mid: '#FBD256', lo: '#DD9C35', n: 16, len: 40, w: 9, seed: t + 50 }) + P.blur(fill(ellipse(-12, -11, 9, 5), '#FFFFFF', .8), 2) + '</g>';
  return mul(P.blur(fill(ellipse(x + 18, y + 48, 108, 22), '#7A5648', .6), 9)) + P.painted(ellipse(x, y, 100, 27), { hi: '#8FB2C8', mid: '#B9D0DA', lo: '#DCE8EA', n: 10, len: 80, w: 8, seed: 3 }) + lem(x - 44, y - 12, -14, .95) + lem(x + 40, y - 14, 24, .95) + lem(x - 2, y - 30, 4, 1) + lem(x + 4, y - 2, -8, 1.02) +
    P.painted(C([[x - 101, y, 'c'], [x - 60, y + 20], [x, y + 27], [x + 60, y + 20], [x + 101, y, 'c'], [x + 84, y + 34], [x + 46, y + 56, 's'], [x, y + 60], [x - 46, y + 56, 's'], [x - 84, y + 34]]), { hi: '#FFFDF4', mid: '#E9EDEB', lo: '#A9BBCB', n: 26, len: 70, w: 11, seed: 12 }) + `<path d="M${x - 97},${y + 7}Q${x},${y + 44} ${x + 97},${y + 7}" fill="none" stroke="#7FB2D3" stroke-width="6" opacity=".9"/>`;
}
function loaf(x, y) {
  let c = ''; for (const k of [-62, -22, 18, 58]) c += `<path d="M${k - 4},-46Q${k + 20},-34 ${k + 16},-6" fill="none" stroke="#FFE7B8" stroke-width="12" stroke-linecap="round" opacity=".9"/><path d="M${k + 5},-46Q${k + 29},-34 ${k + 25},-6" fill="none" stroke="#A2592E" stroke-width="4" stroke-linecap="round" opacity=".5"/>`;
  const b = rrect(-150, -8, 300, 62, 22);
  return `<g transform="translate(${x} ${y}) rotate(-3)">` + mul(P.blur(`<path d="${b}" transform="translate(10 14)" fill="#7A5648" opacity=".65"/>`, 9)) + P.painted(b, { hi: '#C98F5E', mid: '#A9714A', lo: '#83553C', n: 26, len: 180, w: 9, wob: 2, seed: 8 }) + mul(P.blur(fill(ellipse(8, 28, 118, 14), '#5A3530', .6), 6)) +
    P.painted(C([[-112, 8], [-100, -30], [-56, -52], [10, -56], [74, -46], [110, -16], [112, 14], [80, 30], [0, 34], [-84, 28]]), { hi: '#F9CB85', mid: '#DD9249', lo: '#A65F33', n: 34, len: 70, w: 13, seed: 15, extra: c }) + P.blur('<path d="M-88,-24Q-60,-44 -20,-48" fill="none" stroke="#FFF4D4" stroke-width="7" stroke-linecap="round" opacity=".7"/>', 2.5) + '</g>';
}
function pan(x, y, r, len, rot, c) {
  const q = c === 'cop' ? { hi: '#FFD0A4', mid: '#DE905E', lo: '#A55E41' } : { hi: '#A9B6C6', mid: '#77869C', lo: '#525F78' }, cy = len + r;
  const h = C([[-7, 4], [0, -4], [7, 4], [8, len * .5], [12, len + 8], [-12, len + 8], [-8, len * .5]]);
  return `<g transform="translate(${x} ${y}) rotate(${rot})">` + mul(P.blur(fill(ellipse(16, cy + 12, r), '#7F7F92', .6), 9)) + P.painted(h, { ...q, n: 10, len: 50, w: 7, dir: 90, edge: .6, seed: r }) + fill(ellipse(0, 8, 3.4, 5), '#6A5560', .8) +
    P.painted(ellipse(0, cy, r), { ...q, n: 44, len: 60, w: 12, dir: (a, b) => Math.atan2(b - cy, a) * 180 / Math.PI + 90, seed: r + 1 }) + P.painted(ellipse(1, cy + 1, r * .76), { hi: q.mid, mid: mix(q.mid, q.hi, .5), lo: q.hi, n: 30, len: 50, w: 12, dir: 35, seed: r + 2, edge: .4 }) + P.blur(`<path d="M${-r * .5},${cy - r * .3}Q${-r * .2},${cy - r * .62} ${r * .2},${cy - r * .55}" fill="none" stroke="#FFFBEA" stroke-width="7" stroke-linecap="round" opacity=".7"/>`, 2) + '</g>';
}
function right() { // x 1536-2350
  const cop = { hi: '#FBC79A', mid: '#DB8A58', lo: '#A65B3C' };
  let o = porthole(1640, 176, 106, { seed: 7, scene: 1 });
  o += P.painted(rrect(1838, 62, 470, 13, 6), { ...cop, n: 24, len: 90, w: 5, edge: .5, seed: 3 }) + [1838, 2308].map(x => P.rough(fill(ellipse(x, 68, 12), '#C97849') + fill(ellipse(x - 2, 66, 8), '#F4AE7C') + fill(ellipse(x - 4, 63, 3), '#FFF0DC'), 1)).join('');
  o += pan(1912, 66, 56, 78, 3, 'cop') + pan(2042, 66, 46, 66, -3, 'steel') + pan(2148, 66, 40, 60, 2, 'cop') + pan(2250, 66, 52, 72, -2, 'steel');
  return o;
}
function jars() {
  let o = ''; const jar = (x, y, w, h, body, lid, seed) => mul(P.blur(fill(ellipse(x + 14, y + 2, w * .7, 13), '#7A5648', .6), 7)) + P.painted(C([[x - w / 2, y - h * .8], [x - w / 2 - 3, y - h * .4], [x - w / 2 + 4, y - 4, 's'], [x, y + 5], [x + w / 2 - 4, y - 4, 's'], [x + w / 2 + 3, y - h * .4], [x + w / 2, y - h * .8], [x, y - h * .84]]), { ...body, n: 20, len: 60, w: 14, dir: 86, seed }) + P.painted(rpoly([[x - w * .44, y - h], [x + w * .44, y - h], [x + w * .5, y - h * .78], [x - w * .5, y - h * .78]], 7), { ...lid, n: 10, len: 40, w: 7, seed: seed + 1, edge: .7 }) + P.dry([[x - w * .3, y - h * .7], [x - w * .32, y - h * .4], [x - w * .28, y - 14]], 9, '#FFFFFF', { op: .7, bristles: 3, seed });
  const wood = { hi: '#EDC592', mid: '#C98F5E', lo: '#9A6544' };
  o += jar(1884, 430, 78, 118, { hi: '#CFE9EC', mid: '#A5D0DC', lo: '#77A9C0' }, wood, 3) + jar(1974, 442, 66, 92, { hi: '#FFE9C0', mid: '#F2C98E', lo: '#D29B62' }, wood, 5) + jar(2054, 436, 60, 74, { hi: '#FFC9B6', mid: '#F09C88', lo: '#C76F67' }, wood, 8);
  // a stack of plates
  o += mul(P.blur(fill(ellipse(2230, 470, 92, 16), '#7A5648', .6), 8)); for (let i = 0; i < 6; i++) { const y = 462 - i * 11, x = 2214 + Math.sin(i * 2.1) * 4; o += P.painted(ellipse(x, y, 78, 21), { hi: '#FFFDF4', mid: '#E6EAEA', lo: '#A9BBCB', n: 8, len: 90, w: 8, seed: 40 + i, edge: .7 }) + (i === 5 ? `<ellipse cx="${x}" cy="${y - 1}" rx="66" ry="16" fill="none" stroke="#7FB2D3" stroke-width="4" opacity=".8"/>` + fill(ellipse(x + 2, y, 44, 10), '#D5DDE2', .8) : ''); }
  return o + loaf(1950, 640) + towel(1404, 690, 230, 176, { rot: 7, seed: 4 }) + lemons(134, 520);
}

export function bg() {
  const pool = (x, y, rx, ry, rot, c, o) => `<g transform="rotate(${rot} ${x} ${y})" style="mix-blend-mode:overlay">${P.glow(x, y, rx, ry, c, o)}</g>`;
  
  return wall() + porthole(440, 178, 108, { seed: 2 }) + right() + shelf() +
    // lamp light on the wall
    P.glow(1040, 200, 330, 190, '#FFDf90'.toUpperCase(), .55, 'soft-light') + P.glow(1040, 215, 240, 120, '#FFD27A', .5) +
    counter() + jars() + board(150, 352) + front() + hungTowel(150) +
    pool(330, 600, 480, 210, 12, '#F4FCFF', .62) + pool(1560, 600, 430, 190, 12, '#F4FCFF', .55) +
    P.glow(1010, 420, 460, 170, '#FFC46A', .42, 'soft-light') + mul(P.glow(1536, 1080, 0, 0)) +
    // a cool vignette, stronger at the lower right
    mul(P.glow(2400, 1120, 900, 520, '#8E7FA8', .5) + P.glow(-60, 1130, 700, 420, '#8E8FB8', .5) + P.glow(-80, -40, 420, 300, '#9FB4D0', .4)) + P.paper(-10, -10, 2370, 1100, .15);
}
