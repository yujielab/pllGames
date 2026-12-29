// lamp.mjs: the light in the rival's shop. His back wall as shop.mjs paints it, but seen by the light of the lamp that hangs over his head. The game lays it into the dark window when the storm comes.
import * as B from '../paint.mjs';
import { parts as S, RIVAL_WINDOW } from '../shop.mjs';
const { rng, R, C, P, fx, blur, glow, grad, dab, clip, mul } = B;
const X = 1189, Y = 243;                                                        // the bulb

export function shopLamp() {
  const r = rng(17), D = 'M1020,190H1335V392H1020Z';
  const far = `<radialGradient id="slf" gradientUnits="userSpaceOnUse" cx="${X}" cy="${Y}" r="176" gradientTransform="translate(${X} ${Y}) scale(1 .92) translate(${-X} ${-Y})"><stop offset="0" stop-color="#fff"/><stop offset=".3" stop-color="#FFEFD2"/><stop offset=".62" stop-color="#E9A66E"/><stop offset="1" stop-color="#8A4A36"/></radialGradient>`;
  let o = S.interior(true) + far + mul(P(D, 'url(#slf)'));
  // the light itself: warm and wide on the planks, a cone below the shade, sparkling edges on jars and pan
  o += glow(X, Y + 14, 190, 132, '#FFC45C', .54) + glow(X, Y + 4, 96, 74, '#FFE29A', .56);
  o += `<g opacity=".26">${blur(P(C([[X - 13, Y - 3, 'c'], [X + 13, Y - 3, 'c'], [X + 104, 384, 'c'], [X - 108, 384, 'c']]), '#FFE9A8'), 5)}</g>`;
  o += fx('e1', P(dab(1062, 250, 10, 2.4, r, 8), '#FFF0C0', .9) + P(dab(1084, 256, 8, 2.2, r, 6), '#FFF0C0', .8) + P(dab(1106, 246, 11, 2.4, r, 4), '#FFF0C0', .9) + P(C([[1249, 291], [1254, 279], [1266, 270], [1258, 281], [1253, 293]]), '#FFF3C9', .95) + P(dab(1088, 270, 66, 2, r, 0), '#FFDFA0', .8));
  // the lamp: dark shade, bright bulb, a small star of light
  o += P(C([[X - 2, 196, 'c'], [X + 1, 196, 'c'], [X + 2, 227, 'c'], [X - 1, 227, 'c']]), '#3F2A2C') + glow(X, Y, 44, 34, '#FFFBE0', .95) + fx('e1', P(C([[X - 18, 239, 'c'], [X - 8, 226], [X + 8, 226], [X + 18, 239, 'c'], [X, 242]]), '#2F5A60') + P(C([[X - 13, 236], [X - 5, 229], [X + 2, 228], [X - 6, 235]]), '#7FC0BC', .9) + P(dab(X, 242.5, 27, 9.5, r), '#FFFEF0'));
  return clip(RIVAL_WINDOW, o);
}
