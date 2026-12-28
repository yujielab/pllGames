// pieces.mjs: the interface taken apart. Bar, clock, tickets, boards, plates, stamps and banners as single sprites the game puts together again.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, sample, poly, uid, at, clip,
  COL, WOOD, BRASS, CARD, CORAL, SEA, S, sh, rope, knot, screw, star, starPath } from './parts.mjs';
import { BAR, MINE, HIS, GOLD, cardPath, doubleWave, glint, wavePath } from './duelhud.mjs';
const N = n => +n.toFixed(2), TAU = Math.PI * 2;
export const DARK = { fill: '#C9D3E0', shade: '#5C7090', glow: '#FFFFFF' };

// ================= the bar, drawn around the middle of the tube (0, 0) =================
const X = BAR.x1 - BAR.mid, R = BAR.r;                                  // the glass runs from -304 to 304, 31 up and down
const grad = (c, white) => K.linear([[0, mix(c.fill, '#FFFFFF', white)], [.5, c.fill], [1, mix(c.fill, c.shade, .7)]]);
const shadeRows = () => K.linear([[0, '#0D2A5E', 0], [.52, '#0D2A5E', 0], [.8, '#0D2A5E', .1], [1, '#0D2A5E', .34]]); // the soft lower side of the round glass
export function water(side, w = 200) {                                 // even from left to right, so it can be stretched to any length
  const c = side === 'left' ? MINE : HIS, g = grad(c, side === 'left' ? .28 : .12), s = shadeRows();
  return g.def + s.def + `<rect x="${-w / 2}" y="${-R}" width="${w}" height="${2 * R}" fill="${g.url}"/><rect x="${-w / 2}" y="${-R}" width="${w}" height="${2 * R}" fill="${s.url}"/>`;
}
const collar = x => new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(rrect(x - 12, -37, 24, 74, 7), { ...S(BRASS, 1), w: 4, over: `<rect x="${x - 14}" y="-23" width="28" height="7.4" fill="#fff" opacity=".8"/><rect x="${x - 14}" y="18.500" width="28" height="6" fill="#A8540E" opacity=".45"/>` }).toString();
export const barCollar = () => collar(0);
export const barGlass = () => {
  const y = R, l = (a, b, w, o) => `<path d="M${a} ${-R + 9}H${b}" stroke="#fff" stroke-width="${w}" stroke-linecap="round" opacity="${o}"/>`;
  const tubeD = `M${-X} ${-R}H${X}M${-X} ${R}H${X}`;
  return clip(`M${-X - 30} ${y + 1}H${X + 30}V90H${-X - 30}Z`, soft(`<rect x="${-X}" y="-20" width="${2 * X}" height="${R + 30}" fill="#17355E" opacity=".28"/>`, 5)) +
    `<path d="${tubeD}" fill="none" stroke="${INK}" stroke-width="4.8"/><path d="M${-X} ${-R - 2.700}H${X}" stroke="${INK}" stroke-width="3"/><path d="M${-X} ${R + 4}H${X}" stroke="${INK}" stroke-width="7"/>` +
    l(-X + 40, -X + 184, 6.5, .85) + l(-X + 206, -X + 226, 6.5, .85) + l(X - 128, X - 88, 5, .6) + collar(-X + 18) + collar(X - 18);
};
// The border. his = false: turquoise pushes to the right; his = true: navy pushes to the left. p 0..1 walks once through the loop.
export const WAVE_HALF = 116;
export function barWave(p = 0, { his = false } = {}) {
  const dir = his ? -1 : 1, A = p * TAU, s = (k = 0) => Math.sin(A - k * TAU), m = l => l.map(([x, y, t]) => t ? [dir * x, y, t] : [dir * x, y]), H = 112;
  const swell = x => { const q = Math.abs(x - 8) / 106; return R + (q < 1 ? (12.500 + 1.1 * s(.1)) * Math.cos(q * Math.PI / 2) ** 2 : 0); };
  const up = [], dn = []; for (let x = -WAVE_HALF; x <= WAVE_HALF; x += 4) { up.push([x, -swell(x)]); dn.push([x, swell(x)]); }
  const D = poly(m([...up, ...dn.slice().reverse()])), win = his ? HIS : MINE, los = his ? MINE : HIS;
  // the crest: the lip runs out and curls back in, the hollow under it breathes the other way
  const e = 5 * s(), q = 3.5 * s(.25), h = 3 * s(.4);
  const crest = [[-46, -60], [-14, -47], [18 + e * .4, -42 + q * .3], [42 + e * .8, -28 + q * .6], [55 + e, -6 + q], [54 + e, 13 + q, 's']], under = [[43 + e * .8, 1 + q * .6], [28 + e * .4, -5 + q * .2], [14 - h * .5, 0], [6 - h, 13], [9 - h, 28], [20 - h * .5, 42], [34, 58]];
  const body = C(m([...crest, ...under]), false) + `L${-dir * 160},62L${-dir * 160},-62Z`;
  // foam cap: the ripple travels down along the lip, so every finger stretches and lets go in turn
  const cap0 = [[-56, -64], [-14, -53], [21, -47], [47, -32], [61, -8], [61, 13], [53, 22], [46, 15], [44, 6, 's'], [37, 12], [29, 9], [28, -2, 's'], [20, 2], [12, -3], [11, -13, 's'], [2, -9], [-7, -15], [-9, -23, 's'], [-20, -21], [-30, -29], [-34, -38, 's'], [-52, -42]];
  const cap = C(m(cap0.map(([x, y, t], i) => { const u = Math.max(0, 1 - Math.abs(x - 58) / 100), low = i > 5 && t !== 's' && i < 20, w = s(i * .13); return [x + e * u + (i > 5 ? w * 1.2 : 0), y + q * u + (low ? w * 4 + 1 : i > 1 && i < 6 ? w * 1.1 : 0), ...(t ? [t] : [])]; })));
  const boil = C(m([[-22, 60], [-20, 40 - 3 * s(.1)], [-8, 31 - 4 * s(.1)], [3, 37 - 2 * s(.3), 's'], [8, 27 - 4 * s(.45)], [20, 23 - 5 * s(.45)], [30, 31 - 3 * s(.5)], [33, 38 - 2 * s(.6), 's'], [44, 36 - 5 * s(.8)], [54, 43 - 4 * s(.85)], [56, 60]]));
  const foam = { fill: '#FFFDF6', shade: '#7FBEDD', shadeOp: .8, sx: 4, sy: 5, blur: 3, w: 4.2 }, u1 = k => (p + k) % 1;
  // streaks run with the current and dissolve before they reach an end
  const streak = (y, k, l, col, o, x0, x1) => { const u = u1(k), x = x0 + (x1 - x0) * u, f = Math.sin(u * Math.PI); return line(m([[x - l / 2, y + 2], [x, y - 4], [x + l / 2, y + 1]]), 5.2, { color: col, taper: [0, .5], peak: .8, opacity: N(o * f + .001) }); };
  const chev = (x, o) => `<path d="M${dir * (x - 11)} -15L${dir * (x + 4)} 0L${dir * (x - 11)} 15" fill="none" stroke="${mix(win.glow, '#FFFFFF', .5)}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${N(o)}"/>`;
  const chevs = [0, 1, 2].map(i => { const v = (i + p) / 3; return chev(-84 + v * 62, Math.sin(v * Math.PI) ** 1.2 * .98); }).join('');
  const drops = [[60, -20, 34, -16, 5.8, 0], [58, 18, 30, 16, 6, .3], [64, 2, 34, -4, 4.6, .62], [54, 26, 40, -6, 4.4, .85]].map(([x, y, dx, dy, r, k]) => { const u = u1(k), rr = r * (1 - u * .62) * Math.min(1, u * 5 + .25); return `<circle cx="${N(dir * (x + dx * u))}" cy="${N(y + dy * u - 26 * u * (1 - u) * (dy < 0 ? 1 : .4))}" r="${N(rr)}" fill="#FFFDF6" stroke="${INK}" stroke-width="2.8"/>`; }).join('');
  const gW = grad(win, his ? .12 : .28), gL = grad(los, his ? .28 : .12), sd = shadeRows();
  const fillRows = g => { const d = g.def.replace('<linearGradient ', `<linearGradient gradientUnits="userSpaceOnUse" `).replace(/x1="0" y1="0" x2="0" y2="1"/, `x1="0" y1="${-R}" x2="0" y2="${R}"`); return d; };
  const art = fillRows(gW) + fillRows(gL) + fillRows(sd) + `<rect x="${-H - 9}" y="-60" width="${2 * H + 18}" height="120" fill="${gL.url}"/>` + streak(-13, .2, 34, los.glow, .6, 108, 66) + streak(13, .7, 40, los.glow, .6, 112, 70) +
    `<path d="${body}" fill="${gW.url}"/>` + streak(-20, .1, 44, win.glow, .8, -104, -22) + streak(20, .6, 50, win.glow, .75, -104, -12) + chevs +
    `<path d="${body}" fill="none" stroke="${INK}" stroke-width="4.2"/>` + line(m([[4 - h, -8], [-5 - h, 4], [-6 - h, 18], [0, 28]]), 5, { color: win.glow, taper: [.15, .2], opacity: .9 }) + line(m([[-14 - h, -4], [-20 - h, 10], [-18, 26]]), 5, { color: win.glow, taper: [.15, .2], opacity: .6 }) + `<rect x="${-H - 9}" y="-60" width="${2 * H + 18}" height="120" fill="${sd.url}"/>` + cel(cap, foam) + cel(boil, { ...foam, shade: '#9CCBE6', shadeOp: .7, sx: 5, sy: 3 }) + drops;
  const hi = o => poly(m(up.filter(([x]) => x > 50 && x < 84).map(([x, y]) => [x, y + 9])), false), id = uid('fd'), g = K.linear([[0, '#fff', 0], [.035, '#fff', 1], [.965, '#fff', 1], [1, '#fff', 0]], { x2: 1, y2: 0 });
  const wl = (a, k, w) => `<path d="${poly(m(a.map(([x, y]) => [x, y + k])), false)}" fill="none" stroke="${INK}" stroke-width="${w}"/>`;
  return g.def + `<mask id="${id}" maskUnits="userSpaceOnUse" x="${-WAVE_HALF}" y="-80" width="${2 * WAVE_HALF}" height="160"><rect x="${-WAVE_HALF}" y="-80" width="${2 * WAVE_HALF}" height="160" fill="${g.url}"/></mask><g mask="url(#${id})">` +
    clip(D, art + `<path d="${hi()}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" opacity=".6"/>`) + wl(up, 0, 4.8) + wl(up, -2.7, 3) + wl(dn, 0, 4.8) + wl(dn, 4, 7) + '</g>';
}
// a push on its way through the tube: the glass swells around it. Plain water at both ends, so that it can run along the bar on top of its own water
export function barBulge({ his = false } = {}) {
  const dir = his ? -1 : 1, c = his ? HIS : MINE, H = 92, swell = x => { const q = Math.abs(x) / 82; return R + (q < 1 ? 13.500 * Math.cos(q * Math.PI / 2) ** 2 : 0); }, up = [], dn = [];
  for (let x = -H; x <= H; x += 4) { up.push([x, -swell(x)]); dn.push([x, swell(x)]); }
  const D = poly([...up, ...dn.slice().reverse()]), rows = g => g.def.replace('<linearGradient ', '<linearGradient gradientUnits="userSpaceOnUse" ').replace(/x1="0" y1="0" x2="0" y2="1"/, `x1="0" y1="${-R}" x2="0" y2="${R}"`), g = grad(c, his ? .12 : .28), s = shadeRows(), id = uid('bu'), m = K.linear([[0, '#fff', 0], [.1, '#fff', 1], [.9, '#fff', 1], [1, '#fff', 0]], { x2: 1, y2: 0 });
  const wl = (a, k, w) => `<path d="${poly(a.map(([x, y]) => [x, y + k]), false)}" fill="none" stroke="${INK}" stroke-width="${w}"/>`, chev = (x, o) => `<path d="M${dir * (x - 12)} -17L${dir * (x + 5)} 0L${dir * (x - 12)} 17" fill="none" stroke="${mix(c.glow, '#FFFFFF', .6)}" stroke-width="10" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const art = rows(g) + rows(s) + `<rect x="${-H - 9}" y="-60" width="${2 * H + 18}" height="120" fill="${g.url}"/><rect x="${-H - 9}" y="-60" width="${2 * H + 18}" height="120" fill="${s.url}"/>` + chev(-22, .5) + chev(2, .8) + chev(26, .98) + [[-44, 20, 4.500], [-56, 6, 3], [46, -24, 3.400]].map(([x, y, r]) => `<circle cx="${dir * x}" cy="${y}" r="${r}" fill="#FFFDF6" stroke="${INK}" stroke-width="2.6"/>`).join('');
  return m.def + `<mask id="${id}" maskUnits="userSpaceOnUse" x="${-H}" y="-80" width="${2 * H}" height="160"><rect x="${-H}" y="-80" width="${2 * H}" height="160" fill="${m.url}"/></mask><g mask="url(#${id})">` + clip(D, art + `<path d="${poly(up.filter(([x]) => x > -46 && x < 40).map(([x, y]) => [x, y + 9]), false)}" fill="none" stroke="#fff" stroke-width="6" stroke-linecap="round" opacity=".85"/>`) + wl(up, 0, 4.8) + wl(up, -2.7, 3) + wl(dn, 0, 4.8) + wl(dn, 4, 7) + '</g>';
}
// rope slung around the middle of the tube, the clock hangs on it
export const barRope = () => rope([[-1, -R - 5], [-5, 0], [0, R + 14]], 12);
export function portholeRing(r = 51) {
  const i = r * .81, F = new Fig({ contour: 3.6, dx: 2, dy: 3 }).part(ellipse(0, 0, r), { ...S(BRASS, 1.3), w: 4.6 }), id = uid('ho');
  const hole = `<mask id="${id}" maskUnits="userSpaceOnUse" x="-90" y="-90" width="180" height="180"><rect x="-90" y="-90" width="180" height="180" fill="#fff"/><circle r="${i}" fill="#000"/></mask>`;
  const g = K.radial([[0, '#17355E', 0], [.8, '#17355E', 0], [1, '#17355E', .3]], { cx: .42, cy: .4, r: .66 });
  return hole + g.def + `<g mask="url(#${id})">` + sh(ellipse(0, 0, r), 4, 8) + F + Array.from({ length: 10 }, (_, k) => { const q = (18 + k * 36) * Math.PI / 180, z = (r + i) / 2; return `<circle cx="${N(Math.cos(q) * z)}" cy="${N(Math.sin(q) * z)}" r="2.6" fill="#8A4A10"/>`; }).join('') + '</g>' +
    `<circle r="${i}" fill="${g.url}"/><circle r="${i}" fill="none" stroke="${INK}" stroke-width="4"/>` + line([[-i + 9, -8], [-i + 16, -22], [-i + 29, -31]], 5, { color: '#fff', taper: [.5, .4], opacity: .85 });
}
export const portholeSea = (r = 45) => { const w = (y, a, c, o = 1) => `<path d="M-60 ${y}q10 ${-a} 20 0t20 0t20 0t20 0t20 0t20 0V70H-60Z" fill="${c}" opacity="${o}"/>`, g = K.linear([[0, '#BFEFF6'], [.55, '#E8FBF6'], [1, '#C6F1F2']]);
  return g.def + clip(ellipse(0, 0, r), `<rect x="-60" y="-60" width="120" height="120" fill="${g.url}"/>` + soft(`<ellipse cx="-20" cy="-18" rx="20" ry="7" fill="#fff"/><ellipse cx="24" cy="-26" rx="15" ry="6" fill="#fff"/>`, 2.5) + w(14, 5, '#8EDDE4') + w(25, 5, '#54C7D6') + w(36, 4, '#2FA9C8')); };
export const portholeGlow = (r = 51) => soft(`<circle r="${r + 5}" fill="#FFF3A6"/>`, 7);
export function lifebuoy({ r = 53, urgent = false } = {}) {
  const i = r * .725, seg = a => { const p = q => `${N(Math.cos(q * Math.PI / 180) * 90)},${N(Math.sin(q * Math.PI / 180) * 90)}`; return `<path d="M0,0L${p(a - 23)}L${p(a + 23)}Z" fill="${urgent ? '#F0392F' : COL.coral}"/>`; };
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }).part(ellipse(0, 0, r), { fill: '#FFFDF6', shade: '#7C93B8', shadeOp: .65, sx: 7, sy: 9, blur: 6, w: 4.6, detail: [45, 135, 225, 315].map(seg).join('') });
  return sh(ellipse(0, 0, r)) + (urgent ? soft(`<circle r="${r + 4}" fill="#FFE25A" opacity=".8"/>`, 6) : '') + F + cel(ellipse(0, 0, i), { fill: urgent ? '#FFE25A' : '#FFFDF6', shade: urgent ? '#F0A03C' : '#C9D8E6', shadeOp: .7, sx: -5, sy: -6, blur: 4, w: 4 }) + line([[-42, -14], [-34, -29], [-19, -39]], 6, { color: '#fff', taper: [.5, .4] });
}

// ================= tickets, origin = middle of the upper edge =================
export function ticketCard({ golden = false } = {}) {
  const w = 232, h = 384, d = cardPath(w, h, 17, 4), F = new Fig({ contour: 4, dx: 2, dy: 3.2 }); let o = '';
  if (golden) {
    const gd = K.linear([[0, '#FFF3A8'], [.28, '#FFC531'], [.42, '#FFF7C6'], [.6, '#F5A81C'], [.78, '#FFE27A'], [1, '#D9820F']], { x2: 1, y2: 1 });
    o += soft(`<path d="${d}" fill="none" stroke="#FFF2A0" stroke-width="22"/>`, 9);
    F.part(d, { fill: '#FFC531', shade: '#B9650C', shadeOp: .5, sx: 5, sy: 6, blur: 4, w: 4.8, detail: gd.def + `<rect x="-9" y="-9" width="${w + 18}" height="${h + 18}" fill="${gd.url}"/>` });
    F.raw(at(13, 13, 0, 1, cel(cardPath(w - 26, h - 26, 13, 3), { fill: '#FFF8E2', shade: '#E5B45E', shadeOp: .55, sx: 9, sy: 11, blur: 9, w: 3.6 })));
  } else F.part(d, { ...CARD, shadeOp: .55, sx: 10, sy: 12, lx: 7, ly: 7, blur: 8, w: 4.8, detail: `<path d="M-10 -10H22Q25 190 21 400H-10Z" fill="${COL.coral}"/><path d="M22 -10Q25 190 21 400" fill="none" stroke="#C93B3F" stroke-width="3"/>` });
  o += sh(d, 6, 11) + F;
  if (golden) o += at(66, 49, -8, 1, star(0, 0, 27, 4)) + at(150, 48, 0, .92, doubleWave(74, '#1FA9C4', 8.5)) + [[18, 20, 9], [17, 362, 9], [216, 60, 6]].map(([x, y, r]) => glint(x, y, r * 1.5)).join('');
  return at(-w / 2, 0, 0, 1, o);
}
export function ticketSmall() {
  const w = 116, h = 156, d = cardPath(w, h, 12, 3);
  return at(-w / 2, 0, 0, 1, sh(d, 5, 9) + new Fig({ contour: 3.6, dx: 1.8, dy: 2.8 }).part(d, { ...CARD, shadeOp: .55, sx: 7, sy: 8, blur: 6, w: 4.4, detail: `<path d="M-10 -10H14V200H-10Z" fill="${COL.coral}"/><path d="M14 -10V200" stroke="#C93B3F" stroke-width="3"/>` }));
}
export const pointer = () => new Fig({ contour: 3, dx: 1.2, dy: 1.8 }).part(rpoly([[-16, 0], [12, -17], [8, 0], [12, 17]], 4), { ...S(CORAL, .6), w: 4 }).toString();
export const cross = () => { const b = (a, w, c) => `<path d="M-9.500 -9L9.500 10M9 -10L-9 9.500" stroke="${c}" stroke-width="${w}" stroke-linecap="round" fill="none"/>`; return `<circle r="17" fill="#FFFDF6"/><circle r="17" fill="#FF6B57" opacity=".2"/><circle r="16.5" fill="none" stroke="#D92F33" stroke-width="4.4"/>` + b(0, 7, '#D92F33'); };
export const ticketRope = () => rope([[0, 0], [110, 13], [240, 17], [350, 13], [422, 1]], 14) + knot(416, 2, 13, -14);

// ================= boards that are stretched in the middle =================
const PAINT = { coral: { fill: '#FF6B57', shade: '#B4263C', glow: '#FFC0A6', grain: '#D2434A' }, sea: { fill: '#2F86D6', shade: '#163B86', glow: '#A6DBFF', grain: '#1F63B4' }, cream: { fill: '#FFF0CF', shade: '#D3A162', glow: '#FFFFFF', grain: '#E2BE88' } };
const nail = (x, y, r = 7) => `<ellipse cx="${x + 2}" cy="${y + 4}" rx="${r}" ry="${r * .9}" fill="${INK}" opacity=".35"/>` + cel(ellipse(x, y, r), { ...S({ fill: '#E3EAF2', shade: '#5D7797', glow: '#fff' }, .4), w: 3.4 }) + shine(x - r * .35, y - r * .35, r * .26, r * .18, -30);
// a line of the wood that starts in one end piece, runs dead straight through the middle and dies out in the other
const seam = (y, w, l, r, col, op) => { const e = (x0, x1, dy) => Array.from({ length: 9 }, (_, i) => { const u = i / 8, f = Math.sin(u * Math.PI / 2); return [x0 + (x1 - x0) * u, y + dy * (1 - f) ** 2, w / 2 * f]; }), a = e(l, -158, 5), b = e(r, 167, -4).reverse(); return dab(poly([...a, ...b].map(p => [p[0], p[1] - p[2]]).concat([...a, ...b].reverse().map(p => [p[0], p[1] + p[2]]))), col, op); };
export function signBoard(color = 'coral', pressed = false) {
  const c = PAINT[color], t = -61, b = 51, dx = 5, dy = 13;                // face from y -61 to 51, wooden thickness below it down to 64
  const L = sample([[-158, b], [-176, b], [-198, b + 1], [-207, b - 7, 's'], [-203, b - 26], [-208, -2], [-204, -20], [-208, -40], [-208, t + 7, 's'], [-198, t - 1], [-176, t], [-158, t]], false, 4), Rr = sample([[169, t], [181, t], [198, t + 1], [207, t + 5, 's'], [203, -36], [207, -12], [205, 14], [208, b - 10], [203, b - 1, 's'], [191, b + 1.5], [180, b], [169, b]], false, 4);
  const S0 = [...L, ...Rr], d = poly(S0), sw = Array.from({ length: 8 }, (_, i) => poly(S0.map(p => [p[0] + dx * i / 7, p[1] + dy * i / 7]))).join(''), F = new Fig({ contour: 4, dx: 2, dy: 3 });
  if (!pressed) { F.edge(sw, 4); F.raw(`<path d="${sw}" fill="#B5733F" stroke="${INK}" stroke-width="9.6" stroke-linejoin="round"/><path d="${sw}" fill="#B5733F"/>` + clip(sw, `<path d="${poly(S0.map(p => [p[0] + dx, p[1] + dy]))}" fill="none" stroke="#7E4A2A" stroke-width="9" opacity=".7"/>`)); }
  const chip = (x, y, r, k = 1) => dab(C([[x - r * 1.7, y], [x - r * .5, y - r * k], [x + r, y - r * .6], [x + r * 1.6, y + r * .3], [x, y + r * .8]]), color === 'cream' ? '#D9A468' : '#E2A06A');
  const crack = p => line(p, 3.4, { color: c.grain, taper: [1, .1], peak: .05 });
  F.part(d, { ...c, contour: 4, shadeOp: pressed ? .7 : .55, glowOp: pressed ? .25 : .5, sx: 9, sy: 11, lx: 7, ly: 8, blur: 8, w: 5.2,
    detail: seam(-24, 3.6, -196, 190, c.grain, .6) + seam(18, 3.6, -190, 198, c.grain, .6) + crack([[-203, -4], [-192, -6], [-180, -4]]) + crack([[205, 36], [194, 34], [184, 35]]) + crack([[205, -44], [196, -42], [188, -43]]) + chip(203, t + 6, 9) + chip(-206, b - 6, 9) + chip(196, b + 1, 7),
    over: `<path d="${d}" transform="translate(4 4.500)" fill="none" stroke="#fff" stroke-width="5" opacity="${pressed ? .45 : .8}"/>` + (pressed ? `<path d="${d}" fill="none" stroke="${c.shade}" stroke-width="16" opacity=".35"/>` : '') });
  F.raw(nail(-184, -10), nail(184, 0));
  const body = (pressed ? '' : soft(`<path d="${sw}" transform="translate(4 9)" fill="#17355E" opacity=".28"/>`, 5)) + F;
  return at(pressed ? dx : 0, pressed ? dy - 3 : 0, 0, 1, body);
}
export function paperSheet(w = 700, h = 500) {
  const d = cardPath(w, h, 16, 0), i = 13, F = new Fig({ contour: 5, dx: 2.4, dy: 4 });
  F.part(d, { ...CORAL, shadeOp: .55, sx: 6, sy: 7, lx: 5, ly: 5, blur: 5, w: 5.4 });
  F.raw(at(i, i, 0, 1, cel(cardPath(w - 2 * i, h - 2 * i, 14, 0), { ...CARD, shadeOp: .5, sx: 9, sy: 10, lx: 6, ly: 6, blur: 9, w: 3.8 })));
  const g = 23, inn = cardPath(w - 2 * g, h - 2 * g, 12, 0);
  return at(-w / 2, -h / 2, 0, 1, sh(d, 4, 9, .32, 5) + F + at(g, g, 0, 1, `<path d="${inn}" fill="none" stroke="#E6BC80" stroke-width="3"/>`));
}
export function plainCard(w = 420, h = 300) {
  const d = cardPath(w, h, 15, 0), F = new Fig({ contour: 4, dx: 2, dy: 3.2 }).part(d, { ...CARD, shadeOp: .5, sx: 8, sy: 9, lx: 6, ly: 6, blur: 7, w: 4.8 });
  return at(-w / 2, -h / 2, 0, 1, sh(d, 5, 10) + F);
}
export function digitField(on = false) {
  const w = 92, h = 114, d = rrect(-w / 2, -h / 2, w, h, 16);
  return (on ? soft(`<path d="${d}" fill="#FFE25A" stroke="#FFE25A" stroke-width="16"/>`, 5) : sh(d, 3, 6, .24, 4)) + new Fig({ contour: 3.4, dx: 1.6, dy: 2.6 }).part(d, on ? { ...GOLD, sx: 4, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.6 } : { fill: '#F3D7A4', shade: '#B9824A', sx: 3, sy: 4, blur: 3, w: 4.6 }) +
    at(0, 0, 0, 1, cel(rrect(-w / 2 + 9, -h / 2 + 9, w - 18, h - 18, 8), { fill: on ? '#FFFDF6' : '#FFF8E6', shade: on ? '#F2C76A' : '#DDB273', shadeOp: .7, sx: -5, sy: -7, blur: 4, w: 3.2 })) + `<path d="M-20 32H20" stroke="${on ? COL.coral : '#E2BE88'}" stroke-width="6" stroke-linecap="round"/>`;
}
export function roundKey(down = false) {
  const r = 53, F = new Fig({ contour: 4, dx: 1.8, dy: 3 }), o = down ? 7 : -4, rim = K.blob({ cx: 0, cy: o, rx: r, n: 16, jitter: .014, seed: 4 }), side = K.blob({ cx: 0, cy: 6, rx: r, n: 16, jitter: .014, seed: 4 });
  if (!down) F.part(side, { fill: '#A9683A', shade: '#5B3226', sx: 5, sy: 6, blur: 3, w: 4.8 });
  F.part(rim, { ...S(WOOD, 1.2), w: 4.8, detail: [[-49, -14, -44, 8], [47, -18, 49, 6], [-24, -47, -8, -51], [18, 49, 34, 41]].map(([a, b, c, d]) => line([[a, b + o], [(a + c) / 2 - 1, (b + d) / 2 + o - 1], [c, d + o]], 2.8, { color: '#A9683A' })).join('') });
  F.raw(cel(ellipse(0, o, r - 10), { ...PAINT.cream, shadeOp: down ? .8 : .55, glowOp: down ? .1 : .8, sx: down ? -6 : 6, sy: down ? -7 : 7, lx: 5, ly: 5, blur: 5, w: 3.6 }));
  return (down ? '' : sh(side, 4, 8, .28, 5)) + F + (down ? '' : line([[-32, o - 16], [-25, o - 27], [-13, o - 34]], 6, { color: '#fff', taper: [.5, .4] }));
}
const gears = (r0, r1, n = 8) => { const pts = []; for (let i = 0; i < n; i++) { const q = i / n * TAU, p = (t, k) => [Math.cos(q + t) * k, Math.sin(q + t) * k, 's']; pts.push(p(-.2, r0), p(-.17, r1), p(.17, r1), p(.2, r0)); } return C(pts); };
export function roundButton(kind) {
  const r = 42, F = new Fig({ contour: 4, dx: 1.8, dy: 3 }).part(ellipse(0, 0, r), { ...S(BRASS, 1.4), w: 4.6 });
  const art = kind === 'cog' ? `<path d="${gears(14, 21.5)}M6.500,0A6.5,6.5 0 1 0 -6.5,0A6.5,6.5 0 1 0 6.5,0Z" fill="#FFFDF6" fill-rule="evenodd"/>` : `<path d="${rrect(-14, -17, 10, 34, 3.5)}${rrect(4, -17, 10, 34, 3.5)}" fill="#FFFDF6"/>`;
  return at(0, 0, 0, 35 / 42, soft(`<circle cx="4" cy="8" r="${r}" fill="#17355E" opacity=".3"/>`, 6) + F + cel(ellipse(0, 0, r - 9), { fill: '#2F86D6', shade: '#1B3F92', glow: '#8FD0FF', sx: 6, sy: 8, lx: 5, ly: 5, blur: 5, w: 3.6 }) + `<g transform="translate(1.500 2.500)" opacity=".3" style="filter:brightness(0)">${art}</g>` + art + line([[-32, -9], [-26, -22], [-14, -30]], 5, { color: '#fff', taper: [.5, .4], opacity: .75 }));
}
// name tags under the portholes (even middle, ends 24) and brass name plates of the room (even middle, ends 60)
export function nameTag(mine = true, w = 100, h = 46) {
  const c = mine ? MINE : HIS, d = rrect(-w / 2, -h / 2, w, h, 11);
  return sh(d, 3, 6, .26, 4) + new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(d, { ...S(c, 1), w: 4, over: `<path d="${rrect(-w / 2 + 6, -h / 2 + 5.500, w - 12, h - 11, 7)}" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55"/>` });
}
export function namePlate(mine = true, w = 190, h = 88) {
  const c = mine ? MINE : HIS, d = rrect(-w / 2, -h / 2, w, h, 17), F = new Fig({ contour: 4.4, dx: 2, dy: 3.4 }).part(d, { ...S(BRASS, 1.6), w: 5 });
  F.raw(cel(rrect(-w / 2 + 11, -h / 2 + 11, w - 22, h - 22, 12), { ...S(c, 1.8), w: 4 }), screw(-w / 2 + 27, 0, 6, 30), screw(w / 2 - 27, 0, 6, 80));
  return sh(d, 4, 9, .26, 5) + F;
}

