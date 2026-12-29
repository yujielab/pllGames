// Captain Keel: stout ginger ship's cat, retired captain, food critic. Drawn directly facing LEFT, light from the upper left.
import { INK, C, cel, Fig, line, dab, shine, ellipse, svg, tube, soft, uid, clip, at, K } from './toon.mjs';
import { bend } from '../rivals/cuven_head.mjs';
export const FUR = '#F79B3E', FS = '#C9521A', FG = '#FFCB7E', STR = '#D9611F', CRE = '#FFF3DA', CS = '#DFA76A', FLID = '#EE8630';
const NAVY = '#27508F', NS = '#101F4A', NG = '#6D9BE0', WH = '#FFFDF6', WS = '#93AFD0', GOLD = '#FFC93C', GS = '#C97A12', NOSE = '#F0705A';
export const fur = { fill: FUR, shade: FS, shadeOp: 0.55, glow: FG, glowOp: 0.6 };
export const cream = { fill: CRE, shade: CS, shadeOp: 0.6, glow: '#fff', glowOp: 0.7 };
export const navy = { fill: NAVY, shade: NS, shadeOp: 0.75, glow: NG, glowOp: 0.55 };
export const white = { fill: WH, shade: WS, shadeOp: 0.6 };
export const gold = { fill: GOLD, shade: GS, shadeOp: 0.8, glow: '#FFF0A8', glowOp: 0.8 };
const n1 = v => +v.toFixed(2);

// ---------- eyes with a green-gold iris ----------
export function catEye(cx, cy, w, h, { rot = 0, look = [0, 0], lid = 0, lidRot = 0, under = 0, iris = 0.7, pupil = [0.36, 0.42], lw = 5 } = {}) {
  const e = C([[0, -h / 2], [w * 0.4, -h * 0.3], [w / 2, h * 0.1], [w * 0.3, h * 0.44], [0, h / 2], [-w * 0.3, h * 0.44], [-w / 2, h * 0.1], [-w * 0.4, -h * 0.3]]);
  const id = uid('e'), g = uid('g'), px = look[0] * w * 0.2, py = h * 0.07 + look[1] * h * 0.2, rx = w * iris / 2, ry = Math.min(h * iris / 2, rx * 1.22), ly = -h / 2 + h * lid, uy = h / 2 - h * under;
  const L = `M${-w * 1.4} ${n1(ly - h * 0.02)}Q0 ${n1(ly + h * 0.1)} ${w * 1.4} ${n1(ly - h * 0.02)}`;
  return `<g transform="translate(${n1(cx)} ${n1(cy)}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath><radialGradient id="${g}" cx=".5" cy=".72" r=".75"><stop offset="0" stop-color="#F3E04A"/><stop offset=".5" stop-color="#B9CC34"/><stop offset="1" stop-color="#5E9A2C"/></radialGradient></defs>` +
    `<path d="${e}" fill="${WH}"/><g clip-path="url(#${id})"><ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(rx)}" ry="${n1(ry)}" fill="url(#${g})" stroke="${INK}" stroke-width="${lw * 0.7}"/>` +
    `<ellipse cx="${n1(px)}" cy="${n1(py)}" rx="${n1(w * pupil[0] / 2)}" ry="${n1(Math.min(h * pupil[1] / 2, ry * 0.86))}" fill="${INK}"/>` +
    `<ellipse cx="${n1(px - rx * 0.36)}" cy="${n1(py - ry * 0.3)}" rx="${n1(rx * 0.24)}" ry="${n1(ry * 0.27)}" fill="#fff"/><circle cx="${n1(px + rx * 0.4)}" cy="${n1(py + ry * 0.42)}" r="${n1(rx * 0.1)}" fill="#fff" opacity=".9"/>` +
    (lid ? `<g transform="rotate(${lidRot})"><path d="${L}V${-h * 1.4}H${-w * 1.4}Z" fill="${INK}" opacity=".16" transform="translate(0 ${n1(h * 0.07)})"/><path d="${L}V${-h * 1.4}H${-w * 1.4}Z" fill="${FLID}"/><path d="${L}" fill="none" stroke="${INK}" stroke-width="${lw * 1.35}"/></g>` : '') +
    (under ? `<path d="M${-w} ${h}H${w}V${n1(uy)}Q0 ${n1(uy - h * 0.13)} ${-w} ${n1(uy)}Z" fill="${FLID}"/><path d="M${-w} ${n1(uy)}Q0 ${n1(uy - h * 0.13)} ${w} ${n1(uy)}" fill="none" stroke="${INK}" stroke-width="${lw * 0.8}"/>` : '') +
    `</g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/></g>`;
}
const whisker0 = (pts, w = 5) => line(pts, w + 5.5, { taper: [0.75, 0.12], peak: 0.12 }) + line(pts, w, { color: CRE, taper: [0.8, 0], peak: 0.12 });
// bushy cream brow, drawn around 0,0; dir = -1 far (left) brow, 1 near brow
const brow0 = (x, y, rot, s = 1, dir = 1) => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * dir} ${s})">` +
  cel(C([[-46, 6], [-36, -15], [-10, -25], [20, -38, 'c'], [20, -26, 'c'], [36, -29], [58, -40, 'c'], [53, -23, 'c'], [66, -21], [86, -22, 'c'], [66, 0], [36, 11], [0, 9], [-28, 20]]), { ...cream, sx: 4, sy: 6, blur: 4, w: 4.5 }) + `</g>`;

