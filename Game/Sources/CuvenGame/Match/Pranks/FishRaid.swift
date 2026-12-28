import CuvenCore
import SpriteKit

/// A live fish lands on my board, flops about and winds up for a slap. A touch sends it back: from there on it is a `FishTrip`.
/// Every round it is faster and fatter.
final class FishRaid: Caper {
    let kind = Prank.fish, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, leg: Int
    private let body = Fish(), shadow = Sprite.gullShadow.node(z: 1), ring = Sprite.stars[0].node(z: 5)
    private var air: Beat, tail: Beat?, ending = Ending.suffered, last = CGPoint.zero

    init(_ s: Scenery, leg: Int, age: Double) {
        self.s = s; self.leg = leg; air = Beat(age)
        for n in [shadow, body.node, ring] { node.addChild(n) }
        ring.isHidden = true; s.play("fish_fly", x: s.shop.x); s.fx.burst(.puff, at: s.door(to: board.x), power: 0.9)
    }
    private var board: CGPoint { s.shift(s.table.point(.burgerTop), 0, -6) }
    private var sea: CGPoint { CGPoint(x: s.gap.x, y: s.edge - 10 * s.unit) }
    private var size: CGFloat { s.unit * Fish.size(leg) }
    /// Its middle, wherever it is.
    var middle: CGPoint { s.shift(body.node.position, 0, air.now < 0 ? 0 : 70) }
    var target: CGPoint? { tail == nil && air.now > -0.35 ? middle : nil }
    func strike() { air.jump(to: 0) }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0); last = body.node.position; s.fx.hush(.prank) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        if let k = tail { if ending == .countered { dive(k.now / 0.7, from: last); isOver = k.now > 0.7 } else { slap(k) } } else if air.now < 0 { fly() } else { flop() }
    }
    private func fly() {
        let u = s.unit, t = air.now, flight = s.flight(leg), p = Ease.clamp(1 + t / flight), g = s.glide(p), way = Arc.toss(s.door(to: board.x), board, high: 300 * u)
        body.turn(t + 9, leg, p); body.node.position = way.at(g.way); body.node.alpha = g.veil; body.scale(size * CGFloat(Ease.mix(Scenery.far, 1, pow(g.way, 1.5))), -0.06 * s.swing)
        shadow.position = board; shadow.alpha = CGFloat(p) * 0.9; shadow.setScale(u * CGFloat(0.4 + 0.8 * p))
        if air.hits(-flight * 0.85) { s.play("incoming", x: board.x, rate: max(0.9, 1.5 / (flight * 0.85))) }
    }
    /// Lands with a slap of water, hops about, holds its breath and lifts the tail.
    private func flop() {
        let u = s.unit, t = air.now, window = s.table.defence?.window ?? 1.5, wind = Ease.ramp(t, window - 0.32, window - 0.1), hop = abs(sin(t * 9)) * 30 * (1 - wind) * Ease.ramp(t, 0.12, 0.3) * s.swing
        if air.hits(0) {
            s.play("fish_flop_0", x: board.x); s.table.services.feel(.thud); s.fx.burst(.water, at: board, power: 1.2); s.fx.burst(.dust, at: board, power: 0.7); s.call(Say.Match.fish, .crates, hold: max(0.4, window))
            if Fish.isFat(leg) { s.play("puff", x: board.x, rate: 1.2) }
        }
        if air.hits(window * 0.4) { s.play("fish_flop_1", x: board.x) }
        if air.hits(0.35) || air.hits(0.7) || air.hits(1.05), t < window - 0.2 { s.fx.burst(.water, at: board, power: 0.5) }
        shadow.position = s.shift(board, 0, 6); shadow.alpha = 0.6; shadow.setScale(u * CGFloat(1.1 - hop / 90))
        body.lie(t, leg, winds: wind > 0); body.node.alpha = 1; body.node.zRotation = CGFloat(sin(t * 18) * 0.08 * (1 - wind) - 0.1 * wind) * CGFloat(s.swing); body.node.position = s.shift(board, 0, CGFloat(hop))
        body.scale(size * CGFloat(1 + (Fish.isFat(leg) ? 0.05 * sin(t * 22) : 0) * s.swing), (0.3 * exp(-t * 9) * cos(t * 30) + 0.1 * wind) * s.swing)
    }
    /// Too late: the tail hits, stars, a broad grin, and back into the water.
    private func slap(_ k: Beat) {
        let u = s.unit, t = k.now, b = board, hit = s.shift(b, 100, 60)
        if k.hits(0) { s.play("fish_slap", x: b.x); s.table.services.feel(.heavy); s.fx.burst(.impact, at: hit, power: 1.5, inFront: true); s.fx.burst(.stars, at: hit, power: 1.3, inFront: true); s.fx.burst(.water, at: hit, inFront: true); s.fx.flash(alpha: 0.4, duration: 0.14) }
        if k.hits(0.2) { s.play("stun", x: b.x) }
        // the stars turn over the board for as long as nothing in the kitchen reacts
        let stun = Double(s.table.kitchen.rules.pranks.fish.stun) / 1000, come = s.isCalm ? 1 : Ease.back(Ease.ramp(t, 0.1, 0.3), 2)
        ring.isHidden = t < 0.1 || t > stun; ring.play(Sprite.stars, t, fps: s.isCalm ? 3 : 8); ring.position = s.shift(b, 0, 210); ring.setScale(u * CGFloat(1.7 * come * (1 - Ease.into(Ease.ramp(t, stun - 0.16, stun))))); shadow.isHidden = t > 0.8
        if t < 0.8 { body.slap(); body.node.zRotation = CGFloat(sin(t * 24) * 0.06 * s.swing); body.node.position = b; body.scale(size, 0.3 * exp(-t * 8) * cos(t * 32) * s.swing); return }
        dive((t - 0.8) / 0.6, from: b); isOver = t > max(1.6, stun)
        if k.hits(1.38) { splash() }
    }
    /// A jump back into the water behind my counter.
    private func dive(_ time: Double, from a: CGPoint) {
        let p = Ease.clamp(time), g = s.glide(p), way = Arc.toss(a, sea, high: 170 * s.unit)
        body.turn(time * 0.6, leg, p); body.node.position = way.at(g.way); body.scale(size * CGFloat(1 - 0.45 * g.way), 0); body.node.alpha = g.veil * CGFloat(1 - Ease.ramp(p, 0.97, 1))
        if ending == .countered { shadow.isHidden = true; if tail?.hits(0.68) == true { splash() } }
    }
    private func splash() { s.fx.burst(.splash, at: sea, power: 0.7); s.play("drop_wet", x: sea.x, volume: 0.7, rate: 0.8) }
}

