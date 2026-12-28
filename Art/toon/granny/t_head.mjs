import { svg, bold, at } from './ink.mjs'; import { head } from './head.mjs'; import { MOODS } from './moods.mjs';
const K = Object.entries(MOODS);
export default () => svg(1900, 1000, '<rect width="1900" height="1000" fill="#BFE8EA"/>', K.map(([n, o], i) => at(130 + i % 7 * 268, 200 + Math.floor(i / 7) * 330, 0, .72, bold(.95, () => head(o).toString()))).join(''));
