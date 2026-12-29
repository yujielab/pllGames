import CuvenCore
import SpriteKit

/// A card on two ropes that falls into the free sky when something important begins, swings and is pulled up again: a golden one for the golden order, one cut like a wave for the high tide.
final class SkySign {
    enum Look { case gold, tide }
    let node = SKNode()
    private final class Board {
        let node = SKNode(), rays: SKNode?, head: SKNode, picture: SKNode, size: CGFloat; var age = 0.0, hold: Double, swing = Spring(0, frequency: 0.9, damping: 0.16)
        init(_ h: Double, _ k: CGFloat, _ l: SKNode, _ p: SKNode, _ r: SKNode?) { hold = h; size = k; head = l; picture = p; rays = r }
    }
    private var boards: [Board] = [], plan: HudPlan?

    func layout(_ p: HudPlan) { plan = p; boards.forEach { $0.node.removeFromParent() }; boards = [] }
    /// `word` = a painted word, `text` = letters in its place when nobody has painted it. `note` = the small line below. `picture` is about 100 units high. `shines` = golden rays turn behind the card.
    func show(_ look: Look, word: Sprite? = nil, text: String = "", note: String, picture: SKNode, shines: Bool = false, hold: Double = 2) {
        guard let p = plan else { return }
        clear(); let s: Sprite = look == .gold ? .cardGold : .cardTide, k = min(p.isRegular ? 0.5 : 0.36, p.sky.width / 640), n = SKNode(), head = SKNode(), figure = SKNode(), color = look == .gold ? Palette.hex(0x74300A) : Palette.cream
        n.addChild(s.node(scale: k, z: 1)); func spot(_ name: String) -> Mark { s.mark(name) ?? Mark(0, 0, 0, 360) }
        let a = spot("word"), b = spot("note"), c = spot(look == .gold ? "burger" : "buoy")
        if let word { head.addChild(word.node(scale: k * min(1, a.width / word.width))) } else { head.addChild(Lettering(text, size: 74 * k, color: color, maxWidth: a.width * k).node) }
        let line = Lettering(note, size: max(p.isRegular ? 15 : 12, 44 * k), color: color, face: .hand, outline: look == .gold ? nil : (Palette.seaDeep, 1), maxWidth: b.width * k)
        for (l, m, z) in [(head, a, 3), (line.node, b, 2), (figure, c, 4)] as [(SKNode, Mark, CGFloat)] { l.position = CGPoint(x: m.x * k, y: m.y * k); l.zPosition = z; n.addChild(l) }; picture.setScale(k * picture.xScale); figure.addChild(picture)
        // as many pieces of rope as it needs up to the edge of the window
        for m in [spot("rope_left"), spot("rope_right")] { for i in 0 ... Int((p.window.height - y(p, k)) / (196 * k)) { n.addChild(Sprite.rope.node(at: CGPoint(x: m.x * k, y: (m.y + 196 * CGFloat(i + 1)) * k), scale: k, z: 0.5)) } }
        let rays: SKNode? = shines ? Sprite.rayBurst.node(scale: k * 0.62, z: -1) : nil; if let rays { n.addChild(rays) }
        let d = Board(hold, k, head, figure, rays); n.position = CGPoint(x: p.sky.midX, y: p.window.height + 200 * k); node.addChild(n); boards.append(d)
    }
    private func y(_ p: HudPlan, _ k: CGFloat) -> CGFloat { max(p.sky.minY + 118 * k, p.sky.maxY - 150 * k) }
    /// The sky is needed for something else: up with it.
    func clear() { for b in boards { b.hold = min(b.hold, b.age - Self.fall) } }
    private static let fall = 0.25

    func update(_ dt: Double, isCalm: Bool) {
        guard let p = plan, !boards.isEmpty else { return }
        for b in boards {
            let t = b.age; b.age += dt; let into = Ease.ramp(b.age, 0, Self.fall), out = Ease.ramp(b.age, b.hold + Self.fall, b.hold + Self.fall + 0.3), k = b.size, low = y(p, k), up = p.window.height - low + 200 * k
            if into >= 1, t < Self.fall { b.swing.value = 1; b.swing.velocity = -6 }; b.swing.step(dt)
            b.node.position = CGPoint(x: p.sky.midX, y: isCalm ? low : low + up * CGFloat(1 - into * into + max(-0.08, Ease.windUp(out, 1.6))) - 10 * k * CGFloat(into >= 1 ? sin(min(1, (b.age - Self.fall) / 0.16) * .pi) : 0)); b.node.alpha = isCalm ? CGFloat(min(into * 2, 1 - out)) : 1
            b.node.zRotation = isCalm ? 0 : CGFloat(into < 1 ? 0.1 : 0.1 * b.swing.value + 0.008 * sin(b.age * 2.4)); b.rays?.zRotation = isCalm ? 0 : -CGFloat(b.age * 0.17)
            // picture and word land on the card one after the other
            for (n, at) in [(b.picture, 0.08), (b.head, 0.2)] { let e = Ease.ramp(b.age, Self.fall + at, Self.fall + at + 0.2); n.isHidden = !isCalm && e <= 0; n.setScale(isCalm ? 1 : CGFloat(max(0.02, Ease.back(e, 3)))) }
            if out >= 1 { b.node.removeFromParent() }
        }
        boards.removeAll { $0.node.parent == nil }
    }
}
