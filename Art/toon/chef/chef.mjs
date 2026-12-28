// The player's chef. World units: chef() about 900 tall, feet on y = 0. chefWindow() from the waist up, origin on the ledge line.
import { INK, C, cel, Fig, line, dab, shine, ellipse, poly, tube, soft, svg, at, uid } from '../../lib/toon.mjs';
import { headFig, chefHead, SKIN, SKIN_S, SKIN_G } from './head.mjs';
import { paintDefs, painted, dry } from '../../lib/paint.mjs';
import { cupHand, ledgeHand, trayHand, bunPlate } from './hands.mjs';
import { fist, spatula, patty, boot, openTube } from './swell_parts.mjs';
export { chefHead };
const NAVY = '#1F3F78', NAVY_S = '#0B1A40', NAVY_G = '#5C86CC', TEE = '#FFFDF6', TEE_S = '#8FA6D6', CREAM = '#FFEFCB', CREAM_S = '#D9A65E', CORAL = '#FF6B57', STR = '#1B3A6B', FOLD = '#C8904C';
const skin = { fill: SKIN, shade: SKIN_S, glow: SKIN_G, sx: 6, sy: 8, blur: 5, w: 5 };
const trouser = { fill: NAVY, shade: NAVY_S, shadeOp: 0.8, glow: NAVY_G, glowOp: 0.6, sx: 9, sy: 8, blur: 7, w: 5 };
const tee = { fill: TEE, shade: TEE_S, sx: 12, sy: 11, blur: 8, w: 5 }, bow = { fill: CREAM, shade: CREAM_S, sx: 5, sy: 6, blur: 4, w: 5 };

function sleeve(F, spine, stripes, r, open) {
  const t = tube(spine, { cap0: 0.8, cap1: 0 });
  F.part(t.d, { ...tee, sx: 7, sy: 8, blur: 6, ink: open ? openTube(t, 7, 0, 1) : undefined, detail: stripes.map(([a, b]) => dab(t.band(a, b, 9), STR)).join('') });
  const e = t.at(1), n = e.tan, p = v => [e.p[0] - n[1] * v + n[0] * (1 - (v / r) ** 2) * 6, e.p[1] + n[0] * v + n[1] * (1 - (v / r) ** 2) * 6];
  F.part(tube([[...p(-r), 9.5], [...p(0), 10.5], [...p(r), 9.5]]).d, { ...tee, sx: 4, sy: 5, blur: 3 });
}
const pocket = (x, y, r, s) => at(x, y, r, s, cel(C([[-46, -44, 's'], [0, -40], [46, -46, 's'], [44, 20], [28, 40], [0, 46], [-30, 40], [-44, 18]]), { fill: CORAL, shade: '#C23A3A', glow: '#FFB49E', sx: 7, sy: 8, blur: 5, w: 5.4 }) +
  line([[-40, -30], [0, -26], [40, -32]], 3.2, { color: '#A82F35' }) + cel(poly([[0, -26], [15, 10], [-15, 10]]), { fill: '#FFFDF6', w: 3.6, detail: dab(poly([[0, -26], [15, 10], [0, 10]]), '#D5DDEE') }) + cel(poly([[-35, -1], [0, 10], [35, -1], [18, 25], [-18, 25]]), { fill: '#FFFDF6', w: 3.6, detail: dab(poly([[35, -1], [0, 10], [0, 25], [18, 25]]), '#D5DDEE') }));
const wrapStripes = (rows, w) => rows.map(([a, b, c]) => `<path d="M${a}Q${b} ${c}" fill="none" stroke="${STR}" stroke-width="${w}"/>`).join('');

// fig turned by rot degrees about the pivot (px, py)
const turn = (F, fig, px, py, rot) => { const a = rot * Math.PI / 180; return F.sub(fig, { x: px - px * Math.cos(a) + py * Math.sin(a), y: py - px * Math.sin(a) - py * Math.cos(a), rot }); };
const at0 = (fig, x, y, rot) => { const G = new Fig({ contour: 0 }); G.sub(fig, { x, y, rot }); return G; };

