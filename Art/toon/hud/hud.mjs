// hud.mjs: the interface as harbour props. Canvas 1536 x 1080, readable things inside x 24-1386, y 24-1025.
import { INK, K, C, cel, Fig, line, dab, shine, ellipse, rrect, rpoly, mix, tube, soft, sample, poly, uid, at, clip, text, svg,
  COL, WOOD, BRASS, CARD, CORAL, SEA, S, sh, rope, knot, screw, eyelet, star, starPath, pops, exploded, miniBurger, cup as slush, cupGhost, swirl, bigPatty } from './parts.mjs';
export { bigPatty, miniBurger, rope, knot, star };

// ---------- faces ----------
// Placeholder: any head drawn around 0,0 and about 84 across works. Lower half is clipped by the glass, hats may pop out over the rim.
export const placeholderFace = (skin = '#F2B07C') => new Fig({ contour: 2.4 }).part(ellipse(0, 6, 33, 34), { ...S({ fill: skin, shade: '#D9793F', glow: '#FFDDB4' }, 1.2), w: 3.6 }).toString() +
  [-9, 11].map(x => `<ellipse cx="${x}" cy="-2" rx="9.5" ry="14" fill="#FFFDF6" stroke="${INK}" stroke-width="3"/><ellipse cx="${x + 2.5}" cy="1" rx="5" ry="8.5" fill="${INK}"/><circle cx="${x + .6}" cy="-3" r="2.2" fill="#fff"/>`).join('') +
  line([[-17, 19], [0, 27], [20, 17]], 4.6, { taper: [.4, .4] }) + cel(ellipse(5, 13, 7, 5.5), { ...S({ fill: '#F59A6A', shade: '#D2653A' }, .5), w: 2.8 });
export function porthole(cx, cy, r, face = placeholderFace(), { pop = r * .62, s = r / 46 } = {}) {
  const i = r * .8, id = uid('ph'), R = r + 4;
  const ring = `M${cx - r},${cy}a${r},${r} 0 1 0 ${2 * r},0a${r},${r} 0 1 0 ${-2 * r},0Z` + `M${cx - i},${cy}a${i},${i} 0 1 1 ${2 * i},0a${i},${i} 0 1 1 ${-2 * i},0Z`;
  const F = new Fig({ contour: 2.6, dx: 1.4, dy: 2 }).part(ellipse(cx, cy, r), { ...S(BRASS, r / 40), w: 3.6 });
  return F.toString() + cel(ellipse(cx, cy, i), { fill: '#8FDDEB', shade: '#2F86D6', glow: '#E9FBFF', sx: 6, sy: 7, lx: 5, ly: 5, blur: 5, shadeOp: .7, w: 3.4 }) +
    (r > 36 ? [30, 90, 150, 210, 330].map(a => { const q = a * Math.PI / 180, k = (r + i) / 2; return `<circle cx="${cx + Math.cos(q) * k}" cy="${cy + Math.sin(q) * k}" r="2.4" fill="#8A4A10"/>`; }).join('') : '') +
    `<clipPath id="${id}"><path d="M${cx - r * 1.6} ${cy - r - pop}H${cx + r * 1.6}V${cy}H${cx + i - 1.5}A${i - 1.5} ${i - 1.5} 0 0 1 ${cx - i + 1.5} ${cy}H${cx - r * 1.6}Z"/></clipPath><g clip-path="url(#${id})">${at(cx, cy, 0, s, face)}</g>`;
}

// ---------- tickets ----------
const TW = 250, TH = 560, TEAR = 424; // ticket size, y of the perforation
const cusp = (x, y, sx, sy, r, flip) => { // punched corner with softened tips; walks from the edge before the corner to the one after
  const a = [[x + sx * (r + 5), y], [x + sx * r, y], [x + sx * (r - .8), y + sy * 5]], b = [[x + sx * 5, y + sy * (r - .8)], [x, y + sy * r], [x, y + sy * (r + 5)]], q = flip ? [b.slice().reverse(), a.slice().reverse()] : [a, b];
  return `L${q[0][0]}Q${q[0][1]} ${q[0][2]}A${r - 3},${r - 3} 0 0 0 ${q[1][0]}Q${q[1][1]} ${q[1][2]}`; };
