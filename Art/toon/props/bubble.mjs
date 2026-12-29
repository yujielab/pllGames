// bubble.mjs: the soap bubble at the nose of the sleeping wave. 3, 2, 1 stand in it. Ink line for the pale sky, light rim for the dark sea, clear in the middle.
import { INK } from '../duelhud/parts.mjs';
const N = n => +n.toFixed(2), T = Math.PI / 180;
/** A bubble wobbles: never a perfect circle. a in degrees, 0 = right, 90 = down. */
const wob = a => 1 + .009 * Math.sin((2 * a + 40) * T) + .006 * Math.sin((3 * a + 110) * T), P = (a, r) => { const q = r * wob(a); return [q * Math.cos(a * T), q * Math.sin(a * T)]; };
const ring = (r, dx = 0, dy = 0) => { let d = ''; for (let a = 0; a < 360; a += 5) { const [x, y] = P(a, r); d += (a ? 'L' : 'M') + N(x + dx) + ' ' + N(y + dy); } return d + 'Z'; };
/** A brush stroke that follows the rim: from angle a to b at radius r, w wide in its middle, pointed at both ends. */
const arc = (a, b, r, w, fill, op = 1) => { const o = [], i = []; for (let k = 0; k <= 24; k++) { const t = k / 24, h = w / 2 * Math.sin(Math.PI * t) ** .62, q = a + (b - a) * t; o.push(P(q, r + h)); i.unshift(P(q, r - h)); } return `<path d="M${[...o, ...i].map(p => p.map(N).join(' ')).join('L')}Z" fill="${fill}" opacity="${op}"/>`; };
/** One pane of the window that is mirrored in it: a piece of the shell between two angles and two radii, with soft corners. */
const pane = (a, b, r, R, op) => { const p = []; for (let k = 0; k <= 8; k++) p.push(P(a + (b - a) * k / 8, R)); for (let k = 8; k >= 0; k--) p.push(P(a + (b - a) * k / 8, r)); return `<path d="M${p.map(q => q.map(N).join(' ')).join('L')}Z" fill="#fff" stroke="#fff" stroke-width="5" stroke-linejoin="round" opacity="${op}"/>`; };
export function bubble(R = 138) {
  return `<radialGradient id="bbf"><stop offset=".55" stop-color="#CFF6FA" stop-opacity=".1"/><stop offset=".8" stop-color="#BFF0F6" stop-opacity=".34"/><stop offset=".97" stop-color="#8FDFEA" stop-opacity=".78"/></radialGradient>`
    + `<path d="${ring(R)}" fill="url(#bbf)"/>`
    // colours of the soap: rose and lemon on the side away from the light, lilac at the top
    + arc(8, 88, R - 19, 17, '#FF9CC2', .78) + arc(24, 72, R - 34, 8, '#FFE27A', .85) + arc(-72, -12, R - 17, 11, '#A9A0F5', .62) + arc(112, 168, R - 17, 11, '#7FE3C4', .7)
    // the light rim
    + `<path d="${ring(R - 1)}${ring(R - 9.5, -.8, -1.2)}" fill="#FFFFFF" fill-rule="evenodd" opacity=".95"/>`
    // the window in the light, its echo on the other side
    + pane(200, 219, R - 46, R - 34, .95) + pane(224, 246, R - 46, R - 34, .95) + pane(201.500, 219.500, R - 26, R - 18, .95) + pane(223.500, 244, R - 26, R - 18, .95) + arc(36, 58, R - 20, 6.500, '#fff', .95) + `<circle cx="${N(P(68, R - 21)[0])}" cy="${N(P(68, R - 21)[1])}" r="3.200" fill="#fff"/>`
    // ink, heavier at the lower right
    + `<path d="${ring(R + 4, 1.5, 2.3)}${ring(R - 1.500, -.3, -.5)}" fill="${INK}" fill-rule="evenodd"/>`;
}