// ---------------------------------------------------------------- the no-look flip: patty over the shoulder, bun waiting behind her back
export function chef({ trail = true } = {}) {
  const F = new Fig({ contour: 4 }), HS = 0.85, up = () => new Fig({ contour: 4 }), lean = U => turn(F, U, 12, -390, 11);
  // far arm, spatula flung up
  let U = up();
  U.part(tube([[88, -508, 20], [166, -470, 18], [234, -520, 18], [246, -632, 20]]).d, skin);
  sleeve(U, [[76, -512, 27], [114, -490, 30], [150, -474, 30]], [[0.3, 0.52], [0.76, 0.96]], 31);
  U.sub(fist(at(4, -98, -10, 0.95, spatula().toString())), { x: 248, y: -642, rot: 6, s: 0.88 });
  lean(U);
  // leg kicked up behind
  F.part(tube([[-24, -326, 41], [-44, -232, 35], [-116, -184, 30], [-212, -214, 27], [-240, -226, 26]]).d, trouser);
  F.sub(boot(), { x: -329, y: -278, rot: 116, s: 0.8 });
  // standing leg
  F.part(tube([[26, -326, 43], [56, -226, 34], [36, -110, 27]]).d, trouser);
  F.sub(boot(), { x: 32, y: 0, s: 0.84 });
  // seat of the trousers
  F.part(C([[-54, -400], [-88, -340], [-70, -286], [0, -268], [66, -284], [82, -340], [74, -400]]), trouser);
  // apron strings flying
  F.part(tube([[-48, -388, 6], [-96, -360, 8], [-126, -312, 9], [-176, -300, 10]], { cap1: 0 }).d, bow);
  F.part(C([[-46, -390, 's'], [-88, -426], [-128, -412], [-124, -380], [-86, -374]]), { ...bow, over: line([[-54, -391], [-86, -402], [-108, -399]], 3.5, { color: FOLD }) });
  F.part(C([[-46, -388, 's'], [-96, -376], [-116, -342], [-92, -328], [-64, -352]]), { ...bow, over: line([[-54, -382], [-80, -364], [-94, -350]], 3.5, { color: FOLD }) });
  // neck and tee
  U = up();
  U.part(tube([[34, -530, 28], [42, -590, 26]], { cap0: 0, cap1: 0 }).d, skin);
  U.part(C([[8, -562, 's'], [-38, -544], [-60, -500], [-48, -440], [-46, -370], [76, -370], [84, -440], [114, -490], [110, -534], [66, -562, 's'], [36, -548]]), { ...tee, detail: [0, 1, 2, 3, 4].map(i => `<path d="M-90 ${-510 + i * 32}Q30 ${-484 + i * 32} 130 ${-522 + i * 33}" fill="none" stroke="${STR}" stroke-width="15"/>`).join('') });
  U.raw(line([[8, -563], [36, -548], [66, -563]], 11, { color: STR, taper: [0.8, 0.8] }));
  U.raw(cel(tube([[2, -562, 6], [-6, -530, 6.5], [-12, -496, 7]], { cap0: 0, cap1: 0 }).d, { ...bow, w: 4.6 }), cel(tube([[72, -562, 6], [90, -534, 6.5], [94, -498, 7]], { cap0: 0, cap1: 0 }).d, { ...bow, w: 4.6 }));
  const cloth = { fill: CREAM, shade: CREAM_S, glow: '#FFFDF2', glowOp: 0.8, sx: 13, sy: 14, blur: 9, w: 5 };
  U.part(C([[-26, -500, 's'], [36, -486], [106, -506, 's'], [106, -452], [86, -400], [80, -372], [-42, -372], [-38, -440]]), { ...cloth, over: line([[-22, -487], [36, -473], [100, -492]], 3.2, { color: FOLD }) });
  lean(U);
  // apron skirt, swinging back
  F.part(C([[-46, -392], [20, -384], [84, -388], [108, -336], [122, -272], [104, -240, 's'], [50, -238], [-8, -218], [-72, -206], [-136, -226, 's'], [-104, -292], [-66, -346]]), { ...cloth, over:
    line([[-40, -366], [-66, -304], [-108, -238]], 5, { color: FOLD, taper: [0.1, 0.4] }) + line([[86, -376], [98, -322], [98, -262]], 4.5, { color: FOLD, taper: [0.1, 0.4] }) + line([[-22, -268], [-34, -244], [-40, -218]], 4.5, { color: FOLD, taper: [0.1, 0.5] }) });
  F.raw(cel(tube([[-47, -396, 9], [20, -380, 10], [88, -386, 9]], { cap0: 0, cap1: 0 }).d, { ...bow, w: 4.6 }), pocket(28, -306, 1, 0.86));
  // near arm, swung back with the plate
  U = up();
  U.part(tube([[-26, -508, 21], [-86, -432, 19], [-196, -392, 18], [-286, -434, 20]]).d, skin);
  sleeve(U, [[-24, -514, 27], [-52, -474, 31], [-90, -440, 30]], [[0.26, 0.5], [0.76, 0.98]], 31, true);
  U.sub(trayHand(at0(bunPlate(), 0, -90, 6)), { x: -298, y: -446, rot: -25, s: 0.88 });
  lean(U);
  // head
  F.sub(headFig('cocky'), { x: 86, y: -560, rot: -6, s: HS });
  const tr = trail ? line([[372, -918], [270, -1012], [90, -1058], [-110, -1044], [-262, -930]], 15, { color: '#FFFDF6', taper: [0.05, 0.9], peak: 0.95 }) + line([[240, -968], [110, -1014], [-50, -1012]], 4.6, { taper: [0.05, 0.05], peak: 0.6 }) + line([[-360, -872], [-348, -906], [-322, -938]], 4.6, { taper: [0.05, 0.3] }) + line([[-192, -806], [-180, -834], [-182, -864]], 4.6, { taper: [0.05, 0.3] }) : '';
  return tr + F.toString() + at(-286, -836, -22, 0.84, patty().toString()) + drop(-346, -742, 24, 0.9) + drop(-262, -752, -8, 1.1) + drop(-196, -890, 60, 0.8);
}

