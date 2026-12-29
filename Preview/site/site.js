// The page around the browser version: loads what the title needs, shows how far it is, and opens the game with the first tap (without a tap a browser plays no sound).
import { files, sheets, effects, music, FINE } from './contents.js'
import { start } from './host.js'

const $ = (id) => document.getElementById(id), door = $('door'), canvas = $('game'), stack = $('stack'), bar = $('bar')
const WORDS = {
  zh: { start: '开始', full: '全屏玩', again: '再试一次', failed: '没下载完，网络断了一下。', turn: '横着拿手机玩！', tongue: 'English', aria: '换成英文' },
  en: { start: 'Play', full: 'Full screen', again: 'Try again', failed: 'The download broke off.', turn: 'Hold your phone sideways!', tongue: '中文', aria: 'Switch to Chinese' },
}
const keep = (k, v) => { try { return v === undefined ? localStorage.getItem(k) : localStorage.setItem(k, v) } catch { return null } }
let lang = keep('page.lang') ?? (/^zh/i.test(navigator.language) ? 'zh' : 'en')
function speak() {
  const w = WORDS[lang]; document.documentElement.lang = lang; $('start').textContent = door.classList.contains('failed') ? w.again : w.start; $('full').textContent = w.full; $('turn').textContent = w.turn
  $('tongue').textContent = w.tongue; $('tongue').ariaLabel = w.aria; if (door.classList.contains('failed')) $('say').textContent = w.failed
}
$('tongue').onclick = () => { lang = lang === 'zh' ? 'en' : 'zh'; keep('page.lang', lang); speak() }

// MARK: Files

/** What the title needs, and then everything else in the order in which it will be needed. */
const group = (...names) => names.flatMap((n) => sheets[n]?.map((s) => s.file) ?? [])
const FIRST = ['game.wasm', ...group('curtain', 'splash', 'hud', 'title_sky', 'title_bg', 'title', 'title_gags', 'fx'), effects.file, music.music_title.file]
const THEN = [...group('menus', 'faces', 'lesson', 'bay', 'bay_far', 'sea_high', 'kitchen', 'food', 'burger', 'words', lang === 'zh' ? 'wordszh' : 'wordsen', 'gull', 'cuven', 'cook', 'granny', 'keel', 'pranks', 'spin', 'busts'), music.music_match.file]
const got = new Map(); let done = 0
const total = FIRST.reduce((n, f) => n + files[f], 0)
/** Every file comes once. `count` = its bytes move the bar. */
function bring(file, count = false) {
  if (!got.has(file)) got.set(file, load(file, count).catch((e) => { got.delete(file); throw e }))
  return got.get(file)
}
async function load(file, count) {
  let mine = 0
  try {
    const r = await fetch(file); if (!r.ok) throw new Error(`${file}: ${r.status}`)
    if (!count || !r.body) { const b = await r.blob(); if (count) { done += files[file]; show() } return b }
    const parts = [], reader = r.body.getReader()
    for (;;) { const { done: end, value } = await reader.read(); if (end) break; parts.push(value); mine += value.length; done += value.length; show() }
    return new Blob(parts, { type: r.headers.get('Content-Type') ?? '' })
  } catch (e) { done -= mine; throw e }
}
/** Three at a time, in this order. */
async function all(list, count) { const rest = [...list]; await Promise.all([0, 1, 2].map(async () => { while (rest.length) await bring(rest.shift(), count) })) }
/** For what comes in the background: a second and a third try, then the game asks again when it needs it. */
const patient = async (file) => { for (const wait of [0, 2, 8]) { await new Promise((r) => setTimeout(r, wait * 1000)); try { return await bring(file) } catch {} } return bring(file) }

// MARK: The burger that grows with the bytes

const LAYERS = [['bun_bottom', 0], ['patty', 15], ['cheddar', 25], ['lettuce', 31], ['tomato', 41], ['bun_top', 50]]
const parts = LAYERS.map(([n, up], i) => { const im = new Image(); im.src = `page/layer_${n}.webp`; im.alt = ''; im.style.bottom = up + '%'; im.style.zIndex = i; im.style.setProperty('--turn', `${[0, 7, -6, 5, -8, 6][i]}deg`); stack.append(im); return im })
let drawn = 0
function show() {
  const part = Math.min(1, done / total); if (part < drawn) return
  drawn = part; bar.firstElementChild.style.width = part * 100 + '%'; bar.ariaValueNow = Math.round(part * 100)
  parts.forEach((p, i) => { if (part >= [.02, .2, .4, .58, .76, .999][i]) p.classList.add('on') })
}

// MARK: The window

