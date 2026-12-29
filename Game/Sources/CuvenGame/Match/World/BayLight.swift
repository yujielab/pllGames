import SpriteKit

extension Shade.Hour {
    /// The colour with which the low sun lies on cooks and on everything that floats.
    var sun: SKColor { let g = CGFloat(BayLight.stepped(gold, 4)); return SKColor(red: 1, green: 1 - 0.1 * g, blue: 1 - 0.22 * g, alpha: 1) }
}
extension SKNode {
    /// Everything painted in here stands in the light of the hour.
    func bathe() { guard Shade.hour.gold > 0 else { return }; bathe(Shade.hour.sun) }
    private func bathe(_ c: SKColor) { if let s = self as? SKSpriteNode { s.color = c; s.colorBlendFactor = 1 }; for n in children { n.bathe(c) } }
}

/// The light over the bay. A match is one day: noon, gold while a golden order waits for its cook, a rosy evening after it, night with the high tide. In the end the lights go out, and the sun comes back with the burp.
/// It lies behind the hills and the shop, so that land, cook and boards stay clear in front of it.
final class BayLight {
    /// Lies between the clouds and the hills, at the depth of the land: both keep the same horizon wherever the camera looks, or the edge of the light would shine out below the shore.
    let node = SKNode()
    /// Sunbeams right behind the shop.
    let rays = Sprite.rayBurst.node()
    /// Glints of gold on the water.
    let sparks = Glints(count: 14, over: CGRect(x: -900, y: -74, width: 1800, height: 120), color: Palette.hex(0xFFC94A))
    private let rose = BayLight.veil(0xFF9F86), gold = BayLight.veil(0xFFC152), path = BayLight.veil(0xFFB24A), night = BayLight.veil(0x14204F), deep = BayLight.veil(0x0F4C86), ember = BayLight.veil(0xF0643A)
    /// Painted things that get dark with the night: each is multiplied with a colour then.
    private var washed: [SKSpriteNode] = [], plain: SKSpriteNode?, shown = -1.0
    private var warmth = Spring(0, frequency: 0.6, damping: 1), storm = Spring(0, frequency: 0.35, damping: 1), flash = 0.0, beat = 0.0, time = 0.0
    /// How golden and how dark it is, 0...1. Pier, shop and hills stand in the same light.
    private(set) var glow = 0.0, gloom = 0.0
    /// What the last scene wants: how golden, how dark, and how fast. The evening comes after the first golden order.
    private var last: (warm: Double, dark: Double, speed: Double)?, isEvening = false
    private static let evening = 0.38

