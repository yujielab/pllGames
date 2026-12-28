import { svg } from './ink.mjs'; import { paintDefs } from '../../lib/paint.mjs'; import { windowChef, porthole, portrait } from './chefs.mjs';
const M=['cook','gloat','soaked','cheer'],P=['calm','happy','panic','angry'];
export default ()=>svg(1900,620,paintDefs(),'<rect width="1900" height="620" fill="#F2D9B0"/>',...['cuven','keel'].flatMap((w,r)=>M.map((m,i)=>`<g transform="translate(${130+(r*4+i)*234} 260) scale(.68)">${windowChef(w,m)}</g>`)),
 ...['cuven','keel'].flatMap((w,r)=>P.map((m,i)=>porthole(130+(r*4+i)*234,370,60,w,m))),...['cuven','keel'].flatMap((w,r)=>P.map((m,i)=>porthole(130+(r*4+i)*234,520,36,w,m))));
