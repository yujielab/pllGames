// Renders the 3D models to toon frames.   node render.mjs                all sequences
//                                         node render.mjs bun_turn fall  only names that start so
//                                         node render.mjs bun_turn_3     one frame
// Writes frames/<name>_<i>.png (2 pixels per unit) and frames/index.json (box in units, origin = registration point, content hash).
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import crypto from 'crypto'; import { fileURLToPath } from 'url'; import sharp from 'sharp';
const { chromium } = createRequire(import.meta.url)('playwright'), here = path.dirname(fileURLToPath(import.meta.url)), art = path.join(here, '..'), dir = path.join(here, 'frames'), want = process.argv.slice(2);
fs.mkdirSync(dir, { recursive: true }); const file = path.join(dir, 'index.json'), index = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file)) : {};
const b = await chromium.launch({ args: ['--use-angle=swiftshader', '--use-gl=angle', '--ignore-gpu-blocklist', '--enable-unsafe-swiftshader'] });
try {
  const p = await b.newPage(); p.on('console', m => m.text().includes('GPU stall') || console.log('page:', m.text())); p.on('pageerror', e => console.error('page error:', e.message));
  await p.route('http://art.local/**', r => { const u = new URL(r.request().url()).pathname; if (u === '/') return r.fulfill({ contentType: 'text/html', body: `<!doctype html><script type="importmap">{"imports":{"three":"/three/node_modules/three/build/three.module.js","three/addons/":"/three/node_modules/three/examples/jsm/"}}</script><script type="module">import '/three/src/main.js'</script>` }); const f = path.join(art, u); return fs.existsSync(f) ? r.fulfill({ contentType: 'text/javascript', body: fs.readFileSync(f) }) : r.fulfill({ status: 404 }); });
  await p.goto('http://art.local/'); await p.waitForFunction(() => window.SEQS, null, { timeout: 30000 });
  const all = await p.evaluate(() => Object.entries(SEQS).map(([n, s]) => [n, s.n]));
  for (const [n, cnt] of all) for (let i = 0; i < cnt; i++) { const name = `${n}_${i}`; if (want.length && !want.some(w => /_\d+$/.test(w) ? w === name : name.startsWith(w))) continue; const t = Date.now();
    const r = await p.evaluate(([n, i]) => shootFrame(n, i), [n, i]), raw = Buffer.from(r.data, 'base64'), png = await sharp(raw, { raw: { width: r.w, height: r.h, channels: 4 } }).png({ compressionLevel: 9 }).toBuffer();
    fs.writeFileSync(path.join(dir, name + '.png'), png); index[name] = { box: r.box, hash: crypto.createHash('sha1').update(raw).digest('hex').slice(0, 12) }; console.log(name, `${Date.now() - t} ms`); fs.writeFileSync(file, JSON.stringify(index, null, 1) + '\n'); }
  for (const k of Object.keys(index)) { const [, n, i] = k.match(/^(.*)_(\d+)$/), s = all.find(a => a[0] === n); if (!s || +i >= s[1]) { delete index[k]; fs.rmSync(path.join(dir, k + '.png'), { force: true }); } }
  fs.writeFileSync(file, JSON.stringify(index, null, 1) + '\n');
} finally { await b.close(); }
