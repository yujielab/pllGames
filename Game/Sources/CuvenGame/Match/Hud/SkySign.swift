import CuvenCore
import SpriteKit

/// A painted board that swings down from the awning when something important begins, and is pulled up again. It hangs in the free sky beside the rival's shop.
final class SkySign {
    enum Look { case gold, tide, coral }
    let node = SKNode()
    private final class Board { let node = SKNode(); var age = 0.0, hold: Double, swing = Spring(0, frequency: 0.8, damping: 0.14); init(_ h: Double) { hold = h } }
    private var boards: [Board] = [], plan: HudPlan?

    func layout(_ p: HudPlan) { plan = p; boards.forEach { $0.node.removeFromParent() }; boards = [] }
    /// The words up to the exclamation mark are painted large, the rest small below them. `picture` stands in front of both, about 80 units high.
    func show(_ text: String, _ look: Look, picture: SKNode? = nil, hold: Double = 2) {
        guard let p = plan else { return }
        clear(); let k: CGFloat = p.isRegular ? 0.62 : 0.46, isGold = look == .gold, space: CGFloat = picture == nil ? 0 : 80 * k, most = p.sky.width - 56 * k - space, b = Board(hold), color = isGold ? Palette.navy : Palette.foam, edge: (SKColor, CGFloat)? = isGold ? nil : (Palette.ink, 2.5)
        let cut = text.firstIndex { $0 == "！" || $0 == "!" }.map { text.index(after: $0) } ?? text.endIndex, more = text[cut...].trimmingPrefix(" ")
        let head = Lettering(String(text[..<cut]), size: p.isRegular ? 25 : 18, color: color, outline: edge, maxWidth: most), rest = Lettering(String(more), size: p.isRegular ? 17 : 13, color: isGold ? Palette.hex(0xB4420E) : Palette.hex(0xFFE9A8), outline: edge, maxWidth: most)
        let wide = max(head.width, rest.width) + space + 62 * k, s = Slices.sign(isGold ? .signCream : look == .tide ? .signSea : .signCoral, width: wide / k), rope = Sprite.rope; s.setScale(k); s.zPosition = 1; b.node.addChild(s)
        for x in [-1, 1] as [CGFloat] { for i in 0 ..< 3 { b.node.addChild(rope.node(at: CGPoint(x: x * wide * 0.38, y: (50 + 198 * CGFloat(i + 1)) * k), scale: k)) } }
        for (l, y) in [(head, more.isEmpty ? 4 : 22), (rest, -24)] as [(Lettering, CGFloat)] { l.node.zPosition = 2; l.node.position = CGPoint(x: space / 2, y: y * k); b.node.addChild(l.node) }
        if let n = picture { n.zPosition = 3; n.setScale(n.xScale * k); n.position = CGPoint(x: -wide / 2 + 28 * k + space / 2, y: 4 * k); b.node.addChild(n) }
        node.addChild(b.node); boards.append(b); b.node.position = CGPoint(x: p.sky.midX, y: p.window.height + 90)
    }
    /// The sky is needed for something else: up with it.
    func clear() { for b in boards { b.hold = min(b.hold, b.age - 0.45) } }

    func update(_ dt: Double, isCalm: Bool) {
        guard let p = plan, !boards.isEmpty else { return }
        for b in boards {
            b.age += dt; let into = Ease.ramp(b.age, 0, 0.45), out = Ease.ramp(b.age, b.hold + 0.45, b.hold + 0.75), y = p.sky.maxY - (p.isRegular ? 46 : 31), up = p.window.height - y + 90
            if into < 1, b.age + dt >= 0.45 { b.swing.velocity += 7 }; b.swing.step(dt)
            b.node.position = CGPoint(x: p.sky.midX, y: isCalm ? y : y + up * CGFloat(1 - Ease.back(into, 1.4) + max(-0.08, Ease.windUp(out, 1.6)))); b.node.alpha = isCalm ? CGFloat(min(into * 2, 1 - out)) : 1; b.node.zRotation = isCalm ? 0 : CGFloat(0.035 * b.swing.value)
            if out >= 1 { b.node.removeFromParent() }
        }
        boards.removeAll { $0.node.parent == nil }
    }
}
