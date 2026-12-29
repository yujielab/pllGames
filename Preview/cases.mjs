// Every way through rooms and matches that does not go as planned, played by two or three phones with real touches against the real server code.
//   node cases.mjs                 all of them        node cases.mjs tunnel pocket      only these
//   --at-once 2                    so many side by side       --shots <dir>    pictures of every step      --wasm <file>    another build
// One line per case; the exit code is 1 if one of them went wrong. Needs a build (build.sh) and the packages of ../Server (npm ci).
// Seconds are seconds of the test's own clock, see phones.mjs: a busy machine makes it slower, not different.
import { browser } from './drive.mjs'
import { world, known, codeOf, view } from './phones.mjs'

const inRoom = (s) => s.screen === 'RoomScreen' && !s.sheets.length, isPlaying = (s) => s.screen === 'MatchScreen' && !s.sheets.length && s.match?.clock > 0.3, isOver = (s) => s.screen === 'ResultScreen'
const can = (label) => (s) => s.buttons.some((b) => b.on && label.test(b.label)), READY = /^(准备好了|Ready)$/, isTwo = can(/^(准备好了|Ready|换厨师|Change chef)$/), HOST = /约朋友|Play a friend/
/** Together again. Whoever comes back wants to play: his stamp falls by itself, so the next match may have begun already. */
const isBack = (s) => inRoom(s) && isTwo(s) || isPlaying(s)
const LINK = (code) => `https://burger.cuven.us/r/${code}`

class Case {
  constructor(name, w) { this.name = name; this.wrong = []; this.w = w; this.run = w.run }
  /** A fact that has to be true; the next step is done in any case. */
  ok(is, what) { if (!is) this.wrong.push(what) }
  async said(p, words) { const l = await p.heard(); this.ok(l.some((x) => x.includes(words)), `${p.name} was not told "${words}", only "${l.join('", "')}"`) }
  /** "Ready", unless his stamp falls by itself. */
  async ready(p) { if (can(READY)(await p.state())) await p.press(READY) }
  /** Address of a room with other numbers: seconds a match takes, patience of the room. */
  tuned({ length = 60, times = {}, rules = {} } = {}) { return `https://test.example/tune/${encodeURIComponent(JSON.stringify({ rules: { match: { length: length * 1000, highTide: Math.max(0, length - 10) * 1000 }, ...rules }, times }))}` }
  /** A opens a room with a tap. */
  async host(o = {}) {
    const A = await this.w.on({ name: 'A', device: 'duo', lang: 'zh', profile: known(0), server: this.tuned(o), ...o.a }); await this.run(1.2); await A.press(HOST)
    return { A, code: codeOf(await A.until('the six digits', codeOf, 10)) }
  }
  /** A in his room and B, who has tapped the link; with `start` both already cook. */
  async pair(o = {}) {
    const { A, code } = await this.host(o), B = await this.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: this.tuned(o), link: LINK(code), ...o.b })
    await B.until('the room', (s) => s.screen === 'RoomScreen' && (isTwo(s) || s.sheets.length > 0), 12)        // a newcomer is offered the lesson at once
    if (o.start ?? true) { await this.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying) }
    return { A, B, code }
  }
  async inTime(A, B) { const d = (await A.sinceBell()) - (await B.sinceBell()); this.ok(Math.abs(d) < 0.25, `the match clocks are ${d.toFixed(2)} s apart`) }
  /** Both cook in the same second, and the sea is as high here as it is low there. */
  async same(A, B) {
    const a = await A.state(), b = await B.state(); this.ok(isPlaying(a) && isPlaying(b), `not both are cooking: ${view(a)}, ${view(b)}`)
    await this.inTime(A, B); this.ok(Math.abs((a.match?.tide ?? 0) + (b.match?.tide ?? 9)) < 0.03, `the tide differs: ${a.match?.tide} and ${b.match?.tide}`)
  }
}

