import { svg, at } from '../../lib/toon.mjs';
import { INK } from '../../lib/toon.mjs';
const which = process.env.POSE || 'innocent'; const m = await import(`./${which}.mjs`);
const sil = process.env.SIL;
export default svg(1000, 900, `<rect width="1000" height="900" fill="#CDEEF0"/>`, sil ? `<filter id="sil"><feColorMatrix values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 1 0"/></filter><g filter="url(#sil)">` : '', at(which === 'getaway' ? 620 : 500, 780, 0, 1.42, (which === 'innocent' ? m.post() : '') + m[which]()), sil ? '</g>' : '');
