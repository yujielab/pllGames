// Minnow's one and only head, for every picture of her: an egg, two big round lenses that ARE her eyes, a button nose in front of the bridge, three fat tufts, a gap between the teeth.
// 3/4 view, facing RIGHT. Chin at (0, 0), up is negative y, hair top about -350, hat peak about -452. The view for the room (turned further) is duelhead.mjs, built from the same parts.
//   minnowHead(mood, extra)   mood = key of MOODS or an object; extra overrides single values. Switches: look [x, y] -1..1, near / far { lid, lidRot, under, shut, look, pw }, shut 'joy' | 'blink' | 'pain',
//   mouth (key of MOUTHS), jaw (drop), lift (cheeks up), brows, drop (glasses slide down), tilt (glasses askew), swing / fly (hair), lock (tufts), hat [x, y, rot] | null, droop, wet, water, fish, blush, puff, sweat
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, soft, uid, tube, mix, sw } from './ink.mjs';
import { SKIN, SKIN_S, SKIN_G, CREASE, BLUSH, HAIR, HAIR_S, HAIR_G, BROW, hat, tearDrop } from './minnow.mjs';
export { hat, tearDrop };
export const GOLD = '#FFC22E', GOLD_S = '#E08A14', GOLD_G = '#FFF0A8', WHITE = '#FFFEFA', MOUTH = '#6B1D2E', DEEP = '#3A0D1C', TNG = '#F0656A', TNG_S = '#C23A57', TEETH = '#FFFEF9', FRECK = '#C4622F';
export const skin = (o = {}) => ({ fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 6, sy: 8, blur: 5, w: 5, ...o });
export const hairOf = wet => ({ fill: wet ? '#8E4220' : HAIR, shade: HAIR_S, shadeOp: .72, glow: HAIR_G, glowOp: .6, sx: 12, sy: 13, lx: 9, ly: 10, blur: 7, w: 5.5 });

