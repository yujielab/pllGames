import CuvenCore
import SpriteKit

/// Six crates and three bottles. A crate gives way under the finger and its food jumps; it stays pressed until the finger lets go.
final class Larder {
    let node = SKNode()
    private struct Item { let node: SKSpriteNode, calm: Sprite, hit: Sprite; var press = Spring(0, frequency: 5, damping: 0.35), isDown = false, age = 9.0, unit: CGFloat = 1 }
    private var items: [Food: Item] = [:]
    private let shelf = Sprite.shelf.node(z: 9), back = Sprite.shelfBack.node(z: 7)

    init() {
        for (i, f) in Food.crates.enumerated() {
            let (a, b) = f.crate, n = a.node(z: CGFloat(i / 3) * 3 + (i > 5 ? 2 : 0)); node.addChild(n); items[f] = Item(node: n, calm: a, hit: b)
        }
        node.addChild(back); node.addChild(shelf)
    }
    func layout(_ p: KitchenPlan) {
        for (i, f) in Food.crates.enumerated() { items[f]?.node.position = p.crates[i].at; items[f]?.unit = p.crates[i].unit }
        shelf.position = p.shelf.at; shelf.setScale(p.shelf.unit); back.position = CGPoint(x: p.shelf.at.x, y: p.shelf.at.y + 2); back.setScale(p.shelf.unit)
    }
    /// Where the food leaves the crate, window points.
    func mouth(_ f: Food) -> CGPoint { items[f].map { CGPoint(x: $0.node.position.x, y: $0.node.position.y + 80 * $0.unit) } ?? .zero }
    func press(_ f: Food, _ on: Bool) { items[f]?.isDown = on; if on { items[f]?.age = 0; items[f]?.press.velocity = 30 } }
    func shake(_ f: Food) { items[f]?.press.velocity = 14 }
    func update(_ dt: Double) {
        for f in Food.crates {
            guard var i = items[f] else { continue }
            i.age += dt; i.press.goal = i.isDown ? 1 : 0; i.press.step(dt); i.node.show(i.age < 0.14 ? i.hit : i.calm)
            i.node.yScale = i.unit * (1 - 0.1 * i.press.value); i.node.xScale = i.unit * (1 + 0.06 * i.press.value); items[f] = i
        }
    }
}

extension Food {
    /// Crate or bottle: at rest, and in the moment it is hit.
    fileprivate var crate: (Sprite, Sprite) {
        switch self {
        case .lettuce: (.crateLettuce, .crateLettuceOn)
        case .tomato: (.crateTomato, .crateTomatoOn)
        case .onion: (.crateOnion, .crateOnionOn)
        case .pickles: (.cratePickles, .cratePicklesOn)
        case .cheddar: (.crateCheddar, .crateCheddarOn)
        case .egg, .patty: (.crateEgg, .crateEggOn)
        case .ketchup: (.bottleKetchup, .bottleKetchupOn)
        case .house: (.bottleHouse, .bottleHouseOn)
        case .mustard: (.bottleMustard, .bottleMustardOn)
        }
    }
}
