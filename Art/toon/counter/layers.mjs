// layers.mjs: the burger in side view, seen a touch from above. Every layer is about 250 wide; origin = centre of its base plane, up is negative y.
// LAYERS[name] = { h: how much it lifts the next layer, give: how far it gives under weight, draw(covered, u) => Layer }
import { dab, ellipse, soft } from '../../lib/toon.mjs';
import { rng } from './foodparts.mjs';
import { bunBottom, bunTop } from './buns.mjs';
import { lettuce, onion, pickles, tomato } from './greens.mjs';
import { cheddar, egg } from './melt.mjs';
import { patty, PATTY } from './patty.mjs';
import { house, ketchup, mustard } from './sauces.mjs';
export const LAYERS = {
  bunBottom: { h: 36, give: .02, draw: bunBottom }, bunTop: { h: 92, give: 0, draw: bunTop },
  patty: { h: 40, give: .02, draw: () => patty() }, patty_pale: { h: 40, give: .02, draw: () => patty(PATTY.pale) }, patty_dark: { h: 38, give: .01, draw: () => patty(PATTY.dark) },
  cheddar: { h: 9, give: .01, draw: () => cheddar() }, egg: { h: 14, give: .03, draw: egg },
  lettuce: { h: 20, give: .07, draw: lettuce }, tomato: { h: 20, give: .015, draw: tomato }, onion: { h: 20, give: .02, draw: onion }, pickles: { h: 20, give: .02, draw: pickles },
  ketchup: { h: 9, give: 0, draw: ketchup }, house: { h: 10, give: 0, draw: house }, mustard: { h: 10, give: 0, draw: mustard },
};
const make = (name, covered, u) => { const l = LAYERS[name]; if (!l) throw new Error('unknown layer ' + name); return l.draw(covered, u); };
// one layer on its own, with its outline: on the hook of the crane, in other pictures
export const layer = (name, covered = false) => make(name, covered);
// the two pictures for a stack: all inks below all paints. The paint brings the shadow on what lies below; the shadow on the board lies under the ink of the lower bun.
export const paint = (name) => { const F = make(name); return (name === 'bunBottom' ? '' : F.shadow()) + F.paint(); };
export const ink = (name) => (name === 'bunBottom' ? soft(dab(ellipse(9, 8, 122, 19), '#7A3346', .5), 6) : '') + make(name).ink();
// a line of sauce of which only the part u (0..1) has been squeezed out, from the right end
export const sauceLine = (name, u) => make(name, false, u).paint();
// Height of a stack; used by the crane and the game to know where the next layer lands.
export function stackHeight(layers) { return place(layers).top; }
function place(layers) {
  const wt = { bunTop: 1.6, patty: 1.5, bunBottom: 1 }, r = rng(layers.length ? 41 : 1), P = []; let y = 0, lean = 0;
  layers.forEach((n, i) => { const l = LAYERS[n]; if (!l) throw new Error('unknown layer ' + n); const above = layers.slice(i + 1).reduce((a, m) => a + (wt[m] || .5), 0), sq = Math.max(.72, 1 - l.give * above), jx = i ? (r() - .5) * 9 : 0, rot = i ? (r() - .5) * 2.6 : 0; lean += i ? (r() - .46) * 1.4 : 0;
    P.push({ n, x: jx + lean, y: -y, rot: n === 'bunTop' ? -2.6 + rot * .4 : rot, sx: 1 + (1 - sq) * .28 + (n === 'patty' ? .01 : 0), sy: sq, covered: i < layers.length - 1 }); y += l.h * sq; });
  return { P, top: y };
}
// The burger in side view, bottom to top, for other pictures. Origin = centre of its base; put it at (770, 962).
export function stackAt(layers) {
  const L = place(layers).P.map(p => ({ F: make(p.n, p.covered), at: s => `<g transform="translate(${p.x.toFixed(2)} ${p.y.toFixed(2)}) rotate(${p.rot.toFixed(2)}) scale(${p.sx} ${p.sy})">${s}</g>` }));
  return L.map(l => l.at(l.F.ink())).join('') + L.map((l, i) => l.at((i ? l.F.shadow() : '') + l.F.paint())).join('');
}
