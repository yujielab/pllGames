// test_hud.mjs: puts the EXPORTED hud pictures together the way the game does, to check that they meet. node lib/render.mjs toon/duelhud/test_hud.mjs out.png 2
import fs from 'fs'; import path from 'path'; import { fileURLToPath, pathToFileURL } from 'url';
import { text, svg } from '../../lib/toon.mjs'; import { stack, ctext } from './parts.mjs'; import { cuvenPortrait, keelPortrait } from './portraits.mjs';
const root = path.join(path.dirname(fileURLToPath(import.meta.url)), '../..'), M = JSON.parse(fs.readFileSync(path.join(root, 'manifest/hud.json')));
const file = n => pathToFileURL(path.join(root, '../App/Art.xcassets/hud.spriteatlas', n + '.imageset', n + '.png')).href;
export const put = (n, x, y, { rot = 0, s = 1, sx = s, sy = s } = {}) => { const m = M[n]; return `<image href="${file(n)}" width="${m.w}" height="${m.h}" transform="translate(${x} ${y}) rotate(${rot}) scale(${sx} ${sy}) translate(${-m.ax * m.w} ${-(1 - m.ay) * m.h})" preserveAspectRatio="none"/>`; };
// stretched like SKSpriteNode.centerRect: caps of 60 units keep their size. w, h = size of the whole picture. x, y = its upper left corner
export function slice(n, x, y, w, h = M[n].h, cx = 60, cy = 0) {
  const m = M[n], X = [[0, cx, 0, cx], [cx, m.w - 2 * cx, cx, w - 2 * cx], [m.w - cx, cx, w - cx, cx]], Y = cy ? [[0, cy, 0, cy], [cy, m.h - 2 * cy, cy, h - 2 * cy], [m.h - cy, cy, h - cy, cy]] : [[0, m.h, 0, h]];
  return X.flatMap(a => Y.map(b => `<svg x="${x + a[2]}" y="${y + b[2]}" width="${a[3] + .02}" height="${b[3] + .02}" viewBox="${a[0]} ${b[0]} ${a[1]} ${b[1]}" preserveAspectRatio="none"><image href="${file(n)}" width="${m.w}" height="${m.h}" preserveAspectRatio="none"/></svg>`)).join('');
}
export function barParts(tide, { f = 0, time = '0:47', y = 67, mid = 804, left = cuvenPortrait('happy'), right = keelPortrait('melting') } = {}) {
  const b = mid + tide * 226, x0 = mid - 304, x1 = mid + 304, sw = 1 + .4 * Math.max(0, Math.cos(Math.min(1, Math.abs(b + 8 - mid) / 106) * Math.PI / 2)) ** 2, his = tide < 0, up = tide > .1, dn = tide < -.1;
  const face = (x, a) => `<svg x="${x - 45}" y="${y - 45}" width="90" height="90" viewBox="-45 -45 90 90"><clipPath id="fc${x}"><circle r="44"/></clipPath><g clip-path="url(#fc${x})"><g transform="scale(.69)">${a}</g></g></svg>`;
  return put('bar_left', (x0 + b) / 2, y, { sx: (b - x0) / 200, sy: 1 }) + put('bar_right', (b + x1) / 2, y, { sx: (x1 - b) / 200, sy: 1 }) + put('bar_glass', mid, y) + put((his ? 'bar_wave_his_' : 'bar_wave_') + f, b, y) + put('bar_collar', x0 + 18, y) + put('bar_collar', x1 - 18, y) + put('bar_rope', mid, y, { sx: 1, sy: sw }) +
    put(+time.split(':')[1] < 15 ? 'lifebuoy_red' : 'lifebuoy', mid, y + 83) + text(time, mid, y + 95, { size: 34, font: 'Lilita', fill: +time.split(':')[1] < 15 ? '#D92B2B' : '#17355E' }) +
    [[x0 - 29, left, up, 'mine', '我', '#17355E'], [x1 + 29, right, dn, 'his', '朋友', '#fff']].map(([x, a, lead, k, str, col], i) => (lead ? put('porthole_glow', x, y) : '') + put('porthole_sea', x, y) + face(x, a) + put('porthole', x, y) + (lead ? put('star_lead', x + (i ? 39 : -39), y - 34, { rot: i ? 12 : -12 }) : '') + slice('tag_' + k, x - (i ? 57 : 41), y + 39, i ? 113 : 81, undefined, 30) + text(str, x, y + 76, { size: 32, fill: col })).join('') + put('cog', 1252, 60);
}
const T = [['bunTop', 'tomato', 'lettuce', 'cheddar', 'patty2', 'bunBottom'], ['bunTop', 'onion', 'egg', 'patty1', 'barbecue', 'bunBottom'], ['bunTop', 'pickles', 'cheddar', 'patty3', 'cheddar', 'patty3', 'bunBottom']];
export function ticketsTest(gold = false) {
  const st = stack(T[0], { cx: gold ? -17 : -10, y: gold ? 80 : 32, H: gold ? 278 : 332, tall: 1.2, gap: 16, max: gold ? .74 : .79 });
  return put('ticket_rope', -20, 106) + [[345, 344, 2], [326, 138, 1]].map(([x, y, i]) => `<g transform="translate(${x - 10} ${y}) rotate(${i === 1 ? -2 : 2})">${put('ticket_small', 0, 0)}${stack(T[i], { cx: 6, y: 24, H: 122, gap: 2, max: .48, tall: 1.12 }).art}</g>`).join('') + put('peg', 335, 330, { rot: 4, s: .86 }) + put('peg', 322, 128, { rot: -4, s: .9 }) +
    `<g transform="translate(144 134) rotate(.8)">${put(gold ? 'ticket_gold' : 'ticket', 0, 0)}${st.art}${st.pos.map((y, i) => i > 2 ? put('tick', gold ? 76 : 92, y, { rot: [0, 8, -4][i % 3], s: .95 }) : i === 2 ? put('arrow', gold ? 77 : 92, y) : i === 0 ? '' : put('cross', gold ? 76 : 92, y, { s: .95 })).join('')}</g>` + put('peg', 80, 129, { rot: -5 }) + put('peg', 212, 133, { rot: 4 });
}
export function buttons(x, y) {
  const lab = (s, X, Y, z, c) => c ? text(s, X, Y, { size: z, font: 'HuangYou', fill: '#17355E' }) : ctext(s, X, Y, z, { font: 'HuangYou', fill: '#FFFDF6', rims: [['#211A2C', z * .15]] });
  return slice('sign_coral', x, y, 420) + put('icon_again', x + 105, y + 66) + lab('再来一局', x + 245, y + 92, 72) + slice('sign_cream', x, y + 160, 330) + put('icon_cap', x + 98, y + 226) + lab('换人物', x + 205, y + 248, 66, 1) +
    slice('sign_sea_down', x + 345, y + 176, 240) + lab('Go!', x + 465, y + 250, 66) + slice('sign_sea', x, y + 330, 720) + put('icon_share', x + 170, y + 396) + lab('Invite a friend', x + 400, y + 420, 62);
}
const FM = { m: M };
export default () => svg(1536, 1500, `<rect width="1536" height="1500" fill="#9FD3DA"/>` + (process.env.HUDBG ? `<image href="${pathToFileURL(process.env.HUDBG).href}" width="1536" height="1080"/>` : '') + ticketsTest() + barParts(.62) +
  [[-1, '0:12', 1], [-.4, '0:09', 2], [0, '1:30', 3], [1, '1:42', 0]].map(([t, c, f], i) => `<g transform="translate(${i % 2 ? 330 : -370} ${i > 1 ? 1260 : 1080}) ">${barParts(t, { time: c, f })}</g>`).join('') +
  slice('paper', 430, 240, 560, 420, 60, 60) + text('离开房间？', 710, 340, { size: 62, font: 'HuangYou' }) + slice('sign_cream', 470, 480, 232) + slice('sign_coral', 712, 480, 232) + buttons(440, 660));
