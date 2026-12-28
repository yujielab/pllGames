// Granny Swell, customer, 74, surfs every dawn. World units, feet on y = 0, facing LEFT. Light from the upper left.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, svg, tube, soft, poly, sample, segs } from '../../lib/toon.mjs';
const SKIN = '#F9C39B', SKIN_S = '#E08455', SKIN_G = '#FFE8CF', CREASE = '#C2663F';
const CORAL = '#FF6B57', CORAL_S = '#C22F48', CORAL_G = '#FFB59E', YEL = '#FFC93C', YEL_S = '#E8872A', FOAM = '#FFFDF6';
const TEAL = '#1DB3AE', TEAL_S = '#5B93C9', TEAL_G = '#8DEBDB', SIL = '#F3F4FB', SIL_S = '#8E98CC', NAVY = '#17355E';
const f = n => +n.toFixed(2);
const lerp = (a, b, t) => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t];
const G = (x, y, r, s, m) => `<g transform="translate(${f(x)} ${f(y)}) rotate(${f(r)}) scale(${s})">${m}</g>`;

// closed scalloped cloud of curls through ring points
const puff = pts => 'M' + f(pts[0][0]) + ',' + f(pts[0][1]) + pts.map((p, i) => { const q = pts[(i + 1) % pts.length], r = Math.hypot(q[0] - p[0], q[1] - p[1]) * 0.56; return `A${f(r)},${f(r)} 0 0 1 ${f(q[0])},${f(q[1])}`; }).join('') + 'Z';
const curlLine = (x, y, r, a0 = 0, dir = 1, w = 4) => line(Array.from({ length: 9 }, (_, i) => { const a = (a0 + dir * i * 42) * Math.PI / 180, q = r * (1 - i * 0.095); return [x + Math.cos(a) * q, y + Math.sin(a) * q]; }), w, { color: '#6E78B4', taper: [0.1, 0.5], peak: 0.6 });
const star = (x, y, r, fill = '#fff', k = 0.2) => { const p = []; for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4 - Math.PI / 2, q = i % 2 ? r * k : r; p.push([x + Math.cos(a) * q, y + Math.sin(a) * q]); } return `<path d="${poly(p)}" fill="${fill}" stroke="${fill}" stroke-width="${r * 0.08}" stroke-linejoin="round"/>`; };

// one rolled curl of a granny perm: a plump ball of hair with a spiral
const roll = (F, x, y, r, a0 = 200, dir = 1, contour) => F.part(C(Array.from({ length: 8 }, (_, i) => { const a = i * Math.PI / 4 + a0, q = r * (i % 2 ? 1.03 : 0.98); return [x + Math.cos(a) * q, y + Math.sin(a) * q * 0.96]; })),
  { fill: SIL, shade: SIL_S, glow: '#fff', sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.6, contour, over: curlLine(x + r * 0.04, y + r * 0.06, r * 0.62, a0, dir, r * 0.2) });
// chunky rubber flower for the swim cap
function rubber(F, x, y, r, rot, col, sh, gl, mid, sq = 1) {
  const n = 5, pts = [];
  for (let i = 0; i < n; i++) { const a = rot + i * 72; for (const [da, q] of [[-36, 0.62], [-20, 0.96], [0, 1.04], [20, 0.96]]) { const t = (a + da) * Math.PI / 180; pts.push([x + Math.cos(t) * r * q * sq, y + Math.sin(t) * r * q, da === -36 ? 's' : undefined]); } }
  let det = ''; for (let i = 0; i < n; i++) { const t = (rot - 36 + i * 72) * Math.PI / 180; det += line([[x + Math.cos(t) * r * 0.64 * sq, y + Math.sin(t) * r * 0.64], [x + Math.cos(t) * r * 0.34 * sq, y + Math.sin(t) * r * 0.34]], 3.4, { taper: [1, 0.2], peak: 0.1 }); }
  F.part(C(pts), { fill: col, shade: sh, glow: gl, sx: 6, sy: 7, lx: 5, ly: 5, blur: 4, w: 4.5, over: det });
  F.raw(cel(ellipse(x, y, r * 0.33 * sq, r * 0.33), { fill: mid, shade: '#B8651F', sx: 3, sy: 4, blur: 2, w: 3.6, over: shine(x - r * 0.1, y - r * 0.12, r * 0.1, r * 0.07, -20) }));
}

