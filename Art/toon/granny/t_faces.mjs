import { svg, at } from './ink.mjs'; import { faceGranny } from './faces.mjs'; import { portFace } from '../rivals/acting.mjs';
const M = ['calm', 'happy', 'panic', 'wet'];
export default () => svg(560, 270, '<rect width="560" height="270" fill="#9FD3DA"/>', M.flatMap((m, i) => [[faceGranny, 78], [x => portFace('keel', x), 205]].map(([f, y]) => `<circle cx="${80 + i * 130}" cy="${y}" r="46.5" fill="#8FDDEB" stroke="#FFC43A" stroke-width="9"/>` + at(80 + i * 130, y, 0, 1, f(m)))).join(''));
