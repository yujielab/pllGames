import { INK, C, cel, Fig, line, dab, shine, eye, ellipse, tube, soft, at, K } from '../../lib/toon.mjs';
import { P, WHITE, GREY, YEL, PINK, feather, foot, leg, blush, tuft, fry, crumb, frame, skull } from './parts.mjs';
import { cone } from './props.mjs';
export function caught() {
  const F = new Fig({ contour: 3.4, dx: 1.5, dy: 2.2 }), H = frame(-6, -362, 7, 1, -1);
  leg(F, [[-36, -60, 9], [-38, -34, 8], [-34, -20, 9]]); leg(F, [[50, -60, 9], [54, -34, 8], [54, -20, 9]]);
  foot(F, -34, -24, { s: 0.92 }); foot(F, 56, -20, { s: 0.88 });
  { const [t] = H.pts([[-40, -78]]); tuft(F, t[0], t[1], 26, 0.62); }
  // far wing: pointing the blame at somebody else
  feather(F, [[196, -236, 11], [244, -252, 11], [290, -256, 9.5]], { from: 0.5 });
  feather(F, [[196, -250, 9], [208, -274, 9.5], [206, -292, 8]], { black: false });
  feather(F, [[196, -216, 10], [222, -208, 10.5], [214, -190, 8]], { from: 0.6, dot: 2 });
  feather(F, [[184, -206, 10], [202, -192, 10], [190, -178, 7.5]], { from: 0.6, dot: 2 });
  F.part(tube([[64, -216, 26], [110, -180, 22], [156, -194, 20], [196, -230, 21]]).d, { ...GREY });
  const body = C([...H.pts(skull), [-124, -222], [-150, -146], [-132, -74], [-62, -40], [34, -36], [116, -62], [150, -132], [128, -214]]);
  // grey back with rows of feathers, so that we clearly see him from behind
  const mp = [[-190, -258], [-84, -282, 's'], [-40, -262], [4, -250], [48, -262], [84, -286, 's'], [108, -210], [92, -146], [44, -100], [18, -84, 's'], [-24, -96], [-100, -104], [-200, -130]];
  const u = (x, y, r = 19) => line([[x - r, y - 7], [x - r * 0.62, y + 8], [x, y + 13], [x + r * 0.62, y + 8], [x + r, y - 7]], 4.2, { color: P.GS, taper: [0.15, 0.15], peak: 0.5 });
  F.part(body, { ...WHITE, detail: H.g(blush(-58, 58, 24, 18, 0.7)) + dab(C(mp), P.G) + cel(C(mp), { ...GREY, sx: 18, sy: 16, blur: 13, w: 4.6, over: [[-16, -206], [28, -206], [71, -210], [6, -168], [50, -170], [-38, -166], [27, -130], [-15, -128]].map(q => u(...q)).join('') }) });
  // tail fan, square in the middle of his back
  F.part(C([[-2, -102, 's'], [18, -108], [38, -104, 's'], [56, -72], [84, -46, 's'], [78, -30], [58, -34, 's'], [46, -18], [28, -28, 's'], [12, -14], [-4, -27, 's'], [-24, -18], [-32, -34, 's'], [-14, -68]]), { ...WHITE, sx: 9, sy: 11, blur: 6, over: line([[28, -88], [40, -66], [54, -48]], 3.6, { color: '#9DB0CC' }) + line([[18, -86], [20, -64], [18, -44]], 3.6, { color: '#9DB0CC' }) + line([[8, -86], [2, -66], [-8, -48]], 3.6, { color: '#9DB0CC' }) });
  // near wing: hides the loot, badly. The fries stick up in front of the upper arm, the forearm comes round in front of the cone.
  const arm = tube([[-80, -236, 24], [-146, -252, 23], [-210, -226, 22], [-232, -168, 23], [-210, -112, 26]]).d, armO = { ...GREY };
  F.part(arm, armO);
  F.raw(at(-112, -46, -12, 1.36, cone()));
  feather(F, [[-210, -130, 11], [-180, -136, 11.5], [-146, -130, 10]], { from: 0.5, dot: 0.84 });
  feather(F, [[-208, -110, 11], [-174, -111, 11.5], [-138, -104, 10]], { from: 0.5, dot: 0.84 });
  feather(F, [[-200, -90, 11], [-172, -87, 11], [-142, -78, 9.5]], { from: 0.5, dot: 0.84 });
  F.raw(K.clip('M-300-156H-150V-40H-300Z', cel(arm, armO)));
  const o = [];
  o.push(eye(-16, -8, 60, 88, { rot: -3, look: [-0.95, 0.35], lid: 0.45, lidRot: 5, lidColor: P.LID }), eye(42, -10, 52, 82, { rot: 4, look: [-0.95, 0.35], lid: 0.43, lidRot: -7, lidColor: P.LID }));
  o.push(line([[-66, -62], [-34, -78], [6, -56]], 19, { taper: [0.3, 0.5] }), line([[38, -92], [66, -112], [94, -86]], 17, { taper: [0.5, 0.3] }));
  o.push(cel(C([[-46, 48], [-24, 28], [22, 14], [70, 18], [118, 34], [148, 58], [152, 86, 's'], [138, 92, 's'], [118, 84], [84, 88], [40, 78], [4, 84], [-30, 72]]), { ...YEL, over: shine(34, 32, 22, 7, 2, 0.9) }));
  o.push(fry(86, 92, 62, 112, 16, 5));
  o.push(cel(C([[-34, 68, 's'], [-14, 82], [14, 82], [40, 76], [66, 84], [88, 86], [110, 80, 's'], [112, 96], [84, 112], [32, 114], [-14, 100]]), { ...YEL, over: `<ellipse cx="82" cy="101" rx="18" ry="8" transform="rotate(-10 82 101)" fill="${P.COR}"/>` }));
  o.push(line([[-52, 44], [-61, 54], [-54, 70]], 5, { taper: [0.2, 0.2] }));
  F.raw(H.g(o.join('')));
  F.raw(cel(C([[116, -446, 's'], [134, -412], [128, -390], [108, -390], [100, -408]]), { fill: '#8FDCF5', shade: '#2F86D6', glow: '#fff', sx: 5, sy: 5, lx: 4, ly: 4, blur: 3, w: 4.2, over: shine(111, -406, 3.5, 7, 10) }));
  F.raw(fry(-214, -8, 78, 62, 15, 4) + fry(-116, 8, 100, 50, 15, -4));
  return F.toString();
}
