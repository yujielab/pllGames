// sequences.js: what is rendered. make(i, n) -> group for frame i; box in units, origin = registration point, y down.
import { group, put, THREE } from './engine.js'; import * as F from './food.js'; import * as P from './props.js';
const D = Math.PI / 180, TAU = Math.PI * 2, ease = t => t * t * (3 - 2 * t);
const view = (o, el) => put(group(o), { rx: el * D });
const spin = (o, axis, a) => { const g = group(o); g.quaternion.setFromAxisAngle(new THREE.Vector3(...axis).normalize(), a); return g; };
// falling like a leaf: how far it leans, how much of its top it shows, how much its edges flutter
export const FALL = { roll: [25, 5, -21, -5, 9, 0], tip: [30, 19, 26, 15, 9, 0], flap: [13, -9, -13, 8, 6, 0], melt: [.05, .1, .2, .35, .6, 1] };
const fall = (make, { el, c, box = [-170, -150, 340, 300] }) => ({ n: 6, box, contour: 3, make: async i => view(put(group(put(group(await make(i)), { y: -c })), { rz: FALL.roll[i] * D, ry: FALL.roll[i] * .5 * D, rx: FALL.tip[i] * D, order: 'ZXY' }), el) });
const fl = i => F.flutter(FALL.flap[i], i * .5);
const several = (list, f) => async i => group(await Promise.all(list.map(async (q, k) => put(group(await f(q, k)), { x: q[0], y: q[1] + FALL.flap[i] * .22 * Math.sin(k * 2.1 + 1), z: q[2], rz: FALL.flap[i] * .2 * Math.sin(k * 1.7 + .6) * D, rx: FALL.flap[i] * .25 * Math.cos(k * 2.3) * D }))));
export const SEQS = {
  patty_turn: { n: 12, box: [-125, -115, 250, 230], contour: 3.2, make: async (i, n) => { const t = i / (n - 1), s = Math.sin(Math.PI * t); const al = 72 * D; return view(group(spin(put(group(await F.griddlePatty({ droop: ease(t), bend: 14 * Math.sin(TAU * t) })), { ry: 2 * al }), [Math.cos(al), 0, -Math.sin(al)], Math.PI * t)), 28); } },
  bun_turn: { n: 12, box: [-150, -150, 300, 300], make: async (i, n) => view(put(group(put(group(put(await F.bunTop(), { y: -40 })), { rx: -360 * D * i / n })), { rz: -15 * D * Math.sin(Math.PI * i / n) }), 20) },
  fall_lettuce: fall(async i => group(await F.lettuce({ seed: 12, n: 17, drop: 22, R: 106, amp: 5, y: 6, dark: true, key: 'fd', flap: fl(i), side: .35, lift: .85 - i * .13 }), await F.lettuce({ seed: 5, drop: 20, R: 110, y: 14, key: 'fl', flap: fl(i), side: .35, lift: .95 - i * .15 })), { el: 9.5, c: 3 }),
  fall_tomato: fall(several([[-62, 0, -18, .3], [63, 0, -16, .9], [2, 13, 56, 1.3]], async (q, k) => F.slice(k === 2 ? 66 : 62, q[3], 14)), { el: 17, c: 6 }),
  fall_onion: fall(several([[-76, 1, -14], [78, 1, -14], [4, -1, -22], [-34, 8.5, 34], [44, 8.5, 38]], () => F.ring()), { el: 16.5, c: 6 }),
  fall_pickles: fall(several([[-84, 1, -12, .2], [86, 1, -12, .5], [-1, -1, -22, .1], [-44, 8, 30, .3], [44, 8, 34, .6]], q => F.pickle(41, q[3])), { el: 17, c: 5 }),
  fall_cheddar: fall(i => F.cheese({ melt: FALL.melt[i], bend: fl(i), R: F.squarish(112 + 10 * FALL.melt[i] ** 2, 3.6 - 1.4 * FALL.melt[i] ** 2, 22 * D) }), { el: 10.5, c: 4.5 }),
  fall_egg: fall(i => F.egg({ slide: [10, 16, 20, 26, 36, 52][i], melt: FALL.melt[i], bend: fl(i) }), { el: 9.5, c: 7 }),
  fall_patty: fall(i => F.patty({ bend: (x, z) => fl(i)(x, z) * .45 }), { el: 11, c: 16 }),
  burger_spin: { n: 24, box: [-210, -165, 420, 350], contour: 3.8, shadow: { dx: 5, dy: 9, blur: 6, op: .5, from: .55 }, make: async (i, n) => view(put(group(put(await F.burger(), { y: -104 })), { ry: 360 * D * i / n }), 15) },
  bell_swing: { n: 9, box: [-125, -40, 250, 180], contour: 3.6, make: async (i, n) => { const s = Math.sin((i / (n - 1) - .5) * Math.PI), a = 44 * s, v = Math.sqrt(1 - s * s); return put(group(await P.bell({ clap: (s * 16 - 0 * v) * D })), { rz: a * D, rx: -(30 * Math.abs(s) ** 1.6 + 2) * D, ry: -18 * s * D, order: 'XYZ' }); } },
  fish_turn: { n: 8, box: [-175, -175, 350, 350], contour: 3.6, make: async (i, n) => { const t = i / n * TAU; return spin(put(group(await P.fish({ bend: .4 + .5 * Math.sin(t * 2), wag: .35 * Math.sin(t) })), { ry: 26 * D, s: 1.12 }), [.42, .1, 1], t); } },
  star_turn: { n: 8, box: [-65, -65, 130, 130], contour: 3, make: (i, n) => put(group(put(group(P.star()), { ry: 180 * D * i / n })), { rz: -6 * D, rx: 8 * D }) },
  coin_burger: { n: 8, box: [-90, -90, 180, 180], contour: 3.4, make: async (i, n) => put(group(put(group(await P.coin()), { ry: 180 * D * i / n })), { rz: -6 * D, rx: 8 * D }) },
  buoy_turn: { n: 8, box: [-100, -100, 200, 200], contour: 3.4, make: async (i, n) => put(group(put(group(await P.buoy()), { rx: 360 * D * i / n, rz: 0 })), { rx: 8 * D, ry: 16 * D, rz: (20 + 90 * i / n) * D, order: 'ZYX' }) },
  boot_turn: { n: 8, box: [-100, -100, 200, 200], contour: 3.4, make: async (i, n) => spin(put(group(await P.boot()), { ry: 22 * D }), [.4, .3, 1], TAU * i / n) },
  spatula_turn: { n: 8, box: [-125, -125, 250, 250], contour: 3.4, make: async (i, n) => spin(put(group(await P.spatula()), { ry: -28 * D, rz: 40 * D, order: 'ZYX' }), [.5, .25, -1], TAU * i / n) },
};
