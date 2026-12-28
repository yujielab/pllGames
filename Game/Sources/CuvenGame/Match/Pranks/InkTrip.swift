import CuvenCore
import SpriteKit

/// My ink goes over: the ball drops into the water before the rival's shop, the octopus comes up there and squirts.
final class InkTrip: Caper {
    let kind = Prank.ink, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, start: CGPoint
    private let ball = Sprite.inkball.node(z: 3), octopus = Sprite.octopus[0].node(z: 2), blot = Sprite.inkB[0].node(z: 4)
    private var air: Beat, tail: Beat?, ending = Ending.suffered

    init(_ s: Scenery, from p: CGPoint) {
        self.s = s; start = p; air = Beat(-s.flight); for n in [octopus, ball, blot] { node.addChild(n) }; octopus.isHidden = true; blot.isHidden = true
        s.fx.pop(.ink, at: p); s.play("throw", x: p.x)
    }
    func strike() {}
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }
    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        let u = s.unit, t = air.now, small = u * Scenery.far * 1.2, sea = s.shift(s.shop, s.shop.x > start.x ? -150 : 150, -58), dive = -0.9
        ball.isHidden = t > dive
        if t <= dive {
            let p = Ease.clamp((t + s.flight) / (s.flight + dive)), way = Arc(a: start, b: s.shift(start, 0, 260), c: s.shift(sea, 0, 300), d: sea)
            ball.position = way.at(p); ball.zRotation = way.angle(p) + .pi; ball.squash(u * CGFloat(Ease.mix(1.2, 0.36, p) * Ease.back(Ease.clamp(p * 6), 3)), 0)
        }
        if air.hits(dive) { s.fx.burst(.splash, at: sea, power: 0.3) }
        if air.hits(-0.63) { s.play("octopus", x: sea.x, volume: 0.5) }
        octopus.isHidden = t < -0.75 || t > 0.8
        let up = t < 0.5 ? Ease.back(Ease.clamp((t + 0.75) / 0.2), 2.2) : 1 - Ease.clamp((t - 0.5) / 0.3)
        octopus.position = sea; octopus.show(Sprite.octopus[t < -0.56 ? 0 : t < -0.26 ? 1 : t < 0.1 ? 2 : 0]); octopus.xScale = small * (sea.x > s.shop.x ? 1 : -1); octopus.yScale = small * CGFloat(max(0.01, up))
        if air.hits(0) { s.play("ink_hit", x: s.cook.x, volume: 0.6); s.fx.burst(.ink, at: s.cook, power: 0.6) }
        guard t >= 0 else { return }
        let k = tail.map(\.now) ?? -1; blot.isHidden = false; blot.position = s.cook
        if tail?.hits(0) == true, ending == .countered { s.play("ink_clear", x: s.cook.x, volume: 0.5) }
        let wiped = ending == .countered && k >= 0
        blot.show(Sprite.inkB[wiped ? min(3, Int(k * 8)) : 0]); blot.setScale(u * 0.4 * CGFloat(Ease.back(Ease.clamp(t / 0.18), 2.6)))
        blot.alpha = CGFloat(1 - (wiped ? Ease.ramp(k, 0.4, 0.6) : Ease.ramp(k, 2, 2.6)))
        if k > (wiped ? 0.6 : 2.6) && t > 0.8 || t > 9 { isOver = true }
    }
}
