// The end of a match: the big wave shuts its mouth over the camera when my shop goes under, and what is left of the other shop when it was his. Loaded only when a match gets that far, so it is an atlas of its own.
import { jawTop, jawLow, bigUvula, foamRing, stovePipe } from '../toon/bay/jaws.mjs';
import { pan, door } from '../toon/bay/leftovers.mjs';
import { shopSign, SIGN } from '../toon/animals/props.mjs';
import { shadowEyes } from '../toon/cuven/shadoweyes.mjs';
import * as P from '../toon/bay/paint.mjs';
const one = f => () => P.defs() + f();
export const sprites = {
  // 0, 0 = where both jaws meet, in the middle of the window. They are wider than the window (scale: 1560 units = its width) and end in the flat colour #24070F, 560 units away
  gullet_top: { draw: one(jawTop), box: [-830, -560, 1660, 830], k: 1.2 },
  gullet_low: { draw: one(jawLow), box: [-830, -190, 1660, 750], k: 1.2 },
  // 0, 0 = its root
  gullet_drop: { draw: one(bigUvula), box: [-170, -90, 340, 450], k: 1.6 },
  // the burp throws a ring of foam at us; and the stove pipe of his shop in the corner of its mouth (0, 0 = where the lips hold it)
  gullet_ring: { draw: one(foamRing), box: [-320, -320, 640, 640], k: 1 }, gullet_pipe: { draw: one(stovePipe), box: [-40, -130, 120, 160], k: 2.4 },
  // what it gives back: pan and door, 0, 0 = their middle, and the sign of the shop, 0, 0 = the collar of whoever wears it
  gullet_pan: { draw: one(pan), box: [-95, -75, 310, 160], k: 1.8 }, gullet_door: { draw: one(door), box: [-85, -130, 170, 260], k: 1.8 },
  gullet_sign: { draw: one(shopSign), box: [-125, -25, 250, 190], k: 2, points: { text: SIGN } },
  // my cook's eyes in the dark: open, shut. 0, 0 = middle between them
  gullet_eyes_0: { draw: () => shadowEyes(0), box: [-90, -70, 180, 140], k: 4 }, gullet_eyes_1: { draw: () => shadowEyes(1), box: [-90, -70, 180, 140], k: 4 },
};
