import SpriteKit

/// The stars that a cook sees when a fish has hit him. They circle round the trolley of the crane, before it and behind it, and their ring gets smaller and smaller: at its smallest it is over.
final class DizzyStars {
    let node = SKNode()
    private let stars = (0 ..< 5).map { _ in Sprite.flagStarOn.node() }
    private var time = 0.0, age = 0.0, here = Spring(0, frequency: 2.6, damping: 0.5)
    init() { stars.forEach { node.addChild($0) }; node.isHidden = true }

    /// `long` = how long he sees them.
    func update(_ dt: Double, isOn: Bool, long: Double, calm: Bool) {
        time += dt; age = isOn ? age + dt : 0; here.goal = isOn ? 1 : 0; here.step(dt); let h = max(0, here.value); node.isHidden = !isOn && h < 0.03
        guard !node.isHidden else { return }
        for (i, n) in stars.enumerated() {
            let a = (calm ? 0.5 : time * 4.4) + Double(i) * 0.4 * .pi, near = -sin(a)
            // when they go they fly apart
            let wide = isOn ? (0.4 + 0.6 * h) * (1 - 0.7 * min(1, age / long)) : 1.5 - 1.2 * h
            n.position = CGPoint(x: 150 * cos(a) * wide, y: 34 + 38 * sin(a) * wide); n.zPosition = near > 0 ? 9 : 0.5
            n.setScale((isOn ? h : min(1, h * 1.6)) * (1.15 + 0.3 * near)); n.zRotation = calm ? 0 : 0.35 * sin(time * 6 + Double(i))
        }
    }
}
