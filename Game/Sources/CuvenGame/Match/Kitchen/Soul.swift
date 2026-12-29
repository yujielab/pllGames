import SpriteKit

/// A patty that was forgotten on the iron has crumbled. What is left of it grows wings and flutters off to a better place.
final class Soul {
    let node = Sprite.soul[0].node(z: 9)
    private var age = 9.0
    private static let long = 1.5

    init() { node.isHidden = true }
    func leave() { age = 0 }
    func update(_ dt: Double, _ calm: Bool) {
        guard age < Self.long else { node.isHidden = true; return }
        node.isHidden = false; let t = age / Self.long; age += dt
        // it struggles out of the ash, then every beat of the wings lifts it a little
        let beat = sin(age * 15), rise = 230 * Ease.inOut(min(1, t * 0.9)) * (0.55 + 0.45 * t)
        node.show(Sprite.soul[calm ? 1 : [0, 1, 2, 1][Int(age * 15 / (2 * .pi) * 4) % 4]])
        node.position = CGPoint(x: calm ? 0 : 20 * sin(age * 4.2) * t, y: calm ? 70 + 20 * t : 6 + rise + 5 * beat); node.zRotation = calm ? 0 : 0.14 * cos(age * 4.2) * t
        node.setScale(calm ? 1 : Ease.mix(0.35, 1, Ease.back(min(1, t * 3.2), 2))); node.alpha = 0.95 * min(1, t * 8) * (1 - Ease.ramp(t, 0.72, 1))
    }
}
