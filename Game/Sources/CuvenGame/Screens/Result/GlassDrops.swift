import SpriteKit

/// Water on the glass of the phone: drops hit it, hang there for a moment and run down in jerks. They never take a touch. Window points.
final class GlassDrops {
    private struct Drop {
        let sprite: SKSpriteNode, size: CGFloat, hang: Double, pace: Double, sway: Double
        var at: CGPoint, time: Double
    }
    let node = SKNode()
    var isCalm = false
    private var drops: [Drop] = []
    private static let picture = Sprite.countBubble
    /// Seconds from the hit until a drop is gone.
    private static let life = 1.9

    /// So many of them at once, the first one at `near`, the others spread over the whole glass, none on top of another.
    func hit(_ n: Int, in w: Window, near: CGPoint? = nil) {
        let k = max(0.8, min(1.7, min(w.width, w.height) / 400)), p = Self.picture; var taken = drops.map(\.at)
        for i in 0 ..< n {
            let free = (0 ..< 8).map { _ in CGPoint(x: .random(in: 0.06 ... 0.94) * w.width, y: .random(in: 0.34 ... 0.95) * w.height) }
            func gap(_ a: CGPoint) -> CGFloat { taken.map { hypot($0.x - a.x, $0.y - a.y) }.min() ?? 9999 }
            guard let at = i == 0 ? near ?? free.first : free.max(by: { gap($0) < gap($1) }) else { continue }
            let s = p.node(at: at); s.zPosition = CGFloat(i); s.isHidden = true; node.addChild(s); taken.append(at)
            drops.append(Drop(sprite: s, size: (i % 3 == 0 ? .random(in: 84 ... 110) : .random(in: 46 ... 72)) * k / p.width, hang: .random(in: 0.2 ... 0.55), pace: .random(in: 0.75 ... 1.25), sway: .random(in: 0 ... 6), at: at, time: -Double(i) * 0.02))
        }
    }
    /// All of them run off at once: the picture changes.
    func wipe() { for i in drops.indices { drops[i].time = max(drops[i].time, Self.life - 0.25) } }

    func step(_ dt: Double) {
        guard !drops.isEmpty else { return }
        for i in drops.indices {
            drops[i].time += dt; let d = drops[i], t = d.time; guard t >= 0 else { continue }
            // it bursts flat on the glass, draws itself together and hangs there; then it gets too heavy, runs, sticks, runs on
            let flat = isCalm ? 0 : exp(-t * 11) * cos(t * 30), run = max(0, t - d.hang), fall = isCalm ? 0 : run * run * 190 * d.pace * (0.72 + 0.28 * sin(run * 9 + d.sway)), long = min(0.7, run * 0.8), end = Ease.ramp(t, Self.life - 0.35, Self.life)
            let s = d.size * CGFloat(1 - 0.25 * min(1, run / 1.4))
            d.sprite.isHidden = false; d.sprite.position = CGPoint(x: d.at.x + CGFloat(sin(run * 5 + d.sway) * min(5, run * 9)), y: d.at.y - CGFloat(fall))
            d.sprite.xScale = s * CGFloat(1 + flat * 0.5 - long * 0.18); d.sprite.yScale = s * CGFloat(1 - flat * 0.35 + long * 0.35); d.sprite.alpha = CGFloat((1 - end) * min(1, t * 20) * 0.92)
        }
        for d in drops where d.time >= Self.life { d.sprite.removeFromParent() }; drops.removeAll { $0.time >= Self.life }
    }
}
