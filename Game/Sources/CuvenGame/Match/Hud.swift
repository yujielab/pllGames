import CuvenCore
import SpriteKit

/// Everything the player reads during a match: duel bar with both faces, clock, order tickets, prank floats, menu button, countdown, signs and points.
/// It reads the `Table` once per frame; the moments add what has no state: pushes, slams, fanfares. The single boards are in the folder `Hud`.
public final class Hud: MatchPart {
    public let node = SKNode()
    private let table: Table
    /// What hangs at the upper edge, and what stands on my counter: each comes into the picture with its own ground.
    private let roof = SKNode(), counter = SKNode()
    private let bar = DuelBar(), cooks = [BarCook(.me), BarCook(.rival)], clock = BuoyClock(), star = LeadStar(), menu = Sprite.cog.node()
    private let loose = LooseThings(), tickets: TicketLine, floats = [PrankFloat(0), PrankFloat(1)], sign = SkySign(), card = ServedCard(), countdown = Countdown()
    private var plan: HudPlan, size = Spring(0, frequency: 4, damping: 0.4), isHere = false, soon: [(left: Double, run: () -> Void)] = []
    /// How full the floats look: drops of a good burger need a moment until they are in.
    private var seen = [0.0, 0.0], kinds: [Prank?] = [nil, nil], drops = [0.0, 0.0]
    /// When my last burger left the board, and how long it still flies until it is in the water.
    private var rang = -9.0, falling: Double?
    /// Seconds since the final bell, and the winner.
    private var end: (time: Double, winner: Side?, hasLeft: Bool)?

