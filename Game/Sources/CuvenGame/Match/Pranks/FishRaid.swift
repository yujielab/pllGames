import CuvenCore
import SpriteKit

/// A live fish lands on my board, flops about and winds up for a slap. A touch sends it back. Every round it is faster and fatter.
final class FishRaid: Caper {
    let kind = Prank.fish, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, leg: Int, flight: Double
    private let fish = Sprite.fishFly[0].node(z: 4), shadow = Sprite.gullShadow.node(z: 1), puddle = Sprite.puddle.node(z: 2), ring = Sprite.stars[0].node(z: 5)
    private var air: Beat, tail: Beat?

    init(_ s: Scenery, leg: Int, age: Double) {
        self.s = s; self.leg = leg; air = Beat(age); flight = max(0.3, -age)
        for n in [shadow, puddle, fish, ring] { node.addChild(n) }
        puddle.isHidden = true; ring.isHidden = true; s.play("fish_fly", x: s.shop.x)
    }
    private var board: CGPoint { s.shift(s.table.point(.burgerTop), 0, -6) }
    var target: CGPoint? { tail == nil && air.now > -0.3 ? s.shift(fish.position, 0, air.now < 0 ? 0 : 60) : nil }
    func strike() { air.jump(to: 0) }
    /// Sent back: from here on it is a `FishTrip`.
    func end(_ e: Ending) { guard tail == nil else { return }; if e == .countered { isOver = true } else { tail = Beat(0) } }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt); let u = s.unit, t = air.now, size = u * FishTrip.size(leg), fat = leg >= 2
        if let k = tail { slap(k); return }
        if t < 0 {
            let p = Ease.clamp(1 + t / flight), a = s.shift(s.shop, 0, 20), b = board, high = max(a.y, b.y) + 330 * u
            fish.position = CGPoint(x: Ease.mix(a.x, b.x, p), y: (1 - p) * (1 - p) * a.y + 2 * p * (1 - p) * high + p * p * b.y)
            fish.play(fat ? [.fishPuffed] : Sprite.fishFly, t + 9, fps: 10); fish.squash(size * CGFloat(Ease.mix(Double(Scenery.far), 1, pow(p, 1.5))), 0); fish.zRotation = CGFloat(1 - p) * 2 * .pi * 1.5
            shadow.position = b; shadow.alpha = CGFloat(p) * 0.9; shadow.setScale(u * CGFloat(0.4 + 0.8 * p))
            if air.hits(-flight * 0.8) { s.play("incoming", x: b.x, rate: max(1, 1.5 / flight)) }
            return
        }
        let window = s.table.defence?.window ?? 1.5, wind = t > window - 0.3
        if air.hits(0) { s.play("fish_flop_0", x: board.x); s.fx.burst(.water, at: board, power: 1.2); s.fx.shout(s.table.say(Say.Match.fish), at: s.call, .prank, hold: window); if fat { s.play("puff", x: board.x) } }
        if air.hits(window * 0.4) { s.play("fish_flop_1", x: board.x) }
        puddle.isHidden = false; puddle.position = s.shift(board, 0, -4); puddle.setScale(u * CGFloat(Ease.back(Ease.clamp(t / 0.25))) * 0.8); shadow.isHidden = true
        let hop = abs(sin(t * 9)) * 26 * (wind ? 0 : 1)
        fish.zRotation = wind ? 0 : CGFloat(sin(t * 18)) * 0.08; fish.position = s.shift(board, 0, CGFloat(hop))
        fish.play(fat ? [.fishPuffed] : wind ? [Sprite.fishSlap[0]] : Sprite.fishFlop, t, fps: 10)
        fish.squash(size * CGFloat(fat ? 1 + 0.05 * sin(t * 22) : 1), CGFloat(0.28 * exp(-t * 9) * cos(t * 30) - (wind ? 0.08 : 0)))
    }
    private func slap(_ k: Beat) {
        let u = s.unit, size = u * FishTrip.size(leg), t = k.now, b = board, hit = s.shift(b, 90, 40)
        if k.hits(0) { s.play("fish_slap", x: b.x); s.fx.burst(.impact, at: hit, power: 1.3, inFront: true); s.fx.burst(.stars, at: hit, power: 1.3, inFront: true); s.fx.burst(.water, at: hit); s.fx.flash(alpha: 0.4, duration: 0.14) }
        if k.hits(0.2) { s.play("stun", x: b.x) }
        ring.isHidden = t < 0.15 || t > 1.5; ring.play(Sprite.stars, t, fps: 8); ring.setScale(u * 1.3); ring.position = s.shift(b, 0, 150)
        puddle.alpha = CGFloat(1 - Ease.ramp(t, 1.1, 1.6))
        if t < 0.75 { fish.show(Sprite.fishSlap[1]); fish.zRotation = CGFloat(sin(t * 24)) * 0.06; fish.position = b; fish.squash(size, CGFloat(0.3 * exp(-t * 8) * cos(t * 32))); return }
        // laughs, then jumps back into the water behind the counter
        let p = Ease.clamp((t - 0.75) / 0.6), end = CGPoint(x: s.gap.x, y: s.edge - 10 * u)
        fish.show(Sprite.fishFly[Int(t * 10) % 2]); fish.position = CGPoint(x: Ease.mix(b.x, end.x, p), y: Ease.mix(b.y, end.y, p) + 4 * 240 * Double(u) * p * (1 - p)); fish.zRotation = CGFloat(-p) * 1.2; fish.squash(size * CGFloat(1 - 0.45 * p), 0); fish.alpha = CGFloat(1 - Ease.ramp(p, 0.94, 1))
        if k.hits(1.34) { s.fx.burst(.splash, at: end, power: 0.6) }
        if t > 1.7 { isOver = true }
    }
}
