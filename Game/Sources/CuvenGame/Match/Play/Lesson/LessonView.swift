import CuvenCore
import SpriteKit

/// What the lesson puts over the match: evening light with one bright place, the glove that shows the touch, and the teacher's words.
final class LessonView {
    /// Something that lies in the light, in window points.
    struct Spot { var at: CGPoint, width: CGFloat, height: CGFloat }

    /// The dark plate belongs under the boards at the top; hand and words lie over them.
    let back = SKNode(), front = SKNode()
    let speech: Speech, hand = ShowingHand()
    private let table: Table, hole = Sprite.iris.node(), strips = (0 ..< 4).map { _ in SKSpriteNode(color: Palette.hex(0x0B2547), size: CGSize(width: 1, height: 1)) }
    private var x = Spring(0, frequency: 1.9, damping: 0.86), y = Spring(0, frequency: 1.9, damping: 0.86), w = Spring(0, frequency: 1.9, damping: 0.8), h = Spring(0, frequency: 1.9, damping: 0.8)
    private var dark = 0.0, isLit = false, jolt = Spring(0, frequency: 5, damping: 0.3)
    /// Seconds since something was praised: then it is nearly as bright as day for half a second.
    private var sincePraise = 9.0

    init(_ t: Table) {
        table = t; speech = Speech(t, .rival)
        back.addChild(hole); strips.forEach { $0.alpha = 0.6; $0.anchorPoint = .zero; back.addChild($0) }
        front.addChild(speech.node); front.addChild(hand.node); hand.node.zPosition = 10; back.isHidden = true
    }
    /// The light gives a start: here, not there.
    func nudge() { jolt.velocity = 5 }
    /// Well done: everybody shall see how glad the teacher is.
    func shine() { sincePraise = 0 }
    /// The next frame puts everything at its place without a movement.
    func layout() { isLit = false; speech.layout() }

    /// `light` = what lies in the light, nil = broad daylight. `finger` = where the glove points.
    func update(_ dt: Double, light: Spot?, finger: CGPoint?) {
        speech.update(dt)
        dark = Ease.clamp(dark + (light == nil ? -dt : dt) / 0.45); back.isHidden = dark <= 0; sincePraise += dt
        back.alpha = CGFloat(Ease.inOut(dark) * (1 - 0.7 * Ease.ramp(sincePraise, 0, 0.12) * (1 - Ease.inOut(Ease.ramp(sincePraise, 0.57, 0.9)))))
        if let s = light {
            x.goal = Double(s.at.x); y.goal = Double(s.at.y); w.goal = Double(s.width) * 0.66; h.goal = Double(s.height) * 0.66
            if !isLit || table.isCalm && dark < 1 { isLit = true; for k in [\LessonView.x, \.y] { self[keyPath: k].jump(to: self[keyPath: k].goal) }; w.jump(to: w.goal); h.jump(to: h.goal); if !table.isCalm, dark < 0.5 { w.value *= 4; h.value *= 4 } }
        }
        if !back.isHidden { for k in [\LessonView.x, \.y, \.w, \.h] { self[keyPath: k].step(dt) }; place(1 + CGFloat(jolt.step(dt)) * 0.3) }
        let p = finger ?? hand.node.position
        hand.update(dt, at: p, isLeft: p.x < table.window.width / 2, scale: table.fx.unit * 0.86, isCalm: table.isCalm)
    }
    /// The round window with its soft edge, and four plain strips around it. All edges on whole points, so that no line shows between them.
    private func place(_ swell: CGFloat) {
        let size = table.window.size, half = CGSize(width: CGFloat(w.value) / 116 * 256 * swell, height: CGFloat(h.value) / 116 * 256 * swell)
        let l = (CGFloat(x.value) - half.width).rounded(), r = max(l + 2, (CGFloat(x.value) + half.width).rounded()), b = (CGFloat(y.value) - half.height).rounded(), t = max(b + 2, (CGFloat(y.value) + half.height).rounded())
        hole.position = CGPoint(x: (l + r) / 2, y: (b + t) / 2); hole.xScale = (r - l) / 512; hole.yScale = (t - b) / 512
        let lo = max(0, l), hi = min(size.width, r)
        for (s, q) in zip(strips, [CGRect(x: 0, y: 0, width: l, height: size.height), CGRect(x: r, y: 0, width: size.width - r, height: size.height), CGRect(x: lo, y: 0, width: hi - lo, height: b), CGRect(x: lo, y: t, width: hi - lo, height: size.height - t)]) {
            s.isHidden = q.size.width <= 0 || q.size.height <= 0; if !s.isHidden { s.position = q.origin; s.size = q.size }
        }
    }
}