const ticketPath = (w, h, r, bow, tear, b = 9) => 'M' + `${r + 5},0Q${w / 2},${-bow} ${w - r - 5},0` + cusp(w, 0, -1, 1, r, 0) + (tear ? `Q${w + bow},${tear / 2} ${w},${tear - b}A${b},${b} 0 0 0 ${w},${tear + b}` : `Q${w + bow * .6},${h / 2} ${w},${h - r - 5}`) + cusp(w, h, -1, -1, r, 1) +
  `Q${w / 2},${h + bow * .6} ${r + 5},${h}` + cusp(0, h, 1, -1, r, 0) + (tear ? `L0,${tear + b}A${b},${b} 0 0 0 0,${tear - b}Q${-bow * .6},${tear / 2} 0,${r + 5}` : `Q${-bow * .6},${h / 2} 0,${r + 5}`) + cusp(0, 0, 1, 1, r, 1) + 'Z';
const card = ticketPath(TW, TH, 18, 5, TEAR);
export const DEFAULT_LAYERS = ['bunTop', 'lettuce', 'tomato', 'cheddar', 'houseSauce', 'patty2', 'bunBottom'];
export const DEFAULT_CUP = { size: 'medium', bottom: '#FF4B5E', top: '#FFD23C', blend: 'smooth' };
const CUPH = { small: 52, medium: 65, large: 77 };
export function ticket({ x = 28, y = 98, face, layers = DEFAULT_LAYERS, filled = layers.length, cup = DEFAULT_CUP, state = 'current', rot = -.5 } = {}) {
  const c = { ...DEFAULT_CUP, ...cup }, cupOn = c.filled ?? filled >= layers.length, F = new Fig({ contour: 4, dx: 2, dy: 3 }), mid = 140;
  F.part(card, { ...CARD, shadeOp: .55, sx: 12, sy: 14, lx: 8, ly: 8, blur: 9, w: 4.6, detail: `<path d="M-10 -10H27Q30 280 26 580H-10Z" fill="${COL.coral}"/><path d="M27 -10Q30 280 26 580" fill="none" stroke="#C93B3F" stroke-width="3"/><path d="M34 ${TEAR}H260V580H33Z" fill="#FFE3AE" opacity=".6"/>` });
  let o = F.toString() + `<path d="M40 ${TEAR}H${TW - 14}" stroke="#A8743E" stroke-width="4" stroke-dasharray="9 9" stroke-linecap="round"/>`;
  o += porthole(mid, 55, 48, face) + exploded(layers, mid, 113, TEAR - 113 - 14, filled);
  // stub: three notches for the cup size, the cup, the texture
  const by = TH - 22, hs = Object.values(CUPH), cx = 104, h = CUPH[c.size] ?? c.size;
  o += (cupOn ? dab(ellipse(cx + 4, by + 1, h * .46, 5), '#A8743E', .35) : '') + at(cx, by, 0, 1, cupOn ? slush({ ...c, h }) : `<path d="${cupGhost(h)}" fill="#EBCF9C" fill-opacity=".3" stroke="#A9783F" stroke-width="3.4" stroke-linecap="round" stroke-dasharray=".1 8.4"/>`);
  o += hs.map(k => k === h ? `<path d="M44 ${by - k}H60" stroke="${COL.coral}" stroke-width="9" stroke-linecap="round"/>` : `<path d="M46 ${by - k}H55" stroke="#C79A62" stroke-width="5" stroke-linecap="round"/>`).join('');
  o += at(192, by - 50, 0, 1, `<g${cupOn ? '' : ' opacity=".28"'}>${swirl(31, { blend: c.blend })}</g>`);
  if (state === 'done') o += at(219, 40, 14, .78, `<g opacity=".88" style="mix-blend-mode:multiply"><circle r="27" fill="none" stroke="${COL.sea}" stroke-width="5.500"/><path d="${starPath(0, 1, 18)}" fill="${COL.sea}"/></g>`); // rubber stamp
  return at(x, y, rot, 1, sh(card) + o + eyelet(17, 38, 11));
}
export function foldedTicket({ x = 24, y = 700, face, cup = DEFAULT_CUP, rot = 1 } = {}) {
  const c = { ...DEFAULT_CUP, ...cup }, w = 260, h = 62, r = 11;
  const d = ticketPath(w, h, r, 3), back = rrect(14, h - 20, w - 30, 29, 7);
  const F = new Fig({ contour: 3.4, dx: 1.6, dy: 2.4 }).part(back, { fill: '#F0D2A0', shade: '#B9824A', sx: 0, sy: 6, blur: 3, w: 4 });
  F.part(d, { ...CARD, shadeOp: .55, sx: 7, sy: 8, lx: 5, ly: 5, blur: 5, w: 4.2, detail: `<path d="M-6 -6H27V90H-6Z" fill="${COL.coral}"/><path d="M27 -6V90" stroke="#C93B3F" stroke-width="3"/>` });
  return at(x, y, rot, 1, sh(d, 4, 8) + F + porthole(78, 28, 34, face, { pop: 16 }) + at(152, 31, 0, .56, miniBurger(6)) + at(216, h - 7, 0, 1, slush({ ...c, h: 38, w: 3.2, straw: false })) + eyelet(16, 31, 9.5));
}
// Mooring rope: cleat at the top, runs down the left side, dives into the eyelet of each card and is stopped by a knot below it.
// holes = [[x, yEyelet, yBottom], ...]. layer 'back' goes behind the cards, 'front' over them.
const HOLES = [[45, 137, 660], [40, 731, 771], [40, 831, 871]];
export function ticketRope({ holes = HOLES, end = 972, layer = 'all' } = {}) {
  let back = '', front = ''; const last = holes[holes.length - 1][0];
  holes.forEach(([x, a, b], i) => {
    const px = i ? holes[i - 1][0] : 62, y0 = i ? holes[i - 1][2] + 18 : 60;
    front += rope([[px, y0], [(px + x) / 2 + (i ? 0 : 3), (y0 + a) / 2], [x, a - 1]], 15) + `<path d="M${x - 9} ${a + 1}Q${x} ${a + 9} ${x + 9} ${a + 1}" fill="none" stroke="#C26A12" stroke-width="3.6" stroke-linecap="round"/>`;
    back += rope([[x, b - 12], [x, b + 14]], 15);
  });
  const y0 = holes[holes.length - 1][2], x = last + 3;
  back += rope([[last, y0], [last - 2, (y0 + end) / 2], [x, end]], 15);
  const tuft = [[-7, -12, 22], [-1, -3, 28], [5, 6, 26], [9, 14, 19]];
  back += [[9, INK], [4.4, '#F0CB8B']].map(([w, c], k) => tuft.map(([a, b, d]) => line([[x + a, end + 6], [x + (a + b) / 2 + 1, end + 8 + d * .5], [x + b, end + 8 + d - k * 2.500]], w, { color: c, taper: [1, .5] })).join('')).join('');
  const knots = holes.map(([hx, , b]) => knot(hx, b + 14, 14.5, 4)).join('') + knot(x, end, 14.5, -6);
  return (layer === 'front' ? '' : back) + (layer === 'back' ? '' : front + knots + cleat());
}
// Wooden horn cleat on a small enamel plate, belayed with one figure of eight
export function cleat(x = 98, y = 52) {
  const F = new Fig({ contour: 3.6 }), base = rrect(-40, -26, 80, 53, 13), horn = C([[-72, -9], [-64, -17], [-42, -13], [-18, -10], [18, -10], [42, -13], [64, -17], [72, -9], [62, 2], [36, 6], [16, 13], [-16, 13], [-36, 6], [-62, 2]]);
  F.part(base, { ...S(SEA, 1), w: 4.4 }).raw(screw(-28, 17, 4.6, 20), screw(28, 17, 4.6, 70)).part(horn, { ...S(WOOD, 1), w: 4.4, over: line([[-60, -10], [-48, -10], [-36, -7]], 5, { color: '#FFF0CC', taper: [.5, .4] }) });
  const turn = p => rope(p, 13, { contour: 2.4 });
  return at(x, y, -2, 1, sh(horn) + sh(base) + F + turn([[-33, 21], [-6, 3], [21, -20]]) + turn([[-23, -20], [4, 3], [32, 19]]));
}