// ---------- head. Origin = middle of the face, chin at about y = 118, cap top at about y = -170 ----------
function headFig(mood = 'happy') {
  const T = mood === 'thrilled', W = mood === 'waiting', F = new Fig({ contour: 4 });
  const j = T ? 34 : W ? 0 : 9;                                           // jaw drop
  const up = T ? -46 : 0, out = T ? 8 : 0;                        // cap hops, curls spring out when thrilled
  const HC = { fill: SIL, shade: SIL_S, glow: '#fff', sx: 9, sy: 10, blur: 6, w: 5 };
  // far curls
  for (const [x, y, r, a] of [[-106, 34, 18, 340], [-136, 16, 19, 290], [-116, 2, 24, 300], [-146, -20, 23, 310], [-126, -44, 28, 320]]) roll(F, x - out, y - out * 0.5, r, a, -1);
  // face: apple with two full cheeks and a small chin
  const face = C([[-8, -130], [82, -92], [108, -26], [110, 30], [84, 82 + j * 0.6], [30, 117 + j], [-24, 125 + j], [-74, 107 + j * 0.8], [-113, 64 + j * 0.3], [-120, 24], [-108, -20], [-106, -62], [-74, -112]]);
  F.part(face, { fill: SKIN, shade: SKIN_S, shadeOp: 0.5, glow: SKIN_G, sx: 16, sy: 16, blur: 11, lx: 12, ly: 12, w: 5.5,
    over: soft(`<ellipse cx="74" cy="44" rx="29" ry="24" fill="#FF6F66" opacity=".8"/><ellipse cx="-108" cy="44" rx="18" ry="22" fill="#FF6F66" opacity=".75"/>`, 7) });
  // mouth
  if (W) {
    // a sly, hungry little smile; the tongue licks the corner
    F.raw(line([[-88, 62], [-70, 76], [-40, 83], [-4, 80], [30, 64], [46, 46]], 6.5, { taper: [0.4, 0.4] }));
    F.raw(cel(C([[-14, 80, 'c'], [6, 77], [28, 65, 'c'], [38, 76], [36, 94], [20, 104], [0, 100], [-12, 90]]), { fill: '#FF8790', shade: '#C93A55', sx: 5, sy: 6, blur: 4, w: 4.6, over: line([[8, 78], [17, 92]], 3.4, { color: '#C93A55', taper: [0.8, 0.1], peak: 0.2 }) }));
    F.raw(line([[-98, 60], [-90, 64], [-82, 58]], 6, { taper: [0.2, 0.3] }), line([[36, 38], [48, 44], [56, 56]], 6, { taper: [0.2, 0.2] }));
  } else {
    const lo = (p, k = 1) => [p[0], p[1] + j * k, p[2]].filter(v => v !== undefined);
    const m = C([[-94, 40, 'c'], [-60, 62], [-8, 66], [48, 38, 'c'], lo([54, 66], 0.5), lo([32, 99], 0.9), lo([-14, 112]), lo([-62, 97], 0.9), lo([-92, 68], 0.5)]);
    const top = [[-102, 30, 'c'], [-60, 54], [-8, 58], [56, 28, 'c']], low = [[60, 58], [32, 77], [-12, 86], [-58, 79], [-101, 52]];
    F.raw(cel(m, { fill: '#6B1D2E', w: 5.2, detail:
      dab(C([[-52, 130], [-44, 104], [-16, 94], [2, 100], [22, 92], [42, 105], [44, 130]].map(p => lo(p, 0.85))), '#FF8790') + line([lo([2, 101], 0.85), lo([1, 114], 0.85)], 3.4, { color: '#C93A55', taper: [1, 0.1], peak: 0.1 }) +
      dab(C([...top, [...low[0], 'c'], ...low.slice(1, 4), [...low[4], 'c']]), FOAM) + line(low, 3.4, { taper: [1, 1] }) +
      dab(C([[4, 62, 'c'], [25, 52, 'c'], [28, 72, 's'], [24, 79, 's'], [10, 84, 's'], [4, 79, 's']]), '#FFC229') + line([[4, 66], [4, 79], [10, 84], [24, 79], [28, 72], [25, 52]], 3, { color: '#C9780E', taper: [0.7, 0.7] }) }));
    F.raw(line([[-107, 32], [-101, 44], [-87, 46]], 6, { taper: [0.2, 0.5] }), line([[43, 25], [57, 33], [54, 48]], 6, { taper: [0.2, 0.5] }));
  }
  // near curls hide the ear; pearl earring
  F.part(ellipse(112 + out, 74 + out, 11.5, 12.5), { fill: '#FFF7EC', shade: '#C9A6B8', sx: 4, sy: 5, blur: 3, w: 4.5, over: shine(108 + out, 69 + out, 3.6, 2.6, -20) });
  for (const [x, y, r, a] of [[98, 48, 18, 200], [130, 38, 20, 150], [148, 4, 24, 190], [110, 14, 23, 160], [146, -38, 27, 200], [114, -26, 27, 170]]) roll(F, x + out, y + out * 0.3, r, a, 1);
  // silver fringe under the cap (a whole fluffy crown when the cap pops off)
  if (T) for (const [x, y, r, a] of [[-104, -84, 25, 320], [104, -90, 27, 170], [-78, -116, 28, 300], [80, -122, 29, 200], [-34, -128, 30, 320], [38, -132, 31, 190], [2, -122, 27, 200]]) roll(F, x, y, r, a, x < 0 ? -1 : 1);
  else for (const [x, y, r, a] of [[-96, -72, 20, 320], [-66, -88, 18, 300], [84, -82, 22, 190], [48, -96, 19, 200]]) roll(F, x, y, r, a, x < 0 ? -1 : 1, 0);
  // swim cap
  const S = new Fig({ contour: 4 });
  const strap = tube([[-140, -96, 8], [-90, -124, 9], [-20, -138, 9], [60, -126, 9], [136, -84, 8]], { cap0: 0, cap1: 0 });
  const cap = C([[-122, -58, 'c'], [-130, -108], [-94, -162], [-8, -186], [76, -166], [124, -114], [126, -48, 'c'], [72, -80], [-8, -95], [-76, -85]]);
  S.part(cap, { fill: CORAL, shade: CORAL_S, glow: CORAL_G, sx: 16, sy: 16, blur: 10, lx: 12, ly: 10, w: 5.5, over: cel(strap.d, { fill: NAVY, w: 4 }) });
  const rim = tube([[-124, -60, 8], [-76, -85, 9], [-8, -96, 9], [70, -81, 9], [128, -50, 8]]);
  // goggles pushed up
  S.raw(cel(rim.d, { fill: '#FF8A74', shade: CORAL_S, sx: 3, sy: 6, blur: 3, w: 4.5 }));
  const gog = (x, y, w, h, r) => {
    const rr = k => C([[-w * 0.42 * k, -h * 0.42 * k], [0, -h * 0.52 * k], [w * 0.42 * k, -h * 0.42 * k], [w * 0.52 * k, 0], [w * 0.36 * k, h * 0.46 * k], [0, h * 0.52 * k], [-w * 0.36 * k, h * 0.46 * k], [-w * 0.52 * k, 0]]);
    return `<g transform="translate(${x} ${y}) rotate(${r})">` + cel(rr(1), { fill: '#2F86D6', shade: '#12386E', glow: '#9BD0FF', sx: 4, sy: 5, blur: 3, lx: 4, ly: 4, w: 4.6 }) +
      cel(rr(0.7), { fill: '#6FE0E6', shade: '#1D86B8', sx: 7, sy: 8, blur: 5, w: 3.4, over: `<path d="M${-w * 0.3} ${h * 0.4}L${-w * 0.02} ${-h * 0.5}L${w * 0.12} ${-h * 0.5}L${-w * 0.16} ${h * 0.4}Z" fill="#fff" opacity=".85"/>` }) + `</g>`; };
  S.raw(cel(ellipse(-34, -136, 14, 7), { fill: NAVY, w: 4 }));
  S.raw(gog(-74, -129, 64, 48, -16), gog(8, -138, 72, 52, 4));
  // rubber flowers
  rubber(S, -112, -152, 28, 10, YEL, YEL_S, '#FFEFA8', CORAL, 0.9);
  rubber(S, 108, -110, 31, 40, '#FFF3E4', '#E79AA8', '#fff', YEL);
  rubber(S, -62, -186, 30, 55, '#FFF3E4', '#E79AA8', '#fff', YEL);
  rubber(S, 70, -162, 34, 5, YEL, YEL_S, '#FFEFA8', CORAL);
  rubber(S, 2, -198, 36, 30, '#FF9FB6', '#D3447A', '#FFD9E2', YEL);
  F.sub(S, { y: up, rot: T ? 5 : 0 });
  if (!T) { roll(F, 124, -64, 25, 190, 1); roll(F, -122, -66, 22, 320, -1); }     // curls escape over the rim
  // eyes: big, sparkling, a touch of turquoise eyeshadow, long lashes that sweep over the cap
  const lash = (x, y, w, h, r, d) => { let o = line(Array.from({ length: 9 }, (_, i) => { const t = (-100 + i * 11.5) * Math.PI / 180; return [Math.cos(t) * w * 0.49 * d, Math.sin(t) * h * 0.5]; }), 11, { taper: [0.2, 0.3], peak: 0.7 }); for (const [a, l] of [[-14, 20], [-34, 27], [-55, 28]].map(q => T ? [q[0], q[1] * 1.15] : q)) { const t = a * Math.PI / 180, e = [Math.cos(t) * w * 0.47 * d, Math.sin(t) * h * 0.5], n = [Math.cos(t * 0.8) * d, Math.sin(t * 0.8)]; o += line([e, [e[0] + n[0] * l * 0.6, e[1] + n[1] * l * 0.4], [e[0] + n[0] * l * 1.02, e[1] + n[1] * l * 0.9 - 8]], 8, { taper: [1, 0.08], peak: 0.08 }); } return G(x, y, r, 1, o); };
  const sparkle = (x, y, w, h, r, lk, pw, ph) => { const X = lk[0] * w * 0.25, Y = h * 0.06 + lk[1] * h * 0.22, rx = w * pw / 2, ry = h * ph / 2; return G(x, y, r, 1, `<path d="M${f(X - rx * 0.72)} ${f(Y + ry * 0.32)}Q${f(X)} ${f(Y + ry * 1.35)} ${f(X + rx * 0.72)} ${f(Y + ry * 0.32)}Q${f(X)} ${f(Y + ry * 0.92)} ${f(X - rx * 0.72)} ${f(Y + ry * 0.32)}Z" fill="#3E8FE0" opacity=".9"/>` + (T ? star(X - rx * 0.2, Y - ry * 0.3, rx * 0.72, '#fff', 0.26) : `<ellipse cx="${f(X - rx * 0.28)}" cy="${f(Y - ry * (W ? 0.2 : 0.4))}" rx="${f(rx * 0.4)}" ry="${f(ry * (W ? 0.36 : 0.34))}" fill="#fff"/>`)); };
  const E = W ? { a: [72, 98], b: [62, 90], y: -10, look: [-0.45, -0.5], lid: 0.27, pw: 0.6, ph: 0.58 } : T ? { a: [88, 134], b: [78, 124], y: -28, look: [-0.3, 0.1], lid: 0, pw: 0.62, ph: 0.56 } : { a: [76, 106], b: [66, 98], y: -12, look: [-0.42, 0.02], lid: 0, pw: 0.64, ph: 0.62 };
  const xa = T ? 16 : 10, xb = T ? -68 : -61, op = { look: E.look, lid: E.lid, lidRot: 0, lidColor: '#5CCBD2', line: 4.8, pw: E.pw, ph: E.ph };
  const lidd = (x, y, w, h, r) => G(x, y, r, 1, `<path d="${C([[-w * 0.44, -h * 0.2, 'c'], [-w * 0.38, -h * 0.47], [0, -h * 0.5 - 12], [w * 0.4, -h * 0.47], [w * 0.47, -h * 0.2, 'c'], [0, 0]])}" fill="#5CCBD2"/>`);
  if (!W) F.raw(lidd(xb, E.y + 1, ...E.b, -4), lidd(xa, E.y, ...E.a, 5));
  F.raw(lash(xb, E.y + 1, ...E.b, -4, -1), eye(xb, E.y + 1, ...E.b, { ...op, rot: -4 }), lash(xa, E.y, ...E.a, 5, 1), eye(xa, E.y, ...E.a, { ...op, rot: 5 }));
  F.raw(sparkle(xb, E.y + 1, ...E.b, -4, E.look, E.pw, E.ph), sparkle(xa, E.y, ...E.a, 5, E.look, E.pw, E.ph));
  // nose: a round button with a dab of sunscreen
  F.raw(cel(C([[-42, 15], [-24, 22], [-18, 38], [-28, 54], [-46, 57], [-62, 49], [-67, 34], [-58, 20]]), { fill: '#FFBD97', shade: '#E8704A', glow: '#FFE3CF', sx: 8, sy: 8, blur: 5, lx: 5, ly: 5, w: 5,
    detail: dab(C([[-70, 26], [-54, 12], [-34, 12], [-24, 23], [-33, 30], [-43, 27], [-52, 33], [-64, 34]]), '#fff') }));
  // brows
  const by = T ? -62 : -8, brow = (p, w) => line(p, w + 7, { taper: [0.5, 0.5] }) + line(p, w, { color: '#D5DAF0', taper: [0.4, 0.4] });
  if (W) F.raw(brow([[-98, -56], [-74, -72], [-50, -66]], 9.5), brow([[-16, -80], [14, -98], [46, -84]], 10));
  else F.raw(brow([[-100, -72 + by], [-76, -90 + by], [-48, -82 + by]], 9.5), brow([[-14, -84 + by], [18, -99 + by], [50, -80 + by]], 10));
  if (!W) F.raw(star(27, 77, 18), star(27, 77, 10, '#FFF3B0'));
  return F;
}
export const grannyHead = (mood = 'happy') => headFig(mood).toString();

