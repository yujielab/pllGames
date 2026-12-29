import SpriteKit

/// The lamp over the rival's griddle. It goes on when the storm comes and burns as long as his house swims: the one warm window in a cold bay.
/// It hangs in the node of the house, behind the cook, and rocks with it.
final class ShopLamp {
    let node = SKNode()
    /// The back wall as the lamp shows it. It covers the dark one that is painted in the picture of the house.
    private let room = Sprite.shopLamp.node(), halo = PierLight.lamp(0xFF9A3C), gleam = PierLight.lamp(0xFFB860)
    private let sparks = Glints(count: 7, over: CGRect(x: -104, y: -58, width: 208, height: 50), color: Palette.hex(0xFFC56B))
    private weak var house: SKSpriteNode?
    private var tall: CGFloat = 0, stage = 0, isOn = false, age = 9.0, time = 0.0, lean: CGFloat = 0

    /// For every picture of the house, dry to drowned: how far it is turned round the middle of the sill, how bright its lamp still is, and where the water begins.
    private static let tilt: [CGFloat] = [0, 0, 0.014, -0.042, 0.056], power = [1, 1, 1, 0.78, 0.64], water: [CGFloat] = [-96, -31, -13, 19, 42]

    init() {
        node.zPosition = 0.5; for (n, z) in [(room, 0), (halo, 0.1), (gleam, 2.65), (sparks.node, 2.7)] as [(SKNode, CGFloat)] { n.zPosition = z; node.addChild(n) }
        halo.size = CGSize(width: 520, height: 380); halo.position = CGPoint(x: 6, y: 104); gleam.size = CGSize(width: 330, height: 84); node.isHidden = true
    }
    /// `h` is the picture of the house.
    func hang(in h: SKSpriteNode) { house = h; node.removeFromParent(); h.parent?.addChild(node) }

    func update(_ dt: Double, storm s: Double, isCalm: Bool) {
        time += dt; age += dt; let on = s > (isOn ? 0.2 : 0.4); if on != isOn { isOn = on; age = 0 }
        // it flickers once before it burns; it goes out softly
        let lit = isOn ? isCalm ? min(1, age / 0.3) : age < 0.06 || age > 0.13 ? 1 : 0 : max(0, 1 - age / 0.4)
        node.isHidden = lit < 0.01; guard lit >= 0.01, let h = house else { return }
        if h.size.height != tall { tall = h.size.height; stage = Sprite.shop.firstIndex { abs($0.size.height - tall) < 1 } ?? stage }      // the five pictures differ in height
        lean += (Self.tilt[stage] - lean) * min(1, CGFloat(dt) * 14); room.zRotation = lean
        let wet = Self.power[stage], unrest = isCalm ? 0 : (0.02 + 0.1 * (1 - wet)) * (sin(time * 8.3) + 0.6 * sin(time * 14.9 + 1)), a = lit * max(0, wet + unrest)
        room.alpha = min(1, a); halo.alpha = 0.4 * a; gleam.alpha = 0.5 * a; gleam.position = CGPoint(x: 0, y: Self.water[stage] - 36); sparks.node.position.y = Self.water[stage]; sparks.node.alpha = a; sparks.update(dt)
    }
}
