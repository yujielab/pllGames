import CuvenCore
import SpriteKit

/// The ink on the glass: five blots over griddle, board and crates, never over the bar, the clock, the bell and the menu.
/// Each one goes through four stages of being wiped, only where a finger rubs. What nobody rubs dries and crumbles.
final class Blots {
    private final class Blot {
        let node: SKSpriteNode, frames: [Sprite]
        var place = CGPoint.zero, size: CGFloat = 1
        /// How much is still on the glass, seconds since it hit, and seconds since it came off.
        var left = 1.0, age = -1.0, gone = -1.0
        /// Smears along with the finger and springs back.
        var push = CGVector.zero, bounce = 0.0
        init(_ f: [Sprite]) { frames = f; node = f[0].node(); node.isHidden = true }
        var stage: Int { min(3, Int((1 - left) * 4)) }
    }
    let node = SKNode()
    private let s: Scenery, blots: [Blot]
    private var isWet = false, age = 0.0, wipes = 0, sinceWipe = 1.0
    /// When the first blot is dry, and the time until the next one is.
    private var end: Double, step = 0.14
    /// Middle of each blot as parts of the kitchen, and its size in relation to the height of the window.
    private static let spots: [(x: CGFloat, y: CGFloat, size: CGFloat)] = [(0.14, 0.7, 0.44), (0.32, 0.3, 0.38), (0.53, 0.6, 0.46), (0.74, 0.22, 0.4), (0.9, 0.55, 0.42)]

    init(_ s: Scenery) {
        self.s = s; end = Double(s.table.kitchen.rules.pranks.ink.stays) / 1000 - 1; blots = Self.spots.indices.map { Blot([Sprite.inkA, Sprite.inkB, Sprite.inkC][$0 % 3]) }
        blots.forEach { node.addChild($0.node) }; node.zPosition = 10; layout()
    }
    var points: [CGPoint] { blots.map(\.place) }
    var isEmpty: Bool { isWet && blots.allSatisfy { $0.gone >= 0 && $0.node.isHidden } }

    func layout() {
        let w = s.table.window, l = s.table.layout, top = s.edge, bottom = w.safe.bottom, wide = w.width - w.safe.left - w.safe.right, roof = w.height - CGFloat(l.clock.maxY) - 6
        for (i, b) in blots.enumerated() {
            let q = Self.spots[i]; b.size = q.size * w.height / 400
            b.place = CGPoint(x: w.safe.left + (l.isMirrored ? 1 - q.x : q.x) * wide, y: bottom + (1 - q.y) * (top - bottom))
            // slides out from under the bell
            let half = b.frames[0].width * b.size * 0.46, high = b.frames[0].height * b.size * 0.46, underBell = w.height - CGFloat(l.bell.maxY)
            if b.place.x + half > CGFloat(l.bell.x), b.place.x - half < CGFloat(l.bell.maxX) { b.place.y = min(b.place.y, underBell - high) }
            b.place.y = min(b.place.y, roof - high)
        }
    }
    func splat() { guard !isWet else { return }; isWet = true; for (i, b) in blots.enumerated() { b.age = -Double(i) * 0.03 } }
    /// The rest dries now, blot after blot.
    func dry() { if age < end { end = age; step = 0.06 } }
    /// Everything has been rubbed off.
    func clear() {
        guard isWet else { return }
        for b in blots where b.gone < 0 { b.left = 0; b.gone = 0 }
        s.play("ink_clear"); s.table.services.feel(.success)
    }

    /// The finger has moved from a to c. Every blot under it loses as much as the way was long.
    func rub(from a: CGPoint, to c: CGPoint) -> CGFloat {
        let rules = s.table.kitchen.rules.pranks.ink, need = CGFloat(rules.wipe) / 1000 * s.table.window.height / CGFloat(blots.count), way = hypot(c.x - a.x, c.y - a.y)
        guard isWet, way > 0, need > 0 else { return 0 }
        var wiped: CGFloat = 0
        for b in blots where b.gone < 0 && b.age > 0 {
            let half = b.frames[0].width * b.size * 0.46, mid = CGPoint(x: (a.x + c.x) / 2, y: (a.y + c.y) / 2)
            guard hypot(mid.x - b.place.x, mid.y - b.place.y) < half else { continue }
            let before = b.stage, d = min(CGFloat(b.left) * need, way); b.left -= Double(d / need); wiped += d
            if !s.isCalm { b.push.dx = max(-14, min(14, b.push.dx + (c.x - a.x) * 0.22)); b.push.dy = max(-14, min(14, b.push.dy + (c.y - a.y) * 0.22)) }
            if b.left < 0.001 { b.left = 0; b.gone = 0; s.fx.burst(.gleam, at: b.place, inFront: true) }
            guard b.stage != before || b.gone == 0 else { continue }
            b.bounce = 1; s.fx.burst(.ink, at: c, power: 0.45, inFront: true)
            if sinceWipe > 0.09 { sinceWipe = 0; s.play("ink_wipe_\(wipes % 3)", x: b.place.x, rate: 0.94 + 0.12 * Double(wipes % 5) / 4); wipes += 1; s.table.services.feel(.soft) }
        }
        return wiped
    }

    func update(_ dt: Double) {
        guard isWet else { return }
        age += dt; sinceWipe += dt
        for (i, b) in blots.enumerated() {
            let was = b.age, keep = CGFloat(exp(-dt * 11)); b.age += dt; b.bounce *= exp(-dt * 9); b.push.dx *= keep; b.push.dy *= keep; if b.gone >= 0 { b.gone += dt }
            if was <= 0, b.age > 0 { s.fx.burst(.ink, at: b.place, power: 0.9) }
            if b.gone < 0, age > end + Double(i) * step { b.gone = 0; s.fx.burst(.flakes, at: b.place, power: 1.6, inFront: true); if i == 0 { s.play("ink_clear", volume: 0.5) } }
            b.node.isHidden = b.age <= 0 || b.gone > 0.3; guard !b.node.isHidden else { continue }
            // hits the glass with a jump, then a slow run downwards; a rubbed blot trembles
            let hit = Ease.clamp(b.age / 0.2), pop = s.isCalm ? 1 : Ease.back(hit, 2.6), run = 1 + 0.06 * Ease.ramp(b.age, 0.2, 5), k = 0.07 * b.bounce * s.swing
            b.node.show(b.frames[b.gone >= 0 ? 3 : b.stage]); b.node.position = CGPoint(x: b.place.x + b.push.dx, y: b.place.y + b.push.dy)
            b.node.xScale = b.size * CGFloat(pop * (1 + k)); b.node.yScale = b.size * CGFloat(pop * run * (1 - k))
            b.node.alpha = CGFloat((1 - Ease.ramp(b.gone, 0, 0.3)) * (s.isCalm ? hit : 1))
        }
    }
}
