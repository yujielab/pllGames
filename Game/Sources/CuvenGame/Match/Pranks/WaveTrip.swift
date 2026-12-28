import CuvenCore
import SpriteKit

/// My wave: it rises behind my counter, rolls away over the bay and breaks over the rival's shop.
final class WaveTrip: Caper {
    let kind = Prank.wave, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery
    private let crest = Sprite.roller[0].node(z: 1), splash = Sprite.splash[0].node(z: 2), hands = Sprite.handsHold.node(z: 3)
    private var air: Beat, tail: Beat?, ending = Ending.suffered

    init(_ s: Scenery, from p: CGPoint) {
        self.s = s; air = Beat(-s.flight()); for n in [crest, splash, hands] { behind.addChild(n) }; splash.isHidden = true; hands.isHidden = true
        s.fx.pop(.wave, at: p); s.play("throw", x: p.x); s.play("tide_1", x: p.x, volume: 0.7)
    }
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        let u = s.unit, t = air.now, sill = s.shift(s.shop, 0, -44), k = tail.map(\.now) ?? -1
        roll(t, k, sill)
        guard k >= 0 else { isOver = t > 9; return }
        if tail!.hits(0.12) {
            s.play("roller_hit", x: sill.x, volume: 0.5); s.fx.burst(.surf, at: s.shift(sill, 0, 24), power: ending == .countered ? 0.4 : 0.6)
            if ending == .countered { s.play("clash", x: sill.x, volume: 0.4) }
        }
        splash.isHidden = k < 0.12; splash.play(Sprite.splash, k - 0.12, fps: 12, once: true); splash.position = s.shift(sill, 0, 30); splash.setScale(u * (ending == .countered ? 0.4 : 0.7)); splash.alpha = CGFloat(1 - Ease.ramp(k, 0.5, 0.9))
        // the cook over there holds on to his counter
        hands.isHidden = ending == .suffered || k < 0.12; hands.position = s.shift(s.shop, 0, 6); hands.setScale(u * CGFloat(s.isCalm ? 0.36 : Ease.mix(0.5, 0.36, Ease.clamp((k - 0.12) / 0.12)))); hands.alpha = CGFloat(1 - Ease.ramp(k, 0.9, 1.2))
        isOver = k > 1.3
    }
    /// It jumps up at my edge, then gets smaller and smaller, and towers over the shop until it is decided.
    private func roll(_ t: Double, _ k: Double, _ sill: CGPoint) {
        let u = s.unit, w = s.table.window, wide = max(u, w.width / 1640), p = Ease.clamp(1 + t / s.flight()), g = s.glide(p), foot = CGPoint(x: w.width / 2, y: s.edge - 20 * u)
        let away = s.isCalm ? g.way : Ease.ramp(p, 0.1, 1) * (0.35 + 0.65 * Ease.out(Ease.ramp(p, 0.1, 1))), up = s.isCalm ? 1 : Ease.back(Ease.clamp(p / 0.17), 1.6), tower = 1 + 0.55 * Ease.out(Ease.ramp(t, -0.1, 1)) + (t > 0 ? 0.05 * sin(t * 14) * s.swing : 0)
        crest.isHidden = k > 0.15; crest.show(Sprite.roller[k >= 0 ? 1 : 0]); crest.alpha = g.veil
        crest.position = CGPoint(x: Ease.mix(foot.x, sill.x, away), y: Ease.mix(foot.y, sill.y, away))
        crest.xScale = wide * CGFloat(Ease.mix(0.9, 0.22, away)); crest.yScale = wide * CGFloat(max(0.01, up) * Ease.mix(0.8, 0.24, away) * tower)
    }
}
