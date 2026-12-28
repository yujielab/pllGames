// duelhud.mjs: the interface of the battle, every piece a harbour object. Frame 1536 x 1080, readable things inside x 24-1386, y 16-1025.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, sample, poly, uid, at, clip, text, svg,
  COL, WOOD, BRASS, CARD, CORAL, SEA, S, sh, rope, knot, screw, eyelet, star, starPath, pops, stack, ctext, LAYERS } from './parts.mjs';
import { dogFace, catFace } from './faces.mjs';
import { ICONS } from './icons.mjs';
export { LAYERS, ICONS, dogFace, catFace };
const N = n => +n.toFixed(2);
export const MINE = { fill: '#2FCBD6', shade: '#0E86A8', glow: '#B8FBF4' }, HIS = { fill: '#1D3F7A', shade: '#0A1838', glow: '#5B86CE' }, GOLD = { fill: '#FFCB3D', shade: '#C9720E', glow: '#FFF6B4' };

// ---------- the double wave, sign of the special order ----------
export const wavePath = (w, a, n = 2, y = 0) => { let p = `M${-w / 2} ${y}`; const l = w / n; for (let i = 0; i < n; i++) p += `c${l * .28} 0 ${l * .3} ${-a * 2} ${l * .5} ${-a * 2}s${l * .22} ${a * 2} ${l * .5} ${a * 2}`; return p; };
export const doubleWave = (w = 80, color = '#1FA9C4', sw = 11) => [INK, color].map((c, i) => `<g fill="none" stroke="${c}" stroke-width="${i ? sw : sw + 7}" stroke-linecap="round" stroke-linejoin="round"><path d="${wavePath(w, w * .1, 2, -w * .04)}"/><path d="${wavePath(w, w * .1, 2, w * .3)}"/></g>`).join('');

