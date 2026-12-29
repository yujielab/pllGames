// What the big wave gives back after it has swallowed a shop: pan and door. Inked, because they fly before the painted sea.
import { C, P, INK, line, clip, grad, soft, shine, hash } from './gulper.mjs';
const edge = (d, w = 6) => `<path d="${d}" fill="none" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"/>`;
const back = (d, w = 9, dx = 2, dy = 3.4) => `<path d="${d}" transform="translate(${dx} ${dy})" fill="${INK}" stroke="${INK}" stroke-width="${w}" stroke-linejoin="round"/>`;
const ring = (rx, ry, x = 0, y = 0) => C(Array.from({ length: 14 }, (_, i) => { const a = i / 14 * 6.283; return [x + Math.cos(a) * rx, y + Math.sin(a) * ry]; }));

// frying pan, seen a little from above; 0, 0 = middle of the pan
export function pan() {
  const rim = ring(78, 56), inside = ring(66, 45, 0, -2), side = C([[-78, 2, 'c'], [-68, 38], [-30, 62], [0, 67], [30, 62], [68, 38], [78, 2, 'c'], [40, 30], [0, 40], [-40, 30]]);
  const arm = C([[66, 14, 'c'], [102, 20], [150, 32], [186, 44], [198, 56], [190, 66], [174, 62], [140, 50], [98, 40], [60, 32, 'c']]), grip = C([[132, 26, 'c'], [160, 34], [188, 43], [199, 56], [190, 67], [172, 62], [126, 46, 'c']]);
  const iron = grad([[0, '#8A92A6'], [.5, '#4C556E'], [1, '#2C3148']], 0, 0, 1, 1), hot = grad([[0, '#39405A'], [1, '#6B7590']], 0, 0, 1, 1);
  return iron.def + hot.def + back(arm) + back(side) + back(rim) + P(arm, iron.fill) + P(grip, '#C9573F') + clip(grip, line([[134, 34], [165, 42], [190, 53]], 6, { color: '#F08A66', taper: [.3, .3] })) + edge(arm) + edge(grip, 5) +
    P(side, iron.fill) + edge(side) + P(rim, '#7C859B') + edge(rim) + P(inside, hot.fill) + clip(inside, soft(`<ellipse cx="-14" cy="26" rx="54" ry="22" fill="#A9B3C8" opacity=".55"/>`, 9)) + edge(inside, 4) + shine(-40, -20, 9, 20, 58, .8) + shine(168, 47, 3.5, 3.5, 0, .7);
}

// the door of the kitchen: sea green planks, a porthole, one hinge has come off; 0, 0 = its middle
export function door() {
  const d = C([[-60, -112, 'c'], [58, -106, 'c'], [62, 108, 'c'], [-56, 112, 'c']]), planks = ['#8FD0C2', '#79BFB4', '#9AD9C9', '#74B7AE']; let o = '';
  for (let i = 0; i < 4; i++) { const x = -60 + i * 30, q = C([[x, -114, 'c'], [x + 30, -113, 'c'], [x + 31, 114, 'c'], [x + 2, 115, 'c']]); o += P(q, planks[i]); for (let k = 0; k < 5; k++) { const y = -96 + k * 44 + 20 * hash(i * 7 + k); o += line([[x + 6 + 14 * hash(k + i), y], [x + 9 + 14 * hash(k + i), y + 26]], 3.4, { color: k % 2 ? '#C5EEE2' : '#559C97', taper: [.2, .2], opacity: .8 }); } o += line([[x + 30, -112], [x + 31, 112]], 4, { color: '#3C7A7B', taper: [.8, .8] }); }
  const bar = y => C([[-66, y - 11, 'c'], [66, y - 7, 'c'], [66, y + 13, 'c'], [-65, y + 10, 'c']]), g = grad([[0, '#D8F5FF'], [.5, '#6FC3D9'], [1, '#2B86A6']], .2, 0, .8, 1), hole = ring(25, 25, 2, -52), rim = ring(34, 34, 2, -52);
  const bars = [bar(-2), bar(84)].map(b => back(b, 6, 1, 2.6) + P(b, '#E9D3A8') + clip(b, line([[-60, -2], [60, 2]], 4, { color: '#FFF2D2' })) + edge(b, 5)).join('');
  return g.def + back(d) + P(d, planks[0]) + clip(d, o) + edge(d, 6.5) + bars + back(rim, 5, 1, 2.4) + P(rim, '#E2B04A') + edge(rim, 5) + P(hole, g.fill) + clip(hole, line([[-18, -48], [4, -70]], 8, { color: '#FFFFFF', taper: [.2, .2], opacity: .8 })) + edge(hole, 5) + `<circle cx="42" cy="34" r="8.5" fill="#E2B04A" stroke="${INK}" stroke-width="4.5"/>` + shine(39, 31, 2.6, 2.6, 0, .9);
}

// bits of the house that fly off when it breaks: a plank of its wall, a piece of the frame with a nail in it, a slate of the roof; 0, 0 = the middle
export function splinter(i) {
  const [d, mid, light, dark] = [
    [C([[-62, -13, 'c'], [48, -15, 'c'], [66, -9, 'c'], [52, -3, 'c'], [64, 5, 'c'], [46, 14, 'c'], [-48, 14, 'c'], [-66, 8, 'c'], [-52, 2, 'c'], [-70, -5, 'c']]), '#79BFB4', '#C5EEE2', '#4E938F'],
    [C([[-42, -10, 'c'], [36, -12, 'c'], [50, -4, 'c'], [38, 1, 'c'], [48, 10, 'c'], [-36, 12, 'c'], [-50, 4, 'c'], [-38, -2, 'c']]), '#E0B071', '#FBE3B4', '#A9713F'],
    [C([[-30, -20, 'c'], [26, -23, 'c'], [30, 14, 'c'], [10, 23, 'c'], [-4, 17, 'c'], [-26, 21, 'c']]), '#55688C', '#8FA3C4', '#36456A'],
  ][i];
  const grain = [0, 1, 2].map(k => line([[-46 + 22 * k, -6 + 7 * hash(k + 3 * i)], [-14 + 24 * k, -5 + 8 * hash(k + 5 * i)]], 3.2, { color: k % 2 ? light : dark, taper: [.3, .3], opacity: .85 })).join('');
  const nail = i === 1 ? line([[22, -4], [27, -30]], 5.5, { color: INK }) + line([[22, -4], [26.4, -27]], 2, { color: '#B9C4D6' }) + `<ellipse cx="27.4" cy="-31" rx="6.4" ry="3" transform="rotate(12 27.4 -31)" fill="#B9C4D6" stroke="${INK}" stroke-width="3"/>` : '';
  return back(d, 7, 1.6, 3) + P(d, mid) + clip(d, line([[-70, -11], [66, -13]], 6, { color: light, taper: [.6, .6], opacity: .8 }) + grain) + edge(d, 5.5) + nail;
}
