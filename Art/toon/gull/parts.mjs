import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
export const P = { W: '#FFFDF6', WS: '#A9BFDD', WG: '#FFFFFF', G: '#9DB2CC', GS: '#5F789E', GG: '#D3E0EE', B: '#2C2840', BG: '#5B5878', Y: '#FFC02E', YS: '#F0761A', YG: '#FFE88C', F: '#FF9A6E', FS: '#DE5236', FG: '#FFCBA6', LID: '#B7C6DB', COR: '#FF5A47', RED: '#6B1D2E', TON: '#F0656A', FRY: '#FFD04A', FRYS: '#E8941E' };
export const WHITE = { fill: P.W, shade: P.WS, shadeOp: 0.75, sx: 24, sy: 22, blur: 15, w: 4.6 };
export const GREY = { fill: P.G, shade: P.GS, shadeOp: 0.7, glow: P.GG, glowOp: 0.75, sx: 9, sy: 10, lx: 7, ly: 7, blur: 6, w: 4.6 };
export const YEL = { fill: P.Y, shade: P.YS, shadeOp: 0.75, glow: P.YG, glowOp: 0.9, sx: 9, sy: 12, lx: 8, ly: 8, blur: 7, w: 4.6 };
export const PINK = { fill: P.F, shade: P.FS, shadeOp: 0.6, glow: P.FG, glowOp: 0.8, sx: 4, sy: 6, lx: 4, ly: 4, blur: 3, w: 4.4 };
// one flight feather used as a finger: grey root, black tip, white spot
export function feather(F, sp, { from = 0.5, dot = 0.86, black = true } = {}) {
  const t = tube(sp), q = t.at(dot);
  F.part(t.d, { ...GREY, sx: 5, sy: 6, blur: 3, lx: 4, ly: 4, w: 4.2,
    detail: black ? dab(t.band(from, 1.4, 10), P.B) + dab(t.band(0.98, 1.0, 40), P.B) + `<path d="${tube(sp.slice(-2).map(p => [p[0], p[1], p[2] + 3])).d}" fill="${P.B}"/>`.replace(/^.*$/, m => m) : '',
    over: black && dot < 1 ? `<circle cx="${q.p[0]}" cy="${q.p[1]}" r="4.4" fill="#fff"/>` : '' });
}
// flat webbed foot, ankle at 0,0, sole about 24 lower, pointing right
export const footD = C([[-9, -14, 's'], [9, -14, 's'], [22, -3], [52, -6], [84, -13], [92, -4], [82, 5, 's'], [104, 6], [112, 16], [98, 23, 's'], [88, 24], [84, 35], [66, 38], [34, 31], [-6, 27], [-20, 18], [-12, 4]]);
export const foot = (F, x, y, { rot = 0, s = 1, sx = s, sy = s } = {}) => { const G = new Fig({ contour: 3.4 }); G.part(footD, { ...PINK, over: line([[10, 4], [44, 2], [78, -3]], 3.4, { color: '#B8402B', taper: [0.1, 0.4] }) + line([[8, 10], [50, 14], [92, 15]], 3.4, { color: '#B8402B', taper: [0.1, 0.4] }) + line([[2, 14], [36, 22], [70, 30]], 3.4, { color: '#B8402B', taper: [0.1, 0.4] }) }); F.sub(G, { x, y, rot, sx, sy }); };
export const leg = (F, sp) => F.part(tube(sp).d, { ...PINK, w: 4.4 });
export const blush = (x, y, rx, ry, op = 0.5) => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#FF7F6B" opacity="${op}"/>`, 7);
export const tuft = (F, x, y, rot = 0, s = 1) => { const G = new Fig({ contour: 3 });
  G.part(C([[-17, 14], [-26, -10], [-50, -30, 's'], [-26, -34], [-20, -44], [-30, -74, 's'], [0, -56], [10, -42], [22, -60, 's'], [26, -26], [17, 14]]), { ...WHITE, sx: 6, sy: 6, blur: 4, w: 5 }); F.sub(G, { x, y, rot, s }); };
export const fry = (x, y, rot, l = 60, w = 13, bend = 0) => { const t = tube([[0, 0, w / 2], [bend, -l / 2, w / 2], [0, -l, w / 2]], { cap0: 0.35, cap1: 0.35 });
  return at(x, y, rot, 1, cel(t.d, { fill: P.FRY, shade: P.FRYS, shadeOp: 0.8, glow: '#FFF0A8', glowOp: 0.9, sx: 5, sy: 2, lx: 3, ly: 3, blur: 1, w: 4 })); };
export const shadow = (x, y, rx, ry = rx * 0.13, op = 0.28) => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#17355E" opacity="${op}"/>`, 6);
export const crumb = (x, y, r, rot = 0) => `<path transform="translate(${x} ${y}) rotate(${rot})" d="${C([[-r * 1.15, -r * 0.2, 's'], [-r * 0.2, -r, 's'], [r * 0.5, -r * 0.55, 's'], [r * 1.15, -r * 0.1, 's'], [r * 0.5, r * 0.9, 's'], [-r * 0.6, r * 0.7, 's']])}" fill="${r > 6 ? '#FFD27A' : '#F0AC4C'}" stroke="#7A3F1C" stroke-width="${r > 4 ? 2.6 : 2.1}"/>`;
// Head frame: local origin between the eyes; the head outline points are merged into the body outline so there is never a neck seam.
export const frame = (x, y, rot = 0, s = 1, flip = 1) => { const a = rot * Math.PI / 180, c = Math.cos(a), n = Math.sin(a);
  return { pts: ps => ps.map(([px, py, m]) => { const u = px * s * flip, v = py * s; const q = [x + u * c - v * n, y + u * n + v * c]; return m ? [...q, m] : q; }),
    g: body => `<g transform="translate(${x} ${y}) rotate(${rot}) scale(${s * flip} ${s})">${body}</g>`, x, y, rot, s, flip }; };
export const skull = [[-80, 74], [-96, 26], [-90, -30], [-52, -78], [8, -92], [64, -74], [94, -26], [94, 28], [82, 74]];
export const note = (x, y, rot, s = 1) => at(x, y, rot, s, `<g fill="${INK}"><ellipse cx="0" cy="0" rx="11" ry="8.5" transform="rotate(-20)"/>` + `<path d="M7-2V-46C16-40 30-38 27-18C24-30 16-31 12-31V-2Z"/></g>`);