export { whisker0 as whisker, brow0 as brow };
// ---------- cap ----------
export function cap(F, { x = 0, y = 0, rot = 0 } = {}) {
  const c = new Fig({ dx: 0, dy: 0 });
  const top = C([[-98, -150], [-134, -176], [-128, -214], [-78, -244], [-8, -240], [70, -214], [138, -196], [160, -170], [142, -146], [104, -140], [0, -128]]);
  c.part(top, { ...white, sx: 14, sy: 22, blur: 9, w: 5.5, over: line([[-112, -178], [-60, -194], [20, -188], [92, -172], [140, -172]], 3.5, { color: '#8FA9C8', taper: [0, 0] }) + line([[60, -206], [80, -192], [84, -178]], 3.5, { color: '#8FA9C8' }) });
  const band = C([[-102, -156, 'c'], [-40, -146], [40, -142], [112, -150, 'c'], [116, -110, 'c'], [40, -98], [-40, -100], [-106, -114, 'c']]);
  c.part(band, { ...navy, sx: 14, sy: 6, blur: 7, w: 5 });
  const visor = C([[-112, -118, 'c'], [-60, -106], [0, -102], [54, -104, 's'], [40, -84], [-10, -72], [-74, -76], [-126, -96, 's']]);
  c.part(visor, { fill: '#2A2F52', shade: '#0E1026', shadeOp: 0.8, w: 5, sx: 4, sy: 8, blur: 4, over: line([[-106, -97], [-60, -86], [-8, -85]], 6, { color: '#8FA6DE', opacity: 0.85 }) });
  c.raw(`<path d="M-108 -119Q-40 -100 56 -106" fill="none" stroke="${INK}" stroke-width="13" stroke-linecap="round"/><path d="M-107 -119Q-40 -100 55 -106" fill="none" stroke="${GOLD}" stroke-width="7" stroke-linecap="round"/>`, cel(ellipse(56, -107, 8.5), { ...gold, w: 4, sx: 3, sy: 3, blur: 2 }));
  // badge: a little gold fish on a shield
  c.raw(`<g transform="translate(-44 -164) rotate(3)">` + cel(C([[0, -30], [23, -22], [25, 4], [0, 28, 's'], [-24, 4], [-22, -22]]), { ...gold, w: 4.5, sx: 5, sy: 6, blur: 3 }) + dab(C([[-15, -3], [-2, -11], [9, -3], [17, -11, 'c'], [17, 7, 'c'], [9, 1], [-2, 7]]), '#234A86') + `<circle cx="-7" cy="-4" r="2" fill="#FFF0A8"/></g>`);
  F.sub(c, { x, y, rot, s: 0.92 });
}

