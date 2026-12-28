import CuvenCore
import SpriteKit

/// The ship's bell above the crates: swings when it is struck, glows when the burger is complete.
final class BellView {
    let node = SKNode()
    private let bell = Sprite.bell.node(z: 2), arm = Sprite.bellArm.node(z: 1), rings = Sprite.bellRing[0].node(), glow = Sprite.starHit.node(at: CGPoint(x: 0, y: -62))
    private var swing = Spring(0, frequency: 1.9, damping: 0.09), light = Spring(0, frequency: 2, damping: 0.8), time = 0.0, rung = 9.0

    init() { for n in [glow, rings, arm, bell] { node.addChild(n) }; rings.isHidden = true }
    func layout(_ p: KitchenPlan) { node.position = p.bell.at; node.xScale = p.bell.unit * p.side; node.yScale = p.bell.unit }
    func ring() { swing.velocity = -4.6; rung = 0 }
    func refuse() { swing.velocity = -1.4 }
    func update(_ dt: Double, isReady: Bool) {
        time += dt; rung += dt; swing.step(dt); light.goal = isReady ? 1 : 0; light.step(dt)
        bell.zRotation = swing.value; rings.isHidden = rung > 0.3; rings.show(Sprite.bellRing[min(2, Int(rung * 10))])
        glow.isHidden = light.value < 0.02; glow.alpha = light.value; glow.setScale(1.5 + 0.1 * sin(time * 7)); glow.zRotation = time * 0.4
    }
}
