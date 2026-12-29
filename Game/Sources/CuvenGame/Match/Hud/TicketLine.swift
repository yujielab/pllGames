import CuvenCore
import SpriteKit

/// The orders on the rope of my pier: the one I cook hangs beside my burger, big; the one after it hangs next to that, small.
/// The served one is the napkin of the big wave: it crumples and flies after its burger. The next one moves over and grows, and a new one unrolls at its peg.
/// A golden order flies out of its title card onto the big pegs; the one I was cooking waits at the small peg until the gold is gone.
final class TicketLine {
    let node = SKNode()
    /// A ticket has landed: time for the rustle.
    var lands: () -> Void = {}
    private let table: Table, loose: LooseThings
    private var current: OrderTicket?, coming: OrderTicket?, plan: HudPlan
    /// How the big one comes to its place: from the place of the small one, unrolled at its own pegs, or out of the title card. `wait` = seconds until it begins.
    private enum Way { case slides, unrolls, flies(from: CGPoint) }
    private var way = (how: Way.slides, wait: 0.0, t: 1.0)
    /// How the small one comes: in the opening it drops, a new one unrolls, a golden one flies out of the title card, and one that was on my board already steps back.
    private enum Entry { case unrolls, flies(from: CGPoint), drops, stepsBack }
    private var arrival = (how: Entry.drops, t: 1.0, hasLanded: true)
    /// Tickets on their way out: into the mouth of the wave behind their burger, or, when a golden order pushes in, along the rope.
    private var leaving: [(ticket: OrderTicket, from: CGPoint, t: Double, isNapkin: Bool)] = []
    private static let pull = 0.12, zip = 0.27
    /// The order on my board has been rung. Without that it does not end as a napkin when the next one comes.
    private var isServed = false
    /// My order waits at the small peg while the golden one is cooked.
    private var isParked = false
    /// Three seconds before the golden order a coin sits on the corner of the next ticket and turns over once a second.
    private let coin = Sprite.goldCoin.node(z: 30)
    private var flip = 1.0, isCounting = false, money = Spring(0, frequency: 4.4, damping: 0.4)
    /// How far my counter still lies below its place, in points: it comes up while the tickets drop onto its rope.
    var lift: CGFloat = 0
    private var wind = Spring(0, frequency: 0.6, damping: 0.5), gust = 3.0, thuds = 0, isGone = false

    init(_ t: Table, _ l: LooseThings) { table = t; loose = l; plan = HudPlan(t.layout, t.window); coin.isHidden = true; node.addChild(coin) }
    func layout(_ p: HudPlan) { plan = p; place(); current?.jumps() }

    // MARK: Orders

    /// The match runs, or nearly: what comes now is seen coming. Before that everything drops in together, see `HudPlan.dropped`.
    private var isOpen: Bool { table.clock > 0.1 }

