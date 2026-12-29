// The end of a match. The great mouth: the rival's shop stands in it, so it is two pictures, one behind the shop and one in front of it. 0, 0 = middle of the shop's window sill.
// And what comes after a good meal: a hand pats the belly (0, 0 = foot on the water line, as in all acts).
import * as K from './gulper.mjs';
const { B, INK, line, tube, soft, shine, puffs, fingers, drops, string, wrap, hash, C, P, fx, blur, glow, grad, clip, mul, sample, lerp, clamp, egg } = K;
/** Where the two eyes of the great mouth sit. In the game they are the living eyes of the rolling wave, larger (Gulper/WaveMaw.swift). */
export const E = [{ x: -92, y: -436, w: 158, h: 172, rot: -7 }, { x: 70, y: -446, w: 138, h: 158, rot: 5 }];
const box = 'x="-660" y="-660" width="1320" height="900"';
// the lower part dissolves in the water
const fade = (body, y0, y1) => { const m = K.B.uid('fd'), g = grad([[0, '#fff'], [1, '#000']]); return `${g.def}<mask id="${m}" maskUnits="userSpaceOnUse" ${box}><rect x="-660" y="-660" width="1320" height="${y0 + 661}" fill="#fff"/><rect x="-660" y="${y0}" width="1320" height="${y1 - y0}" fill="${g.fill}"/></mask><g mask="url(#${m})">${body}</g>`; };
const MOUTH = [[-330, -96], [-306, -206], [-228, -290], [-112, -326], [20, -334], [152, -324], [262, -282], [328, -194], [342, -86], [310, 26], [206, 92], [60, 112], [-90, 110], [-226, 76], [-306, 8]], MID = [0, -100];
const grown = (k, q = MOUTH) => q.map(([x, y]) => [x * k, (y - MID[1]) * k + MID[1]]);
const SHEET = { light: '#E9FFF8', mid: '#7FDEDA', dark: '#2A9DB8' };
// a roll of water along a line [[x, y, half width], ...], with a few lines of flow
const roll = q => { const t = tube(q, { cap0: 1, cap1: 1 }), g = grad([[0, SHEET.light], [.45, SHEET.mid], [1, SHEET.dark]], .1, 0, .5, 1); return g.def + fx('e1', P(t.d, g.fill)) + clip(t.d, fx('e1', [-.6, -.25, .1, .42, .74].map((v, i) => P(tube(Array.from({ length: 9 }, (_, k) => { const c = t.at(lerp(.04 + .05 * (i % 2), .96 - .04 * (i % 3), k / 8)); return [lerp(c.p[0], v < 0 ? c.l[0] : c.r[0], Math.abs(v)), lerp(c.p[1], v < 0 ? c.l[1] : c.r[1], Math.abs(v)), [.4, 1.6, 2.6, 3.4, 3.8, 3.4, 2.6, 1.6, .4][k]]; })).d, ['#F6FFF8', '#2A98B3', '#B9F2E6', '#1B80A2', '#F6FFF8'][i], .55)).join(''))); };
/** Behind the shop: the head that has risen round it, the throat, two eyes that cannot believe their luck. */
export function maw({ look, brow = [[-20, -16], [-22, -16]] } = {}) {
  const n = egg(E[0], 20, -3), f = egg(E[1], 18, -3), left = [[-610, 126], [-520, 92], [-456, 26], [-416, -70], [-388, -186], [-330, -288], [-246, -364]];
  const hull = C([[...left[0], 'c'], ...left.slice(1), [n[6][0] - 16, n[6][1] - 20], [n[7][0] - 2, n[7][1]], n[0], [n[1][0] + 4, n[1][1]], [f[0][0] - 20, f[0][1] + 18], f[0], f[1], f[2], [240, -366], [332, -292], [396, -188], [426, -70], [466, 26], [530, 92], [620, 126, 'c'], [0, 150]]);
  const ribs = Array.from({ length: 10 }, (_, i) => { const a = Math.PI * (1.02 - 1.04 * i / 9); return [500, 440, 396, 366].map((r, k) => [Math.cos(a) * r * 1.04 + 10 * Math.sin(k * 2 + i), -70 - Math.sin(a) * r * .9 + 8 * Math.cos(k + i)]); });
  let o = K.mass(hull, { ribs, glowAt: [-310, -230, 120, 90], rim: left.slice(1).map(([x, y]) => [x + 12, y + 8]) });
  o += fx('e1', string(t => { const s = sample(grown(1.2).slice(0, 9), false, 5); return s[Math.round(clamp(t) * (s.length - 1))]; }, t => 12 + 10 * Math.sin(t * Math.PI), .2, { reps: 4, m: 12, id: 700, jit: 5 })) + roll([...grown(1.09), grown(1.09)[0]].map(([x, y]) => [x, y, 32]));
  o += K.mouth(MOUTH, [.86, .68, .5].map((k, i) => soft(`<path d="${C(grown(k).map(([x, y]) => [x, y - 46 * (1 - k)]))}" fill="#24070F" opacity="${[.45, .5, .6][i]}"/>`, 12)).join('') + K.uvula(4, -258, 1.9) + [-1, 1].map(s => line([[s * 300, -60], [s * 244, -120], [s * 220, -216]], 9, { color: '#8A2A3C', taper: [.1, .1] }) + line([[s * 306, -10], [s * 252, -36], [s * 212, -30]], 8, { color: '#8A2A3C', taper: [.1, .1] })).join(''), { w: 9 });
  return fade(o, 84, 138) + K.mounds(E, { grow: [21, 19], melt: 60 }) + (look ? K.eyes(E, { look, pw: .56, ph: .5 }) + K.brows(E, brow, 1.7) : '');
}
/** In front of the shop: the lower lip, the tongue that rolls out over it, the upper lip that hangs over the roof like a curtain. */
export function mawLip() {
  const low = [[-362, -92, 10], [-346, 4, 28], [-262, 84, 38], [-110, 122, 42], [60, 128, 43], [226, 104, 39], [342, 24, 29], [372, -80, 10]];
  const lower = fade(roll(low), 104, 168), left = B.uid('lf');
  // the tongue lies behind the lower lip on the left and rolls out over it on the right
  let o = lower + K.garland([[-30, 158], [80, 156], [190, 142], [310, 122], [430, 96], [560, 112]], t => 10 + 17 * Math.sin((.35 + .65 * t) * Math.PI), .4, { id: 760, reps: 2, m: 19, jit: 10 });
  o += K.tongue([[-236, 70], [-206, 34], [-128, -8], [-14, -20], [100, -16], [196, 12], [256, 66], [280, 134], [262, 184], [212, 192], [172, 166], [130, 134], [60, 116], [-10, 104], [-56, 92], [-120, 118], [-200, 104]], [[-120, 24], [0, 10], [100, 26], [180, 70], [226, 140]], { w: 7.5, root: [1, 2] });
  // its edge dives below the tongue where the ink of the tongue comes out; the shade of the tongue comes in softly
  o += `<linearGradient id="${left}g" gradientUnits="userSpaceOnUse" x1="-20" y1="0" x2="150" y2="0"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#000"/></linearGradient><mask id="${left}" maskUnits="userSpaceOnUse" x="-700" y="-300" width="1400" height="700"><path d="M-700-300H-210Q-150 24-112 62Q-62 98-6 110Q70 124 136 141L190 400H-700Z" fill="url(#${left}g)"/></mask><g mask="url(#${left})">${lower}</g>` + K.garland([[-560, 116], [-420, 96], [-300, 118], [-160, 148], [-20, 156]], t => 10 + 17 * Math.sin(.7 * t * Math.PI), .4, { id: 790, reps: 2, m: 19, jit: 10 });
  const up = [[-364, -104, 9], [-342, -204, 27], [-256, -290, 38], [-126, -332, 43], [20, -342, 45], [164, -332, 43], [280, -284, 37], [354, -194, 27], [374, -92, 9]], l = K.lip(up, { fade: [0, 0], n: 13, ...SHEET });
  o += l.art + fx('e1', string(t => { const c = l.t.at(lerp(.05, .95, t)); return [lerp(c.p[0], c.r[0], .86), lerp(c.p[1], c.r[1], .86)]; }, t => 7 + 15 * Math.sin(t * Math.PI), .35, { reps: 5, m: 16, id: 740, jit: 7 }));
  // the corners of the mouth
  o += [-1, 1].map(s => line([[s * 338 + 8, -128], [s * 366 + 8, -94], [s * 350 + 8, -52]], 11, { taper: [.2, .2] })).join('') + K.blush(-366, -26, 26, 34, .75) + K.blush(372, -26, 24, 34, .75);
  return o + drops([[-470, 10, 8], [-500, -40, 5], [-446, -66, 6], [486, 6, 8], [520, -50, 5], [458, -90, 6], [-300, 60, 6], [330, 64, 6]]);
}

