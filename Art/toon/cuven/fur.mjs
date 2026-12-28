// What makes Cuven shaggy instead of smooth: the crisp blue light on the sunny side of his fur, and tufts that break the outline. Used by every picture of him.
import { uid } from '../../lib/toon.mjs';
import { lock, FUR_G } from '../faceoff/base_cuven.mjs';
export const RIM = '#8FB0FF';
// A hard-edged light along every edge of the shape d that looks to the upper left. Goes into `over` of cel(), which clips it. lx, ly = its width, ink included.
export const rimLight = (d, lx = 7, ly = 7, color = RIM, op = 1) => { const m = uid('m'); return `<mask id="${m}" maskUnits="userSpaceOnUse" x="-6000" y="-6000" width="15000" height="15000"><path d="M-6000-6000H9000V9000H-6000Z" fill="#fff"/><path d="${d}" transform="translate(${lx} ${ly})" fill="#000"/></mask><path d="${d}" fill="${color}"${op < 1 ? ` opacity="${op}"` : ''} mask="url(#${m})"/>`; };
// a tuft: locks one after the other on an outline that is walked clockwise. start = where the outline comes from, list = [[tip, valley], ...]
export const tuft = (start, list, dir = 1, k = .18) => { const o = []; let a = start; for (const [t, b] of list) { o.push(...lock(a, t, b, dir, k)); a = b; } return o; };
export { lock, FUR_G };
