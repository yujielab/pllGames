// Films the running game, frame by frame, with its sound.
//   node film.mjs out.mp4 --device duo --lang zh --fps 30 --scale 1 --before "…" --do "match" --wait 5 --tap x,y …      (same steps as shoot.mjs)
//   node film.mjs out.mp4 --play play.mjs …      play.mjs exports default async (g) => { … } and moves the game with g.step/g.tap/g.command
// Also writes out.wav (the mix), and prints how loud it is.
import { browser } from './drive.mjs'
import { spawn, execFileSync } from 'node:child_process'
import { writeFileSync, rmSync } from 'node:fs'
import { resolve } from 'node:path'
import { pathToFileURL } from 'node:url'

export async function film(out, o, act) {
  const b = await browser(), g = await b.open(o), fps = o.fps ?? 30, tmp = out.replace(/\.\w+$/, '.video.mp4'), wav = out.replace(/\.\w+$/, '.wav')
  const ff = spawn('ffmpeg', ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(fps), '-c:v', 'mjpeg', '-i', '-', '-vf', 'pad=ceil(iw/2)*2:ceil(ih/2)*2', '-c:v', 'libx264', '-preset', 'veryfast', '-crf', String(o.crf ?? 20), '-pix_fmt', 'yuv420p', tmp], { stdio: ['pipe', 'inherit', 'inherit'] }), ended = new Promise((r) => ff.on('close', r))
  await g.step(); const from = await g.page.evaluate(() => { game.events = game.events.slice(-60); return game.time }); let frames = 0, clock = 0
  const plain = g.step
  g.step = async (s = 1 / 60) => {                                              // time in 1/60 s; a picture for every frame of the film
    let n = Math.max(1, Math.round(s * 60))
    while (n > 0) {
      const k = Math.min(n, Math.max(1, Math.round((frames + 1) * 60 / fps) - clock)); await plain(k / 60); clock += k; n -= k
      if (clock >= Math.round((frames + 1) * 60 / fps)) { const jpg = await g.page.evaluate(() => new Promise((r) => document.querySelector('canvas').toBlob((b) => { const f = new FileReader(); f.onload = () => r(f.result.slice(f.result.indexOf(',') + 1)); f.readAsDataURL(b) }, 'image/jpeg', .93))); if (!ff.stdin.write(Buffer.from(jpg, 'base64'))) await new Promise((r) => ff.stdin.once('drain', r)); frames++ }
    }
  }
  await act(g); ff.stdin.end(); await ended
  const seconds = frames / fps, m = await g.page.evaluate(async ([from, seconds]) => { const { mix } = await import('/mix.js'), r = await mix(game.events, from, seconds); let s = ''; const u = new Uint8Array(r.wav); for (let i = 0; i < u.length; i += 32768) s += String.fromCharCode(...u.subarray(i, i + 32768)); return { b: btoa(s), peak: r.peak, over: r.over, missing: [...game.missing], sounds: game.events.filter((e) => e[0] >= from && e[1] !== 4).map(([t, k, x]) => [t - from, (['', '', 'loop ', 'music ', '', 'feel '][k] ?? 'hush ') + x]) } }, [from, seconds])
  writeFileSync(wav, Buffer.from(m.b, 'base64')); execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', tmp, '-i', wav, '-c:v', 'copy', '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart', out]); rmSync(tmp)
  await b.close(); return { out, seconds, peak: +m.peak.toFixed(2), samplesOver: m.over, missing: m.missing, errors: g.errors, sounds: m.sounds }
}
if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [, , out, ...args] = process.argv, o = { device: 'duo', scale: 1, lang: 'zh', before: [] }, steps = []; let play
  for (let i = 0; i < args.length; i += 2) { const k = args[i].replace(/^--/, ''), v = args[i + 1]; if (k === 'device') o.device = v.includes(',') ? v.split(',').map(Number) : v; else if (['scale', 'fps', 'crf', 'seed'].includes(k)) o[k] = +v; else if (k === 'lang') o.lang = v; else if (k === 'before') o.before.push(v); else if (k === 'play') play = (await import(pathToFileURL(resolve(v)).href)).default; else steps.push([k, v]) }
  const { act } = await import('./steps.mjs'); const { sounds, ...r } = await film(resolve(out), o, async (g) => { await act(g, steps); await play?.(g) }); console.log(JSON.stringify(r))
}