// ---------- stations ----------
const ST = { order: { y: 300, label: '点单', c: { fill: COL.sea, shade: '#153C8C', glow: '#8CCBFA' } }, grill: { y: 480, label: '煎台', c: { fill: COL.yellow, shade: '#E07A12', glow: '#FFF3A8' } }, build: { y: 660, label: '组装', c: { fill: COL.coral, shade: '#B92A3C', glow: '#FFB9A2' } }, slush: { y: 840, label: '冰沙', c: { fill: COL.turq, shade: '#127A9C', glow: '#B5F5F0' } } };
const icon = {
  order: () => { const F = new Fig({ contour: 3, dx: 1.4, dy: 2 }); // brass counter bell
    F.part(C([[-46, 22, 's'], [0, 24], [46, 22, 's'], [50, 30], [45, 37, 's'], [0, 39], [-45, 37, 's'], [-50, 30]]), { ...S(WOOD, .8), w: 4.2 }).part(rrect(-5.5, -36, 11, 14, 3), { ...S(BRASS, .5), w: 3.8 }).part(ellipse(0, -36, 10, 7.5), { ...S(BRASS, .5), w: 3.8 });
    F.part(C([[-42, 22, 's'], [-39, 0], [-24, -19], [0, -26], [24, -19], [39, 0], [42, 22, 's'], [0, 27]]), { ...S(BRASS, 1.4), w: 4.2, over: line([[-31, 8], [-26, -5], [-15, -13]], 8, { color: '#fff', taper: [.6, .5] }) });
    return F.toString() + line([[-37, -20], [-44, -26]], 5, { color: '#fff', taper: [.5, .9] }) + line([[-20, -34], [-25, -43]], 5, { color: '#fff', taper: [.5, .9] }) + line([[37, -20], [44, -26]], 5, { color: '#fff', taper: [.5, .9] }) + line([[20, -34], [25, -43]], 5, { color: '#fff', taper: [.5, .9] }); },
  grill: () => { const F = new Fig({ contour: 3, dx: 1.4, dy: 2 }); // smashed patty lying on a spatula
    F.part(tube([[28, 18, 5], [42, 29, 5.5], [57, 38, 8.500]]).d, { ...S(CORAL, .6), w: 4 });
    F.part(rpoly([[-54, -4], [-40, 31], [30, 31], [44, 2], [10, -24]], 9), { ...S({ fill: '#E6EFF7', shade: '#6C8BB0', glow: '#fff' }, .8), w: 4 });
    return F.toString() + at(-3, -7, -3, .43, bigPatty(2, { small: true })); },
  build: () => at(0, 0, -4, .9, miniBurger(4.6)),
  slush: () => at(-4, 42, 0, 1, slush({ h: 62, w: 4 })),
};
export function sign(id, { current = false, blink = false } = {}) {
  const t = ST[id], r = current ? 72 : 60, rw = current ? 14 : 9, F = new Fig({ contour: 4.4, dx: 2, dy: current ? 4.5 : 3 }), ly = r + (current ? 5 : 2), lw = current ? 104 : 90, lh = current ? 44 : 38;
  const face = ellipse(0, 0, r), rim = mix(t.c.fill, '#FFFFFF', .86);
  let o = '';
  if (blink) o += soft(`<circle r="${r + 7}" fill="none" stroke="#FFF6B0" stroke-width="20"/>`, 6) + `<circle r="${r + 8}" fill="none" stroke="#FFE25A" stroke-width="7"/>`;
  if (current) o += soft(`<circle r="${r + 10}" fill="#FFE98A"/>`, 11);
  // bracket: wall plate and a curled arm on the right, behind the sign
  const B = new Fig({ contour: 3 }).part(tube([[r - 26, -r * .5, 5], [r - 4, -r * .82, 5], [68, -r * .86, 4.5]]).d, { ...S(BRASS, .5), w: 3.8 }).part(rrect(64, -r * .86 - 15, 11, 30, 4), { ...S(BRASS, .5), w: 3.8 });
  o += sh(ellipse(0, 0, r), 5, current ? 14 : 9, .3) + B;
  F.part(face, { fill: rim, shade: '#8AA6C4', shadeOp: .7, sx: 4, sy: 5, blur: 3, w: 5 });
  F.raw(cel(ellipse(0, 0, r - rw), { ...t.c, shadeOp: current ? .4 : .55, glowOp: .85, sx: 11, sy: 13, lx: 10, ly: 10, blur: 10, w: 3.4 }));
  if (current) F.raw(Array.from({ length: 16 }, (_, i) => { const a = (i + .5) / 16 * 2 * Math.PI, q = r - 7; return `<circle cx="${(Math.cos(a) * q).toFixed(1)}" cy="${(Math.sin(a) * q).toFixed(1)}" r="4.2" fill="#FFF7C2" stroke="#E08A12" stroke-width="2"/>`; }).join(''));
  o += F + at(0, current ? -8 : -9, 0, current ? .98 : .84, icon[id]());
  const pl = C([[-lw / 2, -lh / 2 + 5, 's'], [0, -lh / 2 - 1], [lw / 2, -lh / 2 + 4, 's'], [lw / 2 + 2, 0], [lw / 2 - 1, lh / 2 - 5, 's'], [0, lh / 2 + 1], [-lw / 2, lh / 2 - 4, 's'], [-lw / 2 - 2, 0]]);
  o += at(0, ly, 0, 1, new Fig({ contour: 3.2, dx: 1.4, dy: 2.4 }).part(pl, { ...(current ? { fill: COL.navy, shade: '#0A1836', glow: '#4F7FC0' } : CARD), shadeOp: .55, sx: 5, sy: 6, lx: 4, ly: 4, blur: 4, w: 4 }) + text(t.label, 0, current ? 13 : 11, { size: current ? 38 : 32, fill: current ? '#FFE25A' : COL.navy }));
  if (blink) o += pops(0, 0, r + 17, r + 33, [168, 186, 204, 222, 240], 6.5);
  return at(1312, t.y, current ? -4 : 0, 1, o);
}
export const stations = ({ current = 'order', blink = null } = {}) => Object.keys(ST).filter(k => k !== current).concat(current ? [current] : []).map(k => sign(k, { current: k === current, blink: k === blink && k !== current })).join('');

