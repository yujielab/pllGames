import CuvenCore
import SpriteKit

/// The end of a match: one big painted word over the bay, 淹了！ when a shop is under water and 时间到！ at zero. It slams on, and is gone before the wave has its say.
final class LastBell {
    let node = SKNode()
    /// The word has hit the picture, at this place.
    var slams: (CGPoint) -> Void = { _ in }
    /// Seconds since the bell. nil = the match still runs.
    private(set) var time: Double?
    private(set) var isKnockOut = false
    /// When the word stands there. The jaws of the wave shut over the whole window when my shop goes down: it comes back when they have opened again.
    private var shows: [(from: Double, to: Double)] = []
    private var word: SKNode?, isDown = false, squash = Spring(0, frequency: 3.4, damping: 0.26), plan: HudPlan?

    /// The bar and the portraits have left the picture, 0...1. After a full match they stay: they are the audience of the wave.
    func gone(_ isCalm: Bool) -> Double { guard let time, isKnockOut else { return 0 }; return Ease.ramp(time, 0.42, isCalm ? 0.6 : 0.72) }

    func layout(_ p: HudPlan) { plan = p; if let w = word { w.position = place(p) } }
    private func place(_ p: HudPlan) -> CGPoint { let w = p.window; return isKnockOut ? CGPoint(x: w.width / 2, y: w.height * 0.72) : CGPoint(x: p.clock.at.x, y: p.clock.at.y - 170 * p.clock.unit - w.height * 0.1) }

    func strike(isKnockOut k: Bool, winner: Side?, word s: Sprite) {
        guard time == nil, let p = plan else { return }
        time = 0; isKnockOut = k; shows = !k ? [(0.05, 0.5)] : winner == .me ? [(0.4, 1.85)] : [(0.34, 0.64), (2.5, 9)]
        let w = p.window, n = SKNode(); n.addChild(s.node(scale: min(w.width * (k ? 0.52 : 0.36) / s.width, w.height * (k ? 0.42 : 0.24) / s.height))); n.isHidden = true; n.position = place(p); node.addChild(n); word = n
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let t0 = time else { return }
        time = t0 + dt; guard let n = word else { return }
        guard let show = shows.first(where: { t0 + dt < $0.to + 0.13 }) else { n.removeFromParent(); word = nil; return }
        let t = t0 + dt - show.from, out = Ease.ramp(t0 + dt, show.to, show.to + 0.13); n.isHidden = t < -0.1 || out >= 1; guard !n.isHidden else { isDown = false; return }
        if isCalm { n.alpha = CGFloat(min(Ease.ramp(t, 0, 0.12), 1 - out)); return }
        if t < 0 { let a = 1 + t / 0.1; n.setScale(CGFloat(1.8 - 0.8 * a * a)); n.zRotation = CGFloat(0.12 - 0.1 * a); return }
        if !isDown { isDown = true; squash.velocity = 15; slams(n.position) }
        let q = CGFloat(squash.step(dt)), s = CGFloat(max(0.02, 1 - Ease.windUp(out, 2))); n.xScale = (1 + 0.2 * q) * s; n.yScale = (1 - 0.2 * q) * s; n.zRotation = CGFloat(0.02 + 0.014 * sin(t * 8))
    }
}
