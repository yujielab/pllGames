// The player's chef: head. Local units: chin at (0,0), up is negative y, facing RIGHT in 3/4 view. Hair top about -345, hat peak about -450.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, soft, uid, tube, mix } from '../../lib/toon.mjs';
import { hat } from './hat.mjs';
export const SKIN = '#FBC79D', SKIN_S = '#E58A5C', SKIN_G = '#FFE9CC', CREASE = '#B9603A', BLUSH = '#F4705F';
export const HAIR = '#A34E22', HAIR_S = '#4A1716', HAIR_G = '#F0A052', BROW = '#4A1A18';
const GOLD = '#F6B92F';

// tall egg eye with a hazel iris, thick upper lash line; the lids cut the eye, the iris stays whole underneath
function eyeC(cx, cy, w, h, { rot = 0, look = [0, 0], lid = 0, lidRot = 0, under = 0, iw = 0.68, ih = 0.62, pup = 0.66, lash = 0, lashW = 10 } = {}) {
  const egg = a => [(w / 2) * Math.sign(Math.cos(a)) * Math.abs(Math.cos(a)) ** 0.9 * (1 + 0.08 * Math.sin(a)), (h / 2) * Math.sin(a)];
  const arc = (a, b, n = 30) => Array.from({ length: n + 1 }, (_, i) => egg(a + ((b - a) * i) / n));
  const e = poly(arc(0, Math.PI * 2, 72)), id = uid('e'), id2 = uid('e'), gr = uid('i');
  const px = look[0] * w * 0.2, py = look[1] * h * 0.19 + h * 0.03, rx = w * iw / 2, ry = h * ih / 2, ly = -h / 2 + h * lid, uy = h / 2 - h * under;
  const top = `M${-w} ${ly + h * 0.1}Q0 ${ly - h * 0.1} ${w} ${ly + h * 0.1}`, bot = `M${-w} ${uy + h * 0.1}Q0 ${uy - h * 0.12} ${w} ${uy + h * 0.1}`;
  const open = `<clipPath id="${id2}"><path d="${lid ? top : `M${-w} ${-h}H${w}`}L${w} ${uy + h * (under ? 0.1 : 1)}${under ? `Q0 ${uy - h * 0.12} ${-w} ${uy + h * 0.1}` : `H${-w}`}Z"${lid ? ` transform="rotate(${lidRot})"` : ''}/></clipPath>`;
  let s = `<g transform="translate(${cx} ${cy}) rotate(${rot})"><defs><clipPath id="${id}"><path d="${e}"/></clipPath>${open}<radialGradient id="${gr}" cx=".5" cy=".62" r=".6"><stop offset="0" stop-color="#DDE06A"/><stop offset=".5" stop-color="#C2943A"/><stop offset="1" stop-color="#7E5426"/></radialGradient></defs>` +
    (lid || under ? `<path d="${e}" fill="${mix(SKIN, SKIN_S, 0.22)}" stroke="${lid ? INK : CREASE}" stroke-width="${lid ? 4 : 3}"/>` : '') +
    `<g clip-path="url(#${id2})"><path d="${e}" fill="#FFFEF9"/><g clip-path="url(#${id})">` +
    soft(`<path d="M${-w} ${-h}H${w}V${ly + h * 0.12}Q0 ${ly} ${-w} ${ly + h * 0.12}Z" fill="#9FB6DE" opacity=".55"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="url(#${gr})" stroke="${INK}" stroke-width="4"/><ellipse cx="${px}" cy="${py - ry * 0.06}" rx="${rx * pup}" ry="${ry * pup}" fill="${INK}"/>` +
    `<ellipse cx="${px - rx * 0.3}" cy="${py - ry * 0.42}" rx="${rx * 0.36}" ry="${ry * 0.3}" fill="#fff"/><circle cx="${px + rx * 0.42}" cy="${py + ry * 0.36}" r="${rx * 0.16}" fill="#fff"/></g>` +
    `<path d="${e}" fill="none" stroke="${INK}" stroke-width="4.4"/></g><g clip-path="url(#${id})">` +
    (lid ? `<path d="${top}" transform="rotate(${lidRot})" fill="none" stroke="${INK}" stroke-width="${lashW}"/>` : '') + (under ? `<path d="${bot}" fill="none" stroke="${INK}" stroke-width="4"/>` : '') + `</g>`;
  if (!lid) s += line(arc(Math.PI * 1.02, Math.PI * 1.98).filter((_, i) => i % 3 === 0), lashW, { taper: [0.35, 0.35], peak: 0.5 });
  if (lash) for (const [a, l] of [[1.08, 17], [1.2, 17]]) {                    // two small lashes at the outer corner
    const y0 = lid ? ly + h * 0.02 : 0, p = egg(Math.PI * a), q = lash < 0 ? p : [-p[0], p[1]], yy = lid ? Math.max(q[1], y0 + (a > 1.1 ? 0 : 12)) : q[1], k = a > 1.1 ? 0.75 : 0.35;
    s += line([[q[0] * 0.98, yy], [q[0] + lash * l * 0.6, yy - l * k * 0.4], [q[0] + lash * l, yy - l * k]], 7, { taper: [1, 0.1], peak: 0.05 });
  }
  return s + `</g>`;
}

const M = {
  happy: { look: [0.5, 0] },
  listen: { look: [0.95, -0.12], up: 4 },
  cocky: { look: [-0.95, -0.1], up: 6, lid: 0.15 },
  focused: { look: [0.35, 0.75], },
  oops: { look: [-0.85, -0.1], iw: 0.54, ih: 0.48, up: 2 },
};

export function headFig(mood = 'happy', { hatOn = true, mid } = {}) {
  const m = M[mood] || M.happy, u = m.up || 0, F = new Fig({ contour: 3.6 });
  const foc = mood === 'focused', oops = mood === 'oops', sly = mood === 'cocky', open = !foc && !oops && !sly;
  const hair = { fill: HAIR, shade: HAIR_S, shadeOp: 0.72, glow: HAIR_G, glowOp: 0.6, sx: 12, sy: 13, lx: 9, ly: 10, blur: 7, w: 5.5 };
  // ----- stubborn lock that no hat can hold down
  F.part(C([[-96, -306], [-112, -340], [-134, -356], [-168, -350, 'c'], [-144, -374], [-108, -372], [-76, -340]]), { ...hair, sx: 4, sy: 5, blur: 3 });
  F.part(C([[-84, -316], [-90, -362], [-112, -394], [-152, -412, 'c'], [-104, -422], [-66, -394], [-46, -350], [-40, -320]]), { ...hair, sx: 5, sy: 5, blur: 3, over: line([[-112, -408], [-84, -390], [-70, -358]], 6, { color: HAIR_G, taper: [0.1, 0.2] }) });
  // ----- bob, back mass: round and full, ends tuck in under the jaw, one flick at the back
  F.part(C([[0, -350], [-86, -336], [-150, -284], [-182, -210], [-188, -140], [-190, -108], [-216, -86, 's'], [-186, -70], [-150, -56], [-110, -56], [-78, -74, 's'], [-80, -110], [80, -110], [92, -66, 's'], [122, -62], [152, -86], [164, -130], [158, -200], [138, -270], [104, -324], [56, -346]]),
    { ...hair, over: line([[-158, -226], [-164, -170], [-158, -122]], 11, { color: HAIR_G, opacity: 0.8, taper: [0.1, 0.1] }) + line([[-140, -150], [-142, -110], [-116, -74], [-84, -76]], 5, { color: HAIR_S, opacity: 0.8, taper: [0.05, 0.4] }) + line([[-168, -108], [-160, -84], [-134, -68]], 5, { color: HAIR_S, opacity: 0.8, taper: [0.05, 0.3] }) + line([[142, -140], [138, -104], [114, -76]], 5, { color: HAIR_S, opacity: 0.8, taper: [0.05, 0.3] }) });
  if (mid) F.sub(mid);                         // e.g. a hand cupped behind the ear: in front of the hair, behind the ear
  // ----- face: round forehead, full cheeks, small chin
  const face = C([[-94, -270], [-104, -200], [-114, -134], [-108, -78], [-72, -28], [-18, -1], [30, 0], [76, -18], [112, -56], [124, -98], [112, -138], [104, -180], [110, -236], [84, -304], [0, -324]]);
  F.part(face, { fill: SKIN, shade: SKIN_S, shadeOp: 0.5, glow: SKIN_G, sx: 17, sy: 15, blur: 12, w: 5.5,
    over: soft(`<ellipse cx="-68" cy="${-82 - u}" rx="31" ry="21" fill="${BLUSH}" opacity=".5"/><ellipse cx="106" cy="${-82 - u}" rx="17" ry="19" fill="${BLUSH}" opacity=".5"/>`, 8) });
  // ----- ear
  const ear = [[-96, -174], [-114, -196], [-138, -193], [-148, -166], [-137, -137], [-119, -122], [-106, -126]];
  F.part(C(ear), { fill: SKIN, shade: SKIN_S, sx: 0, sy: 7, blur: 4, shadeOp: 0.4, w: 5, ink: C(ear, false), over: line([[-107, -163], [-120, -178], [-133, -167], [-128, -148], [-118, -154]], 4, { color: CREASE }) });
  F.raw(dab('M-96-206L-109-190L-110-174L-92-158L-84-200Z', SKIN));
  // ----- mouth
  if (open) {
    const b = mood === 'listen' ? 8 : 0, y = -u;
    const mouth = C([[-44, -76 + y, 'c'], [-8, -68 + y], [42, -72 + y], [86, -98 + y, 'c'], [86, -62 + y], [62, -30 + y + b], [24, -20 + y + b], [-20, -40 + y + b * 0.6]]);
    F.raw(cel(mouth, { fill: '#6B1D2E', w: 5, detail: dab(ellipse(34, -14 + y + b, 36, 22), '#F0656A') + dab(C([[-50, -84 + y, 'c'], [-8, -72 + y], [42, -78 + y], [96, -112 + y, 'c'], [92, -78 + y], [48, -51 + y], [-2, -50 + y], [-32, -60 + y]]), '#FFFEF9') + line([[-46, -76 + y], [-32, -60 + y], [-2, -50 + y], [48, -51 + y], [92, -78 + y]], 3.4, { taper: [0.5, 0.5] }) }));
    F.raw(line([[-56, -84 + y], [-51, -75 + y], [-40, -73 + y]], 5.5, { taper: [0.2, 0.5] }), line([[76, -106 + y], [88, -102 + y], [95, -92 + y]], 5.5, { taper: [0.2, 0.3] }));
  } else if (sly) {                          // crooked no-look smirk: slides up into the far cheek
    const y = -u, sm = C([[-34, -58 + y, 'c'], [6, -58 + y], [50, -74 + y], [90, -110 + y, 'c'], [94, -76 + y], [72, -42 + y], [34, -30 + y], [-8, -42 + y]]);
    F.raw(cel(sm, { fill: '#6B1D2E', w: 5, detail: dab(ellipse(44, -26 + y, 32, 15), '#F0656A') + dab(C([[-40, -62 + y, 'c'], [6, -62 + y], [50, -80 + y], [98, -122 + y, 'c'], [98, -84 + y], [62, -52 + y], [24, -42 + y], [-12, -46 + y]]), '#FFFEF9') + line([[-20, -48 + y], [24, -42 + y], [62, -52 + y], [98, -84 + y]], 3.4, { taper: [0.4, 0.5] }) }));
    F.raw(line([[-44, -70 + y], [-41, -59 + y], [-30, -54 + y]], 5.5, { taper: [0.2, 0.5] }), line([[80, -120 + y], [92, -115 + y], [98, -104 + y]], 5.5, { taper: [0.2, 0.3] }));
  } else if (foc) {
    F.raw(cel(C([[42, -51], [58, -57], [76, -69], [86, -50], [80, -27], [61, -20], [45, -32]]), { fill: '#F5757A', shade: '#B52F45', sx: 4, sy: 5, blur: 3, w: 4.6, over: line([[62, -52], [67, -40], [65, -31]], 3, { color: '#B52F45' }) }));
    F.raw(line([[-22, -54], [14, -46], [50, -54], [88, -80]], 7, { taper: [0.3, 0.4] }), line([[-28, -64], [-24, -54], [-16, -50]], 4.5, { taper: [0.2, 0.4] }), line([[78, -90], [90, -82], [93, -72]], 5, { taper: [0.2, 0.3] }));
  } else {
    const g = C([[-40, -84, 'c'], [-4, -72], [46, -74], [88, -94, 'c'], [90, -64], [72, -40], [28, -32], [-18, -38], [-38, -58]]);
    F.raw(cel(g, { fill: '#FFFEF9', w: 5, detail: line([[-40, -60], [0, -54], [50, -55], [92, -70]], 4, { taper: [0.4, 0.4] }) }));
    F.raw(line([[-52, -92], [-46, -84], [-34, -82]], 5.5, { taper: [0.2, 0.5] }), line([[80, -103], [91, -98], [98, -86]], 5.5, { taper: [0.2, 0.3] }));
  }
  F.raw(line([[14, -12], [28, -8], [40, -12]], 4, { color: CREASE, taper: [0.1, 0.1] }));
  // ----- eyes
  const E = (cx, cy, w, h, o) => F.raw(eyeC(cx, cy - u, w, h, { look: m.look, lid: m.lid, under: m.under, iw: m.iw, ih: m.ih, ...o }));
  if (foc) { E(-28, -186, 84, 120, { rot: -3, lash: -1 }); E(72, -182, 68, 110, { rot: 3, lash: 0, lid: 0.46, under: 0.14, lidRot: -5 }); }
  else { E(-28, -186, 84, 122, { rot: -3, lash: -1 }); E(72, -186, 68, 114, { rot: 3 }); }
  // ----- glasses, slipped down the nose
  const gy = -162 - u, lens = [[-28, gy, 55, 57, -3], [76, gy, 43, 54, 3]];
  const ring = ([x, y, rx, ry, r]) => `<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" transform="rotate(${r} ${x} ${y})" `;
  const temple = `M-82 ${gy - 8}Q-94 ${gy - 13} -110 ${gy - 10}`, bridge = `M26 ${gy + 8}Q30 ${gy - 6} 34 ${gy + 8}`;
  F.raw(`<path d="${temple}" fill="none" stroke="${INK}" stroke-width="9" stroke-linecap="round"/><path d="${temple}" fill="none" stroke="${GOLD}" stroke-width="4.4" stroke-linecap="round"/>`);
  F.raw(lens.map(l => ring(l) + `fill="none" stroke="${INK}" stroke-width="9.5"/>`).join(''), lens.map(l => ring(l) + `fill="none" stroke="${GOLD}" stroke-width="5"/>`).join(''), [[-70, 0], [46, 4]].map(([x, k]) => line([[x + 2, gy + 14], [x + 9, gy + 29], [x + 22, gy + 39 - k]], 6, { color: '#fff', taper: [0.3, 0.3] })).join(''));
  // ----- button nose
  const ny = -u, nose = C([[42, -136 + ny], [60, -137 + ny], [72, -124 + ny], [67, -109 + ny], [49, -104 + ny], [32, -109 + ny], [28, -122 + ny]]);
  F.raw(cel(nose, { fill: mix(SKIN, '#F58A6A', 0.3), shade: '#D2553A', shadeOp: 0.6, sx: 7, sy: 8, blur: 5, w: 4.8, over: shine(44, -126 + ny, 8, 5, -14) }));
  // freckles
  F.raw([[-92, -112], [-78, -100], [-94, -92], [-62, -92], [-76, -82], [112, -106], [104, -96]].map(([x, y]) => dab(ellipse(x, y - u, 3.6, 3), '#C96F3E', 0.85)).join(''));
  // ----- fringe
  const fr = C([[-112, -176, 's'], [-138, -208], [-144, -262], [-108, -326], [-14, -358], [80, -342], [134, -284], [146, -206], [130, -140, 's'], [118, -196], [102, -240], [62, -266], [14, -286], [-26, -314, 's'], [-44, -290], [-76, -266], [-102, -232]]);
  F.part(fr, { ...hair, over: line([[-118, -240], [-94, -280], [-52, -308]], 9, { color: HAIR_G, opacity: 0.8, taper: [0.1, 0.1] }) + line([[24, -304], [82, -284], [118, -228]], 7, { color: HAIR_G, opacity: 0.7, taper: [0.1, 0.1] }) + line([[-26, -314], [-32, -330], [-28, -346]], 4.5, { color: HAIR_S, opacity: 0.8, taper: [0.8, 0.05], peak: 0.1 }) });
  if (hatOn) { const id = uid('hs'); F.raw(`<clipPath id="${id}"><path d="${fr}"/></clipPath><g clip-path="url(#${id})">${soft(`<path d="M-60-346L20-318L96-312L120-356Z" fill="${HAIR_S}" opacity=".75"/>`, 7)}</g>`); }
  // ----- brows float in front of the fringe
  const B = (p, w, t) => F.raw(line(p.map(q => [q[0], q[1] - u]), w, { color: BROW, taper: t, peak: 0.4 }));
  if (foc) { B([[-62, -262], [-22, -270], [20, -246]], 15, [0.3, 0.7]); B([[44, -240], [74, -250], [100, -236]], 14, [0.7, 0.3]); }
  else if (oops) { B([[-70, -250], [-36, -274], [2, -280]], 15, [0.3, 0.6]); B([[52, -282], [82, -276], [106, -254]], 14, [0.6, 0.3]); }
  else if (sly) { B([[-66, -258], [-30, -280], [10, -264]], 15, [0.3, 0.6]); B([[50, -252], [80, -262], [112, -244]], 14, [0.7, 0.3]); }
  else { B([[-72, -256], [-36, -279], [4, -266]], 15, [0.3, 0.6]); B([[54, -270], [82, -283], [110, -260]], 14, [0.6, 0.3]); }
  if (hatOn) F.sub(hat(), { x: oops ? 44 : 22, y: oops ? -326 : -336, rot: oops ? 24 : 11, s: 0.82 });
  if (oops) F.raw(cel(C([[-128, -236, 's'], [-110, -200], [-118, -176], [-140, -176], [-148, -202]]), { fill: '#A9E4F7', shade: '#3E9CCB', glow: '#fff', sx: 5, sy: 6, blur: 3, w: 4.6, over: shine(-137, -196, 4, 7, 10) }));
  return F;
}
export const chefHead = (mood = 'happy') => `<g transform="scale(.9)">${headFig(mood)}</g>`;   // about 405 tall with hat, chin on the origin
