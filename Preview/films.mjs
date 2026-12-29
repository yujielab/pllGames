// Films the great scenes of the game with their sound and cuts each film into contact sheets with the time on every picture, so that it can be judged without a player.
//   node films.mjs outdir [names…|all] [--devices duo,iphone] [--langs zh] [--jobs 2]
// films.json: name -> { steps as in shoot.mjs, fps (30), sheet: pictures per second on the sheets }
// Writes <name>_<device>_<lang>.mp4, .wav, _01.jpg …, and .txt with the time of every sound.
import { film } from './film.mjs'
import { act } from './steps.mjs'
import { execFileSync } from 'node:child_process'
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import { join, dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
const here = dirname(fileURLToPath(import.meta.url)), all = JSON.parse(readFileSync(join(here, 'films.json'))), [, , out, ...a] = process.argv, opts = { devices: 'duo', langs: 'zh', jobs: '1' }, names = []
for (let i = 0; i < a.length; i++) if (a[i].startsWith('--')) opts[a[i].slice(2)] = a[++i]; else names.push(a[i])
const wide = names.length && names[0] !== 'all' ? names : Object.keys(all); for (const n of wide) if (!all[n]) throw new Error('no film ' + n)
mkdirSync(out, { recursive: true }); const jobs = wide.flatMap((n) => opts.devices.split(',').flatMap((d) => opts.langs.split(',').map((l) => [n, d, l])))
await Promise.all(Array.from({ length: +opts.jobs }, async () => {
  for (let j; (j = jobs.shift());) try {
    const [n, device, lang] = j, f = all[n], file = join(out, `${n}_${device}_${lang}`), r = await film(file + '.mp4', { device, lang, scale: 1, fps: f.fps ?? 30, before: [] }, (g) => act(g, f.steps))
    const level = {}, heard = r.sounds.filter(([, s]) => { const [name, v] = s.split('|'); if (!name.startsWith('loop')) return true; const old = level[name] ?? 0; if (Math.abs(v - old) < .3 && !(+v === 0 && old > 0)) return false; level[name] = +v; return true })   // a loop only when it changes much
    writeFileSync(file + '.txt', heard.map(([t, s]) => t.toFixed(2).padStart(7) + '  ' + s).join('\n') + '\n')
    const [w, h] = execFileSync('ffprobe', ['-v', 'error', '-select_streams', 'v', '-show_entries', 'stream=width,height', '-of', 'csv=p=0', file + '.mp4']).toString().split(',').map(Number), cols = 4, cell = 480, rows = Math.max(3, Math.floor(1900 / (cell * h / w)))
    execFileSync('ffmpeg', ['-y', '-loglevel', 'error', '-i', file + '.mp4', '-vf', `fps=${f.sheet},scale=${cell}:-2,drawtext=text='%{pts\\:flt}':x=6:y=h-th-6:fontsize=17:fontcolor=white:box=1:boxcolor=black@0.65:boxborderw=3,tile=${cols}x${rows}:padding=4:color=black`, '-q:v', '4', file + '_%02d.jpg'])
    console.log(JSON.stringify({ film: `${n} ${device} ${lang}`, seconds: +r.seconds.toFixed(1), peak: r.peak, samplesOver: r.samplesOver, missing: r.missing, errors: r.errors }))
  } catch (e) { process.exitCode = 1; console.log(JSON.stringify({ film: j.join(' '), broken: String(e?.message ?? e).slice(0, 600) })) }      // the others are still wanted
}))
