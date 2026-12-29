// Turns the drawings into the pictures of the app.
//   node export.mjs                 every group
//   node export.mjs kitchen pranks  only these groups
//   node export.mjs kitchen/bell    one sprite (or all sprites whose name starts so)
//   ... --sheet                     also writes out/<group>.png, a contact sheet to look at
//   node export.mjs none            draws nothing, only writes the Swift list again
//
// A group is a file sprites/<group>.mjs with   export const sprites = { name: { draw, box, at, k, opaque }, ... }
//   draw    () => SVG markup, back to front, in any coordinate system
//   box     [x, y, w, h] of the part to export in that system; be generous, transparent borders are cut off
//   at      [x, y] the point that sits on the node's position (default 0, 0)
//   k       pixels per unit (default 2)
//   opaque  true for full backgrounds: JPEG, no transparency, not in an atlas
//   points  { crown: [x, y, tilt, width], neck: [x, y] } places the code needs to know, in the coordinates of the drawing (tilt in degrees, clockwise). In Swift: sprite.mark("crown"),
//           measured from the registration point, y upwards. Changing them does not draw the picture again.
//   mask    true for light: plain white with soft transparency, keeps all 256 steps instead of the palette
//   cast    0.5   also writes cast_<name>: its plain white shape with that many pixels per unit, for the hard shadow it throws. In Swift: sprite.cast
//   hard    true   goes with cast: soft shadows and glows inside the picture do not belong to the shape
//   edge    [-5, -6]   also writes edge_<name>: the bright rim on the side the light comes from (here the upper left), as wide as the arrow is long, white, 0.6 pixels per unit. In Swift: Shade.edge(sprite, color, alpha)
// Names that end in _0, _1, ... are the frames of one animation and become one array in Swift.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath, pathToFileURL } from 'url'; import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.join(here, '../App/Art.xcassets'), out = path.join(here, 'out'), man = path.join(here, 'manifest');
const args = process.argv.slice(2), sheet = args.includes('--sheet'), want = args.filter(a => !a.startsWith('--'));
const groups = fs.readdirSync(path.join(here, 'sprites')).filter(f => /^[a-z0-9]+\.mjs$/.test(f)).map(f => f.slice(0, -4)).filter(g => !want.length || want.some(w => w.split('/')[0] === g));
const face = (n, file) => `@font-face{font-family:${n};src:url("${pathToFileURL(path.join(here, 'fonts', file)).href}")}`;
// A phone loads whole pages of an atlas. Pictures that are never on the screen together therefore lie in atlases of their own; everything else goes into the atlas of its group.
// What several screens show must not pull in the big atlas of another screen: such pictures have a small atlas of their own or lie with the pictures that every screen has. The third entry = the group that lists them as well.
const ATLAS = [[/^(fish_fly|fish_flop|gull_dizzy|swat)(_|$)/, () => 'title_gags', 'pranks'], [/^cuven_face_panic$/, () => 'title_gags', 'faces'], [/^gull_fly(_|$)/, () => 'gull', 'pranks'], [/^splash(_|$)/, () => 'splash', 'bay'],
  [/^(title_shadow|ferry_ticket)$/, () => 'menus'], [/^(duel_spark|crumb|smoke|spark)(_|$)/, () => 'fx'], [/^(cuven|keel|granny|cook)_duel_shadow$/, () => 'room'], [/^(cuven|keel|granny|cook)_duel_[01]$/, () => 'busts'],
  [/^(cuven|keel|granny|cook)_(duel|win|lose|sunk|end)(_|$)/, m => `${m[1]}_${m[2]}`], [/^(cuven|keel|granny|cook)_face(_|$)/, () => 'faces'], [/^(title|logo|post)(_|$)/, () => 'title'], [/^poster(_|$)/, () => 'roster'], [/^(duel_(burger|spark|gull|question)|ferry|room)(_|$)/, () => 'room'],
  [/^(pier|wreck|raft|score|scoreboat|ribbon|medal|result)(_|$)/, () => 'result'], [/^burger_spin(_|$)/, () => 'burger'], [/^word_.*_(zh|en)$/, m => 'words' + m[1]], [/^pile_[a-z]+$/, m => m[0]],
  [/^(burst|cloud_dust|stars|feather|confetti|star_turn|gull_shadow)(_|$)/, () => 'fx']];
