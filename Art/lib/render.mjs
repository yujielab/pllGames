// Usage: node render.mjs <in.mjs|in.svg> <out.png> [scale=1] [crop=x,y,w,h]
// An .mjs input must default-export an SVG string, or a function that returns one.
import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), fonts = path.resolve(here, '../fonts');
const [, , input, output, scale = '1', crop] = process.argv;
let svg;
if (/\.m?js$/.test(input)) { const m = await import(pathToFileURL(path.resolve(input)).href + `?t=${process.hrtime.bigint()}`); svg = typeof m.default === 'function' ? await m.default() : m.default; }
else svg = fs.readFileSync(input, 'utf8');
if (typeof svg !== 'string' || !svg.includes('<svg')) { console.error('input did not produce an <svg> string'); process.exit(1); }
if (/NaN|undefined/.test(svg)) console.error('WARNING: SVG contains NaN or undefined near:', svg.match(/.{60}(NaN|undefined).{40}/s)?.[0]);
const vb = svg.match(/viewBox="([\d.\s-]+)"/)[1].trim().split(/\s+/).map(Number), W = Math.ceil(vb[2]), H = Math.ceil(vb[3]);
const face = (n, file) => `@font-face{font-family:${n};src:url("${pathToFileURL(path.join(fonts, file)).href}")}`;
const css = [face('KuaiLe', 'ZCOOLKuaiLe.ttf'), face('HuangYou', 'ZCOOLQingKeHuangYou.ttf'), face('Lilita', 'LilitaOne.ttf'), face('Titan', 'TitanOne.ttf'), face('Chango', 'Chango.ttf'), face('Baloo', 'Baloo2-ExtraBold.ttf'), face('Fredoka', 'Fredoka-SemiBold.ttf'), face('NotoBlack', 'NotoSansSC-Black.ttf')].join('');
const tmp = path.join(path.dirname(path.resolve(output)), `.r${process.pid}.html`);
fs.mkdirSync(path.dirname(path.resolve(output)), { recursive: true });
fs.writeFileSync(tmp, `<!doctype html><meta charset="utf-8"><style>${css}*{margin:0}svg{display:block}</style>${svg}`);
const b = await chromium.launch();
try {
  const p = await b.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: +scale });
  await p.goto(pathToFileURL(tmp).href); await p.evaluate(() => document.fonts.ready);
  const o = { path: output, omitBackground: true };
  if (crop) { const [x, y, width, height] = crop.split(',').map(Number); o.clip = { x, y, width, height }; }
  await p.screenshot(o); console.log(`${output} ${Math.round((crop ? +crop.split(',')[2] : W) * scale)}x${Math.round((crop ? +crop.split(',')[3] : H) * scale)}`);
} finally { await b.close(); fs.rmSync(tmp, { force: true }); }
