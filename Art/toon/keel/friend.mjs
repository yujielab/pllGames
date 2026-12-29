// The friend who has not come yet: the four cooks as dark shapes before the low sun of the room. Each one in clean profile, so that the outline alone tells who it is.
// All four face RIGHT, towards the sun; the tip of the nose lies at about 744, 480 (the registration point of the room). Arms, tool and clothes are the real drawing of the cook (body),
// the heads are drawn here. The light comes from the front: broad at the face, thinner down the chest, gone at the hip, none on the back. Below the hip the shape melts into the dusk.
//   friend(name)  name = keel | cuven | granny | cook        EYES[name] = middle of the two eyes (sprites shadow_eyes_0 / _1)
import { C, poly, tube, line, uid } from '../../lib/toon.mjs';
import * as KD from './duel.mjs';
import { roomBody as cuvenBody } from '../cuven/roombody.mjs';
import { roomBody as grannyBody } from '../granny/room.mjs';
import { roomBody as cookBody } from '../chef/duel.mjs';
const T = (p, o) => tube(p, o).d, O = (x, y, rx, ry = rx) => `M${x - rx},${y}a${rx},${ry} 0 1 0 ${2 * rx},0a${rx},${ry} 0 1 0 ${-2 * rx},0Z`;
const DARK = '#2A1F52', PALE = '#8A6CB4';
const hair = (l, w = 6, o = {}) => l.map(p => line(p, w, { color: PALE, taper: [.12, .5], ...o })).join('');
// one flower of the bathing cap: five petals with sky between them
const bloom = (x, y, s = 1, a = 0) => [0, 1, 2, 3, 4].map(i => { const t = (a + i * 72) * Math.PI / 180; return O(x + 30 * s * Math.cos(t), y + 30 * s * Math.sin(t), 19 * s); }).join('') + O(x, y, 20 * s);
const heart = (x, y, s = 1) => `<circle cx="${x}" cy="${y}" r="${11 * s}" fill="none" stroke="${PALE}" stroke-width="5"/>`;
const curl = (x, y, r) => line([0, 1, 2, 3, 4, 5, 6].map(i => { const t = i * .95 + 2.6, q = r * (.72 - i * .1); return [x + q * Math.cos(t), y + q * Math.sin(t)]; }), 6, { color: PALE, taper: [.2, .4] });
// the paper boat: two raised ends and the fold in the middle; o = middle of its lower rim
const boat = (x, y, rot, s) => { const a = rot * Math.PI / 180, c = Math.cos(a) * s, n = Math.sin(a) * s, P = l => l.map(([u, v, k]) => [x + u * c - v * n, y + u * n + v * c, k]); return { d: C(P([[-150, -96, 'c'], [-62, -76, 'c'], [-2, -196, 'c'], [60, -78, 'c'], [150, -104, 'c'], [98, 6, 'c'], [-96, 10, 'c']])), fold: hair([P([[-140, -88], [-40, -62], [60, -64], [138, -94]])], 6) + hair([P([[-2, -186], [-14, -130], [-28, -70]])], 5) }; };

const BLOOMS = [[664, 152, 1, -18], [566, 112, 1.12, -54], [458, 138, 1.04, -90], [380, 220, .98, -120]];

