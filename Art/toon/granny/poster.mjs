// Granny Swell on her film poster (roster): half figure, only she herself, no paper. 0,0 = the middle between the two nails, picture field x -146..146, y -5..447; from y 447 down the name band lies over her.
// She shows the shaka, and that hand comes out of the paper; under the other arm the longboard. Below the chin (y 330..447) it stays quiet, the speech balloon lies there.
// posterGranny({ blink: true }) eyes shut; posterGranny({ talk: 0 }) teeth almost together, posterGranny({ talk: 1 }) round and wide open. The three patches are cut out of the same drawing.
import { INK, C, cel, Fig, line, dab, shine, tube, poly, at, put, uid } from './ink.mjs';
import { head, FOAM, YEL, CORAL } from './head.mjs';
import { arm, shaka, hibiscus, pocket, wet, APR, FOLD } from './body.mjs';
import { cape } from './body_full.mjs';
import { sillHand } from './hands.mjs';
export const HX = 9, HY = 152, S = .73, ROT = -4;                 // the head: middle of the face, size, tilt
const X = x => (x - HX) / S, Y = y => (y - HY) / S;                // from the poster into the drawing
// the longboard from the front, nose up. 0,0 = its middle, 760 long, 124 wide
function longboard() {
  const h = [[34, -318], [52, -236], [61, -120], [62, 20], [58, 170], [44, 300], [26, 362]], F = new Fig({ contour: 4.5 }), d = C([[0, -380, 's'], ...h, [0, 378], ...h.slice().reverse().map(([x, y]) => [-x, y])]), band = (a, b, c, k = 16) => dab(C([[-80, a], [0, a - k], [80, a], [80, b, 'c'], [0, b - k], [-80, b, 'c']]), c);
  F.part(d, { fill: '#FFF4D6', shade: '#D98A5A', shadeOp: .7, glow: '#fff', sx: 12, sy: 6, blur: 8, w: 5.5, detail: band(-420, -262, CORAL) + band(-246, -222, YEL) + band(-214, -204, '#1FB5B0') + band(196, 206, '#1FB5B0') + band(214, 238, YEL) + band(254, 420, CORAL),
    over: line([[0, -372], [0, 370]], 5, { color: '#C98B5A', taper: [.3, .3] }) + line([[-24, -300], [-40, -226], [-48, -130]], 10, { color: '#fff', opacity: .9, taper: [.2, .2] }) + shine(-46, -96, 4.5, 9, 4) });
  return F;
}
// a hand that lies round the edge of something: the glove of the sill, with its rolled cuff. 0,0 = the edge
function gripsEdge() { const G = new Fig({ contour: 3.4 }); G.sub(sillHand()); G.part(tube([[-22, -88, 14], [8, -96, 15], [40, -88, 14]], { cap0: .95, cap1: .95 }).d, { fill: '#FFFEFA', shade: '#8FA6D6', shadeOp: .62, sx: 7, sy: 8, blur: 5, w: 5 }); return G; }
export function posterGranny({ blink = false, talk = null } = {}) {
  const F = new Fig({ contour: 4.5 }), O = new Fig({ contour: 4.5 }), id = uid('pg');
  F.sub(longboard(), { x: X(97), y: Y(287), rot: 3 });
  // trunk and apron
  F.part(C([[-54, 116], [54, 116], [96, 190], [112, 290], [118, 480], [-128, 480], [-122, 290], [-104, 190]]), { ...wet, sx: 22, sy: 10, blur: 14 });
  F.part(C([[-90, 190, 'c'], [0, 204], [84, 190, 'c'], [92, 280], [98, 480, 'c'], [-108, 480, 'c'], [-101, 280]]), { ...APR, sx: 16, sy: 8, blur: 11, w: 5.5, over: line([[-83, 262], [-93, 310], [-95, 380]], 6, { color: FOLD }) + line([[76, 262], [84, 310], [86, 380]], 6, { color: FOLD }) });
  F.raw(pocket(-4, 348, 0, 1.5));
  arm(F, [[40, 190], [X(48), Y(322)], [X(86), Y(322)]], 28);
  put(F, 1, () => gripsEdge(), { x: X(142), y: Y(318), rot: -92, s: .84 });
  cape(F, -4, 112, 0, { w: .9, hs: .8, h: 28, fl: [10, 6], fr: [-46, -44], mid: 0 });
  // the other arm: elbow behind the name band, forearm up, hang loose
  arm(O, [[X(-89), Y(500)], [X(-94), Y(420)], [X(-83), Y(346)]], 29);
  put(O, 1, shaka, { x: X(-83), y: Y(341), rot: -26, s: .94 });
  const eye = blink ? { kind: 'joy' } : {};
  const m = talk === null ? { mouth: 'grin', j: 10, mo: { w: 4, twinkle: 1.25 } } : talk ? { mouth: 'open', j: 22 } : { mouth: 'grit', j: 0, mo: { up: 1 } };
  put(F, 1, () => head({ ...m, near: { look: [-.08, .06], ...eye }, far: { look: [.02, .06], ...eye }, by: blink ? -4 : -14, brN: -8, lag: [2, 0], cl: [2, 1] }), { x: 0, y: 0, rot: ROT, s: 1 });
  return at(HX, HY, 0, S, `<clipPath id="${id}"><path d="M${X(-146)} -300H${X(146)}V${Y(490)}H${X(-146)}Z"/></clipPath><clipPath id="${id}b"><path d="M-600 -300H600V${Y(490)}H-600Z"/></clipPath><g clip-path="url(#${id})">${F}</g><g clip-path="url(#${id}b)">${O}</g>`);
}
// the patch of the mouth (talk 0 or 1). The eyes are left open in it, so that she can blink while she talks: whatever lies below, open eyes or closed lids, shows through. Wide open the upper lip touches one eye, that short piece of outline stays
export function posterTalk(talk) {
  const id = uid('pt'), eye = (x, y, w, h, r) => `<path transform="translate(${x} ${y}) rotate(${r})" d="${C([[0, -h / 2], [w * .4, -h * .3], [w / 2, h * .1], [w * .3, h * .44], [0, h / 2], [-w * .3, h * .44], [-w / 2, h * .1], [-w * .4, -h * .3]])}" stroke="#000" stroke-width="8"/>`;      // the outline of granEye
  return `<mask id="${id}" maskUnits="userSpaceOnUse" x="-200" y="-60" width="400" height="600"><path d="M-200 -60H200V540H-200Z" fill="#fff"/><path d="M-74.3 90V171.8L-60 172L-50 160H40L44 163.6H62V90Z"/>${at(HX, HY, ROT, S, eye(10, -12, 76, 106, 5) + eye(-61, -11, 66, 98, -4))}${talk ? '<path d="M-4 179.8H33V190H-4Z" fill="#fff"/>' : ''}</mask><g mask="url(#${id})">${posterGranny({ talk })}</g>`;
}