// ---------- hibiscus print ----------
function hibiscus(x, y, r, rot, col = CORAL, deep = '#C4224E') {
  let s = '';
  for (let i = 0; i < 5; i++) s += `<g transform="rotate(${i * 72})">` + `<path d="${C([[0, 0], [-r * 0.36, -r * 0.42], [-r * 0.48, -r * 0.84], [-r * 0.2, -r * 1.02], [0, -r * 0.94], [r * 0.22, -r * 1.04], [r * 0.48, -r * 0.8], [r * 0.34, -r * 0.4]])}" fill="${col}"/>` + line([[0, -r * 0.16], [0, -r * 0.62]], r * 0.11, { color: deep, taper: [1, 0.1], peak: 0.1 }) + `</g>`;
  s += `<circle r="${r * 0.2}" fill="${deep}"/>` + line([[0, 0], [r * 0.24, -r * 0.34], [r * 0.3, -r * 0.72]], r * 0.13, { color: YEL, taper: [0.8, 0.8] }) + `<circle cx="${r * 0.3}" cy="${-r * 0.74}" r="${r * 0.12}" fill="${YEL}"/>`;
  return G(x, y, rot, 1, s);
}

// ---------- surfboard, local: tail at 0,0, nose at 0,-L ----------
function board(cast = '') {
  const L = 985, w = 100, d = C([[0, -L], [w * 0.4, -L * 0.972], [w * 0.7, -L * 0.905], [w * 0.92, -L * 0.77], [w, -L * 0.5], [w * 0.9, -L * 0.2], [w * 0.56, -L * 0.015, 's'], [0, 0], [-w * 0.56, -L * 0.015, 's'], [-w * 0.9, -L * 0.2], [-w, -L * 0.5], [-w * 0.92, -L * 0.77], [-w * 0.7, -L * 0.905], [-w * 0.4, -L * 0.972]]);
  const arc = (y, h, c) => `<path d="M-140 ${y}Q0 ${y - 70} 140 ${y}V${y + h}Q0 ${y + h - 70} -140 ${y + h}Z" fill="${c}"/>`;
  const det = `<path d="M-140 -1100H140V-800Q0 -870 -140 -800Z" fill="${CORAL}"/>` + arc(-800, 34, YEL) + arc(-752, 12, CORAL) + arc(-250, 12, CORAL) + arc(-224, 34, YEL) + `<path d="M-140 40H140V-176Q0 -246 -140 -176Z" fill="${CORAL}"/>` + `<rect x="-3" y="-1000" width="6" height="1010" fill="#C98B5A"/>`;
  const F = new Fig({ contour: 4.5 });
  F.part(d, { fill: '#FFF4D6', shade: '#D98A5A', shadeOp: 0.6, glow: '#fff', glowOp: 0.8, sx: 20, sy: 6, blur: 10, lx: 14, ly: 8, w: 5.5, detail: det + cast, over: line([[-74, -770], [-60, -870], [-28, -935]], 13, { color: '#fff', taper: [0.4, 0.3], opacity: 0.85 }) + line([[-84, -700], [-82, -735]], 11, { color: '#fff', taper: [0.7, 0.7], opacity: 0.85 }) });
  return F;
}

