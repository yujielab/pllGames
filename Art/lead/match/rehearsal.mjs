// quick rehearsal of the match screen with whatever exists; missing pieces are skipped
import { svg, at } from '../../lib/toon.mjs';
const T = '../../toon/'; const get = async p => { try { return await import(T + p + '?r=' + process.hrtime.bigint()); } catch (e) { console.error('missing', p, String(e.message).slice(0, 90)); return {}; } };
const [B, far, shop, sea, G, CR, LA, HOT, SW, HUD, R] = await Promise.all(['bay/paint.mjs', 'bay/far.mjs', 'bay/shop.mjs', 'bay/water.mjs', 'counter/griddle.mjs', 'counter/crates.mjs', 'counter/layers.mjs', 'counter/hot.mjs', 'pranks/swoop.mjs', 'duelhud/duelhud.mjs', 'rivals/rivals.mjs'].map(get));
const s = (f, ...a) => { try { return f ? f(...a) : ''; } catch (e) { console.error('failed', String(e.message).slice(0, 90)); return ''; } };
const plate = b => `<g transform="translate(-315 0)">${b}</g>`;
export default () => svg(1536, 1080, s(B.defs), plate(s(far.far) + s(shop.rivalShop, { flood: .5 }) + s(shop.rivalLedge)),
  '<rect y="500" width="1536" height="580" fill="#C98B5A"/>', s(G.griddle), ...(G.SPOTS || []).map(([x, y], i) => i === 2 ? '' : at(x, y, 0, 1, s(HOT.pattyTop, ['crust', 'done', 'raw', 'raw'][i]))), G.SPOTS ? at(...G.SPOTS[2], 0, 1, s(HOT.squash)) : '',
  s(CR.crates), LA.stackAt ? at(770, 985, 0, 1, s(LA.stackAt, ['bunBottom', 'patty', 'cheddar', 'lettuce'])) : '',
  s(SW.swoop) ? at(560, 470, 0, 1, s(SW.swoop)) : '', s(HUD.duelBar, { tide: .45 }), s(HUD.tickets, [{ done: 3 }, {}, {}]), HUD.floatSlots ? s(HUD.floatSlots, { a: s(HUD.sampleFloat, ''), b: s(HUD.sampleFloat, '') }) : '');
