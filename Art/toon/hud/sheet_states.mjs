// second view: half-filled tickets, all three doneness marks, cup sizes, real heads in the portholes, other stations
import { svg, at, ticket, foldedTicket, bubble, stations, flag, bigPatty, ticketRope } from './view.mjs';
import { grannyHead } from './granny_copy.mjs'; import { keelHead } from './keel_copy.mjs';
const G = at(-2, 4, 0, .27, grannyHead('happy')), KH = at(-2, 4, 0, .27, keelHead('doubtful'));
export default () => svg(1536, 1080, '<rect width="1536" height="1080" fill="#C9EEEF"/>',
  ticket({ x: 40, face: G, filled: 2 }), ticket({ x: 340, face: KH, layers: ['bunTop', 'houseSauce', 'lettuce', 'cheddar', 'patty3', 'cheddar', 'patty1', 'bunBottom'], cup: { size: 'large', bottom: '#35C6CF', top: '#FF6B57', blend: 'chunky' } }),
  ticket({ x: 640, layers: ['bunTop', 'tomato', 'patty3', 'bunBottom'], cup: { size: 'small', bottom: '#6DBE45', top: '#FF9AC0', blend: 'medium' }, state: 'done' }),
  foldedTicket({ x: 40, y: 740, face: G }), foldedTicket({ x: 340, y: 740, face: KH, cup: { bottom: '#35C6CF', top: '#FF6B57' } }),
  bubble({ x: 930, y: 60, w: 250, h: 170, tail: [900, 260], body: at(0, 0, 0, .7, bigPatty(1)) }), bubble({ x: 930, y: 300, w: 270, h: 180, tail: [1240, 350], body: at(0, 0, 0, .8, bigPatty(3)) }),
  at(1000, 760, 0, 1, flag({ level: 0, target: 1 })), at(1120, 760, 0, 1, flag({ level: 2 / 3, target: 3, state: 'ready' })), at(760, 960, 0, 1, flag({ level: 1, target: 1 })), stations({ current: 'order', blink: 'grill' }));
