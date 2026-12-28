// Nabs, the gull who steals fries. About 460 units high, feet on y = 0, centred on x = 0.
// nabs('caught' | 'getaway' | 'innocent') -> SVG markup without ground, shadow or background.
// perch() -> the pier post for 'innocent' (top at y = 0, goes down to y = 220). groundShadow(pose) -> soft contact shadow, draw it first.
import { svg, at, soft, ellipse } from '../../lib/toon.mjs';
import { shadow } from './parts.mjs';
import { caught } from './caught.mjs';
import { getaway } from './getaway.mjs';
import { innocent, post } from './innocent.mjs';
export { cone, burger, flat } from './props.mjs';
export const POSES = ['caught', 'getaway', 'innocent'];
export const nabs = (pose = 'caught') => { const f = { caught, getaway, innocent }[pose]; if (!f) throw new Error(`nabs: unknown pose "${pose}"`); return f(); };
export const perch = post;
export const groundShadow = pose => ({ caught: () => shadow(-10, 8, 210, 24), getaway: () => shadow(-40, 8, 230, 20), innocent: () => shadow(0, 218, 190, 24) })[pose]();
const put = (pose, x, y, s) => at(x, y, 0, s, groundShadow(pose) + (pose === 'innocent' ? perch() : '') + nabs(pose));
export default () => svg(1700, 1000, `<rect width="1700" height="1000" fill="#CDEEF0"/>`, put('caught', 326, 660, 1.18), put('innocent', 1436, 640, 1.08), put('getaway', 866, 925, 1.14));
