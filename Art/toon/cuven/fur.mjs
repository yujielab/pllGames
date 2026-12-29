// What makes Cuven shaggy instead of smooth: the crisp blue light on the sunny side of his fur, and tufts that break the outline. Used by every picture of him.
import { lock, FUR_G } from '../faceoff/base_cuven.mjs';
export { rimLight, RIM } from './rim.mjs';
// a tuft: locks one after the other on an outline that is walked clockwise. start = where the outline comes from, list = [[tip, valley], ...]
export const tuft = (start, list, dir = 1, k = .18) => { const o = []; let a = start; for (const [t, b] of list) { o.push(...lock(a, t, b, dir, k)); a = b; } return o; };
export { lock, FUR_G };
