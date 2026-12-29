// fishes.mjs: the slippery fish in the last laughs. Head to the LEFT, lies or stands on y = 0, x = 0 the middle of the board, large (scale FS on the sheet).
// more(i): he has turned round once more: "One more thing." 0 the fin is up, 1 one tiny pat with its tip.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, at, svg } from '../../lib/toon.mjs';
import { FS, W, D, fish, wet, puffs, pointFin, armFin } from './fishkit.mjs';
export { FS };
export const PAT = [-338, -96];                     // where the tip of the fin touches in frame 1
export function more(i = 0) {
  const spine = i ? [[-196, -214, 72], [-140, -168, 104], [-52, -100, 92], [66, -64, 56], [160, -76, 25]] : [[-160, -262, 72], [-114, -200, 104], [-40, -110, 92], [70, -62, 56], [162, -80, 25]];
  return fish({ spine, tail: 30, turn: -38, tailK: 1.02, tilt: i ? -14 : -12, mood: 'grin', open: i ? .42 : .3, lids: i ? [.46, .34] : [.1, .5], look: i ? [.45, .8] : [-.4, .1], brow: i ? 1.2 : 2,
    arm: (G, q) => i ? pointFin(G, q[0] - 60, q[1] - 6, 168, 1.02, -1, 6) : pointFin(G, q[0] - 84, q[1] - 2, 219, 1.12, -1, -12) }) +
    (i ? puffs([[[-352, -132], [-372, -146]], [[-364, -100], [-388, -100]], [[-352, -68], [-372, -54]]]) : '');
}
export default () => svg(1400, 520, '<rect width="1400" height="520" fill="#BFD6C8"/>', at(420, 440, 0, 1, more(0)), at(1080, 440, 0, 1, more(1)), '<path d="M0 440H1400" stroke="#8A5536" stroke-width="3"/>');
