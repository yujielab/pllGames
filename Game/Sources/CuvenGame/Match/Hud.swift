import CuvenCore
import SpriteKit

/// Everything the player reads during a match: duel bar with both faces, clock, order tickets, prank floats, menu button, news, and the word and the points of every burger.
/// It reads the `Table` once per frame; the moments add what has no state: pushes, slams, fanfares. The single boards are in the folder `Hud`.
public final class Hud: MatchPart {
    public let node = SKNode()
    private let table: Table
    /// What hangs at the upper edge, and what hangs from the rope of my pier: each comes into the picture with its own ground.
    private let roof = SKNode(), counter = SKNode()
    private let bar = DuelBar(), cooks = [BarCook(.me), BarCook(.rival)], clock = BuoyClock(), star = LeadStar(), wheel = MenuWheel()
    private let loose = LooseThings(), tickets: TicketLine, rack: FloatRack, sign = SkySign(), missing = MissingSign(), card = ServedCard(), fire = FireWord(), bell = LastBell()
    private var plan: HudPlan, soon: [(left: Double, run: (Hud) -> Void)] = []
    /// Seconds since this screen has begun. `rang` = when my last burger left the board, `landing` = when the last swell of each side hits, `lostUntil` = so long the card hangs that tells me who has won the golden order.
    private var now = 0.0, rang = -9.0, landing = [-9.0, -9.0], lostUntil = -9.0
    /// What the bar shows from the verdict on: the water of the winner fills it.
    private var held: Double?
    /// Seconds until the line that comes next hops again for somebody who stands still.
    private var hint = 0.0

