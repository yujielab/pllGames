// Minnow's head with a full set of acting parts. Same construction as head.mjs: chin at (0,0), up is negative y, facing RIGHT in 3/4 view, hair top about -345, hat peak about -450.
//   minnowHead(mood, extra)   mood = key of MOODS or an object; extra overrides single values
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, soft, uid, tube, mix, sw, LW, at, sample } from './ink.mjs';
export const SKIN = '#FBC79D', SKIN_S = '#E58A5C', SKIN_G = '#FFE9CC', CREASE = '#B9603A', BLUSH = '#F4705F', HAIR = '#A34E22', HAIR_S = '#4A1716', HAIR_G = '#F0A052', BROW = '#4A1A18', GOLD = '#F6B92F';
const MOUTH = '#6B1D2E', TNG = '#F0656A', TEETH = '#FFFEF9';
export const skin = (o = {}) => ({ fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 6, sy: 8, blur: 5, w: 5, ...o });

// ---------- hat: the crew's paper boat. droop 0..1 lets the two points hang when it is soaked. Origin = middle of the bottom edge.
const PAPER = '#FFF6DE', CORAL = '#FF6B57', DEPTH = '#7CC4DE';
export function hat({ droop = 0 } = {}) {
  const F = new Fig({ contour: 3.2 }), q = droop, L = [-112 - 4 * q, -66 + 62 * q], R = [112 + 2 * q, -66 + 70 * q], M = [0, -26 + 4 * q], bl = [-66, 8], br = [66, 8], bm = [0, 16], top = [-26 * q, -138 + 26 * q];
  const waves = (y0, n, amp = 9, gap = 26) => Array.from({ length: n }, (_, i) => { const y = y0 + i * gap; return `<path d="M-130 ${y}C-90 ${y - amp * 2} -50 ${y + amp * 2} 0 ${y}S90 ${y - amp * 2} 130 ${y + amp}" fill="none" stroke="${DEPTH}" stroke-width="3"/>`; }).join('');
  F.part(poly([top, [66, -20], [0, 0], [-66, -20]]), { fill: PAPER, w: 5, sx: 0, sy: 0, blur: 0, detail: dab(poly([top, [66, -20], [0, 0]]), '#EBCF9C') + waves(-94, 3, 7) + `<path d="M${top}L66 -20" stroke="${CORAL}" stroke-width="9"/><path d="M${top}L-66 -20" stroke="${CORAL}" stroke-width="9"/>`, over: line([[top[0], top[1] + 10], [top[0] / 2, -80], [0, -20]], 3.6, { color: '#B58A50', taper: [.4, .8] }) });
  const m1 = (a, b, k) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2 - k * q], hull = q ? C([[...L, 'c'], m1(L, M, 26), [...M, 'c'], m1(M, R, 28), [...R, 'c'], [...br, 'c'], [...bm, 'c'], [...bl, 'c']]) : poly([L, M, R, br, bm, bl]);
  const rim = q ? C([[...L, 'c'], m1(L, M, 26), [...M, 'c'], m1(M, R, 28), [...R, 'c']], false) : poly([L, M, R], false);
  F.part(hull, { fill: PAPER, w: 5.5, sx: 0, sy: 0, blur: 0, detail: dab(poly([M, [130, -100], [130, 30], bm]), '#F1D9AC') + waves(-34, 2, 8, 24) + (q ? '' : dab(poly([L, bl, [-34, 12]]), '#F3DDB2') + dab(poly([R, br, [34, 12]]), '#DDBB84') + `<path d="M-90 -36L-56 -14L-12 -4L26 -8L58 -20L92 -42" fill="none" stroke="${CORAL}" stroke-width="4.6" stroke-dasharray="1 10.5" stroke-linecap="round" stroke-linejoin="round"/>`) + `<path d="${rim}" fill="none" stroke="${CORAL}" stroke-width="13"/>`,
    over: line([[0, -16], [0, 18]], 3.6, { color: '#B58A50', taper: [.6, .8] }) + (q ? dab(C([[-50, 0], [-20, -14], [8, 0], [-14, 14]]), '#C9A86C', .45) : '') });
  return F;
}

