// engine.js (runs in the browser page): renders a group of parts with three.js into colour + id + normal + depth buffers and paints
// them with the same recipe as lib/toon.mjs: flat colour, an airbrushed shade that creeps in from the lower right, a glow from the
// upper left, crisp white shines, and ink lines grown from distance fields, so that they are as even as a brush line.
import * as THREE from 'three';
import { mergeVertices } from 'three/addons/utils/BufferGeometryUtils.js';
export { THREE };
const hex = c => { const n = parseInt(c.slice(1), 16); return [(n >> 16 & 255) / 255, (n >> 8 & 255) / 255, (n & 255) / 255]; };
const INK = hex('#211A2C');
const VERT = `out vec3 vN, vP, vC; out vec2 vU; attribute vec3 tint; uniform mat3 pm; uniform vec2 po; uniform float useUv; uniform vec2 sz2; out vec2 vU2;
void main(){ vec4 q = modelViewMatrix * vec4(position,1.); vN = normalMatrix*normal; vP=q.xyz; vC=tint; vec3 k = pm*position; vU = useUv>.5 ? uv : k.xy+po; vU2 = vec2(position.x/sz2.x+.5, .5-position.z/sz2.y); gl_Position = projectionMatrix*q; }`;
const FRAG = `precision highp float; precision highp int; in vec3 vN, vP, vC; in vec2 vU, vU2; uniform vec3 fill, back; uniform float id, hasMap, hasTop, hasBack; uniform sampler2D map, top;
layout(location=0) out vec4 o0; layout(location=1) out vec4 o1;
void main(){ vec3 n = normalize(vN), g = normalize(cross(dFdx(vP),dFdy(vP))); if(dot(g,-vP)<0.) g=-g; if(dot(n,g)<0.) n=-n;
 vec3 c = fill*vC; if(hasMap>.5){ vec4 t = texture(map,vU); c = c*(1.-t.a)+t.rgb; } if(hasTop>.5){ vec4 t = texture(top,vU2); c = c*(1.-t.a)+t.rgb; } if(hasBack>.5 && !gl_FrontFacing) c = back;
 o0 = vec4(c,id); o1 = vec4(n,-vP.z); }`;

// ---------- parts ----------
let PARTS = [null];
const white = new THREE.DataTexture(new Uint8Array([0, 0, 0, 0]), 1, 1); white.needsUpdate = true;
const DEF = { fill: '#FFFFFF', shade: '#884444', shadeOp: .7, glow: null, glowOp: .8, sx: 9, sy: 10, lx: 6, ly: 6, blur: 6, mat: .55, w: 4.8, crease: 3.4, ink: '#211A2C', pri: 0, shines: [], contact: 1, cast: 1, jump: 3.5 };
export function part(geo, opt) {
  const p = { ...DEF, ...opt }; p.id = PARTS.length; p.g ??= 'g' + p.id; PARTS.push(p);
  p.shadeC = hex(p.shade); p.glowC = p.glow ? hex(p.glow) : null; p.inkC = hex(p.ink);
  if (!geo.attributes.tint) geo.setAttribute('tint', new THREE.BufferAttribute(new Float32Array(geo.attributes.position.count * 3).fill(1), 3));
  const t = p.tex, m = new THREE.ShaderMaterial({ glslVersion: THREE.GLSL3, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide, uniforms: {
    fill: { value: new THREE.Vector3(...hex(p.fill)) }, back: { value: new THREE.Vector3(...hex(p.back ?? p.fill)) }, hasBack: { value: p.back ? 1 : 0 }, id: { value: p.id }, hasMap: { value: t ? 1 : 0 }, map: { value: t?.tex ?? white }, hasTop: { value: p.top ? 1 : 0 }, top: { value: p.top?.tex ?? white }, sz2: { value: new THREE.Vector2(p.top?.w ?? 1, p.top?.h ?? 1) },
    useUv: { value: t && p.proj === 'uv' ? 1 : 0 }, pm: { value: new THREE.Matrix3() }, po: { value: new THREE.Vector2(.5, .5) } } });
  if (t && p.proj !== 'uv') { const a = 1 / t.w, b = 1 / t.h; // the drawing lies on this plane; its x goes right, its y goes down
    m.uniforms.pm.value.set(...({ xz: [a, 0, 0, 0, 0, -b, 0, 0, 0], xzb: [a, 0, 0, 0, 0, b, 0, 0, 0], xy: [a, 0, 0, 0, b, 0, 0, 0, 0], zy: [0, 0, a, 0, b, 0, 0, 0, 0] })[p.proj ?? 'xz']); }
  const mesh = new THREE.Mesh(geo, m); mesh.userData.p = p; return mesh;
}
export const reset = () => { PARTS = [null]; };
export const group = (...c) => { const g = new THREE.Group(); g.add(...c.flat().filter(Boolean)); return g; };
export const put = (o, { x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0, s = 1, order = 'XYZ' } = {}) => { o.position.set(x, y, z); o.rotation.set(rx, ry, rz, order); Array.isArray(s) ? o.scale.set(...s) : o.scale.setScalar(s); return o; };
// an SVG drawing (origin in the middle, w x h units) as a texture
const texCache = new Map();
export async function art(key, w, h, markup, res = 4) {
  if (texCache.has(key)) return texCache.get(key);
  const im = new Image(); im.src = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" width="${w * res}" height="${h * res}" viewBox="${-w / 2} ${-h / 2} ${w} ${h}">${typeof markup === 'function' ? markup() : markup}</svg>`);
  await im.decode(); const c = document.createElement('canvas'); c.width = w * res; c.height = h * res; c.getContext('2d').drawImage(im, 0, 0);
  const t = new THREE.CanvasTexture(c); t.premultiplyAlpha = true; t.colorSpace = THREE.NoColorSpace; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 8; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping;
  const o = { tex: t, w, h }; texCache.set(key, o); return o;
}

