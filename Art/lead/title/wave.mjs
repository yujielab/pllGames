// The big wave of the match as a guest behind the pier of the title (Screens/Title/SeaGuest.swift). 0, 0 = its foot on the water; both flanks fade into the painted sea.
import * as B from '../../toon/bay/paint.mjs';
import * as G from '../../toon/bay/gulper_acts.mjs';
export { ring } from '../../toon/bay/gulper.mjs';
export const BOX = [-370, -480, 760, 520];
/** Both ends of the picture run out softly, so that no cut edge stands in the water. */
const fade = body => { const id = B.uid('tw'), m = B.uid('tg'), [x, y, w, h] = BOX; return `<linearGradient id="${m}" x1="0" y1="0" x2="1" y2="0">${[[0, 0], [.02, 0], [.16, 1], [.86, 1], [.98, 0], [1, 0]].map(([o, a]) => `<stop offset="${o}" stop-color="#fff" stop-opacity="${a}"/>`).join('')}</linearGradient><mask id="${id}" maskUnits="userSpaceOnUse" x="${x}" y="${y}" width="${w}" height="${h}"><rect x="${x}" y="${y}" width="${w}" height="${h}" fill="url(#${m})"/></mask><g mask="url(#${id})">${body}</g>`; };
const eyes = look => ({ eyes: { look } });
/** Its faces: eyes on Cuven, on the burger, on the player, shut; the tongue; what happens to the gull. */
export const FACES = {
  left: () => G.calm(1, eyes([-.95, .3])), right: () => G.calm(1, eyes([.95, .35])), front: () => G.calm(1, eyes([0, .3])), blink: () => G.calm(1, { eyes: { shut: 'joy' } }), lick: () => G.calm(2, { ...eyes([.95, .35]), tongue: 'up' }),
  open: () => G.open({ look: [.8, .2] }), gulp: () => G.gulp(), chew_0: () => G.chew(0), chew_1: () => G.chew(1), full: () => G.full(), burp_0: () => G.burp(0), burp_1: () => G.burp(1), pardon: () => G.pardon(),
};
export const wave = name => B.defs() + fade(FACES[name]());
