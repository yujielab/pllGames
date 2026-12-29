// Films two phones that play each other through the real server code, one above the other, with the sound of the upper one.
//   node together.mjs plan.mjs out.mp4 [--scale 1.5] [--fps 30] [--look]
// A plan exports default async (t) => { … }. t.w is the world of phones.mjs, t.A and t.B are the two phones, and
//   await t.scene('words between the two pictures', async () => { … })   films what happens in there as one scene with a soft cut before and after it.
// Everything outside of a scene goes by without being filmed. --look films nothing and only prints when each scene happens: the same plan always runs the same way.
import { browser } from './drive.mjs'
import { world, known } from './phones.mjs'
import { spawn, execFileSync } from 'node:child_process'
import { mkdirSync, rmSync, writeFileSync, readFileSync } from 'node:fs'
import { resolve, join, dirname } from 'node:path'
import { fileURLToPath, pathToFileURL } from 'node:url'

const [, , plan, out, ...args] = process.argv, opt = (k, v) => { const i = args.indexOf('--' + k); return i < 0 ? v : args[i + 1] }
const scale = +opt('scale', 1.5), fps = +opt('fps', 30), isLook = args.includes('--look'), font = join(dirname(fileURLToPath(import.meta.url)), '../Art/fonts/ZCOOLKuaiLe.ttf')
const story = (await import(pathToFileURL(resolve(plan)).href)).default, tmp = resolve(out).replace(/\.\w+$/, '.parts'), parts = []
const b = await browser(), w = await world(b), on = (name, chef, o = {}) => w.on({ name, device: 'duo', lang: opt('lang', 'zh'), profile: known(chef), scale: isLook ? 1 : scale, ...o })
const A = await on('A', 0, story.A), B = await on('B', 1, story.B), run = w.run
rmSync(tmp, { recursive: true, force: true }); mkdirSync(tmp, { recursive: true })

/** The band with the words between the two pictures. */
async function band(text, file) {
  const page = await A.page.context().browser().newPage({ viewport: { width: A.width, height: 64 }, deviceScaleFactor: scale })
  await page.setContent(`<style>@font-face{font-family:K;src:url(data:font/ttf;base64,${readFileSync(font).toString('base64')})}body{margin:0;height:64px;background:#17355E;color:#FFFDF6;font:30px K;display:grid;place-items:center;white-space:pre}</style>${text}`)
  await page.evaluate(() => document.fonts.ready); await page.screenshot({ path: file }); await page.close()
}
const picture = (p) => p.page.evaluate(() => new Promise((r) => document.querySelector('canvas').toBlob((x) => { const f = new FileReader(); f.onload = () => r(f.result.split(',')[1]); f.readAsDataURL(x) }, 'image/jpeg', 0.93)))
/** The clock of the whole film. Filmed or not, it runs in the same small steps: so the same plan always plays the same match, whatever of it is filmed. */
let next, take = null
w.run = async (s) => {
  for (const end = w.server.t + s * 1000; w.server.t < end - 0.5;) {
    next ??= w.server.t; await run((Math.min(end, next) - w.server.t) / 1000)
    if (w.server.t < next - 0.5) continue
    const shots = await Promise.all([A, B].map(async (p) => { if (!p.isAsleep) { await p.step(1 / 60); p.done++ } return take && picture(p) }))
    take?.(shots); next += 1000 / fps
  }
}

const t = {
  w, A, B,
  async scene(words, act) {
    const from = await A.page.evaluate(() => game.time), began = w.server.t; let frames = 0
    if (isLook) { await act(); console.log(`${(began / 1000).toFixed(1)} s, ${((w.server.t - began) / 1000).toFixed(1)} s long: ${words}`); return }
    const n = parts.length, file = join(tmp, String(n)), size = (x) => 2 * Math.round(x * scale / 2)
    await band(words, file + '.png')
    const pipes = ['a', 'b'].map((k) => spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', `scale=${size(A.width)}:-2`, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '14', `${file}${k}.mp4`], { stdio: ['pipe', 'inherit', 'inherit'] }))
    const ended = pipes.map((f) => new Promise((ok) => f.on('close', ok)))
    take = (shots) => { shots.forEach((s, i) => pipes[i].stdin.write(Buffer.from(s, 'base64'))); frames++ }
    try { await act() } finally { take = null }
    pipes.forEach((f) => f.stdin.end()); await Promise.all(ended)
    const seconds = frames / fps, wav = await A.page.evaluate(async ([from, seconds]) => { const { mix } = await import('/mix.js'), r = await mix(game.events, from, seconds), u = new Uint8Array(r.wav); let s = ''; for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return btoa(s) }, [from, seconds])
    writeFileSync(file + '.wav', Buffer.from(wav, 'base64'))
    const cut = 0.14, fade = (k) => `${k}fade=t=in:d=${cut}${k ? '' : ':color=0x17355E'},${k}fade=t=out:st=${(seconds - cut).toFixed(3)}:d=${cut}${k ? '' : ':color=0x17355E'}`
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file + 'a.mp4', '-loop', '1', '-framerate', String(fps), '-i', file + '.png', '-i', file + 'b.mp4', '-i', file + '.wav', '-filter_complex',
      `[0:v]${fade('')}[a];[2:v]${fade('')}[b];[1:v]scale=${size(A.width)}:-2[m];[a][m][b]vstack=inputs=3:shortest=1,format=yuv420p[v];[3:a]${fade('a')}[s]`,
      '-map', '[v]', '-map', '[s]', '-c:v', 'libx264', '-preset', 'medium', '-crf', '20', '-c:a', 'pcm_s16le', '-t', String(seconds), file + '.mov'])
    parts.push(file + '.mov'); console.log(`${(began / 1000).toFixed(1)} s, ${seconds.toFixed(1)} s long: ${words}`)
  },
}
await story(t)
if (!isLook) {
  writeFileSync(join(tmp, 'list'), parts.map((p) => `file '${p}'`).join('\n'))
  execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', join(tmp, 'list'), '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-movflags', '+faststart', resolve(out)]); rmSync(tmp, { recursive: true, force: true })
  console.log(JSON.stringify({ out: resolve(out), errors: [...A.errors, ...B.errors] }))
}
await w.close(); await b.close()
