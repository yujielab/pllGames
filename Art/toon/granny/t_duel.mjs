import { svg, at } from './ink.mjs'; import { grannyDuel } from './duel.mjs'; import { faceCuven, faceKeel, duelBurger } from '../faceoff/faceoff.mjs';
export default () => svg(2400, 1080, '<rect width="2400" height="1080" fill="#E9B9A0"/>', duelBurger(), at(757, 467, 0, 1, grannyDuel(0)), faceKeel(), `<g transform="translate(1500 0)">${faceCuven()}</g>`);
