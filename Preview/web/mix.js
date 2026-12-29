// Mixes the sounds of a filmed game without playing them. events: [time, kind, text] as host.js records them (5 = what the hands feel, silent here). Returns a stereo WAV.
import { DUCK, ROOM, piece, takesOf } from '/audio.js'
export async function mix(events, from, seconds, { rate = 44100, only = null } = {}) {
  const ctx = new OfflineAudioContext(2, Math.ceil(seconds * rate), rate), effects = ctx.createGain(), endless = ctx.createGain(), music = ctx.createGain(), duck = ctx.createGain(), files = new Map(), ducks = [], hushes = []
  effects.connect(ctx.destination); endless.connect(effects); music.connect(duck); duck.connect(ctx.destination); effects.gain.value = only === 'music' ? 0 : ROOM; if (only === 'effects') music.gain.value = 0
  const load = (n) => { if (!files.has(n)) files.set(n, fetch(`/sounds/${n}.${n.startsWith('music_') ? 'flac' : 'wav'}`).then((r) => r.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).catch(() => null)); return files.get(n) }
  // The panner takes 3 dB away in the middle; the live mixer does not, so they are given back.
  const node = (b, t, { volume, rate = 1, pan = 0, loop = false, to, fade = 0 }) => { const s = ctx.createBufferSource(), g = ctx.createGain(), p = ctx.createStereoPanner(); volume *= Math.SQRT2; s.buffer = b; s.loop = loop; s.playbackRate.value = rate; p.pan.value = pan; g.gain.setValueAtTime(fade ? 0 : volume, t); if (fade) g.gain.linearRampToValueAtTime(volume, t + fade); s.connect(g).connect(p).connect(to); s.start(t); return { s, g } }
  const take = await fetch('/sounds.json').then((r) => r.json()).then(takesOf).catch(() => (n) => n)
  const loops = new Map(); let track = null, next = null
  for (const [time, kind, text] of events) {
    const t = Math.max(0, time - from), f = text.split('|'); if (t >= seconds) break
    if (kind === 1 && time >= from) { const b = await load(take(f[0])); if (b) { node(b, t, { volume: +f[1], rate: +f[2], pan: +f[3], to: effects }); if (+f[1] > .5 && DUCK.has(f[0])) ducks.push([t, t + Math.min(b.duration, 2.5)]) } }
    else if (kind === 2) { let l = loops.get(f[0]); const v = +f[1]; if (!l) { if (v <= 0) continue; const b = await load(f[0]); if (!b) continue; l = node(b, t, { volume: v, rate: +f[2], loop: true, to: endless, fade: .06 }); loops.set(f[0], l) } else if (v <= 0) { l.g.gain.setTargetAtTime(0, t, .03); l.s.stop(t + .3); loops.delete(f[0]) } else { l.g.gain.setTargetAtTime(v * Math.SQRT2, t, .05); l.s.playbackRate.setTargetAtTime(+f[2], t, .05) } }
    else if (kind === 3) {                                                        // a piece that began before the film is in the middle when the film begins
      if (track && next && t >= track.end) { track = next; next = null }
      if (track?.name === f[0] || next && next.name === f[0] && track.end - t < .25) continue
      for (const p of [track, next]) if (p) { p.g.gain.cancelScheduledValues(t); p.g.gain.setTargetAtTime(0, t, Math.max(.03, +f[1]) / 3); p.s.stop(t + Math.max(.03, +f[1]) * 2) }
      const b = f[0] && await load(f[0]), c = f[2] && await load(f[2]), zero = time - from - (f[3] ? +f[3] : 0); track = b ? piece(ctx, music, f[0], b, { zero, from: t, fade: +f[1], last: !c }) : null; next = c ? piece(ctx, music, f[2], c, { zero: zero + b.duration, from: t }) : null; if (!track) { track = next; next = null }
    } else if (kind === 17) hushes.push([t, t + +f[0]])
    else if (kind === 4) { effects.gain.setTargetAtTime(only === 'music' ? 0 : +f[0] * ROOM, t, .02); music.gain.setTargetAtTime(only === 'effects' ? 0 : +f[1], t, .02) }
  }
  // Music steps back while a signal speaks; music and loops nearly vanish while the whole game holds its breath: the curves of the app.
  const inside = (list, t) => list.some(([a, b]) => t >= a && t < b); let was = 1, lull = 1
  for (const t of [...new Set([...ducks, ...hushes].flat())].sort((a, b) => a - b)) {
    const still = inside(hushes, t), v = still ? .2 : inside(ducks, t) ? .63 : 1, w = still ? .2 : 1
    if (v !== was) duck.gain.setTargetAtTime(v, t, v < was ? .02 : .13); if (w !== lull) endless.gain.setTargetAtTime(w, t, w < lull ? .02 : .13); was = v; lull = w
  }
  const out = await ctx.startRendering(), L = out.getChannelData(0), R = out.getChannelData(1), n = L.length, buf = new DataView(new ArrayBuffer(44 + n * 4)), txt = (o, s) => [...s].forEach((c, i) => buf.setUint8(o + i, c.charCodeAt(0)))
  txt(0, 'RIFF'); buf.setUint32(4, 36 + n * 4, true); txt(8, 'WAVEfmt '); buf.setUint32(16, 16, true); buf.setUint16(20, 1, true); buf.setUint16(22, 2, true); buf.setUint32(24, rate, true); buf.setUint32(28, rate * 4, true); buf.setUint16(32, 4, true); buf.setUint16(34, 16, true); txt(36, 'data'); buf.setUint32(40, n * 4, true)
  let over = 0, peak = 0; for (let i = 0; i < n; i++) for (const [c, d] of [[0, L], [1, R]]) { const v = d[i]; if (Math.abs(v) > peak) peak = Math.abs(v); if (Math.abs(v) > 1) over++; buf.setInt16(44 + i * 4 + c * 2, Math.max(-1, Math.min(1, v)) * 32767, true) }
  return { wav: buf.buffer, peak, over }
}
