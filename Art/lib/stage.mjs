// Usage: node stage.mjs <in.mjs> <out.png> [scale=2]. in.mjs exports W, H and stages = [() => svgBody, ...], back to front.
// Pictures are rastered in 768 x 540 tiles: a full 2x frame with many paint filters makes Chromium drop tiles silently.
// Every stage is drawn over the flattened picture so far, so blend modes keep working and Chromium never has to raster too many filters at once.
import { execFileSync } from 'child_process'; import { createRequire } from 'module'; import fs from 'fs'; import path from 'path'; import { pathToFileURL, fileURLToPath } from 'url';
const { chromium } = createRequire(import.meta.url)('playwright');
const here = path.dirname(fileURLToPath(import.meta.url)), fonts = path.resolve(here, '../fonts'), [, , input, output, scale = '2', name = 'stages'] = process.argv;
const m = await import(pathToFileURL(path.resolve(input)).href), W = m.W ?? 1536, H = m.H ?? 1080, list = m[name];
const face = (n, file) => `@font-face{font-family:${n};src:url("${pathToFileURL(path.join(fonts, file)).href}")}`;
const css = [face('KuaiLe', 'ZCOOLKuaiLe.ttf'), face('HuangYou', 'ZCOOLQingKeHuangYou.ttf'), face('Lilita', 'LilitaOne.ttf'), face('Titan', 'TitanOne.ttf'), face('Chango', 'Chango.ttf'), face('Baloo', 'Baloo2-ExtraBold.ttf'), face('Fredoka', 'Fredoka-SemiBold.ttf'), face('NotoBlack', 'NotoSansSC-Black.ttf')].join('');
const dir = path.dirname(path.resolve(output)), tag = `.st${process.pid}`, tmp = path.join(dir, tag + '.html'); fs.mkdirSync(dir, { recursive: true });
const b = await chromium.launch(); let base = '', used = [];
try {
  const TW = Math.min(W, +(process.env.TW ?? 768)), TH = Math.min(H, +(process.env.TH ?? 540)), k = +scale;
  const pages = await Promise.all([0, 1, 2, 3].map(() => b.newPage({ viewport: { width: TW, height: TH }, deviceScaleFactor: k })));
  for (let i = 0; i < list.length; i++) {
    const body = list[i](); if (/NaN|undefined/.test(body)) console.error('WARNING: stage', i, 'contains NaN or undefined near:', body.match(/.{60}(NaN|undefined).{40}/s)?.[0]);
    const img = base ? `<image href="${pathToFileURL(base).href}" x="0" y="0" width="${W}" height="${H}"/>` : '', args = ['-size', `${W * k}x${H * k}`, 'xc:none'];
    const tiles = []; for (let y = 0; y < H; y += TH) for (let x = 0; x < W; x += TW) tiles.push([x, y]);
    const files = tiles.map(([x, y]) => path.join(dir, `${tag}_${i}_${x}_${y}`)); used.push(...files.flatMap(f => [f + '.png', f + '.html']));
    await Promise.all(pages.map(async (p, n) => { for (let t = n; t < tiles.length; t += pages.length) { const [x, y] = tiles[t];
      fs.writeFileSync(files[t] + '.html', `<!doctype html><meta charset="utf-8"><style>${css}*{margin:0}svg{display:block}</style><svg xmlns="http://www.w3.org/2000/svg" width="${TW}" height="${TH}" viewBox="${x} ${y} ${TW} ${TH}">${img}${body}</svg>`);
      await p.goto(pathToFileURL(files[t] + '.html').href); await p.evaluate(() => document.fonts.ready); await p.screenshot({ path: files[t] + '.png', omitBackground: true }); } }));
    tiles.forEach(([x, y], t) => args.push(files[t] + '.png', '-geometry', `+${x * k}+${y * k}`, '-compose', 'copy', '-composite'));
    base = path.join(dir, `${tag}_${i}.png`); execFileSync('convert', [...args, '-define', 'png:compression-level=1', base]); used.push(base);
  }
  fs.copyFileSync(base, output); console.log(`${output} ${W * scale}x${H * scale} (${list.length} stages)`);
} finally { await b.close(); for (const f of [tmp, ...used]) fs.rmSync(f, { force: true }); }
