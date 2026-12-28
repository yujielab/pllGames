import CuvenCore
import SpriteKit

/// The brass porthole with the head of a cook, the sign of a player everywhere in the game. The head looks out a little over the ring.
/// Units: art units, origin = middle of the hole; the ring is 114 wide.
public final class Porthole {
    public let node = SKNode()
    private let face: SKSpriteNode
    private var chef: Chef, isHappy = false

    public init(_ c: Chef) {
        chef = c; face = c.looks.calm.node(z: 1)
        node.addChild(Sprite.portholeSea.node()); node.addChild(Sprite.porthole.node(z: 2)); node.addChild(face)
    }
    public func show(_ c: Chef) { guard c != chef else { return }; chef = c; face.show(picture); face.run(.squash()) }
    /// Laughs while the finger is on it.
    public func laugh(_ on: Bool) { guard on != isHappy else { return }; isHappy = on; face.show(picture); if on { face.run(.squash(1, amount: 0.12)) } }
    private var picture: Sprite { isHappy ? chef.looks.happy : chef.looks.calm }
}