// ---------- bare foot on tiptoe, toes pointing left. Local: ball of the foot around 0,0 (floor) ----------
function foot(F, x, y, s = 1, lift = 0) {          // lift: how much higher the heel goes
  const P = ([a, b, c]) => { const k = Math.max(0, -b - 30) / 82 * lift; return [x + (a - k * 6) * s, y + (b - k * 26) * s, c]; }, o = { fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 7, sy: 8, blur: 6, lx: 5, ly: 5, w: 5 };
  F.part(C([[14, -112], [50, -112], [74, -88], [70, -62], [44, -42], [22, -10], [-8, 0], [-50, 0], [-66, -14], [-52, -36], [-22, -52], [2, -82]].map(P)), o);
  for (const [a, b, r, q] of [[8, -10, 12, 10.5], [-12, -12, 14, 12.5], [-35, -14, 16, 14.5], [-67, -19, 24, 20]]) F.part(ellipse(x + a * s, y + b * s, r * s, q * s), { ...o, w: 4.4, sx: 4, sy: 5, blur: 3 });
  F.raw(shine(x - 75 * s, y - 27 * s, 7 * s, 4.5 * s, -25, 0.8));
}

export function granny() {
  const B = new Fig(); 
  const t = -15 * Math.PI / 180, iv = (x, y) => [(x - 122) * Math.cos(t) - (y + 4) * Math.sin(t), (x - 122) * Math.sin(t) + (y + 4) * Math.cos(t)];
  const sh = (x, y, rx, ry) => { const q = iv(x, y); return `<ellipse cx="${f(q[0])}" cy="${f(q[1])}" rx="${rx}" ry="${ry}" fill="#B4603F"/>`; };
  B.sub(board(`<g opacity=".34">${soft(sh(-20, -480, 128, 140) + sh(60, -290, 150, 110) + sh(130, -160, 90, 80), 12)}</g>`), { x: 122, y: -4, rot: 15 });
  const F = new Fig();
  const wet = { fill: TEAL, shade: TEAL_S, shadeOp: 0.85, glow: TEAL_G, glowOp: 0.55, sx: 13, sy: 13, blur: 9, lx: 9, ly: 9, w: 5.5 };
  // rear leg pushes off
  foot(F, 172, 0, 1, 1);
  const legR = tube([[66, -228, 48], [130, -216, 43], [180, -184, 34], [198, -126, 29]], { cap1: 0.25 });
  F.part(legR.d, { ...wet, over: hibiscus(150, -198, 37, 20, '#FFE48A', CORAL) + dab(legR.band(0.87, 1.2, 8), YEL) });
  // front leg, knee thrown forward
  foot(F, -126, 0, 1.04);
  const legL = tube([[6, -208, 48], [-66, -202, 47], [-118, -158, 36], [-92, -104, 30]], { cap1: 0.25 });
  F.part(legL.d, { ...wet, over: hibiscus(-90, -166, 36, -15, FOAM, CORAL) + dab(legL.band(0.88, 1.2, 6), YEL) });
  // round body, leaning into the point
  F.part(C([[-40, -400], [44, -384], [108, -330], [140, -260], [122, -194], [62, -152], [-12, -152], [-72, -196], [-104, -290], [-86, -372]]), { ...wet, sx: 22, sy: 20, blur: 14, over: hibiscus(48, -202, 50, 12) });
  // hugging arm, hand hooked round the rail of the board
  const hk = { fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 6, sy: 7, blur: 5, lx: 5, ly: 5, w: 5 };
  const armR = tube([[50, -340, 30], [112, -290, 30], [190, -280, 29], [254, -318, 27]], { cap1: 0.3 }), h = 40;
  for (const p of [[[232, -384, 15], [272, -399, 15.5], [288, -396, 14.5]], [[238, -362, 16], [278, -370, 17], [294, -366, 15.5]], [[238, -340, 15], [272, -341, 16], [286, -336, 14.5]]]) F.part(tube(p.map(q => [q[0] + h, q[1], q[2]])).d, hk);
  F.part(C([[196, -334], [186, -362], [198, -392], [226, -402], [250, -390], [258, -362], [250, -334], [226, -314]].map(q => [q[0] + h, q[1]])), hk);
  F.part(tube([[214, -356, 16], [190, -388, 16], [184, -418, 15]].map(q => [q[0] + h, q[1], q[2]])).d, hk);
  F.part(armR.d, { ...wet, over: dab(armR.band(0.87, 1.2, 8), YEL) });
  // pointing arm
  const px = -312, py = -396;
  const armL = tube([[-90, -340, 32], [-160, -312, 30], [-222, -326, 27], [-272, -376, 26]], { cap1: 0.3 });
  F.part(tube([[px, py - 10, 17], [px - 62, py - 16, 16.5], [px - 128, py - 34, 17]]).d, hk);               // index
  F.part(C([[px + 40, py + 14], [px + 36, py - 20], [px + 6, py - 36], [px - 28, py - 28], [px - 42, py + 4], [px - 30, py + 38], [px + 8, py + 46]]), hk); // palm
  for (const [y, r] of [[40, 13], [20, 15]]) F.part(tube([[px + 2, py + y - 2, r], [px - 32, py + y, r], [px - 38, py + y - 1, r]]).d, hk); // curled fingers
  const th = [[px + 10, py - 16], [px - 14, py - 4], [px - 34, py + 18], [px - 30, py + 38], [px - 12, py + 40], [px + 2, py + 22], [px + 22, py + 12]];
  F.raw(cel(C([...th, [px + 30, py - 4]]), { ...hk, ink: C(th, false), glowOp: 0.25 }));   // thumb over them, melting into the palm
  F.part(armL.d, { ...wet, over: dab(armL.band(0.87, 1.2, 8), YEL) });
  // poncho: a beach towel with a hole, point in front, the back corner flying
  const N = [[-112, -392], [-80, -390], [-46, -390], [-14, -402], [4, -416]], H = [[-196, -362], [-150, -270], [-56, -238], [70, -262], [168, -332]], Bu = [[-8, -26], [-12, 0], [-14, 4], [16, 0], [28, -20]];
  const at = (t, i) => { const p = lerp(N[i], H[i], t), s = Math.sin(Math.PI * Math.min(1, t)); return [p[0] + Bu[i][0] * s, p[1] + Bu[i][1] * s]; };
  const row = t => [0, 1, 2, 3, 4].map(i => at(t, i)), seg = t => sample(row(t), false, 4);
  const band = (a, b, c) => dab(poly([...seg(a), ...seg(b).reverse()]), c);
  const hem = seg(1), edge = i => [0.2, 0.4, 0.6, 0.8].map(t => at(t, i));
  const n = 23; for (let i = 0; i <= n; i++) { const k = Math.round((0.012 + 0.976 * i / n) * (hem.length - 1)), p = hem[k], v = i / n, dx = -0.25 + 0.75 * v, dy = 1, l = Math.hypot(dx, dy), u = [dx / l, dy / l], h = 30 + 5 * Math.sin(i * 2.4);
    F.part(tube([[p[0] - u[0] * 8, p[1] - u[1] * 8, 5.5], [p[0] + u[0] * h * 0.5, p[1] + u[1] * h * 0.5, 7.5], [p[0] + u[0] * h + 4, p[1] + u[1] * h - 2, 6.5]]).d, { fill: i % 2 ? '#FFF6DC' : YEL, shade: YEL_S, sx: 3, sy: 4, blur: 2, w: 3.4, contour: 2.5 }); }
  const pon = poly([...sample([N[0], ...edge(0), H[0]], false, 4), ...hem, ...sample([H[4], ...edge(4).reverse(), N[4]], false, 4), ...seg(0).reverse()]);
  F.part(pon, { fill: FOAM, shade: '#D9793F', shadeOp: 0.5, glow: '#fff', sx: 16, sy: 16, blur: 10, w: 5.5,
    detail: band(0, 0.2, YEL) + band(0.3, 0.42, CORAL) + band(0.52, 0.72, YEL) + band(0.82, 0.92, CORAL) });
  F.sub(headFig('happy'), { x: -78, y: -504, rot: -9, s: 0.96 });
  const shadow = `<ellipse cx="42" cy="4" rx="280" ry="20" fill="${NAVY}" opacity=".2"/><ellipse cx="-138" cy="3" rx="80" ry="10" fill="${NAVY}" opacity=".25"/><ellipse cx="162" cy="3" rx="80" ry="10" fill="${NAVY}" opacity=".25"/>`;
  return shadow + B.toString() + F.toString();
}
export default svg(1500, 1200, `<rect width="1500" height="1200" fill="#CDEFEF"/>`,
  G(476, 1132, 0, 1, granny()), G(1110, 268, -4, 0.98, grannyHead('happy')), G(1306, 610, 5, 0.98, grannyHead('waiting')), G(1070, 985, -3, 0.98, grannyHead('thrilled')));
