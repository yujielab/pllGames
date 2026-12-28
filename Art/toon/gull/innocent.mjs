import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
import { flat } from './props.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, foot, leg, blush, tuft, fry, crumb, frame, skull, note } from './parts.mjs';
export function innocent() {
  const F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(28, -352, -9, 1);
  F.part(C([[-86, -96, 's'], [-140, -90], [-188, -78, 's'], [-182, -62], [-162, -56, 's'], [-156, -42], [-128, -38, 's'], [-60, -44]]), { ...WHITE, sx: 8, sy: 10, blur: 6 });
  leg(F, [[-44, -60, 9], [-46, -34, 8], [-44, -20, 9]]); leg(F, [[38, -60, 9], [40, -34, 8], [38, -20, 9]]);
  foot(F, -42, -22, { sx: -0.86, sy: 0.86 }); foot(F, 38, -22, { s: 0.92 });
  { const [t] = H.pts([[-72, -52]]); tuft(F, t[0], t[1], -34, 0.66); }
  const body = C([...H.pts(skull), [138, -232], [172, -150], [150, -72], [72, -38], [-26, -35], [-112, -56], [-154, -116], [-134, -196]]);
  F.part(body, { ...WHITE, sx: 28, over: H.g(blush(-58, 54, 24, 18, 0.7)) + crumb(74, -206, 5, 20) + crumb(52, -176, 3.6, 70) + crumb(92, -160, 4, 0) + line([[52, -54], [96, -64], [130, -96]], 4, { color: '#9DB0CC' }) });
  // near wing tucked behind the back, elbow out
  feather(F, [[-146, -138, 11], [-180, -146, 11.5], [-212, -138, 9.5]], { from: 0.35, dot: 0.8 });
  feather(F, [[-142, -118, 11], [-178, -120, 11.5], [-210, -108, 9.5]], { from: 0.35, dot: 0.8 });
  feather(F, [[-134, -100, 11], [-168, -96, 11], [-196, -82, 9.5]], { from: 0.35, dot: 0.8 });
  const wing = C([[-84, -256], [-46, -240], [-46, -190], [-82, -134], [-124, -92], [-150, -96], [-168, -124], [-168, -164], [-154, -206], [-124, -242]]);
  F.part(wing, { ...GREY, over: line([[-66, -210], [-86, -168], [-124, -130]], 4) + line([[-98, -210], [-122, -174], [-146, -150]], 4) });
  const o = [];
  o.push(eye(-16, -10, 60, 88, { rot: -3, look: [0.55, -1] }), eye(42, -12, 52, 82, { rot: 4, look: [0.55, -1] }));
  o.push(line([[-54, -88], [-26, -116], [12, -100]], 18, { taper: [0.3, 0.5] }), line([[42, -108], [70, -120], [92, -90]], 16, { taper: [0.5, 0.3] }));
  const beak = C([[-40, 38], [-14, 24], [24, 14], [68, 16], [104, 26], [130, 14, 's'], [148, 28], [148, 58, 's'], [130, 66], [102, 62], [64, 82], [16, 88], [-26, 76], [-44, 56]]);
  o.push(cel(beak, { ...YEL, over: `<ellipse cx="74" cy="68" rx="17" ry="9" transform="rotate(-24 74 68)" fill="${P.COR}"/>` + shine(20, 32, 20, 7, -8, 0.9) }));
  o.push(`<ellipse cx="143" cy="39" rx="9.5" ry="15" transform="rotate(-4 143 39)" fill="${P.RED}" stroke="${INK}" stroke-width="4.4"/>`);
  o.push(line([[-54, 40], [-46, 54], [-8, 56], [50, 50], [104, 44]], 4.6, { taper: [0.6, 0.05], peak: 0.15 }), line([[-50, 34], [-58, 42], [-56, 54]], 5, { taper: [0.2, 0.2] }));
  const r = K.rng(11), ring = [];
  for (let i = 0; i < 400 && ring.length < 27; i++) { const a = 0.72 + r() * 2.8, k = 1.08 + r() * 0.26, q = [7.5, 3.4, 5.2, 3, 6.2][ring.length % 5], x = 38 + Math.cos(a) * 92 * k, y = 42 + Math.sin(a) * 50 * k; if (ring.every(c => Math.hypot(c[0] - x, c[1] - y) > c[2] + q + 2.5)) ring.push([x, y, q]); }
  ring.push([-44, 20, 5], [-20, 40, 5], [66, 28, 5.5], [20, 74, 4.5], [-8, 72, 6.5]);
  ring.forEach(([x, y, q], i) => o.push(crumb(x, y, q, i * 50)));
  F.raw(H.g(o.join('')));
  F.raw(line([[196, -362], [210, -376], [226, -374]], 5, { taper: [0.3, 0.1] }), line([[200, -336], [220, -334], [232, -324]], 5, { taper: [0.3, 0.1] }), note(206, -410, 8, 0.95), note(158, -458, -12, 0.75));
  return F.toString();
}
export const post = () => { const o = [], w = C([[-150, 0, 's'], [150, 0, 's'], [142, 80], [149, 204, 's'], [90, 219], [0, 224], [-90, 219], [-147, 204, 's'], [-140, 80]]);
  o.push(cel(w, { fill: '#C98B5A', shade: '#7C4A34', shadeOp: 0.6, glow: '#F0C08C', sx: 46, sy: 0, lx: 14, ly: 0, blur: 14, w: 5.5, over: line([[-90, 40], [-84, 110], [-92, 190]], 4, { color: '#8A5536' }) + line([[-20, 60], [-14, 120], [-18, 215]], 4, { color: '#8A5536' }) + line([[70, 40], [64, 90], [72, 160]], 4, { color: '#8A5536' }) }));
  o.push(cel(ellipse(0, 2, 152, 26), { fill: '#EBC08F', shade: '#B8764A', sx: 10, sy: 8, blur: 6, w: 5.5, over: `<g fill="none" stroke="#B8764A" stroke-width="3.4"><ellipse cx="6" cy="2" rx="104" ry="15"/><ellipse cx="10" cy="2" rx="56" ry="7"/></g>` })); o.push(at(70, 38, 78, 1, fry(10, -4, 84, 52, 13, 3) + flat())); return o.join(''); };