export function pause({ x = 1312, y = 110, r = 58 } = {}) {
  const i = r * .52, ring = ellipse(0, 0, r), F = new Fig({ contour: 4.2, dx: 2, dy: 3 }), seg = a => { const p = (q, k) => `${Math.cos(q * Math.PI / 180) * k},${Math.sin(q * Math.PI / 180) * k}`; return `<path d="M0,0L${p(a - 23, 90)}L${p(a + 23, 90)}Z" fill="${COL.coral}"/>`; };
  F.part(ring, { fill: '#FFFDF6', shade: '#7C93B8', shadeOp: .65, glow: '#fff', sx: 9, sy: 11, lx: 6, ly: 6, blur: 7, w: 4.8, detail: [45, 135, 225, 315].map(seg).join('') });
  const bar = x0 => cel(rrect(x0, -17, 12, 34, 4), { ...S({ fill: '#FFFDF6', shade: '#8FB4D8' }, .5), w: 3.4 });
  return at(x, y, 0, 1, sh(ring) + F + cel(ellipse(0, 0, i), { ...SEA, fill: '#1F5FA8', shadeOp: .0, sx: -6, sy: -7, lx: -5, ly: -6, glowOp: .5, blur: 5, w: 4.4 }) + bar(-16.500) + bar(4.500) + line([[-46, -14], [-37, -32], [-20, -44]], 8, { color: '#fff', taper: [.5, .4] }));
}