// ---------------------------------------------------------------- leaning out of the order window, all ears
export function chefWindow() {
  const S = 0.8, HS = 0.85, H = { x: 106, y: -208, rot: 7 }, ha = H.rot * Math.PI / 180;
  const toHead = ([x, y, w]) => { const dx = x - H.x, dy = y - H.y; return [(dx * Math.cos(ha) + dy * Math.sin(ha)) / HS, (-dx * Math.sin(ha) + dy * Math.cos(ha)) / HS, w / HS]; };
  const F = new Fig({ contour: 4 }), T = new Fig({ contour: 4 }), lean = U => turn(F, U, 0, 30, 10);
  // far arm, propped on the ledge
  F.part(tube([[136, -146, 20], [206, -146, 18], [250, -106, 18], [248, -50, 20]]).d, skin);
  let U = new Fig({ contour: 4 });
  sleeve(U, [[104, -166, 27], [136, -166, 30], [172, -162, 30]], [[0.3, 0.52], [0.76, 0.96]], 31);
  // neck, tee
  U.part(tube([[44, -170, 28], [54, -240, 26]], { cap0: 0, cap1: 0 }).d, skin);
  U.part(C([[18, -212, 's'], [-34, -196], [-66, -150], [-66, -80], [-84, 60], [94, 60], [96, -60], [136, -120], [136, -172], [82, -208, 's'], [48, -196]]), { ...tee, detail: [0, 1, 2, 3, 4, 5, 6].map(i => `<path d="M-130 ${-150 + i * 33}Q30 ${-128 + i * 33} 160 ${-184 + i * 38}" fill="none" stroke="${STR}" stroke-width="15"/>`).join('') });
  U.raw(line([[18, -213], [48, -196], [82, -209]], 11, { color: STR, taper: [0.8, 0.8] }));
  // apron
  U.raw(cel(tube([[10, -211, 6], [-6, -180, 6.5], [-18, -138, 7]], { cap0: 0, cap1: 0 }).d, { ...bow, w: 4.6 }), cel(tube([[90, -208, 6], [106, -180, 6.5], [104, -140, 7]], { cap0: 0, cap1: 0 }).d, { ...bow, w: 4.6 }));
  U.part(C([[-34, -140, 's'], [36, -126], [116, -150, 's'], [112, -96], [98, -50], [110, 80], [-80, 80], [-58, -40], [-48, -90]]), { fill: CREAM, shade: CREAM_S, glow: '#FFFDF2', glowOp: 0.8, sx: 13, sy: 14, blur: 9, w: 5, over: line([[-30, -127], [36, -113], [110, -136]], 3.2, { color: FOLD }) + line([[84, -70], [88, -40], [84, 0]], 4.5, { color: FOLD, taper: [0.1, 0.3] }) });
  U.raw(pocket(24, -46, -4, 0.84));
  lean(U);
  // near arm up to the ear: over the hair, behind the ear, so it lives inside the head
  const A = new Fig({ contour: 4 }), wr = [-206, -72];
  A.part(tube([...[[0, -166, 21], [-66, -112, 20], [-134, -128, 19]].map(toHead), [wr[0] - 10, wr[1] + 12, 23]]).d, { ...skin, w: 6 });
  A.sub(cupHand(), { x: wr[0], y: wr[1], rot: 13, s: 1 });
  F.sub(headFig('listen', { mid: A }), { ...H, s: HS });
  sleeve(F, [[4, -172, 27], [-32, -146, 31], [-68, -120, 30]], [[0.26, 0.5], [0.76, 0.98]], 31, true);
  T.sub(ledgeHand(), { x: 238, y: 0, s: 0.9 });
  const id = uid('w');
  return `<g transform="translate(-40 0) scale(${S})"><clipPath id="${id}"><path d="M-900-1200H900V0H-900Z"/></clipPath><g clip-path="url(#${id})">${F}</g>${T}</g>`;
}

