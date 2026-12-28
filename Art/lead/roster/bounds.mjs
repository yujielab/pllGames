import { svg, at } from '../../lib/toon.mjs';
import { cuven } from '../../toon/cuven_chase/cuven.mjs'; import { keel } from '../../toon/keel/keel.mjs'; import { granny } from '../../toon/granny/granny.mjs'; import { chef } from '../../toon/chef/chef.mjs';
const l = (x, f) => at(x, 1050, 0, .9, f()) + `<path d="M${x},0V1100" stroke="#f0f" stroke-width="2"/>`;
export default () => svg(3200, 1100, '<rect width="3200" height="1100" fill="#dff"/>', '<path d="M0,1050H3200M0,150H3200" stroke="#f0f" stroke-width="2"/>', l(420, cuven), l(1250, chef), l(2000, keel), l(2750, granny));
