// Nabs on his back on a mooring post, legs crossed, one wing behind his head, a cone of fries on his belly. Post top at y = 0, he is about 470 wide and 330 high.
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K, svg, g } from './toon.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, foot, leg, blush, tuft, fry, crumb, frame, skull } from './gull_parts.mjs';
import { cone } from './gull_props.mjs';
export function nabsFeast() {
  const F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(-128, -196, -16, 1);
  // tail feathers squashed flat under him
  F.part(C([[120, -40, 's'], [176, -44], [222, -30, 's'], [212, -16], [226, -4, 's'], [180, 4], [110, -4, 's']]), { ...WHITE, sx: 8, sy: 8, blur: 5 });
  // legs crossed in the air
  leg(F, [[116, -70, 9], [168, -140, 8.5], [200, -96, 8], [208, -34, 8.5]]); foot(F, 208, -28, { s: .84 });
  leg(F, [[100, -90, 9], [156, -164, 8.5], [210, -176, 8], [250, -164, 8.5]]); foot(F, 252, -160, { rot: -70, s: .96 });
  // far wing is the pillow
  F.part(tube([[-150, -90, 25], [-236, -92, 25], [-276, -156, 23], [-226, -214, 21]]).d, { ...GREY });
  { const [t] = H.pts([[-50, -76]]); tuft(F, t[0], t[1], -36, .66); }
  const body = C([...H.pts(skull), [-14, -176], [46, -212], [122, -190], [160, -112], [134, -34], [58, -6], [-60, -2], [-164, -10], [-204, -52]]);
  F.part(body, { ...WHITE, sx: 24, detail: H.g(blush(-58, 54, 24, 18, .7)) + cel(C([[-240, -120], [-160, -86], [-70, -62], [20, -44], [110, -40], [170, -60], [170, 30], [-240, 30]]), { ...GREY, sx: 8, sy: 10, blur: 9, w: 4.2 }), over: [[84, -130, 5, 20], [102, -104, 4, 60], [-40, -120, 4.5, 10], [-22, -90, 5.4, 40], [66, -70, 4, 0], [-70, -96, 3.6, 0]].map(q => crumb(...q)).join('') });
  F.raw(at(44, -140, 9, 1.18, cone()));
  // near wing holds the cone on the belly
  const arm = tube([[-96, -118, 25], [-84, -52, 24], [-24, -34, 23], [18, -74, 22]]);
  F.part(arm.d, GREY);
  feather(F, [[6, -72, 11], [38, -92, 11.5], [74, -92, 9.5]], { from: .45 }); feather(F, [[10, -90, 11], [38, -114, 11.5], [76, -118, 9.5]], { from: .45 }); feather(F, [[12, -108, 11], [36, -136, 11.5], [68, -146, 9.5]], { from: .45 });
  const o = [];
  o.push(eye(-16, -10, 60, 88, { rot: -3, look: [.5, .55], lid: .5, lidRot: 3, lidColor: P.LID, under: .1 }), eye(42, -12, 52, 82, { rot: 4, look: [.5, .55], lid: .48, lidRot: -3, lidColor: P.LID, under: .1 }));
  o.push(line([[-56, -78], [-28, -98], [8, -84]], 18, { taper: [.3, .5] }), line([[40, -96], [68, -108], [92, -80]], 16, { taper: [.5, .3] }));
  o.push(cel(C([[-46, 48], [-24, 28], [22, 14], [70, 18], [118, 34], [144, 54], [146, 78, 's'], [134, 84, 's'], [114, 78], [84, 84], [40, 74], [4, 80], [-30, 70]]), { ...YEL, over: shine(34, 32, 22, 7, 2, .9) }));
  o.push(fry(74, 88, 58, 96, 15, 5), fry(60, 92, 74, 84, 14, -4));
  o.push(cel(C([[-34, 66, 's'], [-14, 80], [14, 80], [40, 74], [66, 82], [88, 84], [108, 78, 's'], [110, 94], [84, 112], [32, 116], [-14, 100]]), { ...YEL, over: `<ellipse cx="80" cy="100" rx="18" ry="8" transform="rotate(-10 80 100)" fill="${P.COR}"/>` }));
  o.push(line([[-54, 40], [-64, 52], [-54, 68]], 5, { taper: [.2, .2] }));
  o.push([[-30, 84, 5, 0], [-14, 108, 6.4, 50], [14, 126, 4, 20], [118, 104, 4.6, 80], [40, 128, 6, 100], [-44, 72, 4, 10]].map(q => crumb(...q)).join(''));
  F.raw(H.g(o.join('')));
  const bits = [[-240, -8, 6, 10], [-212, 2, 4, 60], [-70, 8, 6, 30], [-30, 12, 4, 80], [30, 10, 5, 10], [92, 12, 7, 50], [140, 6, 4, 0], [196, -224, 5, 30], [170, -252, 4, 80], [-20, -330, 5, 10], [30, -350, 4, 40]].map(q => crumb(...q)).join('');
  return F.toString() + bits + fry(-206, 6, 74, 52, 14, 4);
}
// a fat mooring post with a turn of rope: top at y = 0, foot at y = h
export function mooring(h = 215) {
  const w = C([[-196, 0, 's'], [196, 0, 's'], [180, h * .42], [186, h - 19, 's'], [100, h - 1], [0, h + 4], [-100, h - 1], [-186, h - 19, 's'], [-180, h * .42]]), o = [];
  o.push(cel(w, { fill: '#C98B5A', shade: '#7C4A34', shadeOp: .65, glow: '#F0C08C', sx: 50, sy: 0, lx: 14, ly: 0, blur: 16, w: 5.5, over: [[-130, 40, 0], [-60, 60, 1], [30, 50, 2], [110, 40, 3]].map(([x, y, i]) => line([[x, y], [x + 8, h * .55], [x - 2, h - 20]], 4, { color: '#8A5536' })).join('') }));
  o.push(cel(ellipse(0, 2, 198, 30), { fill: '#EBC08F', shade: '#B8764A', sx: 10, sy: 8, blur: 6, w: 5.5, over: `<g fill="none" stroke="#B8764A" stroke-width="3.4"><ellipse cx="6" cy="3" rx="140" ry="18"/><ellipse cx="10" cy="3" rx="76" ry="9"/></g>` }));
  for (const y of [h * .48, h * .48 + 24, h * .48 + 48]) { const t = tube([[-186, y - 6, 13], [-90, y + 12, 14], [10, y + 17, 14], [110, y + 11, 14], [187, y - 6, 13]], { cap0: .6, cap1: .6 });
    o.push(cel(t.d, { fill: '#F0CB8B', shade: '#B5733A', glow: '#FFF0C4', sx: 3, sy: 7, lx: 2, ly: 4, blur: 3, w: 4.6, detail: Array.from({ length: 15 }, (_, i) => { const a = t.at((i + .3) / 15), b = t.at((i + .95) / 15); return `<path d="M${a.l}Q${(a.p[0] + b.p[0]) / 2 + 3} ${a.p[1]} ${b.r}" fill="none" stroke="#A9682F" stroke-width="3.4"/>`; }).join('') })); }
  return o.join('');
}
export default () => svg(1000, 1000, `<rect width="1000" height="1000" fill="#CDEEF0"/>`, g({ x: 480, y: 620, s: 1.5 }, mooring(), nabsFeast()));