// ---------- day line ----------
export function dayLine({ day = 3, progress = 1 / 3 } = {}) {
  const X = 560, Y = 27, w = 400, h = 44, F = new Fig({ contour: 3.4, dx: 1.6, dy: 2.6 }), d = C([[0, 6, 's'], [130, 1], [270, 3], [w, 5, 's'], [w + 4, 22], [w, h - 3, 's'], [260, h + 1], [120, h - 1], [0, h - 2, 's'], [-4, 22]]);
  const sx = 24 + (w - 48) * Math.max(0, Math.min(1, progress)), land = '#6FA9C9', roof = (x, y, a, b, c) => `<path d="M${x} ${h}V${y}H${x + a}V${h}Z" fill="#FFF4DE"/><path d="M${x - 4} ${y}L${x + a / 2} ${y - b}L${x + a + 4} ${y}Z" fill="${c}"/>`;
  const wave = (y, amp, l, c, ph) => { let p = `M${-20 + ph} ${y}`; for (let x = -20 + ph; x < w + 20; x += l) p += `q${l / 4} ${-amp} ${l / 2} 0t${l / 2} 0`; return `<path d="${p}V60H-20Z" fill="${c}"/>`; };
  const g = K.linear([[0, '#FFE08A'], [Math.min(.98, progress + .02), '#FFEFC0'], [Math.min(1, progress + .22), '#BFECF0'], [1, '#8FD3E6']], { x2: 1, y2: 0 });
  const paint = g.def + `<rect x="-10" y="-10" width="${w + 20}" height="80" fill="${g.url}"/>` + `<path d="M-10 34Q50 20 110 30T230 27T330 24T420 28V60H-10Z" fill="${land}" opacity=".75"/>` + roof(196, 23, 21, 11, COL.coral) + roof(222, 27, 17, 9, COL.sea) + roof(244, 20, 24, 12, COL.coral) + roof(273, 26, 17, 9, '#E9A23C') +
'' + wave(37, 5, 34, '#35B4CC', 0) + wave(42, 4, 28, '#2F86D6', 9);
  F.part(d, { fill: '#BFECF0', shade: '#17355E', shadeOp: .25, sx: 0, sy: 4, blur: 3, w: 4.2, detail: paint });
  // inked lighthouse that stands behind the front waves and looks over the edge of the board
  const lh = new Fig({ contour: 2.6, dx: 1.2, dy: 1.8 }).part('M334 44L339 2H353L358 44Z', { ...S({ fill: '#FFFDF6', shade: '#8FB4D8' }, .5), w: 3.4, detail: `<path d="M330 13H362V24H330Z" fill="${COL.coral}"/>` }).part(rpoly([[336, 2], [338, -7], [346, -14], [354, -7], [356, 2]], 3), { ...S(CORAL, .5), w: 3.4, detail: '' }).toString();
  const tag = new Fig({ contour: 3.6, dx: 1.6, dy: 2.8 }), td = C([[-134, 8, 's'], [-70, 3], [-14, 6, 's'], [-2, 24], [-15, 43, 's'], [-70, 46], [-134, 42, 's'], [-137, 24]]);
  tag.part(td, { ...S(WOOD, 1), w: 4.4, over: line([[-120, 14], [-90, 12], [-60, 14]], 2.6, { color: '#B77742' }) + line([[-70, 40], [-44, 37], [-24, 39]], 2.6, { color: '#B77742' }) });
  const label = `<text x="-75" y="35" font-family="KuaiLe, NotoBlack" font-size="32" fill="#FFFDF6" stroke="${INK}" stroke-width="7" stroke-linejoin="round" paint-order="stroke" text-anchor="middle">第 <tspan font-family="Lilita">${day}</tspan> 天</text>`;
  return at(X, Y, 0, 1, sh(d, 3, 7) + sh(td, 3, 7) + F + clip(`M-20 37${'q8.5 -5 17 0t17 0'.repeat(13)}V-60H-20Z`, lh) + tag + label + at(sx, 20, 0, 1, sun(17)));
}
export function sun(r = 19) {
  const n = 9, p = []; for (let i = 0; i < n * 2; i++) { const a = i / n * Math.PI, q = i % 2 ? r * .98 : r * 1.62; p.push([Math.cos(a) * q, Math.sin(a) * q, i % 2 ? 1 : 2.500]); }
  return new Fig({ contour: 2.4, dx: 1.2, dy: 1.8 }).part(rpoly(p, 2), { fill: '#FF9A3C', w: 3.4 }) + cel(ellipse(0, 0, r), { ...S({ fill: '#FFD23C', shade: '#F08A1C', glow: '#FFF6B8' }, .8), w: 3 }) +
    [-6, 5].map(x => `<ellipse cx="${x * r / 19}" cy="${-3 * r / 19}" rx="${2.9 * r / 19}" ry="${4.6 * r / 19}" fill="${INK}"/><circle cx="${(x - .9) * r / 19}" cy="${-4.8 * r / 19}" r="${1.1 * r / 19}" fill="#fff"/>`).join('') + line([[-9, 4], [-1, 10], [8, 4]].map(q => q.map(v => v * r / 19)), 3.4 * r / 19, { taper: [.6, .6] }) + shine(-r * .5, -r * .6, r * .16, r * .1, -40);
}