    /// A new order comes to my board.
    func begin(_ o: Order, gold: Bool) {
        let before = current, isPushed = gold && isOpen && before?.isGold == false && !isServed, start = isOpen ? 0.0 : 1
        if let c = coming, c.order == o, c.isGold == gold { current = c; coming = nil; c.unroll(1); way = (.slides, before == nil ? 0 : Self.pull, start) }
        else { let t = OrderTicket(o, gold: gold); node.addChild(t.node); current = t; way = isPushed ? (.flies(from: CGPoint(x: plan.news.midX, y: plan.news.midY)), 0.55, start) : (.unrolls, before == nil ? 0 : Self.pull, start) }
        if let n = current?.node { n.zPosition = 20; n.zRotation = 0; n.xScale = 1; n.isHidden = false }
        if let c = before { if isPushed { park(c) } else if isOpen { sendOff(c, isNapkin: isServed) } else { c.node.removeFromParent() } }
        isServed = false; if !isPushed { isParked = false }
    }
    func serve() { isServed = true }
    private func park(_ t: OrderTicket) {
        if let c = coming { sendOff(c, isNapkin: false) }
        coming = t; t.node.zPosition = 10; isParked = true; arrival = (.stepsBack, 0, false)
    }
    private func expect(_ o: Order?, gold: Bool) {
        if let c = coming { sendOff(c, isNapkin: false) }; coming = nil
        guard let o else { return }
        let t = OrderTicket(o, gold: gold); t.node.zPosition = 10; node.addChild(t.node); coming = t
        // the title card has to come down first, then the ticket flies out of it; any other one waits until the one before it has moved over
        arrival = !isOpen ? (.drops, 1, false) : gold ? (.flies(from: CGPoint(x: plan.news.midX, y: plan.news.midY)), -0.9, false) : (.unrolls, way.t < 1 ? -1.1 : 0, false)
    }
    /// One second less until the golden order.
    func count() { if isCounting { flip = 0 } else { isCounting = true; money.jump(to: 0); money.velocity = 20 } }
    /// The coin leaves the corner, for the golden ticket. nil = there was none.
    func takeCoin() -> CGPoint? { guard isCounting else { return nil }; isCounting = false; return coin.position }
    private var corner: CGPoint { CGPoint(x: plan.coming.midX - plan.side * (plan.coming.width / 2 - 5), y: plan.coming.maxY - 3) }
    private func turnCoin(_ dt: Double, _ isCalm: Bool) {
        coin.isHidden = !isCounting; guard isCounting else { return }
        money.goal = 1; let k = (plan.isRegular ? 26 : 21) / Sprite.goldCoin.width * CGFloat(isCalm ? 1 : max(0.02, money.step(dt))); flip = min(1, flip + dt / 0.25); let hop = CGFloat(sin(.pi * flip)); coin.position = CGPoint(x: corner.x, y: corner.y + (isCalm ? 0 : 7 * hop))
        coin.yScale = k; coin.xScale = isCalm ? k : k * CGFloat(max(0.12, abs(cos(2 * .pi * flip))))
    }
    /// Whoever does not know how to go on sees the line hop that comes next.
    func hint() { if way.t >= 1 { current?.hint() } }
    private func sendOff(_ t: OrderTicket, isNapkin: Bool) { t.unclip(); t.node.zPosition = isNapkin ? 40 : 3; leaving.append((t, t.node.position, 0, isNapkin)) }
    func miss(_ row: Int) { current?.miss(row + 1) }
    func poke(isNext: Bool) { let t = isNext ? coming : current; t?.flutter(Bool.random() ? 24 : -24); t?.jump(0.5) }
    /// The whole counter has been shaken.
    func shake(_ v: Double) { current?.flutter(12 * v); coming?.flutter(-17 * v); current?.jump(0.4 * v) }
    /// The golden order has gone to the other side. A ticket that still waited is handed over; one on my board turns into plain paper, and nil comes back.
    func loseGold() -> SKNode? {
        if let c = coming, c.isGold { coming = nil; c.unroll(1); c.unclip(); c.node.removeFromParent(); return c.node }
        current?.lose(); return nil
    }
    /// The final bell: the first wave tears everything off the rope, and the coin of a golden order that never came goes with its ticket.
    func leave() {
        isGone = true; let u: CGFloat = plan.isRegular ? 1 : 0.7, s = plan.side; if isCounting { isCounting = false; loose.add(coin, speed: CGVector(dx: -s * 760 * u, dy: 520 * u), spin: s * 9, fall: 1500 * u) }
        for (t, x, y, turn) in [(current, 640, 620, 6.5), (coming, 900, 430, 8)] as [(OrderTicket?, CGFloat, CGFloat, CGFloat)] {
            guard let t else { continue }
            t.unroll(1); t.unclip(); t.node.zPosition = 34; loose.add(t.node, speed: CGVector(dx: -s * x * u, dy: y * u), spin: s * turn, fall: 1500 * u)
        }
        current = nil; coming = nil
    }

    // MARK: Every frame

