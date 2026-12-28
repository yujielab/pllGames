// swatted.mjs: Nabs, flat as a pancake for one second. swatted({ spatula }) about 660 wide, origin = bottom centre (he lies on y = 0).
import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K, svg } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, blush, tuft, shadow } from './gull_parts.mjs';
import { quill, looseFeather } from './swoop.mjs';
import { star } from './hud_parts.mjs';
const W = 6.4;
// Cuven's spatula, blade centre at 0,0, handle going up; s = length of the handle
export function spatula() {
  const F = new Fig({ contour: 4, dx: 1.8, dy: 2.6 }), steel = { fill: '#DCE9F5', shade: '#7F97BC', glow: '#FFFFFF', glowOp: .9, sx: 12, sy: 12, lx: 8, ly: 8, blur: 8, w: W };
  F.part(tube([[0, -70, 9], [6, -120, 7], [-2, -170, 9]]).d, { ...steel, sx: 4 });
  F.part(tube([[-3, -160, 13], [-4, -230, 18], [4, -330, 17], [6, -350, 15]]).d, { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFB39A', sx: 8, sy: 6, blur: 5, w: W, over: line([[-13, -190], [-15, -240], [-9, -290]], 6, { color: '#fff', taper: [.4, .3] }) });
  F.part(C([[-26, -84, 's'], [26, -84, 's'], [58, -40], [80, 40], [78, 70, 's'], [0, 82], [-78, 70, 's'], [-80, 40], [-58, -40]]), { ...steel, over: [-34, 0, 34].map(x => dab(tube([[x * .7, -28, 6.5], [x * 1.1, 40, 7.5]]).d, INK)).join('') + line([[-62, 40], [-50, -14], [-34, -52]], 7, { color: '#fff', taper: [.3, .3] }) });
  return String(F);
}
export function swatted({ spat = true, stars = true } = {}) {
  const F = new Fig({ contour: 4.4, dx: 2, dy: 3 });
  // wings splayed out flat, feathers still trembling
  for (const m of [-1, 1]) { const q = a => a.map(([x, y, w]) => [x * m, y, w]);
    quill(F, q([[214, -62, 15], [262, -86, 19], [316, -110, 13]]), { r: 6, w: W }); quill(F, q([[220, -48, 16], [286, -52, 20], [346, -62, 14]]), { r: 6.5, w: W });
    quill(F, q([[212, -32, 16], [280, -20, 20], [336, -18, 14]]), { r: 6.5, w: W }); quill(F, q([[196, -20, 15], [246, 4, 19], [292, 18, 13]]), { r: 6, w: W });
    F.part(tube(q([[140, -58, 36], [190, -56, 34], [226, -46, 27]])).d, { ...GREY, w: W }); }
  // one foot still sticks up behind him
  F.part(tube([[158, -84, 11], [186, -112, 10], [178, -148, 11]]).d, { ...PINK, w: W });
  { const G = new Fig({ contour: 4 }); G.part(C([[-13, 10, 's'], [13, 10, 's'], [24, -14], [56, -30], [70, -48], [60, -64], [36, -60, 's'], [30, -82], [6, -92], [-14, -80], [-16, -58, 's'], [-38, -66], [-56, -56], [-50, -34], [-24, -14]]), { ...PINK, w: W, over: line([[5, 0], [26, -28], [52, -46]], 5, { color: '#B8402B' }) + line([[0, 0], [4, -36], [8, -74]], 5, { color: '#B8402B' }) + line([[-5, 0], [-22, -28], [-42, -48]], 5, { color: '#B8402B' }) }); F.sub(G, { x: 178, y: -150, rot: 12, s: .92 }); }
  tuft(F, -146, -112, -30, .84);
  // the pancake: thick rim, soft top
  F.part(C([[-226, -66], [-206, -98], [-140, -122], [-40, -134], [60, -132], [150, -118], [212, -94], [228, -62], [226, -36], [190, -8], [90, 8], [-10, 11], [-110, 7], [-194, -10], [-226, -38]]), { ...WHITE, sx: 10, sy: 22, blur: 12, w: W,
    detail: soft(dab(C([[-214, -62], [-150, -26], [0, -10], [150, -24], [216, -62], [230, 30, 'c'], [-230, 30, 'c']]), P.WS, .55), 7) + blush(-172, -60, 24, 15, .8) + blush(176, -60, 24, 15, .8),
    over: line([[-214, -58], [-176, -34], [-120, -20]], 5, { color: '#9DB0CC', taper: [.1, .1] }) + line([[214, -58], [178, -34], [124, -20]], 5, { color: '#9DB0CC', taper: [.1, .1] }) });
  const o = [];
  // splayed beak
  o.push(cel(C([[-126, -52, 's'], [-70, -66], [0, -60], [76, -66], [130, -50, 's'], [104, -8], [40, 8], [-34, 8], [-100, -8]]), { fill: P.RED, w: W, detail: dab(C([[-130, -60, 'c'], [130, -60, 'c'], [118, -34, 'c'], [0, -26], [-114, -34, 'c']]), P.W) + line([[-116, -34], [0, -26], [120, -34]], 4.4, { taper: [1, 1] }) }));
  o.push(cel(C([[-118, -28, 's'], [-70, -10], [0, -4], [72, -10], [122, -28, 's'], [116, 0], [60, 20], [0, 24], [-62, 20], [-112, 2]]), { ...YEL, sx: 8, sy: 9, blur: 6, w: W, over: dab(ellipse(84, 4, 17, 8), P.COR) }));
  o.push(cel(C([[-150, -44, 's'], [-134, -66], [-80, -82], [-30, -78], [0, -84], [34, -78], [86, -82], [136, -66], [152, -42, 's'], [138, -34, 's'], [80, -48], [0, -42], [-80, -48], [-138, -34, 's']]), { ...YEL, sx: 8, sy: 11, blur: 7, w: W, over: shine(-72, -68, 24, 5.5, -6, .9) }));
  o.push(cel(C([[-70, -6, 's'], [-40, -14], [-10, -6, 's'], [-14, 22], [-22, 48], [-50, 58], [-76, 44], [-78, 18]]), { fill: P.TON, shade: '#B82F50', glow: '#FFA5A0', sx: 7, sy: 8, lx: 6, ly: 6, blur: 5, w: W, over: line([[-42, 0], [-46, 20], [-48, 38]], 5.5, { color: '#B82F50' }) }));
  // eyes: two sizes, two directions
  o.push(eye(-58, -118, 122, 84, { rot: -6, look: [.75, .5], pw: .3, ph: .42, line: 6 }), eye(62, -122, 106, 74, { rot: 8, look: [-.7, -.55], pw: .24, ph: .34, line: 6 }));
  o.push(line([[-136, -182], [-86, -206], [-34, -186]], 20, { taper: [.3, .5] }), line([[34, -192], [74, -182], [118, -204]], 18, { taper: [.5, .3] }));
  F.raw(...o);
  let v = '';
  if (stars) { // halo of stars
    v = '<g transform="translate(0 -26)">';
    v += line([[-190, -262], [-120, -296], [0, -308], [60, -306], [96, -300]], 6, { color: '#fff', taper: [.1, .1] }) + line([[-196, -240], [-110, -214], [10, -206]], 6, { color: '#fff', taper: [.1, .1] });
    v += at(-196, -250, -14, 1, star(0, 0, 27, 5)) + at(-92, -300, 10, 1, star(0, 0, 21, 5)) + at(28, -308, -8, 1, star(0, 0, 25, 5)) + at(-30, -222, 20, 1, star(0, 0, 32, 5)) + '</g>'; }
  const jig = [[-390, -80, -372, -46, -388, -10], [-416, -70, -400, -44, -414, -18], [386, -88, 372, -52, 386, -14], [412, -76, 400, -50, 412, -24]].map(a => line([[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]], 6, { taper: [.1, .1] })).join('');
  const sp = spat ? at(226, -372, 30, 1, spatula()) + [[118, -322, 142, -294, 176, -272], [98, -304, 124, -270, 164, -246]].map(a => line([[a[0], a[1]], [a[2], a[3]], [a[4], a[5]]], 6, { taper: [.1, .1] })).join('') : '';
  return shadow(0, 14, 330, 26, .3) + F + jig + v + sp + looseFeather(-300, -190, 30, .62) + looseFeather(330, -170, -30, .6, P.B);
}
export default () => svg(1000, 860, '<rect width="1000" height="860" fill="#BFE8EA"/>', at(470, 740, 0, 1, swatted()));