// ---------- after the meal ----------
const TAIL = [[-560, 14, 'c'], [-450, 6], [-360, -8], [-296, -34], [-250, -78], [-226, -140], [-180, -214], [-132, -262]];
/** Round as a ball, content, a hand pats the belly. i = 0 the hand is up, 1 it lies on the belly and the belly gives way. */
export function pat(i = 0, { p = .5 } = {}) {
  const q = i ? 6 : 0, E = [{ x: -52, y: -308 + q, w: 96, h: 112, rot: -5 }, { x: 40, y: -314 + q, w: 84, h: 102, rot: 6 }];
  const b = K.body([...TAIL, [-106, -318], [-96, -352], [-52, -374]], [[-4, -366], [40, -374], [88, -354], [112, -300], [186, -236], [236, -150], [226, -60]], p), h = K.hollow(p);
  const ball = [[-222, -112], [-196, -188], [-130, -244], [-32, -270], [72, -270], [168, -236], [236, -166], [256 - 14 * i, -84], [216, 0], [118, 44], [-20, 52], [-142, 32], [-206, -30]];
  const ribs = [[[-196, -130], [-110, -104], [20, -96], [150, -104], [236, -130]], [[-214, -74], [-120, -34], [20, -20], [150, -32], [246, -72]], [[-206, -24], [-110, 14], [20, 28], [140, 16], [226, -22]], [[-160, -190], [-80, -160], [20, -152], [120, -160], [196, -186]], [[-150, 20], [-60, 42], [40, 46], [150, 32]]];
  let o = b.open + h.art + b.close + K.shoulderFoam(p) + K.mounds(E, { melt: 40 });
  o += K.sunk(K.melt(K.mass(C(ball), { ribs, rim: [[-212, -104], [-190, -178], [-126, -234], [-40, -258]], glowAt: [-90, -96, 110, 70] }), [[-232, 6, 76, 90], [-150, 66, 120, 44]]), 44) + shine(-150, -150, 24, 12, -52, .85) + shine(-176, -112, 8, 6, 0, .8);
  // a wide smile high up, a navel in the middle of all that belly
  const S = [[-104, -206 + q], [-70, -178 + q], [-8, -164 + q], [58, -170 + q], [104, -200 + q]];
  o += line(S, 9, { taper: [.35, .35], peak: .5 }) + line([[-112, -222 + q], [-106, -204 + q], [-92, -198 + q]], 7, { taper: [.2, .2] }) + line([[112, -218 + q], [106, -198 + q], [92, -194 + q]], 7, { taper: [.2, .2] }) + K.blush(-136, -196, 34, 24, .7) + K.blush(140, -192, 28, 22, .7);
  o += line([[2, -58], [14, -72], [30, -66], [32, -50], [20, -42], [10, -48], [14, -58]], 6.5, { taper: [.2, .1] });
  // like the hand of `pardon` it grows out of the foam: its wrist stays where it is, and the hand claps on the belly
  const hand = K.glove(252, 32, { rot: i ? -56 : -20, s: 1.22, palm: [[-26, -6], [-38, -46], [-30, -84], [4, -96], [36, -82], [42, -44], [26, -6]], fingers: [[[-20, -76, 17], [-34, -112, 17], [-44, -140, 15]], [[2, -84, 17], [-4, -124, 17], [-8, -156, 15]], [[24, -76, 16], [26, -114, 16], [28, -142, 14]], [[30, -50, 15], [56, -74, 14], [76, -100, 12]]], lines: [[[-12, -84], [-18, -104], [-24, -120]], [[13, -86], [12, -104], [11, -122]]] });
  o += K.sunk(hand, 46) + (i ? [[[84, -96], [70, -112]], [[62, -66], [42, -70]], [[60, -32], [40, -26]]].map(l => line(l, 7, { color: '#F6FFFB', taper: [.3, .1] })).join('') : '');
  return o + K.footFoam(p) + K.eyes(E, { shut: 'joy' }) + K.garland([[-128, -246 + q], [-54, -240 + q], [36, -242 + q], [112, -254 + q]], 13, p) + K.garland([[190, 36], [246, 20], [300, 6], [352, 32]], 19, p) + K.brows(E, [[-14, -10], [-16, -10]]);
}
