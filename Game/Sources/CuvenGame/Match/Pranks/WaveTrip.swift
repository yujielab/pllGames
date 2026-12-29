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
    var middle: CGPoint { CGPoint(x: crest.position.x, y: crest.position.y + 170 * crest.yScale) }
    var size: CGFloat { crest.xScale }

    /// It bounces off his counter and runs home crying.
    var rebound: CGPoint? { ending == .countered && tail?.hits(0.3) == true ? s.shift(s.shop, 0, -44) : nil }

    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        let u = s.unit, t = air.now, sill = s.shift(s.shop, 0, -44), k = tail.map(\.now) ?? -1
        roll(t, k, sill)
        guard k >= 0 else { isOver = t > 9; return }
        if tail?.hits(0.12) == true {
            if ending == .suffered { s.struck(.rival, .wave) }
            s.play("roller_hit", x: sill.x, volume: 0.2); s.fx.burst(.surf, at: s.shift(sill, 0, 24), power: ending == .countered ? 0.5 : 0.95)
            if ending == .countered { s.play("clash", x: sill.x, volume: 0.1) }
        }
        splash.isHidden = k < 0.12; splash.play(Sprite.splash, k - 0.12, fps: 12, once: true); splash.position = s.shift(sill, 0, 30); splash.setScale(u * (ending == .countered ? 0.6 : 1.1)); splash.alpha = CGFloat(1 - Ease.ramp(k, 0.5, 0.9))
        // the cook over there holds on to his counter
        hands.isHidden = ending == .suffered || k < 0.12; hands.position = s.shift(s.shop, 0, 6); hands.setScale(u * CGFloat(s.isCalm ? 0.36 : Ease.mix(0.5, 0.36, Ease.clamp((k - 0.12) / 0.12)))); hands.alpha = CGFloat(1 - Ease.ramp(k, 0.9, 1.2))
        isOver = k > 1.3
    }
    /// It jumps up at my edge and gets smaller and smaller; at his window it rears up until its crest stands over his cap, hangs there, and falls when it is decided.
    private func roll(_ t: Double, _ k: Double, _ sill: CGPoint) {
        let w = s.table.window, wide = max(s.unit, w.width / 1640), p = Ease.clamp(1 + t / s.flight()), g = s.glide(p), unit = Double(wide * Scenery.crest)
        let away = s.isCalm ? g.way : Ease.ramp(p, 0.1, 1) * (0.35 + 0.65 * Ease.out(Ease.ramp(p, 0.1, 1))), up = s.isCalm ? 1 : Ease.back(Ease.clamp(p / 0.17), 1.6), window = Double(s.table.kitchen.rules.pranks.wave.window) / 1000
        let rears = Ease.back(Ease.ramp(t, window - 0.5, window - 0.2), 1.4), falls = Ease.into(Ease.ramp(k, 0, 0.12)), tremble = t > window - 0.2 ? 0.03 * sin(t * 40) * s.swing : 0, big = 0.3 + (s.isCalm ? 0.18 : 0.18 * rears)
        crest.isHidden = k > 0.14; crest.show(Sprite.roller[k >= 0 ? 1 : 0]); crest.alpha = g.veil
        let grown: Double = Ease.mix(0.8 * unit, Double(sill.y - s.edge) + big * unit, away), high: Double = grown * up * (1 + tremble) * (1 - 0.6 * falls)
        let broad: Double = Ease.mix(0.9, 0.28 + 0.4 * (big - 0.3), away) * (1 + 0.2 * falls), x: Double = Ease.mix(Double(w.width) / 2, Double(sill.x), away)
        s.stand(crest, x: CGFloat(x), top: s.edge + CGFloat(high), wide: wide * CGFloat(broad))
    }
}
