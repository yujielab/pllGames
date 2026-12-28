// readability test over a painted background
import { svg } from './view.mjs'; import { hud, bubble, bigPatty, flag } from './hud.mjs'; import { at } from './parts.mjs'; import { pier } from './pier_copy.mjs'; import { grannyHead } from './granny_copy.mjs'; import { keelHead } from './keel_copy.mjs';
const G = at(-2, 4, 0, .27, grannyHead('happy')), KH = at(-2, 4, 0, .27, keelHead('doubtful'));
export default () => svg(1536, 1080, pier(1536), hud({ current: 'order', blink: 'grill', ticket: { face: G, filled: 2 }, folded: [{ face: KH, cup: { bottom: '#35C6CF', top: '#FF6B57' } }, {}] }), bubble({ x: 560, y: 170, w: 330, h: 220, tail: [900, 470], body: bigPatty() }), at(700, 900, 0, 1, flag({ level: .5, state: 'ready' })));
