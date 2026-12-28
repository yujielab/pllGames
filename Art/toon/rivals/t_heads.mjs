import { svg, bold } from './ink.mjs'; import { cuvenHeadFig, MOODS } from './cuven_head.mjs'; import { keelHeadFig } from './keel_head.mjs';
const K = Object.keys(MOODS);
export default () => svg(1900, 1000, '<rect width="1900" height="1000" fill="#BFE8EA"/>', K.map((m, i) => `<g transform="translate(${20 + i * 236} 70) scale(.36)">${bold(1.7, () => cuvenHeadFig(m).toString())}</g><g transform="translate(${130 + i * 236} 420) scale(.54)">${bold(1.15, () => keelHeadFig(m).toString())}</g>`).join(''),
 K.slice(0,8).map((m,i)=>`<g transform="translate(${20 + i * 236} 620) scale(.14)">${bold(2, () => cuvenHeadFig(m).toString())}</g><g transform="translate(${180 + i * 236} 670) scale(.22)">${bold(1.3, () => keelHeadFig(m).toString())}</g>`).join(''));
