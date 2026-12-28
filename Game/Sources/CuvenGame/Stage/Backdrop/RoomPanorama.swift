import SpriteKit

/// Sunset between the two shops: a wheel of light behind the clouds, warm glints on the water, lamps in both windows.
final class RoomPanorama: Panorama {
    let sheets: [(node: SKNode, depth: Double)], harbour = 0.45
    private let rays = Sprite.airRays.node(at: Backdrop.at(768, 510)), lamps: [SKSpriteNode], clouds: [Drifter], banks: [SKSpriteNode], gulls: [FarGull]
    private let glints = Glints(count: 13, over: CGRect(x: -900, y: -500, width: 1800, height: 370), color: Palette.hex(0xFFE3A0), pictures: Sprite.airGlint)
    private var time = 0.0

    init() {
        let c = Sprite.roomCloud, light = SKNode(), high = SKNode(), low = SKNode(), air = SKNode(), piers = Sprite.roomPiers.node(), water = SKNode()
        rays.color = Palette.hex(0xFFF1BE); rays.colorBlendFactor = 1; light.addChild(rays)
        banks = [c[0].node(at: Backdrop.at(-257, 350)), c[1].node(at: Backdrop.at(1808, 330))]; for b in banks { low.addChild(b) }
        clouds = [Drifter(c[2], at: Backdrop.at(153, 190), speed: 4.5), Drifter(c[2], at: Backdrop.at(1423, 210), scale: 1.06, speed: 3.6), Drifter(c[2], at: Backdrop.at(713, 92), scale: 0.7, speed: 6)]; for d in clouds { high.addChild(d.node) }
        // two dark gulls before the sun
        gulls = [FarGull(Sprite.airGull, at: Backdrop.at(1040, 300), scale: 0.9, phase: 0.4, speed: -30), FarGull(Sprite.airGull, at: Backdrop.at(1120, 340), scale: 0.66, phase: 2, speed: -30)]
        for g in gulls { g.node.color = Palette.hex(0x6B5488); g.node.colorBlendFactor = 1; air.addChild(g.node) }
        lamps = [CGPoint(x: 239, y: 584), CGPoint(x: 1293, y: 584)].map { p in let n = Sprite.airMote.node(at: Backdrop.at(p.x, p.y), scale: 15); n.yScale = 9; n.color = Palette.hex(0xFFDE8C); n.colorBlendFactor = 1; piers.addChild(n); return n }
        water.addChild(Sprite.roomSea.node()); glints.node.zPosition = 0.5; water.addChild(glints.node)
        sheets = [(Sprite.roomSky.node(), 0), (light, 0), (high, 0.05), (low, 0.12), (air, 0.2), (water, 0.3), (piers, 0.7), (Sprite.roomBarrel.node(), 1)]
        shine(0)
    }
    /// The wheel of light turns slowly and flares up with every push of the camera.
    private func shine(_ flash: Double) {
        rays.zRotation = 0.03 * time; rays.setScale(1 + 0.02 * sin(time * 0.9) + 0.1 * flash); rays.alpha = 0.3 + 0.05 * sin(time * 0.7) + 0.5 * flash
        for (i, l) in lamps.enumerated() { l.alpha = 0.3 + 0.07 * sin(time * 1.7 + Double(i) * 2) + 0.04 * sin(time * 7.3 + Double(i)) }
    }
    func update(_ dt: Double, flash: Double, isCalm: Bool) {
        glints.update(dt); guard !isCalm else { return }
        time += dt; for c in clouds { c.update(dt, reach: 1230) }; for g in gulls { g.update(dt, reach: 1300) }; shine(flash)
        for (i, b) in banks.enumerated() { b.position.x = Backdrop.at(i == 0 ? -257 : 1808, 0).x + 14 * sin(time * 0.11 + Double(i) * 2.2) }
    }
}
