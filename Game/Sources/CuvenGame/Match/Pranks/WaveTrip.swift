import CuvenCore
import SpriteKit

/// My wave: it rises behind my counter, rolls away over the bay and breaks over the rival's shop.
final class WaveTrip: Caper {
    let kind = Prank.wave, node = SKNode(), behind = SKNode()
    private(set) var isOver = false
    private let s: Scenery, start: CGPoint
    private let crest = Sprite.roller[0].node(z: 1), splash = Sprite.splash[0].node(z: 2), hands = Sprite.handsHold.node(z: 3)
    private var air: Beat, tail: Beat?, ending = Ending.suffered

    init(_ s: Scenery, from p: CGPoint) {
        self.s = s; start = p; air = Beat(-s.flight); behind.addChild(crest); behind.addChild(splash); behind.addChild(hands); splash.isHidden = true; hands.isHidden = true
        s.fx.pop(.wave, at: p); s.play("throw", x: p.x); s.play("tide_1", x: p.x, volume: 0.7)
    }
    func strike() {}
    func end(_ e: Ending) { guard tail == nil else { return }; ending = e; tail = Beat(min(0, air.now)) }
    func update(_ dt: Double) {
        air.step(dt); tail?.step(dt)
        let w = s.table.window, u = s.unit, wide = max(u, w.width / 1640), t = air.now, p = Ease.clamp(1 + (t + 0.0) / s.flight), away = 1 - pow(1 - p, 1.8), foot = CGPoint(x: w.width / 2, y: s.edge - 20 * u), sill = s.shift(s.shop, 0, -44)
        let up = Ease.back(Ease.clamp(p / 0.2), 1.6), k = tail.map(\.now) ?? -1
        crest.position = CGPoint(x: Ease.mix(foot.x, sill.x, away), y: Ease.mix(foot.y, sill.y, away)); crest.show(Sprite.roller[k >= 0 && k < 0.15 ? 1 : 0]); crest.isHidden = k > 0.15
        crest.xScale = wide * CGFloat(Ease.mix(0.8, 0.22, away)); crest.yScale = wide * CGFloat(up * Ease.mix(0.8, 0.24, away) * (t > 0 ? 1.15 + 0.06 * sin(t * 14) : 1))
        guard k >= 0 else { if t > 8 { isOver = true }; return }
        if tail!.hits(0.12) { s.play("roller_hit", x: sill.x, volume: 0.5); if ending == .countered { s.play("clash", x: sill.x, volume: 0.4) } }
        splash.isHidden = k < 0.12; splash.play(Sprite.splash, k - 0.12, fps: 12, once: true); splash.position = s.shift(sill, 0, 30); splash.setScale(u * 0.5); splash.alpha = CGFloat(1 - Ease.ramp(k, 0.5, 0.9))
        hands.isHidden = ending == .suffered || k < 0.12; hands.position = s.shift(s.shop, 0, 6); hands.setScale(u * 0.36); hands.alpha = CGFloat(1 - Ease.ramp(k, 0.9, 1.2))
        if k > 1.3 { isOver = true }
    }
}
