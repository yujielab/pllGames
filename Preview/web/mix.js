// Mixes the sounds of a filmed game without playing them. events: [time, kind, text] as host.js records them. Returns a stereo WAV.
import { LEVEL, DUCK } from '/audio.js'
export async function mix(events, from, seconds, { rate = 44100, only = null } = {}) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate), effects = ctx.createGain(), music = ctx.createGain(), duck = ctx.createGain(), files = new Map()
  effects.connect(ctx.destination); music.connect(duck); duck.connect(ctx.destination); if (only === 'music') effects.gain.value = 0; if (only === 'effects') music.gain.value = 0
  const load = (n) => { if (!files.has(n)) files.set(n, fetch(`/sounds/${n}.${n.startsWith('music_') ? 'flac' : 'wav'}`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)); return files.get(n) }
  const node = (b, t, { volume, rate = 1, pan = 0, loop = false, to, fade = 0 }) => { const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); s.buffer = b; s.loop = loop; s.playbackRate.value = rate; p.pan.value = pan; g.gain.setValueAtTime(fade ? 0 : volume, t); if (fade) g.gain.linearRampToValueAtTime(volume, t + fade); s.connect(g).connect(p).connect(to); s.start(t); return { s, g } }
  const loops = new Map(); let track = null
  for (const [time, kind, text] of events) {
    const t = Math.max(0, time - from), f = text.split('|'); if (t >= seconds) break
    if (kind === 1 && time >= from) { const b = await load(f[0]); if (b) { node(b, t, { volume: +f[1], rate: +f[2], pan: +f[3], to: effects }); if (DUCK.has(f[0])) { duck.gain.setTargetAtTime(.63, t, .04); duck.gain.setTargetAtTime(1, t + Math.min(b.duration, 2.5), .25) } } }
    else if (kind === 2) { let l = loops.get(f[0]); const v = +f[1]; if (!l) { if (v <= 0) continue; const b = await load(f[0]); if (!b) continue; l = node(b, t, { volume: v, rate: +f[2], loop: true, to: effects, fade: .06 }); loops.set(f[0], l) } else if (v <= 0) { l.g.gain.setTargetAtTime(0, t, .03); l.s.stop(t + .3); loops.delete(f[0]) } else { l.g.gain.setTargetAtTime(v, t, .05); l.s.playbackRate.setTargetAtTime(+f[2], t, .05) } }
    else if (kind === 3) { if (track?.name === f[0]) continue; const fade = Math.max(.03, +f[1]); if (track) { track.g.gain.setTargetAtTime(0, t, fade / 3); track.s.stop(t + fade * 2) } track = null; const b = f[0] && await load(f[0]); if (b) { const next = f[2] && await load(f[2]); track = { name: f[0], ...node(b, t, { volume: LEVEL[f[0]] ?? .7, loop: !f[2], to: music, fade }) }; if (next) { track = { name: f[2], ...node(next, t + b.duration, { volume: LEVEL[f[2]] ?? .7, loop: true, to: music }) } } } }
    else if (kind === 4) { effects.gain.setTargetAtTime(only === 'music' ? 0 : +f[0], t, .02); music.gain.setTargetAtTime(only === 'effects' ? 0 : +f[1], t, .02) }
  }
  const out = await ctx.startRendering(), L = out.getChannelData(0), R = out.getChannelData(1), n = L.length, buf = new DataView(new ArrayBuffer(44 + n * 4)), txt = (o, s) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)))
  txt(0, 'RIFF'); buf.setUint32(4, 36 + n * 4, true); txt(8, 'WAVEfmt '); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 2, true); buf.setUint32(24, rate, true); buf.setUint32(28, rate * 4, true); buf.setUint16(32, 4, true); buf.setUint16(34, 16, true); txt(36, 'data'); buf.setUint32(40, n * 4, true)
  let over = 0, peak = 0; for (let i = 0; i < n; i++) for (const [c, d] of [[0, L], [1, R]]) { const v = d[i]; if (Math.abs(v) > peak) peak = Math.abs(v); if (Math.abs(v) > 1) over++; buf.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, v)) * 32767, true) }
  return { wav: buf.buffer, peak, over }
}
