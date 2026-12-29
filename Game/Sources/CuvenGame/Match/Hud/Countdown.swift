import CuvenCore
import SpriteKit

/// Three, two, one, fire! Huge letters that slam onto the picture, exactly on the second. Every digit kicks the one before it out of the picture.
final class Countdown {
    let node = SKNode()
    /// A word has hit the picture, at this place: 3, 2, 1, 0 = fire.
    var slams: (Int, CGPoint) -> Void = { _, _ in }
    private final class Word {
        let node = SKNode(), number: Int; var squash = Spring(0, frequency: 3.4, damping: 0.24), isDown = false, isGone = false, speed = CGVector.zero, spin: CGFloat = 0
        /// Two layers of letters: the darker one below shows as an edge at the lower right, so that they look thick.
        init(_ n: Int, _ text: String, size: CGFloat, color: (front: SKColor, edge: SKColor), wide: CGFloat) {
            number = n; let face: Face = n > 0 ? .digit : .sign, low = Lettering(text, size: size, color: color.edge, face: face, outline: (Palette.ink, size * 0.08), shadow: (Palette.ink, CGVector(dx: size * 0.03, dy: -size * 0.065)), maxWidth: wide), top = Lettering(text, size: size, color: color.front, face: face, maxWidth: wide)
            top.node.position = CGPoint(x: -size * 0.012, y: size * 0.026); top.node.zPosition = 0.5; node.addChild(low.node); node.addChild(top.node); node.isHidden = true
        }
    }
    private var words: [Word] = [], plan: HudPlan?

    /// The letters are painted before the curtain opens, later there is no time for it.
    func layout(_ p: HudPlan, go: String, clock: Double) {
        plan = p; words.forEach { $0.node.removeFromParent() }; words = []; guard clock < 0.7 else { return }
        let w = p.window, yellow = (front: Palette.yellow, edge: Palette.hex(0xF08A1D)), colors = [yellow, (Palette.coral, Palette.hex(0xC22F3D)), (Palette.hex(0xFFA13C), Palette.hex(0xD9571F)), yellow], tall = min(w.height * 0.56, w.width * 0.34)
        for n in [3, 2, 1, 0] {
            let l = Word(n, n > 0 ? "\(n)" : go, size: n > 0 ? tall : min(p.bay.height * 0.6, p.bay.width * 0.19), color: colors[n], wide: p.bay.width * 0.8); l.node.zPosition = CGFloat(3 - n) * 2
            // the digits leave the middle free: the camera shows who is waiting over there
            l.node.position = n > 0 ? CGPoint(x: w.width * (p.side > 0 ? 0.19 : 0.81), y: w.height * 0.46) : CGPoint(x: w.width / 2, y: p.bay.midY); node.addChild(l.node); words.append(l)
        }
    }
    /// `clock` = seconds since the bell. Everything hangs on it, so the letters hit on time even when the match begins late.
    func update(_ dt: Double, clock c: Double, isCalm: Bool) {
        guard !words.isEmpty, let p = plan else { return }
        for w in words where !w.isGone { step(w, c, c + Double(w.number), dt, p, isCalm) }
        if c > 1.4 { words.forEach { $0.node.removeFromParent() }; words = [] }
    }
    /// `t` = seconds since this word has hit.
    private func step(_ w: Word, _ clock: Double, _ t: Double, _ dt: Double, _ p: HudPlan, _ isCalm: Bool) {
        let n = w.node, last = w.number == 0 ? 0.78 : 1; guard t > -0.11, t < last + 0.7 else { n.isHidden = true; w.isGone = t > 0; return }
        n.isHidden = false; if t >= 0, !w.isDown { w.isDown = true; w.squash.velocity = 15; if t < 0.5 { slams(w.number, n.position) } }
        if isCalm { n.alpha = CGFloat(min(Ease.ramp(t, -0.1, 0.05), 1 - Ease.ramp(t, last - 0.12, last))); n.isHidden = t >= last; return }
        if t < 0 { let a = Ease.ramp(t, -0.11, 0); n.setScale(CGFloat(1.75 - 0.75 * a * a)); n.zRotation = CGFloat(-0.24 + 0.18 * a); return }
        let q = CGFloat(w.squash.step(dt))
        guard t >= last else { n.xScale = 1 + 0.2 * q; n.yScale = 1 - 0.2 * q; n.zRotation = CGFloat(-0.06 + 0.012 * sin(t * 9)); return }
        if w.number == 0 { let o = Ease.ramp(t, last, last + 0.2); n.setScale(CGFloat(1 + 0.16 * sin(.pi * min(1, o * 1.6)) - Ease.into(o))); n.isHidden = o >= 1; return }
        // the next one has landed here: off it goes
        if w.speed == .zero { w.speed = CGVector(dx: -p.side * p.window.width * 1.5, dy: p.window.height * 1.5); w.spin = p.side * 9 }
        w.speed.dy -= p.window.height * 6.5 * dt; n.position.x += w.speed.dx * dt; n.position.y += w.speed.dy * dt; n.zRotation += w.spin * dt
    }
}