/// The drawing of the fish in both directions: turning in the air, lying on wood, slapping, blown up from the third throw on.
final class Fish {
    let node = Sprite.fishTurn[0].node(z: 4)
    /// The turning pictures are drawn smaller than the others.
    private var factor: CGFloat = 1
    static func isFat(_ leg: Int) -> Bool { leg >= 2 }
    /// It swells from round to round.
    static func size(_ leg: Int) -> CGFloat { isFat(leg) ? min(1.4, 0.7 + 0.14 * CGFloat(leg)) : 0.95 }

    func turn(_ time: Double, _ leg: Int, _ p: Double) {
        if Self.isFat(leg) { node.show(.fishPuffed); factor = 1; node.zRotation = CGFloat(-p * 4 * .pi) } else { node.play(Sprite.fishTurn, time, fps: 15); factor = 1.5; node.zRotation = 0 }
    }
    func lie(_ time: Double, _ leg: Int, winds: Bool) { factor = 1; if winds { node.show(Sprite.fishSlap[0]) } else if Self.isFat(leg) { node.show(.fishPuffed) } else { node.play(Sprite.fishFlop, time, fps: 10) } }
    func slap() { factor = 1; node.show(Sprite.fishSlap[1]) }
    func scale(_ size: CGFloat, _ k: Double, flipped: Bool = false) { node.squash(size * factor, k, flipped: flipped) }
}