// ================= the duel bar =================
// tide -1 (he wins) .. 1 (you win). left, right: portraits drawn around 0,0 with radius 60. Your water is turquoise and comes from the left.
export const BAR = { y: 67, mid: 804, x0: 500, x1: 1108, r: 31, reach: 226, port: [471, 1137], R: 51, clock: [804, 150] };
export const tideX = tide => BAR.mid + Math.max(-1, Math.min(1, tide)) * BAR.reach;
function glassTube(tide) {
  const { x0, x1, r, mid } = BAR, b = tideX(tide), dir = tide >= 0 ? 1 : -1;
  const swell = x => r + 13 * Math.exp(-(((x - b - dir * 8) / 58) ** 2)); // the glass bulges where the two waters collide
  const up = [], dn = []; for (let x = x0; x <= x1; x += 6) { up.push([x, -swell(x)]); dn.push([x, swell(x)]); }
  const d = poly([...up, ...dn.reverse()]);
  // wave front, drawn for a crest that breaks to the right; mirrored when he is ahead
  const m = p => p.map(([x, y, t]) => [b + dir * x, y, t]);
  const crest = [[-46, -60], [-14, -46], [18, -41], [42, -27], [55, -6], [54, 13, 's']], under = [[43, 1], [28, -5], [14, 0], [6, 13], [9, 28], [20, 42], [34, 56]];
  const winner = dir > 0 ? MINE : HIS, loser = dir > 0 ? HIS : MINE, back = dir > 0 ? x0 - 60 : x1 + 60;
  const body = C(m([...crest, ...under]), false) + `L${back},60L${back},-60Z`;
  // the foam cap lies over the crest and drips off the lip in fat fingers; more foam boils where the water digs in
  const cap = C(m([[-56, -64], [-14, -52], [21, -46], [47, -31], [61, -7], [61, 13], [53, 22], [46, 15], [44, 6, 's'], [37, 12], [29, 9], [28, -2, 's'], [20, 2], [12, -3], [11, -13, 's'], [2, -9], [-7, -15], [-9, -23, 's'], [-20, -21], [-30, -29], [-34, -38, 's'], [-52, -42]]));
  const boil = C(m([[-20, 60], [-19, 40], [-8, 32], [3, 36], [8, 27], [20, 24], [30, 31], [33, 38], [44, 36], [53, 43], [54, 60]]));
  const foamO = { fill: '#FFFDF6', shade: '#7FBEDD', shadeOp: .8, sx: 4, sy: 5, blur: 3, w: 4.2 };
  const flow = (y, a, l, o) => line(m([[a - l, y + 2], [a - l * .5, y - 4], [a, y + 1]]), 5.5, { color: winner.glow, taper: [0, .5], peak: .8, opacity: o });
  const calm = (y, a, l) => line(m([[a, y], [a + l * .5, y - 4], [a + l, y]]), 5, { color: loser.glow, taper: [.2, .1], opacity: .55 });
  const vol = (c, x, w) => `<rect x="${x}" y="-60" width="${w}" height="120" fill="${c}"/>`;
  const gW = K.linear([[0, mix(winner.fill, '#FFFFFF', .28)], [.5, winner.fill], [1, mix(winner.fill, winner.shade, .7)]]), gL = K.linear([[0, mix(loser.fill, '#FFFFFF', .12)], [.5, loser.fill], [1, mix(loser.fill, loser.shade, .7)]]);
  // chevrons in the pushing water, so the direction reads at a glance
  const chev = (x, o) => `<path d="M${b + dir * (x - 11)} -15L${b + dir * (x + 4)} 0L${b + dir * (x - 11)} 15" fill="none" stroke="${mix(winner.glow, '#FFFFFF', .5)}" stroke-width="9" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
  const art = gW.def + gL.def + vol(gL.url, x0 - 60, x1 - x0 + 120) + calm(-14, 76, 40) + calm(12, 98, 54) + calm(-2, 160, 34) + `<path d="${body}" fill="${gW.url}"/>` + flow(-20, -84, 60, .7) + flow(20, -92, 74, .6) + flow(-18, -190, 60, .5) + flow(21, -220, 50, .5) + chev(-36, .95) + chev(-61, .6) +
    `<path d="${body}" fill="none" stroke="${INK}" stroke-width="4.2"/>` + line(m([[4, -8], [-5, 4], [-6, 18], [0, 28]]), 5, { color: winner.glow, taper: [.15, .2], opacity: .9 }) + line(m([[-14, -4], [-20, 10], [-18, 26]]), 5, { color: winner.glow, taper: [.15, .2], opacity: .6 }) + cel(cap, foamO) + cel(boil, foamO) +
    [[76, -22, 5.5], [72, 24, 6], [90, 0, 4], [88, 30, 3.6]].map(([x, y, q]) => `<circle cx="${b + dir * x}" cy="${y}" r="${q}" fill="#FFFDF6" stroke="${INK}" stroke-width="2.8"/>`).join('');
  const G = new Fig({ contour: 4, dx: 2, dy: 3 }).part(d, { fill: loser.fill, shade: '#0D2A5E', shadeOp: .4, sx: 0, sy: 9, blur: 5, w: 4.8, detail: art, over: `<path d="${poly(up.map(p => [p[0], p[1] + 9]), false)}" fill="none" stroke="#fff" stroke-width="6.5" stroke-linecap="round" stroke-dasharray="${dir > 0 ? '150 16 22 600' : '110 16 22 600'}" stroke-dashoffset="-34" opacity=".85"/><path d="${poly(up.map(p => [p[0], p[1] + 8]), false)}" fill="none" stroke="#fff" stroke-width="5" stroke-linecap="round" stroke-dasharray="0 ${x1 - x0 - 96} 46 900" opacity=".6"/>` });
  return { d, art: G.toString(), swell };
}
// brass collar around the tube
const collar = (x, w, h) => new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(rrect(x - w / 2, -h, w, h * 2, 7), { ...S(BRASS, 1), w: 4, over: `<rect x="${x - w / 2 - 2}" y="${-h * .62}" width="${w + 4}" height="${h * .2}" fill="#fff" opacity=".8"/><rect x="${x - w / 2 - 2}" y="${h * .5}" width="${w + 4}" height="${h * .16}" fill="#A8540E" opacity=".45"/>` }).toString();
// porthole with a portrait of radius 60; flood 0..1 = how high the other side's water stands behind the glass
export function porthole(cx, cy, R, face = '', { flood = 0, water = MINE, glow = false } = {}) {
  const i = R * .81, F = new Fig({ contour: 3.6, dx: 2, dy: 3 }).part(ellipse(0, 0, R), { ...S(BRASS, 1.3), w: 4.6 }), y = i - 2 * i * flood, w = [-52, -26, 0, 26, 52].map((x, k) => [x, y + (k % 2 ? 4 : -3)]);
  const wd = C(w, false) + 'V80H-52Z';
  return at(cx, cy, 0, 1, sh(ellipse(0, 0, R), 4, 8) + (glow ? soft(`<circle r="${R + 5}" fill="#FFF3A6"/>`, 7) : '') + F + [18, 54, 90, 126, 162, 198, 234, 270, 306, 342].map(a => { const q = a * Math.PI / 180, k = (R + i) / 2; return `<circle cx="${N(Math.cos(q) * k)}" cy="${N(Math.sin(q) * k)}" r="2.6" fill="#8A4A10"/>`; }).join('') +
    cel(ellipse(0, 0, i), { fill: '#C6F1F2', shade: '#4C9CCB', shadeOp: .7, sx: 5, sy: 6, blur: 5, w: 4, detail: at(0, 0, 0, i / 60, face), over: flood > .02 ? `<path d="${wd}" fill="${water.fill}" opacity=".66"/>` + [[INK, 8.5], ['#FFFDF6', 4.6]].map(([c, q]) => `<path d="${C(w, false)}" fill="none" stroke="${c}" stroke-width="${q}"/>`).join('') : '' }) +
    line([[-i + 9, -8], [-i + 16, -22], [-i + 29, -31]], 5, { color: '#fff', taper: [.5, .4], opacity: .85 }));
}
// small enamel tag
export function tag(x, y, str, c, { size = 32, ink = '#fff', rot = 0 } = {}) {
  const n = [...str].length, w = n * size * .96 + 34, h = size + 13, d = C([[-w / 2, -h / 2 + 5, 's'], [0, -h / 2 - 1], [w / 2, -h / 2 + 4, 's'], [w / 2 + 2, 0], [w / 2 - 1, h / 2 - 5, 's'], [0, h / 2 + 1], [-w / 2, h / 2 - 4, 's'], [-w / 2 - 2, 0]]);
  return at(x, y, rot, 1, sh(d, 3, 6) + new Fig({ contour: 3, dx: 1.4, dy: 2.4 }).part(d, { ...S(c, 1), w: 4, over: `<path d="${d}" transform="scale(.9 .82)" fill="none" stroke="#fff" stroke-width="2.4" opacity=".55"/>` }) + text(str, 0, size * .35, { size, fill: ink }));
}
export function lifeClock(x, y, time = '1:42', { r = 53, urgent = false } = {}) {
  const i = r * .725, seg = a => { const p = q => `${N(Math.cos(q * Math.PI / 180) * 90)},${N(Math.sin(q * Math.PI / 180) * 90)}`; return `<path d="M0,0L${p(a - 23)}L${p(a + 23)}Z" fill="${COL.coral}"/>`; };
  const F = new Fig({ contour: 4, dx: 2, dy: 3 }).part(ellipse(0, 0, r), { fill: '#FFFDF6', shade: '#7C93B8', shadeOp: .65, sx: 7, sy: 9, blur: 6, w: 4.6, detail: [45, 135, 225, 315].map(seg).join('') });
  return at(x, y, 0, 1, sh(ellipse(0, 0, r)) + F + cel(ellipse(0, 0, i), { fill: urgent ? '#FFE25A' : '#FFFDF6', shade: '#C9D8E6', shadeOp: .7, sx: -5, sy: -6, blur: 4, w: 4 }) + text(time, 0, 12, { size: 34, font: 'Lilita', fill: urgent ? '#D92B2B' : COL.navy }) + line([[-42, -14], [-34, -29], [-19, -39]], 6, { color: '#fff', taper: [.5, .4] }));
}
export function duelBar({ tide = 0, left = dogFace(), right = catFace(), time = '1:42', leftName = '我', rightName = '朋友', urgent = false } = {}) {
  const { y, mid, x0, x1, port, R, clock } = BAR, t = glassTube(tide), fl = Math.max(0, Math.abs(tide) - .1) * .62;
  let o = at(0, y, 0, 1, sh(t.d, 4, 9) + collar(mid, 16, Math.abs(tideX(tide) - mid) < 60 ? 31 : 35) + t.art + collar(x0 + 18, 24, 37) + collar(x1 - 18, 24, 37));
  // rope that carries the clock, slung around the middle of the tube
  o += rope([[mid - 1, y - t.swell(mid) - 3], [mid - 5, y], [mid, y + t.swell(mid) + 8]], 12) + lifeClock(...clock, time, { urgent });
  o += porthole(port[0], y, R, left, { flood: tide < 0 ? fl : 0, water: HIS, glow: tide > .1 }) + porthole(port[1], y, R, right, { flood: tide > 0 ? fl : 0, water: MINE, glow: tide < -.1 });
  if (Math.abs(tide) > .1) o += tide > 0 ? at(port[0] - 39, y - 34, -12, 1, star(0, 0, 17, 3.6)) : at(port[1] + 39, y - 34, 12, 1, star(0, 0, 17, 3.6)); // the leader wears the star
  return o + tag(port[0], y + 66, leftName, MINE, { ink: COL.navy, rot: -2 }) + tag(port[1], y + 66, rightName, HIS, { rot: 1.5 });
}

// ================= tickets =================
const cusp = (x, y, sx, sy, r, flip) => { const a = [[x + sx * (r + 5), y], [x + sx * r, y], [x + sx * (r - .8), y + sy * 5]], b = [[x + sx * 5, y + sy * (r - .8)], [x, y + sy * r], [x, y + sy * (r + 5)]], q = flip ? [b.slice().reverse(), a.slice().reverse()] : [a, b]; return `L${q[0][0]}Q${q[0][1]} ${q[0][2]}A${r - 3},${r - 3} 0 0 0 ${q[1][0]}Q${q[1][1]} ${q[1][2]}`; };
export const cardPath = (w, h, r, bow = 4) => `M${r + 5},0Q${w / 2},${-bow} ${w - r - 5},0` + cusp(w, 0, -1, 1, r, 0) + `Q${w + bow * .6},${h / 2} ${w},${h - r - 5}` + cusp(w, h, -1, -1, r, 1) + `Q${w / 2},${h + bow * .6} ${r + 5},${h}` + cusp(0, h, 1, -1, r, 0) + `Q${-bow * .6},${h / 2} 0,${r + 5}` + cusp(0, 0, 1, 1, r, 1) + 'Z';
// clothes peg, pivot = where it bites the rope
export function peg(x, y, rot = 0, s = 1) {
  const F = new Fig({ contour: 3, dx: 1.4, dy: 2.2 }), w = { ...S(WOOD, .6), w: 3.8 };
  F.part(C([[-11, -26, 's'], [-3, -25], [-1, 0], [-2, 28, 's'], [-10, 27], [-12, 4]]), w).part(C([[11, -26, 's'], [3, -25], [1, 0], [2, 28, 's'], [10, 27], [12, 4]]), { ...w, fill: '#E8AC70' });
  F.part(rrect(-14, -8, 28, 10, 4), { ...S({ fill: '#D6E2EE', shade: '#6C86A8', glow: '#fff' }, .4), w: 3.2 });
  return at(x, y, rot, s, F.toString());
}
export const tick = (x, y, s = 1, rot = -8) => at(x, y, rot, s, `<circle r="17" fill="#FFFDF6"/><circle r="17" fill="#6DBE45" opacity=".22"/><circle r="16.5" fill="none" stroke="#2F9A3C" stroke-width="4.4"/>` + line([[-9, 0], [-3, 9], [13, -12]], 9, { color: '#2F9A3C', taper: [.7, .75], peak: .4 }));
const FULL = ['bunTop', 'lettuce', 'tomato', 'cheddar', 'patty2', 'houseSauce', 'bunBottom'];
export const TICKET = { w: 232, h: 384 };
// One order. layers from top to bottom; done = how many layers, counted from the bottom, already lie on the plate. Origin: top left corner.
export function bigTicket({ layers = FULL, done = 0, golden = false } = {}) {
  const { w, h } = TICKET, V = 1.2, d = cardPath(w, h, 17, 4), F = new Fig({ contour: 4, dx: 2, dy: 3.2 }), g0 = golden ? 80 : 32;
  const st = stack(layers, { cx: golden ? 99 : 106, y: g0, H: h - g0 - (golden ? 26 : 20), tall: V, gap: Math.max(4, Math.min(18, ((h - g0 - 23) / (golden ? .74 : .79) / V - layers.reduce((q, n) => q + LAYERS[n].h, 0)) / (layers.length - 1))), max: golden ? .74 : .79 }), tx = golden ? 192 : 208;
  let det = golden ? '' : `<path d="M-10 -10H22Q25 190 21 400H-10Z" fill="${COL.coral}"/><path d="M22 -10Q25 190 21 400" fill="none" stroke="#C93B3F" stroke-width="3"/>`;
  let o = '';
  if (golden) {
    const inn = cardPath(w - 26, h - 26, 13, 3), gd = K.linear([[0, '#FFF3A8'], [.28, '#FFC531'], [.42, '#FFF7C6'], [.6, '#F5A81C'], [.78, '#FFE27A'], [1, '#D9820F']], { x2: 1, y2: 1 });
    o += soft(`<path d="${d}" fill="none" stroke="#FFF2A0" stroke-width="22"/>`, 9);
    F.part(d, { fill: '#FFC531', shade: '#B9650C', shadeOp: .5, sx: 5, sy: 6, blur: 4, w: 4.8, detail: gd.def + `<rect x="-9" y="-9" width="${w + 18}" height="${h + 18}" fill="${gd.url}"/>` });
    F.raw(at(13, 13, 0, 1, cel(inn, { fill: '#FFF8E2', shade: '#E5B45E', shadeOp: .55, sx: 9, sy: 11, blur: 9, w: 3.6 })));
  } else F.part(d, { ...CARD, shadeOp: .55, sx: 10, sy: 12, lx: 7, ly: 7, blur: 8, w: 4.8, detail: det });
  o += sh(d, 6, 11) + F;
  o += st.art;
  if (golden) o += at(66, 49, -8, 1, star(0, 0, 27, 4)) + at(150, 48, 0, .92, doubleWave(74, '#1FA9C4', 8.5)) + [[18, 20, 9], [17, 362, 9], [216, 60, 6]].map(([x, y, r]) => glint(x, y, r * 1.5)).join('');
  layers.forEach((_, i) => { const left = layers.length - i; if (left <= done) o += tick(tx, st.pos[i], Math.min(.95, (st.pos[1] - st.pos[0]) / 36, i ? (st.pos[i] - st.pos[i - 1]) / 33 : 1), [-10, 6, -4, 9][i % 4]); else if (left === done + 1 && done) o += at(tx + (golden ? 1 : 0), st.pos[i], 0, 1, new Fig({ contour: 2.4, dx: 1, dy: 1.6 }).part(rpoly([[-15, 0], [9, -15], [9, 15]], 4), { ...S(CORAL, .6), w: 3.6 }).toString()); });
  return o;
}
export const glint = (x, y, r) => `<path d="M${x} ${y - r}Q${x} ${y} ${x + r} ${y}Q${x} ${y} ${x} ${y + r}Q${x} ${y} ${x - r} ${y}Q${x} ${y} ${x} ${y - r}Z" fill="#fff" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>`;
export function smallTicket({ layers = FULL, golden = false } = {}) {
  const w = 122, h = 174, d = cardPath(w, h, 12, 3), F = new Fig({ contour: 3.6, dx: 1.8, dy: 2.8 }), edge = golden ? '#FFC531' : COL.coral;
  F.part(d, { ...CARD, shadeOp: .55, sx: 7, sy: 8, blur: 6, w: 4.4, detail: `<path d="M-10 -10H14V200H-10Z" fill="${edge}"/><path d="M14 -10V200" stroke="${golden ? '#C9720E' : '#C93B3F'}" stroke-width="3"/>` });
  return sh(d, 5, 9) + F + stack(layers, { cx: 68, y: 30, H: h - 40, gap: 2, max: .5, tall: 1.12 }).art + (golden ? star(102, 28, 16, 3.4) : '');
}
// The rope with pegs at the top left. list = [{ layers, done, golden }, {...}, {...}]
export function tickets(list = [{}, {}, {}]) {
  const [a, b, c] = list, big = [28, 134], rp = [[-20, 106], [90, 119], [220, 123], [330, 119], [402, 107]];
  let o = rope(rp, 14) + knot(396, 108, 13, -14);
  if (c) o += at(277, 344, 2.4, 1, smallTicket(c));
  if (b) o += at(268, 138, -2, 1, smallTicket(b));
  if (c) o += peg(338, 330, 4, .86);
  if (b) o += peg(328, 128, -4, .9);
  if (a) o += at(big[0], big[1], .8, 1, bigTicket(a)) + peg(80, 129, -5) + peg(212, 133, 4);
  return o;
}
export const goldenTicket = ({ x = 0, y = 0, rot = -2, s = 1, layers = ['bunTop', 'onion', 'pickles', 'cheddar', 'patty3', 'barbecue', 'bunBottom'], done = 0 } = {}) => at(x, y, rot, s, bigTicket({ layers, done, golden: true }));

// ================= the two prank floats =================
export const FLOATS = [[1311, 226], [1311, 414]];
// a, b: SVG strings drawn around 0,0, about 150 across. null leaves the empty rope ring.
export function floatSlots({ a = null, b = null } = {}) {
  const [[x, ya], [, yb]] = FLOATS, ring = (y) => { const p = []; for (let i = 0; i <= 24; i++) { const q = i / 24 * 6.283 - 1.57; p.push([x + Math.cos(q) * 61, y + Math.sin(q) * 61]); } return `<circle cx="${x}" cy="${y}" r="60" fill="#17355E" opacity=".16"/>` + rope(p, 13) + `<circle cx="${x}" cy="${y}" r="38" fill="none" stroke="#17355E" stroke-width="5" stroke-dasharray=".1 13" stroke-linecap="round" opacity=".45"/>`; };
  const hook = y => { const t = tube([[x, y - 26, 5], [x + 1, y - 8, 5.5], [x + 13, y + 6, 6], [x + 4, y + 21, 6], [x - 12, y + 12, 4]]); return new Fig({ contour: 3.2, dx: 1.4, dy: 2.2 }).part(t.d, { ...S(BRASS, .7), w: 3.8 }).part(ellipse(x, y - 28, 9), { ...S(BRASS, .6), w: 3.8 }).toString() + `<circle cx="${x}" cy="${y - 28}" r="3.4" fill="${INK}"/>`; };
  let o = rope([[x + 3, -20], [x - 2, 40], [x, 98]], 13) + rope([[x + 62, 110], [x + 76, 220], [x + 62, 300], [x + 2, 300]].slice(0, 0).concat([[x, ya + 60], [x, yb - 110]]), 13);
  const slot = (y, art) => (art ? sh(ellipse(x, y, 66), 5, 12) + at(x, y, 0, 1, art) : ring(y)) + hook(y - 84);
  return o + slot(ya, a) + slot(yb, b);
}
// simple stand-in float: glass ball in a net. level 0..1 = how full
export function sampleFloat(art = '', { level = 1, glass = '#5FD0C8', deep = '#167F93' } = {}) {
  const r = 68, full = level >= 1, y = r - 2 * r * level, F = new Fig({ contour: 4, dx: 2, dy: 3 }), net = (p) => rope(p, 7.5, { contour: 1.4 });
  F.part(ellipse(0, 0, r), { fill: full ? '#FFE98A' : '#D6F2EE', shade: full ? '#F09A22' : deep, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 13, sy: 15, lx: 9, ly: 9, blur: 10, w: 5, detail: full ? '' : `<path d="M-80 ${y}Q-40 ${y - 9} 0 ${y}T80 ${y}V90H-80Z" fill="${glass}"/><path d="M-80 ${y}Q-40 ${y - 9} 0 ${y}T80 ${y}" fill="none" stroke="#fff" stroke-width="5"/>`, over: full ? art : `<g opacity=".3">${art}</g>` + clip(`M-80 ${y}Q-40 ${y - 9} 0 ${y}T80 ${y}V90H-80Z`, art) });
  const side = q => net([[0, -66], [q * 26, -56], [q * 50, -34], [q * 65, 2], [q * 66, 12]]) + net([[q * 26, 50], [q * 20, 60], [0, 69]]);
  return (full ? soft(`<circle r="${r + 9}" fill="#FFF2A0"/>`, 9) : '') + F + side(-1) + side(1) + net([[-67, 10], [-54, 34], [-26, 51], [0, 55], [26, 51], [54, 34], [67, 10]]) + [[-66, 10], [66, 10], [-26, 51], [26, 51]].map(([x, y]) => cel(ellipse(x, y, 7), { ...S({ fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF3CF' }, .4), w: 3 })).join('') + knot(0, -64, 10, 0) + line([[-46, 2], [-43, -14], [-35, -26]], 8, { color: '#fff', taper: [.5, .4], opacity: .95 });
}

// ================= wooden sign as button =================
const PAINT = { coral: { fill: '#FF6B57', shade: '#B4263C', glow: '#FFC0A6', grain: '#D2434A', txt: '#FFFDF6' }, sea: { fill: '#2F86D6', shade: '#163B86', glow: '#A6DBFF', grain: '#1F63B4', txt: '#FFFDF6' }, cream: { fill: '#FFF0CF', shade: '#D3A162', glow: '#FFFFFF', grain: '#E2BE88', txt: '#17355E' } };
PAINT['sea blue'] = PAINT.blue = PAINT.sea;
const nail = (x, y, r = 7) => `<ellipse cx="${x + 2}" cy="${y + 4}" rx="${r}" ry="${r * .9}" fill="${INK}" opacity=".35"/>` + cel(ellipse(x, y, r), { ...S({ fill: '#E3EAF2', shade: '#5D7797', glow: '#fff' }, .4), w: 3.4 }) + shine(x - r * .35, y - r * .35, r * .26, r * .18, -30);
// x, y = top left, w x h = the touch area. icon = key of ICONS or an SVG string about 80 across around 0,0.
export function signButton({ x = 0, y = 0, w = 420, h = 130, text: str = '', color = 'coral', icon = '', pressed = false, rot } = {}) {
  const c = PAINT[color] || PAINT.coral, q = K.rng([...str].reduce((a, ch) => a * 31 + ch.codePointAt(0) | 0, w)), j = a => (q() - .5) * 2 * a, W = w / 2, H = h / 2 - 5, k = Math.min(1.25, h / 130);
  const P = [[-W + j(3), -H + 7 * k, 's'], [-W * .4, -H + j(3)], [W * .35, -H + 2 + j(3)], [W + j(3) - 1, -H + 2 * k, 's'], [W - 5 * k, -H * .35], [W - 1, H * .3], [W - 4 + j(3), H - 3 * k, 's'], [W * .3, H - j(3)], [-W * .35, H - 3], [-W + 5, H + 1 - 4 * k, 's'], [-W + 6 * k, H * .25], [-W + 1, -H * .3]];
  const S0 = sample(P, true, 5), dx = 6 * k, dy = 13 * k, d = poly(S0), sw = Array.from({ length: 8 }, (_, i) => poly(S0.map(p => [p[0] + dx * i / 7, p[1] + dy * i / 7]))).join(''), F = new Fig({ contour: 4, dx: 2, dy: 3 });
  const gr = (a, b, yy, o = .8) => line([[a, yy], [(a + b) / 2, yy + j(5)], [b, yy + j(3)]], 4 * k, { color: c.grain, taper: [.1, .1], opacity: o });
  if (!pressed) { F.edge(sw, 4); F.raw(`<path d="${sw}" fill="#B5733F" stroke="${INK}" stroke-width="9.6" stroke-linejoin="round"/><path d="${sw}" fill="#B5733F"/>` + clip(sw, `<path d="${poly(S0.map(p => [p[0] + dx, p[1] + dy]))}" fill="none" stroke="#7E4A2A" stroke-width="${9 * k}" opacity=".7"/>`)); }
  const chip = (cx, cy, r) => dab(C([[cx - r * 1.7, cy], [cx - r * .5, cy - r], [cx + r, cy - r * .6], [cx + r * 1.6, cy + r * .3], [cx, cy + r * .8]]), '#D9975C');
  F.part(d, { ...c, contour: 4, shadeOp: .55, glowOp: .5, sx: 9 * k, sy: 11 * k, lx: 7 * k, ly: 8 * k, blur: 8 * k, w: 5.2, detail: gr(-W + 26, -W * .3, -H * .62) + gr(W * .05, W * .62, -H * .7, .6) + gr(W * .3, W - 22, H * .55) + gr(-W * .75, -W * .1, H * .72, .6) + gr(-W * .1, W * .5, H * .8, .45) + chip(W - 8, -H * .72, 9 * k) + chip(-W + 5, H * .55, 8 * k) + chip(W * .42, H, 8 * k),
    over: `<path d="${d}" transform="translate(${4 * k} ${4.5 * k})" fill="none" stroke="#fff" stroke-width="${5 * k}" opacity=".8" clip-path="inset(0)"/>`.replace(' clip-path="inset(0)"', '') });
  // keep the lit edge only at the upper left
  const n = [...str].length, iw = icon ? h * .84 : 0, room = w - 100 * k - iw, size = Math.min(h * .6, room / n / .68), tw = n * size * .68, x0 = -(iw + tw) / 2;
  const art = ICONS[icon] ? ICONS[icon]() : icon;
  F.raw(nail(-W + 20 * k, -H * .1 + 2, 7 * k), nail(W - 21 * k, H * .02 - 2, 7 * k));
  let o = F.toString();
  if (icon) o += at(x0 + iw * .38, 0, 0, h / 130, art);
  o += c.txt === '#FFFDF6' ? ctext(str, x0 + iw + tw / 2, size * .36, size, { font: 'HuangYou', fill: '#FFFDF6', rims: [[INK, size * .15]] }) : text(str, x0 + iw + tw / 2, size * .36, { size, font: 'HuangYou', fill: COL.navy, stroke: COL.navy, sw: size * .035 });
  return at(x + W + (pressed ? dx : 0), y + h / 2 - 3 + (pressed ? dy : 0), rot ?? (q() < .5 ? -1 : 1) * (1.1 + q() * 1.2), 1, (pressed ? '' : sh(sw, 6, 12, .28, 8)) + o);
}

// ================= room ticket =================
// Origin: centre. 700 x 350.
export function codeTicket({ code = '482 913', x = 0, y = 0, rot = -2, s = 1 } = {}) {
  const w = 700, h = 340, tear = 552, d = (() => { // zigzag right edge, bitten corners on the left, half holes at the tear line
    const r = 24, z = 9, step = (h - 24) / z; let p = `M${r + 6},0L${tear - 13},0A13,13 0 0 0 ${tear + 13},0L${w - 8},0`;
    for (let i = 0; i < z; i++) p += `L${w - 8},${N(12 + step * i)}A${N(step * .36)},${N(step * .5)} 0 0 0 ${w - 8},${N(12 + step * (i + 1))}`;
    p += `L${w - 8},${h}L${tear + 13},${h}A13,13 0 0 0 ${tear - 13},${h}L${r + 6},${h}` + cusp(0, h, 1, -1, r, 0) + `L0,${r + 5}` + cusp(0, 0, 1, 1, r, 1) + 'Z'; return p + [621].map(x => `M${x - 15},288a15,15 0 1 0 30,0a15,15 0 1 0 -30,0Z`).join(''); })();
  const F = new Fig({ contour: 5, dx: 2.4, dy: 4 });
  F.part(d, { ...CARD, shadeOp: .55, sx: 13, sy: 15, lx: 9, ly: 9, blur: 11, w: 5.6, detail: `<path d="M${tear} -9H${w + 9}V${h + 9}H${tear}Z" fill="${COL.coral}"/><path d="M-9 -9H${tear}V30H-9ZM-9 ${h - 30}H${tear}V${h + 9}H-9Z" fill="${MINE.fill}"/><path d="M-9 30H${tear}M-9 ${h - 30}H${tear}" stroke="#0E86A8" stroke-width="3.4"/>` +
    [16, h - 14].map(yy => `<path d="${wavePath(540, 6, 12, yy + 5).replace(/^M[^ ]+/, 'M-10')}" fill="none" stroke="#FFFDF6" stroke-width="6" stroke-linecap="round"/>`).join('') });
  let o = F + `<path d="M${tear} 24V${h - 18}" stroke="${INK}" stroke-width="5" stroke-dasharray="1 14" stroke-linecap="round"/>`;
  o += text('房间号', 276, 88, { size: 46, fill: COL.navy }) + [1, -1].map(q => at(276 + q * 128, 73, 0, 1, `<path d="M0 0H${q * 58}" stroke="${COL.coral}" stroke-width="6" stroke-linecap="round"/><circle cx="${q * 76}" r="4.5" fill="${COL.coral}"/>`)).join('');
  o += ctext(code, 276, 238, 142, { font: 'Lilita', fill: COL.navy, glow: '#4F86D2', glowOp: .7, lx: 3, ly: 4, blur: 2.5, spacing: 1 }) + `<path d="M44 268H508" stroke="#DDB273" stroke-width="4" stroke-dasharray="14 10" stroke-linecap="round"/>`;
  o += at(616, 118, 6, 1.02, ICONS.boat()) + at(620, 226, 0, 1, doubleWave(82, '#FFFDF6', 11));
  return at(x, y, rot, s, at(-w / 2, -h / 2, 0, 1, sh(d, 8, 15, .28, 9) + o ));
}

// ================= name plate, stamp, banner, numbers =================
export function plate({ text: str = '我', side = 'left', x = 0, y = 0, rot } = {}) {
  const mine = side === 'left', c = mine ? MINE : HIS, n = [...str].length, w = Math.max(190, n * 60 + 110), h = 88, k = mine ? 1 : -1;
  const d = C([[-w / 2, -h / 2 + 7, 's'], [0, -h / 2 - 1], [w / 2, -h / 2 + 4, 's'], [w / 2 + 3, 0], [w / 2 - 2, h / 2 - 6, 's'], [0, h / 2 + 2], [-w / 2 + 2, h / 2 - 3, 's'], [-w / 2 - 3, 0]]);
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3.4 }).part(d, { ...S(BRASS, 1.6), w: 5 });
  F.raw(cel(rrect(-w / 2 + 11, -h / 2 + 11, w - 22, h - 21, 14), { ...S(c, 1.8), w: 4 }), screw(-w / 2 + 28, 0, 6, 30), screw(w / 2 - 28, 0, 6, 80));
  return at(x, y, rot ?? -2.2 * k, 1, sh(d, 5, 11) + F + text(str, 0, 19, { size: 54, fill: mine ? COL.navy : '#FFFDF6' }) + line([[-w / 2 + 28, -h / 2 + 21], [-w / 2 + 60, -h / 2 + 19], [-w / 2 + 96, -h / 2 + 20]], 5, { color: '#fff', taper: [.4, .2], opacity: .8 }));
}
export function stamp({ text: str = '准备好了', x = 0, y = 0, rot = -9, s = 1, color = '#1E9A4A' } = {}) {
  const n = [...str].length, w = n * 62 + 74, h = 108, id = uid('st');
  return at(x, y, rot, s, `<filter id="${id}" x="-10%" y="-20%" width="120%" height="140%"><feTurbulence type="fractalNoise" baseFrequency=".035 .05" numOctaves="3" seed="6" result="n"/><feColorMatrix in="n" values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 -9 0 0 0 7.1" result="k"/><feDisplacementMap in="SourceGraphic" in2="n" scale="4" result="d"/><feComposite in="d" in2="k" operator="in"/></filter><g filter="url(#${id})"><path d="${rrect(-w / 2, -h / 2, w, h, 22)}" fill="#fff" fill-opacity=".01" stroke="${color}" stroke-width="9"/><path d="${rrect(-w / 2 + 13, -h / 2 + 13, w - 26, h - 26, 12)}" fill="none" stroke="${color}" stroke-width="4"/>` +
    text(str, 0, 22, { size: 62, font: 'HuangYou', fill: color, spacing: 2, stroke: color, sw: 3 }) + `</g>`);
}
export function resultBanner({ text: str = '你赢了！', x = 0, y = 0, s = 1 } = {}) {
  const W = 390, H = 88, F = new Fig({ contour: 5, dx: 2.4, dy: 4 }), top = [[-W, -H - 8, 'c'], [-200, -H + 22], [0, -H - 6], [200, -H + 18], [W, -H - 14, 'c']], bot = [[W, H - 14, 'c'], [205, H + 20], [0, H - 4], [-205, H + 24], [-W, H - 4, 'c']];
  const pole = (px, r) => { const G = new Fig({ contour: 4, dx: 2, dy: 3 }); G.part(tube([[0, -150, 11], [2, 20, 12], [0, 196, 13]], { cap0: .3, cap1: .3 }).d, { ...S(WOOD, 1.4), w: 5, over: line([[-4, -110], [-3, -40], [-5, 30]], 4, { color: '#A9683A' }) + line([[4, 60], [3, 110], [5, 160]], 4, { color: '#A9683A' }) }).part(ellipse(0, -164, 21), { ...S(BRASS, 1.2), w: 5 }); return at(px, 0, r, 1, G + shine(-7, -171, 5, 3.6, -30)); };
  const d = C([...top, ...bot]), id = [[-265, 1], [-88, -1], [88, 1], [262, -1]];
  const band = o => { const m = p => p.map(q => [q[0], q[1] + o]); return `<path d="${C(m(top), false)}" fill="none" stroke="#FFFDF6" stroke-width="11"/>`; };
  F.part(d, { fill: '#FF6B57', shade: '#A61E3A', shadeOp: .6, glow: '#FFC0A6', glowOp: .65, sx: 9, sy: 14, lx: 8, ly: 9, blur: 10, w: 5.6, detail: band(20) + `<path d="${C(bot.map(q => [q[0], q[1] - 20]), false)}" fill="none" stroke="#FFFDF6" stroke-width="11"/>` + soft([-300, -110, 100, 300].map((q, i) => `<path d="M${q} -130Q${q + 34} 0 ${q - 6} 130" fill="none" stroke="${i % 2 ? '#FFB39A' : '#8E1230'}" stroke-width="34" opacity=".38"/>`).join(''), 12) });
  const tie = (px, py) => rope([[px - 16, py - 6], [px, py + 6], [px + 17, py - 5]], 11), chars = [...str], cw = Math.min(178, 700 / chars.length), adv = chars.map(c => c === '！' ? .58 : c === '了' ? .92 : 1), tot = adv.reduce((p, q) => p + q, 0);
  const mid = px => 6 * Math.cos(px / 200 * Math.PI) * -1.5 + 6, sl = px => 6 * Math.sin(px / 200 * Math.PI) * .7;
  const L = chars.map((ch, i) => { const px = (adv.slice(0, i).reduce((p, q) => p + q, 0) + adv[i] / 2 - tot / 2) * cw + 10; return at(px, mid(px), sl(px), 1, ctext(ch, 0, cw * .315, cw * .9, { font: 'KuaiLe', fill: '#FFF8E2', shade: '#FFC246', shadeOp: .85, sx: 3, sy: 4, blur: 3, rims: [[INK, 22]], dx: 3, dy: 6, depth: INK })); }).join('');
  return at(x, y, 0, s, sh(d, 8, 18, .26, 10) + pole(-W - 6, -2.5) + pole(W + 6, 2.5) + F + tie(-W - 4, -H + 8) + tie(-W + 1, H - 24) + tie(W + 2, -H + 2) + tie(W - 2, H - 32) + L);
}
// One line of the score. Origin: centre, 560 x 84. b left out = single number.
export function statRow({ label = '出餐', a = 0, b, x = 0, y = 0, rot = 0, w = 600 } = {}) {
  const h = 88, F = new Fig({ contour: 4, dx: 2, dy: 3 }), d = rpoly([[-w / 2, -h / 2 + 3], [w / 2 - 2, -h / 2 - 2], [w / 2 + 3, h / 2 - 3], [-w / 2 + 3, h / 2 + 1]], 17), lw = 236;
  F.part(d, { ...S(CARD, 1.6), shadeOp: .5, w: 4.8, detail: `<path d="M${-w / 2 - 9} -60H${-w / 2 + lw}L${-w / 2 + lw - 16} 0L${-w / 2 + lw} 60H${-w / 2 - 9}Z" fill="${COL.sea}"/><path d="M${-w / 2 + lw} -60L${-w / 2 + lw - 16} 0L${-w / 2 + lw} 60" fill="none" stroke="${INK}" stroke-width="4"/>` });
  const num = (v, px, c, win) => { const sz = win ? 74 : 60; return ctext(v, px, sz * .35, sz, { font: 'Lilita', fill: c.fill, shade: c.shade, glow: c.glow, rims: [[INK, 11]] }); }, x0 = -w / 2 + lw, rm = (w - lw), single = b == null;
  return at(x, y, rot, 1, sh(d, 5, 10) + F + text(label, -w / 2 + (lw - 12) / 2, 16, { size: label.length > 3 ? 46 : 52, fill: '#FFFDF6' }) + (single ? num(a, x0 + rm / 2 - 6, { fill: '#FFC93C', shade: '#E07A12', glow: '#FFF6B4' }, true) + star(x0 + rm / 2 + 82, -2, 25, 4) + star(x0 + rm / 2 - 94, -2, 25, 4) :
    num(a, x0 + rm * .22, MINE, +a >= +b) + text('对', x0 + rm * .5, 13, { size: 38, fill: COL.navy }) + num(b, x0 + rm * .78, { fill: '#3A6FC4', shade: '#142C66', glow: '#9CC4FF' }, +b > +a)));
}
// 3, 2, 1 and 0 (开火！). Origin: centre of the figure, about 300 high; the shadow lies on y = 190.
export function countdown(n = 3, { x = 0, y = 0, s = 1 } = {}) {
  const go = n === 0 || n === 'go' || n === '开火！', rims = z => [[INK, z * .3], ['#FFF8E2', z * .19], [INK, z * .055]];
  if (go) {
    const R = K.rng(5), p = Array.from({ length: 32 }, (_, i) => { const a = i / 32 * 6.283, q = i % 2 ? 1 : 1.24 + R() * .22; return [Math.cos(a) * 300 * q, Math.sin(a) * 158 * q, 's']; }), d = rpoly(p.map(q => q.slice(0, 2)), 5);
    return at(x, y, 0, s, sh(d, 8, 16, .26, 10) + new Fig({ contour: 5, dx: 3, dy: 5 }).part(d, { ...GOLD, shadeOp: .55, glowOp: .7, sx: 14, sy: 18, lx: 10, ly: 12, blur: 12, w: 6 }) + cel(rpoly(p.map((q, i) => [q[0] * .82, q[1] * .8]), 5), { fill: '#FFF0A8', w: 0, line: 'none' }) +
      at(0, 0, -5, 1, ['开', '火', '！'].map((c, i) => at([-140, 44, 196][i], [6, -8, 2][i], [-7, 3, 11][i], 1.1, ctext(c, 0, 68, 196, { fill: '#FF5A47', glow: '#FFB59A', glowOp: .85, lx: 4, ly: 5, blur: 3, rims: [[INK, 50], ['#FFF8E2', 36], [INK, 23], ['#E23B3B', 12]], dx: 5, dy: 12, depth: COL.sea }))).join('')));
  }
  const c = { 3: COL.sea, 2: '#FFB81F', 1: '#FF5A47' }[n] || COL.coral, sd = { 3: '#163B86', 2: '#D9680E', 1: '#A6142F' }[n] || '#A6142F', gl = { 3: '#A6DBFF', 2: '#FFF6B4', 1: '#FFC0A0' }[n] || '#FFC0A0';
  const pose = { 3: { r: -9, sx: .94, sy: 1.12, y: -26, sh: .62 }, 2: { r: 4, sx: 1.18, sy: .84, y: 32, sh: 1.15 }, 1: { r: 9, sx: .95, sy: 1.1, y: -20, sh: .6 } }[n] || { r: 0, sx: 1, sy: 1, y: 0, sh: .8 };
  const wl = (p, w) => line(p, w, { color: '#fff', taper: [.5, .4], opacity: .95 }), hi = { 3: wl([[-52, -84], [-30, -95], [-4, -97]], 13) + shine(16, -93, 6, 5), 2: wl([[-52, -76], [-34, -93], [-8, -99]], 13) + shine(12, -98, 6, 5), 1: wl([[-34, -84], [-26, -93], [-10, -95]], 12) + wl([[-10, -40], [-11, 10], [-10, 60]], 11) };
  const lands = n == 2, ln = (p, w = 9) => line(p, w, { taper: [.2, .7], peak: .7 });
  const marks = lands ? [[-1, 0], [1, 0]].map(([q]) => ln([[q * 126, 158], [q * 150, 150], [q * 170, 132]]) + ln([[q * 128, 178], [q * 160, 178], [q * 186, 168]])).join('') : [-46, 0, 46].map((q, i) => ln([[q, 178], [q, 164], [q, i % 2 ? 148 : 152]], 8)).join('');
  return at(x, y, 0, s, soft(`<ellipse cx="6" cy="192" rx="${118 * pose.sh}" ry="15" fill="#17355E" opacity=".4"/>`, 5) + marks + `<g transform="translate(0 ${pose.y}) rotate(${pose.r}) scale(${pose.sx} ${pose.sy})">` + ctext(n, 0, 104, 300, { font: 'Lilita', fill: c, shade: sd, glow: gl, rims: [[INK, 52], ['#FFF8E2', 34], [INK, 9]], dx: 7, dy: 14, depth: COL.coral === c || n == 1 ? COL.sea : COL.coral }) + (hi[n] || '') + '</g>');
}

export const BG = '<rect width="1536" height="1080" fill="#BFE8EA"/>';
export default () => svg(1536, 1080, BG, tickets([{ layers: FULL, done: 3 }, { layers: ['bunTop', 'tomato', 'egg', 'patty1', 'mustard', 'bunBottom'] }, { layers: ['bunTop', 'pickles', 'onion', 'cheddar', 'patty3', 'ketchup', 'bunBottom'] }]),
  duelBar({ tide: .35, time: '1:42', left: dogFace(), right: catFace('worried') }), floatSlots({ a: sampleFloat(at(0, 4, 0, 1, ICONS.gull()), { level: 1 }), b: sampleFloat(at(0, 4, 0, 1, ICONS.fish()), { level: .42 }) }), goldenTicket({ x: 690, y: 330, s: 1.35, done: 2 }));
