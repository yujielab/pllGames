import CuvenCore
import SpriteKit

/// The iron with its fire and four places.
final class GriddleView {
    let node = SKNode()
    /// Middles of the four places on the iron, art units.
    static let places = [CGPoint(x: -128, y: 77), CGPoint(x: 112, y: 79), CGPoint(x: -128, y: -91), CGPoint(x: 114, y: -97)]
    let spots: [GriddleSpot]
    private let iron = Sprite.griddle.node(), fire = Sprite.fire[0].node(z: 0.1)
    private var time = 0.0

    init() {
        spots = Self.places.indices.map { GriddleSpot(seed: Double($0) * 0.37) }
        node.addChild(iron); node.addChild(fire)
        for (i, s) in spots.enumerated() { s.node.position = Self.places[i]; s.node.zPosition = CGFloat(i / 2) * 4 + 1; node.addChild(s.node); node.addChild(s.hand) }
    }
    func layout(_ p: KitchenPlan) { node.position = p.griddle.at; node.xScale = p.griddle.unit * p.side; node.yScale = p.griddle.unit }
    func update(_ dt: Double, _ k: Kitchen) {
        time += dt; fire.show(Sprite.fire[Int(time * 10) % 4])
        for (i, s) in spots.enumerated() { s.update(dt, k.spots[i], k.rules.griddle) }
    }
}