// Figures that stand in the evening sun: in the room it hangs between the two noses, behind the winner's head it goes down.
const EDGE = [[/^(cuven|keel|granny|cook)_duel_(body|head_[a-z]+(_\d)?)$/, [7, -5]], [/^(cuven|keel|granny|cook)_(win|lose)_\d$/, [2, -9]]];
const atlas = (g, name) => { for (const [r, f] of ATLAS) { const m = name.match(r); if (m) return f(m); } return g; };
const also = (name) => ATLAS.find(([r]) => r.test(name))?.[2];
const css = [face('KuaiLe', 'ZCOOLKuaiLe.ttf'), face('HuangYou', 'ZCOOLQingKeHuangYou.ttf'), face('Lilita', 'LilitaOne.ttf')].join('');
const TW = 768, TH = 540, PAGES = +(process.env.PAGES ?? 3);
const tw = (k) => { let w = TW; while (Math.abs(w * k - Math.round(w * k)) > 1e-6) w--; return w; };      // tiles must end on whole pixels, or a hairline shows between them
for (const d of [out, man, app]) fs.mkdirSync(d, { recursive: true });
// Several people draw at the same time: a manifest is changed picture by picture, under a lock, and replaced in one piece.
const read = f => fs.existsSync(f) ? JSON.parse(fs.readFileSync(f)) : {}, nap = new Int32Array(new SharedArrayBuffer(4));
const change = (f, how) => {
  const l = f + '.lock'; fs.mkdirSync(path.dirname(f), { recursive: true });
  for (let i = 0; ; i++) try { fs.mkdirSync(l); break; } catch (e) { if (e.code !== 'EEXIST') throw e; if (i > 500) fs.rmSync(l, { recursive: true, force: true }); Atomics.wait(nap, 0, 0, 10); }
  try { fs.writeFileSync(`${f}.${process.pid}`, JSON.stringify(how(read(f)), null, 2) + '\n'); fs.renameSync(`${f}.${process.pid}`, f); } finally { fs.rmSync(l, { recursive: true, force: true }); }
};
// The fingerprint of a drawing must not depend on the ids, which count on from run to run: they are numbered in the order in which they appear.
const neutral = m => { const n = new Map(); for (const [, i] of m.matchAll(/\bid="([^"]+)"/g)) n.has(i) || n.set(i, 'i' + n.size); return m.replace(/(\bid="|url\(#|href="#)([^")]+)/g, (a, b, c) => n.has(c) ? b + n.get(c) : a); };
const json = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, JSON.stringify(o, null, 2) + '\n'); };
const info = { author: 'xcode', version: 1 };
json(path.join(app, 'Contents.json'), { info });

