import SpriteKit

/// The mood of the light over the bay: an evening sky while a golden order waits for its cook, a dark one with the high tide.
/// It lies behind the hills and the shop, so that land, cook and boards stay clear in front of it.
final class BayLight {
    /// Lies between the clouds and the hills and does not follow the camera.
    let node = SKNode()
    /// Sunbeams right behind the shop.
    let rays = Sprite.rayBurst.node()
    /// Glints of gold on the water.
    let sparks = Glints(count: 14, over: CGRect(x: -900, y: -74, width: 1800, height: 120), color: Palette.hex(0xFFC94A))
    private let rose = BayLight.veil(0xFF9F86), gold = BayLight.veil(0xFFC152), path = BayLight.veil(0xFFB24A), night = BayLight.veil(0x0F3478), deep = BayLight.veil(0x0F4C86)
    private var warmth = Spring(0, frequency: 0.6, damping: 1), storm = Spring(0, frequency: 0.35, damping: 1), flash = 0.0, beat = 0.0, time = 0.0
    /// How golden and how dark it is, 0...1. Pier, shop and hills stand in the same light.
    private(set) var glow = 0.0, gloom = 0.0

    init() {
        for (i, n) in [night, deep, rose, gold, path].enumerated() { n.zPosition = 0.1 * CGFloat(i); node.addChild(n) }
        rays.color = Palette.hex(0xFFE08A); rays.colorBlendFactor = 1; update(0, isGolden: false, isHighTide: false, isCalm: true)
    }
    /// A soft gradient without sides, from full at its anchor to nothing.
    private static func veil(_ c: UInt32) -> SKSpriteNode {
        let n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture), size: CGSize(width: 1, height: 1))
        n.anchorPoint = CGPoint(x: 0.5, y: 1); n.color = Palette.hex(c); n.colorBlendFactor = 1; return n
    }
    func layout(_ f: BayFrame) {
        let y = f.sill.y + BayFrame.horizon - 8, up = f.half.height - y, w = 2 * f.half.width * 1.15
        /// Hangs down from `at`, or stands on it.
        func place(_ n: SKSpriteNode, at y: CGFloat, _ h: CGFloat, stands: Bool = false) { n.setScale(1); n.size = CGSize(width: w, height: h); n.yScale = stands ? -1 : 1; n.position.y = y }
        place(night, at: f.half.height + 40, up + 150); place(deep, at: y, 260); place(rose, at: y, up * 1.5, stands: true); place(gold, at: y, up * 0.8, stands: true); place(path, at: y, 150)
        sparks.reach = f.half.width; sparks.middle = -f.sill.x
    }
    /// The golden order has been called: the sun breaks through.
    func breakThrough() { flash = 1 }
    /// One heartbeat of the last ten seconds.
    func throb() { beat = 1 }
    func update(_ dt: Double, isGolden: Bool, isHighTide: Bool, isCalm: Bool) {
        time += dt; warmth.goal = isGolden ? 1 : 0; storm.goal = isHighTide ? 1 : 0; flash = max(0, flash - dt / 0.9); beat = max(0, beat - dt / 0.7)
        let w = min(1, max(0, warmth.step(dt))), s = min(1, max(0, storm.step(dt))), f = isCalm ? 0 : Ease.into(flash), b = isCalm ? 0 : beat; glow = w; gloom = s
        rose.alpha = 0.62 * w; gold.alpha = 0.92 * w; path.alpha = 0.72 * w; night.alpha = (0.78 + 0.16 * b) * s; deep.alpha = 0.34 * s; rays.alpha = 0.34 * w + 0.5 * f; sparks.node.alpha = w
        for n in [rose, gold, path, night, deep, rays] { n.isHidden = n.alpha < 0.01 }; sparks.node.isHidden = w < 0.02
        rays.zRotation = isCalm ? 0 : 0.12 * time; rays.setScale(1.05 + 0.5 * f + (isCalm ? 0 : 0.03 * sin(time * 1.7))); if w > 0.02 { sparks.update(dt) }
    }
}
