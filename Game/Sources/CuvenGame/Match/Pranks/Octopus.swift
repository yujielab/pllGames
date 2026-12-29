import SpriteKit

/// The octopus and the ring of water that he looks out of. He rises and sinks in it: what is under water is cut off, so he may stand in front of the planks of a counter.
final class Octopus {
    /// So many seconds after he starts to dive his eyes are under water, and the ring has closed.
    static let under = 0.27, gone = 0.6
    let node = SKNode()
    /// His time table, seconds before and after the ink hits: up, takes aim, squirts, down again.
    let up: Double, aim: Double, squirt: Double, down: Double
    private let rim = Sprite.rippleBack.node(z: 0), body = Sprite.octopus[0].node(z: 1), foam = Sprite.rippleFront.node(z: 2)

    init(up: Double, aim: Double, squirt: Double, down: Double) {
        self.up = up; self.aim = aim; self.squirt = squirt; self.down = down
        for n in [rim, body, foam] { node.addChild(n) }; node.isHidden = true
    }
    /// Sets him for the second `t`. Calm: he fades in and out where he stands.
    func show(_ t: Double, calm: Bool) {
        node.isHidden = t < up - 0.12 || t > down + Self.gone; guard !node.isHidden else { return }
        let isAiming = t >= aim && t < squirt, isSquirting = t >= squirt && t < 0.1, picture = Sprite.octopus[isAiming ? 1 : isSquirting ? 2 : 0]
        foam.zPosition = isSquirting ? 0.5 : 2                                                  // the ink runs over the edge of the ring
        if calm { body.isHidden = false; body.sink(picture, 0); node.alpha = CGFloat(min(Ease.ramp(t, up - 0.12, up + 0.1), 1 - Ease.ramp(t, down, down + 0.4))); return }
        // the water opens before he comes and closes after him
        let open = t < down ? Ease.back(Ease.clamp((t - up + 0.12) / 0.24), 2.2) : 1 - Ease.into(Ease.ramp(t, down + 0.36, down + Self.gone)), sway = 0.03 * sin(t * 8)
        for n in [rim, foam] { n.xScale = CGFloat(max(0.01, open * (1 + sway))); n.yScale = CGFloat(max(0.01, open * (1 - sway))) }
        // up with a jump, a deep breath with one eye closed, out with it, a proud giggle, a last look round, and down
        let high = t < down ? Ease.back(Ease.clamp((t - up) / 0.24), 2.2) : 1 - Ease.windUp(Ease.clamp((t - down) / 0.3), 1.6)
        body.isHidden = t < up || high < 0.03; body.sink(picture, 1 - min(1, high))
        let breath = isAiming ? 0.15 * Ease.ramp(t, aim, squirt) + 0.02 * sin(t * 60) : isSquirting ? -0.18 * exp(-(t - squirt) * 7) : t < aim ? -0.12 * exp(-(t - up) * 9) : t < down ? 0.05 * sin(t * 26) : 0
        body.squash(1, breath - 0.7 * max(0, high - 1))
    }
}
