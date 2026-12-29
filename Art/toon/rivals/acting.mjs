// Cuven and Captain Keel in their shop windows, drawn frame by frame. Same coordinates as windowChef(): origin on the sill, middle; nothing of the body is drawn below y = 0.
//   act(who, pose, frame)   pose 'cook' (4 frames) | 'gloat' 2 | 'soaked' 2 | 'cheer' 2 | 'ouch' 1 | 'serve' 1 | 'blink' 1 (first frame of 'cook' with the eyes shut)
//                           'start' 1 (somebody has poked him) | 'fist' 2 (you just wait!)
//   spill(who, frame)       the part of the flood that runs over the front of the sill (belongs to 'soaked')
//   portFace(who, mood)     bust in the brass porthole of the duel bar (ring 102 wide), origin = middle of the ring; { blink: true } with the eyes shut
import { INK, C, cel, Fig, line, dab, ellipse, poly, tube, soft, uid, at, put, bold } from './ink.mjs';
import { torso, arm, head, held, swish, HS, U, portrait } from './chefs.mjs';
import { fist, pump, clench, openHand, pointOut, sillHand, plateHand } from './hands.mjs';
import { spatula, spatulaToss, ladle, ladleToss, patty, drop, juice, sea, handBell, star } from './props.mjs';
import { burger } from '../result/food_burger.mjs';
import { lines as cream } from '../keel/window.mjs';
export const FRAMES = { cook: 4, gloat: 2, soaked: 2, cheer: 2, ouch: 1, serve: 1, blink: 1, start: 1, fist: 2 };

// One frame: everything for Cuven, who faces right; mirrored positions for Keel, who faces left.
//   body [x, y, turn]; far / near = arm from the shoulder to the wrist; hand: [kind, turn, scale, flip]; head { x, y, rot, s, mood, act }; front = hand drawn over everything; fx
const lines = l => swish(l);
const COOK = [
  { body: [0, 3], far: [[56, -88], [84, -44], [106, -46], [96, -72]], hand: ['toss', 5], p: [136, -198, 5, 1.1, .84], hd: { y: 7, rot: -7, act: { look: [.62, .5], ear: [-3, 3], hat: { y: 3 } }, k: { look: [-.75, .75], lids: [[.3, .3], [.42, .4]], ear: [4, -3], wsk: -8, hat: { y: 4 }, brow: [5, 0] } } },
  { body: [0, -2], far: [[56, -88], [92, -58], [112, -76], [94, -108]], hand: ['toss', -12], p: [108, -262, -34, .92, 1.12], drips: 1, hd: { y: 0, rot: -3, act: { look: [.8, -.35], ear: [9, -8], hat: { y: 2, rot: -2 }, brow: [-6, -4] }, k: { look: [-.85, -.3], lids: [[.1, .1], [.2, .16]], ear: [-6, 6], wsk: 10, brow: [-6, 4] } } },
  { body: [0, -4], far: [[56, -88], [90, -48], [112, -58], [98, -88]], hand: ['toss', -2], p: [122, -284, 28, 1, .78], hd: { y: -6, rot: 1, act: { look: [.66, -.95], ear: [16, -12], hat: { y: -9, rot: 3 }, brow: [-12, -6], mouth: 'happy', chin: 0 }, k: { look: [-.75, -1], lids: [[.04, .04], [.08, .06]], ear: [-10, 9], wsk: 16, brow: [-13, 6], hat: { y: -8, rot: 3 }, mouth: 'happy', chin: 8 } } },
  { body: [0, 0], far: [[56, -88], [88, -44], [114, -50], [98, -80]], hand: ['toss', 2], p: [132, -242, 12, .95, 1], fall: 1, hd: { y: 1, rot: -4, act: { look: [.78, -.3], ear: [5, -3], hat: { y: -3, rot: 1 } }, k: { look: [-.9, -.2], lids: [[.14, .16], [.26, .22]], ear: [-2, 3], wsk: 4, brow: [-3, 2] } } }];
