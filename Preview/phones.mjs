// Phones that play with each other through the real server code. All of them and the room live on one clock that the test turns (roomserver.mjs):
// nothing depends on how busy the machine is, and the same test always runs the same way. Buttons are pressed by their label, as a player does,
// and a phone can be driven into a tunnel, put into a pocket or lose its app. Used by cases.mjs.
import { mkdirSync } from 'node:fs'
import { RoomServer } from './roomserver.mjs'

/** What a phone remembers about somebody who has played before. */
export const known = (chefNumber) => ({ hasPlayed: true, hasLearnt: true, hasSaidHello: true, hints: ['smash', 'flip', 'lift', 'hold', 'drop', 'bell', 'send', 'gull', 'ink', 'wave', 'fish', 'undo', 'offer'], chefNumber })
/** The code as it stands on the ticket. */
export const codeOf = (s) => s.buttons.map((b) => b.label.match(/\d( \d){5}/)?.[0].replaceAll(' ', '')).find(Boolean)
/** For messages: where somebody is. */
export const view = (s) => `${s.screen}${s.sheets.length ? ' + ' + s.sheets : ''}${s.match ? ` at ${s.match.clock.toFixed(1)} s` : ''}`

// Runs inside the page: whatever goes out is put down in `net.out`, whatever comes in is handed over by the test.
function wire() {
  const net = (globalThis.net = { out: [], lines: new Map(), asks: new Map(), number: 0 }), own = globalThis.fetch
  globalThis.fetch = (url, o = {}) => {
    if (!/^https?:/.test(url) || String(url).startsWith(location.origin)) return own(url, o)
    return new Promise((yes, no) => { const id = ++net.number; net.asks.set(id, [yes, no]); net.out.push({ k: 'ask', id, url, method: o.method, headers: o.headers }) })
  }
  globalThis.WebSocket = class {
    readyState = 0; id = ++net.number
    constructor(url, protocols) { net.lines.set(this.id, this); net.out.push({ k: 'open', id: this.id, url, protocols }) }
    send(text) { if (this.readyState === 1) net.out.push({ k: 'text', id: this.id, text }) }
    close(code = 1005) { if (this.readyState < 2) { this.readyState = 2; net.out.push({ k: 'close', id: this.id, code }) } }
  }
  net.hear = (list) => {
    for (const m of list) {
      if (m.k === 'answer') { const [yes, no] = net.asks.get(m.id); net.asks.delete(m.id); m.status ? yes({ ok: m.status < 300, status: m.status, text: async () => m.body ?? '' }) : no(new TypeError('no connection')); continue }
      const w = net.lines.get(m.id); if (!w) continue
      if (m.k === 'opened') { w.readyState = 1; w.onopen?.({}) } else if (m.k === 'text') w.onmessage?.({ data: m.text }); else { net.lines.delete(m.id); w.readyState = 3; w.onclose?.(m) }
    }
  }
}