// ---------- cooking timer ----------
// Origin: bottom centre, about 190 high. Pole travel from FLAG.y(0) to FLAG.y(1); notches at 1/3, 1/2, 2/3.
export const FLAG = { y: l => -46 - 114 * l, notch: [1 / 3, 1 / 2, 2 / 3] };
export function flag({ level = 0, target = 2, state = 'climbing' } = {}) {
  const ready = state === 'ready', N = FLAG.notch, ty = FLAG.y(N[target - 1]), y = FLAG.y(ready ? Math.max(level, N[target - 1]) : level), F = new Fig({ contour: 3.6, dx: 1.8, dy: 2.6 });
  const L = -8, R = 8, top = -174, bot = -22, left = N.slice().reverse().flatMap(n => { const q = FLAG.y(n); return [[L, q - 6, 1], [L + 9, q, 1], [L, q + 6, 1]]; });
  const pole = rpoly([[L, top], ...left, [L, bot], [R + 1, bot], [R, top]], 3);
  F.part('M-46 -19C-46 -41 46 -41 46 -19C46 6 -46 6 -46 -19Z', { ...S(SEA, 1.1), w: 4.6, over: `<path d="M-44 -21Q0 -4 44 -21" fill="none" stroke="#17355E" stroke-width="3" opacity=".55"/>` + line([[-34, -10], [-24, -6], [-10, -4]], 4.6, { color: '#fff', taper: [.4, .3] }) });
  F.raw(dab(ellipse(1, -25, 15, 5), '#0F2A5E', .6)).part(pole, { ...S(WOOD, .9), w: 4.2 }).part(ellipse(0, -180, 11.5), { ...S(BRASS, .7), w: 4 });
  const s = ready ? 21 : 16, X = -28 - (ready ? 3 : 0); // the star sits on a brass pin stuck in the wanted notch
  F.raw(shine(-4, -184, 3, 2.4, -30), `<path d="M${X} ${ty}H2" stroke="${INK}" stroke-width="10.500" stroke-linecap="round"/><path d="M${X} ${ty}H1" stroke="#FFC43A" stroke-width="4" stroke-linecap="round"/>`);
  const p = ready ? C([[4, -19, 's'], [22, -26], [42, -18], [64, -20], [98, -34, 's'], [76, -2], [50, 4], [24, 17], [4, 18, 's']]) : C([[4, -19, 's'], [24, -20], [48, -10], [80, 1, 's'], [50, 8], [26, 17], [4, 18, 's']]);
  const G = new Fig({ contour: 3.2, dx: 1.8, dy: 2.6 }).part(p, { ...S(CORAL, 1.1), w: 4.2, over: ready ? soft('<path d="M38 -30L48 20" stroke="#B92A3C" stroke-width="7"/><path d="M68 -30L72 20" stroke="#B92A3C" stroke-width="6"/>', 4) + line([[18, -17], [28, -18], [38, -13]], 5, { color: '#fff', taper: [.4, .4] }) : line([[20, -12], [32, -11], [44, -6]], 5, { color: '#fff', taper: [.4, .3] }) });
  G.part(rrect(-12, -20, 24, 39, 6), { ...S(CORAL, .8), w: 4.2, over: shine(-6, -9, 2.6, 6, 0) });
  F.sub(G, { y });
  let o = F.toString();
  o += at(X, ty, ready ? -8 : 0, 1, star(0, 0, s, 3.8));
  if (ready) o += pops(X, ty, 30, 45, [118, 146, 174, 202, 230, 258], 6.5) + pops(44, y, 56, 70, [4, 34], 6.5) + pops(44, y, 40, 54, [-66], 6.5);
  return o;
}

