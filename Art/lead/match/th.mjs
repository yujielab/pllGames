import { svg, at } from '../../lib/toon.mjs';
import * as H from '../../toon/rivals/hands.mjs';
const s = f => { try { return String(f()); } catch (e) { return ''; } };
export default () => svg(1500, 400, '<rect width="1500" height="400" fill="#bde"/>', ...['openHand', 'ledgeHand', 'pump', 'pointYou'].map((k, i) => at(200 + i * 360, 220, 0, 1.4, s(H[k])) + `<circle cx="${200 + i * 360}" cy="220" r="5" fill="red"/>`));
