import CuvenCore
import SpriteKit

/// A live fish lands on my board, flops about and winds up for a slap. A touch sends it back: from there on it is a `FishTrip`.
/// Every round it is faster and fatter.
final class FishRaid: Caper {
    let kind = Prank.fish, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, leg: Int, origin: Mooring
    private let body: Fish, shadow = Sprite.gullShadow.node(z: 1), count: Tally?
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// Where the finger has hit it.
    private var last: Mooring?
    private var start: CGPoint { origin.now }
    /// A finger has come too early: it jumps over it, turning. Height above its way in art units. While it is up there it has not landed yet.
    private var jump = Faller(0, gravity: 4400, bounce: 0), turned = 0.0, landed: Double?

    /// `from` = where it lay when the other cook sent it back; nil = he has just thrown it.
    init(_ s: Scenery, from p: CGPoint?, leg: Int, age: Double) {
        self.s = s; self.leg = leg; body = Fish(leg); origin = Mooring(p ?? s.shift(s.shop, s.table.layout.isMirrored ? -150 : 150, 10), s) { s.shop }; air = Beat(age); count = p.map { Tally(leg, at: s.shift($0, 0, 30), s, far: true) }
        for n in [shadow, body.node] { node.addChild(n) }; if let c = count { node.addChild(c.node) }
        s.play("fish_fly", x: start.x, rate: Fish.pitch(leg)); s.fx.burst(.puff, at: start, power: 0.9)
    }
    private var board: CGPoint { s.shift(s.table.point(.burgerTop), 0, -6) }
    private var sea: CGPoint { CGPoint(x: s.gap.x, y: s.edge - 10 * s.unit) }
    private var full: CGFloat { s.unit * Fish.size(leg) }
    var middle: CGPoint { body.middle }
    var size: CGFloat { abs(body.node.yScale) }
    var cue: (gesture: ShowingHand.Gesture, at: CGPoint)? { tail == nil && jump.isDown && air.now > -0.45 ? (.tap, s.shift(board, 0, 60)) : nil }
    var foot: CGPoint { body.node.position }
    /// From the moment it has left the other shop: whoever is too early sees it jump over his finger.
    var target: CGPoint? { tail == nil && air.now > 0.1 - s.flight(leg) ? middle : nil }
    var isDecided: Bool { tail != nil }
    func strike() { air.jump(to: 0) }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0); last = Mooring(foot, s) { [s] in s.table.point(.burgerTop) }; s.fx.hush(.prank) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        if let k = tail { if ending == .countered { dive(k.now / 0.7, from: last?.now ?? board); isOver = k.now > 0.7 } else { slap(k) } } else { come(dt) }
        count?.update(dt)
    }
    /// Through the air, over a finger that is too early, and down on the board.
    private func come(_ dt: Double) {
        let isSafe = s.table.defence?.isStartled ?? false, t = air.now
        if isSafe, jump.isDown, !s.isCalm {
            let up = 1300.0, long = Double(s.table.kitchen.rules.pranks.startled) / 1000 + 0.04                     // up a little longer than it is out of reach: one touch, one jump
            jump = Faller(1, gravity: 2 * up / long, bounce: 0); jump.speed = up; turned = 0; s.fx.burst(.water, at: middle, power: 0.8 * size / full)
        }
        jump.step(dt); turned += dt
        if t >= 0, jump.isDown, landed == nil { landed = t; land() }
        if let l = landed { flop(t - l, since: l) } else { fly(t) }
        guard !jump.isDown || isSafe else { return }
        let now = landed == nil ? size : full, y = body.node.position.y                                  // far away it is small, and so is its jump
        body.turn(turned * 1.4, turned * 0.42); body.node.position.y = min(max(y, s.roof - 100 * s.unit), y + CGFloat(jump.height) * s.unit * now / full); body.scale(now, 0); body.node.alpha = s.isCalm ? 0.5 : 1
    }
    private func fly(_ t: Double) {
        let u = s.unit, flight = s.flight(leg), p = Ease.clamp(1 + t / flight), g = s.glide(p), way = Arc.toss(start, board, high: 300 * u, wide: (start.x < s.shop.x ? -260 : 260) * u).below(s.roof)
        body.turn(t + 9, p); body.node.position = way.at(g.way); body.node.alpha = g.veil; body.scale(full * CGFloat(Ease.mix(Scenery.far, 1, pow(g.way, 1.5))), -0.06 * s.swing)
        body.smoke(air, s); shadow.position = board; shadow.alpha = CGFloat(p) * 0.9; shadow.setScale(u * CGFloat(0.4 + 0.8 * p))
        if air.hits(-0.6) { s.table.services.feel(.coming) }
        if air.hits(-flight * 0.85) { s.play("incoming", x: board.x, rate: max(0.9, 1.5 / (flight * 0.85))) }
    }
    private func land() {
        let window = s.table.defence?.window ?? 1
        s.play("fish_flop_0", x: board.x); s.table.services.feel(.thud); s.fx.burst(.water, at: board, power: 1.2); s.fx.burst(.dust, at: board, power: 0.7); if leg == 0 { s.order(Say.Match.fish, .fish, hold: max(0.4, window)) { [self] in CGPoint(x: board.x, y: board.y + 250 * s.unit + 24) } }
        if Fish.isFat(leg) { s.play("puff", x: board.x, rate: 1.2) }
    }
    /// It hops about, holds its breath and lifts the tail. `t` = seconds on the board, `late` = seconds that it has come down too late.
    private func flop(_ t: Double, since late: Double) {
        let u = s.unit, window = (s.table.defence?.window ?? 1) - late, wind = Ease.ramp(t, window - min(0.32, window * 0.45), window - 0.08), hop = abs(sin(t * 9)) * 30 * (1 - wind) * Ease.ramp(t, 0.12, 0.3) * s.swing
        if t > 0.12, t < window - 0.2, air.every(.pi / 9, from: .pi / 9) { s.play("fish_flop_1", x: board.x, volume: 0.6, rate: .random(in: 0.95 ... 1.1)); s.fx.burst(.water, at: board, power: 0.5) }
        shadow.position = s.shift(board, 0, 6); shadow.alpha = 0.6; shadow.setScale(u * CGFloat(1.1 - hop / 90))
        body.lie(t, winds: wind > 0); body.node.alpha = 1; body.node.zRotation = CGFloat(sin(t * 18) * 0.08 * (1 - wind) - 0.1 * wind) * CGFloat(s.swing); body.node.position = s.shift(board, 0, CGFloat(hop))
        let press = Fish.isFat(leg) ? Ease.ramp(t, window - 0.07, window) * 0.24 : 0                    // the ball is pressed flat before all the air shoots out of it
        body.scale(full * CGFloat(1 + (Fish.isFat(leg) ? 0.05 * sin(t * 22) + 0.2 * wind : 0) * s.swing), (0.3 * exp(-t * 9) * cos(t * 30) + 0.1 * wind + press) * s.swing)
    }
    /// Too late: the tail hits, stars, a broad grin, and back into the water.
    private func slap(_ k: Beat) {
        let u = s.unit, t = k.now, b = board, hit = s.shift(b, 100, 60)
        if k.hits(0) {
            s.struck(.me, .fish, returned: leg % 2 == 1); s.play("fish_slap", x: b.x); s.fx.burst(.impact, at: hit, power: 1.5, inFront: true); s.fx.burst(.stars, at: hit, power: 1.3, inFront: true); s.fx.burst(.water, at: hit, inFront: true); s.hit(at: hit)
            if Fish.isFat(leg) { s.fx.burst(.puff, at: s.shift(b, -90, 60), power: 1.5, inFront: true) }                          // all the air goes into the slap
        }
        if k.hits(0.2) { s.play("stun", x: b.x) }
        shadow.isHidden = t > 0.8; shadow.position = s.shift(b, 0, 6); shadow.setScale(1.1 * u)
        if t < 0.8 { body.slap(); body.node.zRotation = CGFloat(sin(t * 24) * 0.06 * s.swing); body.node.position = b; body.scale(full, 0.3 * exp(-t * 8) * cos(t * 32) * s.swing); return }
        isOver = t > 1.6
        if body.deflate(k, 0.8, 0.6, way: Arc.toss(b, sea, high: 170 * u).below(s.roof), loop: 60 * u, s, volume: 0.35) { let p = Ease.ramp(t, 0.8, 1.4); body.scale(full * CGFloat(1 - 0.45 * p), 0); body.node.alpha = CGFloat(1 - Ease.ramp(p, 0.97, 1)) } else { dive((t - 0.8) / 0.6, from: b) }
        if k.hits(1.38) { splash() }
    }
    /// A jump back into the water behind my counter.
    private func dive(_ time: Double, from a: CGPoint) {
        let p = Ease.clamp(time), g = s.glide(p), way = Arc.toss(a, sea, high: 170 * s.unit).below(s.roof)
        body.turn(time * 0.6, p); body.node.position = way.at(g.way); body.scale(full * CGFloat(1 - 0.45 * g.way), 0); body.node.alpha = g.veil * CGFloat(1 - Ease.ramp(p, 0.97, 1))
        if ending == .countered { shadow.isHidden = true; if tail?.hits(0.68) == true { splash() } }
    }
    private func splash() { s.fx.burst(.splash, at: sea, power: 0.7); s.play("drop_wet", x: sea.x, volume: 0.7, rate: 0.8) }
}