const cases = {
  /** The plain way: four taps for the host, one for his friend; a match of 25 seconds, a second one, another cook, a third one. */
  async friends(t) {
    const { A, B } = await t.pair({ length: 25, start: false }); await t.ready(A)
    for (let i = 1; i <= 2; i++) {
      await A.until(`match ${i}`, isPlaying); await B.until(`match ${i}`, isPlaying); await A.shoot('match'); await A.command('bot 0.8 1'); await B.command('bot 0.5 2')
      await A.until('the result', isOver, 45); await B.until('the result', isOver, 5); await t.run(4); await A.shoot('result'); await B.shoot('result')
      if (i === 1) { await A.press(/再来/); await t.run(1.5); await A.shoot('asks'); await B.shoot('is_asked'); await t.said(B, 'rematch'); await B.press(/Rematch/) }
    }
    await A.press(/换厨师/); await A.until('the room', inRoom, 6); await t.run(0.6); await A.press(/下一个厨师/); await t.run(0.5); await t.ready(A); await t.run(1); await A.shoot('ready'); await B.shoot('told'); await B.press(/Rematch|^Ready$/); await B.until('the third match', isPlaying); await A.until('the third match', isPlaying); await t.same(A, B)
  },
  /** A pokes his friend across the water: B sees and hears the face at once and pays him back. Nobody is told about it in words. */
  async tease(t) {
    const { A, B } = await t.pair({ length: 60 }), poke = async (p) => { const [x, y, w, h] = (await p.state()).match.boxes.rival, f = await p.down(x + w / 2, y + h * 0.5); await t.run(0.06); await p.up(f, x + w / 2, y + h * 0.5) }
    await t.run(2); await A.played(); await B.played(); await poke(A); await t.run(0.1); t.ok((await A.played()).some((s) => /^voice_cuven/.test(s)), 'A pokes, and his cook says nothing')
    await t.run(0.5); await A.shoot('teases'); await B.shoot('is_teased'); t.ok((await B.played()).some((s) => /^voice_cuven/.test(s)), 'B does not hear the face of his friend')
    await poke(B); await t.run(0.6); await A.shoot('gets_it_back'); await B.shoot('pays_back'); t.ok((await A.played()).some((s) => /^voice_keel/.test(s)), 'A does not hear the answer')
    for (let i = 0; i < 12; i++) { await poke(A); await t.run(0.1) } t.ok((await B.played()).filter((s) => /^voice_cuven/.test(s)).length <= 3, 'whoever drums on his friend makes a machine gun of faces'); await t.run(1.6); await t.same(A, B)
  },
  /** Both throw: B hits the prank of A in the air. Both fall into the sea, nobody loses anything, and both phones tell the same story. */
  async collide(t) {
    const { A, B } = await t.pair({ length: 60, rules: { pranks: { start: [100, 100] } } }), send = async (p, i) => { const [x, y, w, h] = (await p.state()).match.boxes.tokens[i], f = await p.down(x + w / 2, y + h / 2); await t.run(0.06); await p.up(f, x + w / 2, y + h / 2) }
    await t.run(1.5); await A.played(); await B.played(); await send(A, 0); await t.run(0.7); await B.shoot('sees_it_coming'); await send(B, 0); await t.run(0.4); await A.shoot('crash'); await B.shoot('crash'); await t.run(0.5); await A.shoot('sea'); await B.shoot('sea')
    for (const p of [A, B]) { t.ok((await p.played()).includes('air_crash'), `${p.name} hears no crash`); const m = (await p.state()).match; t.ok(!m.defence, `${p.name} still has to defend himself against ${JSON.stringify(m.defence)}`) }
    await t.run(2.5); const a = await A.state(), b = await B.state(); t.ok(a.match.floats[0].fill < 0.5 && b.match.floats[0].fill < 0.5, 'a float is still full'); await t.same(A, B)
  },
  /** The golden order comes to both boards in the same moment, and what lay there is set aside with everything on it. Whoever does not win it goes on where he was. */
  async golden(t) {
    const { A, B } = await t.pair({ length: 60, rules: { golden: { from: 8000, to: 8000, notice: 3000 } } }), board = async (p) => (await p.state()).match, sees = (s) => !!s.match?.golden
    await A.command('lay 2'); await t.run(1.2); const before = await board(A); t.ok(before.layers.length === 2, `A should have two layers, he has ${before.layers.length}`); await B.command('bot 1 3')
    const a = await A.until('the golden order', sees, 10), b = await B.state(); t.ok(sees(b), 'the golden order is not on both boards at once'); t.ok(!a.match.layers.length, 'the golden order begins on a full board'); await t.run(0.2); await A.shoot('golden'); await B.shoot('golden'); await t.run(1.5); await A.shoot('set_aside')
    await A.until('the end of the golden order', (s) => !sees(s), 25); await t.run(0.3); await A.shoot('taken'); await B.shoot('won'); const after = await board(A)
    t.ok(after.golden === null, 'the lost golden order stays'); await A.command('lay 9'); await t.run(0.5)
    const [x, y, w, h] = after.boxes.bell, f = await A.down(x + w / 2, y + h / 2); await t.run(0.06); await A.up(f, x + w / 2, y + h / 2); await t.run(0.4); await A.shoot('back'); const back = await board(A)
    t.ok(back.order === before.order && back.layers.length === 2, `what A had begun does not come back: ${before.order} with 2 layers before, ${back.order} with ${back.layers.length} after`); await t.run(1); await t.same(A, B)
  },
  /** Time is up while both have something on the board: the wave eats it, both hear the whistle together, and both see the same winner. */
  async last(t) {
    const { A, B } = await t.pair({ length: 14 }); await A.command('lay 3'); await B.command('lay 1'); await t.run(1); await A.until('the last second', (s) => s.match?.left < 0.6, 16); const tide = (await A.state()).match.tide; await A.played(); await B.played()
    await t.run(0.75); const w = [(await A.played()), (await B.played())].map((l) => l.some((s) => /whistle_end/.test(s))); t.ok(w[0] && w[1], `the whistle: A ${w[0]}, B ${w[1]}`); await A.shoot('zero'); await B.shoot('zero')
    for (let i = 1; i < 6; i++) { await t.run(0.55); await A.shoot('end' + i); await B.shoot('end' + i) } const end = (await A.state()).match; if (end) t.ok(end.tide > tide, `the last bite of A has moved nothing: ${tide} before, ${end.tide} after`)
    await A.until('the result', isOver, 6); await B.until('the result', isOver, 2); await t.run(2.5); await A.shoot('result'); await B.shoot('result'); await t.said(A, '你赢了')
  },
  /** B drives through a tunnel for eight seconds and goes on cooking, then for half a minute: the match does not count, the room stays. */
  async tunnel(t) {
    const { A, B } = await t.pair({ length: 90 }); await A.command('bot 0.7 1'); await B.command('bot 0.6 2'); await t.run(4)
    await A.heard(); await B.heard(); await B.tunnel(true); for (let i = 0; i < 4; i++) { await t.run(2); await A.shoot('away'); await B.shoot('offline') } await t.said(A, '朋友掉线了'); await t.said(B, 'Offline')
    await B.tunnel(false); await t.run(3); await A.shoot('back'); await B.shoot('back'); await t.said(A, '回来了'); await t.said(B, 'Back again'); await t.run(1.5); await t.same(A, B)
    await B.tunnel(true); await A.until('the end of patience', (s) => s.sheets.includes('QuestionSheet'), 40); await B.until('the end of patience', (s) => s.sheets.includes('QuestionSheet'), 8); await t.run(0.6); await A.shoot('void'); await B.shoot('void')
    await A.press(/回房间/); await B.press(/room/); await t.run(1.5); await A.shoot('room'); await B.shoot('room'); await B.tunnel(false); await A.until('B in the room again', isBack, 12); await B.until('A in the room', isBack, 12)
  },
  /** A line with half a second each way: slower answers, the same match. */
  async slow(t) {
    const { A, B } = await t.pair({ length: 40, start: false }); await B.lag(500); await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying); await A.command('bot 0.7 1'); await B.command('bot 0.8 2')
    await t.run(12); await B.shoot('slow'); await A.shoot('slow'); await t.inTime(A, B)
    await A.until('the result', isOver, 45); await B.until('the result', isOver, 8)
  },
  /** After the match A looks at another app, B asks for a rematch: his wish is still there when A comes back a good while later, and one tap of A starts the match. */
  async wish(t) {
    const { A, B } = await t.pair({ length: 25 }); await A.command('bot 0.8 1'); await B.command('bot 0.5 2')
    await A.until('the result', isOver, 45); await B.until('the result', isOver, 5); await t.run(5); await A.sleep(); await t.run(1.5); await B.press(/Rematch/); await t.run(1); await B.shoot('asks')
    for (const n of [12, 24]) { await t.run(12); await B.shoot(`waits_${n}`); t.ok(!can(/Rematch/)(await B.state()), `the wish of B is gone after ${n} s`) }
    await A.wake(); await t.run(2); await A.shoot('finds'); await B.shoot('is_found'); await A.press(/再来/); await A.until('the second match', isPlaying); await B.until('the second match', isPlaying); await t.same(A, B)
  },
  /** A banner at the top of the screen changes nothing; seven seconds in the pocket: the kitchen has stood still, the match has not. */
  async pocket(t) {
    const { A, B } = await t.pair({ length: 90 }); await t.run(3); await A.heard(); await B.command('active 0'); await t.run(0.6); await B.command('active 1'); await t.run(0.4); t.ok(!(await A.heard()).length, 'a banner on the phone of B was reported to A')
    await B.sleep(); await t.run(1.5); await A.shoot('away'); await t.said(A, '朋友走开了'); await t.run(5.5); await B.wake(); await t.run(0.4); await B.shoot('woken'); await t.run(2.5); await A.shoot('back'); await B.shoot('back'); await t.said(A, '回来了'); await t.same(A, B)
  },
  /** The system closes the app of B in the middle of a match: at the next start he stands at his griddle again. */
  async killed(t) {
    const { A, B } = await t.pair({ length: 60 }); await t.run(4); const saved = await B.kill(); await t.run(3); await A.shoot('away')
    const C = await t.w.on({ name: 'B2', device: 'iphone', lang: 'en', ...saved }); for (let i = 0; i < 6; i++) { await t.run(0.35); await C.shoot('start'); const s = await C.state(); t.ok(s.screen !== 'TitleScreen' || i < 4, 'the title is shown to somebody who comes back into his match') }
    await C.until('his match', isPlaying, 5); await t.run(1); await t.same(A, C)
  },
  /** The host looks for his friend in another app and the system closes the game: he comes back to his own place, and only there. */
  async lobby(t) {
    const { A, B, code } = await t.pair({ start: false }); const saved = await A.kill(); await t.run(3); await B.shoot('away'); const C = await t.w.on({ name: 'A2', device: 'duo', lang: 'zh', ...saved })
    await C.until('his room', (s) => inRoom(s) && codeOf(s) === code, 6); await t.run(2); await C.shoot('back'); await B.shoot('back'); await t.ready(C); await B.until('the match', isPlaying); await C.until('the match', isPlaying)
  },
  /** B gives up, after two questions. Both see the same end and stay together: one tap each, and they play again. */
  async quit(t) {
    const { A, B } = await t.pair(); await t.run(1); await B.command('back'); await t.run(0.8); await B.shoot('menu'); await B.press(/^Give up$/); await t.run(0.5); await B.shoot('sure'); t.ok((await B.state()).screen === 'MatchScreen', 'one tap was enough to give up'); await B.press(/^Give up$/)
    await t.run(1.2); await A.shoot('washed'); await B.shoot('washed'); await A.until('the result', isOver, 8); await B.until('the result', isOver, 2); await t.run(4); await A.shoot('result'); await B.shoot('result'); await t.said(A, '白旗'); await A.press(/再来/); await B.press(/Rematch/)
    await A.until('the second match', isPlaying); await B.until('the second match', isPlaying); await t.same(A, B)
  },
  /** Before the opening bell giving up is only a change of mind: nobody wins, both stand in the room. */
  async early(t) {
    const { A, B } = await t.pair({ start: false }); await t.ready(A); await B.until('the countdown', (s) => s.screen === 'MatchScreen' && s.match?.clock < -1 && s.match.clock > -3.4); await B.command('back'); await t.run(0.7); await B.press(/^Give up$/); await t.run(0.4); await B.press(/^Give up$/)
    await B.until('the room', inRoom, 6); await A.until('the reason', (s) => s.sheets.includes('QuestionSheet'), 6); await t.run(0.8); await A.shoot('told'); await t.said(A, '先撤了'); await A.press(/回房间/); await A.until('the room', inRoom, 4); await t.run(1.2); await A.shoot('room'); await B.shoot('room'); await A.until('the friend', isTwo, 4)
  },
  /** The friend comes while A plays the computer: the practice ends by itself and both stand in the room. */
  async warm(t) {
    const { A, code } = await t.host(); await A.press(/电脑/); await A.until('the practice', isPlaying); await t.run(2)
    const B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: `cuvenhamburger://r/${code}` }); await A.until('his room', inRoom, 8); await A.shoot('room'); await t.said(A, '朋友来了'); await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying); await t.same(A, B)
  },
  /** Practice stands still behind its menu, and out of it one comes back to where one was: to the room, or to the title. */
  async practice(t) {
    const { A, code } = await t.host(); await A.press(/电脑/); await A.until('the practice', isPlaying); await A.command('back'); await t.run(0.6); const a = (await A.state()).match.clock; await t.run(1); await A.shoot('menu'); t.ok(Math.abs((await A.state()).match.clock - a) < 0.05, 'practice goes on behind its menu')
    await A.press(/不练了/); await A.until('the room', (s) => inRoom(s) && codeOf(s) === code, 5); await A.command('back'); await A.until('the title', (s) => s.screen === 'TitleScreen', 5); await t.run(1); await A.press(/^练习/); await A.press(/新手/); await A.until('the practice', isPlaying); await A.command('back'); await A.press(/不练了/); await A.until('the title', (s) => s.screen === 'TitleScreen', 5)
  },
  /** B has never played: he is offered the lesson, A sees what he waits for, and afterwards both begin. */
  async newcomer(t) {
    const { A, B } = await t.pair({ start: false, b: { profile: { hasSaidHello: true } } }); await B.until('the offer of a lesson', can(/Teach me/), 8); await B.shoot('offer'); await B.press(/Teach me/); await B.until('the lesson', (s) => s.screen === 'MatchScreen', 6); await t.run(2.5); await B.shoot('lesson'); await A.shoot('sees')
    await B.press(/Skip/); await B.until('the room', inRoom, 8); await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying)
  },
  /** Mistyped digits stay on the keypad, the right ones lead in, and a third phone is told that two are inside already. */
  async codes(t) {
    const { A, code } = await t.host(), B = await t.w.on({ name: 'B', device: 'se', lang: 'en', profile: known(1), server: t.tuned() }); await t.run(1.2); await B.press(/Join/); await t.run(0.7); const type = async (c) => { for (const d of c) await B.press(new RegExp(`^${d}$`), 0.04) }
    await type(code === '999999' ? '888888' : '999999'); await t.run(1.5); await B.shoot('wrong'); await t.said(B, 'No such room'); t.ok((await B.state()).sheets.includes('JoinSheet'), 'the keypad has gone after wrong digits'); await type(code); await B.until('the room', inRoom, 6); await t.run(1)
    const C = await t.w.on({ name: 'C', device: 'duoc', lang: 'zh', profile: known(2), server: t.tuned(), link: LINK(code) }); await C.until('a way on', can(/我来约朋友/), 8); await C.shoot('full'); await t.said(C, '两个人'); await C.press(/我来约朋友/); await C.until('a room of his own', (s) => codeOf(s) && codeOf(s) !== code, 8); await A.shoot('undisturbed')
  },
  /** A taps the link of somebody else during a match: he is asked, stays, is asked again and goes. B has won, C has company. */
  async linked(t) {
    const { A, B } = await t.pair(), C = await t.w.on({ name: 'C', device: 'duoc', lang: 'zh', profile: known(2), server: t.tuned() }); await t.run(1.2); await C.press(HOST); const other = codeOf(await C.until('the six digits', codeOf, 10))
    await A.command(`link ${LINK(other)}`); await t.run(0.8); await A.shoot('question'); await A.press(/接着打/); await A.until('his match', isPlaying, 4); await A.command(`link ${LINK(other)}`); await A.press(/去朋友那儿/)
    await A.until('the other room', (s) => inRoom(s) && codeOf(s) === other, 6); await C.until('company', (s) => inRoom(s) && isTwo(s), 5); await t.run(1); await A.shoot('other'); await C.shoot('other'); await B.until('his victory', isOver, 8)
  },
  /** The host taps his own link in the chat: he is in this room already. */
  async own(t) {
    const { A, code } = await t.host(); await t.run(0.5); await A.command(`link ${LINK(code)}`); await t.run(2); const s = await A.state(); t.ok(inRoom(s) && codeOf(s) === code && can(/发给朋友/)(s), `his own link led to ${view(s)}`)
  },
  /** The friend leaves the room before the match: the room stays open under the same digits, and he can come back. */
  async leaves(t) {
    const { A, B, code } = await t.pair({ start: false }); await t.run(0.5); await A.heard(); await B.press(/^Leave$/); await B.until('the title', (s) => s.screen === 'TitleScreen', 5); await t.run(1); await A.shoot('left'); await t.said(A, '朋友走了'); await A.until('the button for the link', can(/发给朋友/), 6); await B.command(`link ${LINK(code)}`); await A.until('B again', can(READY), 8)
  },
  /** The host has sent his link, looks at the title and asks for a room again: it is the one his friend has the link of, and he alone says when it begins. */
  async again(t) {
    const { A, code } = await t.host(); await t.run(0.5); await A.press(/^离开$/); await A.until('the title', (s) => s.screen === 'TitleScreen', 5)
    const B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: LINK(code) }); await B.until('the room', (s) => inRoom(s) && codeOf(s) === code, 12); await t.run(1); await A.press(HOST)
    const s = await A.until('his own room', (s) => inRoom(s) && codeOf(s), 10); t.ok(codeOf(s) === code, `another room: ${codeOf(s)} instead of ${code}`); await A.until('his friend', isTwo, 6); await t.run(4); t.ok(inRoom(await A.state()), 'the match has begun by itself'); await A.shoot('met'); await B.shoot('met')
    await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying)
  },
  /** They have met, and the host leaves by mistake: the ticket on the title leads back to his friend. */
  async mistake(t) {
    const { A, B, code } = await t.pair({ start: false }); await t.run(0.5); await A.press(/^离开$/); await A.until('the title', (s) => s.screen === 'TitleScreen', 5); await t.run(2.5); await A.shoot('title'); await A.press(/上次的房间/)
    const s = await A.until('the room', (s) => inRoom(s) && isTwo(s) || isPlaying(s), 10); t.ok(isPlaying(s) || codeOf(s) === code, `another room: ${codeOf(s)} instead of ${code}`); await B.until('his friend', (s) => isTwo(s) || isPlaying(s), 6)
  },
  /** Everybody has gone and the room has closed; hours later one of them taps the old link: the same digits are open again. */
  async old(t) {
    const { A, code } = await t.host({ times: { idle: 1500 } }); await A.press(/^离开$/); await t.run(3.5); const B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: LINK(code) }); const s = await B.until('the room', (s) => inRoom(s) && codeOf(s), 8); t.ok(codeOf(s) === code, 'the old link leads to other digits')
  },
  /** The server forgets the match (it is started anew): nobody is blamed, both go back to their room. */
  async crash(t) {
    const { A, B, code } = await t.pair(); await t.run(3); await t.w.server.fetch(`https://test.example/test/${code}/crash`); await A.until('an explanation', (s) => s.sheets.includes('QuestionSheet') || isPlaying(s) && s.match.clock > 9, 15); await t.run(1); await A.shoot('told'); await B.shoot('told')
    if ((await A.state()).sheets.length) { await A.press(/回房间/); await B.press(/room/); await A.until('the room', isBack, 8); await B.until('the room', isBack, 8) } else { await t.run(1); await t.same(A, B) }
  },
  /** No connection at all: a reason, a way to try again that works, and practice works without any network. */
  async dead(t) {
    const A = await t.w.on({ name: 'A', device: 'se', lang: 'en', profile: known(0), server: t.tuned() }); await A.tunnel(true); await t.run(1.2); await A.press(HOST); await t.run(1); await A.shoot('waits'); await A.until('a way to try again', can(/Try again/), 12); await A.shoot('reason'); await t.said(A, 'Wi-Fi')
    await A.tunnel(false); await A.press(/Try again/); await A.until('the six digits', codeOf, 8); await t.run(0.5); await A.shoot('open')
  },
  /** Both have been away for a minute, one after the other: nobody waits for anybody, the match does not count, the room is still there. */
  async gone(t) {
    const { A, B } = await t.pair({ length: 90 }); await t.run(4); await A.sleep(); await t.run(1); await B.sleep(); await t.run(60); await A.wake(); await t.run(2.5); await A.shoot('woken'); await B.wake(); await t.run(3); await B.shoot('woken')
    for (const [p, w] of [[A, /回房间/], [B, /room/]]) if ((await p.state()).sheets.length) await p.press(w)
    await A.until('B in the room', isBack, 12); await B.until('A in the room', isBack, 12); await t.ready(A); await t.ready(B); await A.until('the next match', isPlaying); await B.until('the next match', isPlaying)
  },
  /** The computer centre answers with errors: a reason, practice as a way out, and when it works again the same button works. */
  async broken(t) {
    t.w.server.isBroken = true; const A = await t.w.on({ name: 'A', device: 'se', lang: 'zh', profile: known(0), server: t.tuned() }); await t.run(1.2); await A.press(HOST); await A.until('a way to try again', can(/再试一次/), 12); await t.run(1); await A.shoot('reason'); await t.said(A, '停电')
    await A.press(/电脑|练一局/); await A.until('the practice', isPlaying); await A.command('back'); await A.press(/不练了/); await A.until('a way on', (s) => s.screen === 'TitleScreen' || can(/再试一次/)(s), 6); await t.run(1); await A.shoot('after'); t.w.server.isBroken = false
    await A.press(can(/再试一次/)(await A.state()) ? /再试一次/ : HOST); await A.until('the six digits', codeOf, 8)
  },
  /** The server breaks in the middle of a match and comes back after five seconds: both cook on, nothing is lost. */
  async hiccup(t) {
    const { A, B } = await t.pair({ length: 90 }); await A.command('bot 0.7 1'); await B.command('bot 0.6 2'); await t.run(8); t.w.server.isBroken = true; for (const p of [A, B]) for (const l of p.lines.values()) t.w.server.later(() => { l.tell({ k: 'closed', code: 1006, reason: '' }); return t.w.server.hangUp(l, 1006) })
    await t.run(3); await A.shoot('alone'); await B.shoot('alone'); await t.run(2); t.w.server.isBroken = false; await t.run(6); await A.shoot('back'); await t.same(A, B)
  },
  /** Too many tries: B is told how long to wait, waits and gets in without another tap. */
  async many(t) {
    const { A, code } = await t.host(); t.w.server.isStrict = true; const B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: LINK(code) }); await B.until('a reason', (s) => s.screen === 'RoomScreen' && can(/computer|Practise/)(s), 8); await t.run(3); await B.shoot('wait')
    t.w.server.isStrict = false; await B.until('the room', (s) => inRoom(s) && isTwo(s), 75); await t.run(1); await B.shoot('in'); await A.until('B', isTwo, 4)
  },
  /** The host has never played and takes the lesson while he waits; his friend comes in the middle of it. The lesson gets shorter, and both start. */
  async pupil(t) {
    const { A, code } = await t.host({ a: { profile: { hasSaidHello: true } } }); await t.run(1); await A.shoot('offer'); await A.press(/教我|电脑|学/); await A.until('the lesson', (s) => s.screen === 'MatchScreen', 6); await t.run(4)
    const B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: LINK(code) }); await B.until('the room', inRoom, 8); await t.run(2); await B.shoot('waits'); await A.shoot('told'); await t.said(A, '朋友'); await A.press(/跳过/); await A.until('the room', inRoom, 8); await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying)
  },
  /** A link comes in the middle of the first lesson: the friend is more important, nobody is asked. */
  async called(t) {
    const { code } = await t.host(), B = await t.w.on({ name: 'B', device: 'se', lang: 'en', profile: { hasSaidHello: true }, server: t.tuned() }); await t.run(1.2); await B.command('lesson'); await t.run(5); await B.command(`link ${LINK(code)}`); await t.run(1); await B.shoot('asked')
    if ((await B.state()).sheets.length) t.ok(false, 'he is asked although nothing is at stake'); await B.until('the room', (s) => inRoom(s) && codeOf(s) === code, 6)
  },
  /** One of two friends has a newer game: each of them is told who has to update, and the room waits. A third one has a game that is too old for the server. */
  async versions(t) {
    const { A, code } = await t.host(), B = await t.w.on({ name: 'B', device: 'iphone', lang: 'en', profile: known(1), server: t.tuned(), link: LINK(code), rules: 2 }); await B.until('a reason', (s) => s.screen === 'RoomScreen' && can(/computer|Practise/)(s), 8); await t.run(1.5); await B.shoot('newer'); await A.shoot('older'); await t.said(B, 'update'); await t.said(A, '更新')
    const C = await t.w.on({ name: 'C', device: 'se', lang: 'zh', profile: known(2), server: t.tuned(), link: LINK(code), rules: 0 }); await C.until('a reason', can(/去更新/), 8); await t.run(1); await C.shoot('too_old'); await t.said(C, '更新')
  },
  /** The same place in the room is taken by a second app of the same player: the first one says so and can take it back. */
  async devices(t) {
    const { A, B, code } = await t.pair({ start: false }); await t.run(0.5); await A.heard(); const D = await t.w.on({ name: 'A2', device: 'ipad', lang: 'zh', profile: known(0), room: A.shelf.room, server: t.tuned() }); await D.until('his place', (s) => inRoom(s) && codeOf(s) === code, 8)
    await A.until('an explanation', can(/在这台上玩/), 6); await t.run(1); await A.shoot('told'); await D.shoot('tablet'); await t.said(A, '另一台'); await A.press(/在这台上玩/); await A.until('his place again', isBack, 8); await t.run(1); await D.shoot('told'); await t.ready(A); await A.until('the match', isPlaying); await B.until('the match', isPlaying)
  },
}

