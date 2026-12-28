// icon.mjs: the app icon, 1024 x 1024, full bleed. A cheeseburger that thinks it is a ship: paper-boat hat, big grin, turquoise wave, coral sunburst.
// icon(true) is the same picture by night, for the dark home screen: beams of the lighthouse, a dark sea, stars.
import { INK, C, cel, Fig, line, dab, soft, shine, eye, poly, ellipse, rng, uid, svg } from '../../lib/toon.mjs';
import { hat } from './hat.mjs';
const W = 12, FOAM = '#FFFDF6';
const DAY = { sky: ['#FFD98A', '#FF9A6A', '#FF6B57', '#EE4A48'], ray: ['#FFF6CF', '#FFC98A', '#FFB47C'], rayOp: [.62, .5], back: ['#1FA9BE', '#0C6C8E', '#8FF0EA'], light: '#8CEBE6', swell: ['#35C6CF', '#0F7C9E', '#B8F6EE'], swellLight: '#A6F1EB', foam: FOAM, foamShade: '#8AD7EA', stars: '' };
const NIGHT = { sky: ['#5B7BD0', '#2F4A9A', '#1C2C66', '#101A40'], ray: ['#DDF3FF', '#8FB4F2', '#5F7FD0'], rayOp: [.42, .22], back: ['#17718F', '#083A58', '#5FC6D6'], light: '#4FA9BF', swell: ['#1C7F98', '#07344F', '#5FC0CC'], swellLight: '#4FAFC0', foam: '#E4F4F8', foamShade: '#5A9CC0',
  stars: [[92, 96, 9], [186, 214, 6], [58, 300, 7], [640, 70, 8], [812, 126, 11], [930, 74, 7], [962, 250, 8], [890, 400, 6], [712, 178, 5], [382, 66, 6]].map(([x, y, r]) => `<path d="M${x} ${y - r * 2}L${x + r * .5} ${y - r * .5}L${x + r * 2} ${y}L${x + r * .5} ${y + r * .5}L${x} ${y + r * 2}L${x - r * .5} ${y + r * .5}L${x - r * 2} ${y}L${x - r * .5} ${y - r * .5}Z" fill="#FFF3C4"/>`).join('') };
