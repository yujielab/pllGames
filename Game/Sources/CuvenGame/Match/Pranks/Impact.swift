import SpriteKit

/// The two hard pictures in which a blow lands, as in old cartoons: white rays on dark, then yellow ones on red, each for a twentieth of a second and
/// without fading. They lie over the bay and the planks and under everything the fingers need, so the black ink of the kitchen stays black.
final class Impact {
    let node = SKNode()
    private let ground = SKSpriteNode(color: Palette.foam, size: .zero), rays = Sprite.hitRays.node(z: 1), star = Sprite.hitStar.node(z: 2)
    private var age = 9.0, isCalm = false
    /// Seconds of one picture, and between two blows: that way it never flashes more than three times in a second.
    private static let picture = 0.05, pause = 1.0

    init() {
        ground.anchorPoint = .zero; node.isHidden = true
        for n in [ground, rays, star] { n.colorBlendFactor = 1; node.addChild(n) }
    }
    /// `p` = point of contact in window points. Calm: only the star, and longer.
    func hit(at p: CGPoint, _ w: Window, unit: CGFloat, calm: Bool) {
        guard age > Self.pause else { return }
        age = 0; isCalm = calm; ground.size = w.size; rays.position = p; star.position = p; star.setScale(unit * 1.45)
        rays.setScale(hypot(max(p.x, w.width - p.x), max(p.y, w.height - p.y)) / 700); show()
    }
    func update(_ dt: Double) { if age < 9 { age += dt; show() } }
    /// They were made for a window that is gone.
    func clear() { age = max(age, 2 * Self.picture); node.isHidden = true }
    private func show() {
        let isFirst = age < Self.picture - 0.001; node.isHidden = age >= 2 * Self.picture - 0.001; guard !node.isHidden else { return }
        ground.isHidden = isCalm; rays.isHidden = isCalm; rays.zRotation = isFirst ? 0 : .pi
        ground.color = isFirst ? Palette.hex(0x17203F) : Palette.coral; rays.color = isFirst ? Palette.foam : Palette.yellow; star.color = isFirst ? Palette.coral : Palette.foam
    }
}