let browser, pool = [];
const page = async () => { browser ??= await chromium.launch(); if (pool.length < PAGES) { const c = await browser.newContext({ viewport: { width: TW, height: TH }, deviceScaleFactor: 1 }); pool.push({ c, busy: null, k: 0 }); } };
async function tile(slot, markup, x, y, w, h, k) {              // one screenshot; small pieces, because Chromium drops parts of big filtered pages
  if (slot.k !== k) { await slot.p?.close(); await slot.c.close(); slot.c = await browser.newContext({ viewport: { width: TW, height: TH }, deviceScaleFactor: k }); slot.p = await slot.c.newPage(); slot.k = k; }
  const f = path.join(out, `.t${process.pid}_${pool.indexOf(slot)}.html`);
  fs.writeFileSync(f, `<!doctype html><meta charset="utf-8"><style>${css}*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="${x} ${y} ${w} ${h}">${markup}</svg>`);
  await slot.p.goto(pathToFileURL(f).href); await slot.p.evaluate(() => document.fonts.ready);
  return slot.p.screenshot({ omitBackground: true, clip: { x: 0, y: 0, width: w, height: h } });
}
// Under load Chromium now and then leaves out a layer of a filtered picture. Two pictures in a row must be the same before one is believed.
async function sure(...a) {
  for (let last, i = 0; i < 6; i++) { const now = await tile(...a), raw = await sharp(now).ensureAlpha().raw().toBuffer(); let n = 0; if (last) for (let j = 0; j < raw.length; j++) if (Math.abs(raw[j] - last[j]) > 10) n++; if (last && n < 12) return now; last = raw; }
  throw new Error('no two pictures of this tile are the same');
}
async function raster(s, markup) {
  const [bx, by, bw, bh] = s.box.map((v, i) => i < 2 ? Math.floor(v) : Math.ceil(v)), k = s.k ?? 2, T = tw(k), jobs = [], parts = [];
  for (let y = 0; y < bh; y += TH) for (let x = 0; x < bw; x += T) jobs.push([x, y, Math.min(T, bw - x), Math.min(TH, bh - y)]);
  await Promise.all(pool.map(async slot => { for (let j; (j = jobs.shift());) parts.push({ input: await sure(slot, markup, bx + j[0], by + j[1], j[2], j[3], k), left: j[0] * k, top: j[1] * k }); }));
  const W = Math.round(bw * k), H = Math.round(bh * k);
  const { data } = await sharp({ create: { width: W, height: H, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(parts.map(p => ({ ...p, left: Math.round(p.left), top: Math.round(p.top) }))).raw().toBuffer({ resolveWithObject: true });
  let x0 = W, y0 = H, x1 = -1, y1 = -1; if (s.opaque) { x0 = 0; y0 = 0; x1 = W - 1; y1 = H - 1; }
  else for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (data[(y * W + x) * 4 + 3] > 2) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; }
  if (x1 < 0) throw new Error('empty picture');
  const touches = !s.opaque && (x0 === 0 || y0 === 0 || x1 === W - 1 || y1 === H - 1);
  const img = sharp(data, { raw: { width: W, height: H, channels: 4 } }).extract({ left: x0, top: y0, width: x1 - x0 + 1, height: y1 - y0 + 1 });
  const [ax, ay] = s.at ?? [0, 0], w = (x1 - x0 + 1) / k, h = (y1 - y0 + 1) / k, f = v => +v.toFixed(4);
  return { img, touches, meta: { w: f(w), h: f(h), ax: f((ax - bx - x0 / k) / w), ay: f(1 - (ay - by - y0 / k) / h), k, ...(s.opaque ? { opaque: true } : {}) } };
}
let bad = 0;
for (const g of groups) {
  const { sprites } = await import(pathToFileURL(path.join(here, 'sprites', g + '.mjs')).href), file = path.join(man, g + '.json'), t0 = Date.now(); let n = 0;
  const only = want.filter(w => w.startsWith(g + '/')).map(w => w.slice(g.length + 1)), old = read(file), now = {};
  const keep = name => { if (JSON.stringify(now[name]) !== JSON.stringify(old[name])) change(file, all => ({ ...all, [name]: now[name] })); };
  for (const [name, s] of Object.entries(sprites)) {
    for (const [r, e] of EDGE) if (!s.edge && r.test(name)) s.edge = e;
    if (!/^[a-z][a-z0-9]*(_[a-z0-9]+)*$/.test(name)) throw new Error(`bad sprite name ${name}`);
    if (only.length && !only.some(o => name.startsWith(o))) { if (old[name]) now[name] = old[name]; continue; }
    const markup = s.draw(); if (/NaN|undefined/.test(markup)) { console.error(`${g}/${name}: NaN or undefined near ${markup.match(/.{50}(NaN|undefined).{30}/s)?.[0]}`); bad++; }
    const hash = crypto.createHash('sha1').update(JSON.stringify([neutral(markup), s.box, s.at, s.k, s.opaque, ...(s.mask ? ['mask'] : []), s.box[2] > TW && tw(s.k ?? 2) !== TW ? tw(s.k) : 3])).digest('hex').slice(0, 12);
    const dir = s.opaque ? path.join(app, 'backgrounds', name + '.imageset') : path.join(app, atlas(g, name) + '.spriteatlas', name + '.imageset'), pic = name + (s.opaque ? '.jpg' : '.png');
    const [px, py] = s.at ?? [0, 0], marks = s.points && Object.fromEntries(Object.entries(s.points).map(([m, [x, y, tilt = 0, width = 0]]) => [m, [x - px, py - y, -tilt, width].map(v => +v.toFixed(2))]));
    const shadow = async (m) => {                                    // the shape of the finished picture: white, with its transparency
      if (!s.cast) return {}; const sh = path.join(app, atlas(g, name) + '.spriteatlas', 'cast_' + name + '.imageset'), png = path.join(sh, 'cast_' + name + '.png');
      if (old[name]?.cast === s.cast && old[name].hash === m.hash && fs.existsSync(png)) return { cast: s.cast };
      const w = Math.max(1, Math.round(m.w * s.cast)), h = Math.max(1, Math.round(m.h * s.cast)), a = await sharp(path.join(dir, pic)).ensureAlpha().extractChannel(3).resize(w, h, { fit: 'fill' }).raw().toBuffer(), px = Buffer.alloc(w * h * 4, 255);
      for (let i = 0; i < w * h; i++) px[i * 4 + 3] = s.hard ? Math.max(0, Math.min(255, (a[i] - 178) * 3.32)) : a[i];
      fs.mkdirSync(sh, { recursive: true }); await sharp(px, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(png);
      json(path.join(sh, 'Contents.json'), { images: [{ filename: 'cast_' + name + '.png', idiom: 'universal' }], info }); return { cast: s.cast };
    };
    const rim = async (m) => {                                       // what is left of the shape when the same shape is laid over it a little further from the light
      if (!s.edge) return {}; const ed = path.join(app, atlas(g, name) + '.spriteatlas', 'edge_' + name + '.imageset'), png = path.join(ed, 'edge_' + name + '.png'), K = .6;
      if (old[name]?.edge + '' === s.edge + '' && old[name].hash === m.hash && fs.existsSync(png)) return { edge: s.edge };
      const Q = 4, w = Math.max(1, Math.round(m.w * K)), h = Math.max(1, Math.round(m.h * K)), W = w * Q, H = h * Q, a = await sharp(path.join(dir, pic)).ensureAlpha().extractChannel(3).resize(W, H, { fit: 'fill' }).raw().toBuffer(), px = Buffer.alloc(W * H * 4, 255);
      const dx = Math.round(-s.edge[0] * K * Q), dy = Math.round(-s.edge[1] * K * Q);
      for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const i = y * W + x, u = x - dx, v = y - dy, b = u >= 0 && v >= 0 && u < W && v < H ? a[v * W + u] : 0; px[i * 4 + 3] = Math.max(0, a[i] - b) * a[i] / 255; }
      fs.mkdirSync(ed, { recursive: true }); const small = await sharp(px, { raw: { width: W, height: H, channels: 4 } }).extractChannel(3).blur(Q * .6).resize(w, h, { fit: 'fill' }).raw().toBuffer(), done = Buffer.alloc(w * h * 4, 255);
      for (let i = 0; i < w * h; i++) done[i * 4 + 3] = small[i];
      await sharp(done, { raw: { width: w, height: h, channels: 4 } }).png({ compressionLevel: 9 }).toFile(png);
      json(path.join(ed, 'Contents.json'), { images: [{ filename: 'edge_' + name + '.png', idiom: 'universal' }], info }); return { edge: s.edge };
    };
    if (old[name]?.hash === hash && fs.existsSync(path.join(dir, pic))) { const { points, cast, edge, ...rest } = old[name]; now[name] = { ...rest, ...await shadow(rest), ...await rim(rest), ...(marks ? { points: marks } : {}) }; keep(name); continue; }
    while (pool.length < PAGES) await page();
    try {
      const r = await raster(s, markup); fs.mkdirSync(dir, { recursive: true });
      if (s.opaque) await r.img.flatten({ background: '#2F86D6' }).jpeg({ quality: 90, chromaSubsampling: '4:4:4', mozjpeg: true }).toFile(path.join(dir, pic));
      else await r.img.png(s.mask ? { compressionLevel: 9 } : { palette: true, quality: 92, effort: 8, dither: 1, compressionLevel: 9 }).toFile(path.join(dir, pic));
      json(path.join(dir, 'Contents.json'), { images: [{ filename: pic, idiom: 'universal' }], info });
      if (r.touches) console.error(`${g}/${name}: the drawing is cut off by its box`);
      now[name] = { ...r.meta, hash, ...(marks ? { points: marks } : {}) }; Object.assign(now[name], await shadow(now[name]), await rim(now[name])); keep(name); n++;
    } catch (e) { console.error(`${g}/${name}: ${e.message}`); bad++; }
  }
  for (const a of new Set(Object.entries(now).filter(([, m]) => !m.opaque).map(([n]) => atlas(g, n)))) json(path.join(app, a + '.spriteatlas', 'Contents.json'), { info });
  if (Object.values(now).some(m => m.opaque)) json(path.join(app, 'backgrounds', 'Contents.json'), { info });
  for (const name of Object.keys(old)) if (!now[name] && !sprites[name]) for (const d of [path.join(app, atlas(g, name) + '.spriteatlas'), path.join(app, 'backgrounds')]) fs.rmSync(path.join(d, name + '.imageset'), { recursive: true, force: true });
  for (const [name, m] of Object.entries(old)) if (m.edge && !now[name]?.edge) fs.rmSync(path.join(app, atlas(g, name) + '.spriteatlas', 'edge_' + name + '.imageset'), { recursive: true, force: true });
  for (const [name, m] of Object.entries(old)) if (m.cast && !now[name]?.cast) fs.rmSync(path.join(app, atlas(g, name) + '.spriteatlas', 'cast_' + name + '.imageset'), { recursive: true, force: true });
  change(file, all => {                                              // in the order of the source; what somebody else has added meanwhile stays, what is no longer drawn goes
    const out = {}; for (const n of Object.keys(sprites)) if (all[n]) out[n] = all[n];
    for (const n of Object.keys(all)) if (!(n in out) && !(n in old)) out[n] = all[n];
    return out;
  });
  console.log(`${g}: ${Object.keys(now).length} sprites, ${n} drawn, ${((Date.now() - t0) / 1000).toFixed(1)} s`);
  if (sheet) await contact(g, now);
}
await browser?.close(); for (const f of fs.readdirSync(out)) if (f.startsWith(`.t${process.pid}_`)) fs.rmSync(path.join(out, f));
table(); process.exitCode = bad ? 1 : 0;

async function contact(g, now) {                                   // every sprite of a group on one picture, registration point in red
  const list = Object.entries(now), cell = 240, cols = 8, rows = Math.ceil(list.length / cols), comp = [];
  for (const [i, [name, m]] of list.entries()) {
    const f = m.opaque ? path.join(app, 'backgrounds', name + '.imageset', name + '.jpg') : path.join(app, atlas(g, name) + '.spriteatlas', name + '.imageset', name + '.png'), z = Math.min(1, 224 / (m.w * m.k), 196 / (m.h * m.k));
    const w = Math.max(1, Math.round(m.w * m.k * z)), h = Math.max(1, Math.round(m.h * m.k * z)), x = (i % cols) * cell + 8, y = Math.floor(i / cols) * cell + 6;
    comp.push({ input: await sharp(f).resize(w, h).png().toBuffer(), left: x, top: y });
    comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${cell}" height="34"><text x="4" y="13" font-size="13" font-family="DejaVu Sans" fill="#123">${name}</text><text x="4" y="28" font-size="11" font-family="DejaVu Sans" fill="#345">${Math.round(m.w)} x ${Math.round(m.h)}</text></svg>`), left: x - 4, top: y + 198 });
    const px = x + m.ax * w, py = y + (1 - m.ay) * h; if (px >= x - 6 && py >= y - 6 && px < x + cell - 14 && py < y + cell - 14) comp.push({ input: Buffer.from('<svg xmlns="http://www.w3.org/2000/svg" width="9" height="9"><circle cx="4.5" cy="4.5" r="3.6" fill="red" stroke="white"/></svg>'), left: Math.max(0, Math.round(px - 4)), top: Math.max(0, Math.round(py - 4)) });
  }
  await sharp({ create: { width: cols * cell, height: rows * cell, channels: 3, background: '#9FD3DA' } }).composite(comp).png().toFile(path.join(out, g + '.png')); console.log(`  sheet: Art/out/${g}.png`);
}
function table() {                                                 // the Swift side: one constant per sprite, one array per animation
  const camel = s => s.replace(/_([a-z0-9])/g, (_, c) => c.toUpperCase()), one = new Map(), seq = new Map(), all = new Map(), marks = [], casts = [], edges = [];
  for (const f of fs.readdirSync(man).filter(f => f.endsWith('.json')).sort()) for (const [name, m] of Object.entries(JSON.parse(fs.readFileSync(path.join(man, f))))) {
    const a = atlas(f.slice(0, -5), name), more = also(name); if (!m.opaque) for (const x of [a, ...(more ? [more] : [])]) (all.get(x) ?? all.set(x, []).get(x)).push(name);
    const code = `Sprite("${name}", ${m.w}, ${m.h}, ${m.ax}, ${m.ay})`, q = name.match(/^(.*)_(\d+)$/); if (one.has(name)) throw new Error(`sprite name used twice: ${name}`); one.set(name, code);
    if (m.cast) { casts.push(`        "${name}": Sprite("cast_${name}", ${m.w}, ${m.h}, ${m.ax}, ${m.ay}),`); for (const x of [a, ...(more ? [more] : [])]) all.get(x).push('cast_' + name); }
    if (m.edge) { edges.push(`        "${name}": Sprite("edge_${name}", ${m.w}, ${m.h}, ${m.ax}, ${m.ay}),`); for (const x of [a, ...(more ? [more] : [])]) all.get(x).push('edge_' + name); }
    for (const [k, v] of Object.entries(m.points ?? {})) marks.push(`        "${name}/${k}": Mark(${v.join(', ')}),`);
    if (q) (seq.get(q[1]) ?? seq.set(q[1], []).get(q[1])).push([+q[2], code]);
  }
  const groups = [...all].sort((a, b) => a[0] < b[0] ? -1 : 1), lines = [...one].filter(([n]) => !/_\d+$/.test(n)).map(([n, c]) => `    static let ${camel(n)} = ${c}`), arr = [...seq].map(([n, l]) => `    static let ${camel(n)}: [Sprite] = [\n${l.sort((a, b) => a[0] - b[0]).map(x => `        ${x[1]},`).join('\n')}\n    ]`);
  const swift = path.join(here, '../Game/Sources/CuvenGame/Sprites.generated.swift');       // written beside it and moved, so that nobody ever compiles half a list
  fs.writeFileSync(path.join(man, `.swift${process.pid}`), `// Written by Art/export.mjs. Do not edit.\n// name, width and height in art units, registration point as a SpriteKit anchor.\n\nextension Sprite {\n${[...lines, ...arr].join('\n')}\n
    /// Names of all pictures of one atlas, for loading them ahead of time.\n    static let groups: [String: [String]] = [\n${groups.map(([g, l]) => `        "${g}": "${l.join(' ')}".split(separator: " ").map(String.init),`).join('\n')}\n    ]\n    /// Marked places in the pictures, for Sprite.mark.\n    static let marks: [String: Mark] = [${marks.length ? `\n${marks.join('\n')}\n    ` : ':'}]\n    /// Plain white shapes for shadows, for Sprite.cast.\n    static let casts: [String: Sprite] = [${casts.length ? `\n${casts.join('\n')}\n    ` : ':'}]\n    /// Bright rims on the side of the light, for Shade.edge.\n    static let edges: [String: Sprite] = [${edges.length ? `\n${edges.join('\n')}\n    ` : ':'}]\n}\n`);
  fs.renameSync(path.join(man, `.swift${process.pid}`), swift);
}