// ---------- a lens with its eye. rim = gold band with ink outside (as heavy as the face) and a thin line inside
export const RIM = 8.5;
export function lens(cx, cy, rx, ry, rot = 0, { look = [0, 0], lid = 0, lidRot = 0, under = 0, shut = null, side = -1, pw = .8, ph = .98, cross = 0, water = 0, tide = 0, fish = '', big = 1, loupe = 0, up = 0, skinTone = SKIN } = {}) {   // up = the eye sits higher in the lens
  const id = uid('ln'), e = `rx="${rx}" ry="${ry}"`, px = look[0] * rx * .46, py = look[1] * ry * .4 - up, prx = Math.min(rx, 60) * pw * .5 * Math.min(1, .55 + rx / 130), pry = ry * ph * .5;
  let s = '';
  if (shut) {
    // no eyeball, no lid: the skin goes on behind the glass, one thick arc of ink closes the eye
    s += `<ellipse ${e} fill="${skinTone}"/>` + soft(`<path d="M${-rx * 1.1} ${ry * .35}Q0 ${ry * 1.15} ${rx * 1.1} ${ry * .35}V${ry * 1.4}H${-rx * 1.1}Z" fill="${SKIN_S}" opacity=".5"/>`, 7);
    const k = rx / 62, m = ry / 62, v = p => p.map(([x, y]) => [x * k, y * m - up]);
    s += shut === 'joy' ? line(v([[-41, 20], [-27, -12], [0, -25], [27, -12], [41, 20]]), 15, { taper: [.55, .55], peak: .5 })
      : shut === 'pain' ? line(v([[side * 36, -30], [side * 6, -14], [-side * 30, 5]]), 15, { taper: [.45, 1], peak: .9 }) + line(v([[-side * 30, 5], [side * 6, 18], [side * 36, 32]]), 15, { taper: [1, .45], peak: .1 })
      : line(v([[-42, 2], [-24, 20], [0, 26], [24, 20], [42, 2]]), 15, { taper: [.55, .55], peak: .5 });
    s += line([[rx * .28, -ry * .7], [rx * .02, -ry * .46], [-rx * .1, -ry * .3]].map(([x, y]) => [x + rx * .34, y + ry * .1]), 8, { color: '#fff', taper: [.4, .4], opacity: .95 }) + line([[rx * .74, -ry * .38], [rx * .62, -ry * .26], [rx * .54, -ry * .14]], 6, { color: '#fff', taper: [.4, .4], opacity: .95 });
  } else {
    s += `<ellipse ${e} fill="${WHITE}"/>` + soft(`<path d="M${-rx * 1.2} ${-ry * 1.3}H${rx * 1.2}V${-ry * .62}Q0 ${-ry * .86} ${-rx * 1.2} ${-ry * .62}Z" fill="#8FB0E6" opacity=".6"/><path d="M${rx * .55} ${ry * 1.1}Q${rx * 1.02} ${ry * .3} ${rx * .9} ${-ry * .4}L${rx * 1.4} 0L${rx} ${ry * 1.2}Z" fill="#9DB8E8" opacity=".5"/>`, 6);
    s += `<g transform="translate(${px} ${py + ry * .03})"><ellipse rx="${prx}" ry="${pry}" fill="${INK}"/><ellipse cx="${-prx * .28}" cy="${-pry * .42}" rx="${prx * .36}" ry="${pry * .3}" transform="rotate(-14)" fill="#fff"/></g>`;
    if (lid) { const y = -ry + 2 * ry * lid; s += `<g transform="rotate(${lidRot})"><path d="M${-rx * 1.5} ${-ry * 2}H${rx * 1.5}V${y}Q0 ${y + ry * .14} ${-rx * 1.5} ${y}Z" fill="${mix(skinTone, SKIN_S, .16)}"/><path d="M${-rx * 1.5} ${y}Q0 ${y + ry * .14} ${rx * 1.5} ${y}" fill="none" stroke="${INK}" stroke-width="${sw(10)}"/></g>`; }
    if (under) { const y = ry - 2 * ry * under; s += `<path d="M${-rx * 1.5} ${ry * 2}H${rx * 1.5}V${y + ry * .2}Q0 ${y - ry * .22} ${-rx * 1.5} ${y + ry * .2}Z" fill="${skinTone}"/><path d="M${-rx * 1.5} ${y + ry * .2}Q0 ${y - ry * .22} ${rx * 1.5} ${y + ry * .2}" fill="none" stroke="${INK}" stroke-width="${sw(6)}"/>`; }
  }
  if (water) {
    const lv = ry - 2 * ry * water, surf = `M${-rx - 6} ${lv - tide}Q${-rx / 2} ${lv - 9 - tide / 2} 0 ${lv}T${rx + 6} ${lv + tide}`;
    if (loupe && !shut) { const q = uid('lp'); s += `<clipPath id="${q}"><path d="${surf}V${ry + 9}H${-rx - 6}Z"/></clipPath><g clip-path="url(#${q})"><ellipse ${e} fill="${WHITE}"/><g transform="translate(${px + 3} ${py + ry * .1}) scale(${loupe})"><ellipse rx="${prx}" ry="${pry}" fill="${INK}"/></g></g>`; }   // what is under water looks bigger
    s += `<path d="${surf}V${ry + 9}H${-rx - 6}Z" fill="#3FC9E2" opacity="${loupe ? .5 : .62}"/>` + soft(`<path d="M${-rx} ${ry * .45}Q0 ${ry * .9} ${rx} ${ry * .3}V${ry + 10}H${-rx}Z" fill="#1673B4" opacity=".65"/>`, 7) + `<path d="${surf}" fill="none" stroke="#F2FDFF" stroke-width="7"/>` +
      (side < 0 ? [[-34, 6, 5], [-27, -8, 3.6]] : [[14, 20, 6], [21, 2, 4], [-12, 32, 4.5]]).map(([a, b, r]) => `<circle cx="${a}" cy="${b}" r="${r}" fill="#CDF4FB" fill-opacity=".5" stroke="#fff" stroke-width="2.6"/>`).join('') + fish;
  }
  const ring = (r, c, w, more = '') => `<ellipse rx="${rx + r}" ry="${ry + r}" fill="none" stroke="${c}" stroke-width="${w}"${more}/>`, a = Math.PI, arc = (r, a0, a1) => Array.from({ length: 13 }, (_, i) => { const q = a0 + (a1 - a0) * i / 12; return [(rx + r) * Math.cos(q), (ry + r) * Math.sin(q)]; });
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><ellipse ${e}/></clipPath><g clip-path="url(#${id})">${s}</g>` + ring(sw(1.4), INK, RIM + sw(8.6)) + ring(0, GOLD, RIM) +
    `<path d="${C(arc(0, -.12 * a, .62 * a), false)}" fill="none" stroke="${GOLD_S}" stroke-width="${RIM * .5}" stroke-linecap="round" opacity=".75"/><path d="${C(arc(0, 1.02 * a, 1.5 * a), false)}" fill="none" stroke="${GOLD_G}" stroke-width="${RIM * .5}" stroke-linecap="round"/></g>`;
}
export const temple = (d) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${RIM + sw(9)}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GOLD}" stroke-width="${RIM}" stroke-linecap="round"/><path d="${d}" fill="none" stroke="${GOLD_G}" stroke-width="${RIM * .35}" stroke-linecap="round" transform="translate(0 -1.6)"/>`;
export const button = (x, y, rx, ry, rot = -8, red = .34) => cel(C([[x - rx * .35, y - ry], [x + rx * .45, y - ry * .98], [x + rx, y - ry * .25], [x + rx * .78, y + ry * .66], [x + rx * .1, y + ry], [x - rx * .72, y + ry * .74], [x - rx, y - ry * .12]]), { fill: mix(SKIN, '#F5805E', red), shade: '#D2553A', shadeOp: .6, sx: 7, sy: 8, blur: 5, w: 5, over: shine(x - rx * .28, y - ry * .38, rx * .32, ry * .24, -14) });
export const freckles = l => l.map(([x, y]) => dab(ellipse(x, y, 4.6, 4), FRECK, .9)).join('');

// ---------- mouths. j = jaw drop. The gap between the two front teeth is her trademark.
const corner = (a, b) => line(a, 6.5, { taper: [.2, .5] }) + line(b, 6.5, { taper: [.2, .3] });
// notch between the two front teeth with round corners; open = the teeth end there and the dark mouth begins, else the lower row closes it
const gap = (x, y0, y1, w = 13, lean = 0, open = 1) => { const r = open ? 7 : 3, L = x - w / 2, R = x + w / 2, side = (X, d) => `M${X + d * -1.5} ${y0}Q${X} ${(y0 + y1) / 2} ${X + lean} ${y1 - r}Q${X + lean} ${y1 + 1} ${X + lean + d * r} ${y1 + 1.5}`;
  return `<path d="M${L + 1.5} ${y0}Q${L} ${(y0 + y1) / 2} ${L + lean} ${y1 - r}Q${L + lean} ${y1 + 1} ${L + lean - r} ${y1 + 3.5}H${R + lean + r}Q${R + lean} ${y1 + 1} ${R + lean} ${y1 - r}Q${R} ${(y0 + y1) / 2} ${R - 1.5} ${y0}Z" fill="${MOUTH}"/><path d="${side(L, -1)}${side(R, 1)}" fill="none" stroke="${INK}" stroke-width="${sw(3.4)}" stroke-linecap="round"/>`; };
const tongue = (pts, mid) => cel(C(pts), { fill: TNG, shade: TNG_S, w: 0, sx: 5, sy: 6, blur: 4, over: mid ? line(mid, 4.5, { color: TNG_S }) : '' });
export const MOUTHS = {
  smile(j) {
    const m = C([[-54, -90, 'c'], [-14, -76], [40, -77], [98, -104, 'c'], [98, -66], [70, -32 + j], [26, -17 + j], [-22, -36 + j * .6]]);
    return cel(m, { fill: MOUTH, w: 6, detail: dab(ellipse(34, -10 + j, 40, 23), TNG) + dab(C([[-66, -102, 'c'], [-14, -84], [40, -86], [112, -122, 'c'], [104, -78], [58, -50], [2, -48], [-34, -60]]), TEETH) + gap(28, -82, -49) + line([[-52, -76], [-34, -60], [2, -48], [58, -50], [104, -78]], 4, { taper: [.5, .5] }) }) + corner([[-68, -98], [-62, -88], [-50, -85]], [[88, -114], [101, -110], [109, -99]]);
  },
  laugh(j) {
    const m = C([[-66, -100, 'c'], [-14, -86], [44, -89], [108, -118, 'c'], [112, -62], [88, -20 + j * .8], [36, -8 + j], [-24, -20 + j * .9], [-60, -56 + j * .3]]);
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="24" cy="-40" rx="62" ry="20" fill="${DEEP}" opacity=".8"/>`, 8) + tongue([[-34, 24 + j], [-18, -22 + j * .8], [10, -36 + j * .8], [32, -30 + j * .8], [58, -40 + j * .8], [88, -24 + j * .75], [90, 34 + j]], [[32, -28 + j * .8], [32, -14 + j * .85], [28, -2 + j]]) +
      dab(C([[-78, -114, 'c'], [-14, -94], [44, -98], [122, -136, 'c'], [116, -86], [64, -58], [-4, -55], [-48, -72]]), TEETH) + gap(30, -92, -56, 15) + line([[-66, -90], [-48, -72], [-4, -55], [64, -58], [116, -86]], 4, { taper: [.6, .6] }) }) + corner([[-78, -108], [-72, -97], [-59, -94]], [[98, -130], [112, -125], [119, -111]]);
  },
  tongue(j) {        // working hard: closed mouth, tip of the tongue in the corner
    return cel(C([[42, -50], [60, -57], [80, -70], [95, -50], [90, -20], [66, -9], [45, -27]]), { fill: '#F5757A', shade: '#B52F45', sx: 4, sy: 5, blur: 3, w: 5, over: line([[64, -52], [71, -38], [68, -25]], 3.4, { color: '#B52F45' }) }) + line([[-38, -60], [2, -47], [50, -54], [96, -84]], 8.5, { taper: [.35, .45] }) + corner([[-46, -71], [-41, -60], [-32, -56]], [[86, -96], [99, -88], [102, -76]]);
  },
  tongueUp(j) {      // the same, the tongue curls up while she follows the patty
    return cel(C([[46, -57], [62, -63], [78, -72], [92, -92], [109, -90], [109, -62], [91, -37], [64, -31], [48, -41]]), { fill: '#F5757A', shade: '#B52F45', sx: 4, sy: 5, blur: 3, w: 5, over: line([[62, -51], [80, -54], [96, -74]], 3.4, { color: '#B52F45' }) }) + line([[-38, -62], [4, -48], [48, -54], [82, -74]], 8.5, { taper: [.35, .45] }) + corner([[-46, -75], [-42, -63], [-32, -58]], [[64, -82], [76, -82], [83, -75]]);
  },
  snigger(j) { return line([[-50, -86], [-14, -58], [40, -57], [92, -98]], 9.5, { taper: [.45, .45] }) + corner([[-64, -94], [-56, -83], [-43, -82]], [[82, -108], [96, -103], [103, -91]]) + line([[10, -36], [24, -32], [38, -38]], 4.4, { color: CREASE, taper: [.1, .1] }); },
  grit(j) {
    const m = C([[-54, -92, 's'], [-4, -82], [48, -84], [100, -104, 's'], [106, -64], [84, -28], [30, -20], [-24, -27], [-54, -54]]);
    return cel(m, { fill: TEETH, w: 6, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4 }) + gap(30, -84, -57, 12, 0, 0) + line([[-54, -64], [0, -55], [52, -56], [104, -74]], 5, { taper: [.6, .6] }) + corner([[-66, -101], [-61, -88], [-50, -83]], [[92, -115], [106, -110], [113, -95]]);
  },
  wobble(j) {        // panic: a wavy band of teeth
    const t = [[-54, -84, 's'], [-28, -97], [-4, -82], [20, -95], [44, -80], [70, -94], [102, -94, 's']], b = [[106, -56], [86, -31], [60, -43], [36, -24], [12, -38], [-14, -22], [-38, -36], [-58, -54]];
    return cel(C([...t, ...b]), { fill: TEETH, w: 6, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4 }) + gap(24, -92, -68, 11, 0, 0) + line([[-54, -67], [-30, -74], [-4, -57], [20, -69], [46, -54], [72, -68], [104, -70]], 5, { taper: [.6, .6] });
  },
  yell(j) {          // furious or calling: wide trumpet
    const m = C([[-62, -58, 's'], [-52, -97], [-10, -110], [44, -112], [94, -124], [112, -94, 's'], [106, -46], [76, -12 + j * .8], [24, -5 + j], [-28, -19 + j * .8]]);
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="26" cy="-50" rx="52" ry="18" fill="${DEEP}" opacity=".8"/>`, 7) + tongue([[-30, 24 + j], [-12, -24 + j * .8], [14, -36 + j * .8], [36, -31 + j * .8], [66, -39 + j * .8], [90, 24 + j]]) + dab(C([[-80, -62, 'c'], [-64, -118], [44, -132], [130, -138, 'c'], [126, -84, 'c'], [94, -84], [44, -76], [-10, -72], [-46, -56]]), TEETH) + gap(34, -118, -75, 15) + line([[-64, -50], [-46, -58], [-10, -72], [44, -76], [94, -85], [118, -88]], 4, { taper: [.6, .6] }) });
  },
  hoot(j) { return cel(C([[8, -92], [36, -96], [62, -78], [64, -42], [40, -18], [12, -20], [-6, -46], [-8, -76]]), { fill: MOUTH, w: 6, detail: dab(ellipse(29, -17, 25, 17), TNG) + dab(ellipse(28, -97, 42, 15), TEETH) + gap(29, -96, -82, 9) }); },
  sulk(j) { return line([[-34, -44], [2, -64], [42, -68], [90, -56]], 9, { taper: [.45, .45] }) + corner([[-47, -47], [-37, -42], [-32, -32]], [[86, -65], [99, -56], [101, -43]]) + cel(C([[2, -46], [26, -55], [52, -51], [58, -37], [30, -28], [6, -33]]), { fill: '#F39A84', shade: '#C95A4C', sx: 3, sy: 4, blur: 3, w: 4 }); },
  clench(j) {
    const m = C([[-42, -84, 'c'], [6, -65], [56, -69], [108, -112, 'c'], [112, -72], [84, -31], [32, -20], [-16, -38]]);
    return cel(m, { fill: TEETH, w: 6, shade: '#C9BFD0', shadeOp: .7, sx: 3, sy: 6, blur: 4 }) + gap(34, -68, -48, 11, 0, 0) + line([[-34, -68], [14, -46], [60, -50], [110, -86]], 4.4, { taper: [.6, .5] }) + corner([[-56, -92], [-51, -81], [-40, -77]], [[98, -123], [111, -118], [118, -105]]);
  },
  bleh(j) {          // tongue right out at you
    const m = C([[-54, -92, 'c'], [-14, -76], [40, -77], [98, -104, 'c'], [98, -64], [70, -32], [26, -17], [-22, -34]]), t = [[14, -52], [-14, -46, 's'], [-24, -28], [-22, 8], [-10, 44], [18, 60], [46, 48], [54, 14], [50, -22], [46, -40], [40, -50, 's']];
    return cel(m, { fill: MOUTH, w: 6, detail: dab(C([[-66, -102, 'c'], [-14, -84], [40, -86], [112, -122, 'c'], [104, -78], [58, -50], [2, -48], [-34, -60]]), TEETH) + gap(28, -82, -49) + line([[-52, -76], [-34, -60], [2, -48], [58, -50], [104, -78]], 4, { taper: [.5, .5] }) }) + corner([[-68, -98], [-62, -88], [-50, -85]], [[88, -114], [101, -110], [109, -99]]) +
      cel(C(t), { fill: '#FF7D86', shade: '#C23A57', glow: '#FFC0C0', sx: 7, sy: 9, blur: 5, w: 5.5, ink: C(t.slice(1, -1), false), over: line([[14, -40], [14, -8], [16, 24]], 5.5, { color: '#C23A57', taper: [.7, .1] }) + shine(-8, 18, 6, 11, 20) });
  },
  pipe(j) {          // round little hole, the fingers go in here; draw the hand over it
    return cel(C([[0, -62], [22, -72], [46, -66], [56, -44], [44, -22], [20, -16], [-2, -26], [-10, -44]]), { fill: MOUTH, w: 6, detail: dab(ellipse(24, -72, 34, 12), TEETH) });
  },
  ajar(j) {          // the jaw hangs, nobody is at home
    const m = C([[-26, -66, 's'], [4, -74], [44, -76], [82, -78, 's'], [84, -52], [62, -27 + j], [22, -20 + j], [-14, -32 + j]]);
    return cel(m, { fill: MOUTH, w: 6, detail: dab(ellipse(32, -18 + j, 34, 14), TNG) + dab(C([[-40, -72, 'c'], [4, -84], [44, -86], [98, -88, 'c'], [92, -62], [44, -58], [4, -56], [-26, -56]]), TEETH) + gap(30, -82, -57, 12) + line([[-26, -55], [4, -56], [44, -58], [88, -62]], 4, { taper: [.6, .6] }) });
  },
  hold(j) {          // cheeks full of air, lips pressed together so that nothing gets out
    return cel(C([[-2, -60], [14, -72], [30, -63], [46, -73], [62, -60], [63, -40], [46, -29], [30, -37], [14, -28], [-3, -40]]), { fill: '#F39A84', shade: '#C95A4C', sx: 3, sy: 4, blur: 3, w: 5 }) + line([[6, -50], [20, -54], [30, -48], [42, -54], [56, -50]], 7, { taper: [.4, .4] });
  },
  spout(j) {         // lips pushed out into a little pipe; SPOUT = where the water comes out
    return cel(C([[12, -54], [18, -72], [40, -84], [66, -80], [80, -62], [78, -44], [62, -28], [36, -26], [16, -38]]), { ...skin({ fill: '#F59C84', shade: '#C9553F', sx: 5, sy: 6, blur: 4, w: 5.5 }), over: shine(44, -72, 9, 4.5, -8, .8) + line([[14, -54], [30, -50], [48, -53]], 5, { taper: [.2, .5] }) }) + cel(ellipse(66, -54, 9.5, 12), { fill: MOUTH, w: 5 });
  },
  hic(j) {           // small round hole, the hiccup has just come out
    return cel(C([[4, -60], [20, -80], [44, -80], [60, -62], [56, -36], [36, -20], [14, -26], [0, -42]]), { fill: MOUTH, w: 6, detail: dab(ellipse(34, -20, 22, 13), TNG) + dab(ellipse(30, -84, 36, 14), TEETH) + gap(31, -84, -70, 9) }) + line([[-14, -74], [-9, -60], [-12, -46]], 5, { color: CREASE, taper: [.2, .2] }) + line([[76, -78], [73, -64], [76, -50]], 4.6, { color: CREASE, taper: [.2, .2] });
  },
  oo(j) {            // where has it gone?
    return cel(C([[10, -58], [24, -70], [42, -69], [54, -55], [50, -36], [34, -26], [16, -32], [8, -45]]), { fill: MOUTH, w: 6, detail: dab(ellipse(33, -28, 17, 9), TNG) }) + line([[14, -10], [28, -6], [42, -10]], 4.4, { color: CREASE, taper: [.1, .1] });
  },
  gale(j) {          // the wind has got into it: lips and cheek flap towards the ear, the tongue as well
    const m = C([[96, -84], [104, -56], [82, -24 + j], [34, -12 + j], [-14, -20 + j], [-52, -14 + j * .7], [-78, -34], [-104, -30], [-94, -56], [-106, -78], [-74, -82], [-50, -98], [-10, -88], [30, -100], [66, -94]]);
    return cel(m, { fill: MOUTH, w: 6, detail: soft(`<ellipse cx="10" cy="-48" rx="62" ry="18" fill="${DEEP}" opacity=".8"/>`, 7) + dab(C([[116, -98, 'c'], [66, -112], [30, -116], [-10, -104], [-50, -114], [-84, -98], [-70, -76], [-46, -72], [-8, -66], [30, -72], [70, -68], [108, -72]]), TEETH) + gap(32, -104, -71, 14) + line([[108, -72], [70, -68], [30, -72], [-8, -66], [-46, -72], [-72, -77]], 4, { taper: [.6, .6] }) + dab(C([[70, 2 + j], [48, -26 + j], [6, -32 + j], [-34, -26 + j], [-60, -10 + j], [-20, 12 + j]]), TNG) }) +
      line([[-116, -104], [-122, -92], [-118, -80]], 5, { color: CREASE, taper: [.2, .2] });
  },
  smirk(j) { return line([[-34, -68], [8, -48], [54, -54], [100, -92]], 9.5, { taper: [.35, .45] }) + corner([[-47, -77], [-42, -66], [-32, -63]], [[89, -103], [102, -97], [106, -85]]); },
};

