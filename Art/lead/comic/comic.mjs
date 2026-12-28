// How a match works, as a six-panel comic page. Later the help page of the game.
import { svg, at, text, INK, C, cel, soft, rng, rrect, line, dab } from '../../lib/toon.mjs';
import * as M from '../match/match.mjs';
import * as B from '../../toon/bay/bay.mjs'; import * as K from '../../toon/counter/counter.mjs'; import * as P from '../../toon/pranks/pranks.mjs';
import { windowChef } from '../../toon/rivals/rivals.mjs';
export const W = 1536, H = 1080;
const PW = 480, PH = 462, X0 = 28, Y0 = 116, G = 20;
const pos = i => [X0 + (i % 3) * (PW + G), Y0 + Math.floor(i / 3) * (PH + G)];
const jag = (x, y, w, h, s) => { const r = rng(s), j = () => (r() - .5) * 5; return C([[x + j(), y + j(), 'c'], [x + w / 2, y + j()], [x + w + j(), y + j(), 'c'], [x + w + j(), y + h / 2], [x + w + j(), y + h + j(), 'c'], [x + w / 2, y + h + j()], [x + j(), y + h + j(), 'c'], [x + j(), y + h / 2]]); };
// one layer of a panel: body in scene units, seen through view = [x, y, width]
const lay = (i, view, body) => { const [x, y] = pos(i), h = view[2] * PH / PW, id = `pn${i}_${Math.round(Math.random() * 1e9)}`; return `<clipPath id="${id}"><path d="${jag(x, y, PW, PH, 7 + i)}"/></clipPath><g clip-path="url(#${id})"><svg x="${x - 6}" y="${y - 6}" width="${PW + 12}" height="${PH + 12}" viewBox="${view[0]} ${view[1]} ${view[2]} ${h}">${body}</svg></g>`; };
const frameOf = i => { const [x, y] = pos(i); return `<path d="${jag(x, y, PW, PH, 7 + i)}" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>`; };
function caption(i, str) {
  const [x, y] = pos(i), w = 60 + str.length * 29 + 14, bx = x + PW / 2 - w / 2, by = y + PH - 70, r = rng(40 + i), j = () => (r() - .5) * 4;
  const d = C([[bx + j(), by + j(), 'c'], [bx + w / 2, by - 2], [bx + w + j(), by + j(), 'c'], [bx + w + j(), by + 54 + j(), 'c'], [bx + w / 2, by + 57], [bx + j(), by + 54 + j(), 'c']]);
  return `<path d="${d}" transform="translate(4 6)" fill="${INK}" opacity=".5"/>` + cel(d, { fill: '#FFE27A', shade: '#F0A22E', glow: '#FFF9D8', shadeOp: .45, sx: 5, sy: 7, blur: 7, w: 4.4 }) +
    `<circle cx="${bx + 4}" cy="${by + 26}" r="27" fill="#FF6B57" stroke="${INK}" stroke-width="4.4"/>` + text(String(i + 1), bx + 4, by + 40, { size: 38, font: 'Lilita', fill: '#FFFBEF' }) + text(str, bx + w / 2 + 18, by + 38, { size: 29, fill: '#3A2536' });
}
const D = B.defs, sea = (o, body) => D() + body;
const V = { grill: [10, 522, 584], build: [588, 536, 560], push: [520, 96, 620], raid: [500, 40, 640], swat: [590, 556, 520], flood: [540, 92, 610] };
const shop = (flood, tide) => D() + M.frame(M.shift(B.rivalShop({ flood })));
const cook = at(M.DX + 868, 376, 0, .8, windowChef('keel', 'cook'));
export const stages = [
  () => `<rect width="${W}" height="${H}" fill="#F7E7C6"/>` + soft(`<circle cx="300" cy="100" r="700" fill="#FFF6DC"/>`, 120) + Array.from({ length: 900 }, (_, i) => { const r = rng(i + 5); return `<circle cx="${r() * W}" cy="${r() * H}" r="${.6 + r() * 1.3}" fill="#C9A46A" opacity=".35"/>`; }).join('') + [0, 1, 2, 3, 4, 5].map(i => { const [x, y] = pos(i); return `<path d="${jag(x, y, PW, PH, 7 + i)}" transform="translate(6 9)" fill="#3A2536" opacity=".28"/>`; }).join(''),
  // 1 griddle
  () => lay(0, V.grill, D() + M.frame(B.counter())),
  () => lay(0, V.grill, K.griddle() + K.put(K.SPOTS[0], K.pattyTop('raw')) + K.put(K.SPOTS[1], K.pattyTop('crust')) + K.put(K.SPOTS[3], K.pattyTop('done')) + K.pops(K.SPOTS[1][0], K.SPOTS[1][1] - 8, 106, 132, [205, 222, 240, 262, 283, 302, 320], 7, .66, '#FFF3C4') + K.put(K.FLAGS[0], K.flag(.4, 2)) + K.put(K.FLAGS[1], K.flag(.66, 2, { hit: true })) + K.put([K.SPOTS[0][0], K.SPOTS[0][1] - 34], K.steam(3, { h: 70 })) + K.put([K.SPOTS[3][0], K.SPOTS[3][1] - 36], K.steam(8, { h: 90 }))),
  () => lay(0, V.grill, K.pressing(K.SPOTS[2])),
  // 2 build
  () => lay(1, V.build, D() + M.frame(B.counter())),
  () => lay(1, V.build, K.rail() + K.crates()), () => lay(1, V.build, K.plate() + K.stack(['bunBottom', 'patty', 'cheddar', 'lettuce']) + K.crane(812, 'tomato', { withRail: false, swing: -9 })),
  // 3 bell and wave
  () => lay(2, V.push, D() + M.frame(B.far())), () => lay(2, V.push, shop(.45)), () => lay(2, V.push, D() + at(M.DX + 868, 376, 0, .8, windowChef('keel', 'gloat')) + ''),
  () => lay(2, V.push, D() + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: .5 }))), () => lay(2, V.push, D() + M.frame(B.counter())), () => lay(2, V.push, `<g transform="translate(1050 520) scale(1.7) translate(-918 -590)">${K.bell({ ring: 16 })}</g>`),
  // 4 the gull steals the tossed patty
  () => lay(3, V.raid, D() + M.frame(B.far())), () => lay(3, V.raid, shop(.15)), () => lay(3, V.raid, D() + cook), () => lay(3, V.raid, D() + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: .1 }))), () => lay(3, V.raid, D() + M.frame(B.counter())),
  () => lay(3, V.raid, `<g transform="translate(842 176) rotate(-34) scale(-.62 .62)">${P.swoop()}</g>`),
  // 5 swatted
  () => lay(4, V.swat, D() + M.frame(B.counter())), () => lay(4, V.swat, K.crates()), () => lay(4, V.swat, at(842, 930, -3, .56, P.swatted()) + at(690, 640, 0, 1, P.burst('啪！', { size: 72, seed: 9 }))),
  // 6 flood
  () => lay(5, V.flood, D() + M.frame(B.far())), () => lay(5, V.flood, shop(1)), () => lay(5, V.flood, D() + M.chefAt('keel', 'soaked', { water: 330, s: .8 }) + M.frame(M.shift(B.rivalLedge()) + B.water({ tide: 1 }))), () => lay(5, V.flood, D() + M.frame(B.counter())),
  () => lay(5, V.flood, at(716, 640, 0, 1, windowChef('cuven', 'cheer'))),
  () => [0, 1, 2, 3, 4, 5].map(frameOf).join('') + ['按扁牛肉，旗碰星星就翻面', '照着小票往上叠，手急会晃', '敲钟出餐，潮水就往对面推', '做得漂亮，派海鸥偷他的肉', '他也来偷你的，看准了拍扁', '推到底，他的店沉了，你赢'].map((t, i) => caption(i, t)).join('') +
    text('一局三分钟，这样打', W / 2 + 4, 84, { size: 74, font: 'HuangYou', fill: '#FFC93C' }) + text('一局三分钟，这样打', W / 2, 79, { size: 74, font: 'HuangYou', fill: '#17355E' })];
export default () => svg(W, H, stages.map(f => f()).join(''));
