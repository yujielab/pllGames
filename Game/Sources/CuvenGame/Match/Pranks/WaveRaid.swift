import CuvenCore
import SpriteKit

/// A roller comes from the other shop and breaks over my counter. Whoever keeps a finger down holds the board.
final class WaveRaid: Caper {
    let kind = Prank.wave, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let crest = Sprite.roller[0].node(z: 1), water = Sprite.roller[2].node(z: 20), ring = Sprite.holdRing.node(z: 30), hands = Sprite.handsHold.node(z: 31)
    private var air: Beat, tail: Beat?, ending = Ending.suffered, held = 0.0, grip = Spring(0, frequency: 5, damping: 0.45)

    init(_ s: Scenery, age: Double) {
        self.s = s; air = Beat(age); behind.addChild(crest); for n in [water, ring, hands] { node.addChild(n); n.isHidden = true }
    }
    func strike() { air.jump(to: 0) }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(0) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        let w = s.table.window, u = s.unit, t = air.now, window = s.table.defence?.window ?? 1.3, wide = max(u, w.width / 1640), foot = CGPoint(x: w.width / 2, y: s.edge)
        let board = CGPoint(x: s.table.point(.board).x, y: s.table.point(.board).y + 40 * u)
        // the crest: small at the other shop, then it towers behind my counter
        let p = Ease.clamp(1 + t / s.flight), near = pow(p, 1.8), rise = Ease.ramp(t, 0, window)
        crest.isHidden = tail != nil && tail!.now > 0.12
        crest.show(Sprite.roller[tail == nil ? 0 : 1]); crest.position = CGPoint(x: Ease.mix(s.shop.x, foot.x, near), y: Ease.mix(s.shop.y - 30 * u, foot.y, near))
        crest.xScale = wide * CGFloat(Ease.mix(0.2, 1, near)); crest.yScale = wide * CGFloat(Ease.mix(0.14, 0.72, near) + 0.42 * rise + 0.02 * sin(t * 16)); crest.alpha = CGFloat(Ease.ramp(p, 0, 0.12))
        if air.hits(-1.7) { s.play("incoming", x: s.shop.x, volume: 0.8) }
        if air.hits(window - 1.5) { s.play("roller") }
        if air.hits(-0.5) { s.fx.shout(s.table.say(Say.Match.wave), at: s.call, .prank, hold: window + 0.3) }
        // the ring asks for a finger, the hands answer it
        let progress = s.table.defence?.progress ?? (tail != nil && ending == .countered ? 1 : 0), isHolding = progress > held; if tail == nil { held = progress }
        let holds = tail == nil ? isHolding || progress >= 1 : ending == .countered && tail!.now < 1.1
        if holds, grip.goal == 0 { s.play("hold", x: board.x, rate: 1.2) }
        grip.goal = holds ? 1 : 0; grip.step(dt)
        ring.isHidden = t < -0.5 || tail != nil && tail!.now > 0.25
        let beat = 1 + 0.09 * CGFloat(sin(t * 12)); ring.position = board; ring.setScale(u * 1.55 * CGFloat(Ease.back(Ease.clamp((t + 0.5) / 0.25))) * (holds ? 0.86 : beat)); ring.zRotation = CGFloat(t) * 0.5; ring.alpha = CGFloat(1 - Ease.ramp(tail?.now ?? 0, 0, 0.25))
        hands.isHidden = grip.value < 0.03; hands.position = CGPoint(x: board.x, y: board.y - 34 * u); hands.setScale(u * CGFloat(1.5 - 0.5 * grip.value)); hands.alpha = CGFloat(Ease.clamp(grip.value * 1.6))
        if let k = tail { crash(k, foot, board, wide) }
    }
    private func crash(_ k: Beat, _ foot: CGPoint, _ board: CGPoint, _ wide: CGFloat) {
        let t = k.now, u = s.unit
        if k.hits(0.1) {
            s.play("roller_hit"); for x in [0.12, 0.38, 0.64, 0.9] { s.fx.burst(.splash, at: CGPoint(x: s.table.window.width * CGFloat(x), y: foot.y - 30 * u), power: ending == .countered ? 0.7 : 1, inFront: true) }
        }
        if ending == .countered, k.hits(0.45) { s.play("clash", x: board.x, volume: 0.7); s.fx.shout(s.table.say(Say.Match.steady), at: s.call, .good, hold: 0.7); s.fx.burst(.spark, at: s.shift(board, 0, 40), power: 1.1) }
        water.isHidden = t < 0.12; water.position = foot
        let i = t < 0.28 ? 2 : t < 0.6 ? 3 : 4; water.show(Sprite.roller[i]); water.xScale = wide; water.yScale = s.edge / 560 * (i == 2 ? 0.9 : 1); water.alpha = (ending == .countered ? 0.75 : 1) * CGFloat(1 - Ease.ramp(t, i == 4 ? 1.0 : 9, 1.7))
        if t > 1.8 { isOver = true }
    }
}