    func update(_ dt: Double, isCalm: Bool) {
        for i in leaving.indices { leaving[i].t += dt; run(leaving[i], dt, isCalm) }; leaving.removeAll { $0.ticket.node.parent == nil }
        guard !isGone else { return }
        turnCoin(dt, isCalm)
        if current != nil, !isParked {
            // a golden order that nobody has begun yet is always the next one
            let free = table.golden.flatMap { $0.isMine ? nil : $0.order }, wanted = free ?? table.next
            if wanted != coming?.order || (coming != nil && coming?.isGold != (free != nil)) { expect(wanted, gold: free != nil) }
        }
        gust -= dt; if gust < 0 { gust = .random(in: 3.5 ... 8); wind.velocity += .random(in: 3 ... 6) * (Bool.random() ? 1 : -1) }; wind.step(dt)
        if way.t < 1 {
            if way.wait > 0 { way.wait -= dt } else { let long: Double = if case .flies = way.how { 0.5 } else { 0.36 }; way.t = min(1, way.t + dt / long) }
            if way.t == 1 { current?.snap(); current?.flutter(plan.side * (current?.isGold == true ? 30 : 14)); if current?.isGold == true { current?.jump(1.4) }; lands() }
        }
        advance(dt); place(); let w = isCalm ? 0 : wind.value
        coming?.update(dt, kitchen: nil, wind: 1.3 * w, isCalm: isCalm); current?.update(dt, kitchen: way.t >= 1 ? table.kitchen : nil, wind: w, isCalm: isCalm)
    }
    /// The small one arrives, and in the opening both drop onto the rope.
    private func advance(_ dt: Double) {
        if arrival.t < 1 { let long: Double = if case .flies = arrival.how { 0.56 } else { 0.34 }; arrival.t = min(1, arrival.t + dt / long) }
        if case .drops = arrival.how {
            for (i, t) in [coming, current].enumerated() where thuds == i && HudPlan.dropped(2 + i, clock: table.clock) > HudPlan.touch { thuds = i + 1; if table.clock < 0.3 { t?.snap(); t?.flutter(i == 0 ? -20 : 16); t?.jump(1.1); lands() } }
        } else if !arrival.hasLanded, let c = coming, arrival.t >= 0.3 {
            let isGold = c.isGold; guard !isGold || arrival.t >= 1 else { return }
            arrival.hasLanded = true; c.snap(); c.flutter(isGold ? 34 : 14); if isGold { c.jump(1.4); current?.flutter(-16); current?.jump(0.6); lands() }
        }
    }
    private func place() {
        let calm = table.isCalm, a = plan.coming, b = plan.ticket, fall = plan.window.height
        func drop(_ i: Int) -> Double { HudPlan.dropped(i, clock: table.clock) }
        if let c = coming {
            c.place(a.size, open: 0, hidden: plan.hidden, side: plan.side); var p = CGPoint(x: a.midX, y: a.maxY), t = max(0, arrival.t), shown = 1.0
            switch arrival.how {
            case .drops: t = drop(2); shown = t; c.node.isHidden = t <= 0; if !calm { p.y += (fall - a.maxY + a.height + 20 + lift) * CGFloat(1 - Ease.bounce(t)) }
            case .unrolls: shown = t; c.unroll(calm ? 1 : arrival.t <= 0 ? 0 : Ease.back(Ease.ramp(t, 0.12, 1), 2.2)); c.node.isHidden = arrival.t <= 0
            case .stepsBack:
                let s = calm ? 1 : CGFloat(Ease.inOut(t)), high = c.length(width: b.width, most: b.height, open: 1); shown = t
                c.place(CGSize(width: b.width + (a.width - b.width) * s, height: high + (a.height - high) * s), open: 1 - s, hidden: plan.hidden * s, side: plan.side); p = CGPoint(x: b.midX + (a.midX - b.midX) * s, y: b.maxY + (a.maxY - b.maxY) * s)
            case .flies(let from):
                shown = t; c.node.isHidden = arrival.t <= 0; guard !calm else { break }
                let s = CGFloat(Ease.inOut(t)); p = CGPoint(x: from.x + (p.x - from.x) * s, y: from.y + (p.y - from.y) * s + 0.22 * fall * sin(.pi * s) * 0.6); c.node.setScale(0.35 + 0.65 * s); c.node.zRotation = plan.side * 2 * .pi * (1 - s); c.node.zPosition = t < 1 ? 45 : 10
            }
            c.node.position = p; c.node.alpha = calm ? CGFloat(shown) : 1
        }
        guard let c = current else { return }
        var slides = false, from: CGPoint?; switch way.how { case .slides: slides = true; case .unrolls: break; case .flies(let p): from = p }
        let high = c.length(width: b.width, most: b.height, open: 1), run = way.t, waits = way.t <= 0 && way.wait > 0, t = calm || !slides ? 1 : CGFloat(Ease.back(run, 1.2)), fallen = drop(3)
        c.place(CGSize(width: a.width + (b.width - a.width) * t, height: a.height + (high - a.height) * t), open: max(0, min(1, t)), hidden: plan.hidden * max(0, 1 - t), side: plan.side)
        c.node.alpha = calm ? CGFloat(min(run, fallen)) : 1; if !slides, from == nil, !calm { c.unroll(run <= 0 ? 0 : Ease.back(run, 2.2)) }; c.node.isHidden = fallen <= 0 || !slides && !calm && waits
        c.node.position = CGPoint(x: a.midX + (b.midX - a.midX) * t, y: b.maxY + (calm || fallen >= 1 ? 0 : (fall - b.maxY + b.height + 20 + lift) * CGFloat(1 - Ease.bounce(fallen))))
        guard let from, !calm else { return }
        let s = CGFloat(Ease.inOut(run)), p = c.node.position; c.node.position = CGPoint(x: from.x + (p.x - from.x) * s, y: from.y + (p.y - from.y) * s + 0.1 * fall * sin(.pi * s)); c.node.setScale(0.2 + 0.8 * s); c.node.zRotation = plan.side * 2 * .pi * (1 - s); c.node.zPosition = run < 1 ? 45 : 20
    }
    /// A pull to the inner side, then it shoots along the rope and out of the picture, small and flat, below everything that is still to be read.
    private func run(_ l: (ticket: OrderTicket, from: CGPoint, t: Double, isNapkin: Bool), _ dt: Double, _ isCalm: Bool) {
        let n = l.ticket.node, a = Ease.out(Ease.ramp(l.t, 0, Self.pull)), b = Ease.ramp(l.t, Self.pull, Self.pull + Self.zip), s = plan.side, edge: CGFloat = s > 0 ? -80 : plan.window.width + 80
        l.ticket.update(dt, kitchen: nil, wind: 0, isCalm: isCalm); guard !isCalm else { n.alpha = CGFloat(1 - Ease.ramp(l.t, 0, 0.2)); if l.t > 0.2 { n.removeFromParent() }; return }
        if l.isNapkin { feed(n, l.from, l.t); return }
        l.ticket.pull(b > 0 ? 0 : a); let k = CGFloat(1 - 0.6 * Ease.out(Ease.ramp(b, 0, 0.45)))
        n.position = CGPoint(x: l.from.x + 9 * s * CGFloat(a) * (plan.isRegular ? 1 : 0.7) + (edge - l.from.x) * CGFloat(Ease.into(b)), y: l.from.y); n.setScale(k); n.zRotation = s * CGFloat(1.05 * Ease.out(Ease.ramp(b, 0, 0.5)) - 0.06 * a)
        if b >= 1 { n.removeFromParent() }
    }
    /// Crumpled to a third in an instant, then after the burger in a high arc.
    private func feed(_ n: SKNode, _ from: CGPoint, _ t: Double) {
        let small = Ease.out(Ease.ramp(t, 0, 0.15)), fly = CGFloat(Ease.ramp(t, 0.12, 0.55)), mouth = table.point(.bigWave), start = CGPoint(x: from.x, y: from.y - 0.7 * plan.ticket.width * CGFloat(small)), k = CGFloat(1 - 0.67 * small) * (1 - 0.6 * max(0, fly - 0.6) / 0.4)
        n.position = CGPoint(x: start.x + (mouth.x - start.x) * fly, y: start.y + (mouth.y - start.y) * fly + 0.13 * plan.window.height * sin(.pi * fly)); n.xScale = k * CGFloat(1 + 0.2 * sin(t * 40) * small); n.yScale = k * CGFloat(1 - 0.2 * sin(t * 40) * small); n.zRotation = plan.side * 2 * .pi * 1.25 * fly
        if fly >= 1 { n.removeFromParent() }
    }
}
