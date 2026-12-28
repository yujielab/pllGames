// The face-off, poster of the whole game. All pieces share the coordinates of the 1536 x 1080 frame; bgRoom() is the 2350 plate (its x = frame x + 407).
import { svg, line } from '../../lib/toon.mjs';
import { glow } from '../../lib/paint.mjs';
import { bgRoom } from './bg.mjs'; import { faceCuven } from './cuven.mjs'; import { faceKeel, faceKeelRight } from './keel.mjs'; import { duelBurger, sparks } from './burger.mjs';
export { bgRoom, faceCuven, faceKeel, faceKeelRight, duelBurger, sparks };
const swish = (...p) => p.map(q => line(q, 6, { taper: [.05, .05], peak: .6 })).join('');
export const swishes = () => swish([[46, 300], [44, 240], [62, 186]], [[22, 270], [22, 230], [32, 200]], [[1500, 330], [1508, 280], [1500, 232]], [[1522, 300], [1526, 268], [1522, 244]]);
export const sunlight = () => glow(768, 470, 520, 420, '#FFD27A', .22, 'soft-light'); // warm evening light over the finished cast
export const cast = () => swishes() + duelBurger() + faceCuven() + faceKeel() + sunlight() + sparks();
export default () => svg(1536, 1080, `<g transform="translate(-407 0)">${bgRoom()}</g>`, cast());