    init() {
        // less than 0.5 in all: the hills begin there, and no light may lie on their foot
        for (i, n) in [night, deep, ember, rose, gold, path].enumerated() { n.zPosition = 0.05 * CGFloat(i); node.addChild(n) }
        rays.color = Palette.hex(0xFFE08A); rays.colorBlendFactor = 1; update(0, isGolden: false, isHighTide: false, isCalm: true)
    }
    /// A soft gradient without sides, from full at its anchor to nothing.
    private static func veil(_ c: UInt32) -> SKSpriteNode {
        let n = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0.25, y: 0, width: 0.5, height: 1), in: Sprite.fade.texture), size: CGSize(width: 1, height: 1))
        n.anchorPoint = CGPoint(x: 0.5, y: 1); n.color = Palette.hex(c); n.colorBlendFactor = 1; return n
    }
    /// Nobody else may change the colour of these pictures. `deep` is a plain sheet of water.
    func wash(sky: [SKSpriteNode], sea: [SKSpriteNode], deep: SKSpriteNode) {
        for n in sky { n.color = Palette.hex(0xA8A2C0) }; for n in sea { n.color = Palette.hex(0x8C9CC6) }; washed = sky + sea; plain = deep
    }
    func layout(_ f: BayFrame) {
        let y = BayFrame.horizon - 8, top = f.half.height - f.sill.y, up = top - y, w = 2 * f.half.width * 1.15
        /// Hangs down from `at`, or stands on it.
        func place(_ n: SKSpriteNode, at y: CGFloat, _ h: CGFloat, stands: Bool = false) { n.setScale(1); n.size = CGSize(width: w, height: h); n.yScale = stands ? -1 : 1; n.position = CGPoint(x: -f.sill.x, y: y) }
        place(night, at: top + 40, up + 150); place(deep, at: y, 260); place(ember, at: y, 70, stands: true); place(rose, at: y, up * 1.5, stands: true); place(gold, at: y, up * 0.8, stands: true); place(path, at: y, 150)
        sparks.reach = f.half.width; sparks.middle = -f.sill.x
    }
    /// The golden order has been called: the sun breaks through.
    func breakThrough() { flash = 1 }
    /// Somebody is about to be swallowed: the lights go out, whatever hour it is.
    func goOut() { last = (0.1, 1, 3) }
    /// It is over, and the sun is back. After a draw it is only evening.
    func comeBack(isDraw: Bool = false) { last = isDraw ? (Self.evening, 0, 1.2) : (0.9, 0.15, 1.2); if !isDraw { breakThrough() } }
    /// One heartbeat of the last ten seconds.
    func throb() { beat = 1 }
    func update(_ dt: Double, isGolden: Bool, isHighTide: Bool, isCalm: Bool) {
        time += dt; if isGolden { isEvening = true }; warmth.goal = last?.warm ?? (isGolden ? 1 : isEvening && !isHighTide ? Self.evening : 0); storm.goal = last?.dark ?? (isHighTide ? 1 : 0); warmth.frequency = last?.speed ?? 0.6; storm.frequency = last?.speed ?? 0.35; flash = max(0, flash - dt / 0.9); beat = max(0, beat - dt / 0.7)
        let w = min(1, max(0, warmth.step(dt))), s = min(1, max(0, storm.step(dt))), f = isCalm ? 0 : Ease.into(flash), b = isCalm ? 0 : beat; glow = w; gloom = s
        // rose comes first and leaves last, gold lies on top of it
        let g = max(0, (w - 0.3) / 0.7), hour = Shade.Hour(gold: g, late: min(1, w / Self.evening), night: s); if hour != Shade.hour { Shade.hour = hour }
        rose.alpha = 0.62 * min(1, w / 0.4); gold.alpha = 0.92 * g; path.alpha = 0.72 * g; night.alpha = (0.78 + 0.16 * b) * s; deep.alpha = 0.34 * s; rays.alpha = 0.34 * g + 0.5 * f; sparks.node.alpha = g
        // what is left of the evening lies as a narrow strip on the horizon
        ember.alpha = 0.62 * s; let q = Self.stepped(s); if q != shown { shown = q; for n in washed { n.colorBlendFactor = q }; plain?.color = Self.mix(0x2389A6, 0x135481, q) }
        for n in [rose, gold, path, night, deep, ember, rays] { n.isHidden = n.alpha < 0.01 }; sparks.node.isHidden = g < 0.02
        rays.zRotation = isCalm ? 0 : 0.12 * time; rays.setScale(1.05 + 0.5 * f + (isCalm ? 0 : 0.03 * sin(time * 1.7))); if g > 0.02 { sparks.update(dt) }
    }
    fileprivate static func stepped(_ s: Double, _ steps: Double = 10) -> Double {
        #if canImport(UIKit)
        s
        #else
        (s * steps).rounded() / steps                                                             // the preview keeps a copy of a picture in every colour it has had
        #endif
    }
    private static func mix(_ a: UInt32, _ b: UInt32, _ t: Double) -> SKColor {
        Palette.hex([16, 8, 0].reduce(UInt32(0)) { $0 | UInt32(Ease.mix(Double(a >> UInt32($1) & 255), Double(b >> UInt32($1) & 255), t).rounded()) << UInt32($1) })
    }
}
