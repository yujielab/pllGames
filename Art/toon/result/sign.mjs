// sign.mjs: the roof sign, a carved and painted wooden cheeseburger riding a carved wooden wave. Origin = middle of the bottom edge; 552 wide with its shadow side (x -276..276), 489 high, bottom at y = 0.
import { INK, C, cel, Fig, line, dab, soft, shine, sample, poly, rng, ellipse, mix, clip } from './toon.mjs';
const WOOD = '#C98B5A', SIDE = '#B5733F', SIDED = '#7E4A2A';
const sh = (p, x, y) => p.map(q => [q[0] + x, q[1] + y]);
// a thick cut-out board: painted face, bare wooden side towards the lower right
export function board(F, ctrl, o = {}, { dx = 9, dy = 12, side = SIDE } = {}) {
  const P = sample(ctrl, true, 5), n = 7, d = poly(P), sw = Array.from({ length: n + 1 }, (_, i) => poly(sh(P, dx * i / n, dy * i / n))).join('');
  F.edge(sw, 3.4); F.raw(`<path d="${sw}" fill="${side}" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/><path d="${sw}" fill="${side}"/>` + clip(sw, `<path d="${poly(sh(P, dx, dy))}" fill="none" stroke="${SIDED}" stroke-width="9" opacity=".7"/>`));
  F.raw(cel(d, { w: 4, sx: 5, sy: 7, blur: 4, lx: 4, ly: 5, glowOp: 0.7, shadeOp: 0.6, ...o }));
}
// a few carved grain lines that follow a direction function; every line gets a light lower lip, so it reads as cut into the wood
export const cut = (pts, w, color, hi) => line(sh(pts, 1.4, 1.8), w * 0.8, { color: hi, taper: [0.1, 0.1], opacity: 0.75 }) + line(pts, w, { color, taper: [0.1, 0.1] });
export const screw = (x, y, r = 5.5, a = 0.5) => `<circle cx="${x + 1}" cy="${y + 1.6}" r="${r + 1}" fill="${INK}"/><circle cx="${x}" cy="${y}" r="${r}" fill="#F2CF7A" stroke="${INK}" stroke-width="2.6"/><path d="M${x - Math.cos(a) * r * 0.6} ${y - Math.sin(a) * r * 0.6}L${x + Math.cos(a) * r * 0.6} ${y + Math.sin(a) * r * 0.6}" stroke="${INK}" stroke-width="2.2" stroke-linecap="round"/>`;
export const chip = (x, y, r, seed) => { const q = rng(seed); return dab(C(Array.from({ length: 7 }, (_, i) => { const a = i / 7 * 6.283, m = r * (0.6 + q() * 0.7); return [x + Math.cos(a) * m * 1.5, y + Math.sin(a) * m * 0.8]; })), '#DDA873'); };

