import SpriteKit

/// 还没齐！ on a small red board above the pegs, for a second, when I ring too early. The row that is missing jumps at the same time.
/// Half of it would say the opposite: it stays away where my cook's words hang already, the row and the note at the bell say it as well.
final class MissingSign {
    let node = SKNode()
    private var picture: SKNode?, age = 0.0
    private static let hold = 1.15
    var isUp: Bool { picture != nil }

    func layout() { picture?.removeFromParent(); picture = nil }
    /// `width` = of the ticket below it, `p` = the middle of its upper edge, `words` = what my cook is saying.
    func show(_ s: Sprite, over p: CGPoint, width w: CGFloat, words: CGRect?) {
        layout(); let k = min(1.1 * w / s.width, 0.36), n = SKNode()
        if let r = words, r.insetBy(dx: -6, dy: -6).intersects(CGRect(x: p.x - s.width * k / 2, y: p.y + 16, width: s.width * k, height: s.height * k)) { return }
        n.addChild(s.node(scale: k)); n.position = CGPoint(x: p.x, y: p.y + 16 + s.height * k / 2); n.isHidden = true; node.addChild(n); picture = n; age = 0
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let n = picture else { return }
        age += dt; let into = Ease.ramp(age, 0, 0.22), out = Ease.ramp(age, Self.hold, Self.hold + 0.16); n.isHidden = false; if out >= 1 { layout(); return }
        if isCalm { n.alpha = CGFloat(min(into, 1 - out)); return }
        n.setScale(CGFloat(max(0.02, Ease.back(into, 2.6) - Ease.into(out)))); n.zRotation = CGFloat(0.09 * sin(age * 34) * exp(-age * 5))
    }
}
