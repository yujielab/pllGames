// Sound for the browser version: the same calls as `App/SoundBox.swift`, made with Web Audio. Browsers allow sound only after the first touch.
export const LEVEL = { music_title: .68, music_match: .55, music_rush: .65, music_room: .58, music_win: .68, music_lose: .68, music_draw: .68, music_win_loop: .5, music_lose_loop: .55 }
/** Effects and loops: headroom for the fullest second of a match, as in the app (there with a limiter in between). */
export const ROOM = .71
export const DUCK = new Set(['horn', 'golden_won', 'sink', 'whistle_end', 'burp_big_0', 'burp_big_1', 'burp_big_2', 'chomp', 'incoming', 'roller'])
/** What is heard very often has been recorded several times: throw, throw-1, throw-2 are takes of one sound and are used in turns. files = /sounds.json; gives the function from a name to the file whose turn it is. */
export const takesOf = (files) => { const n = {}, turn = {}; for (const f of files) { const m = /^(.+)-\d+\.wav$/.exec(f); if (m) n[m[1]] = (n[m[1]] ?? 0) + 1 } return (name) => { if (!n[name]) return name; const k = turn[name] = ((turn[name] ?? -1) + 1) % (n[name] + 1); return k ? `${name}-${k}` : name } }
/** Plays once although nothing follows: the rush ends with the match. */
export const ONCE = new Set(['music_rush'])
/** How far two starts of a piece lie apart for the ear; a loop counts round by round. */
const apart = (a, b, round) => { const x = Math.abs(a - b) % round; return Math.min(x, round - x) }
/** A piece of music on the clock of `ctx`. zero = when its first note sounds or would have sounded (null = as soon as possible), from = not before. A beginning is never faded in, only what comes in in the middle. */
export function piece(ctx, to, name, b, { zero = null, from = 0, fade = 0, last = true }) {
  const s = ctx.createBufferSource(), g = ctx.createGain(), now = Math.max(ctx.currentTime, from), loop = last && !ONCE.has(name), place = zero === null ? 0 : now - zero, begin = place < 0 ? zero : now, offset = Math.max(0, place)
  if (!loop && offset >= b.duration - .02) return null
  s.buffer = b; s.loop = loop; s.connect(g).connect(to); const v = LEVEL[name] ?? .5
  if (offset > .1) { g.gain.setValueAtTime(0, begin); g.gain.linearRampToValueAtTime(v, begin + Math.max(.05, fade)) } else g.gain.setValueAtTime(v, now)
  s.start(begin, loop ? offset % b.duration : offset); return { name, s, g, zero: begin - offset, end: loop ? Infinity : begin - offset + b.duration }
}

/** `bank` = the published version: { bring(file), effects: { file, marks: { name: [start, length] } }, music: { name: { file, start, length } } }, all MP3. Such a file begins some hundredths of a second late, and how
 *  many depends on the browser: the click at `CLICK` seconds in every file tells, everything else is measured from there. */