// ---------- head ----------
export function headFig(mood = 'doubtful', { nearWhiskers = true, farWhiskers = true, hearts = true, ear: [eN, eF] = [0, 0], hat: hd = {}, blink, look, brow: bd = 0, wsk: wq = 0, open } = {}) {   // the last ones change single frames of a loop; open = eyes open while laughing
  const whisker = (p, w) => whisker0(bend(p, p[0], (p[0][0] < 0 ? -1 : 1) * -wq, 130, 1), w), brow = (x, y, ...r) => brow0(x, y + bd, ...r);
  const F = new Fig({ contour: 4 }), melt = mood === 'melting', wait = mood === 'waiting', wet = mood === 'wet';
  // ears stick out left and right of the cap
  const earR = melt ? 30 : wait ? 16 : wet ? 62 : 0, earL = melt ? -34 : wait ? -4 : wet ? -46 : 0;
  const near = new Fig({ dx: 0, dy: 0 }), far = new Fig({ dx: 0, dy: 0 });
  near.part(C([[-52, 44], [-44, -30], [-6, -112, 'c'], [12, -92], [26, -70, 'c'], [14, -60, 'c'], [38, -50, 'c'], [56, -6], [50, 50]]), { ...fur, sx: 10, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-30, 44], [-18, -22], [4, -70, 's'], [14, -34], [30, -6], [26, 46]]), '#F9A98B') });
  far.part(C([[-42, 44], [-46, -20], [-22, -104, 'c'], [24, -48], [48, 40]]), { ...fur, sx: 8, sy: 8, blur: 6, w: 5.5, detail: dab(C([[-22, 40], [-25, -8], [-12, -62, 's'], [12, -24], [28, 40]]), '#F9A98B') });
  F.sub(near, { x: 136, y: -78, rot: 30 + earR * 0.8 + eN }).sub(far, { x: -92, y: -100, rot: -22 + earL + eF });
  // round skull
  const skull = C([[10, -140], [88, -120], [132, -60], [146, 10], [140, 72], [106, 118], [46, 140], [-30, 146], [-92, 130], [-128, 88], [-136, 30], [-124, -50], [-76, -120]]);
  const st = (pts, w) => line(pts, w, { color: STR, taper: [1, 0.05], peak: 0.1 });
  F.part(skull, { ...fur, sx: 22, sy: 22, blur: 14, lx: 14, ly: 14, w: 5.5, detail: st([[150, -58], [120, -46], [92, -50]], 16) + st([[160, -22], [124, -14], [100, -20]], 16) + st([[-146, -40], [-124, -30], [-108, -34]], 13) + st([[-150, -8], [-128, 0], [-114, -4]], 13),
    over: soft(`<ellipse cx="84" cy="${melt ? 40 : 46}" rx="${melt ? 34 : 26}" ry="${melt ? 24 : 17}" fill="#F0523E" opacity="${melt ? 0.8 : 0.45}"/><ellipse cx="-122" cy="40" rx="18" ry="18" fill="#F0523E" opacity="${melt ? 0.7 : 0.35}"/>`, 9) });
  // the admiral's side whiskers: fluffy cream cheek ruffs
  const rx = melt ? 8 : 0, ry = melt ? 10 : 0;
  const X = (a, sx) => a.map(([x, y, c]) => c ? [x + (Math.abs(x) > 150 ? rx * sx : 0), y + ry, c] : [x + (Math.abs(x) > 150 ? rx * sx : 0), y + ry]);
  const rN = [[124, -22, 'c'], ...X([[166, -6], [202, 38, 'c'], [180, 34, 'c'], [205, 56], [205, 96, 'c'], [178, 80, 'c'], [186, 108], [168, 140, 'c'], [148, 116, 'c'], [142, 138], [112, 158, 'c']], 1), [84, 134, 'c']];
  const rF = [[-124, -8, 'c'], ...X([[-158, 6], [-184, 42, 'c'], [-164, 38, 'c'], [-184, 60], [-184, 96, 'c'], [-160, 80, 'c'], [-164, 106], [-148, 134, 'c'], [-130, 114, 'c'], [-126, 132], [-102, 150, 'c']], -1), [-86, 132, 'c']];
  if (wet) { rN.splice(0, rN.length, [124, -22, 'c'], [158, 0], [182, 44], [190, 112, 'c'], [172, 86, 'c'], [178, 136], [168, 182, 'c'], [146, 134, 'c'], [146, 172], [126, 206, 'c'], [112, 160, 'c'], [84, 134, 'c']); rF.splice(0, rF.length, [-124, -8, 'c'], [-150, 14], [-166, 54], [-170, 112, 'c'], [-154, 88, 'c'], [-160, 134], [-148, 172, 'c'], [-130, 130, 'c'], [-126, 156], [-110, 188, 'c'], [-100, 150, 'c'], [-86, 132, 'c']); }
  const ruff = (o, i, a) => { const d = C([...o, ...i]); F.part(d, { ...cream, sx: 14, sy: 14, blur: 8, w: 5.5, ink: C(o, false), contour: 4, over: a }); };
  ruff(rN, [[92, 118], [110, 102], [98, 80], [114, 60], [104, 36], [120, 10]], line([[140, 26], [162, 32], [178, 42]], 4, { color: '#D49A58' }) + line([[138, 70], [158, 76], [172, 90]], 4, { color: '#D49A58' }));
  ruff(rF, [[-104, 112], [-120, 96], [-112, 74], [-126, 54], [-118, 32]], line([[-138, 34], [-152, 38], [-160, 46]], 3.5, { color: '#D49A58' }));
  if (melt) F.raw(soft(`<ellipse cx="98" cy="38" rx="36" ry="24" fill="#F0523E" opacity=".62"/><ellipse cx="-122" cy="36" rx="18" ry="20" fill="#F0523E" opacity=".55"/>`, 9));
  // eyes
  if (melt && open) F.raw(catEye(-72, -20, 66, 100, { rot: 3, look: look || [-0.5, 0], iris: .78, pupil: [.48, .52] }), catEye(14, -16, 84, 104, { rot: -3, look: look || [-0.5, 0], iris: .78, pupil: [.48, .52] }));
  else if (melt) {
    F.raw(line([[-22, -12], [2, -46], [30, -50], [62, -14]], 12, { taper: [0.4, 0.4], peak: 0.5 }), line([[-102, -14], [-84, -48], [-62, -48], [-42, -14]], 11, { taper: [0.4, 0.4], peak: 0.5 }));
  } else if (wet) {
    const e = C([[0, -48], [26, -30], [33, 10], [20, 44], [0, 49], [-20, 44], [-33, 10], [-26, -30]]);
    F.raw(`<g transform="translate(-72 -18) rotate(3)">` + cel(e, { fill: FLID, shade: FS, shadeOp: .5, glow: FG, glowOp: .8, sx: 7, sy: 8, lx: 6, ly: 7, blur: 5, w: 5, over: line([[-34, 12], [-16, 28], [6, 30], [34, 14]], 10, { taper: [.5, .5] }) + line([[-20, -24], [-2, -31], [16, -24]], 4, { color: FS, opacity: .7 }) }) + `</g>`,
      blink ? `<g transform="translate(14 -16) rotate(-3) scale(1.3 1.08)">` + cel(e, { fill: FLID, shade: FS, shadeOp: .5, glow: FG, glowOp: .8, sx: 7, sy: 8, lx: 6, ly: 7, blur: 5, w: 4.6, over: line([[-32, 6], [-14, 20], [10, 21], [32, 6]], 9, { taper: [.5, .5] }) }) + `</g>` : catEye(14, -16, 88, 108, { rot: -3, look: look || [-.12, -1.15], lid: .13, lidRot: -5 }));   // the open eye rolls up to the fish on his cap
  } else if (wait) {
    F.raw(catEye(-72, -18, 66, 98, { rot: 3, look: [0.35, -1.15], lid: 0.2, lidRot: 2 }), catEye(14, -16, 84, 106, { rot: -3, look: [0.35, -1.15], lid: 0.24, lidRot: -2 }));
  } else {
    F.raw(catEye(-72, -20, 66, 100, { rot: 3, look: [-0.75, 0.2], lid: 0.2, lidRot: -6 }), catEye(14, -16, 84, 104, { rot: -3, look: [-0.75, 0.25], lid: 0.45, lidRot: -8 }));
  }
  // muzzle
  const muz = C([[-42, 14], [10, 18], [58, 34], [82, 68], [70, 102], [38, 128], [-4, 142], [-46, 142], [-84, 128], [-112, 108], [-128, 74], [-114, 38], [-80, 18]]);
  F.raw(cel(muz, { ...cream, sx: 12, sy: 14, blur: 9, w: 0 }));
  if (melt) {
    const m = C([[-104, 72, 'c'], [-70, 82], [-40, 74], [0, 84], [52, 66, 'c'], [44, 106], [8, 134], [-42, 138], [-88, 112]]);
    F.raw(cel(m, { fill: '#6B1D2E', w: 5, detail: cel(C([[-86, 140], [-70, 108], [-34, 100], [6, 106], [26, 140]]), { fill: '#F0656A', shade: '#B52F47', w: 0, sx: 6, sy: 8, blur: 5 }) + line([[-32, 106], [-31, 118], [-32, 130]], 4, { color: '#C23B52' }) }));
    F.raw(line([[-40, 48], [-40, 62], [-40, 76]], 5, { taper: [0.8, 0.8] }), line([[-116, 62], [-106, 74], [-92, 78]], 7), line([[64, 54], [54, 68], [38, 72]], 7));
  } else {
    // stern little mouth, one corner already giving in
    F.raw(line([[-41, 50], [-41, 62], [-40, wait ? 85 : 74]], 5.5, { taper: [0.8, 0.9] }));
    if (wait) F.raw(line([[-72, 92], [-54, 84], [-34, 84], [-12, 90], [14, 88], [34, 79]], 7.5, { taper: [0.1, 0.5] }), line([[30, 68], [40, 78], [37, 94]], 6, { taper: [0.1, 0.1] }), line([[-40, 112], [-18, 105], [2, 111]], 4, { color: '#B9743C' }));
    else if (wet) F.raw(line([[-94, 118], [-84, 100], [-62, 88], [-40, 86], [-14, 87], [16, 95], [34, 116]], 8, { taper: [.35, .35] }), line([[-106, 110], [-95, 119], [-82, 121]], 6, { taper: [.1, .1] }), line([[24, 120], [37, 117], [46, 107]], 6, { taper: [.1, .1] }), line([[-62, 116], [-36, 106], [-8, 114]], 5, { color: '#B9743C' }));   // offended: both corners down, lower lip out
    else F.raw(line([[-40, 74], [-60, 82], [-84, 88], [-100, 102]], 7, { taper: [0.8, 0.1], peak: 0.3 }), line([[-40, 74], [-18, 90], [18, 90], [46, 66]], 7, { taper: [0.8, 0.5], peak: 0.4 }), line([[36, 58], [50, 62], [54, 76]], 6, { taper: [0.1, 0.1] }), line([[-58, 114], [-36, 108], [-14, 114]], 4, { color: '#B9743C' }));
  }
  F.raw([[-98, 62], [-84, 74], [-80, 56], [8, 60], [22, 72], [28, 54]].map(p => `<circle cx="${p[0]}" cy="${p[1] - (melt ? 6 : 0)}" r="3" fill="#C98545"/>`).join(''));
  // nose
  F.raw(cel(C([[-42, 16], [-18, 14], [-6, 24], [-18, 42], [-40, 54], [-62, 42], [-74, 25], [-64, 14]]), { fill: NOSE, shade: '#B53A3A', glow: '#FFB7A0', sx: 7, sy: 8, blur: 5, w: 5, over: shine(-52, 23, 9, 5, -10) }));
  // whiskers
  const up = melt ? 1 : 0;
  if (melt) F.raw(whisker([[-108, 58], [-164, 50], [-206, 10], [-190, -22], [-170, -6]]), whisker([[-108, 72], [-176, 86], [-230, 56], [-228, 22], [-208, 30]]),
    whisker([[62, 50], [138, 56], [218, 24], [226, -18], [200, -20], [202, 2]]), whisker([[66, 64], [148, 90], [236, 72], [254, 32], [230, 24], [226, 46]]));
  else if (wet) F.raw(whisker([[-106, 58], [-150, 62], [-180, 98], [-186, 146]]), whisker([[-104, 72], [-136, 88], [-154, 120], [-156, 160]]), whisker([[64, 52], [126, 52], [184, 92], [208, 148], [206, 182]]), whisker([[64, 66], [118, 78], [158, 116], [174, 168], [170, 200]]));
  else {
    if (farWhiskers) F.raw(whisker([[-108, 56], [-168, 36], [-232, 42]]), whisker([[-110, 68], [-172, 70], [-230, 98]]));
    if (nearWhiskers) F.raw(whisker([[66, 48], [142, 24], [218, 14], [262, 30]]), whisker([[68, 62], [146, 58], [222, 74], [258, 102]]));
  }
  const cp = melt ? { x: 10, y: -34, rot: 10 } : wet ? { x: -4, y: -12, rot: 3 } : wait ? { x: -2, y: -4, rot: -4 } : { x: -4, y: -6, rot: 0 };
  cap(F, { x: cp.x + (hd.x || 0), y: cp.y + (hd.y || 0), rot: cp.rot + (hd.rot || 0) });
  // brows float in front of the visor
  if (melt) F.raw(brow(34, -84, 14, 1, 1), brow(-86, -84, -16, 0.84, -1));
  else if (wet) F.raw(brow(26, -92, 6, 1.02, 1), brow(-84, -72, -10, .85, -1));
  else if (wait) F.raw(brow(24, -100, 9, 1, 1), brow(-84, -78, 6, 0.82, -1));
  else F.raw(brow(20, -62, -16, 1.05, 1), brow(-84, -92, -4, 0.85, -1));
  if (melt && hearts) for (const [x, y, r, k] of [[-206, -178, -14, 0.9], [-164, -228, 14, 0.55]]) F.raw(at(x, y, r, k, cel(C([[0, -14, 'c'], [16, -30], [36, -16], [28, 10], [0, 34, 'c'], [-28, 10], [-36, -16], [-16, -30]]), { fill: '#FF6B57', shade: '#C22F3C', glow: '#FFB3A0', sx: 8, sy: 8, blur: 5, w: 6, over: shine(-16, -14, 7, 5, -30) })));
  return F;
}
export function keelHead(mood = 'doubtful') { return `<g>${headFig(mood)}</g>`; }

