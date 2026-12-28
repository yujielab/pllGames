import SpriteKit

/// The mood of the light over the bay: low, golden sun while a golden order waits for its cook, a dark sky with the high tide.
/// It lies between the sky and the shop, so cook, counter and boards keep their colours.
final class BayLight {
    /// Lies over the sky and the far water and does not follow the camera.
    let node = SKNode()
    /// Sunbeams right behind the shop.
    let rays = Sprite.rayBurst.node()
    private let above = BayLight.veil(0xFFB02E, .add), below = BayLight.veil(0xFFA21F, .add), night = BayLight.veil(0x1C3672, .alpha)
    private let glints = Glints(count: 14, over: CGRect(x: -900, y: -74, width: 1800, height: 120), color: Palette.hex(0xFFD36B))
    private var warmth = Spring(0, frequency: 0.55, damping: 1), storm = Spring(0, frequency: 0.35, damping: 1), flash = 0.0, beat = 0.0, time = 0.0

    init() {
        for (i, n) in [above, below, night].enumerated() { n.zPosition = CGFloat(i); node.addChild(n) }
        above.yScale = -1; rays.color = Palette.hex(0xFFC23D); rays.colorBlendFactor = 1; rays.blendMode = .add; node.addChild(glints.node); glints.node.zPosition = 4; update(0, isGolden: false, isHighTide: false, isCalm: true)
    }
    /// A soft gradient without sides, from full at its upper edge to nothing.
    private static func veil(_ c: UInt32, _ mode: SKBlendMode) -> SKSpriteNode {
        let n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture), size: CGSize(width: 1, height: 1))
        n.anchorPoint = CGPoint(x: 0.5, y: 1); n.color = Palette.hex(c); n.colorBlendFactor = 1; n.blendMode = mode; return n
    }
    func layout(_ f: BayFrame) {
        let y = f.sill.y + BayFrame.horizon, w = 2 * f.half.width * 1.1
        for (n, h, top) in [(above, 420, y), (below, 190, y), (night, 620, f.half.height)] as [(SKSpriteNode, CGFloat, CGFloat)] { let up = n.yScale < 0; n.setScale(1); n.size = CGSize(width: w, height: h); n.yScale = up ? -1 : 1; n.position.y = top }
        glints.node.position.y = f.sill.y; glints.reach = f.half.width; glints.middle = 0
    }
    /// The golden order has been called: the sun breaks through.
    func breakThrough() { flash = 1 }
    /// One heartbeat of the last ten seconds.
    func throb() { beat = 1 }
    func update(_ dt: Double, isGolden: Bool, isHighTide: Bool, isCalm: Bool) {
        time += dt; warmth.goal = isGolden ? 1 : 0; storm.goal = isHighTide ? 1 : 0; flash = max(0, flash - dt / 0.9); beat = max(0, beat - dt / 0.6)
        let w = warmth.step(dt), s = storm.step(dt), f = isCalm ? 0 : Ease.into(flash), light = min(1.25, w + 0.6 * f)
        above.alpha = 0.5 * light; below.alpha = 0.42 * light; night.alpha = 0.5 * s + (isCalm ? 0 : 0.12 * beat * s); rays.alpha = 0.3 * w + 0.5 * f; glints.node.alpha = w
        for n in [above, below, night, rays] { n.isHidden = n.alpha < 0.01 }; glints.node.isHidden = w < 0.02
        rays.zRotation = isCalm ? 0 : 0.12 * time; rays.setScale(1.05 + 0.5 * f + (isCalm ? 0 : 0.03 * sin(time * 1.7))); if w > 0.02 { glints.update(dt) }
    }
}