let T = DAY;
function sky() {
  const c = [500, 470], q = uid('sk'), n = 13; let o = `<defs><radialGradient id="${q}" gradientUnits="userSpaceOnUse" cx="${c[0]}" cy="${c[1]}" r="720"><stop offset="0" stop-color="${T.sky[0]}"/><stop offset=".34" stop-color="${T.sky[1]}"/><stop offset=".62" stop-color="${T.sky[2]}"/><stop offset="1" stop-color="${T.sky[3]}"/></radialGradient></defs><path d="M0 0H1024V1024H0Z" fill="url(#${q})"/>`;
  let r = ''; for (let i = 0; i < n; i++) { const a = (i / n) * 6.2832 + 0.12, h = 0.118; r += `M${c[0]} ${c[1]}L${c[0] + Math.cos(a - h) * 1100} ${c[1] + Math.sin(a - h) * 1100}L${c[0] + Math.cos(a + h) * 1100} ${c[1] + Math.sin(a + h) * 1100}Z`; }
  const g = uid('rg'); o += `<defs><radialGradient id="${g}" gradientUnits="userSpaceOnUse" cx="${c[0]}" cy="${c[1]}" r="760"><stop offset=".2" stop-color="${T.ray[0]}" stop-opacity="0"/><stop offset=".5" stop-color="${T.ray[1]}" stop-opacity="${T.rayOp[0]}"/><stop offset="1" stop-color="${T.ray[2]}" stop-opacity="${T.rayOp[1]}"/></radialGradient></defs><path d="${r}" fill="url(#${g})"/>` + T.stars;
  return o;
}
function burger() {  // origin = middle of the heel; about 640 wide
  const F = new Fig({ contour: 8, dx: 3, dy: 5 }), bun = { fill: '#F9AC3D', shade: '#D0591A', glow: '#FFE48F' };
  F.part(C([[-250, -110], [-280, -60], [-240, -8], [0, 6], [240, -8], [280, -60], [250, -110]]), { ...bun, sx: 16, sy: 24, blur: 12, w: W });
  F.part(C([[-296, -190], [-316, -150], [-290, -104, 's'], [-244, -84], [-196, -92, 's'], [-140, -68], [-80, -80, 's'], [-10, -64], [70, -80, 's'], [140, -68], [200, -92, 's'], [246, -84], [290, -104, 's'], [316, -150], [296, -190]]), { fill: '#8E4525', shade: '#3B1418', shadeOp: 0.75, glow: '#E08A4A', glowOp: 0.8, sx: 14, sy: 22, blur: 9, w: W, over: shine(-262, -140, 17, 8, 28) + shine(-20, -96, 16, 7, 2, 0.8) + shine(232, -122, 14, 7, -18, 0.7) });
  F.part(C([[-306, -210, 'c'], [-314, -172], [-262, -146], [-226, -122], [-204, -92], [-172, -86], [-146, -112], [-116, -138], [-50, -132], [20, -130], [54, -98], [78, -56], [112, -50], [134, -86], [160, -128], [250, -146], [314, -174], [306, -210, 'c']]), { fill: '#FFC72E', shade: '#EF7F16', shadeOp: 0.75, glow: '#FFF09A', glowOp: 0.9, sx: 10, sy: 13, blur: 7, lx: 10, ly: 10, w: W, over: line([[-204, -132], [-200, -118], [-190, -106]], 16, { color: '#fff', taper: [0.5, 0.5] }) + line([[76, -116], [80, -92], [92, -72]], 17, { color: '#fff', taper: [0.5, 0.5] }) });
  const leaf = C([[-292, -262, 'c'], [-330, -214], [-326, -184], [-296, -180, 's'], [-272, -156], [-236, -156], [-214, -168, 's'], [-188, -144], [-150, -146], [-128, -166, 's'], [-108, -148], [-80, -152, 's'], [-48, -122], [-6, -128, 's'], [40, -122], [70, -154, 's'], [98, -146], [124, -166, 's'], [152, -142], [190, -146], [214, -170, 's'], [240, -154], [274, -160], [298, -184, 's'], [326, -190], [330, -216], [292, -262, 'c']]);
  const L = { d: leaf, art: cel(leaf, { fill: '#7CCB3F', shade: '#2F8F3A', shadeOp: 0.7, glow: '#D6F47A', sx: 8, sy: 13, blur: 8, lx: 8, ly: 8, w: W }) };
  F.edge(L.d).raw(L.art, ...[[[-128, -166], [-124, -188], [-114, -212]], [[124, -166], [122, -188], [112, -212]], [[-214, -168], [-210, -184], [-200, -200]], [[214, -170], [210, -186], [200, -202]]].map(p => line(p, 11, { taper: [1, 0.1], peak: 0.02 })), line([[-300, -206], [-280, -186], [-252, -176]], 12, { color: '#F6FFD2', taper: [0.3, 0.3] }), line([[-66, -164], [-38, -146], [0, -146]], 12, { color: '#F6FFD2', taper: [0.3, 0.3] }));
  F.part(C([[-276, -296], [-288, -256], [-240, -232], [-120, -214], [0, -210], [120, -214], [240, -232], [288, -256], [276, -296]]), { fill: '#F2453A', shade: '#A8152F', glow: '#FF9A78', sx: 10, sy: 10, blur: 5, w: W, over: '' });
  // the crown is the head
  const G = new Fig({ contour: 8, dx: 3, dy: 5 });
  const crown = C([[-308, -336], [-306, -432], [-256, -544], [-150, -620], [0, -646], [150, -620], [256, -544], [306, -432], [308, -336], [270, -272], [150, -240], [0, -230], [-150, -240], [-270, -272]]);
  const mouth = C([[-126, -384, 's'], [-40, -362], [60, -364], [176, -412, 's'], [166, -336], [110, -274], [30, -258], [-58, -288], [-112, -342]]);
  const blush = (x, y, rx, ry) => soft(`<ellipse cx="${x}" cy="${y}" rx="${rx}" ry="${ry}" fill="#F4563C" opacity=".62"/>`, 14);
  G.part(crown, { ...bun, shadeOp: 0.75, glowOp: 0.8, sx: 34, sy: 28, blur: 19, lx: 18, ly: 16, w: W + 1, detail: soft('<ellipse cx="30" cy="-640" rx="270" ry="90" fill="#D9701F" opacity=".55"/>', 26), over:
    [[-196, -560, 0.75, 1], [196, -560, 2.5, 1], [246, -470, 2.1, 1], [262, -330, 1.3, 0.9], [-214, -470, 0.9, 0], [196, -288, 1.8, 0.85], [-196, -300, 1.2, 0.95]].filter(q => q[3]).map(([x, y, a, k]) => { const c = Math.cos(a) * k, t = Math.sin(a) * k, p = d => C([[-25, 0, 's'], [-2, 13], [19, 9], [19, -9], [-2, -13]].map(([u, v, m]) => [x + u * c - v * t + d, y + u * t + v * c + d * 1.4, m])); return dab(p(5), '#B4501A', 0.8) + cel(p(0), { fill: '#FFF2CC', shade: '#E2A650', sx: 4, sy: 5, blur: 2, w: 6, line: '#7A3310' }); }).join('') +
    blush(-186, -372, 50, 34) + blush(232, -392, 40, 32) +
    line([[-270, -400], [-258, -460], [-226, -514]], 27, { color: '#fff', taper: [0.7, 0.6] }) + '' });
  const mid = uid('mo');
  G.raw(`<clipPath id="${mid}"><path d="${mouth}"/></clipPath><path d="${mouth}" fill="#6E1428"/><g clip-path="url(#${mid})"><ellipse cx="44" cy="-252" rx="86" ry="52" fill="#F2606A"/><ellipse cx="26" cy="-282" rx="30" ry="9" fill="#FF9AA0" opacity=".8"/><path d="${C([[-150, -420, 'c'], [-126, -372, 's'], [-90, -346], [-20, -326], [60, -326], [130, -346], [176, -384, 's'], [200, -440, 'c']])}" fill="${FOAM}" stroke="${INK}" stroke-width="7"/></g><path d="${mouth}" fill="none" stroke="${INK}" stroke-width="${W}" stroke-linejoin="round"/>`,
    line([[-150, -372], [-134, -390], [-112, -394]], 13, { taper: [0.2, 0.2] }), line([[158, -424], [178, -418], [192, -400]], 13, { taper: [0.2, 0.2] }));
  G.raw(eye(-42, -490, 124, 172, { rot: -6, look: [0.5, 0.1], line: W, pw: 0.54, ph: 0.56 }), eye(88, -498, 118, 166, { rot: 6, look: [0.42, 0.1], line: W, pw: 0.54, ph: 0.56 }));
  G.part(C([[-26, -406], [-14, -440], [30, -450], [74, -440], [86, -404], [68, -376], [30, -366], [-8, -376]]), { fill: '#FF7F4C', shade: '#D13C22', glow: '#FFC79A', sx: 10, sy: 10, blur: 6, lx: 8, ly: 8, w: W, contour: 0, over: shine(8, -424, 16, 9, -20, 0.95) });
  G.raw(line([[-106, -584], [-62, -608], [-18, -592]], 21, { taper: [0.35, 0.3] }), line([[62, -602], [106, -624], [152, -596]], 21, { taper: [0.3, 0.35] }));
  F.sub(G, { rot: -2, x: -4 });
  const H = new Fig({ contour: 0 }); const h = hat(); h.contour = 5; H.sub(h, { s: 1.92 });
  F.sub(H, { x: -158, y: -628, rot: -17 });
  return F;
}
function sea() {
  // the big curling wave behind and the swell in front
  const back = C([[-60, 1100, 'c'], [-60, 600], [-30, 480], [44, 406], [130, 410], [192, 478], [204, 586, 'c'], [168, 538], [114, 534], [82, 600], [112, 716], [240, 800], [500, 830], [800, 820], [1100, 740], [1100, 1100, 'c']]);
  const o = cel(back, { fill: T.back[0], shade: T.back[1], glow: T.back[2], sx: 20, sy: 20, blur: 14, w: W + 2, over: line([[-60, 600], [-20, 506], [48, 438], [122, 438], [170, 490], [194, 560]], 36, { color: T.foam, taper: [0.2, 0.3] }) + line([[14, 770], [2, 650], [36, 556]], 15, { color: T.light, taper: [0.1, 0.1] }) + line([[70, 810], [48, 720], [52, 640]], 13, { color: T.light, taper: [0.1, 0.1] }) });
  return o;
}
function swell() {
  const top = [[-60, 800, 'c'], [40, 806], [130, 850], [230, 870], [330, 846], [430, 838], [540, 856], [660, 850], [780, 806], [890, 744], [980, 716], [1090, 720, 'c']];
  const body = C([...top, [1090, 1100, 'c'], [-60, 1100, 'c']]);
  const foam = C([[-60, 780, 'c'], [30, 778], [84, 806], [132, 800], [176, 838], [232, 832], [284, 846], [334, 812], [390, 822], [440, 806], [498, 832], [560, 824], [610, 834], [666, 806], [718, 808], [760, 774], [812, 770], [846, 726], [904, 720], [946, 684], [1090, 688, 'c'], [1090, 752, 'c'], [1010, 748], [960, 770], [930, 758], [880, 806], [846, 800], [800, 850], [752, 842], [700, 886], [650, 872], [596, 900], [540, 884], [480, 896], [430, 872], [370, 886], [326, 880], [280, 910], [226, 896], [170, 904], [120, 868], [70, 868], [20, 836], [-60, 840, 'c']]);
  return cel(body, { fill: T.swell[0], shade: T.swell[1], glow: T.swell[2], sx: 10, sy: 60, blur: 40, w: 0, over: line([[60, 940], [190, 976], [330, 950], [470, 946]], 16, { color: T.swellLight, taper: [0.1, 0.1] }) + line([[640, 960], [780, 930], [900, 850], [980, 822]], 17, { color: T.swellLight, taper: [0.1, 0.1] }) }) +
    `<path d="${foam}" transform="translate(4 14)" fill="${T.swell[1]}" opacity=".5"/>` + cel(foam, { fill: T.foam, shade: T.foamShade, shadeOp: 0.85, sx: 4, sy: 17, blur: 8, w: W + 1 });
}
const drops = () => [[318, 742, 0, 0], [952, 634, 21, 0.75], [978, 566, 14, 0.6], [286, 636, 0, 0]].filter(d => d[2]).map(([x, y, r, a]) => { const c = Math.cos(a), s = Math.sin(a); return cel(C([[0, -r * 2, 's'], [r, 0], [0, r * 1.1], [-r, 0]].map(([u, v, t]) => [x + u * c - v * s, y + u * s + v * c, t])), { fill: T.foam, shade: T.foamShade, sx: 3, sy: 5, blur: 3, w: W - 1 }); }).join('');
export function icon(night = false) {
  T = night ? NIGHT : DAY;
  return `<g>${sky()}${sea()}<g transform="translate(580 890) rotate(-6) scale(1.02)">${burger()}</g>${drops()}<g transform="translate(0 34)">${swell()}</g></g>`;
}