const WHO = {
  keel: () => ({
    body: KD.body(),
    solid: [
      // cap: the crown hangs over the band in front and behind, the peak stands far in front of the forehead
      C([[396, 230], [398, 178], [470, 138], [590, 102], [706, 80], [776, 100], [788, 146], [748, 190], [700, 216], [560, 246], [430, 268]]), C([[438, 236], [560, 236], [698, 204], [710, 290], [560, 322], [450, 322]]),
      C([[664, 262], [718, 262], [778, 286], [818, 332, 's'], [802, 348], [748, 330], [684, 334]]),
      // the free ear
      C([[320, 380], [276, 280], [280, 152, 'c'], [340, 186], [390, 258], [440, 340]]),
      // head: brow, short bridge, two fat whisker pads, small open mouth, chin, neck, three points of cheek fur
      C([[450, 300], [690, 312], [704, 350], [704, 392], [718, 428], [752, 450], [776, 494], [772, 538], [736, 560], [690, 560], [636, 536, 'c'], [660, 576], [692, 588], [706, 612], [690, 642], [646, 662], [590, 674], [552, 690], [536, 760], [416, 760], [396, 690], [346, 640], [334, 582], [314, 566], [264, 556, 'c'], [302, 522], [310, 494], [294, 480], [250, 474, 'c'], [294, 440], [312, 412], [302, 400], [262, 392, 'c'], [316, 358], [352, 330]]),
      O(752, 456, 30, 25), C([[726, 554, 'c'], [716, 592, 'c'], [702, 556, 'c']]),
      // belly under the apron
      C([[470, 830], [506, 900], [534, 990], [540, 1080], [528, 1200], [300, 1200], [300, 850]])],
    thin: [[[720, 508], [772, 478], [824, 436]], [[724, 520], [780, 512], [832, 498]], [[720, 532], [772, 546], [820, 574]]],
    lines: hair([[[436, 262], [560, 252], [704, 214]], [[450, 318], [560, 320], [700, 292], [760, 306], [806, 338]], [[332, 340], [310, 270], [304, 204]], [[322, 548], [356, 544], [384, 524]], [[314, 466], [348, 462], [376, 442]], [[324, 384], [356, 378], [382, 360]], [[628, 562], [626, 536], [608, 512]]]), hide: 'M462 880H662V1210H462ZM400 480H580V648H400Z',
  }),
  cuven: () => { const b = boat(582, 292, -5, .92); return {
    body: cuvenBody().toString(),
    solid: [b.d,
      // skull with shaggy back, brow, stop, long snout, open mouth, jaw, throat
      C([[446, 320], [388, 286, 'c'], [446, 274], [424, 220, 'c'], [492, 252], [600, 256], [668, 284], [692, 326], [672, 366], [676, 404], [720, 436], [756, 468], [766, 506], [746, 540], [700, 558], [640, 558], [580, 540, 'c'], [624, 574], [678, 582], [702, 602], [692, 628], [642, 646], [580, 654], [548, 700], [440, 740], [452, 640], [466, 560], [462, 440]]),
      O(746, 454, 40, 32),
      // the long ear swings behind the head, sky between it and the neck
      C([[500, 288], [430, 292], [360, 326], [298, 384], [262, 446], [254, 500], [276, 532], [318, 522], [358, 478], [404, 438], [470, 410], [510, 356]]), C([[258, 482], [236, 540, 'c'], [288, 534]]), C([[272, 524], [272, 564, 'c'], [314, 522]]),
      C([[462, 830], [500, 900], [522, 990], [524, 1080], [512, 1200], [300, 1200], [300, 850]])],
    lines: b.fold + hair([[[494, 336], [436, 346], [370, 392], [316, 458]], [[566, 556], [570, 532], [556, 510]], [[640, 312], [664, 306], [686, 322]]]), hide: 'M452 880H652V1210H452Z',
  }; },
  granny: () => ({
    body: `<g transform="translate(744 480)">${grannyBody()}</g>`,
    solid: [
      // bathing cap with flowers, goggles on the brow
      C([[388, 330], [396, 236], [470, 172], [570, 152], [656, 190], [694, 262], [694, 330], [560, 350]]), ...BLOOMS.map(b => bloom(...b)),
      C([[650, 236], [706, 222], [738, 240], [746, 282], [730, 314], [670, 318]]),
      // face: flat, with a big round nose; the open mouth with its one tooth; the chin comes to meet the nose
      C([[420, 320], [700, 320], [704, 356], [692, 396], [694, 440], [690, 500], [702, 522], [690, 540], [650, 544], [600, 530, 'c'], [630, 572], [676, 584], [702, 588], [722, 614], [708, 652], [664, 674], [610, 684], [576, 700], [566, 760], [430, 760], [430, 600]]), O(734, 468, 46, 42), poly([[664, 530], [663, 563], [667, 567], [688, 566], [691, 562], [690, 528]]),
      // curls down to the neck
      O(384, 330, 40), O(352, 394, 42), O(350, 468, 43), O(370, 540, 40), O(410, 598, 36), O(452, 640, 34), O(430, 470, 70, 110)],
    lines: hair([[[392, 318], [540, 322], [694, 322]], [[664, 252], [700, 242], [726, 256]], [[590, 548], [592, 524], [576, 506]], [[676, 498], [660, 484], [652, 462]]]) + BLOOMS.map(([x, y, k]) => heart(x, y, k)).join('') + curl(352, 394, 38) + curl(350, 468, 38) + curl(370, 540, 35) + curl(410, 598, 30),
  }),
  cook: () => { const b = boat(664, 262, 6, .72); return {
    body: cookBody(),
    solid: [b.d,
      // hair: bob with its flick, two loose locks on top
      C([[640, 236], [540, 206], [440, 232], [380, 300], [350, 390], [318, 446], [246, 456, 'c'], [292, 530], [380, 566], [452, 540], [480, 480], [620, 300]]), C([[470, 250], [410, 196], [330, 206], [286, 262, 'c'], [340, 246], [392, 282], [440, 300]]), C([[520, 232], [500, 150], [430, 106], [356, 116, 'c'], [410, 142], [440, 196], [460, 250]]),
      // face: flat, a small round nose, two front teeth, open mouth, chin
      C([[470, 280], [690, 262], [706, 300], [700, 350], [688, 420], [686, 470], [682, 506], [694, 524], [682, 540], [640, 542], [596, 526, 'c'], [628, 572], [668, 580], [690, 598], [680, 630], [628, 648], [566, 642], [552, 700], [470, 700], [470, 560]]), O(734, 474, 30, 28), O(700, 474, 24, 20), poly([[660, 530], [661, 563], [665, 567], [698, 566], [702, 562], [701, 520]]),
      // glasses: the rim stands in front of the face
      C([[690, 332], [722, 330], [742, 362], [744, 402], [728, 436], [690, 448]])],
    lines: b.fold + hair([[[708, 338], [646, 330], [604, 392], [644, 454], [708, 442]], [[604, 390], [540, 382], [470, 380]], [[682, 534], [682, 564]], [[588, 544], [590, 520], [574, 502]], [[470, 300], [430, 400], [420, 500]], [[540, 250], [600, 280], [640, 330]]]),
  }; },
};
export const EYES = { keel: [632, 392], cuven: [606, 376], granny: [628, 398], cook: [642, 392] };

