import SpriteKit

/// What shines through the belly of the big wave after it has taken his shop: the lamp at his window burns on, and before it one sees the dark little house. The burp puts it out.
final class BellyLamp {
    /// Origin = middle of the belly, in units of the wave.
    let node = SKNode()
    private let light = SKNode(), glow = Sprite.deckPool.node(), heart = Sprite.deckPool.node(z: 0.1), window = Sprite.deckPool.node(z: 0.3)
    private var time: Double?

    init() {
        node.isHidden = true; node.addChild(light); glow.size = CGSize(width: 440, height: 290); heart.size = CGSize(width: 300, height: 210); window.size = CGSize(width: 92, height: 60); window.position = CGPoint(x: 0, y: -10)
        for (n, c, a) in [(glow, 0xE8862E, 0.62), (heart, 0xFFC25A, 0.85), (window, 0xFFE9A8, 1)] as [(SKSpriteNode, UInt32, CGFloat)] { n.color = Palette.hex(c); n.colorBlendFactor = 1; n.alpha = a; light.addChild(n) }
        heart.blendMode = .screen; window.blendMode = .screen
        let house = Sprite.shopWreck.node(at: CGPoint(x: -4, y: -46), scale: 0.3, z: 0.2); house.color = Palette.hex(0x6A2C1C); house.colorBlendFactor = 1; house.alpha = 0.72; node.addChild(house)
    }
    /// The mouth has shut round his shop.
    func burn() { time = 0 }

    /// Seconds from the bite: it is seen, the belly is patted twice, it is out.
    private static let seen = 0.1, pats = [0.415, 0.645], out = 0.74
    func update(_ dt: Double, isCalm: Bool) {
        guard let old = time else { return }
        let t = old + dt; time = t; node.alpha = Ease.ramp(t, Self.seen, Self.seen + 0.14) * (1 - Ease.ramp(t, Self.out, Self.out + 0.1)); node.isHidden = node.alpha <= 0
        // each pat makes the flame jump
        let jump = isCalm ? 0 : Self.pats.map { t < $0 ? 0 : max(0, 1 - (t - $0) / 0.12) }.max() ?? 0; light.setScale(1 + 0.16 * jump)
        if t > Self.out + 0.1 { time = nil; node.isHidden = true }
    }
}
