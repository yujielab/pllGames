// Food: the stack on the board, the loads of the crane, the patty on the iron, small effects, the layers of the order ticket.
import { soft, dab, ellipse, shine } from '../lib/toon.mjs';
import { layer, sauceLine, cheddar, eggWhite, yolk, yolkRun } from '../toon/counter/layers.mjs';
import { squirt } from '../toon/food/squirt.mjs';
import { STATES, meat, flip, meatShadow } from '../toon/food/states.mjs';
import { steam, smoke, sizzle, spark, CRUMBS, grease } from '../toon/food/fx.mjs';
import { MINI } from '../toon/food/minis.mjs';
import { load } from '../toon/food/loads.mjs';
const N = { bun_bottom: 'bunBottom', bun_top: 'bunTop' }, LAYERS = ['bun_bottom', 'bun_top', 'patty', 'patty_pale', 'patty_dark', 'cheddar', 'lettuce', 'tomato', 'onion', 'pickles', 'egg', 'ketchup', 'house', 'mustard'];
const under = n => n === 'bun_bottom' ? soft(dab(ellipse(9, 8, 122, 19), '#7A3346', .5), 6) : soft(dab(ellipse(3, 9, 106, 17), '#5E2A30', .5), 4);
export const sprites = {};
for (const n of LAYERS) sprites['layer_' + n] = { draw: () => under(n) + layer(N[n] || n), box: [-160, -140, 320, 230] };
for (const n of LAYERS.slice(2)) sprites['load_' + n] = { draw: () => load(n), box: [-140, -140, 280, 240] };
for (const s in STATES) sprites['meat_' + s] = { draw: () => meat(s), box: [-150, -140, 300, 240] };
for (let i = 0; i < 5; i++) sprites['meat_flip_' + i] = { draw: () => flip(i), box: [-170, -170, 340, 340] };
sprites.meat_shadow = { draw: meatShadow, box: [-150, -100, 300, 200] };
const seq = (name, n, f, box) => { for (let i = 0; i < n; i++) sprites[`${name}_${i}`] = { draw: () => String(f(i)), box }; };
seq('steam', 4, steam, [-110, -190, 220, 220]); seq('smoke', 4, smoke, [-130, -230, 260, 280]); seq('sizzle', 4, sizzle, [-170, -130, 340, 260]); seq('spark', 4, spark, [-240, -190, 480, 340]);
seq('crumb', 4, i => CRUMBS[i](), [-40, -40, 80, 80]); seq('grease', 2, grease, [-80, -40, 160, 80]);
for (const n in MINI) sprites['mini_' + n] = { draw: () => String(MINI[n]()), box: [-75, -35, 150, 70], k: 3 };
// a line of sauce that grows from the right end, a tenth more with every picture (the whole line is layer_<sauce>), and the stream that feeds it
for (const n of ['ketchup', 'house', 'mustard']) { seq('sauce_' + n, 9, i => sauceLine(n, (i + 1) / 10), [-160, -60, 320, 140]); seq('squirt_' + n, 2, i => squirt(n, i), [-50, -90, 100, 120]); }
// cheese that melts (the last picture is layer_cheddar); the egg in parts: white, yolk (origin = where it sits), and the yolk that the next layer has squashed and that runs down in front
seq('melt', 5, i => under('cheddar') + cheddar(i / 5), [-160, -140, 320, 230]);
sprites.egg_white = { draw: () => under('egg') + eggWhite(), box: [-160, -140, 320, 230] }; sprites.egg_yolk = { draw: yolk, box: [-60, -60, 150, 120], at: [14, 18] };
for (let i = 0; i < 4; i++) sprites['egg_run_' + i] = { draw: () => yolkRun((i + 1) / 4), box: [-90, -60, 210, 150], at: [14, 18] };
