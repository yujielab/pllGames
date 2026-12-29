// cards.mjs: the two cards that come down on ropes when the match changes (golden order, high tide), the burger on the golden one, and the golden ticket. Paper cut with scissors, no soft glow.
// The middle of a card is empty: the word and one small line of lettering are put on it by the game. Marks: rope_left, rope_right = where the ropes are tied, burger, word, note = middles of what lies on it.
import { INK, C, line, shine, ellipse, at, uid, piece, star, glint, bubbles, drop } from './bits.mjs';
import { K, rrect } from '../../lib/toon.mjs';
import { cardPath } from '../duelhud/duelhud.mjs';
import { stackAt } from '../counter/layers.mjs';
const N = n => +n.toFixed(2), G = { hi: '#FFF0AE', top: '#FFE08A', mid: '#FFC83A', low: '#F0A81E', deep: '#C8780F', cut: '#B5700F' };
const eyelet = (x, y, c = ['#FFD45A', '#B5700F']) => `<g transform="translate(${x} ${y})"><circle r="15.500" fill="${INK}"/><circle r="12.200" fill="${c[0]}"/><path d="M-12.200 0A12.200 12.200 0 0 0 12.200 0A12.200 9 0 0 1 -12.200 0Z" fill="${c[1]}"/><circle r="6.800" fill="${INK}"/><path d="M-9 -4.500A10 10 0 0 1 -2 -9.600" fill="none" stroke="#fff" stroke-width="3" stroke-linecap="round"/></g>`;
// gold paper: light falls from the upper left; two bright bands of light run across it, cut hard
function gold(d, w, h, { bands = [], over = '', deep = 1 } = {}) {
  const g = K.linear([[0, G.hi], [.16, G.top], [.55, G.mid], [1, G.low]]);
  return piece(d, { fill: G.mid, shade: G.deep, glow: '#FFF6CC', w: 5, c: 3.2, sx: 6 * deep, sy: 8 * deep, lx: 4.5, ly: 5, detail: g.def + `<rect x="-20" y="-20" width="${w + 40}" height="${h + 40}" fill="${g.url}"/>` + bands.map(([x, b, o]) => `<path d="M${x} -20L${x + b} -20L${x + b - h * .5} ${h + 20}L${x - h * .5} ${h + 20}Z" fill="#FFF3B8" opacity="${o}"/>`).join(''), over });
}
/** The golden card, 620 x 220, origin = middle. */
export const GOLD_CARD = { rope_left: [-236, -84], rope_right: [236, -84], burger: [-204, 4, 0, 200], word: [92, -30, 0, 370], note: [92, 64, 0, 380] };
export function cardGold() {
  const w = 620, h = 220, d = cardPath(w, h, 24, 5), i = cardPath(w - 38, h - 38, 17, 4), j = cardPath(w - 52, h - 52, 13, 4), put = (p, o) => `<g transform="translate(${o} ${o})">${p}</g>`;
  const engraved = put(`<path d="${i}" fill="none" stroke="#FFF6CC" stroke-width="4" transform="translate(1.600 2)"/><path d="${i}" fill="none" stroke="${G.cut}" stroke-width="4"/>`, 19) + put(`<path d="${j}" fill="none" stroke="${G.cut}" stroke-width="2"/>`, 26);
  const fan = `<g transform="translate(106 114)" stroke="${G.deep}" stroke-width="5.500" stroke-linecap="round" opacity=".55">${Array.from({ length: 20 }, (_, k) => { const a = k * Math.PI / 10 + .08, r0 = k % 2 ? 84 : 78, r1 = k % 2 ? 92 : 100, X = Math.cos(a), Y = Math.sin(a) * .86; return `<path d="M${N(X * r0)} ${N(Y * r0)}L${N(X * r1)} ${N(Y * r1)}"/>`; }).join('')}</g>`; // engraved rays round the place of the burger
  return at(-w / 2, -h / 2, 0, 1, gold(d, w, h, { bands: [[330, 46, .55], [396, 16, .55]], over: engraved + clipIn(j, 26, fan) })) + eyelet(-236, -84) + eyelet(236, -84) + glint(286, -96, 21, 8) + glint(-300, 90, 15, 0);
}
const clipIn = (d, o, s) => { const id = uid('ci'); return `<clipPath id="${id}"><path d="${d}" transform="translate(${o} ${o})"/></clipPath><g clip-path="url(#${id})">${s}</g>`; };
/** The burger of the golden order with a star on a pick, 200 wide, origin = its middle. */
export function cardBurger() {
  const layers = ['bunBottom', 'lettuce', 'tomato', 'patty', 'cheddar', 'patty', 'cheddar', 'bunTop'];
  return line([[34, -74], [43, -112]], 9, { color: INK, taper: [1, 1] }) + line([[34, -74], [43, -112]], 4, { color: '#F6CF9C', taper: [1, 1] }) + at(0, 92, -3, .8, stackAt(layers)) + star(47, -130, 38, 10) + glint(-92, -86, 18, 6) + glint(98, -52, 13, 0);
}
/** High tide: the same card, cut as a wave. 620 wide, origin = middle. */
export const TIDE_CARD = { rope_left: [-224, -70], rope_right: [236, -70], buoy: [-210, 14, 0, 150], word: [92, -14, 0, 370], note: [92, 76, 0, 380] };
export function cardTide() {
  const W = 310, crest = (x, l, a) => [[x + l * .3, -74 - a * .42], [x + l * .62, -84 - a], [x + l * .84, -84 - a * .78], [x + l * .9, -74 - a * .3, 'c'], [x + l * .79, -76 - a * .3], [x + l * .8, -64]], low = x => 100 + 7 * Math.sin(x / 47);
  const top = [[-W, -58, 's'], ...crest(-W, 214, 34), [-96, -62, 's'], ...crest(-96, 206, 42), [110, -62, 's'], ...crest(110, 208, 36), [W, -58, 's']];
  const side = s => [[s * (W + 5), -20], [s * (W - 3), 26], [s * (W + 3), 66], [s * W, low(s * W) - 6, 's']], bottom = []; for (let x = W - 40; x > -W + 20; x -= 45) bottom.push([x, low(x)]);
  const d = C([...top, ...side(1), ...bottom, ...side(-1).reverse()]);
  // the water under the foam: its upper edge follows the crests and drips
  const edge = []; for (const [x, l, a] of [[-W, 214, 34], [-96, 206, 42], [110, 208, 36]]) edge.push([x + 4, -36 + (x > -W ? 2 : 0)], [x + l * .2, -46 - a * .1], [x + l * .3, -40 - a * .16, 's'], [x + l * .43, -58 - a * .5], [x + l * .54, -50 - a * .5, 's'], [x + l * .66, -62 - a * .7], [x + l * .76, -44 - a * .3, 's'], [x + l * .87, -34]);
  const sea = C([[-W - 20, -34, 's'], ...edge, [W + 20, -36, 's'], [W + 20, 130, 's'], [-W - 20, 130, 's']]), g = K.linear([[0, '#59D3E4'], [.4, '#35A9DC'], [1, '#1F6BC0']]);
  const swell = (y, x0, x1, c, w) => line(Array.from({ length: 9 }, (_, i) => [x0 + (x1 - x0) * i / 8, y + 5 * Math.sin(i * 1.55)]), w, { color: c, taper: [.2, .2] });
  return piece(d, { fill: '#FFFDF6', shade: '#17498F', glow: '#FFFFFF', w: 5, c: 3.2, sx: 6, sy: 8, lx: 4, ly: 4, detail: g.def + `<path d="${sea}" fill="#A5DCEC" transform="translate(0 -9)"/><path d="${sea}" fill="${g.url}" stroke="#174F9C" stroke-width="3.600"/>` + swell(84, -288, -150, '#8FE0F2', 6) + swell(92, 176, 292, '#8FE0F2', 6) + swell(-20, 214, 286, '#C9F3FA', 6) + swell(-22, -296, -262, '#C9F3FA', 6) }) +
    eyelet(-224, -70, ['#F2FBFF', '#6FAFD6']) + eyelet(236, -70, ['#F2FBFF', '#6FAFD6']) + drop(-112, -128, 9, 24) + drop(98, -134, 10, 18) + drop(300, -120, 8, 34);
}
/** The golden ticket, paper 236 x 392, origin = middle of its upper edge. The food lies on the cream field, which begins 90 below the edge. Everything above 104, below the last 48 and in the outer 48 keeps its size when the paper is stretched. */
export function ticketGold() {
  const w = 236, h = 392, d = cardPath(w, h, 18, 4), f = rrect(16, 90, w - 32, h - 108, 12);
  const frame = `<path d="${f}" fill="#FFF8E2"/>` + clipIn(f, 0, `<path d="M-900-900H900V900H-900Z${f}" fill-rule="evenodd" fill="#EFC980" transform="translate(5 6.500)"/>`) + `<path d="${f}" fill="none" stroke="${G.cut}" stroke-width="4"/><path d="${f}" fill="none" stroke="#FFF6CC" stroke-width="2.600" transform="translate(${w / 2} ${h / 2 + 36}) scale(1.036 1.022) translate(${-w / 2} ${-h / 2 - 36})"/>`;
  return at(-w / 2, 0, 0, 1, gold(d, w, h, { bands: [[250, 26, .6], [288, 9, .6]], over: frame, deep: .75 }) + star(w / 2, 43, 29, 6) + glint(w - 17, 16, 13, 8) + glint(15, h - 14, 13, 0));
}
export const CARDS = { cardGold, cardTide, cardBurger, ticketGold };
