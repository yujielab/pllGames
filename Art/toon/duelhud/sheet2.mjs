import { svg } from './parts.mjs';
import { BG, signButton, codeTicket, plate, stamp, resultBanner, statRow, countdown } from './duelhud.mjs';
export default () => svg(1536, 1080, BG,
  resultBanner({ x: 432, y: 196, s: .9 }),
  statRow({ label: '出餐', a: 11, b: 9, x: 1185, y: 78, rot: -.6 }), statRow({ label: '最佳汉堡', a: 97, x: 1185, y: 186, rot: .5 }), statRow({ label: '恶作剧', a: 4, b: 3, x: 1185, y: 294, rot: -.4 }),
  codeTicket({ code: '482 913', x: 324, y: 540, s: .84 }),
  plate({ text: '我', side: 'left', x: 752, y: 440 }), plate({ text: '朋友', side: 'right', x: 756, y: 556 }), stamp({ text: '准备好了', x: 766, y: 676, s: .8 }),
  signButton({ x: 906, y: 364, w: 346, h: 134, text: '开房间', color: 'coral', icon: 'boat' }), signButton({ x: 1272, y: 370, w: 246, h: 120, text: '进房间', color: 'sea' }),
  signButton({ x: 906, y: 522, w: 356, h: 118, text: '发给朋友', color: 'sea', icon: 'bottle' }), signButton({ x: 1282, y: 528, w: 234, h: 100, text: '练习', color: 'cream', icon: 'spatula' }),
  signButton({ x: 906, y: 666, w: 346, h: 114, text: '再来一局', color: 'coral', icon: 'again' }), signButton({ x: 1268, y: 670, w: 250, h: 100, text: '换人物', color: 'cream', icon: 'cap' }),
  countdown(3, { x: 130, y: 890, s: .82 }), countdown(2, { x: 352, y: 890, s: .82 }), countdown(1, { x: 560, y: 890, s: .82 }), countdown(0, { x: 1090, y: 938, s: .64 }));
