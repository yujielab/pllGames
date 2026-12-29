import SpriteKit

/// Evening after the match: the low sun, long clouds, and what has come loose from the shop that went down.
final class ResultPanorama: Panorama {
    let sheets: [(node: SKNode, depth: Double)], harbour = 0.45
    private let rays = Sprite.airRays.node(at: Backdrop.at(313, 640)), clouds: [Drifter], gulls: [FarGull], floats: [SKSpriteNode]
    private let glints: Glints
    private var time = 0.0
    /// Where the things float, in the frame, and how far away: the lower, the nearer.
    private static let places = [(979.0, 700.0, 0.4), (1173, 1002, 0.85), (1377, 1046, 0.9), (1773, 760, 0.5), (1833, 960, 0.8)]

    /// `isCool` = seen by the one who has gone under: the same evening, but the sun has gone and everything lies in cold blue. The two phones can be told apart from across the table.
    init(isCool: Bool = false) {
        glints = Glints(count: 14, over: CGRect(x: -900, y: -520, width: 1900, height: 480), color: Palette.hex(isCool ? 0xBFD4FF : 0xFFDDA0), pictures: Sprite.airGlint)
        let c = Sprite.resultCloud, light = SKNode(), high = SKNode(), low = SKNode(), air = SKNode(), water = SKNode()
        rays.color = Palette.hex(0xFFE2B8); rays.colorBlendFactor = 1; light.addChild(rays)
        clouds = [Drifter(c[0], at: Backdrop.at(-267, 270), speed: 3), Drifter(c[1], at: Backdrop.at(1283, 268), speed: 2.4), Drifter(c[2], at: Backdrop.at(988, 96), speed: 4.5), Drifter(c[2], at: Backdrop.at(1808, 330), scale: 1.27, speed: 2.8), Drifter(c[1], at: Backdrop.at(1883, 96), scale: 0.63, speed: 3.6)]
        for (i, d) in clouds.enumerated() { (i == 1 ? low : high).addChild(d.node) }
        gulls = [FarGull(Sprite.airGull, at: Backdrop.at(900, 330), scale: 0.9, phase: 0.8, speed: -28), FarGull(Sprite.airGull, at: Backdrop.at(1010, 372), scale: 0.64, phase: 2.3, speed: -28)]
        for g in gulls { g.node.color = Palette.hex(0xB48BA6); g.node.colorBlendFactor = 0.85; air.addChild(g.node) }
        let sky = Sprite.resultSky.node(), sea = Sprite.resultSea.node(); water.addChild(sea); glints.node.zPosition = 0.5; water.addChild(glints.node)
        floats = Self.places.enumerated().map { i, p in Sprite.resultFloat[i].node(at: Backdrop.at(p.0, p.1)) }
        sheets = [(sky, 0), (light, 0), (high, 0.04), (low, 0.07), (air, 0.2), (water, 0.3)] + zip(floats, Self.places).map { f, p in let n = SKNode(); n.addChild(f); return (n, p.2) }
        rays.alpha = 0.36
        guard isCool else { return }
        rays.isHidden = true; for n in [sky, sea] + clouds.map(\.node) { n.color = Palette.hex(0x6080E8); n.colorBlendFactor = 0.72 }
    }
    func update(_ dt: Double, flash: Double, isCalm: Bool) {
        glints.update(dt); guard !isCalm else { return }
        time += dt; for c in clouds { c.update(dt, reach: 1230) }; for g in gulls { g.update(dt, reach: 1300) }
        rays.zRotation = 0.022 * time; rays.alpha = 0.36 + 0.05 * sin(time * 0.6) + 0.4 * flash
        for (i, f) in floats.enumerated() { let q = Double(i) * 1.9, near = CGFloat(Self.places[i].2); f.position.y = Backdrop.at(0, Self.places[i].1).y + 7 * near * sin(time * 1.1 + q); f.zRotation = 0.05 * sin(time * 0.8 + q) }
    }
}
