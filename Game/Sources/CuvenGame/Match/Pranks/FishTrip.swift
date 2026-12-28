import CuvenCore
import SpriteKit

/// The fish on its way to the rival: out of my float, or thrown back by my finger.
final class FishTrip: Caper {
    let kind = Prank.fish, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, start: CGPoint, leg: Int
    private let fish = Sprite.fishFly[0].node(z: 4)
    private var air: Beat, tail: Beat?, ending = Ending.suffered
    /// It swells from round to round.
    static func size(_ leg: Int) -> CGFloat { leg < 2 ? 0.95 : min(1.4, 0.62 + 0.12 * CGFloat(leg)) }

    init(_ s: Scenery, from p: CGPoint, isFloat: Bool, leg: Int) {
        self.s = s; start = p; self.leg = leg; air = Beat(-s.flight); node.addChild(fish)
        if isFloat { s.fx.pop(.fish, at: p); s.play("throw", x: p.x) } else { s.play("fish_throw", x: p.x); s.fx.burst(.impact, at: p, inFront: true); s.fx.burst(.water, at: p, power: 1.2) }
    }
    func strike() {}
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; if e == .countered { isOver = true } else { tail = Beat(min(0, air.now)) } }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt); let u = s.unit, fat = leg >= 2, size = u * Self.size(leg), far = size * Scenery.far * 1.15, sill = s.shift(s.shop, 0, 8), right = sill.x > start.x
        if air.now < 0 {
            let p = Ease.clamp(1 + air.now / s.flight), high = max(start.y, sill.y) + 420 * u
            fish.position = CGPoint(x: Ease.mix(start.x, sill.x, p), y: (1 - p) * (1 - p) * start.y + 2 * p * (1 - p) * high + p * p * sill.y)
            fish.play(fat ? [.fishPuffed] : Sprite.fishFly, air.now + 9, fps: 10); fish.squash(CGFloat(Ease.mix(Double(size) * min(1, 0.4 + p * 8), Double(far), p)), 0, flipped: right); fish.zRotation = CGFloat(p) * 2 * .pi * (right ? -2 : 2); return
        }
        fish.zRotation = 0
        guard let k = tail, k.now >= 0 else {
            let t = air.now; if air.hits(0) { s.fx.burst(.water, at: sill, power: 0.4); s.play("fish_flop_0", x: sill.x, volume: 0.4) }
            fish.position = s.shift(sill, 0, CGFloat(abs(sin(t * 9))) * 8); fish.play(fat ? [.fishPuffed] : Sprite.fishFlop, t, fps: 10); fish.squash(far, 0, flipped: right); if t > 8 { isOver = true }; return
        }
        let t = k.now
        if k.hits(0) { s.play("fish_slap", x: sill.x, volume: 0.6); s.fx.burst(.stars, at: s.cook, power: 0.7); s.fx.burst(.impact, at: s.cook, power: 0.5) }
        fish.show(Sprite.fishSlap[1]); fish.position = sill
        let p = Ease.clamp((t - 0.7) / 0.5); if p > 0 { fish.position = s.shift(sill, CGFloat(p) * -150, CGFloat(4 * 60 * p * (1 - p) - 60 * p)); fish.zRotation = CGFloat(p) * 1.6; fish.show(Sprite.fishFly[0]) }
        fish.squash(far, CGFloat(0.3 * exp(-t * 8) * cos(t * 32)), flipped: right)
        if k.hits(1.2) { s.fx.burst(.splash, at: fish.position, power: 0.3) }
        if t > 1.2 { isOver = true }
    }
}