const isTouch = matchMedia('(pointer: coarse)').matches
/** Size of the game in its own points, how much smaller it is shown, and whether it lies on its side: a phone that is held upright. */
function shape() {
  const cw = innerWidth, ch = innerHeight, turned = isTouch && ch > cw && cw < 600, w = turned ? ch : cw, h = turned ? cw : ch
  const k = Math.min(1, w / 640, h / 384), dense = Math.min(devicePixelRatio || 1, 2) * k
  return { w: w / k, h: h / k, k, turned, pixels: dense * thrift }
}
let game = null, now = null, thrift = 1
const place = (s) => { now = s; door.classList.toggle('upright', s.turned); canvas.style.transform = s.turned ? `translateX(${innerWidth}px) rotate(90deg) scale(${s.k})` : `scale(${s.k})` }
const resize = () => { const s = shape(); place(s); game?.resize(s.w, s.h, [0, 0, 0, 0], s.pixels) }
addEventListener('resize', resize); screen.orientation?.addEventListener?.('change', resize)
const point = (e) => now.turned ? [e.clientY / now.k, (innerWidth - e.clientX) / now.k] : [e.clientX / now.k, e.clientY / now.k]
const fingers = new Map(); let count = 0
for (const [type, phase] of [['pointerdown', 0], ['pointermove', 1], ['pointerup', 2], ['pointercancel', 3]]) canvas.addEventListener(type, (e) => {
  e.preventDefault(); if (!game) return
  if (phase === 0) { fingers.set(e.pointerId, ++count); try { canvas.setPointerCapture(e.pointerId) } catch {} }
  const id = fingers.get(e.pointerId); if (id) game.pointer(phase, id, ...point(e)); if (phase > 1) fingers.delete(e.pointerId)
})
for (const e of ['contextmenu', 'selectstart', 'dragstart', 'gesturestart', 'touchmove']) document.addEventListener(e, (x) => x.preventDefault(), { passive: false })
document.addEventListener('visibilitychange', () => { game?.command('active ' + (document.hidden ? 0 : 1)); game?.command('asleep ' + (document.hidden ? 1 : 0)) })

/** A slow device gets fewer pixels before it gets fewer pictures a second. */
function watch() {
  let last = 0, slow = 0, seen = 0
  const f = (t) => {
    const d = t - last; last = t; if (d < 250 && !document.hidden) { seen++; if (d > 24) slow++ }
    if (seen >= 180) { if (slow > 70 && thrift > .5) { thrift *= .8; resize() } seen = slow = 0 }
    requestAnimationFrame(f)
  }
  requestAnimationFrame(f)
}

// MARK: Go

let code = null
async function prepare() {
  door.classList.remove('failed'); speak()
  try {
    code ??= bring('game.wasm', true).then((b) => b.arrayBuffer()).then((b) => WebAssembly.compile(b)).catch((e) => { code = null; throw e })
    await Promise.all([all(FIRST, true), document.fonts.load('20px Sign', '开始Play'), document.fonts.load('20px Word', '中文English')]); await code
    done = total; show(); await new Promise((r) => setTimeout(r, 420)); stack.classList.add('whole'); door.classList.add('ready'); speak()
    ;(async () => { const rest = [...new Set([...THEN, ...Object.keys(files).filter((f) => /^(art|sound)\//.test(f))])]; await Promise.all([0, 1, 2].map(async () => { while (rest.length) await patient(rest.shift()).catch(() => {}) })) })()
  } catch (e) { console.warn(e.message); door.classList.add('failed'); $('say').textContent = WORDS[lang].failed; speak() }
}
async function play(isFull) {
  if (door.classList.contains('failed')) return prepare()
  if (game || door.classList.contains('gone')) return
  const ctx = new AudioContext({ latencyHint: 'interactive' }); ctx.resume()
  if (isFull) document.documentElement.requestFullscreen?.({ navigationUI: 'hide' }).then(() => screen.orientation?.lock?.('landscape').catch(() => {})).catch(() => {})
  const s = shape(); place(s); door.classList.add('gone')
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches ? ['calm 1'] : []
  game = await start(canvas, {
    wasm: await code, sheets, bring: patient, fonts: 'font/', size: [s.w, s.h], scale: s.pixels, fine: fineness(),
    before: [`lang ${lang}`, 'trial 1', ...calm], sound: { ctx, bank: { bring: patient, effects, music } },
    open: (link) => { if (/^https:/.test(link)) Object.assign(document.createElement('a'), { href: link, target: '_blank', rel: 'noopener' }).click() },
  })
  game.run(); watch(); globalThis.game = game; setTimeout(() => door.remove(), 400)
}
/** On a phone or tablet the pictures are kept in memory as fine as its whole screen can show them, and no finer: a page may use far less memory there than an app. */
function fineness() {
  if (!isTouch) return 1
  const high = Math.min(screen.width, screen.height) * Math.min(devicePixelRatio || 1, 2)
  return Math.min(1, high / 1080 / FINE)
}
$('start').onclick = () => play(false); $('full').onclick = () => play(true)
addEventListener('keydown', (e) => { if (['Enter', ' '].includes(e.key) && door.classList.contains('ready') && !document.activeElement?.closest?.('button')) play(false) })
if (document.fullscreenEnabled) $('full').hidden = false
resize(); prepare()
