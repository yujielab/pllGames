import { svg, at } from './ink.mjs'; import { windowGranny, FRAMES } from './window.mjs'; import { windowChef } from '../rivals/rivals.mjs';
const L = Object.entries(FRAMES).flatMap(([p, n]) => Array.from({ length: n }, (_, i) => () => windowGranny(p, i)));
const all = [...L, () => windowChef('keel', 'cook'), () => windowChef('cuven', 'gloat'), () => windowChef('keel', 'soaked')];
export default () => svg(2050, 1300, '<rect width="2050" height="1300" fill="#BFE8EA"/>', all.map((f, i) => { const x = 200 + i % 5 * 412, y = 370 + Math.floor(i / 5) * 425; return `<rect x="${x - 190}" y="${y}" width="380" height="28" fill="#E9BB84"/>` + at(x, y, 0, 1, f()); }).join(''));
