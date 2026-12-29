import SpriteKit

/// Water that shoots up once and runs dry: six drawn pictures. Reused, it never makes new nodes.
final class Splash {
    let node = SKSpriteNode(texture: nil, size: .zero)
    /// Seconds in which the puddle dries.
    private let drying: Double
    private var time = 0.0, size: CGFloat = 1, isOn = false
    init(drying d: Double) { drying = d; node.isHidden = true }

    func play(at p: CGPoint, scale: CGFloat, after delay: Double = 0) { node.position = p; size = scale; time = -delay; isOn = true; node.isHidden = true; node.alpha = 1 }
    func clear() { isOn = false; node.isHidden = true }
    func update(_ dt: Double) {
        guard isOn else { return }
        time += dt; guard time >= 0 else { return }
        let i = min(5, Int(time * 12)), dry = Ease.ramp(time, 0.45, 0.45 + drying)
        node.isHidden = false; node.show(Sprite.splash[i]); node.setScale(size * (0.92 + 0.08 * min(1, time * 9))); node.alpha = 1 - dry
        if dry >= 1 { isOn = false; node.isHidden = true }
    }
}

/// A few splashes that take turns.
final class Splashes {
    let node = SKNode()
    private let list: [Splash]
    private var turn = 0
    /// The colour of the hour.
    var light = SKColor.white { didSet { for s in list { s.node.color = light; s.node.colorBlendFactor = 1 } } }
    init(drying: Double = 0.4) { list = (0 ..< 4).map { _ in Splash(drying: drying) }; for s in list { node.addChild(s.node) } }
    func play(at p: CGPoint, scale: CGFloat, after delay: Double = 0) { list[turn].play(at: p, scale: scale, after: delay); turn = (turn + 1) % list.count }
    func clear() { for s in list { s.clear() } }
    func update(_ dt: Double) { for s in list { s.update(dt) } }
}
