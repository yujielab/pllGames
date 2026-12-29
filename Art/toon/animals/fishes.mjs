// fishes.mjs: the slippery fish in the last laughs. Head to the LEFT, lies or stands on y = 0, x = 0 the middle of the board, large (scale FS on the sheet).
// more(i): he has turned round once more: "One more thing." 0 the fin is up, 1 one tiny pat with its tip.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, at, svg } from '../../lib/toon.mjs';
import { ink, paint } from '../counter/layers.mjs';
import { suitcase } from './props.mjs';
import { FS, W, D, fish, wet, puffs, pointFin, armFin } from './fishkit.mjs';
export { FS };
export const PAT = [-338, -96];                     // where the tip of the fin touches in frame 1
export function more(i = 0) {
  const spine = i ? [[-196, -214, 72], [-140, -168, 104], [-52, -100, 92], [66, -64, 56], [160, -76, 25]] : [[-160, -262, 72], [-114, -200, 104], [-40, -110, 92], [70, -62, 56], [162, -80, 25]];
  return fish({ spine, tail: 30, turn: -38, tailK: 1.02, tilt: i ? -14 : -12, mood: 'grin', open: i ? .42 : .3, lids: i ? [.46, .34] : [.1, .5], look: i ? [.45, .8] : [-.4, .1], brow: i ? 1.2 : 2,
    arm: (G, q) => i ? pointFin(G, q[0] - 60, q[1] - 6, 168, 1.02, -1, 6) : pointFin(G, q[0] - 84, q[1] - 2, 219, 1.12, -1, -12) }) +
    (i ? puffs([[[-352, -132], [-372, -146]], [[-364, -100], [-388, -100]], [[-352, -68], [-372, -54]]]) : '');
}
// lips like a plunger. LIPS = middle of the rim that meets the glass
export const LIPS = [-352, -222];
export function kiss() {
  const heart = (x, y, r, k) => at(x, y, r, k, cel(C([[0, 26, 's'], [-24, 4], [-26, -14], [-13, -22], [0, -10, 's'], [13, -22], [26, -14], [24, 4]]), { fill: '#FF4F63', shade: '#B3233F', glow: '#FFC2C0', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: 5 }));
  return fish({ spine: [[-166, -254, 72], [-116, -196, 104], [-42, -112, 92], [68, -64, 56], [160, -84, 25]], tail: -30, turn: -52, tailK: 1.06, tilt: -26, mood: 'kiss', brow: .4,
    arm: (G, q) => armFin(G, q[0] - 6, q[1] - 6, 52, .98, 1),
    over: (F, h) => { const G = new Fig({ contour: 4, dx: 2, dy: 3 }), L = { fill: '#FF5668', shade: '#A81E44', shadeOp: .75, glow: '#FFC2BE', glowOp: .9 }, [x, y] = LIPS;
      G.part(tube([[-172, -188, 33], [-222, -202, 27], [-282, -213, 24], [-322, -219, 40], [-338, -221, 62]], { cap0: .5, cap1: .1 }).d, { ...L, sx: 8, sy: 12, lx: 7, ly: 8, blur: 7, w: W, over: line([[-224, -222], [-276, -230], [-314, -240]], 8, { color: '#fff', taper: [.3, .3], opacity: .85 }) + [[-250, -230, -246, -186], [-272, -234, -268, -192], [-294, -238, -290, -196]].map(q => line([[q[0], q[1]], [(q[0] + q[2]) / 2 - 7, (q[1] + q[3]) / 2], [q[2], q[3]]], 4.6, { color: '#A81E44', taper: [.1, .1] })).join('') });
      G.part(tube([[x + 6, y - 70, 15], [x - 6, y - 34, 19], [x - 2, y - 2, 13], [x - 4, y + 32, 19], [x + 10, y + 66, 15]]).d, { ...L, sx: 5, sy: 6, lx: 5, ly: 5, blur: 4, w: W, over: line([[x - 10, y - 54], [x - 14, y - 36], [x - 12, y - 22]], 7, { color: '#fff', taper: [.3, .3], opacity: .9 }) + line([[x - 10, y + 20], [x - 12, y + 34]], 6, { color: '#fff', taper: [.3, .3], opacity: .9 }) });
      F.raw(String(G)); } }) + heart(-300, -372, -14, 1.1) + heart(-226, -412, 10, .8) + heart(-368, -340, -20, .62);
}
// ---------- in bed: the lid is the quilt, a leaf the sheet, a slice of cheese the pillow. Units of the sheet, y 0 = the bottom bun he lies on ----------
export function bed() {
  const G = new Fig({ contour: 3, dx: 1.4, dy: 2 });
  G.part(C([[-212, -12, 's'], [-206, -62], [-190, -78, 's'], [-150, -70], [-104, -82, 's'], [-78, -66], [-80, -14, 's'], [-104, 2], [-150, -6], [-192, 6, 's']]), { fill: '#FFC83A', shade: '#E07A1C', glow: '#FFF3A8', sx: 7, sy: 8, lx: 5, ly: 5, blur: 5, w: 3.6, over: [[-196, -30, 7, 9], [-182, -58, 5, 5], [-104, -20, 9, 7], [-128, -6, 6, 4]].map(([x, y, a, b]) => dab(ellipse(x, y, a, b), '#E58A1E') + dab(ellipse(x + 1, y + 1.6, a * .8, b * .7), '#FFD96A')).join('') });
  const f = fish({ spine: [[-262, -128, 66], [-206, -112, 94], [-70, -96, 84], [120, -92, 58], [346, -116, 25]], tail: 20, turn: -34, tailK: .96, tilt: 2, mood: 'sleep', brow: .3, arm: () => 0 });
  const leaf = C([[-112, -64, 's'], [-60, -74], [40, -72], [140, -62, 's'], [152, -44], [140, -30, 's'], [134, -12], [112, -18, 's'], [96, 2], [70, -10, 's'], [48, 10], [22, -6, 's'], [0, 10], [-24, -8, 's'], [-46, 6], [-66, -12, 's'], [-88, -2], [-104, -20, 's'], [-122, -24], [-118, -44, 's']]);
  const L = new Fig({ contour: 3, dx: 1.4, dy: 2 }).part(leaf, { fill: '#7CCB4A', shade: '#2F7F3C', glow: '#DDF7A2', sx: 7, sy: 9, lx: 6, ly: 6, blur: 5, w: 3.6, over: [[[-90, -58], [-92, -34], [-84, -12]], [[-36, -62], [-38, -34], [-26, -10]], [[24, -62], [24, -32], [22, -8]], [[82, -58], [88, -32], [72, -12]], [[126, -52], [128, -36], [116, -22]]].map(q => line(q, 3.6, { color: '#D9F2A6', taper: [.2, .1] })).join('') });
  const flag = new Fig({ contour: 2.8, dx: 1.4, dy: 2 }).part(tube([[52, -150, 3], [56, -196, 3], [58, -238, 3]]).d, { fill: '#F0CB8B', shade: '#A9682F', w: 3.2 }).part(C([[60, -236, 's'], [84, -230], [112, -238, 's'], [104, -216], [110, -196, 's'], [84, -190], [58, -196, 's']]), { fill: '#FF6B57', shade: '#B92A3C', glow: '#FFC2AE', sx: 4, sy: 5, lx: 3, ly: 3, blur: 3, w: 3.6, over: `<path d="M72-214Q84-226 96-214L103-221V-207L96-214Q84-202 72-214Z" fill="#FFF7E4"/>` });
  const fin = (x, y, r, s) => { const Q = new Fig({ contour: 4, dx: 2, dy: 3 }); armFin(Q, 0, 0, 0, 1); return at(x, y, r, s, String(Q)); };
  return at(-52, 0, 0, 1, String(G)) + at(-52, 0, 0, FS, f) + at(34, -46, -3, .93, ink('bunTop') + paint('bunTop')) + String(L) + fin(-92, -66, 108, .42) + fin(-40, -72, 100, .42) + String(flag) + at(-52, 0, 0, 1, cel(ellipse(-212, -108, 22, 20), { fill: '#DDF6FC', shade: '#6FB7D8', glow: '#fff', sx: 5, sy: 6, lx: 4, ly: 4, blur: 3, w: 3.6, over: shine(-220, -116, 6, 4, -30) }) + cel(tube([[-190, -92, 5], [-196, -96, 4]]).d, { fill: '#DDF6FC', w: 2.6 }));
}
// ---------- he has had enough: upright on his tail, nose in the air, suitcase in the fin. Leaves to the LEFT, y 0 = the ground ----------
export function leave() {
  const S = suitcase({ fill: '#D9694F', shade: '#6B2338', glow: '#FFC7A2' });
  return fish({ spine: [[-72, -424, 64], [-26, -352, 96], [34, -236, 90], [24, -120, 58], [2, -44, 27]], tail: -8, turn: -18, tailK: 1, tilt: -34, mood: 'huffy', lids: [.56, .56], look: [.5, .5], brow: -1.2,
    arm: (G, q) => { G.raw(at(-112, -84, -5, 1.5, S)); armFin(G, q[0] + 4, q[1] + 10, 143, 1.28, -1); } }) + puffs([[[160, -330], [188, -350]], [[168, -292], [200, -296]], [[140, -366], [156, -394]]]) + wet([[-176, -372, 11, -30]]);
}
export const sheet2 = () => svg(1300, 680, '<rect width="1300" height="680" fill="#BFD6C8"/>', at(420, 440, 0, 1.6, ink('bunBottom') + paint('bunBottom')), at(420, 340, 0, 1.6, bed()), at(1010, 640, 0, 1, leave()));
export default () => svg(2100, 520, '<rect width="2100" height="520" fill="#BFD6C8"/>', at(420, 440, 0, 1, more(0)), at(1080, 440, 0, 1, more(1)), at(1820, 440, 0, 1, kiss()), '<path d="M0 440H2100" stroke="#8A5536" stroke-width="3"/>');
