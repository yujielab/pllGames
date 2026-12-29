import CuvenCore
import SpriteKit

/// The points of the burger that has just left: a number from 0 to 100 and a small picture of what has cost the most. It pops up beside the word of praise and is gone a second later.
final class ServedCard {
    let node = SKNode()
    private var card: SKNode?, age = 0.0, wait = 0.0, unit: CGFloat = 1

    /// What has cost the most points, nil when there is hardly anything to say.
    private static func cost(_ s: Kitchen.Served) -> Sprite? {
        let most = max(s.doneness, s.neatness, s.mistakes); guard most >= 3 else { return nil }
        return s.mistakes == most ? .costWrong : s.neatness == most ? .costCrooked : s.layers.contains { $0.beef?.look == .dark } ? .costDark : .costPale
    }
    /// `p` = the middle of the word of praise, `u` = points per unit there. It appears `after` seconds, when the word is there.
    func show(_ s: Kitchen.Served, at p: CGPoint, unit u: CGFloat, after: Double) {
        card?.removeFromParent(); unit = u; let isTop = s.quality >= 90, picture = isTop ? .iconStar : Self.cost(s)
        let number = Lettering("\(s.quality)", size: 50, color: isTop ? Palette.hex(0xC9760A) : s.quality >= 75 ? Palette.leaf : s.quality >= 50 ? Palette.navy : Palette.red, face: .digit), n = SKNode(), k: CGFloat = 0.6
        let art: CGFloat = isTop ? 56 : picture == nil ? 0 : 86, wide = number.width + art + (art == 0 ? 44 : 64), board = Slices.card(width: wide / k, height: 78 / k); board.setScale(k); n.addChild(board)
        number.node.zPosition = 1; number.node.position.x = -wide / 2 + 22 + number.width / 2; n.addChild(number.node)
        if let c = picture { n.addChild(c.node(at: CGPoint(x: wide / 2 - 20 - art / 2, y: 2), scale: isTop ? 0.8 : 0.84, z: 2)) }
        n.position = CGPoint(x: p.x + 62 * u, y: p.y - 134 * u); n.isHidden = true; node.addChild(n); card = n; age = 0; wait = after
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let c = card else { return }
        age += dt; let t = age - wait, out = Ease.ramp(t, 1.05, 1.25); c.isHidden = t < 0; guard t >= 0 else { return }
        c.setScale(unit * CGFloat(isCalm ? 1 : Ease.back(Ease.ramp(t, 0, 0.26), 2.6) * (1 - Ease.into(out)))); c.alpha = isCalm ? CGFloat(min(t * 6, 1 - out)) : 1; c.zRotation = isCalm ? 0 : CGFloat(0.05 + 0.03 * sin(t * 7) * exp(-t * 2))
        if out >= 1 { c.removeFromParent(); card = nil }
    }
}
