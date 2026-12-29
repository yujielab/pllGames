// The room server inside a test: the real code of ../Server/src, but the clock is turned by the test. Nothing depends on how busy the machine is.
import { createRequire } from 'node:module'
import { fileURLToPath } from 'node:url'
import { existsSync } from 'node:fs'
const here = (p) => fileURLToPath(new URL(p, import.meta.url))
let bundle

/** Worker and room as one script. What they take from Cloudflare and from the clock comes from `WORLD`. */
async function code() {
  const lib = here('../Server/node_modules/esbuild'); if (!existsSync(lib)) throw new Error('The packages of the server are missing: cd Server && npm ci')
  const names = ['Response', 'Request', 'WebSocket', 'WebSocketPair'], define = { __TEST__: 'true', 'Date.now': 'WORLD.now', setTimeout: 'WORLD.later', clearTimeout: 'WORLD.never', 'crypto.getRandomValues': 'WORLD.random', ...Object.fromEntries(names.map((n) => [n, 'WORLD.' + n])) }
  const cloud = { name: 'cloud', setup(b) { b.onResolve({ filter: /^cloudflare:/ }, (a) => ({ path: a.path, namespace: 'cloud' })); b.onLoad({ filter: /./, namespace: 'cloud' }, () => ({ contents: 'export class DurableObject { constructor(ctx, env) { this.ctx = ctx; this.env = env } }' })) } }
  const r = await createRequire(here('../Server/package.json'))('esbuild').build({ loader: { '.png': 'binary', '.jpg': 'binary', '.woff2': 'binary' }, entryPoints: [here('../Server/src/worker.ts')], bundle: true, write: false, format: 'iife', globalName: 'SERVER', target: 'es2024', define, plugins: [cloud], logLevel: 'error' })
  return r.outputFiles[0].text + '\nreturn SERVER'
}

class Response {
  constructor(body = null, { status = 200, headers = {}, webSocket = null } = {}) { this.body = body; this.status = status; this.headers = new Headers(headers); this.webSocket = webSocket }
  static json(o, init) { return new Response(JSON.stringify(o), init) }
}
class Request { constructor(url, { method = 'GET', headers = {} } = {}) { this.url = String(url); this.method = method; this.headers = new Headers(headers) } }

/** TRACE=1 node cases.mjs <case>: everything that goes over the lines, without the clock. */
const trace = (way, line, text) => { if (process.env.TRACE && !/"p[io]ng"|"pose"/.test(text)) console.log(way, line.number ??= ++trace.count, text.slice(0, +process.env.TRACE > 1 ? +process.env.TRACE : 400)) }; trace.count = 0

/** The server's end of a line. What it says before the phone has been told that the line is open waits. */
class Socket {
  static OPEN = 1
  readyState = 1; early = []; attached = null; phone = null
  accept() {}
  send(text) { trace('<-', this, text); this.tell({ k: 'text', text }) }
  close(code = 1005, reason = '') { if (this.readyState === 1) { this.readyState = 3; this.tell({ k: 'closed', code, reason }) } }
  tell(m) { this.phone ? this.phone(m) : this.early.push(m) }
  connect(phone) { this.phone = phone; for (const m of this.early.splice(0)) phone(m) }
  serializeAttachment(o) { this.attached = structuredClone(o) }
  deserializeAttachment() { return this.attached }
}

/** One server and everything that will happen on it, in order. `t` = milliseconds since the start. */
export class RoomServer {
  t = 0; plan = []; rooms = new Map(); seed = 1
  /** The door is locked for people who try too often. */
  isStrict = false
  /** The computer centre has a bad day: every question is answered with an error. */
  isBroken = false
  static async open(seed = 1) {
    const s = new RoomServer(); s.seed = seed
    const WORLD = { now: () => 1_800_000_000_000 + Math.floor(s.t), later: (f, ms) => s.later(f, ms), never: (e) => { s.plan = s.plan.filter((x) => x !== e) }, random: (a) => { for (let i = 0; i < a.length; i++) a[i] = s.dice(); return a }, Response, Request, WebSocket: Socket, WebSocketPair: function () { const ws = new Socket(); return { 0: { server: ws }, 1: ws } } }
    s.code = new Function('WORLD', (bundle ??= await code()))(WORLD); s.WORLD = WORLD
    const limit = async () => ({ success: !s.isStrict }); s.env = { ROOMS: { getByName: (c) => s.stub(c) }, JOIN_LIMIT: { limit }, CREATE_LIMIT: { limit }, TEAM_ID: 'TEAM000000', BUNDLE_ID: 'test', STORE_URL: '', SELLER: '', CONTACT: '', PRIVACY_DATE: '' }
    return s
  }
  dice() { this.seed = (Math.imul(this.seed, 1664525) + 1013904223) >>> 0; return this.seed }
  later(f, ms = 0) { const e = { at: this.t + ms, f }; this.plan.push(e); return e }
  /** Lets everything happen that is due until then. */
  async advance(to) {
    for (;;) {
      let e = null; for (const x of this.plan) if (x.at <= to && (!e || x.at < e.at)) e = x
      if (!e) break
      this.plan.splice(this.plan.indexOf(e), 1); this.t = Math.max(this.t, e.at); await e.f()
    }
    this.t = to
  }

  /** Asks the front door. */
  async fetch(url, init) { return this.isBroken ? new Response('', { status: 500 }) : this.code.default.fetch(new Request(url, init), this.env) }
  /** A room as Cloudflare keeps it: it comes to life when somebody asks for it, storage and alarm outlive it. */
  room(code) { let r = this.rooms.get(code); if (!r) this.rooms.set(code, (r = { store: new Map(), alarm: null, sockets: new Set(), live: null })); return r }
  async wake(r) {
    if (r.live) return r.live
    let ready = null; const s = this
    const ctx = {
      storage: {
        kv: { get: (k) => structuredClone(r.store.get(k)), put: (k, v) => { r.store.set(k, structuredClone(v)) }, list: () => r.store.entries() },
        getAlarm: async () => r.alarm, deleteAll: async () => { r.store.clear(); r.alarm = null },
        setAlarm: async (at) => { r.alarm = at; s.later(async () => { if (r.alarm === at) { r.alarm = null; (await s.wake(r)).alarm() } }, at - s.WORLD.now()) },
      },
      acceptWebSocket: (ws) => { r.sockets.add(ws); ws.room = r }, getWebSockets: () => [...r.sockets].filter((w) => w.readyState === 1),
      blockConcurrencyWhile: (f) => (ready = f()), abort: () => s.crash(r),
    }
    r.live = new this.code.Room(ctx, this.env); await ready; return r.live
  }
  stub(code) {
    const r = this.room(code), call = (name) => async (...a) => (await this.wake(r))[name](...a)
    return { create: call('create'), fetch: call('fetch'), peek: call('peek'), crash: async () => this.crash(r) }
  }
  /** The machine under a room is gone: all lines break, what was only in memory is lost. */
  crash(r) { r.live = null; for (const ws of r.sockets) if (ws.readyState === 1) { ws.readyState = 3; ws.tell({ k: 'closed', code: 1006, reason: '' }) }; r.sockets.clear() }
  /** From the phone. */
  async hear(ws, text) { trace('->', ws, text); if (ws.readyState === 1 && ws.room) (await this.wake(ws.room)).webSocketMessage(ws, text) }
  /** The phone hangs up, or (1006) it is simply gone. */
  async hangUp(ws, code) { if (ws.readyState !== 1) return; ws.readyState = 3; if (ws.room) { ws.room.sockets.delete(ws); (await this.wake(ws.room)).webSocketClose(ws, code) } }
}
