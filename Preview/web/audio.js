// Sound for the browser version: the same calls as `App/SoundBox.swift`, made with Web Audio. Browsers allow sound only after the first touch.
export const LEVEL = { music_title: .8, music_match: .55, music_rush: .65, music_room: .7, music_win: .9, music_lose: .9, music_draw: .9, music_win_loop: .6, music_lose_loop: .6 }
export const DUCK = new Set(['horn', 'golden_won', 'sink', 'whistle_end'])

export default function sound(state, { url = (name) => `/sounds/${name}.${name.startsWith('music_') ? 'flac' : 'wav'}` } = {}) {
  const ctx = new AudioContext(), effects = ctx.createGain(), music = ctx.createGain(), duck = ctx.createGain(), buffers = new Map(), loops = new Map()
  effects.connect(ctx.destination); music.connect(duck); duck.connect(ctx.destination)
  let track = null, want = null
  const wake = () => { if (ctx.state === 'suspended') ctx.resume() }
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { passive: true })
  document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume())
  const buffer = (name) => { if (!buffers.has(name)) buffers.set(name, fetch(url(name)).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error(name))).then((b) => ctx.decodeAudioData(b)).catch(() => { state.missing.add('sound ' + name); return null })); return buffers.get(name) }
  const start = (b, { volume = 1, rate = 1, pan = 0, loop = false, to = effects, fade = 0 }) => {
    const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; s.loop = loop; s.playbackRate.value = rate; g.gain.setValueAtTime(fade ? 0 : volume, t); if (fade) g.gain.linearRampToValueAtTime(volume, t + fade)
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(); p.pan.value = pan; s.connect(g).connect(p).connect(to) } else s.connect(g).connect(to)
    s.start(); return { s, g }
  }
  const stop = (n, fade) => { const t = ctx.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + fade); n.s.stop(t + fade + .02) }
  async function play(name, volume, rate, pan) {
    if (ctx.state !== 'running') return
    const b = await buffer(name); if (!b) return
    start(b, { volume, rate, pan })
    if (DUCK.has(name)) { const t = ctx.currentTime, d = duck.gain; d.cancelScheduledValues(t); d.setTargetAtTime(.63, t, .04); d.setTargetAtTime(1, t + Math.min(b.duration, 2.5), .25) }
  }
  async function loop(name, volume, rate) {
    let l = loops.get(name); if (!l) { if (volume <= 0) return; l = { volume, rate }; loops.set(name, l); const b = await buffer(name); if (!b) return; l.node = start(b, { volume: l.volume, rate: l.rate, loop: true, fade: .06 }) }
    l.volume = volume; l.rate = rate; if (!l.node) return
    if (volume <= 0) { stop(l.node, .06); loops.delete(name) } else { l.node.g.gain.setTargetAtTime(volume, ctx.currentTime, .05); l.node.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, .05) }
  }
  async function change(name, fade, then) {
    if (name === want) return
    want = name; if (track) { stop(track, Math.max(.05, fade)); track = null }
    const b = name && await buffer(name); if (!b || want !== name) return
    track = start(b, { volume: LEVEL[name] ?? .7, loop: !then, to: music, fade: Math.max(.01, fade) }); if (then) { const mine = track; mine.s.onended = () => { if (track === mine) { track = null; change(then, .01) } } }
  }
  fetch('/sounds.json').then((r) => r.json()).then((l) => l.filter((f) => f.endsWith('.wav')).forEach((f) => buffer(f.slice(0, -4)))).catch(() => {})
  return { play, loop, music: (n, fade, then) => change(n || null, fade, then || null), volumes(s, m) { effects.gain.setTargetAtTime(s, ctx.currentTime, .02); music.gain.setTargetAtTime(m, ctx.currentTime, .02) } }
}