export const CLICK = .05
export default function sound(state, { ctx = new AudioContext(), bank = null, url = (name) => `/sounds/${name}.${name.startsWith('music_') ? 'flac' : 'wav'}` } = {}) {
  const effects = ctx.createGain(), endless = ctx.createGain(), quiet = ctx.createGain(), music = ctx.createGain(), duck = ctx.createGain(), buffers = new Map(), loops = new Map()
  effects.connect(ctx.destination); endless.connect(quiet); quiet.connect(effects); music.connect(duck); duck.connect(ctx.destination)
  effects.gain.value = ROOM; let track = null, next = null, want = '', turn = 0, ducked = 0, hushed = 0
  let take = (name) => name
  const wake = () => { if (ctx.state !== 'running') ctx.resume().catch(() => {}) }                                            // 'suspended', or 'interrupted' on an iPhone: a call, Siri, the locked screen
  for (const e of ['pointerdown', 'pointerup', 'touchend', 'keydown']) addEventListener(e, wake, { passive: true })
  document.addEventListener('visibilitychange', () => document.hidden ? ctx.suspend() : ctx.resume())
  const opened = new Map(), open = (file) => { if (!opened.has(file)) opened.set(file, bank.bring(file).then((b) => b.arrayBuffer()).then((b) => ctx.decodeAudioData(b)).then((b) => {
    const d = b.getChannelData(0); let top = 0, at = 0; for (let i = 0, n = Math.min(d.length, .3 * b.sampleRate); i < n; i++) if (Math.abs(d[i]) > top) { top = Math.abs(d[i]); at = i }
    return { b, late: at - Math.round(CLICK * b.sampleRate) }
  })); return opened.get(file) }
  const cut = async (file, start, length) => {
    const { b, late } = await open(file), n = Math.round(length * b.sampleRate), from = Math.round(start * b.sampleRate) + late, o = ctx.createBuffer(b.numberOfChannels, n, b.sampleRate)
    for (let c = 0; c < b.numberOfChannels; c++) o.copyToChannel(b.getChannelData(c).subarray(from, from + n), c)
    if (file !== bank.effects.file) opened.delete(file); return o
  }
  const read = (name) => bank ? (bank.music[name] ? cut(bank.music[name].file, bank.music[name].start, bank.music[name].length) : bank.effects.marks[name] ? cut(bank.effects.file, ...bank.effects.marks[name]) : Promise.reject(new Error(name)))
    : fetch(url(name)).then((r) => r.ok ? r.arrayBuffer() : Promise.reject(new Error(name))).then((b) => ctx.decodeAudioData(b))
  const buffer = (name) => { if (!buffers.has(name)) buffers.set(name, read(name).catch(() => { state.missing.add('sound ' + name); return null })); return buffers.get(name) }
  const start = (b, { volume = 1, rate = 1, pan = 0, loop = false, to = effects, fade = 0 }) => {
    const s = ctx.createBufferSource(), g = ctx.createGain(), t = ctx.currentTime; s.buffer = b; s.loop = loop; s.playbackRate.value = rate; g.gain.setValueAtTime(fade ? 0 : volume, t); if (fade) g.gain.linearRampToValueAtTime(volume, t + fade)
    if (pan && ctx.createStereoPanner) { const p = ctx.createStereoPanner(), c = ctx.createGain(); c.gain.value = Math.SQRT2; p.pan.value = pan; s.connect(g).connect(c).connect(p).connect(to) } else s.connect(g).connect(to)
    s.start(); return { s, g }
  }
  const stop = (n, fade) => { const t = ctx.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setValueAtTime(n.g.gain.value, t); n.g.gain.linearRampToValueAtTime(0, t + fade); n.s.stop(t + fade + .02) }
  async function play(name, volume, rate, pan) {
    if (ctx.state !== 'running') return
    const b = await buffer(take(name)); if (!b) return
    start(b, { volume, rate, pan })
    if (volume > .5 && DUCK.has(name)) { const long = Math.min(b.duration, 2.5); ducked = Math.max(ducked, ctx.currentTime + long); breathe(); setTimeout(breathe, long * 1000) }
  }
  // How much of music and loops is left while a signal speaks (only the music) or the whole game holds its breath.
  function breathe() {
    const t = ctx.currentTime, holds = t + .02 < hushed, goal = holds ? .2 : t + .02 < ducked ? .63 : 1
    for (const [g, v] of [[duck.gain, goal], [quiet.gain, holds ? .2 : 1]]) { const now = g.value; if (Math.abs(now - v) < .001) continue; g.cancelScheduledValues(t); g.setValueAtTime(now, t); g.linearRampToValueAtTime(v, t + (v < now ? .06 : .4)) }
  }
  function hush(seconds) { hushed = Math.max(hushed, ctx.currentTime + seconds); breathe(); setTimeout(breathe, seconds * 1000) }
  async function loop(name, volume, rate) {
    let l = loops.get(name); if (!l) { if (volume <= 0) return; l = { volume, rate }; loops.set(name, l); const b = await buffer(name); if (!b) return; l.node = start(b, { volume: l.volume, rate: l.rate, loop: true, fade: .06, to: endless }) }
    l.volume = volume; l.rate = rate; if (!l.node) return
    if (volume <= 0) { stop(l.node, .06); loops.delete(name) } else { l.node.g.gain.setTargetAtTime(volume, ctx.currentTime, .05); l.node.s.playbackRate.setTargetAtTime(rate, ctx.currentTime, .05) }
  }
  // A phone needs up to a second to unpack the match: in the room and in the lesson, where people wait and read, everything is unpacked that has to be there on the bell or in the moment of the end.
  let isAhead = false
  const ahead = async () => { if (isAhead) return; isAhead = true; for (const n of ['match', 'rush', 'win', 'lose', 'draw']) await buffer('music_' + n) }
  // One piece, and to the sample behind it the one that follows. `at` = how far it has got by now.
  async function change(name, fade, then, at) {
    if (name === 'music_room' || name === 'music_win_loop') setTimeout(ahead, 1000)
    const zero = at === null ? null : ctx.currentTime - at
    if (track && next && ctx.currentTime >= track.end) { track = next; next = null; want = track.name }
    if (next && name === next.name && track.end - ctx.currentTime < .25) return
    if (name === want && (!track || zero === null || apart(track.zero, zero, track.end === Infinity ? track.s.buffer.duration : 1e9) < .08)) return
    want = name; const mine = ++turn; for (const n of [track, next]) if (n) stop(n, Math.max(.05, fade)); track = next = null
    const [b, c] = await Promise.all([name && buffer(name), then && buffer(then)]); if (!b || turn !== mine) return
    track = piece(ctx, music, name, b, { zero, fade, last: !then }); if (c) next = piece(ctx, music, then, c, { zero: track ? track.end : zero + b.duration, fade }); if (!track) { track = next; next = null; want = then }
  }
  ;(bank ? Promise.resolve(Object.keys(bank.effects.marks).map((n) => n + '.wav')) : fetch('/sounds.json').then((r) => r.json())).then((l) => { take = takesOf(l); return l }).then((l) => l.filter((f) => f.endsWith('.wav')).forEach((f) => buffer(f.slice(0, -4)))).catch(() => {})
  return { play, loop, hush, music: (n, fade, then, at) => change(n || '', fade, then || null, at === undefined || at === '' ? null : +at), volumes(s, m) { effects.gain.setTargetAtTime(s * ROOM, ctx.currentTime, .02); music.gain.setTargetAtTime(m, ctx.currentTime, .02) } }
}
