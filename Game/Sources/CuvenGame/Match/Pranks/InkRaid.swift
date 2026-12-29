import CuvenCore
import SpriteKit

/// A ball of ink drops into the water behind my counter, an octopus pops up there, takes aim and squirts.
/// The blots stay until they are rubbed off or dry.
final class InkRaid: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let ball = Sprite.inkball.node(z: 3), octopus = Sprite.octopus[0].node(z: 2), blots: Blots
    private var shots: [SKSpriteNode] = []
    private var air: Beat
    /// His time table, seconds before and after the ink hits the glass: plop, up, takes aim, squirts, down again.
    private static let plop = -1.15, up = -1.0, aim = -0.76, squirt = -0.42, down = 0.75

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); blots = Blots(s)
        node.addChild(ball); behind.addChild(octopus); octopus.isHidden = true; node.addChild(blots.node)
        shots = blots.points.map { _ in let n = Sprite.inkball.node(z: 6); n.isHidden = true; node.addChild(n); return n }
        s.play("throw", x: s.shop.x, volume: 0.6)
    }
    /// Once it has hit it dries by itself.
    var isDecided: Bool { air.now >= 0 }
    func strike() {
        air.jump(to: 0); shots.forEach { $0.isHidden = true }; blots.splat()
        s.play("ink_hit"); s.table.services.feel(.thud); s.call(Say.Match.ink, .griddle, hold: (s.table.defence?.window ?? 2.6) - 0.2)
    }
    func end(_ e: Ending) { s.fx.hush(.prank); if e == .countered { blots.clear() } }
    func layout() { blots.layout() }
    func rub(from a: CGPoint, to b: CGPoint) -> CGFloat { blots.rub(from: a, to: b) }

    func update(_ dt: Double) {
        air.step(dt); if air.now > 0.1, s.table.defence?.kind != .ink { blots.dry() }                   // something new is coming: he shall see it
        blots.update(dt); fall(); pose(); squirt()
        if air.now > 1.1, blots.isEmpty { isOver = true }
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
        let u = s.unit, t = air.now; octopus.isHidden = t < Self.up || t > Self.down + 0.32
        if air.hits(Self.up) { s.play("incoming", x: home.x, volume: 0.6, rate: 1.6); s.fx.burst(.surf, at: home, power: 0.55) }
        if air.hits(Self.aim - 0.02) { s.play("octopus", x: home.x) }
        if air.hits(Self.down + 0.2) { s.fx.burst(.splash, at: home, power: 0.7); s.play("drop_wet", x: home.x, volume: 0.6, rate: 0.9) }
        guard !octopus.isHidden else { return }
        // a deep breath with one eye closed, out with it, a proud grin, and down
        let isAiming = t >= Self.aim && t < Self.squirt, isSquirting = t >= Self.squirt && t < 0.1
        let high = t < Self.down ? Ease.back(Ease.clamp((t - Self.up) / 0.24), 2.2) : 1 - Ease.windUp(Ease.clamp((t - Self.down) / 0.3), 1.8)
        octopus.show(Sprite.octopus[isAiming ? 1 : isSquirting ? 2 : 0])
        let k = isAiming ? 0.15 * Ease.ramp(t, Self.aim, Self.squirt) + 0.02 * sin(t * 60) : isSquirting ? -0.18 * exp(-(t - Self.squirt) * 7) : t < Self.aim ? -0.16 * exp(-(t - Self.up) * 9) : 0.05 * sin(t * 26)
        octopus.squash(u, k * s.swing)
        if s.isCalm { octopus.position = home; octopus.alpha = CGFloat(min(Ease.ramp(t, Self.up, Self.up + 0.2), 1 - Ease.ramp(t, Self.down, Self.down + 0.3))) } else { octopus.position = CGPoint(x: home.x, y: home.y - CGFloat(1 - high) * 260 * u) }
    }
    /// One ball for every blot, all from his mouth, one after the other.
    private func squirt() {
        let u = s.unit, t = air.now, mouth = s.shift(home, 0, 43)
        if air.hits(Self.squirt) { s.fx.burst(.ink, at: mouth, power: 0.7) }
        for (i, n) in shots.enumerated() {
            let goal = blots.points[i], k = Ease.clamp((t - Self.squirt - Double(i) * 0.025) / 0.4); n.isHidden = k <= 0 || k >= 1 || t >= 0 || s.isCalm; guard !n.isHidden else { continue }
            let way = Arc(a: mouth, b: s.shift(mouth, (goal.x - mouth.x) * 0.3 / u, 240), c: s.shift(goal, 0, 170), d: goal).below(s.roof)
            n.position = way.at(k); n.zRotation = way.angle(k) + .pi; n.squash(u * CGFloat(Ease.mix(0.5, 1.9, k)), 0.12)
        }
    }
}
