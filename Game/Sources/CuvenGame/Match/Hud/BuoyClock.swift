import CuvenCore
import SpriteKit

/// The clock on the life ring that hangs from the duel bar. It gets red and beats like a heart in the last thirty seconds, and big in the last ten.
/// Origin = the point of the bar from which it hangs.
final class BuoyClock {
    let node = SKNode()
    private let body = SKNode(), ring = Sprite.lifebuoy.node(), digits = Lettering("", size: 34, color: Palette.navy, face: .digit), urgent = Lettering("", size: 34, color: Palette.hex(0xD92B2B), face: .digit), last = Lettering("", size: 62, color: Palette.hex(0xD92B2B), face: .digit)
    private var swing = Spring(0, frequency: 0.95, damping: 0.1), size = Spring(1, frequency: 2.6, damping: 0.32), beat = Spring(0, frequency: 3.6, damping: 0.2), unit: CGFloat = 1, home = CGPoint.zero, isRed = false, second = -1

    init() { node.addChild(body); body.addChild(ring); for l in [digits, urgent, last] { l.node.zPosition = 1; body.addChild(l.node) }; body.position.y = -57 }
    func layout(_ p: HudPlan) { home = p.clock.at; unit = p.clock.unit }
    /// The bar has been hit, or a finger has poked it: the clock hangs on it and swings.
    func nudge(_ v: Double) { swing.velocity += v }
    func bump(_ v: Double) { beat.velocity += v }

    /// `sag` = how far the rope it hangs on has been pulled down, in points.
    func update(_ dt: Double, left: Double, isHighTide: Bool, sag: CGFloat, isCalm: Bool) {
        let s = max(0, Int(left.rounded(.up))), isLast = s <= 10 && isHighTide, l = isLast ? last : isHighTide ? urgent : digits
        if isHighTide != isRed { isRed = isHighTide; ring.show(isRed ? .lifebuoyRed : .lifebuoy); size.velocity += isRed ? 9 : 0 }
        for o in [digits, urgent, last] { o.node.isHidden = o !== l }; l.set(isLast ? "\(s)" : "\(s / 60):\(s % 60 < 10 ? "0" : "")\(s % 60)")
        if s != second { if second >= 0 { beat.velocity += isLast ? 13 : isRed ? 9 : 2.5; swing.velocity += (s % 2 == 0 ? 1 : -1) * (isLast ? 1.6 : 0.5) }; second = s }
        size.goal = isLast ? 1.34 + 0.012 * Double(10 - s) : isRed ? 1.12 : 1
        guard !isCalm else { size.jump(to: size.goal); node.position = home; body.setScale(unit * CGFloat(size.goal)); body.position.y = -57 * unit * CGFloat(size.goal); node.zRotation = 0; return }
        size.step(dt); swing.step(dt); beat.step(dt); let k = unit * CGFloat(size.value), b = CGFloat(beat.value) * 0.16
        node.position = CGPoint(x: home.x, y: home.y - sag); node.zRotation = CGFloat(swing.value) * 0.1; body.xScale = k * (1 + b); body.yScale = k * (1 + b * 0.8); body.position.y = -57 * k
    }
}
