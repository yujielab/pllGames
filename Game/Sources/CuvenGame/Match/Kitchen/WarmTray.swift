import CuvenCore
import SpriteKit

/// The small steel tray where finished patties wait. The first one in is the first one out: the lowest slips away and the others drop.
final class WarmTray {
    let node = SKNode()
    /// Size of a patty here, compared with one in the burger, and how much of each one in the pile is seen, art units. They lie close: three of them stay below the ticket.
    private(set) var size = 0.5
    private var floor: Double { 29 * size }
    private let body = SKNode(), tray = Sprite.tray.node(), steam = Sprite.steam[0].node(z: 1), patties: [SKSpriteNode]
    private var tilt = Spring(0, frequency: 4.4, damping: 0.2), dip = Spring(0, frequency: 5, damping: 0.25), warm = Spring(0, frequency: 1.4, damping: 1)
    private var falls: [Faller], give: [Spring], time = 0.4, coming = 0, shown = 0
    private let rim = GoldRim()

    init(room: Int) {
        patties = (0 ..< room).map { _ in Food.patty.loose() }
        // all outlines lie below all patties
        for (i, n) in patties.enumerated() { n.zPosition = CGFloat(i) * 0.1 + 0.1; n.children[0].zPosition = 0.05 - n.zPosition }
        falls = patties.map { _ in Faller(gravity: 1500, bounce: 0.25) }; give = patties.map { _ in Spring(1, frequency: 5, damping: 0.25) }
        node.addChild(body); body.addChild(tray); patties.forEach { body.addChild($0) }; body.addChild(steam)
    }
    func layout(_ p: KitchenPlan) { node.position = p.tray.at; node.setScale(p.tray.unit); size = p.warmSize }

    func cast(_ s: KitchenShades) { s.add(.tray, of: tray) }

    /// Height at which the next patty comes to lie, art units.
    var top: Double { 2 + floor * Double(shown) }
    /// Patties that lie here or are on their way.
    var count: Int { shown + coming }
    /// A patty is on its way; it is seen here when `land` is called.
    func expect() { coming += 1 }
    func land() {
        coming = max(0, coming - 1); dip.velocity -= 130; tilt.velocity += 1.5
        for i in give.indices where i <= shown { give[i].velocity -= i == shown ? 9 : 4 }
    }
    /// The star has landed on the patty that has come last.
    func gild() { if shown > 0 { rim.flash(round: patties[shown - 1], shape: .layerPatty) } }
    /// The lowest one has left.
    func pull() { for i in falls.indices { falls[i].height += floor }; tilt.velocity -= 2 }
    /// The counter has come to a stop.
    func jump() { dip.velocity += 170; tilt.velocity += 3 }
    /// No room: it shakes its head.
    func shake() { tilt.velocity = tilt.value > 0 ? -7 : 7 }
    /// A finger knocks on it: it rattles and the patties hop, one after the other.
    func poke() { tilt.velocity += tilt.value > 0 ? -4 : 4; dip.velocity -= 60; for i in falls.indices where i < shown { falls[i].speed = 130 + 45 * Double(i) } }
    /// The top one is gone.
    func rob() { dip.velocity += 90 }

    func update(_ dt: Double, _ beef: [Kitchen.Beef], calm: Bool, rock: Double) {
        time += dt; tilt.step(dt); dip.step(dt); rim.update(dt, calm); warm.goal = beef.count > coming ? 0.75 : 0; warm.step(dt)
        body.zRotation = calm ? 0 : tilt.value * 0.045 + rock; body.position.y = calm ? 0 : dip.value
        shown = max(0, beef.count - coming)
        for (i, n) in patties.enumerated() {
            if falls[i].step(dt) { give[i].velocity -= 5 }; give[i].step(dt)
            n.isHidden = i >= shown; guard i < shown else { falls[i].height = 0; falls[i].speed = 0; continue }
            let q = calm ? 1 : give[i].value; n.show(Food.patty.layer(beef[i].look)); n.position = CGPoint(x: i == 1 ? 3 : 0, y: 2 + floor * Double(i) + (calm ? 0 : falls[i].height))
            n.yScale = size * q; n.xScale = size * (1 + (1 - q) * 0.6)
        }
        steam.isHidden = warm.value < 0.02; steam.alpha = warm.value; steam.setScale(0.62); steam.position = CGPoint(x: 0, y: 12 + floor * Double(max(1, shown))); steam.show(Sprite.steam[Int(time * 6) % 4])
    }
}
