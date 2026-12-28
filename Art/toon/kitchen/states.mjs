// states.mjs: contact sheet of all patty states, the resting spatula and steam variations
import { svg } from '../../lib/toon.mjs'; import { paintDefs } from '../../lib/paint.mjs';
import { patty, steam, spatula, put } from './kitchen.mjs';
export default () => svg(1500, 620, paintDefs(), '<rect width="1500" height="620" fill="#4B4F66"/>', put([130, 170], patty('ball')), put([400, 170], patty('raw')), put([650, 170], patty('crust')), put([900, 170], patty('done')),
  [1, 2, 3, 4, 5, 6].map(i => put([1060 + i * 65, 230], steam(i))).join(''), put([-400, -500], spatula()), put([1000, 400], patty('pressed')), put([660, 440], patty('pressed', { hand: false })));
