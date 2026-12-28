// The wave between two screens. Window height = 1000 units; `at` = the joint with the plain water, at the lower edge of the window.
import { front, tail, flow, bubble, bead, defs } from '../toon/curtain.mjs';
export const sprites = {
  curtain_front: { draw: () => defs() + front(), box: [-880, -70, 882, 1132], at: [0, 1000], k: 1.25 },
  curtain_tail: { draw: () => defs() + tail(), box: [-2, -70, 1160, 1132], at: [0, 1000], k: 1.25 },
};
for (let i = 0; i < 3; i++) sprites['curtain_flow_' + i] = { draw: () => defs() + flow(i), box: [-460, -110, 920, 220], k: 1 };
for (let i = 0; i < 2; i++) { sprites['curtain_bubble_' + i] = { draw: () => bubble(i), box: [-24, -24, 48, 48] }; sprites['curtain_bead_' + i] = { draw: () => bead(i), box: [-30, -30, 60, 60] }; }
