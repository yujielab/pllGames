// parasol.mjs: the paper umbrella of a cocktail on its toothpick. It stands in the lid instead of the flag, or a slice of cheese sails down under it.
import { INK, Fig, line, dab, ellipse } from '../duelhud/parts.mjs';
const N = n => +n.toFixed(2);
/** Same size, foot and stick as the flag (pin): origin = where the stick goes into the bun, 86 high. */
export function parasol() {
  const top = [1, -80], n = 7, X0 = -37, X1 = 38, rim = -47, xs = Array.from({ length: n + 1 }, (_, i) => { const t = i / n, a = Math.PI * (1 - t); return X0 + (X1 - X0) * (.5 - .5 * Math.cos(Math.PI * t) * .82 - .5 * (1 - .82) * (1 - 2 * t)); });
  const yb = x => rim + 7 * (1 - ((x - .5) / 37.5) ** 2), bow = (a, b) => [(a + b) / 2, yb((a + b) / 2) - 5.500];
  // the rim: seven scallops, bent up between the ribs
  let edge = `M${N(xs[0])} ${N(yb(xs[0]))}`; for (let i = 0; i < n; i++) { const c = bow(xs[i], xs[i + 1]); edge += `Q${N(c[0])} ${N(c[1])} ${N(xs[i + 1])} ${N(yb(xs[i + 1]))}`; }
  const roof = `${edge}C${X1 - 3} ${rim - 15} ${top[0] + 15} ${top[1] + 6} ${top[0]} ${top[1]}C${top[0] - 15} ${top[1] + 6} ${X0 + 3} ${rim - 15} ${X0} ${N(yb(xs[0]))}Z`;
  const rib = x => `Q${N(top[0] + (x - top[0]) * .86)} ${N(top[1] + 13)} ${N(x)} ${N(yb(x))}`, seg = Array.from({ length: n }, (_, i) => { const c = bow(xs[i], xs[i + 1]); return `<path d="M${top[0]} ${top[1]}${rib(xs[i])}Q${N(c[0])} ${N(c[1])} ${N(xs[i + 1])} ${N(yb(xs[i + 1]))}Q${N(top[0] + (xs[i + 1] - top[0]) * .86)} ${N(top[1] + 13)} ${top[0]} ${top[1]}Z" fill="${i % 2 ? '#FFF6DF' : '#FF6B57'}"/>`; }).join('');
  const band = `<path d="M${X0 - 2} ${rim - 6}Q.5 ${rim + 3} ${X1 + 2} ${rim - 6}" fill="none" stroke="#2FB7BE" stroke-width="3.400"/>`;
  const F = new Fig({ contour: 2.6, dx: 1.2, dy: 1.8 });
  const stick = new Fig({ contour: 2.2, dx: .8, dy: 0 }).part('M-4 12L4.200 12L4.200 -74L-4 -74Z', { fill: '#F3CB93', shade: '#A9672F', shadeOp: .75, glow: '#FFE9C4', sx: 3, sy: 0, lx: 2, ly: 0, blur: 1.2, w: 3.2 });
  // the hollow side, seen from a little below
  F.part(`${edge}Q.5 ${rim - 9} ${X0} ${N(yb(xs[0]))}Z`, { fill: '#B8404A', shade: '#7E2438', sx: 0, sy: 2, blur: 1, w: 2.6 });
  F.part(roof, { fill: '#FFF6DF', shade: '#C2475A', shadeOp: .55, glow: '#FFFFFF', glowOp: .6, sx: 5, sy: 3, lx: 3, ly: 3, blur: 1.8, w: 3.4, detail: seg + band, over: xs.slice(1, -1).map(x => `<path d="M${top[0]} ${top[1]}${rib(x)}" fill="none" stroke="${INK}" stroke-width="1.500" opacity=".85"/>`).join('') + line([[-19, -60], [-11, -68], [-4, -72.500]], 3.200, { color: '#fff', taper: [.5, .3] }) });
  F.part(ellipse(top[0] + .3, top[1] - 3, 3.6, 3.8), { fill: '#FFC93C', shade: '#D07A12', glow: '#FFF3B0', sx: 1.2, sy: 1.4, lx: 1, ly: 1, blur: .5, w: 2.8 });
  return dab(ellipse(1, 1, 12, 4.500), '#6B2F14', .55) + `<clipPath id="psc"><rect x="-20" y="-90" width="40" height="92"/></clipPath><g clip-path="url(#psc)">${stick}</g>` + F;
}