// ---------- body parts ----------
export function foot(F, x, y, rot, s = 1) {
  const c = new Fig({ dx: 0, dy: 0 });
  const paw = C([[34, -58], [48, -22], [40, 0, 's'], [-20, 4], [-98, 4], [-132, -10], [-134, -40], [-104, -58], [-62, -56], [-34, -72]]);
  c.part(paw, { ...fur, sx: 8, sy: 14, blur: 7, w: 5.5, over: line([[-118, -34], [-126, -18], [-120, -4]], 5, { taper: [0.1, 0.5] }) + line([[-92, -36], [-100, -18], [-95, -2]], 5, { taper: [0.1, 0.5] }) });
  const spat = C([[-30, -92, 'c'], [0, -86], [30, -94, 'c'], [40, -56], [54, -20], [50, -4, 's'], [16, -10], [-22, 0, 's'], [-52, -22], [-84, -46, 's'], [-58, -62], [-36, -72]]);
  c.part(spat, { ...white, sx: 10, sy: 10, blur: 6, w: 5.5, over: line([[8, -88], [10, -50], [22, -10]], 3.5, { color: '#7F98BB', taper: [0.6, 0.6] }) });
  for (const [a, b] of [[-3, -70], [-1, -48], [6, -26]]) c.raw(cel(ellipse(a, b, 5.5), { ...gold, w: 3.5, sx: 2, sy: 2, blur: 1 }));
  F.sub(c, { x, y, rot, s });
}
export const btn = (x, y, rx = 13, ry = 14) => cel(ellipse(x, y, rx, ry), { ...gold, w: 4.5, sx: 4, sy: 5, blur: 2.5, over: shine(x - rx * 0.35, y - ry * 0.4, 3.4, 2.6, -30) });
export function navySleeve(F, spine, a = 0.05, b = 0.1) {
  const t = tube(spine, { cap0: 1, cap1: 0.25 }), side = (k, t0) => Array.from({ length: 41 }, (_, i) => t.at(t0 + (1 - t0) * i / 40)[k]);
  const R = side('r', b), e = t.cross(1, 11), ink = 'M' + [...side('l', a), ...e, ...R.reverse()].map(q => n1(q[0]) + ',' + n1(q[1])).join('L');
  F.part(t.d, { ...navy, sx: 12, sy: 14, blur: 8, w: 5.5, ink, over: `<path d="${t.band(0.8, 0.87, 9)}" fill="${GOLD}" stroke="${INK}" stroke-width="4"/>` });
  return t;
}

