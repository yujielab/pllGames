import CuvenCore
import SpriteKit

/// The clock on the life ring that hangs from the mark in the middle of the duel bar. Whoever cannot read digits sees the sea rise inside the ring: empty at the start, full when the high tide begins. It gets red and beats like a heart in the last thirty seconds, shows one big digit in the last ten, jumps at three, two and one, and swells and rings at zero. In the lesson it stays away.
/// Origin = the point from which it hangs.
final class BuoyClock {
    let node = SKNode()
    private let body = SKNode(), ring = Sprite.lifebuoy.node(), digits = Lettering("", size: 34, color: Palette.navy, face: .digit), urgent = Lettering("", size: 34, color: Palette.hex(0xA3141E), face: .digit), last = Lettering("", size: 62, color: Palette.hex(0xA3141E), face: .digit), water = Sprite.clockWater[0].node(z: 0.5)
    private var swing = Spring(0, frequency: 0.95, damping: 0.1), size = Spring(1, frequency: 2.6, damping: 0.32), beat = Spring(0, frequency: 3.6, damping: 0.2), unit: CGFloat = 1, home = CGPoint.zero, isRed = false, second = -1, level = 0
    /// Seconds since it has begun to ring. nil = time is left.
    private var alarm: Double?
    /// How far it has come down: nobody has to hurry in the lesson, it drops in with the first real match.
    private var arrival = 1.0

    init() { node.addChild(body); body.addChild(ring); body.addChild(water); for l in [digits, urgent, last] { l.node.zPosition = 1; body.addChild(l.node) }; body.position.y = -57 }
    func layout(_ p: HudPlan) { home = p.clock.at; unit = p.clock.unit }
    /// The bar has been hit, or a finger has poked it: the clock hangs on it and swings.
    func nudge(_ v: Double) { swing.velocity += v }
    func bump(_ v: Double) { beat.velocity += v }
    /// Zero! It rings for half a second and is gone.
    func toll() { if alarm == nil { alarm = 0 } }

    /// `rise` = how much of the time until the high tide is over, 0...1. `sag` = how far the rope it hangs on has been pulled down, in points.
    func update(_ dt: Double, left: Double, rise: Double, isHighTide: Bool, isAway: Bool, sag: CGFloat, isCalm: Bool) {
        arrival = isAway ? 0 : min(1, arrival + dt / 0.7); node.isHidden = isAway; guard !isAway else { return }
        let s = max(0, Int(left.rounded(.up))), isLast = s <= 10 && isHighTide, l = isLast ? last : isHighTide ? urgent : digits
        if isHighTide != isRed { isRed = isHighTide; ring.show(isRed ? .lifebuoyRed : .lifebuoy); size.velocity += isRed ? 9 : 0 }
        for o in [digits, urgent, last] { o.node.isHidden = o !== l }; l.set(isLast ? "\(s)" : "\(s / 60):\(s % 60 < 10 ? "0" : "")\(s % 60)")
        let step = max(0, min(Sprite.clockWater.count - 1, Int(rise * 10))); water.isHidden = isHighTide || step == 0; if step != level { level = step; water.show(Sprite.clockWater[step]) }
        if s != second { if second >= 0 { beat.velocity += isLast ? 13 : isRed ? 9 : 2.5; swing.velocity += (s % 2 == 0 ? 1 : -1) * (isLast ? 1.6 : 0.5) }; second = s }
        size.goal = isLast ? 1.18 : isRed ? 1.1 : 1; if alarm != nil { rings(dt, isCalm); return }
        guard !isCalm else { size.jump(to: size.goal); node.position = home; body.setScale(unit * CGFloat(size.goal)); body.position.y = -57 * unit * CGFloat(size.goal); node.zRotation = 0; return }
        size.step(dt); swing.step(dt); beat.step(dt); let k = unit * CGFloat(size.value), b = CGFloat(beat.value) * 0.16
        node.position = CGPoint(x: home.x, y: home.y - sag + 190 * unit * CGFloat(1 - Ease.bounce(arrival))); node.zRotation = CGFloat(swing.value) * 0.1; water.zRotation = -1.8 * node.zRotation; body.xScale = k * (1 + b); body.yScale = k * (1 + b * 0.8); body.position.y = -57 * k + CGFloat(size.value - 1) * 40 * unit                       // it grows upwards: his face below it stays free
    }
    private func rings(_ dt: Double, _ isCalm: Bool) {
        let t = (alarm ?? 0) + dt, out = Ease.ramp(t, 0.5, isCalm ? 0.62 : 0.68), s = unit * CGFloat(isCalm ? 1.3 : size.value + (2.5 - size.value) * Ease.back(Ease.ramp(t, 0, 0.2), 2)) * CGFloat(isCalm ? 1 : 1 - Ease.windUp(out, 2)); alarm = t
        body.setScale(s); body.position.y = -57 * s; node.position = home; node.zRotation = isCalm ? 0 : CGFloat(0.13 * sin(t * 47) * (1 - out)); node.alpha = isCalm ? CGFloat(1 - out) : 1; node.isHidden = out >= 1
    }
}
