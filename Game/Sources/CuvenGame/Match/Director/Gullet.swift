import SpriteKit

/// My shop has gone under: we are in the mouth of the big wave and look out of it. Two jaws shut before the lens, then it is dark, two eyes blink, and with the burp the jaws fly open again.
/// Lies in the coordinates of the window, in points.
final class Gullet {
    let node = SKNode()
    private static let flesh = Palette.hex(0x24070F)
    private let top = SKNode(), low = SKNode(), drop = Sprite.gulletDrop.node(z: 1), eyes = Sprite.gulletEyes[0].node(z: 6), night = SKSpriteNode(color: Gullet.flesh, size: .zero), ring = Sprite.gulletRing.node(z: 7)
    private var size = CGSize.zero, unit: CGFloat = 1, time = 0.0, swing = Spring(0, frequency: 1.4, damping: 0.1)

    init() {
        for (jaw, s, side, z) in [(top, Sprite.gulletTop, 1.0, 3), (low, Sprite.gulletLow, -1.0, 1)] as [(SKNode, Sprite, Double, CGFloat)] {
            let rest = SKSpriteNode(color: Self.flesh, size: CGSize(width: 1660, height: 900)); rest.position.y = CGFloat(side * 1000)          // the pictures end in this colour
            jaw.addChild(rest); jaw.addChild(s.node(z: 0.1)); jaw.zPosition = z; node.addChild(jaw)
        }
        drop.position.y = 310; top.addChild(drop); night.zPosition = 5; for n in [night, eyes, ring] { node.addChild(n) }; node.isHidden = true
    }
    func layout(_ w: Window) { size = w.size; unit = w.width / 1560; night.size = CGSize(width: w.width * 1.1, height: w.height * 1.1); for n in [night, eyes, ring, top, low] { n.position = CGPoint(x: w.width / 2, y: w.height / 2) } }

    /// `t` = seconds since we are in the mouth, `shuts` and `opens` = when the jaws meet and when they fly open.
    func update(_ dt: Double, at t: Double, shuts a: Double, opens b: Double, isCalm: Bool) {
        let gone = Ease.ramp(t, b, b + 0.26); node.isHidden = t < 0 || gone >= 1 && t > b + 0.6; guard !node.isHidden else { return }
        time += dt; let half = size.height / 2 / unit, away = half + 290, isShut = t >= a && t < b, near = Ease.ramp(t, a - 0.75, a)
        // they come faster and faster, bite, and give a little; before the burp everything rumbles
        let bite = isShut ? 16 * exp(-(t - a) * 7) * cos((t - a) * 34) : 0, rumble = isCalm ? 0 : Ease.ramp(t, b - 0.75, b) * (isShut ? 1 : 0)
        let open = t < a ? Ease.mix(away, -118, near * near) : t < b ? -118 + bite + 5 * rumble * sin(time * 71) : Ease.mix(-118, away, Ease.out(gone))
        for (n, side) in [(top, 1.0), (low, -1.0)] { n.setScale(unit); n.position = CGPoint(x: size.width / 2 + unit * 6 * rumble * sin(time * 63 + side), y: size.height / 2 + unit * open * side); n.isHidden = isCalm }
        if t < a, t + dt >= a { swing.velocity = 4 }; if rumble > 0 { swing.velocity += dt * 40 * rumble * sin(time * 9) }; drop.zRotation = 0.25 * swing.step(dt)
        night.alpha = isCalm ? Ease.ramp(t, 0, a) * (1 - gone) : (t < b ? 0.86 * Ease.ramp(t, a - 0.05, a + 0.16) : 0.86 * (1 - Ease.ramp(t, b, b + 0.08)))
        peep(t - a, until: b - a, rumble)
        let f = Ease.ramp(t, b, b + 0.55); ring.isHidden = isCalm || t < b || f >= 1; ring.setScale(unit * (0.35 + 5.6 * f * f)); ring.alpha = 1 - Ease.ramp(f, 0.55, 1); ring.zRotation = 0.5 * f
    }
    /// Two eyes in the dark: they pop open, look to both sides, blink, and get very big when it begins to rumble. Above them there is room for the word of the end.
    private func peep(_ t: Double, until end: Double, _ rumble: Double) {
        eyes.isHidden = t < 0.2 || t >= end; guard !eyes.isHidden else { return }
        let isShut = t < 0.27 || (t > 0.62 && t < 0.72) || (t > 0.78 && t < 0.86), look = t > 0.86 ? -1.0 : 1, pop = Ease.back(Ease.ramp(t, 0.2, 0.36), 1.8), k = unit * 1.35 * pop * (1 + 0.28 * rumble)
        eyes.show(Sprite.gulletEyes[isShut ? 1 : 0]); eyes.xScale = CGFloat(look) * k; eyes.yScale = k * (1 + 0.12 * rumble)
        eyes.position = CGPoint(x: size.width / 2 + unit * (14 * look + 5 * rumble * sin(time * 80)), y: size.height * 0.36 + unit * (10 + 30 * rumble))
    }
}