export function keel() {
  const F0 = new Fig({ contour: 4.5 }), LEAN = 6;
  let F = F0;
  // tail: a question mark
  const tail = tube([[40, -180, 24], [150, -106, 24], [276, -60, 24], [366, -84, 24], [392, -138, 25], [444, -178, 26], [462, -230, 27], [418, -280, 27], [360, -260, 25], [348, -218, 19]], { cap0: 0 });
  F.part(tail.d, { ...fur, sx: 10, sy: 12, blur: 8, w: 5.5, detail: [0.24, 0.34, 0.44, 0.54, 0.64].map(t => dab(tail.band(t, t + 0.045, 12), STR)).join('') + Array.from({ length: 12 }, (_, i) => dab(tail.band(0.8 + i / 60, 0.8 + (i + 1.6) / 60, 10), CRE)).join('') + dab(ellipse(348, -211, 24, 26), CRE) });
  // legs and feet
  const legB = tube([[50, -170, 44], [66, -110, 38], [70, -50, 30]], {}), legF = tube([[-70, -170, 46], [-104, -120, 40], [-118, -60, 30]], {});
  F.part(legB.d, { ...fur, sx: 12, sy: 8, detail: dab(legB.band(0.5, 0.62, 10), STR) }); foot(F, 74, 0, 0);
  F.part(legF.d, { ...fur, sx: 12, sy: 8, detail: dab(legF.band(0.5, 0.62, 10), STR) }); foot(F, -122, -4, 9);
  // everything above the hips leans back around the hips
  F = new Fig({ contour: 4.5, dx: 0, dy: 0 });
  const farArm = [[-52, -424, 38], [-112, -360, 41], [-186, -352, 44], [-216, -424, 44]];
  // coat
  const coat = C([[10, -490], [-44, -440], [-112, -372], [-184, -296], [-214, -228], [-202, -172], [-200, -138, 's'], [-100, -114], [20, -118], [128, -148, 's'], [94, -200], [78, -260], [104, -340], [156, -410], [166, -462], [120, -500]]);
  F.part(coat, { ...navy, sx: 30, sy: 22, blur: 16, lx: 14, ly: 14, w: 5.5,
    over: line([[-54, -322], [-100, -230], [-92, -110]], 5, { taper: [0.6, 0.5] }) + line([[-200, -168], [-100, -141], [20, -145], [122, -175]], 3, { color: '#132C5C', taper: [0.6, 0.6] }) });
  for (const [x, y, a] of [[-2, -312, 13], [-32, -238, 14], [-28, -172, 14], [-108, -306, 11], [-156, -232, 11], [-154, -170, 11]]) F.raw(btn(x, y, a));
  F.raw(line([[18, -222], [44, -216], [72, -226]], 5, { taper: [0.6, 0.6] }), line([[18, -222], [20, -196], [46, -190], [78, -200]], 4, { taper: [0.5, 0.3] }));
  const hx = 74, hy = -580, hr = 8, r = hr * Math.PI / 180, H = (x, y) => [hx + x * Math.cos(r) - y * Math.sin(r), hy + x * Math.sin(r) + y * Math.cos(r)];
  const [ex, ey] = H(-84, -10), lx = ex - 42, ly = ey + 2, R = 86, th = 40;
  // far arm: palm, then sleeve; lapels sit on top of the shoulder
  const grip = new Fig({ dx: 0, dy: 0 }), y0 = R + 92;
  grip.part(C([[-6, y0 - 40], [-46, y0 - 46], [-78, y0 - 14], [-86, y0 + 34], [-70, y0 + 78], [-26, y0 + 70], [6, y0 + 50], [12, y0]]), { ...fur, sx: 6, sy: 8, blur: 6, w: 5.5 });
  F.sub(grip, { x: lx, y: ly, rot: th });
  navySleeve(F, farArm, 0.05, 0.05);
  // cream chest and lapels
  F.raw(cel(C([[-66, -480], [90, -480], [60, -430], [20, -384], [-54, -320, 'c'], [-86, -380], [-90, -430]]), { ...cream, sx: 8, sy: 10, blur: 7, w: 5 }), line([[-34, -404], [-46, -384], [-40, -366]], 4, { color: '#D49A58' }), line([[-8, -412], [-20, -390], [-16, -376]], 4, { color: '#D49A58' }));
  F.raw(cel(C([[-66, -474], [-104, -420], [-142, -388, 'c'], [-112, -350], [-54, -318, 'c'], [-80, -370], [-84, -420]]), { ...navy, sx: 6, sy: 8, blur: 5, w: 5 }));
  F.raw(cel(C([[90, -480], [120, -440], [86, -396], [98, -374, 'c'], [36, -338], [-56, -316, 'c'], [-8, -368], [34, -420]]), { ...navy, sx: 10, sy: 10, blur: 6, w: 5 }));
  // head
  F.sub(headFig('doubtful', { nearWhiskers: false, farWhiskers: false }), { x: hx, y: hy, rot: hr });
  // magnifying glass
  const glass = new Fig({ dx: 0, dy: 0 });
  const handle = C([[-10, R + 4], [10, R + 4], [12, R + 24], [15, R + 90], [15, R + 176], [0, R + 188], [-15, R + 176], [-15, R + 90], [-12, R + 24]]);
  glass.part(handle, { fill: '#D8663C', shade: '#8A2C1C', glow: '#FFB48A', sx: 6, sy: 6, blur: 4, w: 5 });
  F.sub(glass, { x: lx, y: ly, rot: th });
  const big = clip(ellipse(0, 0, R), `<rect x="-120" y="-120" width="240" height="240" fill="${FUR}"/>` + soft(`<path d="M-120 120V40Q0 110 120 20V120Z" fill="${FS}" opacity=".45"/>`, 14) + line([[60, -30], [90, -36], [120, -34]], 20, { color: STR, taper: [0.1, 1], peak: 0.9 }) + catEye(-4, 10, 128, 146, { rot: 3, look: [-0.35, 0.05], lid: 0.2, lidRot: -5, iris: 0.72, lw: 6.5 }) +
    `<circle r="${R}" fill="#BFF3FF" opacity=".07"/><path d="M-70 -20A74 74 0 0 1 -14 -72" fill="none" stroke="#fff" stroke-width="12" stroke-linecap="round" opacity=".85"/>`);
  F.edge(ellipse(lx, ly, R + 7), 7);
  F.raw(`<g transform="translate(${n1(lx)} ${n1(ly)})">${big}<circle r="${R}" fill="none" stroke="${INK}" stroke-width="23"/><circle r="${R}" fill="none" stroke="${GOLD}" stroke-width="13"/><path d="M${R * 0.94} ${R * 0.34}A${R} ${R} 0 0 1 ${-R * 0.34} ${R * 0.94}" fill="none" stroke="${GS}" stroke-width="13" opacity=".55"/><path d="M${-R * 0.98} ${-R * 0.17}A${R} ${R} 0 0 1 ${-R * 0.17} ${-R * 0.98}" fill="none" stroke="#FFF3B8" stroke-width="5"/></g>`);
  // fist around the handle (local frame of the handle)
  const over = new Fig({ dx: 0, dy: 0 });
  for (const [i, w, e] of [[2, 16, 14], [1, 18, 24], [0, 18, 26]]) { const yy = y0 - 8 + i * 31; over.part(tube([[-36, yy + 8, w - 2], [-8, yy - 3, w], [e, yy + 3, w]], {}).d, { ...fur, sx: 5, sy: 6, blur: 4, w: 5 }); }
  over.part(tube([[-60, y0 - 16, 19], [-46, y0 - 44, 18], [-14, y0 - 54, 17], [8, y0 - 50, 16]], {}).d, { ...fur, sx: 5, sy: 6, blur: 4, w: 5 });
  F.sub(over, { x: lx, y: ly, rot: th });
  // near arm, then the hand that twirls the whiskers
  const fing = (p) => F.part(tube(p, {}).d, { ...fur, sx: 5, sy: 6, blur: 4, w: 5 });
  fing([[330, -496, 17], [360, -526, 17], [378, -560, 16]]); fing([[318, -512, 17], [340, -556, 18], [346, -592, 16]]);
  F.part(C([[266, -430], [264, -490], [286, -524], [322, -530], [350, -502], [352, -430]]), { ...fur, sx: 8, sy: 8, blur: 6, w: 5.5 });
  navySleeve(F, [[118, -424, 42], [190, -366, 44], [286, -382, 46], [308, -458, 47]]);
  const P = [276, -556], a = H(66, 50), b = H(66, 65);
  F.raw(whisker0([a, [190, -548], P, [298, -628], [330, -668], [356, -648], [340, -628]]), whisker0([b, [190, -526], [P[0], P[1] + 10], [312, -608], [366, -612]]));
  fing([[314, -512, 17], [312, -554, 18], [280, -566, 16]]); fing([[286, -488, 18], [256, -508, 18], [270, -540, 16]]);
  { const r = LEAN * Math.PI / 180, py = -130; F0.sub(F, { x: py * Math.sin(r), y: py - py * Math.cos(r), rot: LEAN }); }
  const shadow = soft(`<ellipse cx="60" cy="4" rx="130" ry="13" fill="#17355E" opacity=".4"/><ellipse cx="-150" cy="4" rx="110" ry="11" fill="#17355E" opacity=".36"/>`, 6);
  return `<g>${shadow}${F0}</g>`;
}
