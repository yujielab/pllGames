import CuvenCore
import SpriteKit

/// A burger that has hit the glass, seen from the front: a splash of its own sauce, what was in it sticks out all around, and the squashed bun on top.
enum SplatBurger {
    /// In the units of `Sprite.splatBurger`, middle = middle.
    static func node(_ layers: [Kitchen.Layer]) -> SKNode {
        let n = SKNode(), inside = Food.crates.filter { f in !f.isSauce && layers.contains { $0.food == f } }
        n.addChild(Sprite.splatStar[sauce(layers)].node())
        // few of them lie there twice, so that something looks out on every side
        let pieces = inside.count > 2 ? inside : inside + inside, first = 0.7
        for (i, f) in pieces.enumerated() {
            let a = first - Double(i) / Double(pieces.count) * 2 * .pi, p = f.falls[2].node(scale: 0.56, z: 0.1 + 0.01 * CGFloat(i))
            p.position = CGPoint(x: 66 * cos(a), y: 66 * sin(a)); p.zRotation = CGFloat(a) + 0.5; n.addChild(p)
        }
        n.addChild(Sprite.splatBun.node(z: 0.2)); return n
    }
    /// The trail it leaves when it slides down.
    static func trail(_ layers: [Kitchen.Layer]) -> Sprite { Sprite.splatTrail[sauce(layers)] }
    /// Ketchup, house sauce, mustard: the uppermost one squirts. Without any it is the gravy of the beef.
    private static func sauce(_ layers: [Kitchen.Layer]) -> Int { layers.last { $0.food.isSauce }.flatMap { [.ketchup, .house, .mustard].firstIndex(of: $0.food) } ?? 3 }
}
