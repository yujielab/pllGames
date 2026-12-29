// The roaring head of the chase, four frames: ears, quiff and tongue stream, jaw and eyes work. Construction from toon/cuven_chase/heads2.mjs (640 canvas, nape at PIV).
import { INK, C, cel, Fig, line, shine, tube, soft, uid } from '../../lib/toon.mjs';
import { lock, fur, FUR, FUR_S, FUR_G, CRM, CRM_S, TAN, TAN_S } from '../../toon/cuven_chase/head.mjs';
import { wave } from './flutter.mjs';
import { rimLight } from '../../toon/cuven/rim.mjs';
// the crisp light on the sunny side of the fur
const furLit = (d, o = {}) => fur({ ...o, over: rimLight(d, 8.5, 9) + (o.over || '') });
const MOUTH = '#6B1D2E', TNG = '#F4747C', TNG_S = '#C23A57';
const muzzlePaint = { fill: CRM, shade: CRM_S, shadeOp: .6, glow: '#fff', glowOp: .8, sx: 20, sy: 20, lx: 14, ly: 14, blur: 13, w: 5 };
const nose = (x = 0, y = 0, r = 0, s = 1) => `<g transform="translate(${414 + x} ${296 + y}) rotate(${r}) scale(${s}) translate(-414 -296)">` + cel(C([[414, 258], [456, 264], [472, 290], [452, 322], [414, 336], [376, 324], [356, 294], [372, 266]]), { fill: '#2C2740', shade: '#0E0A18', glow: '#7C86C4', glowOp: .7, sx: 10, sy: 10, lx: 7, ly: 8, blur: 6, w: 5, over: shine(392, 282, 15, 8, -16) }) + `</g>`;
const brow = (x, y, r, s, m = 1) => `<g transform="translate(${x} ${y}) rotate(${r}) scale(${s * m} ${s})">` + cel(C([[-46, 6], [-34, -14], [2, -20], [38, -12], [50, 8], [40, 20], [8, 16], [-28, 24]]), { fill: TAN, shade: TAN_S, glow: '#FFD79A', sx: 5, sy: 6, blur: 4, lx: 5, ly: 5, w: 4.5 }) + `</g>`;
function eggEye(cx, cy, w, h, { rot = 0, px = 0, py = 0, rx = 20, ry = 34, lid = null, lw = 5 } = {}) {
  const e = C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]]), id = uid('e');
  return `<g transform="translate(${cx} ${cy}) rotate(${rot})"><clipPath id="${id}"><path d="${e}"/></clipPath><path d="${e}" fill="#FFFDF6"/><g clip-path="url(#${id})">` + soft(`<path d="${e}" fill="none" stroke="#A9B4DC" stroke-width="10" transform="translate(4 5)" opacity=".6"/>`, 4) +
    `<ellipse cx="${px}" cy="${py}" rx="${rx}" ry="${ry}" fill="${INK}"/><ellipse cx="${px - rx * .3}" cy="${py - ry * .42}" rx="${rx * .34}" ry="${ry * .3}" fill="#fff"/><circle cx="${px + rx * .34}" cy="${py + ry * .42}" r="${rx * .15}" fill="#fff" opacity=".85"/>` +
    `<path d="M${-w} ${-h}H${w}V${lid[1]}L${-w} ${lid[0]}Z" fill="${FUR}"/><path d="M${-w} ${lid[0]}L${w} ${lid[1]}" stroke="${INK}" stroke-width="${lw * 1.2}"/></g><path d="${e}" fill="none" stroke="${INK}" stroke-width="${lw}"/></g>`;
}
// jaw: 0 = the wide roar, negative = a little more closed (the bark goes with the steps)
const POSE = [{ jaw: 0, eye: 0, brow: 0 }, { jaw: -44, eye: 6, brow: 7 }, { jaw: 10, eye: -2, brow: -5 }, { jaw: -34, eye: 4, brow: 5 }];
// frightened: teeth that chatter instead of the roar, round eyes that look back over the shoulder, brows up in the middle
const FRIGHT = [{ jaw: -92, eye: 0, brow: 0 }, { jaw: -108, eye: -7, brow: -6 }, { jaw: -88, eye: 3, brow: 3 }, { jaw: -104, eye: -4, brow: -4 }];
export function roar(i = 0, { scared = false } = {}) {
  const F = new Fig({ contour: 4 }), q = (scared ? FRIGHT : POSE)[i], ph = i, J = p => { const k = Math.max(0, Math.min(1.1, (p[1] - 390) / 230)); return [p[0] + q.jaw * -.22 * k, p[1] + q.jaw * k, ...p.slice(2)]; }, jaw = p => p.map(J);
  const far = p => wave(p, { from: [400, 0], dir: [-1, -.35], amp: 30, len: 520, ph: ph + 1, grow: 330 }), near = p => wave(p, { from: [150, 130], dir: [-1, .02], amp: 40, len: 480, ph, grow: 300 });
  const ruff = p => wave(p, { from: [250, 460], dir: [-1, 0], amp: 16, len: 300, ph: ph + 2, grow: 200 }), quiff = p => wave(p, { from: [290, 70], dir: [-1, 0], amp: 17, len: 330, ph: ph + .6, grow: 210 });
  F.part(C(far([[446, 160], [474, 104], [458, 38], [392, 0], [300, -24], [200, -62], [120, -100, 'c'], ...lock([120, -100], [24, -120], [82, -72], 1), ...lock([82, -72], [-4, -52], [84, -34], 1), ...lock([84, -34], [38, 16], [130, 0], 1), [210, 22], [300, 66], [360, 120]])), fur({ fill: '#25305F', glowOp: .35, over: line(far([[410, 40], [310, 6], [200, -34], [130, -66]]), 8, { color: FUR_G, opacity: .3 }) }));
  const skull = C(ruff([[300, 58], [392, 78], [456, 156], [474, 250], [474, 330], [460, 440], [400, 520 + q.jaw * .5], [330, 540 + q.jaw * .5], [262, 520, 'c'],
    ...lock([262, 520], [170, 540], [186, 478], -1), ...lock([186, 478], [92, 482], [136, 420], -1), ...lock([136, 420], [46, 398], [122, 350], -1), [122, 300], [130, 220], [158, 134], [220, 76]]));
  F.part(skull, furLit(skull, { over: soft(`<ellipse cx="220" cy="220" rx="40" ry="60" fill="${FUR_G}" opacity=".3"/>`, 16) + line(ruff([[212, 420], [190, 432], [160, 434]]), 5, { color: FUR_S, opacity: .85 }) + line(ruff([[226, 480], [206, 494], [180, 502]]), 5, { color: FUR_S, opacity: .85 }) }));
  F.part(C(jaw([[207, 384, 's'], [300, 370], [480, 360], [522, 376], [514, 446], [502, 540], [456, 618], [378, 642], [300, 616], [242, 546], [217, 474], [209, 420]])), muzzlePaint);
  const m = C(jaw([[238, 396, 'c'], [300, 380], [440, 350], [576, 336, 'c'], [506, 404], [488, 500], [440, 582], [376, 600], [316, 576], [266, 512], [242, 450]])), mid = uid('mo');
  if (scared) {
    const rows = `<path d="M${Array.from({ length: 13 }, (_, k) => { const x = 222 + k * 31, t = (x - 240) / 330; return `${x} ${(462 - 52 * t + (k % 2 ? 12 : -12) * (i % 2 ? -1 : 1)).toFixed(1)}`; }).join('L')}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round" stroke-linecap="round"/>`;
    F.raw(cel(m, { fill: '#FFFDF6', shade: '#C9C2D8', sx: 6, sy: 9, blur: 5, w: 5, detail: rows }));
  } else {
    const X = [cel(m, { fill: MOUTH, w: 5, detail: soft(`<ellipse cx="430" cy="462" rx="80" ry="44" fill="#3A0D1C" opacity=".85"/>`, 12) })];
    const flap = p => wave(p, { from: [300, 520], dir: [-1, 0], amp: 34, len: 330, ph: ph + 3, grow: 240 }), low = p => p.map(a => [a[0], a[1] + q.jaw * .55 * Math.max(0, Math.min(1, (a[0] - 40) / 230)), ...a.slice(2)]);
    const T = C(flap(low([[560, 640], [540, 560], [490, 512], [430, 504], [380, 520], [330, 502], [270, 478], [206, 494], [150, 526], [98, 520], [52, 488], [16, 500], [10, 540], [44, 576], [104, 600], [168, 594], [222, 566], [262, 548], [294, 553], [330, 620], [440, 700]])));
    const tp = { fill: TNG, shade: TNG_S, glow: '#FFC2BE', sx: 6, sy: 12, lx: 5, ly: 6, blur: 6, w: 5, over: line(flap(low([[440, 540], [380, 556], [330, 532], [270, 514], [210, 530], [152, 560], [100, 560], [62, 540]])), 5, { color: '#CF4A62' }) };
    X.push(`<clipPath id="${mid}"><path d="${m}"/><path d="M-100 ${420 + Math.min(0, q.jaw)}H296V700H-100Z"/></clipPath><g clip-path="url(#${mid})">${cel(T, tp)}</g><clipPath id="${mid}r"><path d="M294 300H700V700H294Z"/></clipPath><path d="${m}" clip-path="url(#${mid}r)" fill="none" stroke="${INK}" stroke-width="5"/>`);
    F.under.push(`<g clip-path="url(#${mid})"><path d="${T}" stroke-width="8"/></g>`); F.raw(...X);
  }
  if (!scared) F.part(C([[240, 398, 'c'], [300, 372], [440, 340], [578, 320, 'c'], [560, 384, 'c'], [500, 402], [424, 410], [352, 434], [296, 440], [256, 420, 's'], [240, 398, 'c']]), { fill: '#FFFDF6', shade: '#C9C2D8', sx: 4, sy: 6, blur: 4, w: 4.5, contour: 0 });
  F.part(C([[205, 376], [216, 320], [280, 284], [350, 264], [424, 242], [504, 250], [564, 284], [592, 330], [580, 358], [548, 354], [478, 366], [412, 368], [346, 394], [290, 406], [246, 402], [224, 414], [209, 412, 's']]), { ...muzzlePaint, shade: null, ink: C([[240, 396], [290, 407], [346, 394], [412, 368], [478, 366], [548, 354], [580, 358], [592, 330], [564, 284], [504, 250], [424, 242], [350, 264], [280, 284], [216, 320], [205, 376], [209, 412]], false),
    over: soft(`<path d="${C([[300, 414], [350, 402], [412, 376], [480, 374], [548, 362], [590, 364], [602, 326], [574, 284]], false)}" fill="none" stroke="${CRM_S}" stroke-width="16" opacity=".6" stroke-linecap="round"/>`, 7) + soft(`<ellipse cx="246" cy="350" rx="28" ry="24" fill="#F2705A" opacity=".55"/><ellipse cx="560" cy="312" rx="18" ry="18" fill="#F2705A" opacity=".45"/>`, 9) });
  F.raw(line([[254, 372], [236, 392], [240, 420]], 7, { taper: [.2, .2] }), line([[424, 326], [426, 346], [422, 360]], 4.5, { taper: [1, .5] }));
  const e = q.eye;
  if (scared) {
    F.raw(eggEye(300, 192, 108, 184 - e, { rot: -3, px: -22, py: 2, rx: 14, ry: 21, lid: [-200, -200] }), eggEye(404, 184, 94, 170 - e, { rot: 4, px: -20, py: 2, rx: 12.5, ry: 19, lid: [-200, -200] }), nose(20, -12, -4));
  } else {
    F.raw(eggEye(306, 204, 100, 162 - e, { rot: -2, px: 23, py: 17 - e * .6, rx: 24, ry: 39, lid: [-82 + e * 2, -22 + e * 2] }), eggEye(403, 196, 86, 148 - e, { rot: 4, px: 18, py: 15 - e * .6, rx: 21, ry: 36, lid: [-14 + e * 2, -76 + e * 2] }), nose(20, -12, -4));
    F.raw(brow(284, 136 + q.brow, 21 + q.brow * .5, 1.12), brow(440, 118 + q.brow, -23 - q.brow * .5, 1.04, -1));
  }
  const crest = C(quiff([[330, 92, 'c'], [326, 52], [280, 22], [214, 18], [150, 30], [84, 14, 'c'], [98, 56], [70, 78, 'c'], [110, 110], [150, 160], [190, 176, 'c'], [214, 130], [256, 100], [296, 84]]));
  F.part(crest, furLit(crest, { glowOp: .75, sx: 10, sy: 12, over: line(quiff([[130, 58], [190, 48], [250, 48], [296, 66]]), 10, { color: '#A9C2FF', opacity: .85 }) + line(quiff([[150, 92], [194, 82], [240, 80]]), 6, { color: '#A9C2FF', opacity: .5 }) }));
  F.part(tube([[404, 62, 12], [376, 50 - e * .5, 15], [348, 62 - e, 14], [342, 88, 10], [362, 100, 7], [374, 84, 2]], { cap0: .9 }).d, fur({ fill: '#4460B4', glowOp: .9, sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.5, contour: 0 }));
  if (scared) F.raw(brow(270, 74 + q.brow, -26 + q.brow, 1.12), brow(440, 58 + q.brow, 24 - q.brow, 1.04, -1));   // over the hair, that is how high they are
  const ear = C(near([[216, 112], [160, 92], [90, 100], [10, 90], [-70, 50, 'c'], ...lock([-70, 50], [-164, 42], [-118, 84], 1), ...lock([-118, 84], [-196, 112], [-122, 134], 1), ...lock([-122, 134], [-170, 186], [-84, 178], 1), [-10, 196], [70, 230], [140, 246], [196, 220], [226, 160]]));
  F.part(ear, furLit(ear, { over: line(near([[176, 140], [90, 142], [0, 130], [-70, 100]]), 9, { color: FUR_G, opacity: .45 }) }));
  return F;
}