const shadow = `<g transform="translate(90 4)">${soft(`<ellipse cx="0" cy="0" rx="150" ry="17" fill="#17607A" opacity=".5"/>`, 8)}</g>`;
export function ledge(x0, x1, y) {   // simple painted ledge for the sheet, no ink: top board, moulding, two brackets
  const board = (a, b, t, h, sl, o) => painted(`M${a} ${t + 1}L${(a + b) / 2} ${t - 1}L${b} ${t + 2}L${b - sl} ${t + h}L${(a + b) / 2} ${t + h + 1}L${a + sl} ${t + h - 1}Z`, o);
  const br = x => painted(`M${x - 17} ${y + 50}H${x + 17}V${y + 92}Q${x + 14} ${y + 122} ${x} ${y + 126}Q${x - 14} ${y + 122} ${x - 17} ${y + 92}Z`, { hi: '#D39A66', mid: '#B9794A', lo: '#7F4B32', n: 14, len: 40, w: 14, dir: 90, seed: x });
  return br(x0 + 90) + br(x1 - 90) + board(x0 + 10, x1 - 10, y + 22, 40, 3, { hi: '#D9A06C', mid: '#C98B5A', lo: '#8E5636', n: 46, len: 130, w: 12, seed: 5 }) + board(x0 + 12, x1 - 12, y + 22, 9, 0, { hi: '#8E5636', mid: '#84502F', lo: '#6E3F2A', n: 8, len: 90, w: 6, seed: 6 }) +
    board(x0, x1, y - 14, 38, 3, { hi: '#FBDCAC', mid: '#E9BB84', lo: '#CF955F', n: 60, len: 150, w: 11, seed: 9 }) + dry([[x0 + 20, y + 6], [(x0 + x1) / 2, y + 9], [x1 - 20, y + 5]], 12, '#B9794A', { op: 0.35, seed: 3 }) +
    soft(`<ellipse cx="${(x0 + x1) / 2 - 36}" cy="${y + 2}" rx="92" ry="7" fill="#7A4630" opacity=".55"/><ellipse cx="${(x0 + x1) / 2 + 144}" cy="${y + 10}" rx="66" ry="12" fill="#7A4630" opacity=".5"/>`, 5);
}
const drop = (x, y, r, s) => at(x, y, r, s, cel(C([[0, -15, 's'], [8, 0], [5, 10], [-5, 10], [-8, 0]]), { fill: '#F7A94A', shade: '#B4541E', sx: 3, sy: 4, blur: 2, w: 4.4, over: shine(-3, 2, 2, 3.4) }));
export default svg(1700, 1200, paintDefs(), `<rect width="1700" height="1200" fill="#C4ECEA"/>`,
  at(440, 1140, 0, 0.98, shadow + chef()),
  ledge(970, 1640, 572), `<g transform="translate(1300 572)">${chefWindow()}</g>`,
  at(995, 1095, -4, 0.8, chefHead('happy')), at(1280, 1150, 3, 0.8, chefHead('focused')), at(1570, 1095, -2, 0.8, chefHead('oops')));
