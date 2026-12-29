import CuvenCore
import SpriteKit

/// What the wave did not like comes back as it was served: the real layers of that burger between the two halves of its bun. For whoever throws it. Origin = its middle, as broad as the round burger in the air.
enum SpatBurger {
    static func pile(_ layers: [Kitchen.Layer]) -> SKNode {
        let t = Tower(), n = SKNode()
        for l in layers {
            let look = l.beef?.look, picture = l.food.isSauce ? l.food.line(max(0.1, l.amount)) ?? l.food.layer() : l.food.layer(look)
            t.put(Tower.Floor(picture, l.food, edge: l.food.edge, height: l.food.height(look), offset: l.offset))
        }
        t.put(Tower.Floor(.layerBunTop, nil, edge: .layerBunTopEdge, height: 92)); t.update(0, rock: 0, calm: true)
        t.node.position.y = -t.height / 2; n.addChild(t.node); return n
    }
}
