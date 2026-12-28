import CuvenCore
import SpriteKit

/// The clock on the life ring that hangs from the duel bar. It gets red and beats like a heart in the last thirty seconds, and big in the last ten.
final class BuoyClock {
    let node = SKNode()
    private let body = SKNode(), ring = Sprite.lifebuoy.node(), digits = Lettering("", size: 34, color: Palette.navy, face: .digit), urgent = Lettering("", size: 34, color: Palette.hex(0xD92B2B), face: .digit)
    private var swing = Spring(0, frequency: 0.9, damping: 0.12), size = Spring(1, frequency: 2.6, damping: 0.35), beat = 0.0, unit: CGFloat = 1, isRed = false

    init() { node.addChild(body); body.addChild(ring); for l in [digits, urgent] { l.node.zPosition = 1; body.addChild(l.node) }; urgent.node.isHidden = true }
    func layout(_ p: HudPlan) { node.position = p.clock.at; unit = p.clock.unit }
    /// The bar has been hit, the clock hangs on it.
    func nudge(_ v: Double) { swing.velocity += v }
    func tick(_ n: Int) { beat = 1; size.velocity += n <= 10 ? 3 : 1.5 }

    func update(_ dt: Double, left: Double, isHighTide: Bool, isCalm: Bool) {
        let s = Int(left.rounded(.up)), last = s <= 10, text = last ? "\(s)" : "\(s / 60):\(s % 60 < 10 ? "0" : "")\(s % 60)", l = isHighTide ? urgent : digits
        if isHighTide != isRed { isRed = isHighTide; ring.show(isRed ? .lifebuoyRed : .lifebuoy); digits.node.isHidden = isRed; urgent.node.isHidden = !isRed; size.velocity += 5 }
        l.set(text); l.node.setScale(last ? 1.7 : 1)
        size.goal = last ? 1.3 : isRed ? 1.12 : 1; size.step(dt); swing.step(dt); beat = max(0, beat - dt * 3)
        body.setScale(unit * CGFloat(isCalm ? size.goal : size.value + 0.05 * beat)); body.zRotation = isCalm ? 0 : CGFloat(swing.value) * 0.1
    }
}
