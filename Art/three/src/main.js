import { shoot, reset } from './engine.js'; import { SEQS } from './sequences.js';
window.shootFrame = async (n, i) => { const s = SEQS[n]; reset(); const root = await s.make(i, s.n), r = shoot(root, s); let t = ''; for (let k = 0; k < r.data.length; k += 32768) t += String.fromCharCode(...r.data.subarray(k, k + 32768)); return { w: r.w, h: r.h, box: s.box, data: btoa(t) }; };
window.SEQS = SEQS;
