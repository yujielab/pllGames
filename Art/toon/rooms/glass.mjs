// glass.mjs: water ON the front glass of the phone, seen from the front: somebody in the picture has shaken himself dry or squirted at the player.
// Half transparent, one thin dark blue line, two lights. Units: a drop is about 100 wide. Origin = middle, of the long one the middle of its thick end.
const INK = '#1E3C6E', LINE = 3.4;
const fill = (id, up, down) => `<defs><linearGradient id="${id}" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#6FCBDD" stop-opacity="${up}"/><stop offset=".55" stop-color="#A6EAF0" stop-opacity="${(up + down) / 2}"/><stop offset="1" stop-color="#EAFDFF" stop-opacity="${down}"/></linearGradient></defs>`;
const lamp = (x, y, a, b, turn, op = .95) => `<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" transform="rotate(${turn} ${x} ${y})" fill="#FFFFFF" opacity="${op}"/>`;
/** A closed soft line through the points. */
const round = (p) => p.map((q, i) => {
  const n = p.length, a = p[(i + n - 1) % n], c = p[(i + 1) % n], d = p[(i + 2) % n], f = (v) => v.toFixed(1);
  return `${i ? '' : `M${f(q[0])} ${f(q[1])}`}C${f(q[0] + (c[0] - a[0]) / 6)} ${f(q[1] + (c[1] - a[1]) / 6)} ${f(c[0] - (d[0] - q[0]) / 6)} ${f(c[1] - (d[1] - q[1]) / 6)} ${f(c[0])} ${f(c[1])}`;
}).join('') + 'Z';
const body = (d, id) => `<path d="${d}" fill="url(#${id})" stroke="${INK}" stroke-width="${LINE}" stroke-linejoin="round"/>`;

/** The moment of the hit: flat, with short uneven rays and two loose droplets. */
export const splat = () => {
  const rays = [[6, 55], [44, 42], [84, 49], [128, 37], [168, 53], [219, 44], [258, 56], [306, 39]], p = [];
  rays.forEach(([w, r], i) => {
    const at = (deg, len) => [Math.cos(deg * Math.PI / 180) * len, Math.sin(deg * Math.PI / 180) * len], next = rays[(i + 1) % rays.length][0] + (i === rays.length - 1 ? 360 : 0);
    p.push(at(w - 9, r - 5), at(w + 8, r - 3), at((w + next) / 2, 30 + (i * 5 % 7)));
  });
  return fill('gdA', .62, .5) + body(round(p), 'gdA') + `<circle cx="47" cy="-45" r="6.5" fill="#BDF0F4" fill-opacity=".7" stroke="${INK}" stroke-width="${LINE - .6}"/><circle cx="-50" cy="40" r="5" fill="#BDF0F4" fill-opacity=".7" stroke="${INK}" stroke-width="${LINE - .6}"/>`
    + lamp(-10, -11, 12, 6.500, -34) + lamp(13, 12, 5, 2.800, -34, .7);
};
/** The fat drop that stays for a moment and sags a little. */
export const drop = () => fill('gdB', .6, .42) + body(round([[0, -45], [31, -36], [47, -4], [42, 30], [18, 49], [-17, 50], [-42, 31], [-47, -3], [-31, -36]]), 'gdB')
  + `<path d="M-30 33C-14 45 16 44 31 27C24 37 8 40 -6 38C-16 37 -24 36 -30 33Z" fill="#FFFFFF" opacity=".75"/>` + lamp(-17, -19, 14, 8, -40) + lamp(-31, 2, 4.500, 3, -70, .85) + lamp(24, 18, 5, 3, -40, .6);
/** On its way down: the thick end first, behind it a thin wet trail that fades. */
export const run = () => `<defs><linearGradient id="gdD" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="${INK}" stop-opacity="0"/><stop offset=".45" stop-color="${INK}" stop-opacity=".75"/><stop offset=".7" stop-color="${INK}"/></linearGradient>
<linearGradient id="gdC" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8ADCE8" stop-opacity="0"/><stop offset=".5" stop-color="#8ADCE8" stop-opacity=".4"/><stop offset=".72" stop-color="#7DD2E2" stop-opacity=".62"/><stop offset="1" stop-color="#EAFDFF" stop-opacity=".46"/></linearGradient></defs>
<path d="M-5 -200C-8 -150 -6 -112 -13 -70C-18 -44 -39 -30 -39 3C-39 31 -21 47 0 47C21 47 39 31 39 3C39 -30 18 -44 12 -70C6 -112 9 -150 4 -200Z" fill="url(#gdC)" stroke="url(#gdD)" stroke-width="${LINE}" stroke-linejoin="round"/>
<path d="M-24 29C-11 41 14 40 26 24C20 33 6 36 -5 34C-13 33 -19 32 -24 29Z" fill="#FFFFFF" opacity=".75"/>` + lamp(-14, -11, 11, 7, -52) + lamp(-3, -58, 3, 13, 3, .7) + lamp(20, 12, 4, 2.600, -40, .6);
