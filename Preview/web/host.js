// Runs the game in a web page: loads the WebAssembly build, paints on a canvas, passes fingers and time in.
const dec = new TextDecoder(), enc = new TextEncoder()
const FONTS = { 'KuaiLeFat-Regular': 'KuaiLeFat.ttf', 'ZCOOLQingKeHuangYou-Regular': 'KuaiLeFat.ttf', LilitaOne: 'LilitaOne.ttf', 'Grandstander-Bold': 'Grandstander-Bold.ttf', 'ZCOOLKuaiLe-Regular': 'ZCOOLKuaiLe.ttf' }
// Latin letters inside a Chinese line come from the Latin font of the same face, as on the phone.
const LATIN = { 'KuaiLeFat-Regular': 'LilitaOne.ttf', 'ZCOOLQingKeHuangYou-Regular': 'LilitaOne.ttf', 'ZCOOLKuaiLe-Regular': 'Grandstander-Bold.ttf' }

/** `sheets` = the published version: { group: [{ file, pics: { name: [x, y, w, h, width, height] } }] } and `bring(file)`, which gives the file as a blob. The pictures of a group come when the game asks for them and go when nobody shows them any more; `fine` below 1 keeps them smaller than they lie there. */
export async function start(canvas, { wasm = '/game.wasm', art = '/art.json', fonts = '/fonts/', sheets = null, bring = null, fine = 1, size, safe = [0, 0, 0, 0], scale = devicePixelRatio, before = [], sound = false, open = null } = {}) {
  const [index] = await Promise.all([sheets ? {} : fetch(art).then((r) => r.json()), ...Object.entries(FONTS).map(([n, f]) => [n, f]).concat(Object.entries(LATIN).map(([n, f]) => [n, f, { unicodeRange: 'U+0020-007E, U+00A0-024F' }])).map(async ([n, f, o]) => { const face = new FontFace(n, `url(${fonts}${f})`, o ?? (LATIN[n] ? { unicodeRange: 'U+0250-FFFF' } : {})); await face.load(); document.fonts.add(face) })])
  let mem, ctx = canvas.getContext('2d'), ex
  const S = { log: [], sounds: [], loops: {}, music: null, missing: new Set(), lines: new Map(), time: 0, running: false, draws: 0, events: [], texts: null, grain: null }
  const text = (p, n) => dec.decode(new Uint8Array(mem.buffer, p, n))
  const names = [], images = []
  // How large one pixel of a picture has been shown at most, in points: is it drawn finely enough, does it carry more than anybody can see?
  const grain = (id, a, b, points, pixels) => { if (!S.grain || !(pixels > 0)) return; const r = Math.hypot(a, b) * Math.abs(points) / pixels; if (r > (S.grain[names[id]] ?? 0)) S.grain[names[id]] = r; if (S.least && r < (S.least[names[id]]?.[0] ?? 9)) S.least[names[id]] = [r, Math.round(Math.hypot(a, b) * Math.abs(points))] }
  // Where every picture lies, which groups are there, and those that are coming.
  const home = new Map(), shelf = new Map(), coming = new Map(); let asked = 0
  for (const [g, list] of Object.entries(sheets ?? {})) for (const s of list) for (const [n, [, , , , w, h]] of Object.entries(s.pics)) home.set(n, { g, blank: { w, h, naturalWidth: 0, complete: true } })
  const unpack = async ({ file, pics }, out) => {
    const sheet = await createImageBitmap(await bring(file))
    await Promise.all(Object.entries(pics).map(async ([n, [x, y, w, h, W, H]]) => {
      let b; const s = Math.max(1, Math.round(w * fine)), t = Math.max(1, Math.round(h * fine))
      if (fine < .95) { const c = new OffscreenCanvas(s, t), g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; g.drawImage(sheet, x, y, w, h, 0, 0, s, t); b = c.transferToImageBitmap() } else b = await createImageBitmap(sheet, x, y, w, h)
      Object.assign(b, { w: W, h: H, naturalWidth: b.width, naturalHeight: b.height, complete: true }); out.set(n, b)
    }))
    sheet.close()
  }
  const fill = (g, of) => names.forEach((n, i) => { const a = home.get(n); if (a?.g === g) images[i] = of?.get(n) ?? a.blank })
  const get = (g) => {
    if (!coming.has(g)) coming.set(g, (async () => { const out = new Map(); for (const s of sheets[g]) await unpack(s, out); shelf.set(g, out); fill(g, out) })().catch((e) => { S.missing.add(`${g} (${e.message})`) }).finally(() => coming.delete(g)))
    return coming.get(g)
  }
  const drop = (g) => {
    const out = shelf.get(g); if (!out) return
    shelf.delete(g); fill(g, null); const gone = new Set(names.flatMap((n, i) => home.get(n)?.g === g ? [i] : []))
    for (const m of [tints, sliced]) for (const k of m.keys()) if (gone.has(parseInt(k))) m.delete(k)
    for (const b of out.values()) b.close()
  }
  const load = (name) => {
    if (sheets) { const i = names.push(name) - 1, a = home.get(name); if (!a) { S.missing.add(name); images[i] = null } else { images[i] = shelf.get(a.g)?.get(name) ?? a.blank; if (!shelf.has(a.g)) get(a.g) } return i }
    const i = names.push(name) - 1, a = index[name]
    if (!a) { S.missing.add(name); images[i] = null; return i }
    const im = new Image(); im.src = a.url; im.w = a.w; im.h = a.h; im.ready = im.decode().catch(() => S.missing.add(name + ' (broken)')); images[i] = im; return i
  }
  const tints = new Map()
  const tinted = (id, tint) => {
    if (tint < 0) return images[id]
    const key = id + ':' + tint; let c = tints.get(key); if (c) return c
    const im = images[id]; if (!im?.naturalWidth || !im.complete) return null       // half loaded it would stay a plain white box
    c = new OffscreenCanvas(im.naturalWidth, im.naturalHeight); const g = c.getContext('2d'), v = (s) => Math.round(((tint >> s) & 31) * 255 / 31)
    g.drawImage(im, 0, 0); g.globalCompositeOperation = 'multiply'; g.fillStyle = `rgb(${v(10)},${v(5)},${v(0)})`; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'destination-in'; g.drawImage(im, 0, 0)
    c.naturalWidth = c.width; c.naturalHeight = c.height; if (tints.size > 300) tints.delete(tints.keys().next().value); tints.set(key, c); return c
  }
  const BLEND = ['source-over', 'lighter', 'difference', 'multiply', 'multiply', 'screen', 'copy'], css = (r, g, b, a = 1) => `rgba(${r * 255},${g * 255},${b * 255},${a})`
  const set = (g, a, b, c, d, x, y) => g.setTransform(a * scale, b * scale, c * scale, d * scale, x * scale, y * scale)
  const layers = [], sliced = new Map()
  const env = {
    js_begin(w, h, r, g, b) { S.draws = 0; if (S.texts) S.texts = []; ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.fillStyle = css(r, g, b); ctx.fillRect(0, 0, canvas.width, canvas.height); ctx.imageSmoothingQuality = 'high' },
    js_texture: (p, n) => load(text(p, n)),
    js_bring(p, n) { const name = text(p, n), g = sheets?.[name] ? name : home.get(name)?.g; if (!g || shelf.has(g)) return 0; const id = ++asked; get(g).then(() => ex.brought(id)); return id },
    js_drop(p, n) { const name = text(p, n); if (sheets) drop(sheets[name] ? name : home.get(name)?.g) },
    js_texture_width: (i) => images[i]?.w ?? 40, js_texture_height: (i) => images[i]?.h ?? 40,
    js_image(id, a, b, c, d, tx, ty, x, y, w, h, px, py, pw, ph, alpha, tint, blend) {
      S.draws++; set(ctx, a, b, c, d, tx, ty); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = BLEND[blend]
      const im = tinted(id, tint); if (!im?.naturalWidth) { if (!images[id]) { ctx.fillStyle = '#ff00ff88'; ctx.fillRect(x, y, w, h) } return }
      if (alpha > .05) grain(id, a, b, w, pw * im.naturalWidth)
      ctx.scale(1, -1); ctx.drawImage(im, px * im.naturalWidth, (1 - py - ph) * im.naturalHeight, pw * im.naturalWidth, ph * im.naturalHeight, x, -(y + h), w, h)
    },
    js_slice(id, a, b, c, d, tx, ty, x, y, w, h, sx, sy, l, bo, r, t, alpha, tint) {
      const im = tinted(id, tint); if (!im?.naturalWidth) return
      // put together once in whole pixels of the picture: no seams, whatever size and angle it is shown at
      const iw = im.naturalWidth, ih = im.naturalHeight, W = Math.max(1, Math.round(sx * iw)), H = Math.max(1, Math.round(sy * ih)), key = [id, tint, W, H].join()
      let sheet = sliced.get(key)
      if (!sheet) {
        sheet = new OffscreenCanvas(W, H); const g = sheet.getContext('2d'); g.imageSmoothingQuality = 'high'
        const L = Math.round(l * iw), R = Math.round(r * iw), T = Math.round(t * ih), B = Math.round(bo * ih), cx = [0, L, iw - R, iw], cy = [0, T, ih - B, ih], dx = [0, L, W - R, W], dy = [0, T, H - B, H]
        for (let i = 0; i < 3; i++) for (let j = 0; j < 3; j++) if (cx[i + 1] > cx[i] && cy[j + 1] > cy[j] && dx[i + 1] > dx[i] && dy[j + 1] > dy[j]) g.drawImage(im, cx[i], cy[j], cx[i + 1] - cx[i], cy[j + 1] - cy[j], dx[i], dy[j], dx[i + 1] - dx[i], dy[j + 1] - dy[j])
        if (sliced.size > 60) sliced.delete(sliced.keys().next().value); sliced.set(key, sheet)
      }
      S.draws++; set(ctx, a, b, c, d, tx, ty); ctx.scale(1, -1); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'source-over'; ctx.drawImage(sheet, x, -(y + h), w, h)
      if (alpha > .05) grain(id, a, b, w, W)
    },
    js_box(a, b, c, d, tx, ty, x, y, w, h, radius, fr, fg, fb, fa, sr, sg, sb, sa, line, alpha, blend) {
      S.draws++; set(ctx, a, b, c, d, tx, ty); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = BLEND[blend]
      if (S.texts && fa * alpha > .25 && w * Math.abs(a) >= canvas.width / scale * .98 && h * Math.abs(d) >= canvas.height / scale * .98) S.texts = []      // a veil: what lies below it is not meant to be read
      ctx.beginPath(); radius > 0 ? ctx.roundRect(x, y, w, h, Math.min(radius, w / 2, h / 2)) : ctx.rect(x, y, w, h)
      if (fa > 0) { ctx.fillStyle = css(fr, fg, fb, fa); ctx.fill() } if (line > 0 && sa > 0) { ctx.strokeStyle = css(sr, sg, sb, sa); ctx.lineWidth = line; ctx.stroke() }
    },
    js_text(p, n, f, fn, size, a, b, c, d, tx, ty, x, y, r, g, bl, or, og, ob, ow, alpha) {
      S.draws++; set(ctx, a, b, c, d, tx, ty); ctx.scale(1, -1); ctx.globalAlpha = alpha; ctx.globalCompositeOperation = 'source-over'; ctx.font = `${size}px "${text(f, fn)}"`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic'
      const s = text(p, n); if (S.texts) { const z = Math.hypot(a, b), w = ctx.measureText(s).width, m = ctx.measureText(s), x0 = a * x + c * y + tx, y0 = b * x + d * y + ty; S.texts.push({ s, font: text(f, fn), size: size * z, x: x0, y: y0, w: w * z, up: m.actualBoundingBoxAscent * z, down: m.actualBoundingBoxDescent * z, turn: Math.atan2(b, a), alpha, color: [r, g, bl], outline: ow > 0 ? [or, og, ob, ow * z] : null, layer: layers.length }) }
      if (ow > 0) { ctx.lineJoin = 'round'; ctx.lineWidth = ow * 2; ctx.strokeStyle = css(or, og, ob); ctx.strokeText(s, x, -y) } ctx.fillStyle = css(r, g, bl); ctx.fillText(s, x, -y)
    },
    js_text_width(p, n, f, fn, size) { ctx.save(); ctx.font = `${size}px "${text(f, fn)}"`; const w = ctx.measureText(text(p, n)).width; ctx.restore(); return w },
    js_crop(step) {
      if (step === 0 || step === 1) { const c = new OffscreenCanvas(canvas.width, canvas.height); layers.push(ctx); ctx = c.getContext('2d'); ctx.imageSmoothingQuality = 'high' } else {
        const top = ctx; ctx = layers.pop(); ctx.setTransform(1, 0, 0, 1, 0, 0); ctx.globalAlpha = 1; ctx.globalCompositeOperation = step === 2 ? 'destination-in' : 'source-over'; ctx.drawImage(top.canvas, 0, 0); ctx.globalCompositeOperation = 'source-over'
      }
    },
    js_service(kind, p, n) { const t = text(p, n); service(kind, t) },
  }
  const send = (name, t) => { const b = enc.encode(t), p = ex.alloc(); new Uint8Array(mem.buffer, p, b.length).set(b); ex[name](b.length) }
  const audio = sound ? (await import('./audio.js')).default(S, sound === true ? {} : sound) : null
  const later = (f) => S.manual ? S.queue.push(f) : f()
  S.queue = []; S.manual = false
  function service(kind, t) {
    const f = t.split('|'); if (kind <= 5 || kind === 17) S.events.push([S.time, kind, t])
    if (kind === 1) { S.sounds.push(f[0]); audio?.play(f[0], +f[1], +f[2], +f[3]) } else if (kind === 2) { S.loops[f[0]] = +f[1]; audio?.loop(f[0], +f[1], +f[2]) } else if (kind === 3) { S.music = f[0]; audio?.music(f[0], +f[1], f[2], f[3]) } else if (kind === 17) { audio?.hush(+f[0]) } else if (kind === 4) audio?.volumes(+f[0], +f[1])
    else if (kind === 6 && !S.manual) { const i = t.indexOf('='); try { i < 0 ? localStorage.removeItem('cuven.' + t) : localStorage.setItem('cuven.' + t.slice(0, i), t.slice(i + 1)) } catch {} }
    else if (kind === 11) { const [id, url, token] = f; fetch(url, { method: 'POST', ...(url.endsWith('/hello') ? { mode: 'no-cors' } : { headers: { Authorization: 'Bearer ' + token } }) }).then(async (r) => [r.type === 'opaque' ? 204 : r.status, await r.text()], () => [0, '']).then(([s, b]) => later(() => send('receive', `post|${id}|${s}|${b}`))) }
    else if (kind === 12) {                                                    // browsers cannot send headers with a socket: a test build of the server takes the token as sub-protocol
      const [id, url, token] = f, ws = new WebSocket(url, ['cuven', token]); let opened = false; S.lines.set(id, ws)
      ws.onopen = () => { opened = true; later(() => send('receive', `open|${id}`)) }; ws.onmessage = (e) => later(() => send('receive', `text|${id}|${e.data}`)); ws.onclose = async (e) => {
        // a browser does not tell why a line did not open: if the server answers at all, the room is gone, otherwise there is no connection
        const status = opened ? 0 : await fetch(url.replace(/^ws/, 'http'), { mode: 'no-cors' }).then(() => 404, () => 0)
        later(() => { S.lines.delete(id); send('receive', `closed|${id}|${status}|${e.code === 1005 || e.code === 1006 ? 0 : e.code}|${e.reason}`) })
      }
    } else if (kind === 13) { const i = t.indexOf('|'), ws = S.lines.get(t.slice(0, i)); if (ws?.readyState === 1) ws.send(t.slice(i + 1)) } else if (kind === 14) S.lines.get(t)?.close(1000)
    else if (kind === 9 && open) open(t)
    else if (kind === 10 && t.startsWith('COMPLAINT')) console.error(t.slice(10))       // of the stand-in for SpriteKit
    else if (kind !== 5) S.log.push([kind, t])
    if (kind === 5) S.haptic = t
  }
  const view = () => new DataView(mem.buffer), never = () => 52
  const wasi = new Proxy({
    fd_write(fd, iov, n, out) { let s = '', len = 0; for (let i = 0; i < n; i++) { const p = view().getUint32(iov + 8 * i, true), l = view().getUint32(iov + 8 * i + 4, true); s += text(p, l); len += l } view().setUint32(out, len, true); if (s.trim()) { console.log(s.trimEnd()); S.log.push([0, s]) } return 0 },
    clock_time_get(id, _, p) { view().setBigUint64(p, BigInt(Math.round((S.manual ? S.time : performance.now() / 1000) * 1e9)), true); return 0 },
    random_get(p, n) { const b = new Uint8Array(mem.buffer, p, n); if (S.manual) { for (let i = 0; i < n; i++) { S.seed = (S.seed * 1103515245 + 12345) & 0x7fffffff; b[i] = S.seed >> 16 } } else crypto.getRandomValues(b); return 0 },
    environ_sizes_get(a, b) { view().setUint32(a, 0, true); view().setUint32(b, 0, true); return 0 }, environ_get: () => 0, args_sizes_get(a, b) { view().setUint32(a, 0, true); view().setUint32(b, 0, true); return 0 }, args_get: () => 0,
    fd_prestat_get: () => 8, fd_fdstat_get: () => 8, fd_close: () => 0, proc_exit(c) { throw new Error('the game ended with code ' + c) },
  }, { get: (o, k) => o[k] ?? never })
  S.seed = 7
  const mod = typeof wasm === 'string' ? await WebAssembly.compileStreaming(fetch(wasm)) : wasm instanceof WebAssembly.Module ? wasm : await WebAssembly.compile(wasm)
  const imports = { env, wasi_snapshot_preview1: wasi }
  const inst = await WebAssembly.instantiate(mod, imports); ex = inst.exports; mem = ex.memory
  const fit = (w, h) => { canvas.width = Math.round(w * scale); canvas.height = Math.round(h * scale); canvas.style.width = w + 'px'; canvas.style.height = h + 'px' }
  size ??= [innerWidth, innerHeight]; fit(...size)
  ex._initialize?.()
  S.command = (t) => send('command', t)
  S.manual = !!globalThis.MANUAL
  if (!S.manual) try { for (const k of Object.keys(localStorage)) if (k.startsWith('cuven.')) S.command(`set ${k.slice(6)}=${localStorage.getItem(k)}`) } catch {}
  for (const c of before) S.command(c)
  ex.boot(size[0], size[1], ...safe)
  S.resize = (w, h, s, pixels = scale) => { scale = pixels; fit(w, h); ex.resize(w, h, ...s) }
  S.paint = () => ex.paint()
  S.pointer = (phase, id, x, y) => ex.pointer(phase, id, x, y, S.time)
  /** Screen, buttons and the whole match as an object, see Game/Sources/CuvenGame/Probe.swift. */
  S.state = () => JSON.parse(text(ex.alloc(), ex.probe()))
  /** Like step, but calls `think` before every frame and paints only every n-th one: for test players. */
  S.play = async (seconds, think, paint = 0) => { let worst = 0; for (let left = Math.max(1, Math.round(seconds * 60)), n = 0; left-- > 0; n++) { S.time += 1 / 60; for (const f of S.queue.splice(0)) f(); if (think() === false) return worst; const t = performance.now(); ex.tick(S.time, paint && n % paint === 0 ? 1 : 0); worst = Math.max(worst, performance.now() - t); if (n % 240 === 239) await new Promise((r) => setTimeout(r)) } return worst }
  /** Moves time on in frames of 1/60 s; paints only the last one. */
  S.step = async (seconds) => { let left = Math.max(1, Math.round(seconds * 60)); while (left-- > 0) { S.time += 1 / 60; for (const f of S.queue.splice(0)) f(); ex.tick(S.time, 0) } ex.tick(S.time, 1); const wait = images.filter((i) => i && !i.complete); if (wait.length) { await Promise.all(wait.map((i) => i.ready)); ex.tick(S.time, 1) } }
  S.run = () => { S.running = true; const f = (t) => { if (!S.running) return; S.time = t / 1000; ex.tick(S.time, 1); requestAnimationFrame(f) }; requestAnimationFrame(f) }
  return S
}
