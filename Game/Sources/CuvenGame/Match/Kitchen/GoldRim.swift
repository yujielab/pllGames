import SpriteKit

/// A rim of gold round something that could not have been done better: it jumps out from behind it and is gone after half a second.
final class GoldRim {
    private let node = Sprite.flagStarOn.node()
    private var age = 9.0, shape = Sprite.flagStarOn
    /// How far it looks out, in units of the picture, and how long.
    private static let wide = 17.0, long = 0.5
    init() { node.color = Palette.hex(0xFFDB4D); node.colorBlendFactor = 1; node.zPosition = -0.02; node.isHidden = true }

    /// `shape` = the picture that `thing` shows right now.
    func flash(round thing: SKNode, shape s: Sprite) {
        guard let s = s.cast else { return }
        if node.parent !== thing { node.removeFromParent(); thing.addChild(node) }
        node.show(s); shape = s; age = 0
    }
    func update(_ dt: Double, _ calm: Bool) {
        guard age < Self.long else { node.isHidden = true; return }
        let t = age / Self.long; age += dt; node.isHidden = false; node.alpha = min(1, t * 12) * (1 - Ease.ramp(t, 0.6, 1))
        // equally wide on all sides: it grows round the middle of the picture, not round its foot
        let k = 2 * Self.wide * (calm ? 1 : Ease.back(min(1, t * 3), 2.4)), w = Double(shape.width), h = Double(shape.height)
        node.xScale = 1 + k / w; node.yScale = 1 + k / h; node.position = CGPoint(x: (Double(shape.anchor.x) - 0.5) * k, y: (Double(shape.anchor.y) - 0.5) * k)
    }
}
