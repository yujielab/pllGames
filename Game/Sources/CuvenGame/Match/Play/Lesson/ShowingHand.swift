import SpriteKit

/// A glove that shows how to touch something: it comes up from below, presses, lifts, and does it again until a real finger comes.
final class ShowingHand {
    enum Gesture { case tap, hold }
    /// The node lies on the place that is touched.
    let node = SKNode()
    private let glove = Sprite.guide[0].node(), ripple = Sprite.holdRing.node(z: -1)
    private var time = 0.0, gesture = Gesture.tap, isOn = false, alpha = 0.0

    init() { node.addChild(ripple); node.addChild(glove); node.isHidden = true; ripple.alpha = 0 }

    func show(_ g: Gesture) { guard !isOn else { return }; isOn = true; gesture = g; time = 0 }
    func hide() { isOn = false }
    /// Another window: one that was leaving would point at nothing there.
    func layout() { if !isOn { alpha = 0 } }

    /// A hand on the left half is a left hand and one on the right half a right hand, unless the edge of the window would cut it off.
    private func isLeft(_ p: CGPoint, _ w: Window, _ room: CGFloat) -> Bool { p.x < w.width / 2 ? p.x - w.safe.left > room : w.width - w.safe.right - p.x < room }
    /// `at` = the place in window points. `scale` = points per art unit.
    func update(_ dt: Double, at p: CGPoint, in w: Window, scale: CGFloat, isCalm: Bool) {
        alpha = Ease.clamp(alpha + (isOn ? dt / 0.2 : -dt / 0.12)); node.isHidden = alpha <= 0; node.alpha = CGFloat(alpha)
        guard !node.isHidden else { return }
        time += dt; node.position = p; node.setScale(scale)
        let stay = gesture == .tap ? 0.14 : 1.3, t = time.truncatingRemainder(dividingBy: 1.36 + stay), down = 0.5, side: CGFloat = isLeft(p, w, 190 * scale) ? -1 : 1
        // up from below, a small wind-up, down; it stays; lifts and waits
        let near = Ease.out(Ease.ramp(t, 0, 0.36)), press = Ease.into(Ease.ramp(t, 0.4, down)) - Ease.inOut(Ease.ramp(t, down + stay, down + stay + 0.24)), away = Ease.inOut(Ease.ramp(t, down + stay + 0.3, 1.36 + stay))
        let isFirst = time < 1.36 + stay, far = isCalm ? 0 : isFirst ? 1 - near : away * 0.45 + (1 - near) * 0.45
        glove.show(Sprite.guide[press > 0.6 ? 1 : 0]); glove.zRotation = side * 0.38
        glove.position = CGPoint(x: side * CGFloat(30 * (1 - press) + 120 * far), y: CGFloat(-26 * (1 - press) - 170 * far))
        glove.xScale = side * CGFloat(1 - 0.06 * press); glove.yScale = CGFloat(1 - 0.06 * press)
        // a rope ring runs outwards from the finger, and stays around it while it holds
        let r = Ease.ramp(t, down, down + (gesture == .tap ? 0.45 : 0.25)), fade = gesture == .tap ? 1 - r : 1 - Ease.ramp(t, down + stay, down + stay + 0.25)
        ripple.setScale(CGFloat(0.25 + 0.65 * Ease.out(r))); ripple.alpha = r > 0 ? CGFloat(fade) : 0; ripple.zRotation = CGFloat(time * 0.6)
    }
}
