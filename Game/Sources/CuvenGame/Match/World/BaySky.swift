import SpriteKit

/// Everything far away: the painted plate with sky, hills and sea, clouds that drift behind the hills, a sailing boat, small gulls.
final class BaySky {
    /// Layers for the rig with their depths, back to front.
    let layers: [(node: SKNode, depth: Double)]
    private let far = SKNode(), land = SKNode(), high = SKNode(), low = SKNode(), strait = SKNode(), air = SKNode()
    /// Hills and houses: they take their colour from the light on the pier.
    let shore = Sprite.bayShore.node()
    private let plate = Sprite.bayFar.node(), roof: SKSpriteNode, open = HighSea()
    private var clouds: [Drifter] = [], birds: [FarGull] = []
    private let boat = Drifter(.boat, at: CGPoint(x: -300, y: 0), scale: 0.62, speed: -3.2)
    private var time = 0.0, reach: CGFloat = 1400, floor: CGFloat = -600

    /// What gets dark with the night: the sky with its clouds, and the far water.
    var heaven: [SKSpriteNode] { [plate, roof] + clouds.map(\.node) }
    var water: [SKSpriteNode] { open.pictures }

    /// zPosition of what belongs between the clouds and the hills, and how deep the land lies.
    static let behindLand: CGFloat = 2.5, landDepth = 0.02
    /// Share of the plate, from its top, that is mirrored above it so that the camera can look up.
    private static let mirrored: CGFloat = 0.24

    init() {
        roof = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0, y: 1 - Self.mirrored, width: 1, height: Self.mirrored), in: Sprite.bayFar.texture), size: CGSize(width: 2350, height: 1080 * Self.mirrored))
        roof.anchorPoint = CGPoint(x: Sprite.bayFar.anchor.x, y: 1); roof.yScale = -1
        far.addChild(plate); far.addChild(roof); land.addChild(shore)
        var all: [(SKNode, Double)] = [(far, Self.landDepth), (high, 0.04), (low, 0.06), (land, Self.landDepth)] + open.layers
        all += [(strait, 0.3), (air, 0.5)]; layers = all
        for (i, l) in all.enumerated() { l.0.zPosition = CGFloat(i) }
        strait.addChild(boat.node)
        // picture, place in the approved picture, size, units per second
        for (i, x, y, k, v) in [(1, 1420, 150, 1, 4.5), (2, 600, 92, 0.9, 6), (2, 1840, 70, 0.7, 5), (0, -120, 170, 0.85, 4), (0, 330, 176, 1, 8), (1, 2100, 120, 1.15, 7)] as [(Int, CGFloat, CGFloat, CGFloat, Double)] {
            let c = Drifter(Sprite.cloud[i], at: BayFrame.at(x, y), scale: k, speed: v); clouds.append(c); (v > 6 ? low : high).addChild(c.node)
        }
        birds = [FarGull(Sprite.farbird, at: BayFrame.at(1500, 120), scale: 0.8, phase: 0), FarGull(Sprite.farbird, at: BayFrame.at(1590, 146), scale: 0.6, phase: 1.7)]; for b in birds { air.addChild(b.node) }
    }
    func layout(_ f: BayFrame) {
        let k = max(1.12, (2 * f.half.width + 180) / 2350)
        // the horizon keeps its height, and the lighthouse stands left of the shop as in the approved picture
        let x = max(-f.sill.x + f.half.width + 90 - 1943 * k, min(-f.sill.x - f.half.width - 90 + 407 * k, -460 - 494 * k))
        shore.setScale(k); shore.position = CGPoint(x: x, y: BayFrame.horizon + 313 * k)
        // the mirrored piece overlaps a little, or the sky behind would shine through the joint when the camera leans
        for n in [plate, roof] { n.xScale = k; n.yScale = n === roof ? -k : k; n.position = CGPoint(x: x, y: BayFrame.horizon + 313 * k - (n === roof ? 2 : 0)) }
        open.layout(left: x - 407 * k, scale: k); reach = f.half.width + 420; floor = -f.half.height
    }
    /// Call when the rig has placed its layers.
    func join() { open.join(floor: floor) }

    func update(_ dt: Double, wind: Double) {
        time += dt
        for c in clouds { c.update(dt * wind, reach: reach) }
        for b in birds { b.update(dt, reach: reach) }
        boat.update(dt, reach: reach); boat.node.position.y = BayFrame.at(0, 352).y + 1.4 * sin(time * 1.3); boat.node.zRotation = 0.02 * sin(time * 0.9)
    }
}
