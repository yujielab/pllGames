import SpriteKit

/// The lucky ducks that help me, in their life rings: the first one drives the crane, the others sit at the free end of its rail. They rock and blink, cheer for every burger that leaves,
/// shut their eyes when a prank comes, and hop onto the trolley when it runs underneath them.
/// Units: art units of the crane, origin = the rail above the middle of the burger.
final class DuckPerch {
    private struct Duck {
        let node = Sprite.duck[0].node(z: 0.3)
        /// Hops and falls, the way up onto the trolley, how it is squeezed.
        var fall = Faller(gravity: 2600, bounce: 0.34), rise = Spring(0, frequency: 5, damping: 0.45), squash = Spring(0, frequency: 5, damping: 0.22)
        /// Seconds until it cheers, for which it still quacks, until it blinks.
        var wait = 0.0, quack = 0.0, blink = 1.0, isHere = false
    }
    private var ducks = [Duck(), Duck(), Duck()], time = 0.0, end = 0.0, side = 1.0
    /// Size of a duck. Seat of the driver, upper edge of the rail, how high the trolley stands above it, half its width.
    private static let size = 0.42, seat = 36.0, rail = 12.0, roof = 30.0, half = 74.0

    /// The driver goes along with the trolley.
    init(on rail: SKNode, driver trolley: SKNode) { trolley.addChild(ducks[0].node); for d in ducks.dropFirst() { d.node.zPosition = 0.4; rail.addChild(d.node) } }
    func layout(_ p: KitchenPlan) { side = Double(p.side); end = Double(abs((p.side > 0 ? p.rail.lowerBound : p.rail.upperBound) - p.crane.at.x) / p.crane.unit) }

    /// A burger has left: they hop, one after the other.
    func cheer() { for i in ducks.indices { ducks[i].wait = 0.1 + 0.07 * Double(i) } }

    /// `car` = where the trolley is, `isAfraid` = a prank comes for me.
    func update(_ dt: Double, count: Int, car: Double, isAfraid: Bool, calm: Bool, rock: Double) {
        time += dt
        for i in ducks.indices {
            var d = ducks[i]; defer { ducks[i] = d }
            guard i < count else { d.isHere = false; d.node.isHidden = true; continue }
            // they drop in from above, the driver first
            if !d.isHere { d.isHere = true; d.fall = Faller(calm ? 0 : 360 + 150 * Double(i), gravity: 2600, bounce: 0.34) }
            let x = i == 0 ? 0 : -side * (end - 18 - 38 * Double(i - 1)), isUp = i > 0 && abs(car - x) < Self.half
            if d.wait > 0 { d.wait -= dt; if d.wait <= 0 { d.quack = 0.42; if !calm { d.fall.speed = 330; d.squash.velocity += 5 } } }
            if d.fall.step(dt) { d.squash.velocity -= 7 }
            d.rise.goal = isUp ? Self.roof : 0; d.rise.step(dt); d.squash.step(dt); d.quack -= dt; d.blink -= dt; if d.blink < -0.13 { d.blink = .random(in: 1.7 ... 4.4) }
            let q = calm ? 0 : max(-0.3, min(0.3, d.squash.value)), beat = calm ? 0 : 0.06 * sin(time * (1.9 + 0.3 * Double(i)) + 2 * Double(i))
            d.node.isHidden = false; d.node.show(Sprite.duck[d.quack > 0 ? 1 : isAfraid || d.blink < 0 ? 2 : 0])
            d.node.xScale = side * Self.size * (1 - 0.6 * q); d.node.yScale = Self.size * (1 + q) * (isAfraid ? 0.9 : 1)
            d.node.position = CGPoint(x: x, y: (i == 0 ? Self.seat : Self.rail) + d.rise.value + d.fall.height); d.node.zRotation = beat + rock * 1.4
        }
    }
}