const args = process.argv.slice(2), option = (n, d) => { const i = args.indexOf('--' + n); return i < 0 ? d : args.splice(i, 2)[1] }, shots = option('shots'), wasm = option('wasm'), atOnce = +option('at-once', 2)
const names = args.length ? args : Object.keys(cases), missing = names.filter((n) => !cases[n]); if (missing.length) { console.log(`There is no case ${missing}. ${Object.keys(cases).join(' ')}`); process.exit(2) }
const b = await browser(wasm ? { wasm } : {}), queue = [...names]; let bad = 0
async function next() {
  for (let n; (n = queue.shift());) {
    const t = new Case(n, await world(b, { shots: shots && `${shots}/${n}` })), t0 = performance.now()
    try { await cases[n](t) } catch (e) { t.wrong.push(String(e.message ?? e)) }
    for (const p of t.w.all) { const r = await p.report().catch(() => ({ missing: ['the page has died'] })); if (r.missing.length) t.wrong.push(`${p.name} misses pictures: ${r.missing}`); if (p.errors.length) t.wrong.push(`${p.name}: ${[...new Set(p.errors)].join(' / ')}`) }
    await t.w.close(); if (t.wrong.length) bad++; console.log(`${t.wrong.length ? 'BAD' : 'ok '} ${n.padEnd(9)} ${Math.round(t.w.server.t / 1000)} s in ${Math.round((performance.now() - t0) / 1000)} s${t.wrong.map((x) => '\n      ' + x.slice(0, 600)).join('')}`)
  }
}
await Promise.all(Array.from({ length: Math.min(atOnce, names.length) }, next)); await b.close(); console.log(bad ? `${bad} of ${names.length} went wrong` : `all ${names.length} cases are fine`); process.exit(bad ? 1 : 0)