    public init(_ t: Table) {
        table = t; plan = HudPlan(t.layout, t.window); tickets = TicketLine(t, loose); rack = FloatRack(t)
        for (n, z) in [(rack.node, 2), (tickets.node, 12), (loose.node, 44)] as [(SKNode, CGFloat)] { n.zPosition = z; counter.addChild(n) }
        for (n, z) in [(bar.node, 50), (clock.node, 57), (cooks[0].node, 60), (cooks[1].node, 60), (star.node, 71)] as [(SKNode, CGFloat)] { n.zPosition = z; roof.addChild(n) }
        for (n, z) in [(counter, 0), (sign.node, 48), (missing.node, 47), (roof, 0), (wheel.node, 72), (fire.node, 84), (bell.node, 86)] as [(SKNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
        table.fx.front.addChild(card.node); card.node.zPosition = 76; table.fx.front.addChild(sign.front); sign.front.zPosition = 74; table.fx.front.addChild(bell.front); bell.front.zPosition = 86
        bar.starts = { [weak self] in self?.starts($0, $1) }; bar.hits = { [weak self] in self?.hits($0, $1) }; star.lands = { [weak self] in self?.takesLead($0) }
        for c in cooks { c.drips = { [weak self] p in guard let self, bell.gone <= 0 else { return }; table.fx.drip(Sprite.dripWater, at: p, size: 0.7, inFront: true) } }
        tickets.lands = { [weak self] in self?.play("ticket", 0.45, rate: 1.12) }; fire.slams = { [weak self] in self?.slam(at: $0) }; bell.slams = { [weak self] in self?.boom(at: $0) }
        bell.eyes = { [weak t] in guard let t, t.isCalm else { return nil }; let f = BayFrame(t.window, t.layout), a = f.still(-182), b = f.still(42); return min(a, b) ... max(a, b) }
    }
    public func layout() {
        plan = HudPlan(table.layout, table.window); bar.node.position = plan.bar.at; bar.layout(plan); clock.layout(plan); tickets.layout(plan); rack.layout(plan); sign.layout(plan); missing.layout(); wheel.layout(plan); bell.layout(plan); loose.clear()
        let names = [Say.Room.me, table.isPractice ? table.rival.name : Say.Room.friend]
        for (i, c) in cooks.enumerated() { c.node.position = plan.portholes[i].at; c.layout(plan, name: table.say(names[i]), slow: i == 0 ? "" : table.say(Say.Match.slow)) }
        fire.layout(plan, word(.wordGoZh, .wordGoEn), clock: table.isLesson ? 1 : table.clock)          // the lesson begins quietly
        card.layout(plan, beside: cooks.map(\.sign), in: table)
    }

    /// A big word hangs over the bay, or lands there in a moment.
    var hasNews: Bool { sign.isUp || fire.isUp || missing.isUp }

    // MARK: Every frame

    public func update(_ dt: Double) {
        let calm = table.isCalm, t = bar.tide; now += dt
        for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; due.forEach { $0.run(self) }
        enter(calm); wheel.update(dt, isHere: table.clock > -3 && bell.time == nil, isRunning: table.clock > 0.5, isCalm: calm)
        bar.update(dt, tide: held ?? table.tide, isCalm: calm); clock.update(dt, left: table.left, rise: table.clock / max(1, table.clock + table.left - Double(table.kitchen.rules.match.highTide) / 1000), isHighTide: table.isHighTide, isAway: table.isLesson, sag: bar.sag * plan.bar.unit, isCalm: calm)
        let isSlow = (table.ping ?? 0) > 400
        for (i, s) in [Side.me, .rival].enumerated() { cooks[i].burgerHead = table.pile?.on == s ? table.pile?.of.last : nil; cooks[i].isSpeaking = table.speaker == s }
        cooks[0].update(dt, chef: table.me, tide: t, isLost: table.isOffline, isSlow: false, pranks: 0, otherBlinks: cooks[1].isBlinking, isCalm: calm)
        cooks[1].update(dt, chef: table.rival, tide: -t, isLost: table.isRivalAway && !table.isOffline, isSlow: isSlow, pranks: table.arePranksOver ? 0 : table.rivalFloats, otherBlinks: cooks[0].isBlinking, isCalm: calm)
        star.update(dt, tide: t, middle: plan.clock.at, plan: plan, isCalm: calm); tickets.update(dt, isCalm: calm); rack.update(dt, isCalm: calm); loose.update(dt, window: plan.window, isCalm: calm)
        sign.update(dt, isCalm: calm); missing.update(dt, isCalm: calm); card.update(dt, isCalm: calm) { play("rung_\([5, 7, 8][$0])", 0.45); table.services.feel(.tap) }; fire.update(dt, clock: table.clock, isCalm: calm); bell.update(dt, isCalm: calm); help(dt)
    }
    /// The bar drops in with the first pictures of the opening; when it is decided who has won it leaves again. The rope with tickets and floats comes up with my counter. When the match runs already, all of it is there at once.
    private func enter(_ isCalm: Bool) {
        let c = table.clock, high = plan.window.height - plan.clock.at.y + 130 * plan.clock.unit, out = bell.gone, frame = BayFrame(plan.window, table.layout)
        roof.position.y = isCalm ? 0 : high * CGFloat(1 - Ease.back(Ease.ramp(c, -3.62, -3.04), 1.2) + max(-0.1, Ease.windUp(out, 1.6))); roof.alpha = isCalm ? CGFloat(min(Ease.ramp(c, -3.7, -3.3), 1 - out)) : 1; roof.isHidden = out >= 1
        let s = isCalm ? CameraRig.Shot.rest : Opening(bay: frame).counter(at: c), m = CGPoint(x: plan.window.width / 2, y: plan.window.height / 2)
        counter.isHidden = !isCalm && c < -1; counter.setScale(s.zoom); counter.position = CGPoint(x: m.x * (1 - s.zoom) + s.x * frame.unit, y: m.y * (1 - s.zoom) + s.y * frame.unit); tickets.lift = max(0, -counter.position.y); rack.lift = tickets.lift
    }
    /// What comes later gets the hud handed in: it does not hold it, so nothing is left behind when the match is given up.
    private func after(_ s: Double, _ run: @escaping (Hud) -> Void) { soon.append((s, run)) }
    /// A beginner stands still: the line of the ticket that comes next hops until he goes on.
    private func help(_ dt: Double) {
        guard table.help != nil, bell.time == nil else { hint = 0; return }
        hint -= dt; if hint <= 0 { hint = 1.6; tickets.hint(); if !table.isLesson { play("pick_0", 0.4) } }
    }

    // MARK: What happens

    public func moment(_ m: Moment) {
        switch m {
        case .count(let n): play(n > 0 ? "count_\(3 - n)" : "count_go"); if n > 0 { table.services.feel(.thud); cooks.forEach { $0.hop() } }
        case .order(let o, let gold): tickets.begin(o, gold: gold); if table.clock > 0.1 { play("ticket", 0.8) }; if gold { table.services.feel(.golden) }
        case .missing(let row): tickets.miss(row); missing.show(word(.wordMissingZh, .wordMissingEn), over: CGPoint(x: plan.ticket.midX, y: plan.ticket.maxY), width: plan.ticket.width, words: table.words)
        case .posted: rang = now
        case .served(let s): rang = now; missing.layout(); tickets.serve(); card.show(s, plan: plan, beside: cooks.map(\.sign), in: table); if lostUntil > now + 0.4 { sign.clear(); lostUntil = -9; after(ServedCard.slip) { $0.tellLost() } }
        case .pushed(let s, let q, let a, _): push(s, q, a)
        case .goldenSoon: goldIsNear()
        case .goldenCalls: goldCalls()
        case .goldenWon(let s): gold(to: s)
        case .highTide: sign.show(.tide, word: word(.wordTideZh, .wordTideEn), note: rest(Say.Match.hightide), picture: Sprite.lifebuoyRed.node(scale: 1.25)); clock.bump(20); if !table.isCalm { table.fx.burst(.water, at: point(.clock) ?? plan.clock.at, power: 0.6, inFront: true) }; tickets.shake(1.4); rack.shake(5); play("horn")
        case .seconds(let n): second(n)
        case .pranksOver: rack.close()
        case .floatFull(let i, _): rack.ring(i)
        case .touch(.float(let i), let on): rack.press(i, on); if on { table.services.feel(.soft) }
        case .touch(.menu, let on): wheel.press(on); if on { play("ui_tap", 0.5) }
        case .refused(_, .float(let i)): if table.arePranksOver { rack.knock(i) } else { rack.rattle(i) }
        case .poked(let p): poked(p)
        case .teased(let s): cook(s).tease(); if s == .me { play("voice_\(table.me)_0", 0.7) }
        case .thrown(_, let by, let slot, let leg): if by == .rival { sign.yields() } else if leg == 0, let slot { rack.empty(slot); feel(.me, .happy, 1) }
        case .countered(_, let s): feel(s, .happy, 0.9)
        case .struck(let s, _, _): feel(s, .panic, 1.3); cook(s).hurt(0.8); feel(s.other, .happy, 1.3); if s == .me { tickets.shake(1.6); rack.shake(6) }
        case .knockOut(let w): drown(winner: w)
        case .zero: timeIsUp()
        case .timeUp(let w): timeIsUp(); verdict(w)
        default: break
        }
    }
    private static let goldSoon = Phrase("快来了，先煎两块肉", "Soon! Fry 2 patties"), mine = Phrase("归我了！", "It’s mine!"), his = Phrase("没抢到！", "Too late!"), huge = Phrase("推得更远", "A huge push")
    /// The name stands in the sentence: friend or cook of the computer.
    private var faster: Phrase { let n = table.isPractice ? table.rival.name : Phrase("朋友", "Your friend"); return Phrase(n.zh + "抢先了", n.en + " was faster") }
    /// A painted word in the language of the player, and what a sentence says after its painted beginning.
    private func word(_ zh: Sprite, _ en: Sprite) -> Sprite { table.services.language == .zh ? zh : en }
    private func rest(_ p: Phrase) -> String { let s = table.say(p); return s.firstIndex { $0 == "！" || $0 == "!" }.map { String(s[s.index(after: $0)...].drop { $0 == " " }) } ?? s }

    /// A burger counts: its small wave runs through the tube, and whoever gets the full burp of a superb one is blown against the ring of his porthole.
    private func push(_ s: Side, _ quality: Int, _ amount: Double) {
        let t = World.lands(by: s, quality: quality); bar.push(by: s, amount: amount, share: table.moved, lands: t); landing[s == .me ? 0 : 1] = now + t
        // at the edge the wave has made up its mind and makes no jokes any more
        if Referee.grade(quality) == .superb, table.brink == nil { after(t - 0.5) { $0.cook(s.other).blow() } }
    }
    /// The last ten seconds: every tick is louder and higher than the one before, and at three, two and one the drums of the opening come back.
    private func second(_ n: Int) {
        let gone = Double(10 - min(10, n)); play("tick_\(n % 2)", 0.5 + 0.05 * gone, rate: 1 + 0.03 * gone); table.services.feel(n > 3 ? .second : .lastSecond); guard (1 ... 3).contains(n) else { return }
        play("count_\(3 - n)", [1, 0.85, 0.7][n - 1]); clock.bump(24); clock.nudge(n % 2 == 0 ? 7 : -7)
    }
    /// The star has landed on his ring: for a moment he is the hero.
    private func takesLead(_ s: Side) { cook(s).hop(); cook(s).glow(1.7); if bell.time == nil { play(s == .me ? "lead_up" : "lead_down", 0.6) } }
    private func cook(_ s: Side) -> BarCook { cooks[s == .me ? 0 : 1] }
    private func feel(_ s: Side, _ m: BarCook.Mood, _ t: Double) { cook(s).feel(m, for: t) }
    /// A burger is on its way through the tube, or has shoved the crest.
    private func starts(_ s: Side, _ a: Double) { cook(s).hop(); if a > 0.12 { feel(s, .happy, 1.4) } }
    private func hits(_ s: Side, _ a: Double) {
        clock.nudge((s == .me ? 1 : -1) * (3 + 12 * a)); cook(s.other).hurt(0.3 + 2 * a); if a > 0.06 { feel(s.other, .panic, 0.5 + 2 * a) }
        if s == .rival { tickets.shake(0.5 + 3 * a); rack.shake(3 + 10 * a) }
        if !table.isCalm { table.fx.burst(.water, at: point(.barBorder) ?? plan.bar.at, power: 0.4 + a, inFront: true) }
    }
    /// Everything on the screen that can be touched answers, but it never hides what it has to say.
    private func poked(_ p: Place) {
        switch p {
        case .clock: clock.bump(16); clock.nudge(Bool.random() ? 9 : -9); play("buoy", 0.5)
        case .ticket, .nextTicket: tickets.poke(isNext: p == .nextTicket); play("ticket", 0.3)
        case .porthole(let s): cook(s).poke(); play("poke_\(Int.random(in: 0 ... 1))", 0.6); play("voice_\(s == .me ? table.me : table.rival)_\(s == .me ? 1 : 3)", 0.55)
        default: return
        }
        table.services.feel(.tap)
    }

    // MARK: The golden order

    /// Ten seconds before the golden order: a coin sings and a card comes down, and in the last three seconds a coin turns over on the corner of the next ticket. Whoever looks up has his patties ready.
    private func goldIsNear() {
        sign.show(.gold, word: word(.wordGoldenZh, .wordGoldenEn), note: table.say(Self.goldSoon), picture: Sprite.cardBurger.node(), for: SkySign.notice)
        play("coin", 0.9); table.services.feel(.soft)
        let notice = Double(table.kitchen.rules.golden.notice) / 1000; for n in 1 ... 3 { after(notice - Double(n)) { hud in guard hud.table.golden == nil, hud.bell.time == nil else { return }; hud.tickets.count(); hud.play("coin", 0.45, rate: 1 + 0.06 * Double(3 - n)) } }
    }
    private func goldCalls() {
        sign.show(.gold, word: word(.wordGoldenZh, .wordGoldenEn), note: rest(Say.Match.golden), picture: Sprite.cardBurger.node(), shines: true); play("golden")
        after(0.25) { $0.table.fx.burst(.stars, at: CGPoint(x: $0.plan.news.midX, y: $0.plan.news.midY), power: 1.3, inFront: true) }
        guard tickets.takeCoin() else { return }
        after(0.5) { hud in hud.table.fx.fly(Sprite.goldCoin.node(scale: 26 / 67), from: hud.tickets.corner, to: hud.purse, height: 0.12 * hud.plan.window.height, duration: 0.5, turns: 2, shrink: 1) { [weak hud] in if let hud { hud.table.fx.burst(.spark, at: hud.purse, power: 0.8, inFront: true) } } }
    }
    /// Where coins land: on my ticket, and in the porthole of whoever has won the golden order.
    private var purse: CGPoint { CGPoint(x: plan.ticket.midX, y: plan.ticket.maxY - 0.2 * plan.ticket.width) }
    private func port(_ s: Side) -> CGPoint { plan.portholes[s == .me ? 0 : 1].at }
    /// It is decided. The ticket of the loser goes at once; the feast waits for the burp of the wave, which throws coins into the porthole of the winner, or for the swell that comes from over there.
    private func gold(to s: Side) {
        if s == .rival, let paper = tickets.loseGold() { let b = SKNode(); b.addChild(paper); paper.position = CGPoint(x: 0, y: plan.coming.height / 2); table.fx.fly(b, from: CGPoint(x: plan.coming.midX, y: plan.coming.midY), to: port(s), height: 60 * plan.bar.unit, duration: 0.75, turns: 1, shrink: 0.15) }
        after(max(0, (s == .me ? rang + 0.9 : landing[1]) - now)) { hud in if hud.bell.time == nil { hud.celebrate(s) } }
    }
    private func celebrate(_ s: Side) {
        if s == .me { play("golden_won"); sign.show(.gold, text: table.say(Self.mine), note: table.say(Self.huge), picture: table.me.looks.happy.node(scale: 1.7), shines: true) } else { play("lead_down", 0.7); tellLost() }
        for k in 0 ..< 6 { after(0.08 * Double(k)) { hud in let u = hud.plan.bar.unit; hud.table.fx.fly(Sprite.goldCoin.node(scale: u * 0.9), from: hud.table.point(.bigWave), to: hud.port(s), height: (60 + 40 * CGFloat(k % 3)) * u, duration: 0.6, turns: s == .me ? -1 : 1, shrink: 0.6) { [weak hud] in if let hud { hud.cook(s).hop(); hud.table.fx.burst(.spark, at: hud.port(s), power: 0.5, inFront: true) } } } }
        after(0.6) { $0.cook(s).glow(2); $0.feel(s, .happy, 2.2); $0.feel(s.other, .panic, 1.2) }
    }

    /// 没抢到！ never hangs beside the grade of a burger of mine: first what that one was worth, then the news. Rung while the card hangs there, the card goes and comes back.
    private func tellLost() {
        let wait = rang + ServedCard.slip - now; if wait > 0 { return after(wait) { $0.tellLost() } }; guard bell.time == nil else { return }
        lostUntil = now + SkySign.news; sign.show(.gold, text: table.say(Self.his), note: table.say(faster), picture: table.rival.looks.happy.node(scale: 1.7))
    }

    // MARK: Beginning and end

    /// 开火！ has hit the picture.
    private func slam(at p: CGPoint) {
        table.services.feel(.heavy); clock.nudge(5); cooks.forEach { $0.hop() }; guard !table.isCalm else { return }
        table.fx.burst(.dust, at: CGPoint(x: p.x, y: p.y - plan.window.height * 0.1), power: 2); table.fx.burst(.stars, at: p, power: 1.6, inFront: true)
    }
    /// A shop is under water. For a tenth of a second nothing moves, then the boards make room: the picture belongs to the wave until its mouth is shut.
    private func drown(winner w: Side) {
        guard bell.time == nil else { return }
        soon = []; bar.settle(); sign.clear(); card.clear(); bell.strike(isKnockOut: true, winner: w, word: word(.wordWashedZh, .wordWashedEn), isWide: table.services.language == .en); after(0.1) { $0.clearRope() }
    }
    private func clearRope() { tickets.leave(); rack.leave(loose); play("ui_whoosh", 0.6, rate: 1.3) }
    /// 0:00, in the same frame on both phones: the whistle, the ringing clock, one word. What still rolls in the tube rolls on. Nobody knows yet who has won, and nothing up here tells it: both cooks stare down at the wave.
    private func timeIsUp() {
        guard bell.time == nil else { return }
        soon = []; sign.clear(); card.clear(); bell.strike(isKnockOut: false, winner: nil, word: word(.wordTimeZh, .wordTimeEn), isWide: false); clock.toll(); play("whistle_end"); play("buoy", 0.9); after(0.06) { $0.clearRope() }
        for c in cooks { c.isWatching = true; c.feel(.calm, for: .infinity) }
    }
    /// The verdict is in. The wave looks at the one and at the other, and whoever it looks at is frightened; then it falls, now the bar knows it too and makes room for the face of the wave.
    private func verdict(_ w: Side?) {
        // it swallows the last two burgers first, however quickly the room has answered; until it falls the water in the bar stands still
        let falls = max(0, WaveFinale.gulp - (bell.time ?? 0)) + table.falls; bell.decide(in: falls, early: w == .rival ? 0.42 : 0); held = table.tide
        for (s, from, to) in [(w?.other ?? .me, 1.65, 1.08), (w ?? .rival, 1.08, 0.6)] as [(Side, Double, Double)] { after(falls - from) { $0.feel(s, .panic, .infinity) }; after(falls - to) { $0.feel(s, .calm, .infinity) } }
        after(falls) { hud in for s in [Side.me, .rival] { hud.cook(s).isWatching = false; if s != w { hud.feel(s, .wet, .infinity); hud.cook(s).hurt(1) } }; hud.held = w.map { $0 == .me ? 1 : -1 } }
        if let w { after(falls + 0.35) { $0.feel(w, .happy, .infinity); $0.cook(w).hop() } }
    }
    private func boom(at p: CGPoint) {
        if bell.isKnockOut { play("count_2", 0.8) } else { table.services.feel(.heavy) }; guard !table.isCalm else { return }
        let low = plan.window.height * (bell.isKnockOut ? 0.12 : 0.06); table.fx.burst(bell.isKnockOut ? .splash : .impact, at: CGPoint(x: p.x, y: p.y - low), power: bell.isKnockOut ? 1.2 : 2); if bell.isKnockOut { table.fx.burst(.water, at: CGPoint(x: p.x, y: p.y - low), power: 0.9, inFront: true) }
    }
    private func play(_ s: String, _ volume: Double = 1, rate: Double = 1) { table.services.play(s, volume: volume, rate: rate, pan: 0) }

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .float(let i): rack.middle(i)
        case .ticket: CGPoint(x: plan.ticket.midX, y: plan.ticket.midY)
        case .nextTicket: CGPoint(x: plan.coming.midX, y: plan.coming.midY)
        case .clock: CGPoint(x: plan.clock.at.x, y: plan.clock.at.y - 57 * plan.clock.unit)
        case .porthole(let s): plan.portholes[s == .me ? 0 : 1].at
        case .barBorder: CGPoint(x: plan.bar.at.x + bar.foam * plan.bar.unit, y: plan.bar.at.y)
        case .menu: plan.menu.at
        default: nil
        }
    }
}
