import CuvenCore
import SpriteKit

/// The small tray where finished patties wait, one on top of the other.
final class WarmTray {
    let node = SKNode()
    private let tray = Sprite.tray.node(), patties: [SKSpriteNode]
    private var bounce = Spring(0, frequency: 4, damping: 0.3), shown = 0

    init(room: Int) {
        patties = (0 ..< room).map { Sprite.layerPatty.node(at: CGPoint(x: 0, y: 2 + CGFloat($0) * 21), scale: 0.5, z: CGFloat($0) * 0.1 + 0.1) }
        node.addChild(tray); patties.forEach { node.addChild($0) }
    }
    func layout(_ p: KitchenPlan) { node.position = p.tray.at; node.setScale(p.tray.unit) }
    func shake() { bounce.velocity = 24 }
    func update(_ dt: Double, _ beef: [Kitchen.Beef]) {
        bounce.step(dt); node.zRotation = bounce.value * 0.05
        if beef.count != shown { shown = beef.count; bounce.velocity = 8 }
        for (i, n) in patties.enumerated() { n.isHidden = i >= beef.count; if i < beef.count { n.show(Food.patty.layer(beef[i].look)) } }
    }
}
