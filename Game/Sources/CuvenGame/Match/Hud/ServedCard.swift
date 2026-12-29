import CuvenCore
import SpriteKit

extension Kitchen.Mark {
    /// The crayon mark: a gold star with a tick, a green tick, a shaky orange one, a red cross. Four shapes, so that nobody needs the colours.
    var picture: Sprite { switch self { case .gold: .markGold; case .good: .markGood; case .flaw: .markFlaw; case .wrong: .markWrong } }
}

/// The slip of the burger that has just left: its points from 0 to 100, and what has cost the most of them, with the same mark as on the ticket. It comes with the bell and makes room as soon as the next layer hangs in the hook.
final class ServedCard {
    let node = SKNode()
    private var card: SKNode?, age = 0.0, end = 0.0, unit: CGFloat = 1
    private static let hold = 1.1

    /// `p` = the middle of the word of praise, `u` = points per unit there.
    func show(_ s: Kitchen.Served, at p: CGPoint, unit u: CGFloat) {
        clear(); unit = u; let isTop = s.grade == .superb, k: CGFloat = 0.62, n = SKNode()
        let number = Lettering("\(s.quality)", size: 54, color: isTop ? Palette.hex(0xC9760A) : s.grade == .good ? Palette.hex(0x2F8F3A) : s.grade == .fair ? Palette.navy : Palette.red, face: .digit), why = isTop ? nil : s.reason
        let art: CGFloat = why == nil ? (isTop ? 58 : 0) : 116, wide = number.width + art + (art == 0 ? 48 : 64), board = Slices.card(width: wide / k, height: 84 / k); board.setScale(k); n.addChild(board)
        number.node.zPosition = 1; number.node.position.x = -wide / 2 + 24 + number.width / 2; n.addChild(number.node)
        let x = wide / 2 - 20 - art / 2; if isTop { n.addChild(Sprite.markGold.node(at: CGPoint(x: x, y: 2), scale: 1, z: 2)) }
        if let why { let f = why.food.mini; n.addChild(f.node(at: CGPoint(x: x - 12, y: -8), scale: 0.78, z: 2)); n.addChild(why.mark.picture.node(at: CGPoint(x: x + 40, y: 16), scale: 0.72, z: 3)) }
        n.position = CGPoint(x: p.x + 66 * u, y: p.y - 138 * u); n.isHidden = true; node.addChild(n); card = n; age = 0; end = Self.hold
    }
    func clear() { card?.removeFromParent(); card = nil }

    /// `isBusy` = the next layer hangs in the hook.
    func update(_ dt: Double, isBusy: Bool, isCalm: Bool) {
        guard let c = card else { return }
        age += dt; if isBusy, age > 0.25 { end = min(end, age) }; let out = Ease.ramp(age, end, end + 0.12); c.isHidden = false; if out >= 1 { clear(); return }
        c.setScale(unit * CGFloat(isCalm ? 1 : max(0.02, Ease.back(Ease.ramp(age, 0, 0.2), 2.6) * (1 - Ease.into(out))))); c.alpha = isCalm ? CGFloat(min(age * 6, 1 - out)) : 1; c.zRotation = isCalm ? 0 : CGFloat(0.05 + 0.03 * sin(age * 7) * exp(-age * 2))
    }
}