const BLINK = { ...COOK[0], hd: { ...COOK[0].hd, act: { ...COOK[0].hd.act, eyes: { shut: 2 } }, k: { ...COOK[0].hd.k, blink: true } } };
function chef(F, T, who, f, i) {
  const cu = who === 'cuven', d = cu ? 1 : -1, [bx = 0, by = 0, br = 0] = f.body || [], m = p => p.map(([x, y], j) => j ? [x * d, y] : [x * d + bx * d, y + by]), un = p => m(p).map(([x, y]) => [x - bx * d, y - by]);
  if (f.far) arm(F, who, m(f.far));
  const front = f.front ? [f.front] : [];
  F.sub(torso(who, G => [...front, f.near].forEach(p => p && arm(G, who, un(p)))), { x: bx * d, y: by, rot: br * d });
  const h = f.hd, a = cu ? h.act : { ...h.act, ...(h.k || {}) }; if (!cu && h.act?.ear && !h.k?.ear) a.ear = h.act.ear.map(v => -v);
  head(F, who, h.mood || f.mood || 'cook', { x: (h.x ?? (cu ? -30 : -34)) * d, y: (h.y || 0) + by, rot: (h.rot || 0) * d, s: HS[who] * (h.s || 1), act: a });
}
export function act(who = 'cuven', pose = 'cook', i = 0, { water = 330 } = {}) {
  return bold(U, () => {
    const F = new Fig(), T = new Fig(), cu = who === 'cuven', d = cu ? 1 : -1, tool = cu ? spatula : ladle, id = uid('w'), lines = l => cu ? swish(l) : cream(l, 2.3); let fx = '', over = '';      // Keel's shop is dark inside: cream lines with an ink edge
    const hand = (G, fn, [x, y], rot = 0, s = .56, flip = 0) => put(G, U, fn, { x: x * d, y, rot: rot * d, s, flip: flip ? flip * d : 1 });
    const P = p => p.map(([x, y]) => [x * d, y]);
    if (pose === 'cook' || pose === 'blink') {
      const f = pose === 'blink' ? BLINK : COOK[i], w = f.far[3];
      chef(F, T, who, { ...f, near: cu ? [[-46, -90], [-98, -94 + f.body[1]], [-132, -72], [-122, -50]] : [[-50, -90], [-104, -88], [-136, -50], [-108, -24]] }, i);
      const [px, py, pr, sx, sy] = f.p, X = cu ? px : px + 2;
      F.sub(bold(U / .5, patty), { x: X * d, y: py, rot: pr * d, sx: .5 * sx, sy: .5 * sy });
      put(F, U, () => fist(held(cu ? spatulaToss : ladleToss, -62, 0, .94)), { x: w[0] * d - 2 * d, y: w[1] + 3, rot: f.hand[1] * d, s: .56 });
      if (cu) hand(T, sillHand, [-114, -4], 0, .62, -1); else hand(F, pump, [-112, -24 + f.body[1]], 78, .56);
      const Y = X * d;
      fx = bold(U, () => i === 1 ? juice(Y - 16, py + 42, 8, .8) + juice(Y + 14, py + 50, -6, .95) + lines([[[Y - 47, py + 30], [Y - 50, py + 12], [Y - 45, py - 6]], [[Y + 48, py + 34], [Y + 52, py + 16], [Y + 47, py - 2]]]) :
        i === 2 ? juice(Y - 30, py + 34, 22, .75) + juice(Y + 24, py + 36, -20, .7) + lines([[[Y - 54, py - 8], [Y - 46, py - 26], [Y - 28, py - 36]], [[Y + 54, py + 12], [Y + 46, py + 27], [Y + 32, py + 35]]]) :
          i === 3 ? lines([[[Y - 24, py - 36], [Y - 26, py - 48], [Y - 23, py - 62]], [[Y + 6, py - 38], [Y + 7, py - 54], [Y + 4, py - 70]], [[Y + 32, py - 30], [Y + 35, py - 42], [Y + 33, py - 54]]]) :
            lines([[[Y - 50, py + 14], [Y - 58, py + 8], [Y - 62, py - 2]], [[Y + 50, py + 12], [Y + 58, py + 5], [Y + 62, py - 5]]]));
    } else if (pose === 'gloat') {
      // HA (head thrown back, finger stabs at you) - ha (doubled up, hand comes down on the sill)
      const f = [{ body: [-2, -5, -2], front: [[44, -86], [84, -114], [114, -118], [128, -92]], near: [[-46, -84], [-98, -98], [-140, -86], [-132, -62]], hd: { x: -26, y: 14, rot: -15, s: 1.12, act: { ear: [-14, -6], hat: { y: -6, rot: -3 }, eyes: { under: .16 } }, k: { ear: [8, -6], wsk: 14, hat: { y: -8, rot: 4 }, brow: [-6, 4] } } },
        { body: [2, 4, 2], front: [[44, -86], [80, -110], [106, -112], [116, -84]], near: [[-46, -84], [-100, -94], [-138, -70], [-122, -46]], hd: { x: -16, y: 32, rot: -3, s: 1.12, act: { eyes: { shut: 1 }, chin: 40, mouth: 'happy', ear: [10, 8], hat: { y: 3, rot: 2 }, brow: [4, -14] }, k: { shut: 1, chin: 26, ear: [-6, 6], wsk: -4, hat: { y: 3, rot: -2 }, brow: [2, 12] } } }][i];
      chef(F, T, who, { ...f, mood: 'gloat' }, i);
      const e = f.front[3], n = f.near[3];
      hand(T, sillHand, i ? [-114, -4] : [-130, -52], i ? 0 : -24, .62, -1);
      hand(T, pointOut, [e[0] - 2, e[1] + 3], i ? 28 : 21, i ? .5 : .56, 1);
      fx = bold(U, () => lines(i ? [P([[-160, -34], [-169, -44], [-172, -56]]), P([[-162, -16], [-174, -20], [-184, -28]]), P([[-68, -30], [-62, -36], [-60, -44]])] : [P([[-164, -76], [-170, -92], [-168, -110]]), P([[180, -92], [198, -84], [212, -72]])]));
    } else if (pose === 'soaked') {
      const f = [{ body: [0, 0, 1], far: [[56, -96], [112, -84], [128, -112]], near: [[-46, -96], [-104, -80], [-140, -110], [-126, -148]], hd: { x: 4, y: -18, rot: 6, act: { ear: [8, -6], fish: -14, snork: -5 }, k: { ear: [-4, 6], wsk: 9, fish: 12, snork: 5 } } },
        { body: [0, -4, -1], far: [[56, -96], [114, -88], [140, -112], [130, -146]], near: [[-46, -96], [-106, -76], [-144, -94], [-142, -124]], hd: { x: -2, y: -22, rot: -5, act: { ear: [-10, 8], fish: 16, snork: 7, mouth: 'grit', chin: -4, look: [.15, .05], brow: [7, 3], hat: { y: -5 } }, k: { ear: [8, -8], wsk: -9, fish: -14, snork: -7, mouth: 'grit', chin: 4, look: [-.2, .1], brow: [7, -3], hat: { y: -5 } } } }][i];
      chef(F, T, who, { ...f, mood: 'soaked' }, i);
      const a = f.far.at(-1), b = f.near.at(-1);
      hand(F, clench, [a[0], a[1] + 1], i ? 6 : 14, .58); hand(F, () => fist(held(tool, -62, 0, .94)), [b[0], b[1] + 2], i ? -6 : -12, .56, -1);
      const g = drop;
      over = sea(water, { seed: cu ? 2 : 0, bob: i ? 1 : -.4 });
      fx = bold(U, () => (i ? lines([P([[170, -182], [178, -200], [176, -220]])]) + g(108 * d, -218, 8 * d, .55) + g(-104 * d, -150, -10 * d, .5) + g(-172 * d, -178, -26 * d, .62) + g(166 * d, -128, 30 * d, .5) :
        lines([P([[-174, -200], [-183, -218], [-181, -240]]), P([[-187, -192], [-198, -214], [-196, -242]])]) + g(-98 * d, -122, 0, .55) + g(152 * d, -186, 30 * d, .6) + g(120 * d, -206, 14 * d, .42) + g(-170 * d, -152, -30 * d, .5)));
    } else if (pose === 'cheer') {
      const f = [{ body: [0, 5], far: [[56, -92], [108, -72], [142, -98], [136, -136]], near: [[-46, -90], [-102, -72], [-142, -98], [-134, -136]], hd: { x: 2, y: 0, rot: 4, act: { ear: [-8, 6], hat: { y: 4 }, mouth: 'happy', chin: 6, brow: [4, 0] }, k: { ear: [5, -5], wsk: -8, hat: { y: 5 }, mouth: 'happy', chin: 10, brow: [4, 0] } } },
        { body: [0, -9], far: [[56, -92], [106, -98], [136, -136], [128, -178]], near: [[-46, -90], [-100, -100], [-142, -138], [-138, -180]], hd: { x: -4, y: -10, rot: -9, act: { ear: [20, -20], hat: { y: -16, rot: -5 }, brow: [-8, -4] }, k: { ear: [-12, 12], wsk: 16, hat: { y: -12, rot: 5 }, brow: [-8, 4] } } }][i];
      chef(F, T, who, { ...f, mood: 'cheer' }, i);
      const a = f.far.at(-1), b = f.near.at(-1);
      hand(F, cu ? clench : openHand, [a[0], a[1] - 1], i ? 12 : -4, cu ? .6 : .56, cu ? 1 : -1);
      hand(F, () => fist(held(tool, -62, 0, .94)), [b[0], b[1] + 2], i ? -13 : 2, .56, -1);
      fx = i ? bold(U, () => lines([P([[-164, -140], [-172, -122], [-172, -102]]), P([[164, -142], [172, -124], [172, -104]]), P([[-150, -128], [-155, -116], [-154, -100]]), P([[150, -130], [155, -118], [154, -102]])])) : '';
    } else if (pose === 'ouch') {
      chef(F, T, who, { mood: 'ouch', body: [-6, 4, -4], far: [[56, -92], [106, -66], [146, -86], [150, -128]], near: [[-46, -90], [-94, -56], [-138, -62], [-160, -98]],
        hd: { x: -10, y: 14, rot: -13, act: { ear: [8, -14], hat: { x: 20, y: -34, rot: 14 }, noLines: 1 }, k: { ear: [6, -4], wsk: 12, hat: { x: -14, y: -46, rot: -17 } } } }, 0);
      hand(F, openHand, [150, -128], 10, .54, -1); hand(F, openHand, [-161, -98], -26, .54, 1);
      put(F, U, tool, { x: -142 * d, y: -262, rot: -58 * d, s: .5 });
      const S = [[-66, -318, 13, -14], [100, -300, 15, 12], [150, -252, 11, 24]];
      fx = bold(U, () => S.map(([x, y, r, q]) => star(x * d, y + (cu ? 0 : -8), r, q * d)).join('') + lines([P([[-176, -230], [-182, -244], [-180, -260]]), P([[-100, -266], [-94, -280], [-98, -292]]), P([[176, -176], [186, -186], [190, -200]]), P([[-178, -170], [-188, -180], [-190, -194]])]));
    } else if (pose === 'start') {
      // straight up as if he had sat on a crab: eyes like plates, the hat stays in the air a little longer than he does
      chef(F, T, who, { mood: 'panic', body: [0, -14, 1], far: [[56, -104], [106, -92], [144, -122], [140, -170]], near: [[-46, -102], [-100, -88], [-140, -114], [-140, -162]],
        hd: { x: 2, y: -22, rot: 3, act: { ear: [24, -22], hat: { y: -36, rot: 9 } }, k: { ear: [-12, 12], wsk: 20, hat: { y: -30, rot: -9 } } } }, 0);
      hand(F, openHand, [140, -171], 14, .54, -1); hand(F, openHand, [-141, -163], -12, .54, 1);
      fx = bold(U, () => lines([P([[-196, -190], [-208, -204], [-214, -222]]), P([[194, -200], [206, -214], [210, -232]]), P([[-176, -236], [-184, -254], [-184, -272]]), P([[178, -244], [186, -262], [186, -280]])]));
    } else if (pose === 'fist') {
      // leans out over the sill and shows whoever it was his fist
      const f = [{ body: [8, -3, 3], front: [[48, -94], [104, -96], [136, -128], [124, -170]], hd: { x: -6, y: 4, rot: 6, act: { ear: [8, -6], hat: { y: 1 } }, k: { ear: [-6, 6], wsk: 10, hat: { y: 0 } } } },
        { body: [10, 3, 5], front: [[48, -90], [106, -78], [144, -98], [136, -136]], hd: { x: 0, y: 13, rot: 10, act: { ear: [-8, 8], chin: 4, hat: { y: 4, rot: 2 }, brow: [5, 4] }, k: { ear: [6, -6], wsk: -9, chin: 6, hat: { y: 5, rot: -2 }, brow: [5, -4] } } }][i];
      chef(F, T, who, { ...f, near: [[-46, -88], [-100, -98], [-138, -74], [-126, -48]], mood: 'angry' }, i);
      const e = f.front[3];
      hand(T, sillHand, [-116, -4], 0, .62, -1); hand(T, clench, [e[0], e[1] + 1], i ? 20 : 2, .62);
      fx = bold(U, () => lines(i ? [P([[186, -150], [194, -166], [194, -184]]), P([[92, -168], [86, -182], [88, -196]])] : [P([[176, -200], [186, -216], [186, -236]]), P([[190, -180], [204, -194], [208, -212]]), P([[76, -196], [70, -212], [72, -226]])]));
    } else {
      chef(F, T, who, { mood: 'happy', body: [0, -2, 1], far: [[56, -92], [108, -72], [146, -104], [136, -152]], near: [[-46, -90], [-100, -72], [-138, -84], [-134, -112]],
        hd: { x: -6, y: -8, rot: -7, act: { look: [-.1, .05], ear: [6, -8], hat: { y: -5 }, brow: [-4, 0] }, k: { look: [.1, .05], ear: [-6, 6], wsk: 8, hat: { y: -4 } } } }, 0);
      hand(F, () => fist(bold(U / .56, () => at(4, -62, -10, .96, handBell({ swing: -26 }).toString()))), [136, -153], -26, .56, 1);
      hand(F, () => plateHand(at(0, 0, 0, 1, (d < 0 ? '<g transform="scale(-1 1)">' : '<g>') + burger(188) + '</g>')), [-134, -108], -4, .56, 1);
      fx = bold(U, () => lines([P([[204, -164], [217, -152], [222, -134]]), P([[206, -186], [224, -178], [236, -160]]), P([[148, -58], [160, -50], [174, -52]])]));
    }
    return `<g><clipPath id="${id}"><path d="M-600-900H600V0H-600Z"/></clipPath><g clip-path="url(#${id})">${fx}${F}${over}${T}</g></g>`;
  });
}
export function spill(who = 'cuven', i = 0, { water = 330 } = {}) { const id = uid('w'); return bold(U, () => `<clipPath id="${id}"><path d="M-600-9H600V300H-600Z"/></clipPath><g clip-path="url(#${id})">${sea(water, { seed: who === 'cuven' ? 2 : 0, bob: i ? 1 : -.4 })}</g>`); }