// ================= stamps, banners, prize =================
export function stampFrame(color = '#1E9A4A', w = 322, h = 108) {
  const id = uid('st');
  return `<filter id="${id}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="6" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 0 0 0 6.6" result="k"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feComposite in="d" in2="k" operator="in"/></filter><g filter="url(#${id})"><path d="${rrect(-w / 2, -h / 2, w, h, 22)}" fill="none" stroke="${color}" stroke-width="10"/><path d="${rrect(-w / 2 + 14, -h / 2 + 14, w - 28, h - 28, 12)}" fill="none" stroke="${color}" stroke-width="4.6"/></g>`;
}
export function ribbon(wet = false) {
  const W = 390, H = 88, F = new Fig({ contour: 5, dx: 2.4, dy: 4 });
  const top = wet ? [[-W, -H - 8, 'c'], [-210, -H + 14], [0, -H + 30], [210, -H + 16], [W, -H - 14, 'c']] : [[-W, -H - 8, 'c'], [-200, -H + 22], [0, -H - 6], [200, -H + 18], [W, -H - 14, 'c']];
  const bot = wet ? [[W, H - 22, 'c'], [300, H + 2], [210, H + 4], [100, H + 26], [0, H + 20], [-110, H + 28], [-215, H + 6], [-310, H + 6], [-W, H - 14, 'c']] : [[W, H - 14, 'c'], [205, H + 20], [0, H - 4], [-205, H + 24], [-W, H - 4, 'c']];
  const pole = (px, r) => { const G = new Fig({ contour: 4, dx: 2, dy: 3 }); G.part(tube([[0, -150, 11], [2, 20, 12], [0, 196, 13]], { cap0: .3, cap1: .3 }).d, { ...S(WOOD, 1.4), w: 5, over: line([[-4, -110], [-3, -40], [-5, 30]], 4, { color: '#A9683A' }) + line([[4, 60], [3, 110], [5, 160]], 4, { color: '#A9683A' }) }).part(ellipse(0, -164, 21), { ...S(BRASS, 1.2), w: 5 }); return at(px, 0, r, 1, G + shine(-7, -171, 5, 3.6, -30)); };
  const d = C([...top, ...bot]), c = wet ? { fill: '#7E93B4', shade: '#34486F', glow: '#C6D6EA' } : { fill: '#FF6B57', shade: '#A61E3A', glow: '#FFC0A6' }, edge = wet ? '#DCE6F0' : '#FFFDF6';
  const band = (p, o) => `<path d="${C(p.map(q => [q[0], q[1] + o]), false)}" fill="none" stroke="${edge}" stroke-width="11"/>`;
  const folds = (wet ? [[-330, -40], [-230, 30], [-90, 16], [90, -14], [225, -26], [335, 36]] : [[-300, 34], [-110, 34], [100, 34], [300, 34]]).map(([q, k], i) => `<path d="M${q} -130Q${q + k} 0 ${q - 6} 130" fill="none" stroke="${i % 2 ? c.glow : c.shade}" stroke-width="${wet ? 26 : 34}" opacity=".38"/>`).join('');
  F.part(d, { ...c, shadeOp: .6, glowOp: .65, sx: 9, sy: 14, lx: 8, ly: 9, blur: 10, w: 5.6, detail: band(top, 20) + band(bot, -20) + soft(folds, 12) + (wet ? soft([-330, -110, 100, 300].map(x => `<ellipse cx="${x}" cy="104" rx="52" ry="26" fill="#2C4068" opacity=".45"/>`).join(''), 10) : '') });
  const tie = (px, py) => rope([[px - 16, py - 6], [px, py + 6], [px + 17, py - 5]], 11), dr = (x, y, s) => at(x, y, 0, s, new Fig({ contour: 3, dx: 1.2, dy: 1.8 }).part(C([[0, -17, 'c'], [8, 0], [9, 8], [0, 16], [-9, 8], [-8, 0]]), { ...S({ fill: '#7FD8F0', shade: '#1F7FC0', glow: '#fff' }, .6), w: 4 }) + shine(-3, 5, 2.2, 3.6, 0));
  return sh(d, 8, 18, .26, 10) + pole(-W - 6, -2.5) + pole(W + 6, 2.5) + F + tie(-W - 4, -H + 8) + tie(-W + 1, H - 24) + tie(W + 2, -H + 2) + tie(W - 2, H - 32) + (wet ? dr(-112, H + 58, 1) + dr(96, H + 50, .8) + dr(104, H + 92, 1) + dr(-306, H + 40, .8) : '');
}
export function medal() {
  const F = new Fig({ contour: 3.6, dx: 1.8, dy: 2.8 }), r = 45, rib = (p, c, sd) => F.part(poly(p), { fill: c, shade: sd, shadeOp: .6, sx: 4, sy: 3, blur: 3, w: 4.4, detail: `<path d="M${(p[0][0] + p[1][0]) / 2} ${p[0][1] - 9}L${(p[2][0] + p[3][0]) / 2} ${p[2][1] + 9}" stroke="#FFFDF6" stroke-width="10"/>` });
  rib([[14, -100], [46, -100], [18, -22], [-14, -22]], COL.coral, '#A61E3A'); rib([[-46, -100], [-14, -100], [16, -22], [-16, -22]], COL.sea, '#163B86');
  F.part(rrect(-15, -34, 30, 15, 6), { ...S(BRASS, .5), w: 4 });
  const p = []; for (let i = 0; i < 32; i++) { const a = i / 32 * TAU; p.push([Math.cos(a) * (i % 2 ? r : r - 5), 24 + Math.sin(a) * (i % 2 ? r : r - 5)]); }
  F.part(C(p), { ...S(GOLD, 1.8), w: 4.8 });
  F.raw(cel(ellipse(0, 24, r - 14), { fill: '#FFDB63', shade: '#D9820F', shadeOp: .7, sx: -5, sy: -6, blur: 4, w: 3.4 }), at(0, 25, 0, 1, star(0, 0, 21, 3.4)));
  return sh(ellipse(0, 24, r), 4, 9) + F + line([[-32, 8], [-26, -3], [-16, -10]], 5.500, { color: '#fff', taper: [.5, .4] });
}
// bits that fly when you win: lettuce, sesame, tomato, paper
export function confetti(i) {
  const w = 3.2, o = k => ({ ...S(k, .7), w }), F = new Fig({ contour: 1.5, dx: 1, dy: 1.4 });
  const LEAF = { fill: '#7CCB3F', shade: '#2F8F3A', glow: '#D6F47A' }, vein = p => line(p, 3, { color: '#E8FFB8', taper: [.7, .3] });
  if (i === 0) F.part(C([[-26, 4], [-21, -7, 's'], [-13, -9], [-9, -16, 's'], [2, -12], [10, -17, 's'], [16, -9], [27, -8, 's'], [24, 4], [27, 11, 's'], [14, 12], [8, 18, 's'], [-3, 12], [-13, 17, 's'], [-17, 9]]), o(LEAF)).raw(vein([[-18, 3], [0, 0], [19, -1]]), vein([[-4, 1], [2, 8]]), vein([[4, 0], [8, -8]]));
  if (i === 1) F.part(C([[-13, 22], [-18, 8, 's'], [-12, 1], [-17, -9, 's'], [-7, -14], [0, -24, 's'], [7, -14], [17, -11, 's'], [11, -1], [16, 9, 's'], [7, 14], [2, 22, 's'], [-5, 18]]), { ...o({ fill: '#A5DE58', shade: '#4AA53A', glow: '#F0FFB0' }) }).raw(vein([[-6, 16], [-1, 0], [1, -15]]), vein([[-1, 2], [8, -2]]));
  if (i === 2) F.part(C([[-13, 1], [-4, -8], [9, -6], [16, 1], [8, 8], [-5, 8]]), { ...o({ fill: '#FFEFC2', shade: '#D9994A', glow: '#fff' }) }).raw(shine(-4, -2, 4, 2, -20));
  if (i === 3) F.part(ellipse(0, 0, 19, 17), { ...o({ fill: '#F2453A', shade: '#A8152F', glow: '#FF9A78' }), detail: dab(ellipse(0, 0, 14.5, 12.5), '#FF8A6E') + [0, 1, 2].map(k => { const a = k * 2.094 - .5; return dab(ellipse(Math.cos(a) * 7, Math.sin(a) * 6, 4.4, 3.6), '#D9283A') + dab(ellipse(Math.cos(a) * 7, Math.sin(a) * 6, 1.7, 1.3), '#FFE08A'); }).join('') });
  if (i === 4) F.part(tube([[-22, 7, 5.5], [-12, -3, 6], [0, 3, 6], [12, 8, 6], [23, -4, 5.5]], { cap0: 0, cap1: 0 }).d, { ...o(CORAL), over: line([[-19, 2], [-12, -5], [-4, -2]], 3, { color: '#fff', opacity: .8 }) });
  if (i === 5) F.part(poly([[-15, -10], [9, -15], [16, 9], [-8, 15]]), { ...o({ fill: '#35C6CF', shade: '#0E86A8', glow: '#D0FFFA' }), detail: `<path d="M-20 6L22 -3" stroke="#FFFDF6" stroke-width="7"/>` });
  return F.toString();
}
export function rayBurst(R0 = 600) {
  const g = K.radial([[0, '#FFFBE0', .95], [.2, '#FFF6CF', .82], [.5, '#FFEDB4', .45], [.7, '#FFE8A6', .16], [.84, '#FFE8A6', 0], [1, '#FFE8A6', 0]]), q = K.rng(4), n = 18; let o = '';
  for (let i = 0; i < n; i++) { const a = (i + (q() - .5) * .3) / n * TAU, w = (.075 + q() * .06), r = R0, P = (t, k) => `${N(Math.cos(t) * k)} ${N(Math.sin(t) * k)}`; o += `M0 0L${P(a - w, r)}A${r} ${r} 0 0 1 ${P(a + w, r)}Z`; }
  const g2 = g.def.replace('<radialGradient ', '<radialGradient gradientUnits="userSpaceOnUse" ').replace('cx="0.5" cy="0.5" r="0.5"', `cx="0" cy="0" r="${R0}"`);
  return g2 + soft(`<path d="${o}" fill="${g.url}"/>`, 5) + soft(`<circle r="150" fill="#FFF8D6" opacity=".55"/>`, 45);
}
/** The switch: whole, or taken apart (`part` = 'track' or 'ball' around 0, 0) so that the ball can roll from side to side. */
export function slider(on, part) {
  const w = 104, h = 50, d = rrect(-w / 2, -h / 2, w, h, 25), x = part ? 0 : on ? 27 : -27;
  const track = sh(d, 3, 6, .22, 4) + new Fig({ contour: 3.2, dx: 1.6, dy: 2.4 }).part(d, { ...(on ? MINE : DARK), shadeOp: .7, sx: -4, sy: -6, blur: 4, glow: undefined, w: 4.4, detail: on ? `<path d="M-46 5q7 -9 14 0t14 0t14 0${part ? 't14 0t14 0t14 0' : ''}" fill="none" stroke="#D8FFFA" stroke-width="5" stroke-linecap="round"/>` : `<path d="M14 0H36" stroke="#8496B2" stroke-width="5" stroke-linecap="round"/>` });
  const ball = new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(ellipse(x, 0, 23), { ...S(on ? GOLD : { fill: '#FFFDF6', shade: '#8FA9CC', glow: '#fff' }, 1), w: 4.2 }) + shine(x - 8, -9, 6, 4, -35);
  return part === 'track' ? track : part === 'ball' ? ball : track + ball;
}
