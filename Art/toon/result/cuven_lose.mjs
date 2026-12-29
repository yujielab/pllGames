// Cuven, soaked, on his own burger sign. Drawn facing RIGHT; result.mjs mirrors it for the right side of the picture.
import { INK, C, cel, Fig, line, dab, shine, ellipse, tube, soft, poly, svg, g, at, flipLight } from './toon.mjs';
import { fur, lock, headFig, setFish, FUR_S, FUR_G, PIV, CORAL } from './cuven_head.mjs';
import { NAVY, APR, APR_S, GLV, sleeve } from './cuven_parts.mjs';
import { gl, bootAir, spinSpatula } from './win_parts.mjs';
import { drop, littleFish, burgerSign, floatLine, sunk, starfish } from './props.mjs';
import { gloveOver, fingersPeek, mirrored } from './keel_chef.mjs';
const TR = { fill: '#24477F', shade: '#0E1F40', glow: '#6C93DA', sx: 12, sy: 8, blur: 7, w: 5 };
setFish((F, d = 0) => F.sub(mirrored(A => littleFish(A, 0, 0, 24 + d, .92)), { x: -20, y: -72 - Math.abs(d) * .3 }));
const apr = (o = {}) => ({ fill: APR, shade: APR_S, shadeOp: .62, glow: '#fff', glowOp: .8, sx: 18, sy: 16, blur: 11, w: 5.5, ...o });
// raft: false = only the dog, for any seat (seat at about 0, -180); f = 0 | 1 the two frames
export function cuvenLoseFig({ water = true, raft = true, f = 0 } = {}) {
  const G = new Fig({ contour: 4.5 }), S = new Fig({ contour: 4.5 });
  if (raft) { burgerSign(S); G.sub(S, { y: -52, rot: 2, sx: 1, sy: 1.12 }); }
  let F = new Fig({ contour: 4.5 });
  // soaked tail hangs over the bun into the sea
  if (raft) F.part(C([[-120, -220], [-210, -226], [-286, -196], [-330, -130], [-350, -60], [-362, 96, 'c'], [-332, 30], [-318, 0, 'c'], [-316, 60], [-300, 100, 'c'], [-286, 20], [-276, -20, 'c'], [-262, 20], [-244, 40, 'c'], [-242, -60], [-220, -112], [-160, -130]]), fur({ over: line([[-180, -196], [-262, -176], [-306, -100], [-322, -20]], 9, { color: FUR_G, opacity: .5 }) }));
  // spatula stuck behind him, a starfish has moved in
  spinSpatula(F, -206, -270, -24, 1.02); starfish(F, -318, -520, -10, .8);
  // on a plain seat the tail lies beside him like a wet mop
  if (!raft) F.part(C([[-120, -240], [-196, -236], [-252, -196], [-286, -150 - f * 8], [-316, -126 - f * 22, 'c'], [-286, -118 - f * 6], [-300, -100, 'c'], [-262, -106], [-246, -92], [-226, -108, 'c'], [-196, -104], [-160, -116], [-110, -140]]), fur({ over: line([[-160, -206], [-222, -178], [-270, -138 - f * 8]], 9, { color: FUR_G, opacity: .5 }) }));
  // legs out, toes up
  if (raft) { F.part(tube([[20, -210, 62], [120, -236, 52], [200, -226, 42]]).d, TR); bootAir(F, 316, -252, -72, .84); }
  else { F.part(tube([[20, -210, 62], [104, -234, 52], [160, -224, 42]]).d, TR); bootAir(F, 270, -246, -72 + f * 4, .8); }
  // seat
  F.part(C([[-196, -300], [-222, -230], [-200, -164], [-110, -136], [60, -134], [150, -160], [176, -250]]), TR);
  const body = C([[-20, -500], [80, -504], [150, -440], [180, -350], [172, -250], [120, -190], [0, -178], [-130, -186], [-196, -240], [-204, -320], [-160, -410], [-90, -466]]);
  const st = []; for (let i = 0; i < 8; i++) { const y = -540 + i * 46; st.push(`<path d="M-300 ${y - 20}Q-150 ${y + 26} 0 ${y + 30}T320 ${y - 10}" stroke="${NAVY}" stroke-width="19" fill="none"/>`); }
  F.part(body, { fill: GLV, shade: '#8C97C8', shadeOp: .7, sx: 24, sy: 16, blur: 13, w: 5.5, detail: st.join('') });
  F.part(tube([[-70, -200, 68], [70, -190, 56], [raft ? 180 : 150, -168, 43]]).d, TR); bootAir(F, raft ? 290 : 246, raft ? -176 : -172, -80 - f * 4, raft ? .9 : .86);
  // apron
  F.part(C([[-10, -430, 'c'], [80, -420], [146, -438, 'c'], [164, -340], [160, -240, 'c'], [60, -220], [-90, -236, 'c'], [-70, -330]]), apr({}));
  F.part(C([[-104, -256, 'c'], [40, -236], [166, -256, 'c'], [186, -200], [190, -146, 'c'], [120, -126], [20, -124], [-70, -118], [-150, -130, 'c'], [-136, -196]]), apr({ sx: 12, over: line([[-142, -146], [-66, -134], [20, -140], [110, -142], [182, -160]], 3, { color: '#C9955C', taper: [1, 1] }) + line([[-70, -232], [-90, -194], [-84, -160]], 6, { color: '#C9955C' }) + line([[126, -232], [138, -200], [132, -172]], 6, { color: '#C9955C' }) }));
  F.raw(`<g transform="translate(34 -186) rotate(-2) scale(.72)">` + cel(C([[-68, -52, 'c'], [0, -44], [68, -52, 'c'], [64, 20], [44, 46], [0, 52], [-44, 46], [-64, 20]]), { fill: CORAL, shade: '#C2353A', glow: '#FFB8A6', sx: 9, sy: 9, blur: 6, lx: 6, ly: 6, w: 5.4,
    over: `<path d="M-56 -36Q0 -28 56 -36" fill="none" stroke="#FFD9CC" stroke-width="3" stroke-dasharray="8 6"/><g transform="translate(0 30) scale(.34)" stroke="${INK}" stroke-width="10" stroke-linejoin="round"><path d="M2 -150L70 -46L2 -30L-64 -46Z" fill="#FFFDF6"/><path d="M-134 -92L2 -40L136 -96L82 0H-78Z" fill="#FFFDF6"/></g>` }) + `</g>`);
  // arms folded: far one behind, near one in front with its glove on the far sleeve
  F.part(tube([[178, -330, 36], [110, -292, 36], [-10, -312, 35], [-90, -366, 32]]).d, fur({ sx: 9, sy: 11 }));
  sleeve(F, [[96, -444, 48], [160, -412, 52], [186, -350, 50]]);
  F.part(tube([[-190, -330, 40], [-110, -274, 38], [0, -286, 37], [84, -336, 34]]).d, fur({ sx: 9, sy: 12, over: line([[-150, -314], [-90, -292], [0, -304]], 7, { color: FUR_G, opacity: .4 }) }));
  sleeve(F, [[-96, -452, 54], [-168, -408, 56], [-194, -346, 52]]);
  F.sub(mirrored(A => gloveOver(A, 0, 0)), { x: 92, y: -346 }); F.sub(mirrored(A => fingersPeek(A, 0, 0)), { x: -148, y: -390 });
  // head
  F.sub(new Fig().sub(headFig('wet', f ? { blink: 1, ear: [-5, 6], hat: { y: 6, rot: 3 }, brow: 8, fish: 26 } : {}), { x: -PIV[0], y: -PIV[1] }), { x: 34, y: -476 + f * 9, rot: 2 + f * 2, s: .76 });
  G.sub(F, { y: -58 });
  const drops = (raft ? [[232, -560, 0, .85], [262, -400, 0, .7], [-214, -470, 0, .8], [-170, -760, 14, .75], [214, -760, -14, .75], [396, -90, 0, .6]] : f ? [[236, -470, 0, .85], [258, -330, 0, .65], [-222, -400, 0, .8], [-196, -720, 20, .65], [226, -716, -22, .8]] : [[228, -560, 0, .8], [254, -404, 0, .75], [-216, -480, 0, .75], [-176, -770, 14, .75], [210, -780, -14, .7]]).map(([a, b, ...q]) => drop(a, b - 40, ...q)).join('');
  return (raft ? sunk(8, G) : G) + drops + (water ? at(0, 4, 0, 1, floatLine(900, { seed: 5 })) : '');
}
// where a pile of toppings lies, in the units of the figure (not yet mirrored)
export const loseCrown = f => { const r = (2 + f * 2) * Math.PI / 180, x = 10 * .76, y = (100 + f * 4 - PIV[1]) * .76; return [34 + x * Math.cos(r) - y * Math.sin(r), -476 + f * 9 + x * Math.sin(r) + y * Math.cos(r) - 58, 2 + f * 2 - 2, 322 * .76]; };
export default () => svg(1100, 1150, `<rect width="1100" height="1150" fill="#BFE8EA"/>`, g({ x: 550, y: 1040, sx: -1, sy: 1 }, flipLight(() => cuvenLoseFig())));
