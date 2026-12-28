import SpriteKit

/// Morning on the pier: big clouds, a boat behind the railing, gulls over the lighthouse, sun from the left.
final class TitlePanorama: Panorama {
    let sheets: [(node: SKNode, depth: Double)], harbour = 0.5
    private let clouds: [Drifter], boat = Drifter(.airBoat, at: Backdrop.at(1032, 598), scale: 0.72, speed: -5), gulls: [FarGull]
    private let glints = Glints(count: 11, over: CGRect(x: -1150, y: -236, width: 2300, height: 186), pictures: Sprite.airGlint)
    private let beams = Sunbeams([(CGPoint(x: -1010, y: 640), 0.42, 1.5, 0.3), (CGPoint(x: -700, y: 660), 0.5, 1.1, 0.24), (CGPoint(x: -330, y: 680), 0.6, 1.9, 0.2)], length: 1500, color: 0xFFF6D2, motes: 12, in: CGRect(x: -900, y: -300, width: 1300, height: 700))
    private var time = 0.0

    init() {
        let c = Sprite.titleCloud, high = SKNode(), low = SKNode(), water = SKNode(), air = SKNode()
        clouds = [Drifter(c[0], at: Backdrop.at(-19, 270), speed: 5), Drifter(c[1], at: Backdrop.at(1531, 268), speed: 3.4), Drifter(c[2], at: Backdrop.at(1236, 96), speed: 7), Drifter(c[2], at: Backdrop.at(420, 190), scale: 0.8, speed: 6)]
        gulls = [FarGull(Sprite.airGull, at: Backdrop.at(1090, 392), scale: 0.95, phase: 0), FarGull(Sprite.airGull, at: Backdrop.at(1180, 424), scale: 0.7, phase: 1.7), FarGull(Sprite.airGull, at: Backdrop.at(-160, 330), scale: 0.6, phase: 0.9, speed: 26)]
        for (i, d) in clouds.enumerated() { (i == 1 ? low : high).addChild(d.node) }
        water.addChild(boat.node); water.addChild(glints.node); for g in gulls { air.addChild(g.node) }
        sheets = [(Sprite.titleSky.node(), 0), (high, 0.03), (low, 0.05), (Sprite.titleShore.node(), 0.08), (water, 0.16), (air, 0.3), (Sprite.titleHouse.node(), 0.82), (Sprite.titleDeck.node(), 1), (beams.node, 0.9)]
    }
    func update(_ dt: Double, flash: Double, isCalm: Bool) {
        glints.update(dt); guard !isCalm else { return }
        time += dt; for c in clouds { c.update(dt, reach: 1230) }; for g in gulls { g.update(dt, reach: 1300) }; beams.update(dt, isCalm: false)
        boat.update(dt, reach: 1230); boat.node.position.y = Backdrop.at(0, 598).y + 2 * sin(time * 1.2); boat.node.zRotation = 0.02 * sin(time * 0.8)
    }
}
