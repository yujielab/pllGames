import SpriteKit

/// Everything far away: the painted plate with sky, hills and sea, clouds that drift, a sailing boat, small gulls.
final class BaySky {
    /// Layers for the rig with their depths, back to front.
    let layers: [(node: SKNode, depth: Double)]
    private let far = SKNode(), high = SKNode(), low = SKNode(), water = SKNode(), air = SKNode()
    private let plate = Sprite.bayFar.node(), roof: SKSpriteNode
    private var strips: [(layer: SKNode, picture: SKSpriteNode, twin: SKSpriteNode, top: CGFloat)] = []
    private var clouds: [Cloud] = [], birds: [Bird] = []
    private let boat = Sprite.boat.node(scale: 0.62)
    private var time = 0.0, reach: CGFloat = 1400

    /// Share of the plate, from its top, that is mirrored above it so that the camera can look up.
    private static let mirrored: CGFloat = 0.24
    /// Upper edges of the sheets the sea is cut into, in the approved picture. Each one is nearer than the one before.
    private static let cuts: [CGFloat] = [342, 376, 412, 450]

    init() {
        roof = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0, y: 1 - Self.mirrored, width: 1, height: Self.mirrored), in: Sprite.bayFar.texture), size: CGSize(width: 2350, height: 1080 * Self.mirrored))
        roof.anchorPoint = CGPoint(x: Sprite.bayFar.anchor.x, y: 1); roof.yScale = -1
        far.addChild(plate); far.addChild(roof)
        var all: [(SKNode, Double)] = [(far, 0.02), (high, 0.07), (low, 0.13)]
        for top in Self.cuts {
            let part = CGRect(x: 0, y: 0, width: 1, height: 1 - top / 1080), n = SKNode(), t = SKTexture(rect: part, in: Sprite.bayFar.texture)
            let two = [0, 1].map { _ in let s = SKSpriteNode(texture: t, size: CGSize(width: 2350, height: 1080 - top)); s.anchorPoint = CGPoint(x: 0, y: 1); n.addChild(s); return s }
            strips.append((n, two[0], two[1], top)); all.append((n, BayFrame.depth(top)))
        }
        all += [(water, 0.3), (air, 0.5)]; layers = all
        for (i, l) in all.enumerated() { l.0.zPosition = CGFloat(i) }
        water.addChild(boat)
        for c in [Cloud(1, 1420, 150, 1, 4.5), Cloud(2, 600, 92, 0.9, 6), Cloud(2, 1840, 70, 0.7, 5), Cloud(0, -120, 170, 0.85, 4)] { clouds.append(c); high.addChild(c.node) }
        for c in [Cloud(0, 330, 176, 1, 8), Cloud(1, 2100, 120, 1.15, 7)] { clouds.append(c); low.addChild(c.node) }
        for b in [Bird(1500, 120, 0.8, 0), Bird(1590, 146, 0.6, 1.7)] { birds.append(b); air.addChild(b.node) }
    }
    func layout(_ f: BayFrame) {
        let k = max(1.12, (2 * f.half.width + 180) / 2350)
        // the horizon keeps its height, the lighthouse stays left of the shop
        let x = max(-f.sill.x + f.half.width + 90 - 1943 * k, min(-f.sill.x - f.half.width - 90 + 407 * k, 420 - 954 + (954 - 420) * (1 - k)))
        for n in [plate, roof] { n.xScale = k; n.yScale = n === roof ? -k : k; n.position = CGPoint(x: x, y: BayFrame.horizon + 313 * k) }
        for s in strips {
            let y = BayFrame.horizon - (s.top - 313) * k
            s.picture.setScale(k); s.picture.position = CGPoint(x: x - 407 * k, y: y)
            s.twin.xScale = -k; s.twin.yScale = k; s.twin.position = CGPoint(x: x - 407 * k + 0.5, y: y)            // mirrored at the left edge, for the flight at the start
        }
        reach = f.half.width + 420
    }
    /// The far sheets are only needed while the camera travels; at rest they lie exactly on the plate.
    func travels(_ on: Bool) { for s in strips { s.twin.isHidden = !on } }

    func update(_ dt: Double, wind: Double) {
        time += dt
        for c in clouds { c.drift(dt * wind, reach: reach) }
        for b in birds { b.fly(dt, reach: reach) }
        boat.position.x -= 3.2 * dt; if boat.position.x < -reach { boat.position.x = reach }
        boat.position.y = BayFrame.at(0, 352).y + 1.4 * sin(time * 1.3); boat.zRotation = 0.02 * sin(time * 0.9)
    }

    /// Drifts to the right and comes back in from the left.
    private final class Cloud {
        let node: SKSpriteNode, speed: Double
        init(_ i: Int, _ x: CGFloat, _ y: CGFloat, _ scale: CGFloat, _ v: Double) { node = Sprite.cloud[i].node(at: BayFrame.at(x, y), scale: scale); speed = v }
        func drift(_ dt: Double, reach: CGFloat) { node.position.x += speed * dt; if node.position.x > reach + 200 { node.position.x = -reach - 200 } }
    }
    /// Beats its wings a few times, then sails.
    private final class Bird {
        let node: SKSpriteNode
        private let height: CGFloat, phase: Double
        private var time = 0.0
        init(_ x: CGFloat, _ y: CGFloat, _ scale: CGFloat, _ p: Double) { node = Sprite.farbird[0].node(at: BayFrame.at(x, y), scale: scale); height = node.position.y; phase = p }
        func fly(_ dt: Double, reach: CGFloat) {
            time += dt; let beat = (time + phase).truncatingRemainder(dividingBy: 3.4), i = beat < 2 ? Int(beat * 5) % 2 : 1
            node.show(Sprite.farbird[i]); node.position.x -= 34 * dt; node.position.y = height + 16 * sin((time + phase) * 0.55)
            if node.position.x < -reach { node.position.x = reach + 500 }
        }
    }
}
