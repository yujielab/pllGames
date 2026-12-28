// close look at a few frames: P=pose:frame,pose:frame node lib/render.mjs toon/granny/t_strip.mjs out.png 2
import { svg, at } from './ink.mjs'; import { windowGranny } from './window.mjs';
const l = (process.env.P ?? 'cook:0,cook:1,cook:2,cook:3').split(',').map(s => s.split(':'));
export default () => svg(440 * l.length, 470, `<rect width="${440 * l.length}" height="470" fill="#CFE6E2"/>`, l.map(([p, n], i) => at(220 + i * 440, 400, 0, 1, windowGranny(p, +n))).join(''));