// ---------- geometry ----------
// grid surface f(u, v) -> [x, y, z], u around (0..1, seam joined when closed), v along. tint(p, u, v) -> hex colour multiplier or [r, g, b]
export function surf(nu, nv, f, { closed = true, tint, uv } = {}) {
  const N = (nu + 1) * (nv + 1), P = new Float32Array(N * 3), U = new Float32Array(N * 2), T = new Float32Array(N * 3).fill(1), Q = new Float32Array(N * 3), at = (i, j) => j * (nu + 1) + i;
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, p = f(closed && i === nu ? 0 : u, v), k = at(i, j); P.set(p, k * 3); U.set(uv ? uv(u, v, p) : [u, 1 - v], k * 2); if (tint) { const c = tint(p, u, v); T.set(typeof c === 'string' ? hex(c) : c, k * 3); } }
  const same = (a, b) => Math.hypot(P[a * 3] - P[b * 3], P[a * 3 + 1] - P[b * 3 + 1], P[a * 3 + 2] - P[b * 3 + 2]) < 1e-5;
  const p0 = same(at(0, 0), at(nu >> 1, 0)), p1 = same(at(0, nv), at(nu >> 1, nv)), root = (i, j) => (j === 0 && p0) || (j === nv && p1) ? at(0, j) : closed && i === nu ? at(0, j) : at(i, j);
  const ix = [], add = (a, b, c) => { const e = k => new THREE.Vector3(P[k * 3], P[k * 3 + 1], P[k * 3 + 2]), A = e(a), n = e(b).sub(A).cross(e(c).sub(A)); for (const k of [a, b, c]) { Q[k * 3] += n.x; Q[k * 3 + 1] += n.y; Q[k * 3 + 2] += n.z; } };
  for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = at(i, j), b = at(i + 1, j), c = at(i + 1, j + 1), d = at(i, j + 1), r = [root(i, j), root(i + 1, j), root(i + 1, j + 1), root(i, j + 1)]; ix.push(a, b, c, a, c, d); add(r[0], r[1], r[2]); add(r[0], r[2], r[3]); }
  for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = at(i, j), r = root(i, j), l = Math.hypot(Q[r * 3], Q[r * 3 + 1], Q[r * 3 + 2]) || 1; if (k !== r) for (let c = 0; c < 3; c++) Q[k * 3 + c] = Q[r * 3 + c] / l; }
  for (let k = 0; k < N; k++) { const l = Math.hypot(Q[k * 3], Q[k * 3 + 1], Q[k * 3 + 2]) || 1; for (let c = 0; c < 3; c++) Q[k * 3 + c] /= l; }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(Q, 3)); g.setAttribute('uv', new THREE.BufferAttribute(U, 2)); g.setAttribute('tint', new THREE.BufferAttribute(T, 3)); g.setIndex(ix); return g;
}
export const warp = (g, f) => { const a = g.attributes.position; for (let i = 0; i < a.count; i++) a.setXYZ(i, ...f([a.getX(i), a.getY(i), a.getZ(i)])); g.computeVertexNormals(); return g; };
// smooth curve through profile points [r, y]
export function curve(pts, tension = .5) { const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(p[0], p[1], p[2] ?? 0)), false, 'centripetal', tension); return t => { const p = c.getPoint(Math.max(0, Math.min(1, t))); return [p.x, p.y, p.z]; }; }
export const lathe = (pts, { nu = 96, nv = 48, wob = () => 0, ...o } = {}) => { const c = curve(pts); return surf(nu, nv, (u, v) => { const [r, y] = c(v), a = u * Math.PI * 2, R = Math.max(0, r) * (1 + wob(a, v)); return [Math.cos(a) * R, y, Math.sin(a) * R]; }, o); };
export function pipe(pts, rad, { nu = 24, nv = 60, flat = 1, ...o } = {}) { // tube along points; rad = number or fn(t); caps are rounded
  const c = new THREE.CatmullRomCurve3(pts.map(p => new THREE.Vector3(...p)), false, 'centripetal'), F = c.computeFrenetFrames(nv, false), R = typeof rad === 'function' ? rad : () => rad;
  return surf(nu, nv + 12, (u, v) => { const j = v * (nv + 12), e0 = Math.max(0, 6 - j) / 6, e1 = Math.max(0, j - nv - 6) / 6, k = Math.min(nv, Math.max(0, Math.round(j - 6))), t = k / nv, p = c.getPoint(t), T = c.getTangent(t), r = R(t), e = e1 ? Math.sin(e1 * Math.PI / 2) : -Math.sin(e0 * Math.PI / 2), q = r * Math.sqrt(Math.max(0, 1 - e * e)), a = u * Math.PI * 2;
    return [0, 1, 2].map(i => { const A = 'xyz'[i]; return p[A] + T[A] * e * r + F.normals[k][A] * Math.cos(a) * q + F.binormals[k][A] * Math.sin(a) * q * flat; }); }, o);
}
export const ball = (rx, ry, rz, n = 48, o) => surf(n, n >> 1, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI; return [Math.cos(a) * Math.sin(b) * rx, Math.cos(b) * ry, Math.sin(a) * Math.sin(b) * rz]; }, o);
// flat cut-out with thickness and a soft edge; pts = [[x, y], ...] outline, holes = more outlines; lies in the xy plane, centred on z = 0
export function slab(pts, depth, bevel = 2, holes = []) {
  const V = l => l.map(p => new THREE.Vector2(p[0], p[1])), s = new THREE.Shape(V(pts)); for (const h of holes) s.holes.push(new THREE.Path(V(h)));
  let g = new THREE.ExtrudeGeometry(s, { depth: Math.max(.1, depth - 2 * bevel), bevelEnabled: true, bevelThickness: bevel, bevelSize: bevel, bevelOffset: -bevel, bevelSegments: 4, steps: 1, curveSegments: 1 });
  g.deleteAttribute('uv'); g.deleteAttribute('normal'); g.translate(0, 0, -Math.max(.1, depth - 2 * bevel) / 2); g = mergeVertices(g, .01); g.computeVertexNormals(); g.computeBoundingBox(); // flat faces stay flat, only the rounded edge catches light
  const P = g.attributes.position, Q = g.attributes.normal, m = g.boundingBox.max.z - .01; for (let i = 0; i < P.count; i++) if (Math.abs(P.getZ(i)) > m) Q.setXYZ(i, 0, 0, Math.sign(P.getZ(i))); return g;
}
export const torus = (R, r, { sx = 1, sy = 1, nu = 120, nv = 32, ...o } = {}) => surf(nu, nv, (u, v) => { const a = u * Math.PI * 2, b = v * Math.PI * 2, q = R + r * Math.cos(b); return [Math.cos(a) * q * sx, Math.sin(a) * q * sy, r * Math.sin(b)]; }, o); // in the xy plane
// naive surface nets over a signed distance function (negative inside)
export function nets(sdf, [x0, y0, z0], [x1, y1, z1], h, { tint } = {}) {
  const nx = Math.ceil((x1 - x0) / h) + 1, ny = Math.ceil((y1 - y0) / h) + 1, nz = Math.ceil((z1 - z0) / h) + 1, D = new Float32Array(nx * ny * nz), at = (i, j, k) => i + nx * (j + ny * k);
  for (let k = 0; k < nz; k++) for (let j = 0; j < ny; j++) for (let i = 0; i < nx; i++) D[at(i, j, k)] = sdf(x0 + i * h, y0 + j * h, z0 + k * h);
  const V = new Int32Array(nx * ny * nz).fill(-1), P = [], ix = [];
  for (let k = 0; k < nz - 1; k++) for (let j = 0; j < ny - 1; j++) for (let i = 0; i < nx - 1; i++) {
    let s = [0, 0, 0], n = 0; const d = []; for (let c = 0; c < 8; c++) d.push(D[at(i + (c & 1), j + (c >> 1 & 1), k + (c >> 2))]);
    for (let a = 0; a < 8; a++) for (const m of [1, 2, 4]) { const b = a | m; if (b === a || (d[a] < 0) === (d[b] < 0)) continue; const t = d[a] / (d[a] - d[b]); for (let q = 0; q < 3; q++) s[q] += (a >> q & 1) + ((m >> q) & 1 ? t : 0); n++; }
    if (n) { V[at(i, j, k)] = P.length / 3; P.push(x0 + (i + s[0] / n) * h, y0 + (j + s[1] / n) * h, z0 + (k + s[2] / n) * h); }
  }
  const quad = (a, b, c, d, f) => f ? ix.push(a, b, c, a, c, d) : ix.push(a, c, b, a, d, c);
  for (let k = 1; k < nz - 1; k++) for (let j = 1; j < ny - 1; j++) for (let i = 1; i < nx - 1; i++) { const a = D[at(i, j, k)] < 0;
    if (a !== D[at(i + 1, j, k)] < 0) quad(V[at(i, j - 1, k - 1)], V[at(i, j, k - 1)], V[at(i, j, k)], V[at(i, j - 1, k)], a);
    if (a !== D[at(i, j + 1, k)] < 0) quad(V[at(i - 1, j, k - 1)], V[at(i - 1, j, k)], V[at(i, j, k)], V[at(i, j, k - 1)], a);
    if (a !== D[at(i, j, k + 1)] < 0) quad(V[at(i - 1, j - 1, k)], V[at(i, j - 1, k)], V[at(i, j, k)], V[at(i - 1, j, k)], a); }
  const N = new Float32Array(P.length), T = new Float32Array(P.length).fill(1), e = h * .6;
  for (let q = 0; q < P.length; q += 3) { const [x, y, z] = [P[q], P[q + 1], P[q + 2]], gx = sdf(x + e, y, z) - sdf(x - e, y, z), gy = sdf(x, y + e, z) - sdf(x, y - e, z), gz = sdf(x, y, z + e) - sdf(x, y, z - e), l = Math.hypot(gx, gy, gz) || 1; N[q] = gx / l; N[q + 1] = gy / l; N[q + 2] = gz / l; if (tint) { const c = tint([x, y, z]); T.set(typeof c === 'string' ? hex(c) : c, q); } }
  const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(new Float32Array(P), 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3)); g.setAttribute('tint', new THREE.BufferAttribute(T, 3)); g.setIndex(ix); return g;
}