    public init(_ t: Table) {
        table = t; plan = HudPlan(t.layout, t.window); tickets = TicketLine(t, loose)
        for (n, z) in [(tickets.node, 5), (floats[0].node, 42), (floats[1].node, 42), (loose.node, 44)] as [(SKNode, CGFloat)] { n.zPosition = z; counter.addChild(n) }
        for (n, z) in [(bar.node, 50), (clock.node, 57), (cooks[0].node, 60), (cooks[1].node, 60), (star.node, 71)] as [(SKNode, CGFloat)] { n.zPosition = z; roof.addChild(n) }
        for (n, z) in [(counter, 0), (sign.node, 48), (roof, 0), (menu, 72), (card.node, 80), (countdown.node, 84)] as [(SKNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
        bar.starts = { [weak self] in self?.starts($0, $1) }; bar.hits = { [weak self] in self?.hits($0, $1) }; star.lands = { [weak self] in self?.cooks[$0 == .me ? 0 : 1].hop() }
        for c in cooks { c.drips = { [weak self] p in guard let self else { return }; table.fx.drip(Sprite.dripWater, at: p, size: 0.7, inFront: true) } }
        tickets.lands = { [weak self] in self?.play("pick_1", 0.35, rate: 1.3) }; countdown.slams = { [weak self] in self?.slam($0, at: $1) }
    }
    public func layout() {
        plan = HudPlan(table.layout, table.window); bar.node.position = plan.bar.at; bar.layout(plan); clock.layout(plan); tickets.layout(plan); sign.layout(plan)
        let names = [Say.Room.me, table.isPractice ? table.rival.name : Say.Room.friend]
        for (i, c) in cooks.enumerated() { c.node.position = plan.portholes[i].at; c.layout(plan, name: table.say(names[i]), slow: i == 0 ? "" : table.say(Say.Match.slow)) }
        for (f, s) in zip(floats, plan.floats) { f.layout(s, line: tickets.line(s.at.x)) }
        menu.position = plan.menu.at; countdown.layout(plan, go: table.say(Say.Match.go), clock: table.clock)
    }

    // MARK: Every frame

    public func update(_ dt: Double) {
        let calm = table.isCalm, me = table.me, rival = table.rival, t = bar.tide
        for i in soon.indices { soon[i].left -= dt }; let due = soon.filter { $0.left <= 0 }; soon.removeAll { $0.left <= 0 }; due.forEach { $0.run() }
        if let f = falling { falling = f > dt ? f - dt : nil }
        enter(dt, calm); leave(dt)
        bar.update(dt, tide: table.tide, isCalm: calm); clock.update(dt, left: table.left, isHighTide: table.isHighTide, sag: bar.sag * plan.bar.unit, isCalm: calm)
        let isSlow = (table.ping ?? 0) > 400
        cooks[0].update(dt, chef: me, tide: t, isLost: table.isOffline, isSlow: false, pranks: 0, isCalm: calm); cooks[1].update(dt, chef: rival, tide: -t, isLost: table.isRivalAway && !table.isOffline, isSlow: isSlow, pranks: table.arePranksOver ? 0 : table.rivalFloats, isCalm: calm)
        star.update(dt, tide: t, middle: plan.clock.at, plan: plan, isCalm: calm); tickets.update(dt, isCalm: calm); loose.update(dt, window: plan.window, isCalm: calm)
        if end?.hasLeft != true { for i in floats.indices { fill(i, dt, calm) } }
        sign.update(dt, isCalm: calm); card.update(dt, isCalm: calm); countdown.update(dt, clock: table.clock, isCalm: calm)
    }
    /// The bar drops in with the first pictures of the opening, the counter brings its things along when it comes up. When the match runs already, all of it is there at once.
    private func enter(_ dt: Double, _ isCalm: Bool) {
        let c = table.clock, high = plan.window.height - plan.clock.at.y + 130 * plan.clock.unit, frame = BayFrame(plan.window, table.layout)
        roof.position.y = isCalm ? 0 : high * CGFloat(1 - Ease.back(Ease.ramp(c, -3.62, -3.04), 1.2)); roof.alpha = isCalm ? CGFloat(Ease.ramp(c, -3.7, -3.3)) : 1
        let s = isCalm ? CameraRig.Shot.rest : Opening(bay: frame).counter(at: c), m = CGPoint(x: plan.window.width / 2, y: plan.window.height / 2)
        counter.isHidden = !isCalm && c < -1; counter.setScale(s.zoom); counter.position = CGPoint(x: m.x * (1 - s.zoom) + s.x * frame.unit, y: m.y * (1 - s.zoom) + s.y * frame.unit)
        if !isHere, c > -0.12 { isHere = true; if c < 0.3, !isCalm { tickets.settle(); floats[0].push(8); floats[1].push(6); play("ticket", 0.6) } }
        size.goal = c > -3 && end == nil ? 1 : 0; if isCalm || c > 0.5 && size.value == 0 && end == nil { size.jump(to: size.goal) } else { size.step(dt) }
        menu.isHidden = size.value < 0.02; menu.setScale(plan.menu.unit * CGFloat(max(0, size.value)))
    }
    /// After the final bell the picture belongs to the bay: what hangs on my counter flies off, bar, clock and faces stay.
    private func leave(_ dt: Double) {
        guard var e = end else { return }
        e.time += dt; if e.time > 0.3, !e.hasLeft {
            e.hasLeft = true; tickets.leave(); play("ui_whoosh", 0.5, rate: 1.4); let u: CGFloat = plan.isRegular ? 1 : 0.7
            for (i, f) in floats.enumerated() { loose.add(f.node, speed: CGVector(dx: -plan.side * (620 + 160 * CGFloat(i)) * u, dy: (560 + 120 * CGFloat(i)) * u), spin: -plan.side * (4 + CGFloat(i)), fall: 900 * u) }
        }
        end = e
    }
    private func after(_ s: Double, _ run: @escaping () -> Void) { soon.append((s, run)) }

    /// The drops of a good burger fly from the board into the glass before the water rises.
    private func fill(_ i: Int, _ dt: Double, _ isCalm: Bool) {
        let f = table.floats[i], to = f.isFull ? 1 : f.fill; if f.kind != kinds[i] { kinds[i] = f.kind; seen[i] = to; drops[i] = 0 }
        if to < seen[i] || table.clock < 1 || isCalm { seen[i] = to }
        if to > seen[i] + 0.005, drops[i] == 0 { drops[i] = 0.62; pour(i, count: f.isFull ? 5 : 3) }
        if drops[i] > 0 { drops[i] -= dt; if drops[i] <= 0 { drops[i] = 0; seen[i] = to; floats[i].splash(); play("drop_wet", 0.25, rate: 1.5) } }
        let isIn = seen[i] >= to - 0.005; floats[i].update(dt, Float2(f.kind, fill: f.fill, isFull: f.isFull && isIn), fill: seen[i], at: tickets.line(plan.floats[i].at.x), isOver: table.arePranksOver, isCalm: isCalm)
    }
    private func pour(_ i: Int, count: Int) {
        let from = table.point(.burgerTop), to = floats[i].middle, u = plan.bar.unit
        for k in 0 ..< count { after(0.07 * Double(k)) { [self] in table.fx.fly(Sprite.drop[k % 3].node(scale: u * 2.2), from: CGPoint(x: from.x + 14 * CGFloat(k - 1), y: from.y + 20), to: to, height: (110 + 24 * CGFloat(k)) * u, duration: 0.42, shrink: 0.7) } }
    }

    // MARK: What happens

    public func moment(_ m: Moment) {
        switch m {
        case .count(let n): play(n > 0 ? "count_\(3 - n)" : "count_go")
        case .order(let o, let gold): tickets.begin(o, gold: gold); if table.clock > -0.6 { play("ticket", 0.8) }
        case .missing(let row): tickets.miss(row); table.fx.note(table.say(Say.Match.missing), at: CGPoint(x: plan.ticket.midX, y: plan.ticket.maxY + 4), color: Palette.yellow)
        case .posted: ring()
        case .served(let s): ring(); card.show(s, at: wordPlace, unit: table.fx.unit, after: KitchenView.toWater + 0.12)
        case .pushed(let s, _, let a, _): bar.push(by: s, amount: a, delay: s == .rival ? 0.54 : falling ?? (table.clock - rang < 2 ? 0 : KitchenView.toWater))
        case .goldenSoon: sign.show(table.say(Self.goldSoon), .gold, picture: Sprite.goldCoin.node(), hold: 2.6)
        case .goldenCalls: sign.show(table.say(Say.Match.golden), .gold, picture: Sprite.goldCoin.node(), hold: 2.4); play("golden"); table.fx.burst(.stars, at: CGPoint(x: plan.coming.midX, y: plan.coming.midY), power: 1.3, inFront: true)
        case .goldenWon(let s): gold(to: s)
        case .highTide: sign.show(table.say(Say.Match.hightide), .tide, picture: Sprite.lifebuoyRed.node(scale: 0.62), hold: 2.2); clock.bump(20); tickets.shake(1.4); play("horn")
        case .seconds(let n): play("tick_\(n % 2)", 0.8)
        case .pranksOver: play("press_0", 0.6, rate: 0.8); floats.forEach { $0.rattle() }
        case .floatFull(let i, _): after(isCalmOr(0.62)) { [self] in floats[i].ring(); play("float_full"); table.services.feel(.soft) }
        case .touch(.float(let i), let on): if table.floats[i].isFull { floats[i].press(on); if on { play("ui_tap", 0.4) } }
        case .touch(.menu, let on): if on { size.jump(to: 0.84); menu.setScale(plan.menu.unit * 0.84); play("ui_tap", 0.5) } else { size.velocity = 3 }
        case .refused(_, .float(let i)): floats[i].rattle()
        case .thrown(_, let by, let slot, let leg): thrown(by, slot, leg)
        case .countered(_, let s): feel(s, .happy, 0.9); feel(s.other, .panic, 0.6)
        case .suffered(_, let s): feel(s, .panic, 1.3); cooks[s == .me ? 0 : 1].hurt(0.8); feel(s.other, .happy, 1.3); if s == .me { tickets.shake(1.6); floats.forEach { $0.push(6) } }
        case .knockOut(let w): finish(w)
        case .timeUp(let w): finish(w)
        default: break
        }
    }
    private static let goldSoon = Phrase("金单快来了！先煎两块肉", "Golden order soon! Cook two patties"), goldMine = Phrase("金单归我！推得更远", "The gold is mine! A huge push")
    /// The name stands in the sentence: friend or cook of the computer.
    private var goldHis: Phrase { table.isPractice ? Phrase("金单没了！\(table.rival.name.zh)抢先", "Gold gone! \(table.rival.name.en) was faster") : Phrase("金单没了！朋友抢先", "Gold gone! Your friend was faster") }

    private func ring() { rang = table.clock; falling = KitchenView.toWater }
    private func feel(_ s: Side, _ m: BarCook.Mood, _ t: Double) { cooks[s == .me ? 0 : 1].feel(m, for: t) }
    private func isCalmOr(_ s: Double) -> Double { table.isCalm ? 0 : s }
    /// A burger is on its way through the tube, or has shoved the foam.
    private func starts(_ s: Side, _ a: Double) { cooks[s == .me ? 0 : 1].hop(); if a > 0.12 { feel(s, .happy, 1.4) } }
    private func hits(_ s: Side, _ a: Double) {
        clock.nudge((s == .me ? 1 : -1) * (3 + 12 * a)); cooks[s == .me ? 1 : 0].hurt(0.3 + 2 * a); if a > 0.06 { feel(s.other, .panic, 0.5 + 2 * a) }
        if s == .rival { tickets.shake(0.5 + 3 * a); floats.forEach { $0.push(3 + 10 * a) } }
        if !table.isCalm { table.fx.burst(.water, at: point(.barBorder) ?? plan.bar.at, power: 0.4 + a, inFront: true) }
    }
    private func thrown(_ by: Side, _ slot: Int?, _ leg: Int) {
        if by == .rival { sign.clear() }
        guard by == .me, leg == 0, let i = slot, floats.indices.contains(i) else { return }
        floats[i].press(false); table.fx.burst(.splash, at: floats[i].middle, power: 0.8, inFront: true); feel(.me, .happy, 1)
    }
    private func finish(_ w: Side?) {
        bar.settle(); sign.clear(); end = (0, w, false)
        if let w { feel(w, .happy, .infinity); feel(w.other, .wet, .infinity) }
    }
    /// Coins fly from the golden ticket into the porthole of the one who has won it.
    private func gold(to s: Side) {
        let port = plan.portholes[s == .me ? 0 : 1].at, box = table.golden == nil ? plan.coming : plan.ticket, from = CGPoint(x: box.midX, y: box.midY), u = plan.bar.unit, face = (s == .me ? table.me : table.rival).looks.happy.node()
        sign.show(table.say(s == .me ? Self.goldMine : goldHis), s == .me ? .gold : .coral, picture: face, hold: 2); if s == .me { play("golden_won") } else { play("lead_down", 0.7) }
        if s == .rival, let paper = tickets.loseGold() { let b = SKNode(); b.addChild(paper); paper.position = CGPoint(x: 0, y: plan.coming.height / 2); table.fx.fly(b, from: from, to: port, height: 60 * u, duration: 0.75, turns: 1, shrink: 0.15) }
        for k in 0 ..< 6 { after(0.08 * Double(k)) { [self] in table.fx.fly(Sprite.goldCoin.node(scale: u * 0.9), from: from, to: port, height: (60 + 40 * CGFloat(k % 3)) * u, duration: 0.6, turns: s == .me ? -1 : 1, shrink: 0.6) { [weak self] in self?.cooks[s == .me ? 0 : 1].hop(); self?.table.fx.burst(.spark, at: port, power: 0.5, inFront: true) } } }
        feel(s, .happy, 2.2); feel(s.other, .panic, 1.2)
    }
    private func slam(_ n: Int, at p: CGPoint) {
        table.services.feel(n > 0 ? .thud : .heavy); guard !table.isCalm else { return }
        let low = CGPoint(x: p.x, y: p.y - plan.window.height * (n > 0 ? 0.22 : 0.1)); table.fx.burst(.dust, at: low, power: 2); if n == 0 { table.fx.burst(.stars, at: p, power: 1.6, inFront: true) }
        clock.nudge(n % 2 == 0 ? 5 : -5); cooks.forEach { $0.hop() }
    }
    /// Where the kitchen shouts how good the burger was: under the rail of the crane.
    private var wordPlace: CGPoint { CGPoint(x: table.middle(table.layout.burger).x, y: plan.window.height - CGFloat(table.layout.counterTop) - 150 * table.fx.unit) }
    private func play(_ s: String, _ volume: Double = 1, rate: Double = 1) { table.services.play(s, volume: volume, rate: rate, pan: 0) }

    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .float(let i): floats.indices.contains(i) && end == nil ? floats[i].middle : nil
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
