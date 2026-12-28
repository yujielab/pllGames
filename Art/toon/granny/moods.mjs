// What her head does in each pose; see head() in head.mjs.
const angryN = { li: [.42, .1], look: [-.6, .15] }, angryF = { li: [.1, .42], look: [-.6, .15] };
export const MOODS = {
  cook: { mouth: 'grin', j: 5, ey: { look: [-.5, -.7] }, by: -6 },
  gloat: { mouth: 'laugh', j: 34, eyes: 'joy', by: -26, fy: -6, mo: { flap: 0 } },
  soaked: { mouth: 'roar', j: 16, gog: 'down', hair: 'limp', near: { ...angryN, h: 92 }, far: { ...angryF, h: 86 }, angry: 1, by: 8 },
  cheer: { mouth: 'laugh', j: 22, eyes: 'joy', by: -20 },
  ouch: { mouth: 'silly', j: 6, near: { kind: 'squeeze' }, far: { w: 78, h: 118, look: [.5, .1], pw: .34, ph: .3 }, up: -40, capRot: 14, by: -18, out: 8 },
  serve: { mouth: 'grin', j: 9, near: { kind: 'joy' }, far: { look: [-.5, .1] }, by: -8 },
  calm: { mouth: 'sly', j: 0, near: { h: 98, w: 74, li: [.3, .3], look: [-.45, -.05] }, far: { h: 90, w: 64, li: [.3, .3], look: [-.45, -.05] }, brN: -6 },
  happy: { mouth: 'grin', j: 9, ey: { look: [-.42, .02] } },
  panic: { mouth: 'wavy', j: 26, near: { w: 88, h: 128, pw: .3, ph: .27, y: -26, x: 16 }, far: { w: 78, h: 120, pw: .32, ph: .28, y: -26, x: -67 }, up: -34, capRot: -4, by: -40, out: 8, ey: { look: [0, 0] } },
  wet: { mouth: 'pout', j: 0, gog: 'down', hair: 'limp', near: { h: 92, li: [.34, .3], look: [-.4, .1] }, far: { h: 86, li: [.3, .34], look: [-.4, .1] }, brN: 12, brF: -14, by: 12 },
};
