import SpriteKit

/// 还没齐！ on a small red board above the pegs, for a second, when I ring too early. The row that is missing jumps at the same time.
final class MissingSign {
    let node = SKNode()
    private var picture: SKNode?, age = 0.0
    private static let hold = 1.15

    func layout() { picture?.removeFromParent(); picture = nil }
    /// `width` = of the ticket below it, `p` = the middle of its upper edge.
    func show(_ s: Sprite, over p: CGPoint, width w: CGFloat) {
        picture?.removeFromParent(); let k = min(1.1 * w / s.width, 0.36), n = SKNode(); n.addChild(s.node(scale: k)); n.position = CGPoint(x: p.x, y: p.y + 16 + s.height * k / 2); n.isHidden = true; node.addChild(n); picture = n; age = 0
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let n = picture else { return }
        age += dt; let into = Ease.ramp(age, 0, 0.22), out = Ease.ramp(age, Self.hold, Self.hold + 0.16); n.isHidden = false; if out >= 1 { layout(); return }
        if isCalm { n.alpha = CGFloat(min(into, 1 - out)); return }
        n.setScale(CGFloat(max(0.02, Ease.back(into, 2.6) - Ease.into(out)))); n.zRotation = CGFloat(0.09 * sin(age * 34) * exp(-age * 5))
    }
}
