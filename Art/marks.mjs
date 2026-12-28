// Puts a trial pile of toppings on every picture that has a mark "crown", to see whether it sits well.   node marks.mjs cuven [name begins with ...]
import fs from 'fs'; import path from 'path'; import { fileURLToPath } from 'url'; import sharp from 'sharp';
const here = path.dirname(fileURLToPath(import.meta.url)), app = path.join(here, '../App/Art.xcassets'), man = path.join(here, 'manifest'), [group, only = ''] = process.argv.slice(2);
const files = {}; for (const a of fs.readdirSync(app)) if (a.endsWith('.spriteatlas')) for (const s of fs.readdirSync(path.join(app, a))) if (s.endsWith('.imageset')) files[s.slice(0, -9)] = path.join(app, a, s, s.slice(0, -9) + '.png');
const read = (g) => JSON.parse(fs.readFileSync(path.join(man, g + '.json'))), food = read('food'), all = Object.entries(read(group)).filter(([n]) => n.startsWith(only)), marked = all.filter(([, m]) => m.points?.crown);
// from bottom to top; the number is the step to the next one in units of the food pictures
const PILE = [['layer_lettuce', 20], ['layer_egg', 12], ['layer_bun_top', 0]], C = 300, cols = 6, comp = [];
for (const [i, [name, m]] of marked.entries()) {
  const z = Math.min(1, (C - 70) / m.w, (C - 90) / m.h), ox = (i % cols) * C + (C - m.w * z) / 2, oy = Math.floor(i / cols) * C + C - 24 - m.h * z, w = Math.round(m.w * z), h = Math.round(m.h * z);
  comp.push({ input: await sharp(files[name]).resize(w, h, { fit: 'fill' }).png().toBuffer(), left: Math.round(ox), top: Math.round(oy) });
  const [x, y, tilt, width] = m.points.crown, px = ox + m.ax * m.w * z + x * z, py = oy + (1 - m.ay) * m.h * z - y * z, s = width * 1.3 / 240 * z, a = -tilt * Math.PI / 180; let up = 0;
  for (const [n, step] of PILE) {
    const f = food[n], fw = Math.max(1, Math.round(f.w * s)), fh = Math.max(1, Math.round(f.h * s)), D = Math.ceil(Math.hypot(fw, fh)) * 2 + 4;           // a square with the registration point in its middle, turned around it
    const sq = await sharp({ create: { width: D, height: D, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite([{ input: await sharp(files[n]).resize(fw, fh, { fit: 'fill' }).png().toBuffer(), left: Math.round(D / 2 - f.ax * fw), top: Math.round(D / 2 - (1 - f.ay) * fh) }]).png().toBuffer();
    const t = await sharp(sq).rotate(-tilt, { background: { r: 0, g: 0, b: 0, alpha: 0 } }).png().toBuffer({ resolveWithObject: true }), qx = px + Math.sin(a) * up * s, qy = py - Math.cos(a) * up * s;
    comp.push({ input: t.data, left: Math.round(qx - t.info.width / 2), top: Math.round(qy - t.info.height / 2) }); up += step;
  }
  comp.push({ input: Buffer.from(`<svg xmlns="http://www.w3.org/2000/svg" width="${C}" height="20"><text x="6" y="14" font-size="13" font-family="DejaVu Sans" fill="#123">${name}</text></svg>`), left: (i % cols) * C, top: Math.floor(i / cols) * C + C - 20 });
}
const W = cols * C, H = Math.max(1, Math.ceil(marked.length / cols)) * C, P = 300;                                                                  // room around the sheet, so that nothing sticks out of it
if (marked.length) await sharp(await sharp({ create: { width: W + 2 * P, height: H + 2 * P, channels: 3, background: '#9FD3DA' } }).composite(comp.map((c) => ({ ...c, left: c.left + P, top: c.top + P }))).png().toBuffer()).extract({ left: P, top: P, width: W, height: H }).png().toFile(path.join(here, 'out', `marks_${group}.png`));
console.log(`${marked.length} marked: Art/out/marks_${group}.png\nwithout a mark: ${all.filter(([, m]) => !m.points?.crown).map(([n]) => n).join(' ')}`);
