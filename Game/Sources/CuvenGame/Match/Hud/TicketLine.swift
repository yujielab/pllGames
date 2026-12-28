import CuvenCore
import SpriteKit

/// The rope with the orders: the one I cook hangs big beside my burger, the next one small above it. A served one is torn off, and the next one slides down and grows.
final class TicketLine {
    let node = SKNode()
    private let table: Table, rope = Sprite.ticketRope.node(z: 1), pegs = (0 ..< 3).map { _ in Sprite.peg.node(z: 30) }
    private var current: OrderTicket?, coming: OrderTicket?, slide = 1.0, drop = 1.0, plan: HudPlan
    private var gone: [(ticket: OrderTicket, speed: CGVector, spin: CGFloat)] = []

    init(_ t: Table) { table = t; plan = HudPlan(t.layout, t.window); node.addChild(rope); pegs.forEach { node.addChild($0) } }

    func layout(_ p: HudPlan) {
        plan = p; let end = CGPoint(x: p.side > 0 ? p.coming.maxX + 10 : p.coming.minX - 10, y: p.coming.maxY + 2), start = CGPoint(x: p.side > 0 ? -20 : p.window.width + 20, y: p.coming.maxY - 6), k = hypot(end.x - start.x, end.y - start.y) / 438
        rope.position = start; rope.xScale = k * p.side; rope.yScale = min(k, p.isRegular ? 0.62 : 0.44); rope.zRotation = atan2(end.y - start.y, abs(end.x - start.x)) * p.side
        let u: CGFloat = p.isRegular ? 0.6 : 0.42
        for (i, n) in pegs.enumerated() { n.setScale(u); n.position = i == 2 ? CGPoint(x: p.coming.midX, y: p.coming.maxY) : CGPoint(x: p.ticket.minX + p.ticket.width * (i == 0 ? 0.24 : 0.76), y: p.ticket.maxY) }
    }
    /// A new order comes to my board: the old ticket goes, the next one takes its place, or a new one drops in.
    func begin(_ o: Order, gold: Bool) {
        if let c = current { gone.append((c, CGVector(dx: -260 * plan.side, dy: 420), 5 * plan.side)); c.node.zPosition = 34 }
        if let c = coming, c.order == o, c.isGold == gold { current = c; coming = nil; slide = 0 } else { current = OrderTicket(o, gold: gold); node.addChild(current!.node); slide = 1; drop = 0 }
        current?.node.zPosition = 20
    }
    private func expect(_ o: Order?, gold: Bool) {
        coming?.node.removeFromParent(); coming = nil; guard let o else { return }
        let t = OrderTicket(o, gold: gold); t.node.zPosition = 10; node.addChild(t.node); coming = t; t.flutter(4); arrival = 0
    }
    private var arrival = 1.0
    func miss(_ row: Int) { current?.miss(row) }
    func flutter(_ v: Double) { current?.flutter(v); coming?.flutter(-v * 1.3) }

    func update(_ dt: Double, isCalm: Bool) {
        if current != nil, table.next != coming?.order { expect(table.next, gold: table.golden.map { !$0.isMine && $0.order == table.next } ?? false) }
        slide = min(1, slide + dt / 0.42); drop = min(1, drop + dt / 0.5); arrival = min(1, arrival + dt / 0.5)
        if let c = current {
            let t = CGFloat(Ease.back(slide, 1.1)), a = plan.coming, b = plan.ticket
            c.place(CGSize(width: a.width + (b.width - a.width) * t, height: a.height + (b.height - a.height) * t), open: slide >= 1 ? 1 : CGFloat(slide))
            c.node.position = CGPoint(x: a.midX + (b.midX - a.midX) * t, y: a.maxY + (b.maxY - a.maxY) * t + CGFloat(1 - Ease.bounce(drop)) * 300)
            c.update(dt, kitchen: slide >= 1 ? table.kitchen : nil, isCalm: isCalm)
        }
        if let c = coming { c.place(plan.coming.size, open: 0); c.node.position = CGPoint(x: plan.coming.midX, y: plan.coming.maxY + CGFloat(1 - Ease.bounce(arrival)) * 260); c.update(dt, kitchen: nil, isCalm: isCalm) }
        for i in gone.indices { gone[i].speed.dy -= CGFloat(dt) * 1500; let g = gone[i]; g.ticket.node.position.x += g.speed.dx * dt; g.ticket.node.position.y += g.speed.dy * dt; g.ticket.node.zRotation += g.spin * dt }
        for g in gone where g.ticket.node.position.y < -40 { g.ticket.node.removeFromParent() }
        gone.removeAll { $0.ticket.node.parent == nil }
        pegs[0].isHidden = current == nil; pegs[1].isHidden = current == nil; pegs[2].isHidden = coming == nil
    }
    func row(_ i: Int) -> CGPoint { current.map { node.convert($0.spot(i), from: $0.node) } ?? CGPoint(x: plan.ticket.midX, y: plan.ticket.midY) }
}
