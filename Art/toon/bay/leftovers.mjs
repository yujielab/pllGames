// What the big wave gives back after it has swallowed a shop: pan, door, and the sign that lands round the neck of the cook. Inked, because they fly before the painted sea.
import { C, P, INK, line, clip, grad, soft, shine, lerp, hash } from './gulper.mjs';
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

// a board on a rope that fits round a neck. The words come from the code; 0, 0 = middle of the board, 206 x 74 is free for them
export function neckSign() {
  const d = C([[-122, -46, 'c'], [-104, -52], [0, -50], [108, -53, 'c'], [122, -44, 'c'], [118, 40], [124, 50, 'c'], [2, 54], [-118, 51, 'c'], [-124, 34]]), g = grad([[0, '#FFF1CF'], [.6, '#F1D8A4'], [1, '#D9B478']], 0, 0, .2, 1);
  const rope = [[-88, -34, 7.5], [-76, -84, 7.5], [-40, -124, 7.5], [0, -136, 7.5], [40, -124, 7.5], [76, -84, 7.5], [88, -34, 7.5]], cord = C(rope.map(([x, y]) => [x, y]), false);
  let grain = ''; for (let i = 0; i < 9; i++) { const y = -40 + i * 10.5, x = -100 + 150 * hash(i + 4); grain += line([[x, y], [x + 24 + 44 * hash(i), y + 1.4]], 2.6, { color: '#C99C5E', taper: [.1, .1], opacity: .7 }); }
  let twist = ''; const s = 26; for (let i = 0; i < s; i++) { const t = (i + .5) / s * 6, k = Math.min(5, Math.floor(t)), a = rope[k], b = rope[k + 1], x = lerp(a[0], b[0], t - k), y = lerp(a[1], b[1], t - k) - (k === 2 || k === 3 ? 1 : 0); twist += `<circle cx="${x.toFixed(1)}" cy="${y.toFixed(1)}" r="2.4" fill="#B98A4E"/>`; }
  return `<path d="${cord}" fill="none" stroke="${INK}" stroke-width="20" stroke-linecap="round"/><path d="${cord}" fill="none" stroke="#E8C88C" stroke-width="11" stroke-linecap="round"/>${twist}` + g.def + back(d) + P(d, g.fill) + clip(d, grain + `<path d="${d}" fill="none" stroke="#FFFAE8" stroke-width="9" transform="translate(4 5)" opacity=".8"/>`) + edge(d, 6.5) +
    [[-88, -36], [88, -37]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="6.5" fill="#8E7A6A" stroke="${INK}" stroke-width="4"/>`).join('');
}
