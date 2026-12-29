import CuvenCore
import SpriteKit

/// The brass porthole with the head of a cook, the sign of a player everywhere in the game. The head looks out a little over the ring, always to the right.
/// Units: art units, origin = middle of the hole; the ring is 114 wide.
public final class Porthole {
    public static let width: CGFloat = 114
    public let node = SKNode()
    private let face: SKSpriteNode, holder = SKNode(), ring = SKNode()
    private var head: Sprite, lids: Sprite?, clock = Double.random(in: 0 ... 3), untilBlink = Double.random(in: 1 ... 2.6), blink = 0.0

    /// `lids` = the same head with its eyes shut. `isFlipped` = the picture of this head looks to the left.
    /// `bursts` = the head is too big for the hole: crest and beak lie over the ring, and the picture itself ends at the glass.
    public init(_ s: Sprite, lids l: Sprite? = nil, isFlipped: Bool = false, bursts: Bool = false) {
        head = s; lids = l; face = s.node()
        node.addChild(ring); ring.addChild(Sprite.portholeSea.node()); ring.addChild(Sprite.porthole.node(z: 2)); ring.addChild(holder); holder.zPosition = bursts ? 3 : 1; holder.xScale = isFlipped ? -1 : 1; holder.addChild(face)
    }
    public convenience init(_ c: Chef) { self.init(c.looks.calm, lids: c.shutEyes, isFlipped: !c.looks.looksRight) }
    /// Another face or another head; it makes a small hop so that the change is seen.
    public func show(_ s: Sprite, lids l: Sprite? = nil) { guard s != head else { return }; head = s; lids = l; blink = 0; face.show(s); face.run(.squash(1, amount: 0.14), withKey: "hop") }
    /// The ring opens like an eye and the head pops up behind it.
    public func pop(after wait: Double = 0) {
        ring.setScale(0.001); ring.run(.sequence([.wait(forDuration: wait), .pop(duration: 0.34)]))
        face.setScale(0.001); face.position.y = -34
        face.run(.sequence([.wait(forDuration: wait + 0.16), .group([.pop(duration: 0.4), SKAction.moveTo(y: 0, duration: 0.4) { Ease.back($0, 2.6) }])]), withKey: "hop")
    }
    /// Breathes, nods and blinks, so that nobody in this game is ever a photograph.
    public func update(_ dt: Double, calm: Bool) {
        clock += dt; holder.zRotation = calm ? 0 : sin(clock * 1.7) * 0.035; holder.position.y = calm ? 0 : sin(clock * 2.6) * 1.4
        guard let lids else { return }
        untilBlink -= dt; if untilBlink <= 0 { untilBlink = Int.random(in: 0 ..< 5) == 0 ? 0.26 : .random(in: 1.8 ... 4.6); blink = 0.11 }     // now and then twice
        let was = blink > 0; blink -= dt; if blink > 0 { face.show(lids) } else if was { face.show(head) }
    }
}

private extension Chef {
    var shutEyes: Sprite { switch self { case .cuven: .cuvenFaceCalmBlink; case .keel: .keelFaceCalmBlink; case .granny: .grannyFaceCalmBlink; case .cook: .cookFaceCalmBlink } }
}
