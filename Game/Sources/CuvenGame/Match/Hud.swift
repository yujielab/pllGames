import CuvenCore
import SpriteKit

/// Everything the player reads during a match: duel bar with both faces, clock, order tickets, prank floats, menu button, countdown, signs and points.
/// It reads the `Table` once per frame; the moments add what has no state: pushes, slams, fanfares. The single boards are in the folder `Hud`.
public final class Hud: MatchPart {
    public let node = SKNode()
    private let table: Table
    /// What hangs at the upper edge, and what hangs from the rope of my pier: each comes into the picture with its own ground.
    private let roof = SKNode(), counter = SKNode()
    private let bar = DuelBar(), cooks = [BarCook(.me), BarCook(.rival)], clock = BuoyClock(), star = LeadStar(), wheel = MenuWheel()
    private let loose = LooseThings(), tickets: TicketLine, rack: FloatRack, sign = SkySign(), missing = MissingSign(), card = ServedCard(), countdown = Countdown(), bell = LastBell()
    private var plan: HudPlan, soon: [(left: Double, run: () -> Void)] = []
    /// When my last burger left the board.
    private var rang = -9.0

    public init(_ t: Table) {
        table = t; plan = HudPlan(t.layout, t.window); tickets = TicketLine(t, loose); rack = FloatRack(t)
        for (n, z) in [(rack.node, 2), (tickets.node, 12), (loose.node, 44)] as [(SKNode, CGFloat)] { n.zPosition = z; counter.addChild(n) }
        for (n, z) in [(bar.node, 50), (clock.node, 57), (cooks[0].node, 60), (cooks[1].node, 60), (star.node, 71)] as [(SKNode, CGFloat)] { n.zPosition = z; roof.addChild(n) }
        for (n, z) in [(counter, 0), (sign.node, 48), (missing.node, 47), (roof, 0), (wheel.node, 72), (card.node, 80), (countdown.node, 84), (bell.node, 86)] as [(SKNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
        bar.starts = { [weak self] in self?.starts($0, $1) }; bar.hits = { [weak self] in self?.hits($0, $1) }; star.lands = { [weak self] in self?.cook($0).hop(); self?.cook($0).glow(1.7) }
        for c in cooks { c.drips = { [weak self] p in guard let self else { return }; table.fx.drip(Sprite.dripWater, at: p, size: 0.7, inFront: true) } }
        tickets.lands = { [weak self] in self?.play("ticket", 0.7) }; countdown.slams = { [weak self] in self?.slam($0, at: $1) }; bell.slams = { [weak self] in self?.boom(at: $0) }
    }
    public func layout() {
        plan = HudPlan(table.layout, table.window); bar.node.position = plan.bar.at; bar.layout(plan); clock.layout(plan); tickets.layout(plan); rack.layout(plan); sign.layout(plan); missing.layout(); wheel.layout(plan); bell.layout(plan)
        let names = [Say.Room.me, table.isPractice ? table.rival.name : Say.Room.friend]
        for (i, c) in cooks.enumerated() { c.node.position = plan.portholes[i].at; c.layout(plan, name: table.say(names[i]), slow: i == 0 ? "" : table.say(Say.Match.slow)) }
        countdown.layout(plan, go: word(.wordGoZh, .wordGoEn), clock: table.clock)
    }

    // MARK: Every frame

    public func update(_ dt: Double) {
        let calm = table.isCalm, t = bar.tide
        for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; due.forEach { $0.run() }
        enter(calm); wheel.update(dt, isHere: table.clock > -3 && bell.time == nil, isRunning: table.clock > 0.5, isCalm: calm)
        bar.update(dt, tide: table.tide, isCalm: calm); clock.update(dt, left: table.left, isHighTide: table.isHighTide, sag: bar.sag * plan.bar.unit, isCalm: calm)
        let isSlow = (table.ping ?? 0) > 400
        for (i, s) in [Side.me, .rival].enumerated() { cooks[i].burgerHead = table.pile?.on == s ? table.pile?.of.last : nil }
        cooks[0].update(dt, chef: table.me, tide: t, isLost: table.isOffline, isSlow: false, pranks: 0, otherBlinks: cooks[1].isBlinking, isCalm: calm)
        cooks[1].update(dt, chef: table.rival, tide: -t, isLost: table.isRivalAway && !table.isOffline, isSlow: isSlow, pranks: table.arePranksOver ? 0 : table.rivalFloats, otherBlinks: cooks[0].isBlinking, isCalm: calm)
        star.update(dt, tide: t, middle: plan.clock.at, plan: plan, isCalm: calm); tickets.update(dt, isCalm: calm); rack.update(dt, isCalm: calm); loose.update(dt, window: plan.window, isCalm: calm)
        sign.update(dt, isCalm: calm); missing.update(dt, isCalm: calm); card.update(dt, isBusy: table.kitchen.load != nil, isCalm: calm); countdown.update(dt, clock: table.clock, rope: plan.rope + counter.position.y, isCalm: calm); bell.update(dt, isCalm: calm)
    }
    /// The bar drops in with the first pictures of the opening; after a knock-out it leaves again. The rope with tickets and floats comes up with my counter. When the match runs already, all of it is there at once.
    private func enter(_ isCalm: Bool) {
        let c = table.clock, high = plan.window.height - plan.clock.at.y + 130 * plan.clock.unit, out = bell.gone(isCalm), frame = BayFrame(plan.window, table.layout)
        roof.position.y = isCalm ? 0 : high * CGFloat(1 - Ease.back(Ease.ramp(c, -3.62, -3.04), 1.2) + max(-0.1, Ease.windUp(out, 1.6))); roof.alpha = isCalm ? CGFloat(min(Ease.ramp(c, -3.7, -3.3), 1 - out)) : 1; roof.isHidden = out >= 1
        let s = isCalm ? CameraRig.Shot.rest : Opening(bay: frame).counter(at: c), m = CGPoint(x: plan.window.width / 2, y: plan.window.height / 2)
        counter.isHidden = !isCalm && c < -1; counter.setScale(s.zoom); counter.position = CGPoint(x: m.x * (1 - s.zoom) + s.x * frame.unit, y: m.y * (1 - s.zoom) + s.y * frame.unit); tickets.lift = max(0, -counter.position.y); rack.lift = tickets.lift
    }
    private func after(_ s: Double, _ run: @escaping () -> Void) { soon.append((s, run)) }

    // MARK: What happens

    public func moment(_ m: Moment) {
        switch m {
        case .count(let n): play(n > 0 ? "count_\(3 - n)" : "count_go")
        case .order(let o, let gold): tickets.begin(o, gold: gold); if table.clock > 0.1 { play("ticket", 0.8) }
        case .missing(let row): tickets.miss(row); missing.show(word(.wordMissingZh, .wordMissingEn), over: CGPoint(x: plan.ticket.midX, y: plan.ticket.maxY), width: plan.ticket.width)
        case .posted: rang = table.clock
        case .served(let s): rang = table.clock; card.show(s, at: wordPlace, unit: table.fx.unit)
        case .pushed(let s, let q, let a, _): bar.push(by: s, amount: a, lands: lands(s, q))
        case .goldenSoon: sign.show(.gold, word: word(.wordGoldenZh, .wordGoldenEn), note: table.say(Self.goldSoon), picture: Sprite.cardBurger.node(), hold: 2.6)
        case .goldenCalls: sign.show(.gold, word: word(.wordGoldenZh, .wordGoldenEn), note: rest(Say.Match.golden), picture: Sprite.cardBurger.node(), shines: true, hold: 2.4); play("golden"); table.fx.burst(.stars, at: CGPoint(x: plan.sky.midX, y: plan.sky.midY), power: 1.3, inFront: true)
        case .goldenWon(let s): gold(to: s)
        case .highTide: sign.show(.tide, word: word(.wordTideZh, .wordTideEn), note: rest(Say.Match.hightide), picture: Sprite.lifebuoyRed.node(scale: 1.25), hold: 2.2); clock.bump(20); tickets.shake(1.4); rack.shake(5); play("horn")
        case .seconds(let n): play("tick_\(n % 2)", 0.8)
        case .pranksOver: rack.close()
        case .floatFull(let i, _): rack.ring(i)
        case .touch(.float(let i), let on): rack.press(i, on)
        case .touch(.menu, let on): wheel.press(on); if on { play("ui_tap", 0.5) }
        case .refused(_, .float(let i)): rack.rattle(i)
        case .poked(let p): poked(p)
        case .teased(let s): cook(s).tease(); if s == .me { play("voice_\(table.me)_0", 0.7) }
        case .thrown(_, let by, let slot, let leg): if by == .rival { sign.clear() } else if leg == 0, let slot { rack.empty(slot); feel(.me, .happy, 1) }
        case .countered(_, let s): feel(s, .happy, 0.9); feel(s.other, .panic, 0.6)
        case .suffered(_, let s): feel(s, .panic, 1.3); cook(s).hurt(0.8); feel(s.other, .happy, 1.3); if s == .me { tickets.shake(1.6); rack.shake(6) }
        case .knockOut(let w): finish(isKnockOut: true, w)
        case .timeUp(let w): finish(isKnockOut: false, w)
        default: break
        }
    }
    private static let goldSoon = Phrase("快来了，先煎两块肉", "Soon! Cook two patties"), mine = Phrase("归我了！", "It's mine!"), his = Phrase("没抢到！", "Too late!"), huge = Phrase("推得更远", "A huge push")
    /// The name stands in the sentence: friend or cook of the computer.
    private var faster: Phrase { let n = table.isPractice ? table.rival.name : Phrase("朋友", "Your friend"); return Phrase(n.zh + "抢先了", n.en + " was faster") }
    /// A painted word in the language of the player, and what a sentence says after its painted beginning.
    private func word(_ zh: Sprite, _ en: Sprite) -> Sprite { table.services.language == .zh ? zh : en }
    private func rest(_ p: Phrase) -> String { let s = table.say(p); return s.firstIndex { $0 == "！" || $0 == "!" }.map { String(s[s.index(after: $0)...].drop { $0 == " " }) } ?? s }

    /// Seconds from now until the swell of this burger hits the other shop, as in `World`: flight, the burp of the wave, the way across.
    private func lands(_ s: Side, _ quality: Int) -> Double {
        let isSuperb = Referee.grade(quality) == .superb, roll = 0.55; guard s == .me else { return 0.66 + (isSuperb ? 0.7 : 0.4) + roll }
        let since = table.clock - rang; return (since < 2 ? max(0, KitchenView.toWater - since) : KitchenView.toWater) + (isSuperb ? 0.54 : 0.37) + roll
    }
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
    /// Coins fly from the golden ticket into the porthole of the one who has won it.
    private func gold(to s: Side) {
        let port = plan.portholes[s == .me ? 0 : 1].at, box = s == .rival && table.golden?.isMine != true ? plan.coming : plan.ticket, from = CGPoint(x: box.midX, y: box.midY), u = plan.bar.unit, face = (s == .me ? table.me : table.rival).looks.happy.node(scale: 1.7)
        sign.show(.gold, text: table.say(s == .me ? Self.mine : Self.his), note: table.say(s == .me ? Self.huge : faster), picture: face, shines: s == .me, hold: 2); cook(s).glow(2); if s == .me { play("golden_won") } else { play("lead_down", 0.7) }
        if s == .rival, let paper = tickets.loseGold() { let b = SKNode(); b.addChild(paper); paper.position = CGPoint(x: 0, y: plan.coming.height / 2); table.fx.fly(b, from: from, to: port, height: 60 * u, duration: 0.75, turns: 1, shrink: 0.15) }
        for k in 0 ..< 6 { after(0.08 * Double(k)) { [self] in table.fx.fly(Sprite.goldCoin.node(scale: u * 0.9), from: from, to: port, height: (60 + 40 * CGFloat(k % 3)) * u, duration: 0.6, turns: s == .me ? -1 : 1, shrink: 0.6) { [weak self] in self?.cook(s).hop(); self?.table.fx.burst(.spark, at: port, power: 0.5, inFront: true) } } }
        feel(s, .happy, 2.2); feel(s.other, .panic, 1.2)
    }

    // MARK: Beginning and end

    private func slam(_ n: Int, at p: CGPoint) {
        table.services.feel(n > 0 ? .thud : .heavy); guard !table.isCalm else { return }
        let low = CGPoint(x: p.x, y: p.y - plan.window.height * (n > 0 ? 0.17 : 0.1)); table.fx.burst(n > 1 ? .splash : n == 1 ? .water : .dust, at: low, power: 2); if n == 0 { table.fx.burst(.stars, at: p, power: 1.6, inFront: true) }
        clock.nudge(n % 2 == 0 ? 5 : -5); cooks.forEach { $0.hop() }
    }
    /// The final bell: the first wave takes tickets and floats along, the word hits the picture, and then the bay is the stage. After a full match both cooks watch from above how the wave decides.
    private func finish(isKnockOut k: Bool, _ w: Side?) {
        guard bell.time == nil else { return }
        bar.settle(); sign.clear(); card.clear(); bell.strike(isKnockOut: k, winner: w, word: k ? word(.wordWashedZh, .wordWashedEn) : word(.wordTimeZh, .wordTimeEn)); if !k { clock.toll(); play("buoy", 0.9) }
        after(0.06) { [self] in tickets.leave(); rack.leave(loose); play("ui_whoosh", 0.6, rate: 1.3) }
        let decide = { [self] in cooks.forEach { $0.isWatching = false }; for s in [Side.me, .rival] { feel(s, s == w ? .happy : .wet, .infinity) } }
        if k { decide() } else { cooks.forEach { $0.isWatching = true; $0.feel(.panic, for: .infinity) }; after(1.3, decide) }
    }
    private func boom(at p: CGPoint) {
        table.services.feel(.heavy); guard !table.isCalm else { return }
        table.fx.burst(bell.isKnockOut ? .splash : .impact, at: CGPoint(x: p.x, y: p.y - plan.window.height * 0.06), power: 2.2); table.fx.burst(.water, at: p, power: 1.6, inFront: true)
    }
    /// Where the kitchen shouts how good the burger was: under the rail of the crane.
    private var wordPlace: CGPoint { CGPoint(x: table.middle(table.layout.burger).x, y: plan.window.height - CGFloat(table.layout.counterTop) - 150 * table.fx.unit) }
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
