import CuvenCore
import SpriteKit

/// The yellow rope round a medallion, as far as it has been earned: it grows clockwise from the knot at the top, and only when the prank is ready the ring is closed. Origin = middle of the disc.
/// An arc without a mask: half a ring turns round the middle; while it is still on the right side, half of the dull ring hides what it has not reached yet, later the other bright half stays where it has been.
final class RopeRing {
    let node = SKNode()
    /// The rope that has not been earned yet is multiplied with this.
    static let dim = SKColor(red: 0.60, green: 0.56, blue: 0.60, alpha: 1)
    private let hand = RopeRing.half(.floatLit, isRight: true, z: 0.1), first = RopeRing.half(.floatLit, isRight: true, z: 0.2), cover = RopeRing.half(.float, isRight: false, z: 0.2), whole = Sprite.floatLit.node(z: 0.3), knot = Sprite.floatCap.node(z: 0.4)
    private var arc = Spring(0, frequency: 1.5, damping: 0.6), shine = 0.0
    /// The knot hides the beginning, and as long as something is missing there is a gap in front of it that nobody can overlook.
    private static let start = 0.19, end = 5.72, blink = 0.66

    init() { cover.color = Self.dim; cover.colorBlendFactor = 1; for n in [hand, first, cover, whole, knot] { node.addChild(n) } }
    /// One half of a ring: it turns round the middle of the disc.
    private static func half(_ s: Sprite, isRight: Bool, z: CGFloat) -> SKSpriteNode {
        let a = s.anchor.x, part = isRight ? 1 - a : a, n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: isRight ? a : 0, y: 0, width: part, height: 1), in: s.texture), size: CGSize(width: s.width * part, height: s.height))
        n.anchorPoint = CGPoint(x: isRight ? 0 : 1, y: s.anchor.y); n.zPosition = z; return n
    }
    /// The next prank begins, or this one has been full from the start.
    func restart(_ fill: Double) { arc.jump(to: fill); shine = 0 }
    func flash() { shine = Self.blink }

    func update(_ dt: Double, fill: Double, isFull: Bool, isShut: Bool, isCalm: Bool) {
        arc.goal = isFull ? 1 : min(0.99, fill); if isCalm { arc.jump(to: arc.goal) } else { arc.step(dt) }; shine = max(0, shine - dt)
        node.isHidden = isShut; guard !isShut else { return }
        let a = max(0, min(1, arc.value)), isClosed = isFull && a > 0.97, angle = a < 0.004 ? 0 : isFull ? 2 * .pi * a : Self.start + (Self.end - Self.start) * a, isOver = angle > .pi
        hand.isHidden = isClosed || angle <= 0; hand.zRotation = CGFloat(.pi - angle); first.isHidden = isClosed || !isOver; cover.isHidden = isClosed || isOver || angle <= 0
        whole.isHidden = !isClosed && shine <= 0; whole.alpha = isClosed ? 1 : isCalm ? 0.6 : CGFloat(0.5 + 0.4 * cos((Self.blink - shine) / Self.blink * 6 * .pi - .pi))
    }
}
