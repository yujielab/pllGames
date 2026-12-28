import { bg } from './bg.mjs'; import { paintDefs } from '../../lib/paint.mjs'; import { svg } from '../../lib/toon.mjs';
export default () => svg(2350, 1080, paintDefs(), bg());
