// Character choice: four film posters nailed to the harbour wall. 1536 x 1080 frame, wall drawn from -407 to 1943.
import * as B from './paint.mjs';
import { svg, at, Fig, C, cel, line, dab, soft, shine, text, ellipse, rrect, rng, poly, mix, INK, tube } from '../../lib/toon.mjs';
import { cuven } from '../../toon/cuven_chase/cuven.mjs'; import { keel } from '../../toon/keel/keel.mjs'; import { granny } from '../../toon/granny/granny.mjs'; import { chef } from '../../toon/chef/chef.mjs';
import { board as sign, tag } from '../title/signpost.mjs';
const { P, fx, glow, mul, blur, surf, dry, box, board } = B, R = B.R;
function wall() {
  const r = rng(31); let o = P('M-420,-10H1960V1090H-420Z', '#7C97B0'), y = -20, k = 0;
  while (y < 1090) { const h = R(r, 84, 104); let x = -440 + R(r, -200, 0); while (x < 1960) { const l = R(r, 520, 900); o += surf(board([[x + 2, y + 2], [x + l - 2, y + 1], [x + l - 2, y + h - 3], [x + 2, y + h - 2]], r, { j: 1.5, amp: 1.6, step: 80 }), ['#8CC4E6', '#6FAFDA', '#5698CB', '#3F7DB3'], { n: 30, len: 190, w: 13, wob: 2, base: .06 + r() * .16, ax: .06, ay: .5, vary: .32, hi: .4, lo: .42, seed: 60 + k, ew: 4 });
      if (r() < .5) { const u = x + R(r, 60, l - 160), v = y + R(r, 18, h - 22); o += dry([[u, v], [u + 70, v + 2], [u + R(r, 120, 260), v]], 20, '#DDEFF6', { op: .4, b: 5, gap: .8, seed: k }); }
      for (const q of [x + 16, x + l - 16]) o += P(B.dab(q, y + h * .3, 7, 5, r), '#2F628F', .75) + P(B.dab(q, y + h * .72, 7, 5, r), '#2F628F', .75); x += l; k++; }
    y += h; }
  return o;
}
const W = 322, H = 716;
// poster: origin top left of the paper
function poster({ x, y, rot, s = 1, sky, ray, name, sub, lines, who, picked, band, nf = 'HuangYou' }) {
  const r = rng(Math.round(x)), j = () => (r() - .5) * 3, a = 15, iw = W - 2 * a, ih = 520;
  const paper = C([[j(), j(), 'c'], [W * .4, j()], [W + j(), j(), 'c'], [W + 1, H * .5], [W + j(), H + j(), 'c'], [W * .55, H + j()], [26, H, 'c'], [2, H - 22, 'c'], [-1, H * .5]]);
  const inner = rrect(a, a, iw, ih, 3); let rays = ''; for (let i = 0; i < 14; i++) { const q0 = i / 14 * 2 * Math.PI, q1 = q0 + Math.PI / 14, cx = W / 2, cy = 330; rays += `<path d="M${cx},${cy}L${cx + Math.cos(q0) * 900},${cy + Math.sin(q0) * 900}L${cx + Math.cos(q1) * 900},${cy + Math.sin(q1) * 900}Z" fill="${ray}"/>`; }
  const id = `po${Math.round(x)}`;
  const body = soft(`<path d="${paper}" transform="translate(8 14)" fill="#17355E" opacity=".42"/>`, 9) + (picked ? soft(`<path d="${paper}" fill="#FFE98A" stroke="#FFE98A" stroke-width="34" stroke-linejoin="round"/>`, 12) : '') +
    cel(paper, { fill: '#FFF6E0', shade: '#D9B98A', shadeOp: .5, sx: 6, sy: 8, blur: 8, w: 4.6 }) +
    `<clipPath id="${id}"><path d="${inner}"/></clipPath><g clip-path="url(#${id})"><rect x="0" y="0" width="${W}" height="${H}" fill="${sky}"/>${rays}${glow(W / 2, 250, 260, 240, '#FFFBE6', .75)}${B.paper(0, 0, W, ih + a, 1)}</g>` +
    `<clipPath id="${id}b"><path d="M${a},${-90}H${W - a}V${ih + a}H${a}Z"/></clipPath><g clip-path="url(#${id}b)">${who}</g>` +
    `<path d="${inner}" fill="none" stroke="${INK}" stroke-width="4"/>` +
    cel(C([[a - 7, 470, 'c'], [W / 2, 463], [W - a + 7, 470, 'c'], [W - a + 5, 556, 'c'], [W / 2, 550], [a - 5, 556, 'c']]), { fill: band[0], shade: band[1], glow: band[2], glowOp: .7, sx: 6, sy: 8, lx: 5, ly: 6, blur: 6, w: 4.8 }) +
    text(name, W / 2 + 3, 535, { size: 66, fill: band[1], font: nf }) + text(name, W / 2, 531, { size: 66, fill: '#FFFBEF', font: nf }) +
    text(sub, W / 2, 603, { size: 34, fill: band[1] }) + lines.map((t, i) => text(t, W / 2, 649 + i * 38, { size: 30, fill: '#4A3A44' })).join('') +
    [[26, 20], [W - 26, 18]].map(([u, v]) => cel(ellipse(u, v, 10, 9.500), { fill: '#FFC93C', shade: '#C26A17', glow: '#FFF2B0', sx: 3, sy: 4, blur: 2, w: 3.4 }) + shine(u - 3, v - 3.5, 3, 2)).join('');
  return `<g transform="translate(${x} ${y}) rotate(${rot} ${W / 2} 20) translate(${W / 2} ${H / 2}) scale(${s}) translate(${-W / 2} ${-H / 2})">${body}</g>`;
}
const stamp = (x, y, label, col, rot) => at(x, y, rot, 1, `<g opacity=".93"><rect x="-104" y="-37" width="208" height="74" rx="14" fill="#FFF6E0" opacity=".94"/><rect x="-104" y="-37" width="208" height="74" rx="14" fill="none" stroke="${col}" stroke-width="7"/><rect x="-94" y="-27" width="188" height="54" rx="8" fill="none" stroke="${col}" stroke-width="3"/>${text(label, 0, 17, { size: 47, fill: col })}</g>`);
export default () => svg(1536, 1080, B.defs(), fx('e1', wall()), glow(300, 60, 1000, 700, '#FFF6D8', .4), mul(glow(1500, 1100, 900, 500, '#8A8FC4', .5)), B.paper(-407, 0, 2350, 1080),
  poster({ x: 392, y: 186, rot: 1.6, sky: '#FFB28C', ray: '#FF8B6B', name: '小满', sub: '见习厨师', lines: ['第一天上班，', '已经升职三次'], band: ['#FF6B57', '#9E2A4A', '#FFB49A'], who: at(124, 645, 0, .61, chef({ trail: false })) }),
  poster({ x: 730, y: 178, rot: -1.4, sky: '#8FE0DC', ray: '#55C9CB', name: '橘船长', sub: '船猫', lines: ['给过的最高分：', '7 分，给他自己'], band: ['#2F86D6', '#173F86', '#8FD0FF'], who: at(112, 694, 0, .67, keel()) }),
  poster({ x: 1066, y: 188, rot: 1.2, sky: '#FFE08A', ray: '#FFC94F', name: '浪花婆婆', sub: '74 岁冲浪手', lines: ['每天第一道浪', '都是她的'], band: ['#16A5A8', '#0B5A66', '#8CEBE2'], who: at(226, 662, 0, .74, granny()) }),
  poster({ x: 42, y: 180, rot: -1.8, s: 1.05, picked: true, sky: '#A9DBF7', ray: '#6DBDEC', name: 'Cuven', nf: 'Lilita', sub: '大船犬', lines: ['鼻子特别灵，', '脚底特别滑'], band: ['#26407F', '#111E4C', '#7E9BE0'], who: at(52, 736, 0, .65, cuven()) }),
  stamp(168, 238, '我选它', '#D8344A', -8), stamp(878, 258, '朋友选了', '#1F5FA8', 5),
  sign({ x: 712, y: 92, w: 540, h: 116, rot: -1.2, tip: 'r', color: 'cream', label: '今天谁掌勺？', size: 76, seed: 5, nx: 0 }),
  sign({ x: 712, y: 984, w: 340, h: 100, rot: 1, tip: 'r', color: 'coral', label: '准备好了', size: 62, seed: 21, nx: 0 }));
