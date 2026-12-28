import { svg } from '../../lib/toon.mjs'; import { paintDefs } from '../../lib/paint.mjs'; import { station } from './kitchen.mjs';
export default () => svg(2350, 1080, paintDefs(), station({ states: ['pressed', 'ball', 'raw', 'crust'], steams: [[2, 6, 110, 1]] }));