// ---------- speech bubble ----------
// x, y, w, h = box of the balloon; tail = [x, y] tip in canvas units; body is drawn around the centre of the balloon.
export function bubble({ x = 0, y = 0, w = 300, h = 200, tail = [x + w * .2, y + h + 50], body = '' } = {}) {
  const cx = x + w / 2, cy = y + h / 2, n = 40, r = K.rng(Math.round(w + h)), wob = [.6, 1.3, 2.1].map((_, i) => [r() * 6.28, i + 2]);
  const P = a => { const c = Math.cos(a), s = Math.sin(a), k = 1 + wob.reduce((m, [p, f]) => m + Math.sin(a * f + p) * .015, 0); return [cx + Math.sign(c) * Math.abs(c) ** (2 / 2.7) * w / 2 * k, cy + Math.sign(s) * Math.abs(s) ** (2 / 2.7) * h / 2 * k]; };
  let best = 0, bd = 1e9; for (let i = 0; i < 720; i++) { const q = P(i / 720 * Math.PI * 2), e = Math.hypot(q[0] - tail[0], q[1] - tail[1]); if (e < bd) { bd = e; best = i / 720 * Math.PI * 2; } }
  const per = Math.min(w, h) * .13, wide = a => { let g = .02; while (g < .9 && Math.hypot(P(best + a * g)[0] - P(best)[0], P(best + a * g)[1] - P(best)[1]) < per) g += .01; return g; }, g0 = wide(-1), g1 = wide(1), pts = [];
  for (let i = 0; i <= n; i++) pts.push(P(best + g1 + (Math.PI * 2 - g0 - g1) * i / n));
  pts[0].push('c'); pts[n].push('c');
  const b0 = pts[n], b1 = pts[0], e = pts[n - 1], tl = Math.hypot(b0[0] - e[0], b0[1] - e[1]) || 1, len = Math.hypot(tail[0] - b0[0], tail[1] - b0[1]);
  const c0 = [b0[0] + (b0[0] - e[0]) / tl * len * .3 + (tail[0] - b0[0]) * .22, b0[1] + (b0[1] - e[1]) / tl * len * .3 + (tail[1] - b0[1]) * .22]; // one side flows out of the balloon, the other breaks off crisply
  const c1 = [b1[0] + (tail[0] - b1[0]) * .42 + (c0[0] - (b0[0] + tail[0]) / 2) * .8, b1[1] + (tail[1] - b1[1]) * .42 + (c0[1] - (b0[1] + tail[1]) / 2) * .8];
  const d = C(pts, false) + `Q${c0[0]},${c0[1]} ${tail[0]},${tail[1]}Q${c1[0]},${c1[1]} ${b1[0]},${b1[1]}Z`;
  return sh(d, 5, 9, .2) + new Fig({ contour: 3.6, dx: 2.2, dy: 3.6 }).part(d, { fill: '#FFFEFA', shade: '#A9C6E4', shadeOp: .6, sx: 10, sy: 12, blur: 9, w: 5.2 }) + `<g transform="translate(${cx} ${cy})">${body}</g>`;
}