// ---------- the four faces of the duel bar ----------
const FACE = { cuven: { calm: ['calm', {}], happy: ['happy', {}], panic: ['panic', {}], wet: ['wet', { fish: 0, ear: [0, 0] }], tease: ['tease', {}], poked: ['poked', {}] }, keel: { calm: ['calm', {}], happy: ['cheer', {}], panic: ['panic', { noDrops: 1 }], wet: ['wet', { fish: 0 }] } };
export function portFace(who = 'cuven', mood = 'calm', { r = 42.5, s = .43, blink = false } = {}) {
  const [md, more] = FACE[who][mood], a = blink ? { ...more, blink: 1 } : more, cy = -17, cx = Math.sqrt(r * r - cy * cy), id = uid('pf'), wet = mood === 'wet';
  let w = ''; if (wet) { const T = [[-50, 12], [-30, 8], [-12, 14], [8, 8], [28, 14], [50, 9]], b = C(T, false) + 'V60H-50Z', F = [-40, -29, -17, -5, 7, 19, 31, 41];
    w = `<clipPath id="${id}b"><circle r="${r}"/></clipPath><g clip-path="url(#${id}b)"><path d="${b}" fill="#2FB3CB" opacity=".9"/><path d="${C([[-50, 30], [-20, 25], [10, 31], [50, 26]], false)}" fill="none" stroke="#A7ECEC" stroke-width="3" opacity=".8"/>` + F.map((x, i) => `<circle cx="${x}" cy="${10.5 + (i % 2 ? 2.5 : -1)}" r="${6.4 - (i % 3)}" fill="#FFFDF6"/>`).join('') + `<path d="${C(T.map(([x, y]) => [x, y + 6.5]), false)}" fill="none" stroke="#fff" stroke-width="3"/></g>`; }
  // ears hang or stand out over the ring: Cuven's near ear in front, Keel's two behind the head
  const cu = who === 'cuven', ear = at(0, wet ? 2 : 0, 0, s, portrait(who, md, { ink: 1.35, act: { ...a, only: 1 }, bare: 1 }));
  return (cu ? '' : ear) + `<clipPath id="${id}"><path d="M-90-120H90V${cy}H${cx}A${r} ${r} 0 1 1 ${-cx} ${cy}H-90Z"/></clipPath><g clip-path="url(#${id})">${at(0, wet ? 2 : 0, 0, s, portrait(who, md, { ink: 1.35, act: a }))}</g>` + w + (cu ? ear : '');
}