const N = { idle: [[-74, -262], [-34, -286], [12, -270]], idleF: [[58, -270], [88, -286], [120, -264]] };
export const MOODS = {
  calm: { mouth: 'smile', look: [.4, 0] },
  happy: { mouth: 'laugh', jaw: 16, shut: 'joy', lift: 6, brows: [[[-88, -274], [-42, -300], [6, -282]], [[54, -284], [86, -300], [120, -274]]] },
  focus: { mouth: 'tongue', look: [.5, .5], drop: 6, brows: [[[-80, -262], [-32, -272], [14, -246]], [[52, -248], [84, -262], [114, -248]]] },
  laugh: { mouth: 'laugh', jaw: 34, shut: 'joy', lift: 12, drop: 8, blush: .8, brows: [[[-92, -280], [-46, -308], [6, -292]], [[52, -294], [86, -310], [122, -282]]] },
  laugh2: { mouth: 'laugh', jaw: 20, lift: 6, drop: 18, tilt: 4, look: [0, .1], near: { under: .2 }, far: { under: .2 }, blush: .8, brows: [[[-88, -270], [-42, -296], [4, -282]], [[54, -284], [86, -300], [120, -274]]] },
  snigger: { mouth: 'snigger', shut: 'joy', lift: 6, blush: .85, puff: 1, brows: [[[-88, -270], [-42, -296], [6, -280]], [[54, -282], [86, -298], [120, -270]]] },
  peek: { mouth: 'snigger', lift: 5, blush: .85, puff: 1, look: [-.4, .1], near: { under: .16 }, far: { shut: 'joy' }, drop: 8, brows: [[[-88, -276], [-42, -306], [8, -294]], [[54, -276], [86, -292], [120, -264]]] },
  angry: { mouth: 'yell', jaw: 26, look: [.12, .2], pw: .62, ph: .74, near: { lid: .2, lidRot: 17 }, far: { lid: .2, lidRot: -17 }, blush: .8, brows: [[[-92, -278], [-36, -256], [20, -214]], [[44, -216], [80, -254], [120, -270]]] },
  panic: { mouth: 'wobble', look: [0, -.05], pw: .36, ph: .4, lift: 6, big: 1.08, tilt: -6, hat: [34, -394, 20], brows: [[[-92, -268], [-50, -302], [-4, -314]], [[56, -314], [92, -306], [122, -276]]], sweat: 1 },
  ouch: { mouth: 'grit', shut: 'pain', lift: 4, brows: [[[-90, -254], [-38, -256], [12, -232]], [[50, -234], [86, -258], [120, -260]]] },
  tease: { mouth: 'bleh', look: [-.02, .12], far: { shut: 'joy' }, lift: 4, blush: .8, brows: [[[-84, -280], [-40, -308], [8, -294]], [[54, -270], [86, -286], [120, -260]]] },
  whistle: { mouth: 'pipe', look: [0, .1], far: { shut: 'joy' }, lift: 4, puff: 2, blush: .9, brows: [[[-84, -280], [-40, -308], [8, -294]], [[54, -270], [86, -286], [120, -260]]] },
  poked: { mouth: 'hold', look: [.1, -.1], near: { shut: 'pain' }, far: { pw: .5, ph: .56 }, big: 1.04, tilt: -5, puff: 2.6, blush: .95, lift: -4, brows: [[[-90, -250], [-38, -254], [12, -230]], [[56, -300], [90, -310], [122, -284]]] },
  empty: { mouth: 'oo', look: [.55, -.95], pw: .62, ph: .7, lift: 2, drop: 6, big: 1.03, brows: [[[-88, -284], [-46, -314], [2, -304]], [[54, -276], [88, -290], [120, -264]]] },
  blown: { mouth: 'gale', shut: 'pain', jaw: 8, blush: .85, brows: [[[-96, -268], [-46, -262], [10, -236]], [[48, -240], [84, -266], [118, -272]]] },
  spout: { mouth: 'spout', shut: 'blink', puff: 3, blush: .95, lift: 2, brows: [[[-84, -288], [-40, -318], [8, -306]], [[54, -306], [88, -318], [122, -290]]] },
  hic: { mouth: 'hic', look: [.02, .16], pw: .5, ph: .56, big: 1.06, lift: 2, blush: .8, brows: [[[-88, -292], [-46, -322], [2, -318]], [[56, -318], [92, -320], [122, -292]]] },
  stunned: { mouth: 'ajar', look: [-.72, .3], pw: .5, ph: .58, big: 1.05, drop: 8, tilt: 5, lock: -16, hat: [48, -330, 24], brows: [[[-90, -266], [-48, -296], [2, -304]], [[56, -304], [90, -296], [120, -268]]] },
  call: { mouth: 'yell', jaw: 20, look: [.6, -.1], lift: 6, brows: [[[-88, -274], [-42, -300], [4, -288]], [[54, -288], [86, -302], [120, -276]]] },
  cheer: { mouth: 'laugh', jaw: 30, look: [.25, -.4], lift: 8, brows: [[[-90, -280], [-44, -308], [6, -294]], [[54, -296], [88, -310], [122, -282]]] },
  sulk: { mouth: 'sulk', look: [.3, .4], near: { lid: .32, lidRot: 8 }, far: { lid: .32, lidRot: -8 }, brows: [[[-84, -244], [-34, -254], [14, -228]], [[48, -228], [82, -248], [114, -240]]] },
};

