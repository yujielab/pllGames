// Nabs racing off with the burger, four drawings. runGull(i): world units of toon/gull (feet on y = 0, facing right), construction from toon/gull/getaway.mjs.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, footD, blush, fry, frame, skull } from '../../toon/gull/parts.mjs';
import { wave } from './flutter.mjs';
// inked dust: age 0 = small and tight, 3 = torn into two wisps
function dust(F, x, y, s, age, flip = 1) {
  const G = new Fig({ contour: 3.2 }), o = { fill: '#FFF8E6', shade: '#D8B489', shadeOp: .85, sx: 12, sy: 15, blur: 9, w: 4.4 }, cu = { color: '#B98F62', taper: [.1, .3] };
  if (age === 0) G.part(C([[-46, 14], [-60, -2], [-48, -22], [-34, -24, 's'], [-26, -46], [0, -52], [20, -38], [24, -26, 's'], [44, -28], [56, -8], [42, 14], [0, 18]]), { ...o, over: line([[-14, -8], [-24, -22], [-8, -34], [6, -24]], 4.2, cu) });
  else if (age === 1) G.part(C([[-74, 16], [-92, -4], [-78, -28], [-58, -30, 's'], [-52, -58], [-20, -72], [8, -58], [12, -46, 's'], [36, -56], [62, -40], [60, -22, 's'], [82, -18], [86, 6], [66, 20], [0, 24]]), { ...o, over: line([[-34, -4], [-52, -18], [-42, -40], [-16, -42], [-8, -26], [-20, -18]], 4.4, cu) + line([[30, 4], [22, -14], [38, -28], [54, -18], [48, -8]], 4.2, cu) });
  else if (age === 2) G.part(C([[-84, 12], [-112, 0], [-108, -28], [-84, -34, 's'], [-88, -62], [-58, -84], [-30, -70, 's'], [-14, -96], [22, -96], [36, -70, 's'], [66, -78], [88, -56], [78, -34, 's'], [104, -30], [110, -4], [84, 14], [30, 8, 's'], [0, 16], [-34, 8, 's']]), { ...o, over: line([[-54, -18], [-74, -34], [-60, -58], [-38, -50], [-42, -34]], 4.4, cu) + line([[4, -34], [-8, -58], [10, -76], [26, -62], [18, -48]], 4.2, cu) + line([[58, -10], [50, -30], [70, -44], [82, -30]], 4.2, cu) });
  else { G.part(C([[-112, -6], [-126, -26], [-106, -40, 's'], [-100, -60], [-74, -62], [-62, -44, 's'], [-44, -34], [-54, -14], [-82, -6]]), { ...o, sx: 6, sy: 8, blur: 5, over: line([[-86, -20], [-96, -34], [-80, -44]], 4, cu) }); G.part(C([[10, -58], [-6, -76], [10, -94, 's'], [22, -112], [46, -106], [52, -90, 's'], [76, -84], [72, -62], [42, -52]]), { ...o, sx: 6, sy: 8, blur: 5, over: line([[34, -66], [22, -80], [38, -92]], 4, cu) }); G.part(C([[84, -4], [74, -18], [88, -30], [108, -28], [116, -12], [102, 0]]), { ...o, sx: 5, sy: 6, blur: 4 }); }
  F.sub(G, { x, y, sx: s * flip, sy: s });
}
// the stolen burger rattles: lettuce and cheese jump, the bun lifts
function burger(i) {
  const o = [], B = { fill: '#F0A347', shade: '#B85A1E', shadeOp: .75, glow: '#FFDC92', glowOp: .9, sx: 7, sy: 9, lx: 6, ly: 7, blur: 6, w: 4.6 }, u = [0, 5, 1, 7][i], j = (x, k = 5) => k * Math.sin(i * Math.PI / 2 + x / 17), sh = a => a.map(p => [p[0], p[1] - u, ...p.slice(2)]);
  o.push(cel(C([[-56, 22, 's'], [0, 28], [56, 22, 's'], [54, 40], [36, 50], [0, 53], [-36, 50], [-54, 40]]), B));
  o.push(cel(C([[-62, 8], [-40, 2], [0, 6], [40, 2], [62, 8], [62, 24], [40, 32], [0, 34], [-40, 32], [-62, 24]]), { fill: '#8A4A2E', shade: '#4C2230', sx: 5, sy: 6, blur: 4, w: 4.6 }));
  o.push(cel(C([[-62, 2, 'c'], [0, -6], [62, 2, 'c'], [48, 10], [34, 26 + j(34, 6), 's'], [18, 11], [-6, 12], [-26, 32 + j(-26, 7), 's'], [-42, 11]]), { fill: '#FFCB3D', shade: '#EE8F1E', sx: 3, sy: 5, blur: 2, w: 4.2 }));
  o.push(cel(C([...sh([[-68, -8 + j(-68, 4)], [-56, -16], [0, -14], [56, -16], [69, -8 + j(69, 4)]]), [62, 4], [48, -1], [36, 8 + j(36)], [22, 0], [8, 9 + j(8)], [-6, 1], [-20, 9 + j(-20)], [-34, 0], [-48, 8 + j(-48)], [-60, 3]]), { fill: '#7CCB4B', shade: '#2F8A3E', glow: '#D2F08C', sx: 3, sy: 4, lx: 3, ly: 3, blur: 2, w: 4.4 }));
  o.push(`<g transform="translate(0 ${-u}) rotate(${[0, -2, 1, 3][i]})">` + cel(C([[-60, -12, 's'], [-62, -32], [-40, -58], [0, -67], [40, -58], [62, -32], [60, -12, 's'], [0, -8]]), { ...B, over: shine(-30, -46, 13, 6, -34, .85) + [[-6, -54, 10], [16, -48, 30], [34, -36, 50], [-10, -36, -15], [12, -28, 20], [-36, -26, -40], [38, -20, 30]].map(([x, y, r]) => `<ellipse cx="${x}" cy="${y}" rx="5" ry="3.2" transform="rotate(${r} ${x} ${y})" fill="#FFF3CF" stroke="#A8541C" stroke-width="1.6"/>`).join('') }) + '</g>');
  return o.join('');
}
const POSE = [{ up: 0, rot: 0, jaw: 0, hy: 0, hr: 0, look: [.55, -.15] }, { up: -13, rot: -2.5, jaw: 17, hy: -9, hr: -3, look: [.5, -.25] }, { up: -3, rot: 1, jaw: 3, hy: 4, hr: 2, look: [.55, -.05] }, { up: -15, rot: -1, jaw: -15, hy: -5, hr: -1, look: [.45, -.2] }];
/** What stays behind: dust, speed lines, a slice of pickle and a chip that have tumbled out. */
export function gullTrail(i = 0) {
  const F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }); let v = '';
  for (const [b, x0] of [[0, -170], [2, -176]]) { const k = (i - b + 4) % 4; dust(F, x0 - k * 62, -20 - k * 4, [.72, .94, .98, .96][k], k, b ? -1 : 1); }
  [[-330, -318, 120, 0], [-310, -196, 84, 2], [-330, -128, 70, 1], [-236, -372, 110, 3], [-110, -424, 90, 1], [-290, -262, 60, 2]].forEach(([x, y, l, o]) => { const k = (i + o) % 4, L = l * [.7, 1.1, .85, .45][k], X = x + 40 - k * 26; v += line([[X, y], [X + L / 2, y - 1], [X + L, y]], [6, 6, 5.5, 4.5][k], { taper: [0, .4], peak: .8 }); });
  const k1 = i, k2 = (i + 2) % 4;   // a slice of pickle and a chip tumble out and fall behind
  v += at(-130 - k1 * 58, -190 + [30, 0, 14, 62][k1], -20 - k1 * 55, 1, cel(ellipse(0, 0, 21, [17, 11, 17, 8][k1]), { fill: '#A9D65A', shade: '#4E9A3A', sx: 4, sy: 4, blur: 3, w: 4.2, over: `<ellipse rx="12" ry="${[9, 5, 9, 3][k1]}" fill="none" stroke="#5FA63E" stroke-width="3"/>` })) + fry(-150 - k2 * 62, -104 + [10, -14, 6, 48][k2], 64 - k2 * 70, 46, 13, 4);
  return at(0, 0, 0, .94, v + F.toString());
}
/** `trail` = with what stays behind it, `cross` = it has had enough and does the chasing: brows down, beak wide open. */
export function runGull(i = 0, { trail = true, cross = false } = {}) {
  const q = cross ? { ...POSE[i], jaw: [16, 26, 12, 24][i], look: [.62, .02] } : POSE[i], F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(112, -392 + q.hy, q.hr, 1);
  // whirl of feet: five feet on a wheel, a quarter turn a frame; no two drawings alike, blur arcs trail behind the feet
  const cx = -16, cy = -104, rx = 116, ry = 72, on = (a, k = 1) => [cx + Math.cos(a * Math.PI / 180) * rx * k, cy + Math.sin(a * Math.PI / 180) * ry * k];
  const arc = (a0, a1, k0, k1 = k0) => Array.from({ length: 9 }, (_, j) => on(a0 + (a1 - a0) * j / 8, k0 + (k1 - k0) * j / 8));
  F.raw(soft(`<ellipse cx="${cx}" cy="${cy}" rx="${rx * .86}" ry="${ry * .86}" fill="#FFF6EC" opacity=".85"/>`, 7));
  const feet = [[72, .78, 6], [148, .72, 28], [212, .66, 32], [292, .62, 40], [2, .72, 38]].map(([a, s, d], n) => [a + i * 90 + [0, 7, -5, 4, -7][(n + i) % 5], s + [0, .05, -.03, .04][(n + i) % 4], d]).sort((a, b) => Math.sin(a[0] * Math.PI / 180) - Math.sin(b[0] * Math.PI / 180));
  for (const [a, s, d] of feet) { const [x, y] = on(a, .76), G = new Fig({ contour: 3.6 }), low = Math.sin(a * Math.PI / 180);
    F.part(tube([[...on(a + 44, .44), 5.5], [...on(a + 24, .62), 6.5], [x, y, 8]]).d, { ...PINK, w: 4.4, contour: 3 });
    G.part(footD, { ...PINK, w: 5.4, over: line([[10, 4], [44, 2], [78, -3]], 4, { color: '#B8402B' }) + line([[8, 12], [50, 16], [90, 17]], 4, { color: '#B8402B' }) });
    F.sub(G, { x, y, rot: a - 90 + d, sx: s * (1 - .16 * Math.max(0, low)), sy: s }); }
  F.raw(soft(`<ellipse cx="${cx}" cy="${cy}" rx="${rx * .5}" ry="${ry * .5}" fill="#FFF6EC"/>`, 7) + [[150, 420, .5, .62, P.FS], [-20, 230, .52, .6, INK], [60, 330, .34, .42, INK], [-100, 110, .36, .44, P.FS], [170, 400, .14, .24, INK]].map(([a0, a1, k, k1, c]) => line(arc(a0 + i * 90, a1 + i * 90, k, k1), 5.5, { color: c, taper: [0, .3], peak: .88 })).join(''));
  // upper body in its own figure, it hops
  const U = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), tl = p => wave(p, { from: [-110, -240], dir: [-1, .02], amp: 19, len: 270, ph: i, grow: 125 });
  U.part(C(tl([[-110, -262, 's'], [-170, -290], [-232, -300, 's'], [-220, -280], [-240, -264, 's'], [-218, -250], [-224, -228, 's'], [-170, -222], [-104, -204, 's']])), { ...WHITE, sx: 8, sy: 10, blur: 6, over: line(tl([[-150, -256], [-180, -264], [-206, -266]]), 3.6, { color: '#9DB0CC' }) });
  { const [t] = H.pts([[-66, -62]]), G = new Fig({ contour: 3 }), b = p => p.map(([x, y, m]) => { const k = Math.max(0, (-y - 14) / 60) * [0, 12, -4, -14][i]; return m ? [x + k, y, m] : [x + k, y]; });
    G.part(C(b([[-17, 14], [-26, -10], [-50, -30, 's'], [-26, -34], [-20, -44], [-30, -74, 's'], [0, -56], [10, -42], [22, -60, 's'], [26, -26], [17, 14]])), { ...WHITE, sx: 6, sy: 6, blur: 4, w: 5 }); U.sub(G, { x: t[0], y: t[1], rot: -58, s: .7 }); }
  const body = C([...H.pts(skull), [186, -250], [166, -170], [88, -128], [-30, -126], [-114, -154], [-146, -208], [-112, -274], [-36, -310]]);
  U.part(body, { ...WHITE, sx: 26, detail: H.g(blush(-62, 44, 24, 18, .7)) + cel(C([[-190, -190], [-150, -206, 's'], [-112, -196], [-60, -214], [-6, -238], [40, -306, 'c'], [-10, -340, 'c'], [-100, -340], [-200, -280]]), { ...GREY, sx: 6, sy: 10 }) });
  const b = [0, 6, -2, 4][i];   // the arms give a little with the hop
  U.part(tube([[226, -196 + b, 19], [214, -160 + b, 20], [190, -136, 18]]).d, { ...GREY });
  U.raw(at(146, -178 + b, -9 + [0, 3, -2, 1][i], 1.22, burger(i)));
  feather(U, [[236, -206 + b, 10], [220, -224 + b, 11], [194, -230 + b, 9.5]], { from: .35, dot: .82 }); feather(U, [[238, -188 + b, 10], [222, -200 + b, 11], [196, -204 + b, 9.5]], { from: .35, dot: .82 }); feather(U, [[236, -170 + b, 10], [220, -177 + b, 11], [198, -178 + b, 9.5]], { from: .35, dot: .82 });
  feather(U, [[56, -146 + b, 11], [92, -152 + b, 11.5], [128, -166 + b, 10]], { from: .45 }); feather(U, [[60, -130 + b, 11], [100, -130 + b, 11.5], [140, -142 + b, 10]], { from: .45 }); feather(U, [[54, -116 + b, 11], [98, -108 + b, 11], [138, -118 + b, 9.5]], { from: .45 });
  U.part(tube([[-22, -262, 30], [-46, -204 + b * .6, 26], [-8, -148 + b, 23], [60, -132 + b, 26]]).d, { ...GREY });
  const o = [], jaw = p => p.map(a => [a[0] - q.jaw * .1, a[1] + q.jaw * Math.max(0, Math.min(1, (a[1] - 40) / 70)) * Math.min(1, (a[0] + 60) / 90), ...a.slice(2)]);
  o.push(eye(-16, -18, 62, 90 + [0, 5, 0, -4][i], { rot: -3, look: q.look, pw: .4, ph: .44 }), eye(44, -20, 54, 84 + [0, 5, 0, -4][i], { rot: 4, look: q.look, pw: .42, ph: .44 }));
  const br = [0, -9, 3, -3][i];
  if (cross) o.push(cel(C([[-52, -44], [-46, -78], [-10, -84], [22, -52, 'c'], [-14, -48]]), { ...WHITE, w: 4.4, contour: 0 }), cel(C([[18, -52, 'c'], [38, -80], [72, -70], [74, -42], [46, -46]]), { ...WHITE, w: 4.4, contour: 0 }), line([[-72, -92 - br * .5], [-34, -84 - br * .4], [18, -46]], 20, { taper: [.25, .6] }), line([[26, -46], [62, -80 - br * .4], [98, -84 - br * .5]], 18, { taper: [.6, .25] }));
  else o.push(line([[-64, -82 + br * .5], [-30, -112 + br], [6, -90 + br]], 18, { taper: [.3, .5] }), line([[42, -96 + br], [72, -110 + br], [96, -78 + br * .5]], 16, { taper: [.5, .3] }));
  const mouth = C(jaw([[-54, 26, 'c'], [0, 44], [70, 40], [150, 34, 'c'], [140, 84], [108, 124], [50, 134], [-6, 110], [-42, 66]]));
  o.push(cel(mouth, { fill: P.RED, w: 4.6, detail: dab(C(jaw([[-10, 126], [10, 92 + [0, -6, 2, 4][i]], [48, 82 + [0, 4, -4, 6][i]], [76, 92], [110, 88 + [0, -5, 3, 0][i]], [128, 110], [90, 150]])), P.TON) + dab(C([[-60, 20, 'c'], [0, 40], [70, 30], [156, 20, 'c'], [156, 66, 'c'], [70, 70], [0, 68], [-44, 46]]), '#FFFDF6') + line([[-46, 47], [0, 68], [70, 70], [156, 66]], 3.6, { taper: [1, 1] }) }));
  o.push(cel(C(jaw([[-46, 58, 's'], [-24, 88], [12, 108], [60, 116], [104, 106], [138, 84, 's'], [136, 112], [104, 140], [48, 148], [-8, 130], [-40, 94]])), { ...YEL, over: `<ellipse cx="102" cy="${125 + q.jaw}" rx="18" ry="9" transform="rotate(-24 102 ${125 + q.jaw})" fill="${P.COR}"/>` }));
  o.push(cel(C([[-58, 28, 's'], [-30, 20], [20, 4], [74, 4], [126, 8], [158, 24], [168, 50, 's'], [156, 56, 's'], [142, 45], [76, 46], [0, 50]]), { ...YEL, over: shine(40, 18, 24, 7, -2, .9) }));
  o.push(line([[-52, 10], [-66, 20], [-64, 38]], 5.5, { taper: [.2, .2] })); U.raw(H.g(o.join('')));
  const a = q.rot * Math.PI / 180, c = Math.cos(a), s = Math.sin(a), hx = -10, hy = -150; F.sub(U, { x: hx - hx * c + hy * s, y: q.up + hy - hx * s - hy * c, rot: q.rot });
  return (trail ? gullTrail(i) : '') + at(0, 0, 0, .94, F.toString());
}
