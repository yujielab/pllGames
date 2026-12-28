import { svg, g } from '../../lib/toon.mjs'; import { chase } from './chase.mjs';
const b=g({x:750,y:1050},chase({fx:false}));
export default svg(1500,1150,`<rect width="1500" height="1150" fill="#fff"/><g style="filter:brightness(0)">${b}</g><g style="filter:brightness(0)" transform="translate(1320 960) scale(.14)">${b}</g>`);
