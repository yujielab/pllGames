import CuvenCore
import SpriteKit

/// The ink on the glass. Five blots over griddle, board and crates; never over the bar, the clock, the bell and the menu.
/// Each one goes through four stages of being wiped, only where a finger rubs.
final class Blots {
    private final class Blot { let node: SKSpriteNode, frames: [Sprite]; var place = CGPoint.zero, size: CGFloat = 1, left = 1.0, age = -1.0, bounce = 0.0, gone = -1.0; init(_ f: [Sprite]) { frames = f; node = f[0].node(); node.isHidden = true } }
    let node = SKNode()
    private let s: Scenery, blots: [Blot]
    private var isWet = false, age = 0.0, isCleared = false, wipes = 0
    /// Middle of each blot as parts of the kitchen, and its width in parts of the window's height.
    static let spots: [(x: CGFloat, y: CGFloat, size: CGFloat)] = [(0.14, 0.7, 0.44), (0.32, 0.3, 0.38), (0.53, 0.6, 0.46), (0.74, 0.22, 0.4), (0.9, 0.55, 0.42)]
    var places: [CGFloat] { Self.spots.map(\.size) }
    var points: [CGPoint] { blots.map(\.place) }
    var isEmpty: Bool { isWet && blots.allSatisfy { $0.node.isHidden } }

    init(_ s: Scenery) {
        self.s = s; blots = Self.spots.indices.map { Blot([Sprite.inkA, Sprite.inkB, Sprite.inkC][$0 % 3]) }
        blots.forEach { node.addChild($0.node) }; node.zPosition = 10; layout()
    }
    func layout() {
        let w = s.table.window, top = s.edge, bottom = w.safe.bottom, wide = w.width - w.safe.left - w.safe.right, bell = s.table.layout.bell
        for (i, b) in blots.enumerated() {
            let q = Self.spots[i]; b.size = q.size * w.height / 400
            b.place = CGPoint(x: w.safe.left + (s.table.layout.isMirrored ? 1 - q.x : q.x) * wide, y: bottom + (1 - q.y) * (top - bottom))
            // slides out from under the bell
            let half = b.frames[0].size.width * b.size * 0.42, high = b.frames[0].size.height * b.size * 0.42, floor = w.height - CGFloat(bell.maxY)
            if b.place.x + half > CGFloat(bell.x), b.place.x - half < CGFloat(bell.maxX), b.place.y + high > floor { b.place.y = floor - high }
            b.node.position = b.place
        }
    }
    func splat() { guard !isWet else { return }; isWet = true; for (i, b) in blots.enumerated() { b.age = -Double(i) * 0.03 } }
    /// Everything that is left goes at once.
    func clear() { guard !isCleared else { return }; isCleared = true; for b in blots where b.gone < 0 { b.gone = 0 }; s.play("ink_clear") }

    func rub(from a: CGPoint, to c: CGPoint) -> CGFloat {
        guard isWet else { return 0 }
        let rules = s.table.kitchen.rules.pranks.ink, need = CGFloat(rules.wipe) / 1000 * s.table.window.height / CGFloat(blots.count), way = hypot(c.x - a.x, c.y - a.y)
        guard way > 0, need > 0 else { return 0 }
        var wiped: CGFloat = 0
        for b in blots where b.gone < 0 && b.age > 0 {
            let half = b.frames[0].size.width * b.size * 0.46, mid = CGPoint(x: (a.x + c.x) / 2, y: (a.y + c.y) / 2)
            guard hypot(mid.x - b.place.x, mid.y - b.place.y) < half else { continue }
            let before = stage(b), d = min(CGFloat(b.left) * need, way); b.left -= Double(d / need); wiped += d
            if b.left < 0.001 { b.gone = 0 }
            if stage(b) != before || b.gone == 0 { b.bounce = 1; s.play("ink_wipe_\(wipes % 3)", x: b.place.x); wipes += 1; s.fx.burst(.ink, at: c, power: 0.4, inFront: true) }
        }
        return wiped
    }
    private func stage(_ b: Blot) -> Int { min(3, Int((1 - b.left) * 4)) }

    func update(_ dt: Double) {
        guard isWet else { return }
        age += dt; let dry = Double(s.table.kitchen.rules.pranks.ink.stays) / 1000
        for (i, b) in blots.enumerated() {
            let was = b.age; b.age += dt; b.bounce *= exp(-dt * 9); if b.gone >= 0 { b.gone += dt }
            if was <= 0, b.age > 0 { s.fx.burst(.ink, at: b.place, power: 0.9) }
            if age > dry + Double(i) * 0.12, b.gone < 0 { b.gone = 0 }
            b.node.isHidden = b.age <= 0 || b.gone > 0.3
            let pop = Ease.back(Ease.clamp(b.age / 0.2), 2.6), drip = 1 + 0.05 * Ease.ramp(b.age, 0.2, 5)
            b.node.show(b.frames[b.gone >= 0 ? 3 : stage(b)]); b.node.xScale = b.size * CGFloat(pop * (1 + 0.06 * b.bounce)); b.node.yScale = b.size * CGFloat(pop * drip * (1 - 0.06 * b.bounce)); b.node.alpha = CGFloat(1 - Ease.ramp(b.gone, 0, 0.3))
        }
    }
}
