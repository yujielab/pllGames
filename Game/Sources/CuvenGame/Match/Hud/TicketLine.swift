import CuvenCore
import SpriteKit

/// The rope with the orders. It comes in from the edge of the window and ends at a post on my counter. The order after this one hangs on it, small; the one I cook hangs below that, big, beside my burger.
/// A served one is torn off and whisked away, the next one slides down and grows, a new one drops onto the rope. The two prank floats hang on the same rope, see `PrankFloat`.
final class TicketLine {
    let node = SKNode()
    /// A ticket has landed: time for the rustle.
    var lands: () -> Void = {}
    private let table: Table, post = Sprite.linePost.node(z: 1), rope = HungRope(), loose: LooseThings
    private var current: OrderTicket?, coming: OrderTicket?, plan: HudPlan
    /// The big one slides down from the place of the small one, or falls from above when nobody could see it coming.
    private var way = (slides: true, t: 1.0), arrival = (t: 1.0, hasLanded: true), broken: Double?
    /// The served ticket is pulled down before it tears off, in time with its sound.
    private var pulled: (ticket: OrderTicket, y: CGFloat, t: Double)?
    private static let pull = 0.15
    private var dip = Spring(0, frequency: 2.1, damping: 0.17), wind = Spring(0, frequency: 0.6, damping: 0.5), gust = 3.0

    init(_ t: Table, _ l: LooseThings) { table = t; loose = l; plan = HudPlan(t.layout, t.window); rope.node.zPosition = 2; node.addChild(post); node.addChild(rope.node) }
    func layout(_ p: HudPlan) { plan = p; post.position = p.post.at; post.setScale(p.post.unit); rope.hang(p, deep: p.sag, broken: broken); place() }

    // MARK: The rope

    /// Where the rope is at this x.
    func line(_ x: CGFloat) -> CGPoint { rope.point(x) }
    func pull(_ points: Double) { dip.velocity += points * 13 }
    /// Something has shaken the whole counter.
    func shake(_ v: Double) { pull(6 * v); current?.flutter(12 * v); coming?.flutter(-17 * v) }
    /// The counter has come up from below: everything on the rope swings on.
    func settle() { pull(9); current?.flutter(16); coming?.flutter(-22); current?.jump(0.6) }

    // MARK: Orders

    /// The counter is in its place, not on its way up yet: what comes now is seen coming.
    private var isHere: Bool { table.clock > -0.6 }

    /// A new order comes to my board.
    func begin(_ o: Order, gold: Bool) {
        if let p = pulled { rip(p.ticket) }; pulled = nil
        if let c = current { if isHere { pulled = (c, c.node.position.y, 0); c.node.zPosition = 34 } else { c.node.removeFromParent() } }
        let start = !isHere ? 1.0 : pulled == nil ? 0 : -Self.pull / 0.4
        if let c = coming, c.order == o, c.isGold == gold { current = c; coming = nil; way = (true, start) } else { let t = OrderTicket(o, gold: gold); node.addChild(t.node); current = t; way = (false, start) }
        current?.node.zPosition = 20
    }
    private func expect(_ o: Order?, gold: Bool) {
        if let c = coming { tear(c, CGVector(dx: -420, dy: 420), spin: 7, fall: 1500); coming = nil }
        guard let o else { return }
        let t = OrderTicket(o, gold: gold); t.node.zPosition = 10; node.addChild(t.node); coming = t; arrival = (!isHere ? 1 : way.t < 0.9 ? -0.85 : 0, !isHere)          // the one before it is still on its way down: first that, then this
    }
    private func rip(_ t: OrderTicket) { tear(t, CGVector(dx: -900, dy: 760), spin: 5.5, fall: 700); pull(-6); coming?.flutter(9) }
    /// The paper comes off its pegs and is whisked away to the outer side, never over the griddle. Speeds for the iPhone Duo.
    private func tear(_ t: OrderTicket, _ v: CGVector, spin: CGFloat, fall: CGFloat) {
        let u: CGFloat = plan.isRegular ? 1 : 0.72; t.unclip(); t.node.zPosition = 34; loose.add(t.node, speed: CGVector(dx: v.dx * plan.side * u, dy: v.dy * u), spin: spin * plan.side, fall: fall * u)
    }
    func miss(_ row: Int) { current?.miss(row + 1) }
    func poke(isNext: Bool) { let t = isNext ? coming : current; t?.flutter(Bool.random() ? 24 : -24); t?.jump(0.5) }
    /// The golden order has gone to the other side. A ticket that still waited is handed over; one on my board turns into plain paper, and nil comes back.
    func loseGold() -> SKNode? {
        if let c = coming, c.isGold { coming = nil; c.unclip(); c.node.removeFromParent(); return c.node }
        current?.lose(); return nil
    }
    /// The final bell: the rope breaks, and what hung on it flies off.
    func leave() {
        guard broken == nil else { return }
        broken = 0; if let c = current { tear(c, CGVector(dx: -380, dy: 900), spin: 4, fall: 1300) }; if let c = coming { tear(c, CGVector(dx: 160, dy: 1150), spin: -6, fall: 1300) }
        if let p = pulled { rip(p.ticket) }; pulled = nil; current = nil; coming = nil
    }

    // MARK: Every frame