// Hit areas and anchors for the game code
export const LAYOUT = { stations: Object.fromEntries(Object.entries(ST).map(([k, v]) => [k, { x: 1312, y: v.y, r: 72 }])), pause: { x: 1312, y: 110, r: 58 }, ticket: { x: 28, y: 98, w: TW, h: TH }, folded: [{ x: 24, y: 700, w: 260, h: 62 }, { x: 24, y: 804, w: 260, h: 62 }] };

// ---------- everything in place ----------
export function hud({ current = 'order', blink = null, day = 3, progress = 1 / 3, ticket: t = {}, folded = [{}, {}] } = {}) {
  const fy = i => 700 + i * 104, holes = [[45, 137, 660], ...folded.map((_, i) => [40, fy(i) + 31, fy(i) + 71])], end = holes[holes.length - 1][2] + 101;
  return ticketRope({ holes, end, layer: 'back' }) + ticket(t) + folded.map((f, i) => foldedTicket({ y: fy(i), rot: i % 2 ? -.7 : .8, ...f })).join('') + ticketRope({ holes, end, layer: 'front' }) + dayLine({ day, progress }) + stations({ current, blink }) + pause();
}
export default () => svg(1536, 1080, '<rect width="1536" height="1080" fill="#C9EEEF"/>', hud({ current: 'grill', blink: 'slush' }),
  bubble({ x: 560, y: 170, w: 400, h: 270, tail: [905, 520], body: at(0, 0, -3, 1.28, bigPatty(2)) }),
  at(520, 850, 0, 1.3, flag({ level: .2, target: 2 })), at(760, 850, 0, 1.3, flag({ level: .5, target: 2, state: 'ready' })), at(1010, 850, 0, 1.3, flag({ level: .58, target: 3 })));
