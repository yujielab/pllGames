// Food: the stack on the board, the loads of the crane, the patty on the iron, small effects, the layers of the order ticket.
import { ink, paint, sauceLine } from '../toon/counter/layers.mjs';
import { cheddar, eggWhite, yolk, yolkRun, yolks } from '../toon/counter/melt.mjs';
import { squirt } from '../toon/food/squirt.mjs';
import { STATES, meat, meatShadow } from '../toon/food/states.mjs';
import { steam, smoke, sizzle, spark, CRUMBS, grease } from '../toon/food/fx.mjs';
import { MINI } from '../toon/food/minis.mjs';
import { load } from '../toon/food/loads.mjs';
import { PILE, pile } from '../toon/food/piles.mjs';
import { caterpillar } from '../toon/food/caterpillar.mjs';
const N = { bun_bottom: 'bunBottom', bun_top: 'bunTop' }, FOOD = ['patty', 'patty_pale', 'patty_dark', 'cheddar', 'lettuce', 'tomato', 'onion', 'pickles', 'egg', 'ketchup', 'house', 'mustard'], SOLID = ['bun_bottom', 'bun_top', 'patty', 'cheddar', 'lettuce', 'tomato', 'onion', 'pickles', 'egg'];
const STACK = [-160, -140, 320, 230];
export const sprites = {};
// The stack: layer_* = the food with thin lines and its shadow on what lies below, layer_*_edge = its outline in ink. The edges of ALL layers lie below ALL layers. Sauces need no edge, every patty has the one of layer_patty.
for (const n of [...Object.keys(N), ...FOOD]) sprites['layer_' + n] = { draw: () => paint(N[n] ?? n), box: STACK };
const GOLD = { cast: 1, hard: true };   // the plain shape of what can turn out perfect: a rim of gold jumps out from behind it (Kitchen/GoldRim.swift)
Object.assign(sprites.layer_patty, GOLD);
for (const n of SOLID) sprites[`layer_${n}_edge`] = { draw: () => ink(N[n] ?? n), box: STACK, k: 1.5 };
for (const n of FOOD) sprites['load_' + n] = { draw: () => load(n), box: [-140, -140, 280, 240] };
for (const s in STATES) sprites['meat_' + s] = { draw: () => meat(s), box: [-150, -140, 300, 240] }; for (const s of ['turned', 'done']) Object.assign(sprites['meat_' + s], GOLD);
sprites.meat_shadow = { draw: meatShadow, box: [-150, -100, 300, 200] };
const seq = (name, n, f, box) => { for (let i = 0; i < n; i++) sprites[`${name}_${i}`] = { draw: () => String(f(i)), box }; };
seq('steam', 4, steam, [-110, -190, 220, 220]); seq('smoke', 4, smoke, [-130, -230, 260, 280]); seq('sizzle', 4, sizzle, [-170, -130, 340, 260]); seq('spark', 4, spark, [-240, -190, 480, 340]);
seq('crumb', 4, i => CRUMBS[i](), [-40, -40, 80, 80]); seq('grease', 2, grease, [-80, -40, 160, 80]);
for (const n in MINI) sprites['mini_' + n] = { draw: () => String(MINI[n]()), box: [-75, -35, 150, 70], k: 3 };
// a line of sauce that grows from the right end, a tenth more with every picture (the whole line is layer_<sauce>), and the stream that feeds it
for (const n of ['ketchup', 'house', 'mustard']) { seq('sauce_' + n, 9, i => sauceLine(n, (i + 1) / 10), [-160, -60, 320, 140]); seq('squirt_' + n, 2, i => squirt(n, i), [-50, -90, 100, 120]); }
// Cheese that melts (the last picture is layer_cheddar, with layer_cheddar_edge); the egg in parts, all of them over layer_egg_edge: white, yolk (origin = where it sits), and the yolk that the next layer has squashed and that runs down in front.
seq('melt', 5, i => { const F = cheddar(i / 5); return F.shadow() + F.paint(); }, STACK);
for (let i = 0; i < 5; i++) sprites['melt_edge_' + i] = { draw: () => cheddar(i / 5).ink(), box: STACK, k: 1.5 };
sprites.egg_white = { draw: () => { const F = eggWhite(); return F.shadow() + F.paint(); }, box: STACK }; sprites.egg_yolk = { draw: yolk, box: [-60, -60, 150, 120], at: [14, 18] };
for (let i = 0; i < 4; i++) sprites['egg_run_' + i] = { draw: () => yolkRun((i + 1) / 4), box: [-90, -60, 210, 150], at: [14, 18] };
// Burger head: caps of food for whoever lost the last match, origin = the mark crown of the cooks, drawn for a skull 185 wide (Stage/BurgerHead.swift stacks them)
for (const n in PILE) sprites['pile_' + n] = { draw: () => pile(n), box: [-160, -160, 320, 240], k: 2.5 };
// Surprises, found and not announced: egg_two takes the place of egg_yolk (same origin, the runs are shared), load_egg_two hangs on the crane; caterpillar_0 looks out of a leaf, _1 ducks, origin = the curl of the leaf (-38, 7 above the base of layer_lettuce)
sprites.egg_two = { draw: yolks, box: [-90, -60, 200, 120], at: [14, 18] }; sprites.load_egg_two = { draw: () => load('egg', true), box: [-140, -140, 280, 240] }; seq('caterpillar', 2, caterpillar, [-40, -60, 80, 80]);
for (const i of [0, 1]) sprites['caterpillar_' + i].k = 3;
