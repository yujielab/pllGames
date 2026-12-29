import SpriteKit

/// Paper, rope and floats that have come off: they fly in an arc, spin, and are taken away when they have left the window.
final class LooseThings {
    let node = SKNode()
    private struct Thing { let node: SKNode; var speed: CGVector, spin: CGFloat, fall: CGFloat, age = 0.0 }
    private var things: [Thing] = []

    /// `n` keeps its place, scale and turn; its place counts in the coordinates of this layer. Speeds in points per second.
    func add(_ n: SKNode, speed v: CGVector, spin s: CGFloat, fall f: CGFloat) {
        if n.parent !== node { n.removeFromParent(); node.addChild(n) }
        things.append(Thing(node: n, speed: v, spin: s, fall: f))
    }
    /// Another window: whatever is still in the air is gone.
    func clear() { for t in things { t.node.removeFromParent() }; things = [] }
    func update(_ dt: Double, window w: Window, isCalm: Bool) {
        guard !things.isEmpty else { return }
        let room = CGRect(x: -160, y: -160, width: w.width + 320, height: w.height + 420)
        for i in things.indices {
            things[i].age += dt; let t = things[i]
            if isCalm { t.node.alpha = CGFloat(max(0, 1 - t.age / 0.3)); continue }
            things[i].speed.dy -= t.fall * dt; t.node.position.x += t.speed.dx * dt; t.node.position.y += things[i].speed.dy * dt; t.node.zRotation += t.spin * dt
        }
        for t in things where t.age > 2.5 || !room.contains(t.node.position) || (isCalm && t.age > 0.3) { t.node.removeFromParent() }
        things.removeAll { $0.node.parent == nil }
    }
}
