import CuvenCore
import SpriteKit

/// Three, two, one, fire! Huge painted digits that slam onto the free water, exactly on the second. Every digit kicks the one before it out of the picture; the last one is lifted by my pier, which comes up under it.
final class Countdown {
    let node = SKNode()
    /// A word has hit the picture, at this place: 3, 2, 1, 0 = fire.
    var slams: (Int, CGPoint) -> Void = { _, _ in }
    private final class Word {
        let node = SKNode(), number: Int, half: CGFloat; var squash = Spring(0, frequency: 3.4, damping: 0.24), isDown = false, isGone = false, speed = CGVector.zero, spin: CGFloat = 0
        init(_ n: Int, _ s: Sprite, _ k: CGFloat) { number = n; half = s.height * k / 2; node.addChild(s.node(scale: k)); node.isHidden = true }
    }
    private var words: [Word] = [], plan: HudPlan?

    /// The pictures are hung up before the curtain opens, later there is no time for it. `go` = the word for zero.
    func layout(_ p: HudPlan, go: Sprite, clock: Double) {
        plan = p; words.forEach { $0.node.removeFromParent() }; words = []; guard clock < 0.7 else { return }
        let w = p.window
        for n in [3, 2, 1, 0] {
            let s = n > 0 ? Sprite.digit[n - 1] : go, l = Word(n, s, n > 0 ? w.height * 0.31 / s.height : min(w.width * 0.36 / s.width, p.bay.height * 0.94 / s.height)); l.node.zPosition = CGFloat(3 - n) * 2
            // the digits stand on the water beside the shop: the camera shows who is waiting over there
            l.node.position = n > 0 ? CGPoint(x: w.width * (p.side > 0 ? 0.27 : 0.73), y: w.height * 0.4) : CGPoint(x: w.width / 2, y: p.bay.minY + p.bay.height * 0.4); node.addChild(l.node); words.append(l)
        }
    }
    /// `clock` = seconds since the bell. Everything hangs on it, so the letters hit on time even when the match begins late. `rope` = height of the edge of my pier right now.
    func update(_ dt: Double, clock c: Double, rope: CGFloat, isCalm: Bool) {
        guard !words.isEmpty, let p = plan else { return }
        for w in words where !w.isGone { step(w, c + Double(w.number), dt, p, rope, isCalm) }
        if c > 1.4 { words.forEach { $0.node.removeFromParent() }; words = [] }
    }
    /// `t` = seconds since this word has hit.
    private func step(_ w: Word, _ t: Double, _ dt: Double, _ p: HudPlan, _ rope: CGFloat, _ isCalm: Bool) {
        let n = w.node, last = w.number == 0 ? 0.78 : 1; guard t > -0.11, t < last + 0.7 else { n.isHidden = true; w.isGone = t > 0; return }
        n.isHidden = false; if t >= 0, !w.isDown { w.isDown = true; w.squash.velocity = 15; if t < 0.5 { slams(w.number, n.position) } }
        if w.number > 0, t < last { n.position.y = max(p.window.height * 0.4, rope + w.half * 0.92) }
        if isCalm { n.alpha = CGFloat(min(Ease.ramp(t, -0.1, 0.05), 1 - Ease.ramp(t, last - 0.12, last))); n.isHidden = t >= last; return }
        if t < 0 { let a = Ease.ramp(t, -0.11, 0); n.setScale(CGFloat(1.75 - 0.75 * a * a)); n.zRotation = CGFloat(-0.24 + 0.18 * a); return }
        let q = CGFloat(w.squash.step(dt))
        guard t >= last else { n.xScale = 1 + 0.2 * q; n.yScale = 1 - 0.2 * q; n.zRotation = CGFloat(-0.05 + 0.012 * sin(t * 9)); return }
        if w.number == 0 { let o = Ease.ramp(t, last, last + 0.2); n.setScale(CGFloat(1 + 0.16 * sin(.pi * min(1, o * 1.6)) - Ease.into(o))); n.isHidden = o >= 1; return }
        // the next one has landed here: off it goes
        if w.speed == .zero { w.speed = CGVector(dx: -p.side * p.window.width * 1.5, dy: p.window.height * 1.5); w.spin = p.side * 9 }
        w.speed.dy -= p.window.height * 6.5 * dt; n.position.x += w.speed.dx * dt; n.position.y += w.speed.dy * dt; n.zRotation += w.spin * dt
    }
}
