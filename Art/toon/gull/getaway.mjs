import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, footD, blush, tuft, fry, crumb, frame, skull } from './parts.mjs';
import { burger } from './props.mjs';
const dust = (F, x, y, s, flip = 1) => { const G = new Fig({ contour: 3.2 });
  G.part(C([[-74, 16], [-92, -4], [-78, -28], [-58, -30, 's'], [-52, -58], [-20, -72], [8, -58], [12, -46, 's'], [36, -56], [62, -40], [60, -22, 's'], [82, -18], [86, 6], [66, 20], [0, 24]]), { fill: '#FFF8E6', shade: '#D8B489', shadeOp: 0.85, sx: 12, sy: 15, blur: 9, w: 4.4,
    over: line([[-34, -4], [-52, -18], [-42, -40], [-16, -42], [-8, -26], [-20, -18]], 4.4, { color: '#B98F62', taper: [0.1, 0.3] }) + line([[30, 4], [22, -14], [38, -28], [54, -18], [48, -8]], 4.2, { color: '#B98F62', taper: [0.1, 0.3] }) }); F.sub(G, { x, y, sx: s * flip, sy: s }); };
export function getaway() {
  const F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(112, -392, 0, 1);
  dust(F, -318, -18, 0.62, -1); dust(F, -214, -24, 1.05);
  // whirl of feet: a blurred disc with bent legs and feet thrown out of it, clockwise
  const cx = -16, cy = -94, rx = 116, ry = 74, on = (a, k = 1) => [cx + Math.cos(a * Math.PI / 180) * rx * k, cy + Math.sin(a * Math.PI / 180) * ry * k];
  const arc = (a0, a1, k0, k1 = k0) => Array.from({ length: 9 }, (_, j) => on(a0 + (a1 - a0) * j / 8, k0 + (k1 - k0) * j / 8));
  let w = soft(`<ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.86}" ry="${ry * 0.86}" fill="#FFF6EC" opacity=".85"/>`, 7);
  F.raw(w);
  for (const [a, s, d] of [[212, 0.66, 30], [-22, 0.66, 38], [168, 0.7, 34], [22, 0.7, 40], [124, 0.74, 24], [72, 0.78, 6]]) { const [x, y] = on(a, 0.76), G = new Fig({ contour: 3.6 });
    F.part(tube([[...on(a + 44, 0.44), 5.5], [...on(a + 24, 0.62), 6.5], [x, y, 8]]).d, { ...PINK, w: 4.4, contour: 3 });
    G.part(footD, { ...PINK, w: 5.4, over: line([[10, 4], [44, 2], [78, -3]], 4, { color: '#B8402B' }) + line([[8, 12], [50, 16], [90, 17]], 4, { color: '#B8402B' }) });
    F.sub(G, { x, y, rot: a - 90 + d, s }); }
  F.raw(soft(`<ellipse cx="${cx}" cy="${cy}" rx="${rx * 0.5}" ry="${ry * 0.5}" fill="#FFF6EC"/>`, 7) +
    [[150, 420, 0.5, 0.62, P.FS], [-20, 230, 0.52, 0.6, INK], [60, 330, 0.34, 0.42, INK], [-100, 110, 0.36, 0.44, P.FS], [170, 400, 0.14, 0.24, INK]].map(([a0, a1, k, k1, c]) => line(arc(a0, a1, k, k1), 5.5, { color: c, taper: [0, 0.3], peak: 0.88 })).join(''));
  // tail streaming
  F.part(C([[-110, -262, 's'], [-170, -290], [-232, -300, 's'], [-220, -280], [-240, -264, 's'], [-218, -250], [-224, -228, 's'], [-170, -222], [-104, -204, 's']]), { ...WHITE, sx: 8, sy: 10, blur: 6, over: line([[-150, -256], [-180, -264], [-206, -266]], 3.6, { color: '#9DB0CC' }) });
  { const [t] = H.pts([[-66, -62]]); tuft(F, t[0], t[1], -58, 0.7); }
  const body = C([...H.pts(skull), [186, -250], [166, -170], [88, -128], [-30, -126], [-114, -154], [-146, -208], [-112, -274], [-36, -310]]);
  const back = [[-190, -190], [-150, -206, 's'], [-112, -196], [-60, -214], [-6, -238], [40, -306, 'c'], [-10, -340, 'c'], [-100, -340], [-200, -280]];
  F.part(body, { ...WHITE, sx: 26, detail: H.g(blush(-62, 44, 24, 18, 0.7)) + cel(C(back), { ...GREY, sx: 6, sy: 10 }) });
  // far wing hugs the burger from the other side
  F.part(tube([[226, -196, 19], [214, -160, 20], [190, -136, 18]]).d, { ...GREY });
  F.raw(at(146, -178, -9, 1.22, burger()));
  feather(F, [[236, -206, 10], [220, -224, 11], [194, -230, 9.5]], { from: 0.35, dot: 0.82 });
  feather(F, [[238, -188, 10], [222, -200, 11], [196, -204, 9.5]], { from: 0.35, dot: 0.82 });
  feather(F, [[236, -170, 10], [220, -177, 11], [198, -178, 9.5]], { from: 0.35, dot: 0.82 });
  // near wing
  feather(F, [[56, -146, 11], [92, -152, 11.5], [128, -166, 10]], { from: 0.45 });
  feather(F, [[60, -130, 11], [100, -130, 11.5], [140, -142, 10]], { from: 0.45 });
  feather(F, [[54, -116, 11], [98, -108, 11], [138, -118, 9.5]], { from: 0.45 });
  F.part(tube([[-22, -262, 30], [-46, -204, 26], [-8, -148, 23], [60, -132, 26]]).d, { ...GREY });
  const o = [];
  o.push(eye(-16, -18, 62, 90, { rot: -3, look: [0.55, -0.15], pw: 0.4, ph: 0.44 }), eye(44, -20, 54, 84, { rot: 4, look: [0.55, -0.15], pw: 0.42, ph: 0.44 }));
  o.push(line([[-64, -82], [-30, -112], [6, -90]], 18, { taper: [0.3, 0.5] }), line([[42, -96], [72, -110], [96, -78]], 16, { taper: [0.5, 0.3] }));
  const mouth = C([[-54, 26, 'c'], [0, 44], [70, 40], [150, 34, 'c'], [140, 84], [108, 124], [50, 134], [-6, 110], [-42, 66]]);
  o.push(cel(mouth, { fill: P.RED, w: 4.6, detail: dab(C([[-10, 126], [10, 92], [48, 82], [76, 92], [110, 88], [128, 110], [90, 150]]), P.TON) + dab(C([[-60, 20, 'c'], [0, 40], [70, 30], [156, 20, 'c'], [156, 66, 'c'], [70, 70], [0, 68], [-44, 46]]), '#FFFDF6') + line([[-46, 47], [0, 68], [70, 70], [156, 66]], 3.6, { taper: [1, 1] }) }));
  o.push(cel(C([[-46, 58, 's'], [-24, 88], [12, 108], [60, 116], [104, 106], [138, 84, 's'], [136, 112], [104, 140], [48, 148], [-8, 130], [-40, 94]]), { ...YEL, over: `<ellipse cx="102" cy="125" rx="18" ry="9" transform="rotate(-24 102 125)" fill="${P.COR}"/>` }));
  o.push(cel(C([[-58, 28, 's'], [-30, 20], [20, 4], [74, 4], [126, 8], [158, 24], [168, 50, 's'], [156, 56, 's'], [142, 45], [76, 46], [0, 50]]), { ...YEL, over: shine(40, 18, 24, 7, -2, 0.9) }));
  o.push(line([[-52, 10], [-66, 20], [-64, 38]], 5.5, { taper: [0.2, 0.2] }));
  F.raw(H.g(o.join('')));
  // speed lines and what falls off
  let v = ''; [[-350, -318, 120], [-330, -196, 84], [-352, -128, 70], [-256, -372, 110], [-120, -424, 90], [-310, -262, 60]].forEach(([x, y, l]) => v += line([[x, y], [x + l / 2, y - 1], [x + l, y]], 6, { taper: [0, 0.4], peak: 0.8 }));
  v += at(-226, -150, -20, 1, cel(ellipse(0, 0, 21, 17), { fill: '#A9D65A', shade: '#4E9A3A', sx: 4, sy: 4, blur: 3, w: 4.2, over: `<ellipse rx="12" ry="9" fill="none" stroke="#5FA63E" stroke-width="3"/>` })) + fry(-300, -86, 64, 46, 13, 4);
  return at(0, 0, 0, 0.94, v + F.toString());
}
