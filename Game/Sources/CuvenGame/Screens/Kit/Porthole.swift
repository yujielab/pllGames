import CuvenCore
import SpriteKit

/// The brass porthole with the head of a cook, the sign of a player everywhere in the game. The head looks out a little over the ring, always to the right.
/// Units: art units, origin = middle of the hole; the ring is 114 wide.
public final class Porthole {
    public let node = SKNode()
    private let face: SKSpriteNode, holder = SKNode(), ring = SKNode()
    private var head: Sprite, clock = Double.random(in: 0 ... 3)

    /// `isFlipped` = the picture of this head looks to the left.
    public init(_ s: Sprite, isFlipped: Bool = false) {
        head = s; face = s.node()
        node.addChild(ring); ring.addChild(Sprite.portholeSea.node()); ring.addChild(Sprite.porthole.node(z: 2)); ring.addChild(holder); holder.zPosition = 1; holder.xScale = isFlipped ? -1 : 1; holder.addChild(face)
    }
    public convenience init(_ c: Chef) { self.init(c.looks.calm, isFlipped: !c.looks.looksRight) }
    /// Another face or another head; it makes a small hop so that the change is seen.
    public func show(_ s: Sprite) { guard s != head else { return }; head = s; face.show(s); face.run(.squash(1, amount: 0.14), withKey: "hop") }
    /// The ring opens like an eye and the head pops up behind it.
    public func pop(after wait: Double = 0) {
        ring.setScale(0.001); ring.run(.sequence([.wait(forDuration: wait), .pop(duration: 0.34)]))
        face.setScale(0.001); face.run(.sequence([.wait(forDuration: wait + 0.16), .pop(duration: 0.4)]), withKey: "hop")
    }
    /// Breathes and nods a little, so that nobody in this game is ever a photograph.
    public func update(_ dt: Double, calm: Bool) { clock += dt; holder.zRotation = calm ? 0 : sin(clock * 1.7) * 0.035; holder.position.y = calm ? 0 : sin(clock * 2.6) * 1.4 }
}