// ---------- render ----------
let R; const targets = {};
const target = (k, w, h, n) => { const o = targets[k]; if (o && o.width === w && o.height === h) return o; o?.dispose(); return targets[k] = new THREE.WebGLRenderTarget(w, h, { count: n, type: THREE.FloatType, format: THREE.RGBAFormat, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter }); };
export function shoot(root, { box: [bx, by, bw, bh], S = 4, k = 2, lens = 1700, shadow, contour = 3.4, dx = 1.6, dy = 2.4, silw } = {}) {
  R ??= (() => { const r = new THREE.WebGLRenderer({ antialias: false }); r.outputColorSpace = THREE.LinearSRGBColorSpace; return r; })();
  const W = bw * S, H = bh * S, scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(); scene.add(root);
  const n = lens - 600, q = n / lens; cam.projectionMatrix.makePerspective(bx * q, (bx + bw) * q, -by * q, -(by + bh) * q, n, lens + 900); cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.position.set(0, 0, lens); cam.updateMatrixWorld(true);
  const draw = (t, w, h, cnt) => { R.setRenderTarget(t); R.setClearColor(0, 0); R.clear(); R.render(scene, cam); return Array.from({ length: cnt }, (_, i) => { const b = new Float32Array(w * h * 4); R.readRenderTargetPixels(t, 0, 0, w, h, b, undefined, i); return b; }); };
  const [A, B] = draw(target('big', W, H, 2), W, H, 2);
  // every shading group once on its own, so that hidden edges count as in a drawing
  const L = 2, lw = bw * L, lh = bh * L, t = target('low', lw, lh, 2), G = {}, meshes = []; root.traverse(o => { if (o.isMesh) meshes.push(o); });
  const vis = new Set(); for (let i = 3; i < A.length; i += 4) if (A[i]) vis.add(PARTS[Math.round(A[i])]?.g);
  for (const g of new Set(meshes.map(m => m.userData.p.g))) { if (!vis.has(g)) continue; const p = meshes.find(m => m.userData.p.g === g).userData.p; if (p.flat) continue; const old = meshes.map(m => m.visible); meshes.forEach((m, i) => { m.visible = old[i] && m.userData.p.g === g; }); const [a] = draw(t, lw, lh, 1); meshes.forEach((m, i) => { m.visible = old[i]; });
    const M = new Float32Array(lw * lh); for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) M[y * lw + x] = a[((lh - 1 - y) * lw + x) * 4 + 3] ? 1 : 0; G[g] = field(M, lw, lh, L, p); }
  scene.remove(root); return paint(A, B, W, H, S, k, G, lw, lh, L, { contour, dx, dy, silw, shadow });
}
function blur(M, w, h, sd) { // three box passes
  if (sd <= 0) return M; const r = Math.max(1, Math.round((Math.sqrt(4 * sd * sd + 1) - 1) / 2)); let a = M, b = new Float32Array(w * h); const own = a !== M;
  a = Float32Array.from(M); for (let p = 0; p < 3; p++) { for (let y = 0; y < h; y++) { let s = 0; const o = y * w; for (let x = -r; x <= r; x++) s += a[o + Math.min(w - 1, Math.max(0, x))]; for (let x = 0; x < w; x++) { b[o + x] = s / (2 * r + 1); s += a[o + Math.min(w - 1, x + r + 1)] - a[o + Math.max(0, x - r)]; } }
    for (let x = 0; x < w; x++) { let s = 0; for (let y = -r; y <= r; y++) s += b[Math.min(h - 1, Math.max(0, y)) * w + x]; for (let y = 0; y < h; y++) { a[y * w + x] = s / (2 * r + 1); s += b[Math.min(h - 1, y + r + 1) * w + x] - b[Math.max(0, y - r) * w + x]; } } }
  return a;
}
function edt(F, w, h) { // distance to the nearest marked pixel and which one it is
  const INF = 1e9, col = new Float32Array(w * h), row = new Int32Array(w * h), D = new Float32Array(w * h), I = new Int32Array(w * h);
  for (let x = 0; x < w; x++) { let l = -1; for (let y = 0; y < h; y++) { const i = y * w + x; if (F[i]) l = y; col[i] = l < 0 ? INF : y - l; row[i] = l; } l = -1; for (let y = h - 1; y >= 0; y--) { const i = y * w + x; if (F[i]) l = y; if (l >= 0 && l - y < col[i]) { col[i] = l - y; row[i] = l; } } }
  const v = new Int32Array(w), z = new Float32Array(w + 1);
  for (let y = 0; y < h; y++) { const o = y * w, f = x => col[o + x] >= INF ? 1e12 : col[o + x] * col[o + x]; let k = 0; v[0] = 0; z[0] = -INF; z[1] = INF;
    for (let q = 1; q < w; q++) { const fq = f(q); let s; for (;;) { const p = v[k]; s = ((fq + q * q) - (f(p) + p * p)) / (2 * q - 2 * p); if (s > z[k] || k === 0) break; k--; } if (s <= z[k]) { v[k] = q; z[k + 1] = INF; } else { k++; v[k] = q; z[k] = s; z[k + 1] = INF; } }
    k = 0; for (let q = 0; q < w; q++) { while (z[k + 1] < q) k++; const p = v[k]; D[o + q] = Math.sqrt((q - p) * (q - p) + f(p)); I[o + q] = row[o + p] < 0 ? -1 : row[o + p] * w + p; } }
  return { D, I };
}
function field(M, w, h, L, p) { // airbrush masks and the inside distance of one group
  const f = { soft: blur(M, w, h, p.blur * L) }; let sx = 0, sy = 0, n = 0, xx = 0, yy = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (M[y * w + x]) { sx += x; sy += y; n++; xx += x * x; yy += y * y; }
  f.cx = sx / n; f.cy = sy / n; f.ex = 2 * Math.sqrt(Math.max(1, xx / n - f.cx ** 2)); f.ey = 2 * Math.sqrt(Math.max(1, yy / n - f.cy ** 2));
  if (p.shines.some(s => s.t === 'rim')) { const m = blur(M, w, h, (p.even ?? 1.6) * L), O = new Uint8Array(w * h); for (let i = 0; i < O.length; i++) O[i] = m[i] < .5 ? 1 : 0; f.in = blur(edt(O, w, h).D, w, h, .7 * L); }
  return f;
}
const st = (a, b, x) => { const t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
function paint(A, B, W, H, S, k, G, lw, lh, L, { contour, dx, dy, silw, shadow }) {
  const N = W * H, ID = new Uint8Array(N), Z = new Float32Array(N), sil = new Uint8Array(N), inn = new Uint8Array(N), hw = new Float32Array(N), who = new Uint8Array(N), own = new Uint8Array(N);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const s = ((H - 1 - y) * W + x) * 4, i = y * W + x; ID[i] = Math.round(A[s + 3]); Z[i] = ID[i] ? B[s + 3] : 1e6; }
  const far = i => B[((H - 1 - (i / W | 0)) * W + i % W) * 4 + 2];
  const mark = (i, w, p) => { if (w > 0 && w / 2 > hw[i]) { hw[i] = w / 2; inn[i] = 1; who[i] = p; } };
  for (let y = 0; y < H - 1; y++) for (let x = 0; x < W - 1; x++) { const i = y * W + x, a = ID[i]; for (const j of [i + 1, i + W]) { const b = ID[j]; if (a !== b) {
    if (!a || !b) { sil[a ? i : j] = 1; continue; } const pa = PARTS[a], pb = PARTS[b], dz = Z[i] - Z[j], near = dz < 0 ? pa : pb, touch = Math.abs(dz) < 1.6, lead = pa.pri !== pb.pri ? (pa.pri > pb.pri ? pa : pb) : near;
    mark(dz < 0 ? i : j, pa.g === pb.g ? (touch ? Math.min(pa.seam ?? 0, pb.seam ?? 0) : near.crease) : pa.pri !== pb.pri ? lead.w : touch ? Math.min(pa.w, pb.w) : near.w, lead.id);
  } else if (a) { const p = PARTS[a], d = Math.abs(Z[i] - Z[j]); if (p.crease && d > p.jump && far(Z[i] < Z[j] ? j : i) > .22) { const n = Z[i] < Z[j] ? i : j; mark(n, p.crease * st(p.jump, p.jump * 4, d), a); own[n] = 1; } } } }
  const eo = edt(sil, W, H), ei = edt(inn, W, H), sm = D => { const t = new Float32Array(N); for (let p = 0; p < 2; p++) { for (let i = 1; i < N - 1; i++) t[i] = D[i - 1] * .25 + D[i] * .5 + D[i + 1] * .25; for (let i = W; i < N - W; i++) D[i] = t[i - W] * .25 + t[i] * .5 + t[i + W] * .25; } };
  sm(eo.D); sm(ei.D); const sh = [Math.round(dx * S), Math.round(dy * S)], ck = contour * S;
  // contact shadows: something nearer sits above and to the left
  const occ = new Float32Array(lw * lh), q = S / L; const smp = []; for (let a = 0; a < 14; a++) { const t = (a + .5) / 14, an = a * 2.4; smp.push([(-2.5 - 4 * t + Math.cos(an) * 2.5) * L, (-4 - 8 * t + Math.sin(an) * 2.5) * L]); }
  for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const i = (y * q | 0) * W + (x * q | 0), a = ID[i]; if (!a) continue; const p = PARTS[a]; let s = 0; for (const [ox, oy] of smp) { const X = Math.round(x + ox), Y = Math.round(y + oy); if (X < 0 || Y < 0 || X >= lw || Y >= lh) continue; const j = (Y * q | 0) * W + (X * q | 0), b = ID[j]; if (b && PARTS[b].g !== p.g && PARTS[b].cast) { const d = Z[i] - Z[j]; if (d > .8 && d < 90) s++; } } occ[y * lw + x] = s / smp.length; }
  const oc = blur(occ, lw, lh, 1.1 * L);
  const bil = (M, x, y) => { x = Math.max(0, Math.min(lw - 1.001, x)); y = Math.max(0, Math.min(lh - 1.001, y)); const X = x | 0, Y = y | 0, u = x - X, v = y - Y, i = Y * lw + X; return (M[i] * (1 - u) + M[i + 1] * u) * (1 - v) + (M[i + lw] * (1 - u) + M[i + lw + 1] * u) * v; };
  let gs; if (shadow) { gs = new Float32Array(lw * lh); for (let y = 0; y < lh; y++) for (let x = 0; x < lw; x++) { const X = x - shadow.dx * L, Y = y - shadow.dy * L; if (X >= 0 && Y >= 0 && ID[(Y * q | 0) * W + (X * q | 0)] && Y > lh * (shadow.from ?? 0)) gs[y * lw + x] = 1; } gs = blur(gs, lw, lh, shadow.blur * L); }
  const wo = Math.floor(W / S * k), ho = Math.floor(H / S * k), F = S / k, O = new Float32Array(wo * ho * 4), CC = hex('#8A3A46');
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, id = ID[i], so = eo.D[i]; let r = 0, g = 0, b = 0, a = 0;
    if (id) { const p = PARTS[id], s = ((H - 1 - y) * W + x) * 4; r = A[s]; g = A[s + 1]; b = A[s + 2]; a = 1; const nx = B[s], ny = B[s + 1], f = G[p.g], X = (x + .5) / q - .5, Y = (y + .5) / q - .5;
      const nl = nx * .62 - ny * .78, ms = p.mat * st(.3, 1, nl), mg = p.mat * st(.3, 1, -nl);
      const sh = 1 - (f ? bil(f.soft, X + p.sx * L, Y + p.sy * L) : 1) * (1 - ms), gl = 1 - (f ? bil(f.soft, X - p.lx * L, Y - p.ly * L) : 1) * (1 - mg);
      if (p.glowC) { const t = p.glowOp * gl; r += (p.glowC[0] - r) * t; g += (p.glowC[1] - g) * t; b += (p.glowC[2] - b) * t; }
      let t = p.shadeOp * sh; r *= 1 + (p.shadeC[0] - 1) * t; g *= 1 + (p.shadeC[1] - 1) * t; b *= 1 + (p.shadeC[2] - 1) * t;
      t = .72 * p.contact * bil(oc, X, Y); if (t) { r *= 1 + (CC[0] - 1) * t; g *= 1 + (CC[1] - 1) * t; b *= 1 + (CC[2] - 1) * t; }
      for (const h of p.shines) { let c = 0;
        if (h.t === 'dome') { const rr = Math.hypot(nx, ny), an = Math.atan2(ny, nx) * 57.29578, m = (h.a0 + h.a1) / 2, e = (an < -90 ? an + 360 : an) - m, l = (h.a1 - h.a0) / 2, u = Math.abs(e) / l; if (u < 1) { const tw = h.th * Math.sqrt(1 - Math.pow(u, 2.2)) * (e > 0 ? 1 : h.thin ?? .75); c = st(0, .022, tw - Math.abs(rr - h.r)); } }
        else if (h.t === 'n') { let e = Math.hypot((nx - h.x) / h.rx, (ny - h.y) / h.ry); if (h.a0 !== undefined && f && e < 1) { let v = Math.atan2(-(Y - f.cy), X - f.cx) * 57.29578 - (h.a0 + h.a1) / 2; if (v < -180) v += 360; if (v > 180) v -= 360; e = Math.hypot(e, v / ((h.a1 - h.a0) / 2)); } c = st(1, .86, e); }
        else if (f?.in) { const v = [(X - f.cx) / f.ex, -(Y - f.cy) / f.ey], an = Math.atan2(v[1], v[0]) * 57.29578, m = (h.a0 + h.a1) / 2; let e = an - m; if (e > 180) e -= 360; if (e < -180) e += 360; const u = Math.abs(e) / ((h.a1 - h.a0) / 2), z = Math.min(1, Math.min(f.ex, f.ey) / L / (h.full ?? 14)); if (u < 1) { const th = h.th * z * Math.sqrt(1 - Math.pow(u, 2.2)); c = z > .3 ? st(-.2, .25, th - Math.abs(bil(f.in, X, Y) / L - h.d * (.5 + .5 * z))) : 0; } }
        if (c) { c *= h.op ?? .95; const w = h.cc ??= hex(h.c ?? '#FFFFFF'); r += (w[0] - r) * c; g += (w[1] - g) * c; b += (w[2] - b) * c; } }
    }
    let c = 0, C = INK; const j = ei.I[i]; if (j >= 0 && id) { const fx = i % W - j % W, fy = (i / W | 0) - (j / W | 0), d = ei.D[i] || 1, wd = hw[j] * S * (1 + .1 * (fx + fy) / d / 1.4); c = Math.max(0, Math.min(1, wd * (own[j] ? .35 + .65 * st(3, 16, eo.D[i] / S) : 1) - ei.D[i] + .75)); if (c) C = PARTS[who[j]].inkC; }
    const sw = (silw ?? 4.8) / 2 * S; let co = Math.max(0, Math.min(1, sw - so + .75)); if (!id) { const X = x - sh[0], Y = y - sh[1]; if (X >= 0 && Y >= 0) { const j = Y * W + X; co = Math.max(co, ID[j] ? 1 : Math.min(1, ck - eo.D[j] + .75)); } }
    if (c > 0) { r += (C[0] - r) * c; g += (C[1] - g) * c; b += (C[2] - b) * c; }
    if (co > 0) { if (id) { r += (INK[0] - r) * co; g += (INK[1] - g) * co; b += (INK[2] - b) * co; } else { a = co; r = INK[0]; g = INK[1]; b = INK[2]; } }
    if (gs && a < 1) { const e = shadow.op * bil(gs, (x + .5) / q - .5, (y + .5) / q - .5), t = a + e * (1 - a); if (t > 0) { r = (r * a + .23 * e * (1 - a)) / t; g = (g * a + .1 * e * (1 - a)) / t; b = (b * a + .25 * e * (1 - a)) / t; a = t; } }
    if (a) { const o = ((y / F | 0) * wo + (x / F | 0)) * 4; O[o] += r * a; O[o + 1] += g * a; O[o + 2] += b * a; O[o + 3] += a; }
  }
  const out = new Uint8Array(wo * ho * 4), n2 = F * F; for (let i = 0; i < out.length; i += 4) { const a = O[i + 3]; if (!a) continue; for (let c = 0; c < 3; c++) out[i + c] = Math.max(0, Math.min(255, Math.round(O[i + c] / a * 255))); out[i + 3] = Math.round(Math.min(1, a / n2) * 255); }
  return { w: wo, h: ho, data: out };
}