    func update(_ dt: Double, isCalm: Bool) {
        if let b = broken { broken = b + dt } else if current != nil {
            // a golden order that nobody has begun yet is always the next one
            let free = table.golden.flatMap { $0.isMine ? nil : $0.order }, wanted = free ?? table.next
            if wanted != coming?.order || (coming != nil && coming?.isGold != (free != nil)) { expect(wanted, gold: free != nil) }
        }
        gust -= dt; if gust < 0 { gust = .random(in: 3.5 ... 8); wind.velocity += .random(in: 3 ... 6) * (Bool.random() ? 1 : -1) }; wind.step(dt); dip.step(dt)
        if let p = pulled { let t = p.t + dt; if t >= Self.pull { pulled = nil; rip(p.ticket) } else { pulled?.t = t; p.ticket.node.position.y = p.y - 13 * CGFloat(Ease.out(t / Self.pull)); p.ticket.stretch(0.06 * Ease.out(t / Self.pull)); dip.value += 40 * dt } }
        if way.t < 1 { way.t = min(1, way.t + dt / (way.slides ? 0.4 : 0.5)); if way.t == 1 { current?.snap(); current?.flutter(way.slides ? 13 : 20); pull(5); lands() } }
        if arrival.t < 1 { arrival.t = min(1, arrival.t + dt / 0.56) }
        if !arrival.hasLanded, arrival.t > 0.36, let c = coming { arrival.hasLanded = true; pull(c.isGold ? 22 : 8); c.snap(); c.flutter(c.isGold ? 30 : 18); current?.jump(0.5); current?.flutter(-6); lands() }
        rope.hang(plan, deep: plan.sag + (isCalm ? 0 : dip.value), broken: broken)
        if let b = broken { post.position.y = plan.post.at.y - 200 * plan.post.unit * CGFloat(Ease.windUp(Ease.ramp(b, 0.16, 0.5), 1.2)); post.isHidden = b > 0.5 }
        place(); let w = isCalm ? 0 : wind.value
        coming?.update(dt, kitchen: nil, wind: 1.3 * w, isCalm: isCalm); current?.update(dt, kitchen: way.t >= 1 ? table.kitchen : nil, wind: w, isCalm: isCalm)
    }
    private func place() {
        let calm = table.isCalm, a = plan.coming, b = plan.ticket, top = line(a.midX).y + 1, up = plan.window.height - top + 20
        if let c = coming { c.place(a.size, open: 0); c.node.position = CGPoint(x: a.midX, y: top + (calm ? 0 : CGFloat(1 - Ease.bounce(max(0, arrival.t))) * (up + a.height))); c.node.alpha = calm ? CGFloat(max(0, arrival.t)) : 1 }
        guard let c = current else { return }
        let high = c.length(width: b.width, most: b.height, open: 1), y = b.maxY + top - a.maxY, run = max(0, way.t), t = calm || !way.slides ? 1 : CGFloat(Ease.back(run, 1.15)); c.node.alpha = calm ? CGFloat(run) : 1
        c.place(CGSize(width: a.width + (b.width - a.width) * t, height: a.height + (high - a.height) * t), open: max(0, min(1, t)))
        c.node.position = CGPoint(x: a.midX + (b.midX - a.midX) * t + sin(coming?.tilt ?? 0) * a.height * 0.7, y: top + (y - top) * t + (calm || way.slides ? 0 : CGFloat(1 - Ease.bounce(run)) * (up + b.height)))
    }
}

/// The rope itself, laid from pieces, so that it can sag, swing and break.
final class HungRope {
    let node = SKNode()
    private var pieces: [SKSpriteNode] = [], from = CGPoint.zero, to = CGPoint(x: 1, y: 0), deep = 0.0

    func point(_ x: CGFloat) -> CGPoint { let t = max(0, min(1, (x - from.x) / (to.x - from.x))); return CGPoint(x: x, y: from.y + (to.y - from.y) * t - CGFloat(sin(.pi * Double(t)) * deep)) }

    /// `broken` = seconds since it broke at the edge of the window: its loose end whips towards the post.
    func hang(_ p: HudPlan, deep d: Double, broken: Double?) {
        let (post, edge) = p.side > 0 ? (p.line.right, p.line.left) : (p.line.left, p.line.right), t = CGFloat(Ease.into(Ease.ramp(broken ?? 0, 0, 0.2))), unit: CGFloat = p.isRegular ? 0.62 : 0.44, step = 87 * unit
        from = post; to = CGPoint(x: edge.x + (post.x - edge.x) * t * 0.999, y: edge.y + 60 * sin(.pi * t)); deep = d * Double(1 - t)
        let n = Int((abs(to.x - from.x) / step).rounded(.up)), s: CGFloat = to.x < from.x ? -1 : 1
        while pieces.count < n { let q = Sprite.lineRope.node(); pieces.append(q); node.addChild(q) }
        for (i, q) in pieces.enumerated() {
            q.isHidden = i >= n || t >= 1; guard !q.isHidden else { continue }
            // its shadow lies below it, so a rope that runs to the left is laid from its far end
            let x0 = from.x + s * step * CGFloat(i), x1 = x0 + s * step, a = point(min(x0, x1)), b = point(max(x0, x1))
            q.position = a; q.zRotation = atan2(b.y - a.y, b.x - a.x); q.yScale = unit; q.xScale = (hypot(b.x - a.x, b.y - a.y) + 0.8) / 88
        }
    }
}