// ---------- eyes
const egg = (w, h, a) => [(w / 2) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** .9 * (1 + .08 * Math.sin(a)), (h / 2) * Math.sin(a)];
// tall egg with a hazel iris and a thick lash line; lids cut the eye, the iris stays whole underneath
function eyeC(cx, cy, w, h, { rot = 0, look = [0, 0], lid = 0, lidRot = 0, under = 0, iw = .68, ih = .62, pup = .66, lash = 0, lashW = 10 } = {}) {
  const arc = (a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => egg(w, h, a + ((b - a) * i) / n)), e = poly(arc(0, Math.PI * 2, 72)), id = uid('e'), id2 = uid('e'), gr = uid('i');
  const px = look[0] * w * .2, py = look[1] * h * .19 + h * .03, rx = w * iw / 2, ry = h * ih / 2, ly = -h / 2 + h * lid, uy = h / 2 - h * under;
  const top = `M${-w} ${ly + h * .1}Q0 ${ly - h * .1} ${w} ${ly + h * .1}`, bot = `M${-w} ${uy + h * .1}Q0 ${uy - h * .12} ${w} ${uy + h * .1}`;
  const open = `<clipPath id="${id2}"><path d="${lid ? top : `M${-w} ${-h}H${w}`}L${w} ${uy + h * (under ? .1 : 1)}${under ? `Q0 ${uy - h * .12} ${-w} ${uy + h * .1}` : `H${-w}`}Z"${lid ? ` transform="rotate(${lidRot})"` : ''}/></clipPath>`;
  let s = `<g transform="translate(${cx} ${cy}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath>${open}<radialGradient id="${gr}" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#DDE06A"/><stop offset=".5" stop-color="#C2943A"/><stop offset="1" stop-color="#7E5426"/></radialGradient></defs>` +
    (lid || under ? `<path d="${e}" fill="${mix(SKIN, SKIN_S, .22)}" stroke="${CREASE}" stroke-width="3" stroke-opacity=".7"/>` : '') +
    `<g clip-path="url(#${id2})"><path d="${e}" fill="${TEETH}"/><g clip-path="url(#${id})">` + soft(`<path d="M${-w} ${-h}H${w}V${ly + h * .12}Q0 ${ly} ${-w} ${ly + h * .12}Z" fill="#9FB6DE" opacity=".55"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#${gr})" stroke="${INK}" stroke-width="${sw(4)}"/><ellipse cx="${px}" cy="${py - ry * .06}" rx="${rx * pup}" ry="${ry * pup}" fill="${INK}"/>` +
    `<ellipse cx="${px - rx * .3}" cy="${py - ry * .42}" rx="${rx * .36}" ry="${ry * .3}" fill="#fff"/>` + (rx > 14 ? `<circle cx="${px + rx * .42}" cy="${py + ry * .36}" r="${rx * .16}" fill="#fff"/>` : '') + `</g>` +
    `<path d="${e}" fill="none" stroke="${INK}" stroke-width="${sw(4.4)}"/></g><g clip-path="url(#${id})">` +
    (lid ? `<path d="${top}" transform="rotate(${lidRot})" fill="none" stroke="${INK}" stroke-width="${sw(lashW)}"/>` : '') + (under ? `<path d="${bot}" fill="none" stroke="${INK}" stroke-width="${sw(4)}"/>` : '') + `</g>`;
  if (!lid) s += line(arc(Math.PI * 1.02, Math.PI * 1.98).filter((_, i) => i % 3 === 0), lashW, { taper: [.35, .35], peak: .5 });
  if (lash) for (const [a, l] of [[1.08, 17], [1.2, 17]]) {
    const y0 = lid ? ly + h * .02 : 0, p = egg(w, h, Math.PI * a), q = lash < 0 ? p : [-p[0], p[1]], yy = lid ? Math.max(q[1], y0 + (a > 1.1 ? 0 : 12)) : q[1], k = a > 1.1 ? .75 : .35;
    s += line([[q[0] * .98, yy], [q[0] + lash * l * .6, yy - l * k * .4], [q[0] + lash * l, yy - l * k]], 7, { taper: [1, .1], peak: .05 });
  }
  return s + `</g>`;
}
// eyes squeezed: 'joy' = happy arches, 'pain' = > <, 'blink' = soft closed lid. near eye left, far eye right
function eyeShut(cx, cy, w, h, kind, side) {
  const lid = cel(poly(Array.from({ length: 60 }, (_, i) => egg(w, h * .86, i * Math.PI / 30))), { fill: mix(SKIN, SKIN_S, .12), shade: SKIN_S, shadeOp: .35, sx: 0, sy: -10, blur: 10, glow: '#FFF1DC', glowOp: .5, lx: 4, ly: 8, w: 0 });
  const k = w / 84, a = kind === 'joy' ? line([[-38 * k, 20], [-22 * k, -14], [2, -26], [24 * k, -14], [38 * k, 18]], 15, { taper: [.5, .5], peak: .5 }) + (side < 0 ? line([[-36 * k, 12], [-48 * k, 8], [-56 * k, -2]], 7, { taper: [1, .1], peak: .05 }) + line([[-28 * k, -6], [-38 * k, -14], [-44 * k, -24]], 7, { taper: [1, .1], peak: .05 }) : '')
    : kind === 'pain' ? line([[side * 34 * k, -34], [side * 8 * k, -18], [-side * 32 * k, 2]], 14, { taper: [.4, 1], peak: .9 }) + line([[-side * 32 * k, 2], [side * 6 * k, 14], [side * 32 * k, 32]], 14, { taper: [1, .4], peak: .1 }) + line([[side * 40 * k, -4], [side * 50 * k, 0]], 6)
    : line([[-38 * k, 4], [-14 * k, 20], [12 * k, 21], [36 * k, 6]], 13, { taper: [.5, .4], peak: .5 }) + (side < 0 ? line([[-32 * k, 12], [-44 * k, 18], [-52 * k, 18]], 7, { taper: [1, .1], peak: .05 }) : '');
  return `<g transform="translate(${cx} ${cy})">${lid}${a}</g>`;
}

// ---------- mouths. Each returns markup; y = lift, j = jaw drop of the mood
const corner = (a, b) => line(a, 5.5, { taper: [.2, .5] }) + line(b, 5.5, { taper: [.2, .3] });
const MOUTHS = {
  smile(y, j) {
    const m = C([[-44, -76, 'c'], [-8, -68], [42, -72], [86, -98, 'c'], [86, -62], [62, -30 + j], [24, -20 + j], [-20, -40 + j * .6]]);
    return cel(m, { fill: MOUTH, w: 5, detail: dab(ellipse(34, -14 + j, 36, 22), TNG) + dab(C([[-50, -84, 'c'], [-8, -72], [42, -78], [96, -112, 'c'], [92, -78], [48, -51], [-2, -50], [-32, -60]]), TEETH) + line([[-46, -76], [-32, -60], [-2, -50], [48, -51], [92, -78]], 3.4, { taper: [.5, .5] }) }) + corner([[-56, -84], [-51, -75], [-40, -73]], [[76, -106], [88, -102], [95, -92]]);
  },
  laugh(y, j) {
    const m = C([[-58, -92, 'c'], [-14, -82], [42, -86], [96, -114, 'c'], [99, -62], [78, -24 + j * .8], [34, -13 + j], [-20, -24 + j * .9], [-52, -56 + j * .3]]);
    return cel(m, { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="24" cy="-44" rx="56" ry="18" fill="#3A0D1C" opacity=".8"/>`, 8) + cel(C([[-30, 20 + j], [-16, -26 + j * .8], [10, -38 + j * .8], [30, -32 + j * .8], [54, -42 + j * .8], [80, -28 + j * .75], [80, 30 + j]]), { fill: TNG, shade: '#C23A57', w: 0, sx: 5, sy: 6, blur: 4, over: line([[30, -30 + j * .8], [30, -18 + j * .85], [27, -8 + j]], 4, { color: '#C23A57' }) }) +
      dab(C([[-66, -102, 'c'], [-14, -88], [42, -92], [110, -128, 'c'], [106, -88], [60, -60], [-6, -58], [-44, -70]]), TEETH) + line([[-58, -86], [-44, -70], [-6, -58], [60, -60], [106, -88]], 3.6, { taper: [.6, .6] }) }) + corner([[-68, -100], [-64, -90], [-52, -87]], [[88, -124], [101, -119], [108, -106]]);
  },
  tongue(y, j) {        // working hard: closed mouth, tip of the tongue in the corner
    return cel(C([[42, -51], [58, -57], [76, -69], [88, -50], [84, -23], [63, -14], [45, -30]]), { fill: '#F5757A', shade: '#B52F45', sx: 4, sy: 5, blur: 3, w: 4.6, over: line([[62, -52], [68, -39], [66, -28]], 3, { color: '#B52F45' }) }) + line([[-22, -54], [14, -46], [50, -54], [88, -80]], 7, { taper: [.3, .4] }) + corner([[-28, -64], [-24, -54], [-16, -50]], [[78, -90], [90, -82], [93, -72]]);
  },
  tongueUp(y, j) {      // the same, the tongue curls up while she follows the patty
    return cel(C([[46, -56], [60, -62], [74, -70], [88, -88], [102, -86], [102, -62], [86, -40], [62, -34], [48, -42]]), { fill: '#F5757A', shade: '#B52F45', sx: 4, sy: 5, blur: 3, w: 4.6, over: line([[60, -52], [76, -54], [90, -72]], 3, { color: '#B52F45' }) }) + line([[-26, -58], [10, -48], [48, -54], [76, -70]], 7, { taper: [.3, .4] }) + corner([[-32, -70], [-29, -58], [-20, -54]], [[60, -78], [70, -78], [76, -72]]);
  },
  snigger(y, j) {       // lips pressed, cheeks blown up
    return line([[-42, -82], [-12, -58], [38, -58], [82, -96]], 8, { taper: [.4, .4] }) + corner([[-56, -90], [-48, -80], [-36, -80]], [[72, -104], [85, -100], [92, -88]]) + line([[8, -40], [22, -36], [36, -42]], 4, { color: CREASE, taper: [.1, .1] });
  },
  grit(y, j) {
    const m = C([[-46, -88, 's'], [-4, -80], [46, -82], [90, -100, 's'], [96, -66], [76, -34], [28, -26], [-20, -32], [-46, -54]]);
    return cel(m, { fill: TEETH, w: 5, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4, detail: '' }) + line([[-46, -64], [0, -56], [50, -57], [94, -74]], 4.4, { taper: [.6, .6] }) + corner([[-56, -96], [-52, -84], [-42, -80]], [[82, -110], [95, -106], [102, -92]]);
  },
  wobble(y, j) {        // panic: a wavy band of teeth
    const t = [[-46, -84, 's'], [-24, -94], [-4, -82], [18, -92], [40, -80], [62, -92], [92, -92, 's']], b = [[96, -58], [78, -36], [56, -46], [34, -30], [12, -42], [-10, -28], [-32, -40], [-50, -56]];
    return cel(C([...t, ...b]), { fill: TEETH, w: 5, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4 }) + line([[-46, -68], [-26, -74], [-4, -60], [18, -70], [42, -58], [64, -70], [94, -70]], 4.4, { taper: [.6, .6] });
  },
  yell(y, j) {          // furious or calling: wide trumpet
    const m = C([[-54, -58, 's'], [-46, -92], [-10, -104], [40, -106], [84, -118], [100, -92, 's'], [94, -48], [66, -18 + j * .8], [22, -12 + j], [-24, -24 + j * .8]]);
    return cel(m, { fill: MOUTH, w: 5.5, detail: soft(`<ellipse cx="26" cy="-52" rx="46" ry="16" fill="#3A0D1C" opacity=".8"/>`, 7) + cel(C([[-26, 20 + j], [-10, -28 + j * .8], [14, -39 + j * .8], [34, -34 + j * .8], [60, -42 + j * .8], [80, 20 + j]]), { fill: TNG, shade: '#C23A57', w: 0, sx: 5, sy: 6, blur: 4 }) + dab(C([[-70, -62, 'c'], [-56, -110], [40, -124], [116, -130], [112, -86, 'c'], [84, -84], [40, -76], [-10, -72], [-40, -58]]), TEETH) + line([[-56, -52], [-40, -60], [-10, -72], [40, -76], [84, -85], [106, -88]], 3.6, { taper: [.6, .6] }) });
  },
  hoot(y, j) {          // "ooh!", small round
    return cel(C([[6, -88], [34, -92], [58, -76], [60, -44], [38, -24], [12, -26], [-4, -48], [-6, -72]]), { fill: MOUTH, w: 5.5, detail: dab(ellipse(28, -22, 24, 16), TNG) + dab(ellipse(26, -92, 40, 14), TEETH) });
  },
  sulk(y, j) {          // lower lip pushed out
    return line([[-28, -44], [2, -62], [38, -66], [80, -56]], 8, { taper: [.4, .4] }) + corner([[-40, -46], [-31, -42], [-26, -34]], [[76, -64], [88, -56], [90, -44]]) + cel(C([[2, -46], [24, -54], [48, -50], [54, -38], [28, -30], [6, -34]]), { fill: '#F39A84', shade: '#C95A4C', sx: 3, sy: 4, blur: 3, w: 3.6 });
  },
  clench(y, j) {        // duel grin with a gap of determination
    const m = C([[-34, -78, 'c'], [6, -62], [52, -66], [100, -106, 'c'], [102, -72], [76, -36], [30, -26], [-12, -42]]);
    return cel(m, { fill: TEETH, w: 5, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4 }) + line([[-28, -66], [14, -46], [56, -50], [102, -84]], 4, { taper: [.6, .5] }) + corner([[-46, -86], [-42, -76], [-32, -72]], [[90, -116], [102, -111], [108, -100]]);
  },
  smirk(y, j) { return line([[-24, -64], [10, -48], [52, -54], [90, -88]], 8, { taper: [.3, .4] }) + corner([[-36, -72], [-31, -62], [-22, -60]], [[80, -98], [92, -92], [96, -82]]); },
};

const N = { idle: [[-72, -256], [-36, -279], [4, -266]], idleF: [[54, -270], [82, -283], [110, -260]] };
export const MOODS = {
  calm: { mouth: 'smile', look: [.5, 0] },
  happy: { mouth: 'laugh', jaw: 20, shut: 'joy', lift: 8, hat: [24, -344, 14], brows: [[[-74, -272], [-34, -296], [8, -280]], [[52, -282], [82, -296], [112, -270]]] },
  focus: { mouth: 'tongue', look: [.55, .7], drop: 8, near: { rot: -3 }, far: { lid: .3, under: .1, lidRot: -4 }, brows: [[[-62, -262], [-22, -270], [20, -246]], [[44, -240], [74, -250], [100, -236]]] },
  laugh: { mouth: 'laugh', jaw: 34, shut: 'joy', lift: 14, drop: 10, blush: .8, brows: [[[-78, -276], [-38, -302], [8, -288]], [[50, -290], [82, -304], [114, -276]]] },
  laugh2: { mouth: 'laugh', jaw: 20, lift: 6, drop: 24, tilt: 5, look: [.1, -.1], near: { under: .3, lid: 0 }, far: { under: .3 }, iw: .6, ih: .54, blush: .8, brows: [[[-74, -266], [-36, -290], [6, -278]], [[52, -280], [82, -294], [112, -270]]] },
  snigger: { mouth: 'snigger', shut: 'joy', lift: 8, blush: .85, puff: 1, brows: [[[-74, -268], [-34, -292], [8, -276]], [[52, -278], [82, -292], [112, -266]]] },
  peek: { mouth: 'snigger', lift: 6, blush: .85, puff: 1, look: [-.5, .05], near: { under: .26, lid: .16, lidRot: 0 }, far: { shut: 'joy' }, drop: 10, brows: [[[-74, -270], [-34, -300], [10, -290]], [[52, -274], [82, -288], [112, -262]]] },
  angry: { mouth: 'yell', jaw: 26, look: [.1, .1], iw: .5, ih: .44, near: { lid: .24, lidRot: 16 }, far: { lid: .24, lidRot: -16 }, blush: .8, brows: [[[-76, -274], [-26, -254], [22, -218]], [[40, -220], [76, -256], [112, -268]]] },
  panic: { mouth: 'wobble', look: [0, -.05], iw: .34, ih: .3, pup: .8, lift: 8, big: 1.1, tilt: -7, hat: [30, -392, 20], brows: [[[-80, -262], [-44, -296], [-4, -308]], [[52, -310], [86, -302], [112, -272]]], sweat: 1 },
  ouch: { mouth: 'grit', shut: 'pain', lift: 4, brows: [[[-76, -250], [-30, -252], [14, -230]], [[44, -232], [80, -254], [110, -256]]] },
  call: { mouth: 'yell', jaw: 20, look: [.7, -.1], lift: 6, brows: [[[-74, -270], [-36, -296], [4, -284]], [[52, -286], [82, -298], [112, -272]]] },
  cheer: { mouth: 'laugh', jaw: 30, look: [.3, -.5], lift: 10, brows: [[[-76, -276], [-38, -302], [6, -290]], [[52, -292], [82, -306], [114, -278]]] },
  sulk: { mouth: 'sulk', look: [.35, .3], near: { lid: .36, lidRot: 8 }, far: { lid: .36, lidRot: -8 }, brows: [[[-70, -238], [-28, -250], [20, -226]], [[42, -226], [76, -246], [106, -236]]] },
};
// small fish for the lens, nose left, about 60 long
function lensFish(x, y, rot, s, bend = 0) {
  const o = { fill: '#FF7A4F', shade: '#C93A3A', glow: '#FFD9A8', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: 4 };
  const F = new Fig({ contour: 2.4 });
  F.part(C([[18, 0], [34, -17 + bend, 's'], [44, -14 + bend, 's'], [38, 0 + bend], [44, 15 + bend, 's'], [33, 14 + bend, 's']]), { ...o, fill: '#FFC24A', shade: '#E2701E' });
  F.part(C([[-32, 1], [-20, -15], [0, -20], [18, -10], [24, 0], [14, 12], [-4, 18], [-22, 13]]), { ...o, detail: `<path d="M2 -24Q10 0 2 24" stroke="#FFF3DA" stroke-width="7" fill="none"/>` });
  F.raw(cel(ellipse(-16, -4, 7.5, 8.5), { fill: '#fff', w: 3.4 }), dab(ellipse(-18, -4, 3.6, 4.6), INK));
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${F}</g>`;
}

export function minnowHead(mood = 'calm', extra = {}) {
  const m = { ...(typeof mood === 'string' ? MOODS[mood] : mood), ...extra }, u = m.lift || 0, j = m.jaw || 0, wet = m.wet || 0, w = m.swing || 0, wy = m.fly || 0, F = new Fig({ contour: 3.6 });
  const [hx, hy, hr] = m.hat || [22, -336, 11], hatOn = m.hat !== null;
  const hair = { fill: wet ? '#8E4220' : HAIR, shade: HAIR_S, shadeOp: .72, glow: HAIR_G, glowOp: .6, sx: 12, sy: 13, lx: 9, ly: 10, blur: 7, w: 5.5 };
  // stubborn lock that no hat, and no wave, can hold down
  const l = m.lock || 0, L = (a) => a.map(([x, y, c]) => { const q = l * Math.PI / 180, ox = -76, oy = -322, k = Math.min(1, Math.hypot(x - ox, y - oy) / 60), A = q * k, cx = x - ox, cy = y - oy, r = [ox + cx * Math.cos(A) - cy * Math.sin(A), oy + cx * Math.sin(A) + cy * Math.cos(A)]; return c ? [...r, c] : r; });
  F.part(C(L([[-96, -306], [-112, -340], [-134, -356], [-168, -350, 'c'], [-144, -374], [-108, -372], [-76, -340]])), { ...hair, sx: 4, sy: 5, blur: 3 });
  F.part(C(L([[-84, -316], [-90, -362], [-112, -394], [-152, -412, 'c'], [-104, -422], [-66, -394], [-46, -350], [-40, -320]])), { ...hair, sx: 5, sy: 5, blur: 3, over: line(L([[-112, -408], [-84, -390], [-70, -358]]), 6, { color: HAIR_G, taper: [.1, .2] }) });
  // bob, back mass. swing pushes the ends sideways, fly lifts them
  const S = (a) => a.map(([x, y, c]) => { const k = Math.max(0, (y + 230) / 170); const r = [x + w * k * k, y - wy * k * k * (Math.abs(x) > 100 ? 1 : .5)]; return c ? [...r, c] : r; });
  const ends = wet ? [[-192, -120], [-202, -70], [-206, -22, 's'], [-182, -34], [-166, -52, 'c'], [-158, -4, 's'], [-134, -22], [-120, -50, 'c'], [-104, -22, 's'], [-82, -74, 's']] : [[-190, -108], [-216, -86, 's'], [-186, -70], [-150, -56], [-110, -56], [-78, -74, 's']];
  const endsR = wet ? [[92, -66, 's'], [104, -40], [122, -14, 's'], [138, -30], [142, -62, 'c'], [160, -24, 's'], [172, -48], [168, -90]] : [[92, -66, 's'], [122, -62], [152, -86]];
  F.part(C(S([[0, -350], [-86, -336], [-150, -284], [-182, -210], [-188, -140], ...ends, [-80, -110], [80, -110], ...endsR, [164, -130], [158, -200], [138, -270], [104, -324], [56, -346]])),
    { ...hair, over: line(S([[-158, -226], [-164, -170], [-158, -122]]), 11, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line(S([[-140, -150], [-142, -110], [-116, -74], [-84, -76]]), 5, { color: HAIR_S, opacity: .8, taper: [.05, .4] }) + line(S([[-168, -108], [-160, -84], [-134, -68]]), 5, { color: HAIR_S, opacity: .8, taper: [.05, .3] }) + line(S([[142, -140], [138, -104], [114, -76]]), 5, { color: HAIR_S, opacity: .8, taper: [.05, .3] }) });
  if (m.mid) F.sub(m.mid);
  // face
  const pf = m.puff ? 9 : 0, face = C([[-94, -270], [-104, -200], [-114 - pf, -134], [-108 - pf, -78 + j * .2], [-72, -28 + j * .7], [-18, -1 + j], [30, j], [76, -18 + j * .8], [112 + pf * .6, -56 + j * .4], [124 + pf, -98], [112, -138], [104, -180], [110, -236], [84, -304], [0, -324]]);
  F.part(face, { fill: SKIN, shade: SKIN_S, shadeOp: .5, glow: SKIN_G, sx: 17, sy: 15, blur: 12, w: 5.5,
    over: soft(`<ellipse cx="${-68 - pf * .5}" cy="${-86 - u}" rx="${31 + pf}" ry="${21 + pf * .7}" fill="${BLUSH}" opacity="${m.blush || .5}"/><ellipse cx="106" cy="${-86 - u}" rx="17" ry="19" fill="${BLUSH}" opacity="${m.blush || .5}"/>`, 8) });
  // ear
  const ear = [[-96, -174], [-114, -196], [-138, -193], [-148, -166], [-137, -137], [-119, -122], [-106, -126]];
  F.part(C(ear), { fill: SKIN, shade: SKIN_S, sx: 0, sy: 7, blur: 4, shadeOp: .4, w: 5, ink: C(ear, false), over: line([[-107, -163], [-120, -178], [-133, -167], [-128, -148], [-118, -154]], 4, { color: CREASE }) });
  F.raw(dab('M-96-206L-109-190L-110-174L-92-158L-84-200Z', SKIN));
  F.raw(`<g transform="translate(0 ${-u})">${MOUTHS[m.mouth](u, j)}</g>`);
  if (!['snigger', 'laugh', 'yell'].includes(m.mouth)) F.raw(line([[14, -12 + j], [28, -8 + j], [40, -12 + j]], 4, { color: CREASE, taper: [.1, .1] }));
  // eyes
  const E = (cx, cy, ew, eh, side, o = {}) => { const sh = o.shut !== undefined ? o.shut : m.shut, b = m.big || 1; F.raw(sh ? eyeShut(cx, cy - u, ew, eh, sh, side) : eyeC(cx, cy - u - (b - 1) * 50, ew * b, eh * b, { look: m.look, lid: m.lid, under: m.under, iw: m.iw, ih: m.ih, pup: m.pup, ...o })); };
  E(-28, -186, 84, 122, -1, { rot: -3, lash: -1, ...m.near }); E(72, -186, 68, 114, 1, { rot: 3, ...m.far });
  // glasses, always a little down the nose; drop = further down, tilt = askew
  if (!m.noGlasses) F.raw(glasses(-162 - u + (m.drop || 0), m));
  // nose
  const ny = -u, nose = C([[42, -136 + ny], [60, -137 + ny], [72, -124 + ny], [67, -109 + ny], [49, -104 + ny], [32, -109 + ny], [28, -122 + ny]]);
  F.raw(cel(nose, { fill: mix(SKIN, '#F58A6A', m.redNose ? .75 : .3), shade: '#D2553A', shadeOp: .6, sx: 7, sy: 8, blur: 5, w: 4.8, over: shine(44, -126 + ny, 8, 5, -14) }));
  F.raw([[-92, -112], [-78, -100], [-94, -92], [-62, -92], [-76, -82], [112, -106], [104, -96]].map(([x, y]) => dab(ellipse(x, y - u, 3.6, 3), '#C96F3E', .85)).join(''));
  // fringe
  const fr = C(wet ? [[-112, -176, 's'], [-138, -208], [-144, -262], [-108, -326], [-14, -358], [80, -342], [134, -284], [146, -206], [134, -128, 'c'], [116, -190], [102, -236], [84, -252], [64, -214, 'c'], [48, -262], [14, -286], [-22, -306, 's'], [-34, -282], [-42, -232, 'c'], [-66, -272], [-84, -262], [-98, -196, 'c']] : [[-112, -176, 's'], [-138, -208], [-144, -262], [-108, -326], [-14, -358], [80, -342], [134, -284], [146, -206], [130, -140, 's'], [118, -196], [102, -240], [62, -266], [14, -286], [-26, -314, 's'], [-44, -290], [-76, -266], [-102, -232]]);
  F.part(fr, { ...hair, over: line([[-118, -240], [-94, -280], [-52, -308]], 9, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[24, -304], [82, -284], [118, -228]], 7, { color: HAIR_G, opacity: .7, taper: [.1, .1] }) + line([[-26, -314], [-32, -330], [-28, -346]], 4.5, { color: HAIR_S, opacity: .8, taper: [.8, .05], peak: .1 }) });
  if (hatOn && hy > -350) { const id = uid('hs'); F.raw(`<clipPath id="${id}"><path d="${fr}"/></clipPath><g clip-path="url(#${id})">${soft(`<path d="M-60-346L20-318L96-312L120-356Z" fill="${HAIR_S}" opacity=".75"/>`, 7)}</g>`); }
  const B = (p, bw, t) => F.raw(line(p.map(q => [q[0], q[1] - (m.brows ? 0 : u) + (m.browUp || 0)]), bw, { color: BROW, taper: t, peak: .4 })), [bn, bf] = m.brows || [N.idle, N.idleF];
  B(bn, m.mood2 ? 18 : 15, [.4, .65]); B(bf, 14, [.6, .4]);
  if (hatOn) F.sub(hat({ droop: m.droop || 0 }), { x: hx, y: hy, rot: hr, s: .82 });
  if (m.sweat) F.raw(tearDrop(-140, -206, 1, 10), tearDrop(150, -250, .8, -20));
  return F;
}
export const tearDrop = (x, y, s = 1, rot = 0) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">` + cel(C([[2, -34, 's'], [19, 0], [12, 24], [-10, 25], [-19, 2]]), { fill: '#A9E4F7', shade: '#3E9CCB', glow: '#fff', sx: 5, sy: 6, blur: 3, w: 4.6, over: shine(-7, 6, 4, 7, 10) }) + `</g>`;

// m.water 0..1 fills both lenses with sea water, m.fish = { x, y, rot, s, bend } swims in the near one
export function glasses(gy, m = {}) {
  const lens = m.water ? [[-28, gy - 6, 60, 64, -3], [80, gy - 5, 47, 59, 3]] : [[-28, gy, 55, 57, -3], [76, gy, 43, 54, 3]];
  const ring = ([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" `, temple = `M-82 ${gy - 8}Q-94 ${gy - 13 - (m.drop || 0) * .5} -110 ${gy - 10 - (m.drop || 0)}`, bridge = '';
  let s = `<path d="${temple}" fill="none" stroke="${INK}" stroke-width="${sw(9)}" stroke-linecap="round"/><path d="${temple}" fill="none" stroke="${GOLD}" stroke-width="4.4" stroke-linecap="round"/>`;
  if (m.water) for (const [i, L] of lens.entries()) {
    const [x, y, rx, ry] = L, id = uid('ln'), lv = y - ry + 2 * ry * (1 - m.water), t = (m.tideTilt || 0) * (i ? 1 : -1), surf = `M${x - rx - 6} ${lv - t}Q${x - rx / 2} ${lv - 9 - t / 2} ${x} ${lv}T${x + rx + 6} ${lv + t}`;
    s += `<clipPath id="${id}">${ring(L)}/></clipPath><g clip-path="url(#${id})"><path d="${surf}V${y + ry + 9}H${x - rx - 6}Z" fill="#4CD2E6" opacity=".5"/>` + soft(`<path d="M${x - rx} ${y + ry * .5}Q${x} ${y + ry * .9} ${x + rx} ${y + ry * .3}V${y + ry + 10}H${x - rx}Z" fill="#1673B4" opacity=".7"/>`, 7) + `<path d="${surf}" fill="none" stroke="#F2FDFF" stroke-width="7"/>` +
      (i ? [[x + 12, y + 18, 6], [x + 20, y - 2, 4], [x - 14, y + 30, 4.5]] : [[x - 34, y - 4, 5], [x - 26, y - 20, 3.4]]).map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#CDF4FB" fill-opacity=".5" stroke="#fff" stroke-width="2.6"/>`).join('') + (!i && m.fish ? lensFish(x + (m.fish.x || 0), y + 24 + (m.fish.y || 0), m.fish.rot || 0, m.fish.s || 1, m.fish.bend || 0) : '') + `</g>`;
  }
  s += lens.map(l => ring(l) + `fill="none" stroke="${INK}" stroke-width="${sw(9.5)}"/>`).join('') + lens.map(l => ring(l) + `fill="none" stroke="${GOLD}" stroke-width="5"/>`).join('') + [[-70, 0], [46, 4]].map(([x, k]) => line([[x + 2, gy + 14], [x + 9, gy + 29], [x + 22, gy + 39 - k]], 6, { color: '#fff', taper: [.3, .3] })).join('');
  return m.tilt ? `<g transform="rotate(${m.tilt} 40 ${gy})">${s}</g>` : s;
}
