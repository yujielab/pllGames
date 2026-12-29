import CuvenCore
import SpriteKit

/// A ball of ink drops into the water behind my counter, an octopus pops up there, takes aim and squirts.
/// The blots stay until they are rubbed off or dry.
final class InkRaid: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let ball = Sprite.inkball.node(z: 3), octopus = Octopus(up: -1.0, aim: -0.76, squirt: -0.42, down: 0.75), blots: Blots
    private var shots: [SKSpriteNode] = []
    private var air: Beat, wiped: Beat?
    /// When the ball falls into the water, in seconds before the ink hits the glass.
    private static let plop = -1.15

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); blots = Blots(s)
        node.addChild(ball); behind.addChild(octopus.node); octopus.node.zPosition = 2; node.addChild(blots.node)
        shots = blots.points.map { _ in let n = Sprite.inkball.node(z: 6); n.isHidden = true; node.addChild(n); return n }
        s.play("throw", x: s.shop.x, volume: 0.15)
    }
    /// Once it has hit it dries by itself.
    var isDecided: Bool { air.now >= 0 }
    var hasLeft: Bool { air.now > octopus.down + Octopus.gone }
    var middle: CGPoint { air.now < Self.plop ? ball.position : air.now < 0 ? s.shift(home, 0, 70) : blots.lastRub }
    var size: CGFloat { abs(ball.yScale) }
    func strike() {
        air.jump(to: 0); shots.forEach { $0.isHidden = true }; blots.splat(); s.struck(.me, .ink)
        s.play("ink_hit"); s.order(Say.Match.ink, .ink, hold: 1.6) { [self] in s.shift(blots.first, 0, 150) }
    }
    func end(_ e: Ending) { s.fx.hush(.prank); if e == .countered, wiped == nil { wiped = Beat(0); blots.clear() } }
    /// The glove wrings out the towel and throws it.
    var rebound: CGPoint? { wiped?.hits(0.2) == true ? blots.lastRub : nil }
    func layout() { blots.layout() }
    var biggest: Stain? { blots.biggest }
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat { blots.rub(from: a, to: b) }

    func update(_ dt: Double) {
        air.step(dt); wiped?.step(dt); if air.now > 0.1, s.table.defence?.kind != .ink { blots.dry() }                   // something new is coming: he shall see it
        blots.update(dt); fall(); pose(); squirt()
        if hasLeft, blots.isEmpty, wiped.map({ $0.now > 0.3 }) ?? true { isOver = true }
    }
    private var home: CGPoint { CGPoint(x: s.gap.x, y: s.edge + 4 * s.unit) }

    private func fall() {
        let u = s.unit, t = air.now, flight = s.flight(); ball.isHidden = t > Self.plop || t < -flight
        if !ball.isHidden {
            let g = s.glide(Ease.clamp((t + flight) / (flight + Self.plop))), way = Arc.toss(s.door(to: home.x), home, high: 190 * u).below(s.roof)
            ball.position = way.at(g.way); ball.zRotation = way.angle(g.way) + .pi; ball.squash(u * CGFloat(Ease.mix(0.3, 0.8, g.way)), 0); ball.alpha = g.veil
        }
        if air.hits(Self.plop) { s.play("drop_wet", x: home.x, volume: 0.8, rate: 0.8); s.fx.burst(.splash, at: home, power: 0.6) }
    }
    private func pose() {
        if air.hits(octopus.up) { s.play("incoming", x: home.x, volume: 0.85, rate: 1.6); s.fx.burst(.surf, at: home, power: 0.55) }
        if air.hits(-0.6) { s.table.services.feel(.coming) }
        if air.hits(octopus.aim - 0.02) { s.play("octopus", x: home.x) }
        // the water shuts over his eyes
        if air.hits(octopus.down + Octopus.under) { s.fx.burst(.splash, at: home, power: 1.1); s.fx.burst(.surf, at: home, power: 0.7); s.play("drop_wet", x: home.x, volume: 0.7, rate: 0.9) }
        octopus.node.position = home; octopus.node.setScale(s.unit); octopus.show(air.now, calm: s.isCalm)
    }
    /// One ball for every blot, all from his mouth, one after the other.
    private func squirt() {
        let u = s.unit, t = air.now, mouth = s.shift(home, 0, 43)
        if air.hits(octopus.squirt) { s.fx.burst(.ink, at: mouth, power: 0.7) }
        for (i, n) in shots.enumerated() {
            let goal = blots.points[i], k = Ease.clamp((t - octopus.squirt - Double(i) * 0.025) / 0.4); n.isHidden = k <= 0 || k >= 1 || t >= 0 || s.isCalm; guard !n.isHidden else { continue }
            let way = Arc(a: mouth, b: s.shift(mouth, (goal.x - mouth.x) * 0.3 / u, 240), c: s.shift(goal, 0, 170), d: goal).below(s.roof)
            n.position = way.at(k); n.zRotation = way.angle(k) + .pi; n.squash(u * CGFloat(Ease.mix(0.5, 1.9, k)), 0.12)
        }
    }
}
