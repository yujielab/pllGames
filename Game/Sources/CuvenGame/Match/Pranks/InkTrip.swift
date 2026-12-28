import CuvenCore
import SpriteKit

/// My ink goes over: the ball drops into the water beside the rival's shop, the octopus comes up there and squirts at the cook.
final class InkTrip: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, start: CGPoint
    private let ball = Sprite.inkball.node(z: 3), shot = Sprite.inkball.node(z: 5), octopus = Sprite.octopus[0].node(z: 2), blot = Sprite.inkB[0].node(z: 4)
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    private static let plop = -0.9, up = -0.76, aim = -0.56, squirt = -0.24, down = 0.6

    init(_ s: Scenery, from p: CGPoint) {
        self.s = s; start = p; air = Beat(-s.flight()); for n in [octopus, ball, shot, blot] { node.addChild(n) }; for n in [octopus, shot, blot] { n.isHidden = true }
        s.fx.pop(.ink, at: p); s.play("throw", x: p.x)
    }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }

    /// 1 = the shop is to the right of my float. He comes up on the near side.
    private var side: CGFloat { s.shop.x > start.x ? 1 : -1 }
    private var sea: CGPoint { s.shift(s.shop, -168 * side, -66) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        fall(); pose(); if air.now >= 0 { stain() }
    }
    private func fall() {
        let u = s.unit, t = air.now, flight = s.flight(); ball.isHidden = t > Self.plop
        if !ball.isHidden {
            let p = Ease.clamp((t + flight) / (flight + Self.plop)), g = s.glide(p), way = Arc.toss(start, sea, high: 250 * u).below(s.roof)
            ball.position = way.at(g.way); ball.zRotation = way.angle(g.way) + .pi; ball.alpha = g.veil; ball.squash(u * CGFloat(Ease.mix(1.2, 0.36, g.way) * (s.isCalm ? 1 : Ease.back(Ease.clamp(p * 6), 3))), 0)
        }
        if air.hits(Self.plop) { s.fx.burst(.splash, at: sea, power: 0.36); s.play("drop_wet", x: sea.x, volume: 0.4) }
    }
    private func pose() {
        let u = s.unit, t = air.now, size = u * Scenery.far * 1.25; octopus.isHidden = t < Self.up || t > Self.down + 0.3
        if air.hits(Self.aim - 0.08) { s.play("octopus", x: sea.x, volume: 0.5) }
        if air.hits(Self.down + 0.18) { s.fx.burst(.splash, at: sea, power: 0.3) }
        if !octopus.isHidden {
            let high = t < Self.down ? s.isCalm ? 1 : Ease.back(Ease.clamp((t - Self.up) / 0.2), 2.2) : 1 - Ease.into(Ease.clamp((t - Self.down) / 0.3))
            octopus.position = sea; octopus.show(Sprite.octopus[t < Self.aim ? 0 : t < Self.squirt ? 1 : t < 0.1 ? 2 : 0]); octopus.xScale = -size * side; octopus.yScale = size * CGFloat(max(0.01, high))
        }
        let k = Ease.clamp((t - Self.squirt) / -Self.squirt); shot.isHidden = k <= 0 || k >= 1 || s.isCalm
        if !shot.isHidden { let way = Arc.toss(s.shift(sea, 0, 16), s.cook, high: 60 * u).below(s.roof); shot.position = way.at(k); shot.zRotation = way.angle(k) + .pi; shot.setScale(u * 0.42) }
        if air.hits(0) { s.play("ink_hit", x: s.cook.x, volume: 0.6); s.fx.burst(.ink, at: s.cook, power: 0.6) }
    }
    /// The blot on his window: he wipes it off, or he cooks blindly until it dries.
    private func stain() {
        let t = tail?.now ?? -1, isWiped = ending == .countered && t >= 0
        if tail?.hits(0) == true, ending == .countered { s.play("ink_clear", x: s.cook.x, volume: 0.5); s.fx.burst(.gleam, at: s.cook, power: 0.5) }
        blot.isHidden = false; blot.position = s.cook; blot.show(Sprite.inkB[isWiped ? min(3, Int(t * 8)) : 0])
        blot.setScale(s.unit * 0.4 * CGFloat(s.isCalm ? 1 : Ease.back(Ease.clamp(air.now / 0.18), 2.6)))
        blot.alpha = CGFloat(1 - (isWiped ? Ease.ramp(t, 0.4, 0.6) : Ease.ramp(t, 2, 2.6)))
        isOver = t > (isWiped ? 0.6 : 2.6) && air.now > Self.down + 0.3 || air.now > 9
    }
}
