import CuvenCore
import SpriteKit

/// The iron with its fire and four places. A hard hit on one place makes everything else on it jump.
final class GriddleView {
    let node = SKNode()
    /// Middles of the four places on the iron, art units.
    static let places = [CGPoint(x: -128, y: 77), CGPoint(x: 112, y: 79), CGPoint(x: -128, y: -91), CGPoint(x: 114, y: -97)]
    /// The poles stand to the right of the meat, in the right column a little nearer, so that they are still on the iron; the star of the lower row stays clear of the foot above it.
    private static let feet = [CGPoint(x: 116, y: -50), CGPoint(x: 96, y: -50), CGPoint(x: 116, y: -56), CGPoint(x: 96, y: -56)]
    let spots: [GriddleSpot]
    /// A patty is ready right now.
    var isCalling: Bool { spots.contains(where: \.isCalling) }
    /// The match is over: the fire goes out, nothing sizzles or smokes any more.
    var isOut = false
    /// Three superb burgers in a row: the flames burn blue.
    var isBlue = false { didSet { if isBlue != oldValue { flare.velocity += 40; sink.velocity -= 60 } } }
    private let body = SKNode(), iron = Sprite.griddle.node(), fire = Sprite.fire[0].node(z: 0.1)
    private var time = 0.0, sink = Spring(0, frequency: 7, damping: 0.22), flare = Spring(1, frequency: 1.6, damping: 0.8), later: [(spot: Int, left: Double, power: Double)] = []

    init() {
        spots = Self.places.indices.map { GriddleSpot(seed: 0.31 + Double($0) * 0.777, foot: Self.feet[$0]) }
        node.addChild(body); body.addChild(iron); body.addChild(fire)
        for (i, s) in spots.enumerated() {
            s.node.position = Self.places[i]; s.node.zPosition = CGFloat(i / 2) * 9 + 1; body.addChild(s.node)
            for h in s.hands { h.node.zPosition = 19; body.addChild(h.node) }
        }
    }
    func layout(_ p: KitchenPlan) { node.position = p.griddle.at; node.xScale = p.griddle.unit * p.side; node.yScale = p.griddle.unit }

    func cast(_ s: KitchenShades) { s.add(.griddle, of: iron) }

    /// A patty hits the iron at this place. The shock runs outwards.
    func jolt(_ i: Int, _ power: Double) {
        sink.velocity -= 150 * power; flare.velocity += 26 * power
        for j in spots.indices where j != i { later.append((j, 0.02 + 0.025 * Double(abs(i - j)), power)) }
    }
    /// The last thirty seconds: the fire burns faster until the end.
    var isHigh = false { didSet { flare.goal = isHigh ? 1.6 : 1 } }
    /// The counter has come to a stop, or the count wakes everything up. `power` 1 = a good jump.
    func jump(_ power: Double = 1) { sink.velocity += 90 * power; flare.velocity += 20 * power; for j in spots.indices { later.append((j, 0.03 * Double(j), 1.2 * power)) } }
    func update(_ dt: Double, _ k: Kitchen, calm: Bool, rock: Double) {
        if isOut { fire.alpha = max(0, fire.alpha - CGFloat(dt) * 2) } else { fire.alpha = 1 }
        sink.step(dt); flare.step(dt); time += dt * max(1, flare.value)
        for i in later.indices { later[i].left -= dt }
        for l in later where l.left <= 0 { spots[l.spot].jolt(l.power) }; later.removeAll { $0.left <= 0 }
        body.position.y = calm ? 0 : sink.value; body.zRotation = rock
        fire.show((isBlue ? Sprite.fireBlue : Sprite.fire)[Int(time * 10) % 4])
        // while the cook sees stars everything on the iron holds its breath
        for (i, s) in spots.enumerated() { s.isCold = isOut || k.isStunned; s.update(dt, k.spots[i], k.rules.griddle, calm: calm) }
    }
}
