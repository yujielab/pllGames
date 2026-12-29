// What her head does in each pose; see head() in head.mjs.
const angryN = { li: [.42, .1], look: [-.6, .15] }, angryF = { li: [.1, .42], look: [-.6, .15] };
export const MOODS = {
  cook: { mouth: 'grin', j: 5, ey: { look: [-.5, -.7] }, by: -6 },
  gloat: { mouth: 'laugh', j: 34, eyes: 'joy', by: -26, fy: -6, mo: { flap: 0 } },
  soaked: { mouth: 'roar', j: 16, gog: 'down', hair: 'limp', near: { ...angryN, h: 92 }, far: { ...angryF, h: 86 }, angry: 1, by: 8 },
  cheer: { mouth: 'laugh', j: 22, eyes: 'joy', by: -20 },
  ouch: { mouth: 'silly', j: 6, near: { kind: 'squeeze' }, far: { w: 78, h: 118, look: [.5, .1], pw: .34, ph: .3 }, up: -40, capRot: 14, by: -18, out: 8 },
  serve: { mouth: 'grin', j: 9, near: { kind: 'joy' }, far: { look: [-.5, .1] }, by: -8 },
  tease: { mouth: 'bleh', j: 6, near: { w: 84, h: 116, look: [-.1, .12], y: -18 }, far: { kind: 'joy' }, by: -14, brN: -10, brF: 8 },
  mock: { mouth: 'laugh', j: 30, near: { li: [.34, .1], look: [-.12, .12] }, far: { li: [.1, .34], look: [-.05, .12] }, by: -4, brN: -8, brF: 10 },
  whistle: { mouth: 'tube', puff: 26, near: { kind: 'joy' }, far: { w: 72, h: 108, look: [.2, .1], y: -16 }, by: -14, blushK: .5 },
  stunned: { mouth: 'ajar', j: 4, near: { w: 88, h: 124, look: [-.75, -.15], pw: .36, ph: .33, y: -24, x: 14 }, far: { w: 76, h: 116, look: [-.7, -.15], pw: .4, ph: .34, y: -24, x: -65 }, by: -34, capRot: 7, wilt: .7 },
  blown: { mouth: 'gale', j: 10, eyes: 'squeeze', hair: 'gale', gale: 1, lag: [16, 4], cl: [12, -14], by: 24, brN: -14, brF: -8, blushK: .6 },
  empty: { mouth: 'hic', j: 0, near: { w: 86, h: 122, look: [-.5, -.95], pw: .46, ph: .42, y: -22, x: 15 }, far: { w: 76, h: 114, look: [-.45, -.95], pw: .48, ph: .42, y: -22, x: -66 }, by: -34, brN: -4, brF: 4 },
  calm: { mouth: 'sly', j: 0, near: { h: 98, w: 74, li: [.3, .3], look: [-.45, -.05] }, far: { h: 90, w: 64, li: [.3, .3], look: [-.45, -.05] }, brN: -6 },
  happy: { mouth: 'grin', j: 9, ey: { look: [-.42, .02] } },
  poked: { mouth: 'tube', puff: 34, near: { kind: 'squeeze' }, far: { w: 80, h: 118, look: [.55, .12], pw: .5, ph: .46, y: -20, x: -66 }, by: -16, brN: 12, brF: -6 },
  panic: { mouth: 'wavy', j: 26, near: { w: 88, h: 128, pw: .3, ph: .27, y: -26, x: 16 }, far: { w: 78, h: 120, pw: .32, ph: .28, y: -26, x: -67 }, up: -34, capRot: -4, by: -40, out: 8, ey: { look: [0, 0] } },
  wet: { mouth: 'pout', j: 0, gog: 'down', hair: 'limp', near: { h: 92, li: [.34, .3], look: [-.4, .1] }, far: { h: 86, li: [.3, .34], look: [-.4, .1] }, brN: 12, brF: -14, by: 12 },
};
