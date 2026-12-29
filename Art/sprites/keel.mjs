// Captain Keel: the poses he shares with Cuven come from cuven.mjs, everything newer lies in toon/keel/ (list in toon/keel/cast.mjs) and takes the place of the older picture of the same name.
import { castSprites } from './cuven.mjs';
import { pictures, marks } from '../toon/keel/cast.mjs';
export const sprites = { ...castSprites('keel'), ...pictures };
for (const [n, points] of Object.entries(marks)) if (sprites[n]) sprites[n] = { ...sprites[n], points: { ...sprites[n].points, ...points } };