export function friend(name) {
  const w = WHO[name](), id = uid('fr'), q = s => `${id}${s}`, zone = 'x="-300" y="-60" width="1300" height="1330"', box = `filterUnits="userSpaceOnUse" ${zone} color-interpolation-filters="sRGB"`;
  const hard = '<feComponentTransfer in="SourceAlpha" result="a"><feFuncA type="linear" slope="2.6" intercept="-.8"/></feComponentTransfer>', full = `<rect ${zone}`;
  // moves every point to the left by dx + b x + c y: 12 units at the face, 6 at the front hand and at the tool, nothing at the hip and at the arm behind
  const away = (dx, dy, b, c) => `matrix(${1 - b} 0 ${-c} 1 ${-dx} ${dy})`, edge = (n, m, soft) => mask(n, `<g filter="url(#${q('white')})">${use}</g><g${soft ? ` filter="url(#${q('mist')})"` : ''}><g transform="${m}"><g filter="url(#${q('black')})">${use}</g></g></g><path d="M-300 960H1000V1300H-300ZM-300 560H60L240 660L450 700V1300H-300Z" fill="#000"/>`);   // no light below the hip and none on the back
  const grad = (n, stops, x1, y1, x2, y2) => `<linearGradient id="${q(n)}" gradientUnits="userSpaceOnUse" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}">${stops.map(([o, c, a = 1]) => `<stop offset="${o}" stop-color="${c}" stop-opacity="${a}"/>`).join('')}</linearGradient>`;
  const mask = (n, body) => `<mask id="${q(n)}" maskUnits="userSpaceOnUse" ${zone}>${body}</mask>`, use = `<use href="#${q('all')}"/>`;
  return `<defs>
    <g id="${q('all')}">${w.body}<g fill="${DARK}" stroke="${DARK}" stroke-width="5" stroke-linejoin="round">${w.solid.map(d => `<path d="${d}"/>`).join('')}</g></g>
    <filter id="${q('white')}" ${box}>${hard}<feFlood flood-color="#fff"/><feComposite in2="a" operator="in"/></filter><filter id="${q('inner')}" ${box}>${hard}<feMorphology in="a" operator="erode" radius="1" result="e"/><feFlood flood-color="#fff"/><feComposite in2="e" operator="in"/></filter>
    <filter id="${q('ink')}" ${box}><feColorMatrix type="matrix" values="0 0 0 0 0  0 0 0 0 0  0 0 0 0 0  -3 -5.4 -3.6 2.5 0" result="i"/>${hard}<feMorphology in="a" operator="erode" radius="9" result="e"/><feComposite in="i" in2="e" operator="in" result="l"/><feFlood flood-color="${PALE}"/><feComposite in2="l" operator="in"/></filter>
    <filter id="${q('black')}" ${box}>${hard}<feFlood flood-color="#000"/><feComposite in2="a" operator="in"/></filter><filter id="${q('mist')}" ${box}><feGaussianBlur stdDeviation="15"/></filter>
    <filter id="${q('brush')}" ${box}><feTurbulence type="fractalNoise" baseFrequency=".006 .07" numOctaves="3" seed="7"/><feColorMatrix type="matrix" values="0 0 0 0 .56  0 0 0 0 .4  0 0 0 0 .66  0 2.6 0 0 -1.16"/></filter>
    <filter id="${q('grain')}" ${box}><feTurbulence type="fractalNoise" baseFrequency=".55" numOctaves="2" seed="3"/><feColorMatrix type="matrix" values="0 0 0 0 .1  0 0 0 0 .06  0 0 0 0 .24  0 0 2.4 0 -1.05"/></filter>
    ${grad('base', [[0, '#20173F'], [.45, '#2A1F52'], [.72, '#3A2963'], [1, '#5B3A72']], -60, 520, 800, 420)}${grad('haze', [[0, '#56699E', 0], [1, '#56699E', .62]], 0, 800, 0, 1190)}
    ${grad('gold', [[0, '#EE8A5E'], [.5, '#FF9F63'], [1, '#FFB873']], 60, 0, 760, 0)}${grad('warm', [[0, '#E77A62', 0], [.45, '#E77A62', 0], [1, '#F08A62', .85]], 60, 500, 780, 400)}${grad('melt', [[0, '#fff'], [.22, '#fff'], [1, '#000']], 0, 820, 0, 1160)}${grad('fine', [[0, '#1c1c1c'], [.45, '#5a5a5a'], [1, '#fff']], 0, 0, 760, 0)}
    <radialGradient id="${q('sun')}" gradientUnits="userSpaceOnUse" cx="860" cy="440" r="430"><stop offset="0" stop-color="#E27A66" stop-opacity=".62"/><stop offset=".5" stop-color="#B4567C" stop-opacity=".26"/><stop offset="1" stop-color="#8A4488" stop-opacity="0"/></radialGradient></defs>
    ${mask('shape', `<g filter="url(#${q('inner')})">${use}</g>`)}${mask('foot', `${full} fill="url(#${q('melt')})"/>`)}${edge('e1', away(5.2, 1.5, .0158, -.0126))}${edge('e2', away(6, 0, .062, -.012), 1)}${mask('soft', `${full} fill="url(#${q('fine')})"/>${full} fill="url(#${q('haze')})" opacity=".9" style="filter:brightness(0)"/>${w.hide ? `<path d="${w.hide}" fill="#000"/>` : ''}`)}
    <g mask="url(#${q('foot')})">${w.thin ? w.thin.map(p => line(p, 6.4, { color: DARK, taper: [1, .12], peak: .1 })).join('') : ''}
      <g mask="url(#${q('shape')})">${full} fill="url(#${q('base')})"/>${full} fill="url(#${q('sun')})"/><g transform="rotate(-14 400 600)">${full} filter="url(#${q('brush')})" opacity=".2"/></g>${full} fill="url(#${q('haze')})"/>
        <g mask="url(#${q('soft')})"><g filter="url(#${q('ink')})" opacity=".85">${w.body}</g></g>${w.lines}${full} filter="url(#${q('grain')})" opacity=".5"/></g>
      <g mask="url(#${q('e2')})">${full} fill="url(#${q('warm')})"/></g><g mask="url(#${q('e1')})">${full} fill="url(#${q('gold')})"/></g>
    </g>`;
}
