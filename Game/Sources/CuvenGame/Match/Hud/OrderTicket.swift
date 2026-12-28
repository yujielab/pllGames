import CuvenCore
import SpriteKit

extension Food {
    /// Flat and easy to tell apart, for the order ticket.
    var mini: Sprite {
        switch self {
        case .lettuce: .miniLettuce
        case .tomato: .miniTomato
        case .onion: .miniOnion
        case .pickles: .miniPickles
        case .cheddar: .miniCheddar
        case .egg: .miniEgg
        case .ketchup: .miniKetchup
        case .house: .miniHouse
        case .mustard: .miniMustard
        case .patty: .miniPatty
        }
    }
}

/// One order on paper. Its rows are read from the bottom up, exactly like the burger on the board. The same ticket is small while it waits and grows when its turn comes.
/// Origin = middle of its upper edge, in points.
final class OrderTicket {
    let node = SKNode(), order: Order
    private(set) var isGold: Bool
    private let swing = SKNode(), paper: Slices, rows: [SKSpriteNode], marks: [SKSpriteNode], arrow = Sprite.arrow.node(z: 6)
    private(set) var size = CGSize.zero
    private var done = 0, wrong = false, time = Double.random(in: 0 ... 9), sway = Spring(0, frequency: 1.1, damping: 0.14), pointer = Spring(0, frequency: 3, damping: 0.55), blink = 0.0, missing: Int?

    init(_ o: Order, gold: Bool) {
        order = o; isGold = gold
        paper = gold ? Slices(Sprite("ticket_gold", 295, 447.5, 0.5, 0.495), base: CGSize(width: 236, height: 392), caps: 48, tall: true) : Slices(Sprite("ticket", 255, 411, 0.4765, 0.512), base: CGSize(width: 236, height: 392), caps: 40, tall: true)
        rows = ([.miniBunBottom] + o.layers.map(\.mini) + [.miniBunTop]).enumerated().map { $1.node(z: 1 + CGFloat($0) * 0.1) }
        marks = rows.map { _ in Sprite.tick.node(z: 5) }
        node.addChild(swing); swing.addChild(paper); rows.forEach { swing.addChild($0) }; marks.forEach { $0.isHidden = true; swing.addChild($0) }; swing.addChild(arrow)
    }
    /// Height of row `i` below the upper edge, 0 = lower bun.
    private(set) var heights: [CGFloat] = []
    private var row: CGFloat = 1, markX: CGFloat = 0

    /// `open` = 1 for the ticket I work on: there is room for ticks and arrow at the side.
    func place(_ s: CGSize, open: CGFloat) {
        size = s; let k = min(s.width / 236, 0.62); paper.setScale(k); paper.resize(width: s.width / k, height: s.height / k); paper.position = CGPoint(x: 0, y: -s.height / 2)
        let head = (isGold ? 0.1 : 0.05) * s.height + 6 * open, foot = 0.05 * s.height + 2, n = CGFloat(rows.count), step = (s.height - head - foot) / (n + 0.35)
        row = min(s.width * (0.7 - 0.09 * open) / 110, step / 24); markX = s.width * 0.36
        heights = rows.indices.map { -s.height + foot + step * (CGFloat($0) + 0.5) }
        for (i, r) in rows.enumerated() { r.setScale(row); r.position = CGPoint(x: s.width * (0.04 - 0.09 * open), y: heights[i] + (i == rows.count - 1 ? step * 0.14 : 0)) }
        for (i, m) in marks.enumerated() { m.position = CGPoint(x: markX, y: heights[i]); m.setScale(min(row * 0.95, step / 38)) }
        arrow.setScale(min(row * 0.95, step / 38)); arrow.isHidden = open < 0.99
    }
    func flutter(_ v: Double) { sway.velocity += v }
    func miss(_ i: Int) { missing = i; blink = 1.6 }

    func update(_ dt: Double, kitchen k: Kitchen?, isCalm: Bool) {
        time += dt; sway.step(dt); swing.zRotation = isCalm ? 0 : CGFloat(0.012 * sin(time * 1.4) + 0.05 * sway.value)
        blink = max(0, blink - dt); if blink == 0 { missing = nil }
        for (i, r) in rows.enumerated() { r.alpha = missing.map { i == $0 + 1 } == true && Int(blink * 5) % 2 == 1 ? 0.25 : 1 }
        guard let k, !heights.isEmpty else { return }
        let now = k.layers.isEmpty && k.done == 0 ? 0 : k.done, isWrong = k.layers.last?.isRight == false
        for (i, m) in marks.enumerated() {
            let on = i == 0 || i <= now, cross = isWrong && i == now + 1
            if (on || cross) != !m.isHidden || (cross ? Sprite.cross : .tick).name != m.name { m.name = (cross ? Sprite.cross : .tick).name; m.show(cross ? .cross : .tick); m.isHidden = !(on || cross); if !m.isHidden, !isCalm { let s = m.xScale; m.setScale(0.01); m.run(.pop(to: s, duration: 0.3)) } }
        }
        done = now; pointer.goal = Double(heights[min(rows.count - 1, now + 1)]); if pointer.value == 0 { pointer.jump(to: pointer.goal) }; pointer.step(dt)
        arrow.isHidden = isWrong || now >= order.size; arrow.position = CGPoint(x: markX + CGFloat(isCalm ? 0 : 2 * sin(time * 6)), y: CGFloat(pointer.value))
    }
    /// The middle of a row in the coordinates of the ticket.
    func spot(_ i: Int) -> CGPoint { heights.indices.contains(i) ? CGPoint(x: 0, y: heights[i]) : .zero }
}
