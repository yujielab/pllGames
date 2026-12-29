import SpriteKit

/// The rays behind the cook on his poster. They rest as part of the picture field; as soon as he is chosen a disc with the same rays starts to turn in front of them, fast at first, then calmly.
/// When somebody else is chosen it slows down and stops exactly where it looks like the picture below, and is taken away unseen.
/// Units and origin of the poster.
final class PosterRays {
    let node = SKNode()
    /// Size of the picture field and the middle of the rays.
    static let field = CGRect(x: -146, y: -515, width: 292, height: 520), sun = CGPoint(x: 0, y: -172)
    /// After this angle fourteen rays look the same again.
    private static let period = Double.pi / 7
    private let window = SKCropNode(), disc = Sprite.posterRays.node(z: 0.1), sun = Sprite.posterSun.node(at: sun, z: 0.3)
    private var angle = 0.0, speed = 0.0, pulse = Spring(1, frequency: 2.4, damping: 0.28)

    init(_ c: Chef) {
        let (field, sky, ray): (Sprite, UInt32, UInt32) = switch c {
        case .cuven: (.posterFieldCuven, 0xA9DBF7, 0x6DBDEC); case .keel: (.posterFieldKeel, 0x8FE0DC, 0x55C9CB); case .granny: (.posterFieldGranny, 0xFFE08A, 0xFFC94F); case .cook: (.posterFieldCook, 0xFFB28C, 0xFF8B6B)
        }
        let r = Self.field, middle = CGPoint(x: r.midX, y: r.midY), mask = SKSpriteNode(color: .white, size: r.size), back = SKSpriteNode(color: Palette.hex(sky), size: r.size)
        mask.position = middle; back.position = middle; disc.position = Self.sun; disc.color = Palette.hex(ray); disc.colorBlendFactor = 1
        window.maskNode = mask; window.addChild(back); window.addChild(disc); window.zPosition = 0.1; window.isHidden = true
        node.addChild(field.node()); node.addChild(window); node.addChild(sun)
        // The ink line around the field also hides the edge of the mask.
        let frame = Slices(.posterFrame, base: CGSize(width: 100, height: 100), caps: 20, tall: true); frame.resize(width: r.width, height: r.height); frame.position = middle; frame.zPosition = 0.5; node.addChild(frame)
    }
    /// One wild turn.
    func whirl() { speed = 5; pulse.velocity = 1.6 }

    func update(_ dt: Double, isTurning: Bool) {
        pulse.step(dt); sun.setScale(pulse.value)
        guard isTurning || !window.isHidden else { return }
        if isTurning { speed += (0.14 - speed) * min(1, dt * 3.2) } else { speed = min(max(speed, 0.14), 0.05 + (Self.period - angle) * 2) }
        angle += speed * dt; window.isHidden = false
        if angle >= Self.period { angle = isTurning ? angle.truncatingRemainder(dividingBy: Self.period) : 0; if !isTurning { window.isHidden = true; speed = 0 } }
        disc.zRotation = angle
    }
}
