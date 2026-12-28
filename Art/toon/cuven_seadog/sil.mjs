import { svg, g } from '../../lib/toon.mjs'; import { cuven } from './cuven.mjs';
export default svg(1200,1100,`<rect width="1200" height="1100" fill="#fff"/><g style="filter:brightness(0)">${g({x:520,y:1070},cuven())}</g>`);