/** `b` = a browser of drive.mjs, `shots` = folder for pictures, or nothing. */
export async function world(b, { shots } = {}) {
  if (shots) mkdirSync(shots, { recursive: true })
  const srv = await RoomServer.open(), all = [], w = { all, server: srv, isDown: false }; let pictures = 0

  const toPhone = (p, m) => srv.later(() => (p.isCut ? p.late : p.inbox).push(m), p.way)
  /** One message leaves the phone. */
  function carry(p, m) {
    if (p.rules !== undefined && m.url) m.url = m.url.replace(/rules=\d+/, `rules=${p.rules}`)
    if (p.isCut || w.isDown) return m.k === 'open' ? srv.later(() => p.inbox.push({ k: 'closed', id: m.id, code: 1006, reason: '' }), 300) : m.k === 'ask' ? srv.later(() => p.inbox.push({ k: 'answer', id: m.id, status: 0 }), 300) : p.held.push(m)
    const line = p.lines.get(m.id)
    srv.later(async () => {
      if (m.k === 'ask') { const r = await srv.fetch(m.url, { method: m.method, headers: m.headers }); toPhone(p, { k: 'answer', id: m.id, status: r.status, body: r.body }) }
      else if (m.k === 'open') {
        const r = await srv.fetch(m.url.replace(/^ws/, 'http'), { headers: { Upgrade: 'websocket', 'Sec-WebSocket-Protocol': m.protocols.join(', ') } }), ws = r.webSocket?.server
        if (!ws) return toPhone(p, { k: 'closed', id: m.id, code: r.status === 500 ? 4500 : 1006, reason: '' })
        p.lines.set(m.id, ws); toPhone(p, { k: 'opened', id: m.id }); ws.connect((x) => toPhone(p, { ...x, id: m.id }))
      } else if (!line) return; else if (m.k === 'text') await srv.hear(line, m.text); else { await srv.hangUp(line, m.code); toPhone(p, { k: 'closed', id: m.id, code: m.code, reason: '' }) }
    }, p.way)
  }
  /** The phone lives up to now: hears, draws nothing, speaks. */
  async function live(p) {
    const n = Math.floor((srv.t - p.born) * 0.06) - p.done, list = p.inbox.splice(0)
    if (n < 1 && !list.length) return
    const r = await p.page.evaluate(async ([list, n]) => { if (list.length) { net.hear(list); await new Promise((r) => setTimeout(r)) } if (n > 0) await game.play(n / 60, () => true, 0); return { out: net.out.splice(0), log: game.log.splice(0) } }, [list, n])
    p.done += Math.max(0, n); note(p, r.log); for (const m of r.out) carry(p, m)
  }
  function note(p, log) {
    for (const [k, t] of log) if (k === 10) p.words.push(t); else if (k === 6) { const i = t.indexOf('='); if (i < 0) delete p.shelf[t]; else p.shelf[t.slice(0, i)] = t.slice(i + 1) }
  }

  /** { name, device, lang, profile, link, server, room, rules }: `room` = the ticket of an app that was closed while it was in a room, `rules` = the version of his game. */
  w.on = async (o) => {
    const before = [...(o.profile ? ['set profile=' + JSON.stringify(o.profile)] : []), ...(o.room ? ['set room=' + o.room] : [])], g = await b.open({ device: o.device ?? 'duo', lang: o.lang ?? 'zh', before: o.room ? [] : before, scale: o.scale ?? 1 })
    if (o.room) {                                                                // it asks for its room before the first picture: the wires must be there already
      await g.page.addInitScript(wire); await g.page.reload(); await g.page.waitForFunction(() => globalThis.start)
      await g.page.evaluate(async ([size, safe, scale, before]) => { globalThis.game = await globalThis.start({ size, safe, scale, before }) }, [[g.width, g.height], g.safe, o.scale ?? 1, [`lang ${o.lang ?? 'zh'}`, ...before]])
    } else await g.page.evaluate(wire)
    const p = { ...g, name: o.name, born: srv.t, done: 0, inbox: [], late: [], held: [], lines: new Map(), way: 40, isCut: false, isAsleep: false, words: [], rules: o.rules, shelf: { ...(o.profile ? { profile: JSON.stringify(o.profile) } : {}), ...(o.room ? { room: o.room } : {}) } }
    if (o.server) await g.command(`server ${o.server}`); if (o.link) await g.command(`link ${o.link}`)
    p.state = () => g.page.evaluate(() => game.state())
    /** The match clock minus the clock of the test. */
    p.sinceBell = async () => (await p.state()).match?.clock - p.born / 1000 - p.done / 60
    /** Presses the button with this label as soon as it stands still in the picture. */
    p.press = async (label, hold = 0.06) => {
      let s, was = null; for (let i = 0; i < 80; i++) {
        s = await p.state(); const q = s.buttons.find((b) => b.on && label.test(b.label)), x = q && q.box[0] + q.box[2] / 2, y = q && q.box[1] + q.box[3] / 2
        const isStill = was && q && Math.hypot(x - was[0], y - was[1]) < 2 && x > 0 && y > 0 && x < g.width && y < g.height; was = q && [x, y]; if (!isStill) { await w.run(0.1); continue }
        const f = await g.down(x, y); await w.run(hold); await g.up(f, x, y); await w.run(0.04); return
      }
      await p.shoot('stuck'); throw new Error(`${p.name} finds no button ${label} on ${view(s)}, only ${s.buttons.map((b) => b.label).join(' | ')}`)
    }
    p.until = async (what, f, max = 20) => {
      for (const end = srv.t + max * 1000; ;) { const s = await p.state(); if (f(s)) return s; if (srv.t > end) { await p.shoot('stuck'); throw new Error(`${p.name} waits ${max} s for: ${what}. He sees ${view(s)}, ${s.buttons.map((b) => b.label).join(' | ')}`) } await w.run(0.1) }
    }
    p.shoot = async (name) => { if (!shots) return; await g.step(1 / 60); p.done++; await g.page.locator('canvas').screenshot({ path: `${shots}/${String(pictures++).padStart(2, '0')}_${p.name}_${name}.png` }) }
    /** In a tunnel nothing gets through and nobody is told so. New lines fail; what was said on an old one arrives when the tunnel ends. */
    p.tunnel = (on) => { p.isCut = on; if (!on) { p.inbox.push(...p.late.splice(0)); for (const m of p.held.splice(0)) carry(p, m) } }
    /** So many milliseconds each way. */
    p.lag = (ms) => { p.way = ms }
    /** In the pocket not one picture is drawn; afterwards the clock has jumped. */
    p.sleep = async () => { await g.command('active 0'); await g.command('asleep 1'); await live(p); for (const m of await g.page.evaluate(() => net.out.splice(0))) carry(p, m); p.isAsleep = true }
    p.wake = async () => { const n = Math.floor((srv.t - p.born) * 0.06) - p.done; await g.page.evaluate((s) => { game.time += s }, n / 60); p.done += n; p.isAsleep = false; await g.command('asleep 0'); await g.command('active 1') }
    /** The system closes the app. What it has stored is the answer: { profile, room }. */
    p.kill = async () => { all.splice(all.indexOf(p), 1); await g.close(); for (const l of p.lines.values()) srv.later(() => srv.hangUp(l, 1006), p.way); return { profile: JSON.parse(p.shelf.profile ?? '{}'), room: p.shelf.room } }
    /** Names of the sounds since the last call. */
    p.played = () => g.page.evaluate(() => game.sounds.splice(0))
    /** What VoiceOver has read out since the last call. */
    p.heard = async () => p.words.splice(0)
    all.push(p); return p
  }
  /** Lets time go by for everybody who is awake. */
  w.run = async (seconds) => { for (const end = srv.t + seconds * 1000; srv.t < end - 0.5;) { await srv.advance(Math.min(end, srv.t + 1000 / 30)); await Promise.all(all.filter((p) => !p.isAsleep).map(live)) } }
  w.close = async () => { for (const p of all.splice(0)) await p.close() }
  return w
}