export function roofSign() {
  const F = new Fig({ contour: 4, dx: 1.5, dy: 2.5 });
  // ---- beam that sits on the roof ridge
  board(F, [[-206, -44, 's'], [-60, -48], [90, -44], [208, -48, 's'], [211, -24], [206, -4, 's'], [70, -1], [-80, -5], [-207, -2, 's'], [-210, -22]], { fill: WOOD, shade: '#8A4F33', glow: '#F1C795', over: cut([[-180, -30], [-90, -33], [10, -29]], 3, '#8A5230', '#E9B887') + cut([[-120, -15], [0, -17], [90, -13]], 3, '#8A5230', '#E9B887') + cut([[60, -33], [130, -35], [186, -32]], 3, '#8A5230', '#E9B887') });
  // ---- back wave board, darker, with a curl at the left
  const wave2 = [[-262, -106, 's'], [-268, -170], [-246, -236], [-204, -276], [-154, -272], [-118, -240], [-108, -198, 'c'], [-132, -218], [-162, -222], [-188, -200], [-184, -164], [-146, -146], [0, -150], [150, -154], [214, -174, 's'], [262, -168, 's'], [250, -110], [230, -82, 's'], [0, -74], [-226, -78, 's']];
  board(F, wave2, { fill: '#23A9BC', shade: '#0F6C8C', glow: '#8FE8E6', over:
    cut([[-240, -116], [-244, -170], [-226, -220], [-194, -244], [-156, -240]], 5, '#0E6A86', '#7FE0E0') + cut([[-216, -112], [-218, -160], [-206, -192]], 4.5, '#0E6A86', '#7FE0E0') +
    line([[-257, -180], [-244, -230], [-204, -264], [-158, -260], [-128, -234], [-116, -212]], 14, { color: '#FFFDF6', taper: [0.1, 0.5] }) + '' });
  // ---- the burger, slightly tilted like a boat going up the wave
  const B = new Fig({ contour: 3.6, dx: 1.5, dy: 2.5 });
  const bun = { fill: '#F2A33C', shade: '#B8501C', glow: '#FFDF8E' }, bc = ['#B2541B', '#FFD88C'];
  board(B, [[-150, -58, 's'], [0, -52], [152, -58, 's'], [164, -30], [140, -4], [70, 4], [-70, 4], [-142, -4], [-163, -30]], { ...bun, over: cut([[-140, -34], [-60, -28], [20, -30]], 3.4, ...bc) + cut([[-50, -12], [40, -10], [110, -18]], 3.4, ...bc) + cut([[70, -38], [110, -38], [146, -42]], 3, ...bc) });
  board(B, [[-172, -104, 's'], [0, -100], [174, -104, 's'], [186, -78], [170, -54, 's'], [0, -48], [-170, -54, 's'], [-185, -78]], { fill: '#7A3B25', shade: '#3F1A1A', glow: '#C67D4C', over: cut([[-166, -78], [-90, -74], [-30, -78]], 3.4, '#4C2017', '#B87247') + cut([[30, -72], [100, -76], [168, -72]], 3.4, '#4C2017', '#B87247') + cut([[-60, -62], [0, -60], [50, -64]], 3, '#4C2017', '#B87247') });
  board(B, [[-180, -134, 'c'], [180, -134, 'c'], [176, -112, 's'], [138, -108, 's'], [96, -58, 's'], [52, -106, 's'], [-14, -106, 's'], [-66, -44, 's'], [-118, -106, 's'], [-176, -112, 's']], { fill: '#FFC93C', shade: '#EE8A1C', glow: '#FFF1A6', over: cut([[-100, -104], [-66, -100], [-30, -104]], 3, '#D67C14', '#FFF3B8') + cut([[-88, -90], [-66, -87], [-46, -90]], 3, '#D67C14', '#FFF3B8') }, { dx: 5, dy: 7, side: '#B9701E' });
  const let_ = []; const N = 7; for (let i = 0; i < N; i++) { const x0 = 196 - i * 392 / N, x1 = 196 - (i + 1) * 392 / N, m = (x0 + x1) / 2; let_.push([x0, -132 + (i ? 0 : -8), 's'], [m + 15, -110 + (i % 2) * 5], [m - 15, -110 + (i % 2) * 5]); }
  board(B, [[-196, -140, 's'], [-186, -166, 's'], [0, -170], [186, -166, 's'], ...let_], { fill: '#6DBE45', shade: '#2B8038', glow: '#CDEB84', over: Array.from({ length: N - 1 }, (_, i) => { const x = 196 - (i + 1) * 392 / N; return cut([[x, -132], [x + (x > 0 ? -4 : 4), -146], [x + (x > 0 ? -9 : 9), -160]], 3.6, '#2A7336', '#C6EA86'); }).join('') });
  board(B, [[-172, -196, 's'], [0, -200], [172, -196, 's'], [186, -178], [172, -158, 's'], [0, -153], [-170, -158, 's'], [-186, -178]], { fill: '#F2453A', shade: '#A5152F', glow: '#FF9C82', over: cut([[-150, -168], [-70, -165], [10, -167]], 3.2, '#A8182F', '#FF9A84') + cut([[60, -169], [110, -168], [156, -171]], 3.2, '#A8182F', '#FF9A84') });
  // crown: three planks, each cut a little differently, so the steps of the carpenter's work show
  const G = new Fig({ contour: 3.6, dx: 1.5, dy: 2.5 }), seed = (x, y, a) => { const c = Math.cos(a), s = Math.sin(a), p = [[-9, 0, 's'], [0, 5.4], [8, 3], [8, -3], [0, -5.4]].map(([u, v, t]) => [x + u * c - v * s, y + u * s + v * c, t]); return dab(C(sh(p, 1.5, 2.5)), '#9A4516') + cel(C(p), { fill: '#FFF2CC', shade: '#DBA052', sx: 1.5, sy: 2, blur: 1, w: 2.8, line: '#7A3712' }); };
  board(G, [[-178, -244, 's'], [0, -248], [180, -244, 's'], [189, -218], [172, -190, 's'], [0, -184], [-172, -190, 's'], [-188, -218]], { ...bun, over: cut([[-176, -216], [-90, -208], [-10, -214]], 3.6, ...bc) + cut([[90, -196], [130, -198], [168, -206]], 3.4, ...bc) + cut([[60, -228], [120, -226], [178, -230]], 3.2, ...bc) + seed(-128, -204, 0.9) + seed(-34, -200, 1.5) + seed(62, -206, 1.9) });
  board(G, [[-148, -296, 's'], [0, -301], [150, -295, 's'], [171, -272], [178, -246, 's'], [0, -240], [-179, -245, 's'], [-170, -272]], { ...bun, over: cut([[-168, -272], [-120, -280], [-60, -280]], 3.6, ...bc) + cut([[40, -276], [100, -272], [156, -276]], 3.4, ...bc) + cut([[-60, -286], [-10, -284], [40, -288]], 3, ...bc) + seed(-94, -258, 1.1) + seed(118, -268, 1.8) + seed(14, -258, 1.5) });
  board(G, [[-142, -300, 's'], [-104, -330], [-40, -345], [40, -346], [106, -330], [146, -299, 's'], [0, -293]], { ...bun, over: cut([[-112, -314], [-40, -320], [30, -316]], 3.4, ...bc) + cut([[30, -332], [70, -328], [106, -318]], 3, ...bc) + seed(-30, -334, 0.7) + seed(56, -308, 2) + line([[-120, -314], [-88, -330], [-52, -338]], 8, { color: '#fff', taper: [0.3, 0.2], opacity: 0.9 }) });
  B.sub(G, { rot: -2.5, x: -7, y: -11 });
  F.sub(B, { x: 26, y: -128, rot: -5, s: 0.93 });
  // ---- front wave board, holds the burger like a hull in the sea
  const fw = [[-250, -72, 's'], [-262, -100], [-232, -132, 's'], [-206, -114], [-176, -118], [-150, -142, 's'], [-122, -120], [-88, -122], [-58, -146, 's'], [-28, -122], [8, -122], [40, -146, 's'], [70, -124], [106, -128], [140, -156, 's'], [168, -136], [204, -146], [250, -184, 's'], [262, -130], [240, -74, 's'], [100, -62], [-110, -64]];
  const crest = [[-240, -112], [-206, -100], [-176, -104], [-150, -126], [-122, -106], [-88, -108], [-58, -130], [-28, -108], [8, -108], [40, -130], [70, -110], [106, -114], [140, -140], [168, -122], [206, -132], [240, -162]];
  board(F, fw, { fill: '#35C6CF', shade: '#137D9C', glow: '#B4F3EC', over:
    crest.slice(0, -1).map((p, i) => '').join('') + line(crest.map((p, i) => [p[0], p[1], [3, 6, 9, 12].includes(i) ? 's' : undefined]), 9, { color: '#FFFDF6', taper: [0.4, 0.4] }) +
    cut([[-226, -84], [-150, -92], [-60, -84], [20, -90]], 4.2, '#127390', '#A5F0EA') + cut([[50, -84], [130, -92], [220, -108]], 4.2, '#127390', '#A5F0EA') + cut([[-120, -74], [-40, -72], [60, -74]], 3.6, '#127390', '#A5F0EA') + chip(-236, -88, 6, 31) + chip(196, -84, 7, 35) }, { dx: 9, dy: 12 });
  F.raw(screw(-196, -96), screw(4, -96, 5.5, 1.2), screw(214, -120, 5.5, 2));
  // ---- two strap hinges: leaf on the wave, barrel, leaf on the beam
  for (const x of [-128, 118]) {
    const H = new Fig({ contour: 2.6, dx: 1, dy: 2 }), br = { fill: '#E8B33E', shade: '#9A5B1C', glow: '#FFF0AE', sx: 3, sy: 4, blur: 2.5, lx: 3, ly: 3, w: 3.6 };
    H.part(C([[-20, -46, 's'], [-24, -66], [-13, -84], [0, -98, 's'], [13, -84], [24, -66], [20, -46, 's']]), br);
    H.part(C([[-21, -46, 's'], [21, -46, 's'], [23, -12, 's'], [-23, -12, 's']]), br);
    H.part(poly([[-27, -57], [27, -57], [27, -40], [-27, -40]]), { ...br, over: `<path d="M-9 -57V-40M9 -57V-40" stroke="${INK}" stroke-width="3.2"/>` + line([[-22, -53], [22, -53]], 3, { color: '#fff', taper: [0.8, 0.8], opacity: 0.9 }) });
    H.raw(screw(0, -72, 4.6, 0.4), screw(-11, -26, 4.2, 1), screw(11, -26, 4.2, 2));
    F.sub(H, { x });
  }
  return `<g transform="translate(-3 -22)">${F}</g>`;
}
