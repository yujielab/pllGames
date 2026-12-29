import CuvenCore
import SpriteKit

/// The end of a match: one big painted word. 时间到！ stands under the ringing clock for half a second. 淹了！ waits until the mouth of the wave is shut and it has been quiet for a moment, and the burp blows it out of the picture.
final class LastBell {
    /// `front` = 时间到！ stands in front of the last burger, its plate and its slip, which fly away just then.
    let node = SKNode(), front = SKNode()
    /// The word has hit the picture, at this place.
    var slams: (CGPoint) -> Void = { _ in }
    /// Without camera moves: from where to where the wave that has swallowed his shop has its eyes. nil = the camera goes there and has them in the middle.
    var eyes: () -> ClosedRange<CGFloat>? = { nil }
    /// Seconds since the end. nil = the match still runs.
    private(set) var time: Double?
    private(set) var isKnockOut = false
    /// The seconds in which the boards leave. nil = nobody knows yet who has won.
    private var leaves: (from: Double, to: Double)?
    /// `page` = the word with its drops, in the size of the window. `wide` = its width in a window, `drawn` = the one for which it has been drawn.
    private let page = SKNode()
    private var wide: (HudPlan) -> CGFloat = { _ in 1 }, drawn: CGFloat = 1
    private var word: SKNode?, winner: Side?, isDown = false, squash = Spring(0, frequency: 3.4, damping: 0.26), plan: HudPlan?, drops: [(node: SKSpriteNode, at: Double, speed: Double)] = []
    /// Counted from the knock-out, the same on both phones, see `World`: the bite is at 1.25, the burp at 2.1.
    private static let drowned = (from: 1.55, to: 2.1), over = (from: 0.05, to: 0.6)

    /// Bar, portraits and clock have left the picture, 0...1. They go as soon as it is decided: at a knock-out at once, after a full match behind the water that covers everything while the wave falls. From then on the picture belongs to its face.
    var gone: Double { guard let time, let leaves else { return 0 }; return Ease.ramp(time, leaves.from, leaves.to) }
    /// The verdict falls in so many seconds.
    /// `early` = the wave comes at my own glass first, and its face must be seen.
    func decide(in s: Double, early: Double = 0) { let t = (time ?? 0) + s - early; leaves = (t + 0.02, t + 0.16) }

    func layout(_ p: HudPlan) { plan = p; if let w = word { w.position = place(p); page.setScale(wide(p) / drawn) } }
    /// Whoever has won reads it in the free sky on his own side, away from the sinking shop. For the other one the mouth is shut round everything: it stands in the dark, above the two eyes.
    private func place(_ p: HudPlan) -> CGPoint {
        let w = p.window; guard isKnockOut else { return CGPoint(x: p.clock.at.x, y: p.clock.at.y - 170 * p.clock.unit - w.height * 0.1) }
        guard winner == .me else { return CGPoint(x: w.width / 2, y: w.height * 0.67) }
        let room = min(0.31 * w.width, 0.54 * w.height), half = wide(p) / 2, x = max(w.safe.left + 0.012 * w.width + room / 2, half), own = p.side > 0 ? x : w.width - x
        // without camera moves the wave may have its eyes just there: then on the other side of them
        let isTaken = eyes()?.overlaps(own - half ... own + half) ?? false; return CGPoint(x: isTaken ? w.width - own : own, y: w.height * 0.94 - 0.30 * room)
    }
    func strike(isKnockOut k: Bool, winner v: Side?, word s: Sprite, isWide: Bool) {
        guard time == nil, let p = plan else { return }
        time = 0; isKnockOut = k; winner = v; leaves = k ? (0.15, 0.5) : nil
        wide = { let w = $0.window; return !k ? min(w.width * 0.36, w.height * 0.24 * s.width / s.height) : isWide ? w.width * 0.33 : min(0.31 * w.width, 0.54 * w.height) }; drawn = wide(p)
        let n = SKNode(), size = drawn / s.width; n.addChild(page); page.addChild(s.node(scale: size)); n.isHidden = true; n.position = place(p); (k ? node : front).addChild(n); word = n; guard k else { return }
        for (i, d) in Sprite.wordDrop.enumerated() { let o = d.node(at: CGPoint(x: (CGFloat(i) - 1) * drawn * 0.3, y: -s.height * size * 0.42), scale: size, z: -1); o.isHidden = true; page.addChild(o); drops.append((o, 0.06 + 0.09 * Double(i), 0)) }
    }
    func update(_ dt: Double, isCalm: Bool) {
        guard let t0 = time else { return }
        time = t0 + dt; guard let n = word, let p = plan else { return }
        let show = isKnockOut ? Self.drowned : Self.over, t = t0 + dt - show.from, out = Ease.ramp(t0 + dt, show.to, show.to + (isKnockOut ? 0.15 : 0.1)); if out >= 1 { n.removeFromParent(); word = nil; drops = []; return }
        n.isHidden = t < -0.16; guard !n.isHidden else { return }
        if t >= 0, !isDown { isDown = true; squash.velocity = 15; slams(n.position) }
        if isCalm { n.alpha = CGFloat(min(Ease.ramp(t, 0, 0.12), 1 - out)); return }
        let tilt: CGFloat = isKnockOut ? 0.07 : 0.02; if t < 0 { let a = 1 + t / 0.16; n.setScale(CGFloat(1.6 - 0.6 * a * a)); n.zRotation = tilt + CGFloat(0.1 - 0.1 * a); return }
        let q = CGFloat(squash.step(dt)); n.xScale = 1 + 0.2 * q; n.yScale = 1 - 0.2 * q; n.zRotation = tilt + CGFloat(0.014 * sin(t * 8)); fall(t, dt); guard out > 0 else { return }
        if isKnockOut { let home = place(p), o = CGFloat(Ease.into(out)); n.position = CGPoint(x: home.x - p.side * p.window.width * 0.8 * o, y: home.y + 30 * o); n.xScale *= 1 + 0.5 * o; n.zRotation += p.side * 0.5 * o } else { n.setScale(CGFloat(max(0.02, 1 - Ease.windUp(out, 2)))) }
    }
    private func fall(_ t: Double, _ dt: Double) { for i in drops.indices where t > drops[i].at { let d = drops[i]; d.node.isHidden = false; drops[i].speed += 1500 * dt; d.node.position.y -= CGFloat(drops[i].speed * dt) } }
}