export function minnowHead(mood = 'calm', extra = {}) {
  const m = { ...(typeof mood === 'string' ? MOODS[mood] : mood), ...extra }, u = m.lift || 0, j = m.jaw || 0, wet = m.wet || 0, w = m.swing || 0, wy = m.fly || 0, F = new Fig({ contour: 3.6 }), hair = hairOf(wet);
  const [hx, hy, hr] = m.hat || [30, -334, 10], hatOn = m.hat !== null;
  // three fat tufts on the crown that no hat, and no wave, can hold down
  const l = m.lock || 0, L = a => a.map(([x, y, c]) => { const ox = -64, oy = -318, k = Math.min(1, Math.hypot(x - ox, y - oy) / 60), A = l * k * Math.PI / 180, cx = x - ox, cy = y - oy, r = [ox + cx * Math.cos(A) - cy * Math.sin(A), oy + cx * Math.sin(A) + cy * Math.cos(A)]; return c ? [...r, c] : r; });
  const tuft = (p, s) => F.part(C(L(p)), { ...hair, sx: 6, sy: 6, blur: 4, over: line(L(s), 7, { color: HAIR_G, taper: [.1, .15] }) });
  tuft([[-104, -296], [-134, -316], [-170, -312], [-202, -290, 'c'], [-196, -330], [-164, -356], [-122, -354], [-84, -328]], [[-182, -324], [-154, -338], [-124, -332]]);
  tuft([[-50, -330], [-56, -376], [-46, -416], [-16, -452, 'c'], [-2, -412], [0, -372], [-10, -330]], [[-34, -418], [-40, -386], [-38, -354]]);
  tuft([[-92, -312], [-106, -354], [-130, -384], [-176, -404, 'c'], [-126, -426], [-78, -408], [-50, -366], [-38, -322]], [[-138, -404], [-102, -392], [-78, -358]]);
  // bob, back mass: one big bell with fat flipped ends. swing pushes the ends sideways, fly lifts them
  const gl = m.gale || 0, S = a => a.map(([x, y, c]) => { const k = Math.max(0, (y + 230) / 170), r = [x + w * k * k, y - wy * k * k * (Math.abs(x) > 100 ? 1 : .5)]; return c ? [...r, c] : r; });
  const ends = wet ? [[-200, -124], [-210, -72], [-214, -20, 's'], [-186, -30], [-168, -52, 'c'], [-160, 0, 's'], [-134, -18], [-120, -50, 'c'], [-104, -18, 's'], [-82, -74, 's']] : [[-204, -124], [-216, -104], [-250, -92, 's'], [-222, -56], [-168, -38], [-112, -48], [-82, -76, 's']];
  const endsR = wet ? [[96, -66, 's'], [108, -36], [128, -10, 's'], [144, -28], [150, -60, 'c'], [168, -20, 's'], [180, -46], [178, -92]] : [[96, -70, 's'], [122, -44], [164, -46], [202, -74], [214, -104, 's'], [190, -114]];
  // in the gale everything behind the face streams away in four fat locks
  if (gl) F.part(C([[4, -354], [-80, -346], [-150, -316], [-226, -322], [-316, -350, 'c'], [-270, -292], [-206, -262], [-300, -262], [-404, -286, 'c'], [-332, -222], [-214, -196], [-300, -184], [-392, -190, 'c'], [-314, -134], [-206, -132], [-262, -110], [-322, -104, 'c'], [-236, -62], [-140, -78], [-80, -96], [60, -110], [140, -150], [160, -226], [140, -290], [56, -350]]),
    { ...hair, over: [[[-150, -290], [-214, -300], [-272, -322]], [[-186, -230], [-262, -236], [-346, -262]], [[-186, -160], [-262, -160], [-338, -174]], [[-160, -104], [-212, -92], [-268, -96]]].map((p, i) => line(p, 11 - i, { color: HAIR_G, opacity: .8, taper: [.1, .1] })).join('') });
  else F.part(C(S([[4, -354], [-88, -340], [-156, -288], [-190, -210], [-198, -150], ...ends, [-80, -110], [80, -110], ...endsR, [180, -142], [172, -206], [148, -276], [106, -328], [56, -350]])),
    { ...hair, over: line(S([[-168, -228], [-176, -176], [-174, -130]]), 13, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line(S([[-150, -160], [-154, -116], [-128, -76]]), 6, { color: HAIR_S, opacity: .8, taper: [.05, .4] }) + line(S([[-186, -104], [-206, -84], [-226, -84]]), 6, { color: HAIR_S, opacity: .7, taper: [.05, .3] }) + line(S([[156, -156], [156, -116], [136, -80]]), 6, { color: HAIR_S, opacity: .8, taper: [.05, .3] }) });
  if (m.mid) F.sub(m.mid);
  // face: an egg
  const pf = m.puff ? 5 + 4 * m.puff : 0, face = C([[-100, -262], [-112, -196], [-122 - pf * .5, -134], [-115 - pf, -78 + j * .2], [-78 - Math.max(0, pf - 9) * 1.6, -26 + j * .7], [-22, 1 + j], [28, 2 + j], [80 + Math.max(0, pf - 9) * 1.6, -18 + j * .8], [119 + pf * .6 + Math.max(0, pf - 9), -60 + j * .4], [132 + pf, -108], [124, -160], [114, -206], [110, -258], [72, -314], [0, -328], [-66, -312]]);
  F.part(face, { ...skin({ sx: 17, sy: 15, blur: 12, w: 5.5, shadeOp: .5 }), over: soft(`<ellipse cx="${-82 - pf * .5}" cy="${-82 - u}" rx="${30 + pf}" ry="${21 + pf * .7}" fill="${BLUSH}" opacity="${m.blush || .5}"/><ellipse cx="116" cy="${-88 - u}" rx="17" ry="20" fill="${BLUSH}" opacity="${m.blush || .5}"/>`, 8) });
  // ear
  const ear = [[-108, -178], [-124, -200], [-150, -197], [-162, -168], [-150, -138], [-130, -124], [-114, -130]];
  F.part(C(ear), { ...skin({ sx: 0, sy: 7, blur: 4, shadeOp: .4 }), ink: C(ear, false), over: line([[-119, -166], [-133, -182], [-147, -170], [-141, -150], [-130, -157]], 4.4, { color: CREASE }) });
  F.raw(soft(dab('M-106-208L-120-192L-121-176L-102-156L-94-202Z', SKIN), 1.6));
  F.raw(freckles([[-94, -96 - u], [-76, -82 - u], [-97, -72 - u * .6], [119, -106 - u], [112, -92 - u], [123, -82 - u]]));
  if (m.puff >= 2) F.raw(line([[-27, -98 - u], [-13, -78], [-13, -50], [-30, -27]], 5, { color: CREASE, taper: [.15, .15] }), line([[84, -96 - u], [73, -76], [74, -50], [88, -30]], 5, { color: CREASE, taper: [.15, .15] }), shine(-84, -86 - u, 11, 7, -30, .75), shine(108, -78 - u, 6, 5, -20, .6));   // cheeks like balloons
  F.raw(`<g transform="translate(${1 + (m.mx || 0)} ${4 - u}) scale(.91 .98)">${MOUTHS[m.mouth](j)}</g>`);
  if (!['snigger', 'laugh', 'yell', 'bleh'].includes(m.mouth)) F.raw(line([[14, -8 + j], [29, -4 + j], [43, -8 + j]], 4.4, { color: CREASE, taper: [.1, .1] }));
  // glasses with the eyes in them; drop = further down the nose, tilt = askew
  const gy = -172 - u + (m.drop || 0), b = m.big || 1, eye = (side, o = {}) => ({ look: m.look, lid: m.lid, under: m.under, shut: m.shut, pw: m.pw, ph: m.ph, side, water: m.water, ...o, tide: (m.tideTilt || 0) * -side });
  const G = temple(`M-98 ${gy - 8}Q-114 ${gy - 14 - (m.drop || 0) * .5} -126 ${gy - 10 - (m.drop || 0)}`) + lens(81, gy + 1, 49 * b, 59 * b, 3, eye(1, m.far)) + lens(-36, gy, 63 * b, 64 * b, -3, { ...eye(-1, m.near), fish: m.fish && (m.near?.water ?? m.water) ? lensFish(m.fish.x || 0, 20 + (m.fish.y || 0), m.fish.rot || 0, (m.fish.s || 1) * 1.1, m.fish.bend || 0) : '' });
  F.raw(m.tilt ? `<g transform="rotate(${m.tilt} 30 ${gy})">${G}</g>` : G);
  F.raw(button(35, -126 - u + (m.drop || 0) * .25, 24, 20, -8, m.redNose ? .75 : .34));
  // fringe: parted, two fat locks to the right, one to the left
  const fr = C(wet ? [[-122, -176, 's'], [-150, -212], [-152, -270], [-112, -332], [-14, -362], [84, -346], [142, -288], [154, -206], [144, -120, 'c'], [122, -190], [106, -240], [88, -258], [66, -212, 'c'], [48, -266], [14, -290], [-22, -310, 's'], [-36, -286], [-44, -230, 'c'], [-70, -278], [-88, -268], [-106, -194, 'c']]
    : [[-122, -170, 's'], [-150, -208], [-152, -268], [-112, -332], [-14, -362], [84, -346], [142, -288], [156, -212], [142, -132, 's'], [126, -196], [106, -244, 's'], [92, -250], [66, -246, 's'], [40, -272], [8, -292], [-24, -318, 's'], [-44, -292], [-78, -268], [-104, -230]]);
  F.part(fr, { ...hair, over: line([[-126, -240], [-102, -286], [-58, -316]], 11, { color: HAIR_G, opacity: .8, taper: [.1, .1] }) + line([[30, -308], [92, -286], [130, -228]], 9, { color: HAIR_G, opacity: .7, taper: [.1, .1] }) + line([[-24, -318], [-32, -334], [-28, -350]], 5, { color: HAIR_S, opacity: .8, taper: [.8, .05], peak: .1 }) });
  if (!hatOn) F.raw(line([[28, -347], [62, -341], [94, -326]], 9, { color: '#fff', taper: [.3, .3], opacity: .9 }), line([[-120, -296], [-98, -320], [-72, -334]], 8, { color: '#fff', taper: [.3, .3], opacity: .85 }));   // bare and wet: it shines
  if (hatOn && hy > -350) { const id = uid('hs'); F.raw(`<clipPath id="${id}"><path d="${fr}"/></clipPath><g clip-path="url(#${id})">${soft(`<path d="M-56-350L24-316L108-314L130-360Z" fill="${HAIR_S}" opacity=".75"/>`, 7)}</g>`); }
  const B = (p, bw, t) => F.raw(line(p.map(q => [q[0], q[1] - (m.brows ? 0 : u) + (m.browUp || 0)]), bw, { color: BROW, taper: t, peak: .4 })), [bn, bf] = m.brows || [N.idle, N.idleF];
  B(bn, 19, [.45, .7]); B(bf, 17, [.65, .45]);
  if (hatOn) F.sub(hat({ droop: m.droop || 0 }), { x: hx, y: hy, rot: hr, s: .88 });
  if (gl) F.raw([[104, -152, 13], [90, -138, 10], [118, -134, 9], [76, -344, 11], [92, -336, 8]].map(([x, y, r]) => `<circle cx="${x + 2}" cy="${y + 6}" r="${r}" fill="#86CFE0"/><circle cx="${x}" cy="${y}" r="${r}" fill="#FFFDF6"/>`).join(''));   // foam that has stuck
  if (m.sweat) F.raw(tearDrop(-152, -214, 1, 10), tearDrop(160, -258, .8, -20));
  return F;
}
export const SPOUT = [70, -54];   // head coordinates
// small fish for the lens, nose left, about 60 long
export function lensFish(x, y, rot, s, bend = 0) {
  const o = { fill: '#FF7A4F', shade: '#C93A3A', glow: '#FFD9A8', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: 4 }, F = new Fig({ contour: 2.4 });
  F.part(C([[18, 0], [34, -17 + bend, 's'], [44, -14 + bend, 's'], [38, 0 + bend], [44, 15 + bend, 's'], [33, 14 + bend, 's']]), { ...o, fill: '#FFC24A', shade: '#E2701E' });
  F.part(C([[-32, 1], [-20, -15], [0, -20], [18, -10], [24, 0], [14, 12], [-4, 18], [-22, 13]]), { ...o, detail: `<path d="M2 -24Q10 0 2 24" stroke="#FFF3DA" stroke-width="7" fill="none"/>` });
  F.raw(cel(ellipse(-16, -4, 7.5, 8.5), { fill: '#fff', w: 3.4 }), dab(ellipse(-18, -4, 3.6, 4.6), INK));
  return `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s})">${F}</g>`;
}
