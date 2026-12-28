import { svg, g } from '../../lib/toon.mjs';
import { headFig } from './head.mjs';
export default svg(1860, 760, `<rect width="1860" height="760" fill="#BFE6EA"/>`, ...['happy','surprised','sly'].map((m,i)=>g({x:i*610+20,y:180},headFig(m).toString())));
