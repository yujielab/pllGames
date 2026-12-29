import CuvenCore
import SpriteKit

/// 开火！ One painted word that slams onto the bay when the match begins and is gone half a second later. The numbers before it stand in the soap bubble of the sleeping wave; the wave is startled awake first, and its face is seen before the word covers it.
final class FireWord {
    let node = SKNode()
    /// It has hit the picture, at this place.
    var slams: (CGPoint) -> Void = { _ in }
    private var word: SKNode?, isDown = false, squash = Spring(0, frequency: 3.4, damping: 0.24)
    private static let lands = 0.55, falls = 0.11, stays = 0.4, leaves = 0.15

    /// It stands there, or will in a moment.
    var isUp: Bool { word != nil }
    /// Hung up before the curtain opens; later there is no time for it. `clock` = seconds since the start.
    func layout(_ p: HudPlan, _ s: Sprite, clock: Double) {
        word?.removeFromParent(); word = nil; guard clock < Self.lands + Self.stays else { return }
        let n = SKNode(); n.addChild(s.node(scale: min(p.window.width * 0.42 / s.width, p.bay.height * 0.98 / s.height)))
        n.position = CGPoint(x: p.window.width / 2, y: p.bay.minY + p.bay.height * 0.36); n.isHidden = true; node.addChild(n); word = n; isDown = clock >= Self.lands      // it does not slam twice
    }
    func update(_ dt: Double, clock: Double, isCalm: Bool) {
        let t = clock - Self.lands; guard let n = word, t > -Self.falls else { return }
        let out = Ease.ramp(t, Self.stays, Self.stays + Self.leaves); n.isHidden = false; if out >= 1 { n.removeFromParent(); word = nil; return }
        if t >= 0, !isDown { isDown = true; squash.velocity = 15; slams(n.position) }
        if isCalm { n.alpha = CGFloat(min(Ease.ramp(t, -0.1, 0), 1 - out)); return }
        if t < 0 { let a = 1 + t / Self.falls; n.setScale(CGFloat(1.75 - 0.75 * a * a)); n.zRotation = CGFloat(-0.2 + 0.16 * a); return }
        let q = CGFloat(squash.step(dt)), s = CGFloat(max(0.02, 1 - Ease.windUp(out, 2.2))); n.xScale = (1 + 0.2 * q) * s; n.yScale = (1 - 0.2 * q) * s; n.zRotation = CGFloat(-0.04 + 0.012 * sin(t * 9))
    }
}
