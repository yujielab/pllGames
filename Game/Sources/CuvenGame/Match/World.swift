import CuvenCore
import SpriteKit

/// The bay behind my counter: sky, clouds, boat, the rival's shop with its cook, the big wave between us, and the planks I cook on.
public final class World: MatchPart {
    public let node = SKNode()
    private let table: Table
    private let sky = SKNode(), clouds = SKNode(), shop = SKNode(), sea = SKNode(), wave = SKNode(), front = SKNode()
    private let near = SKNode()
    private var layers: [CameraRig.Layer] = []
    private let plate = Sprite.bayFar.node(), planks = Sprite.counter.node(), awning = Sprite.awning.node()
    private let house = Sprite.shop[0].node(), ledge = Sprite.shopLedge[0].node(z: 2), cook = SKSpriteNode(texture: nil, size: .zero), crest = Sprite.wave[0].node()
    private var tide = Spring(0, frequency: 0.8, damping: 0.45), time = 0.0, frame: BayFrame

    public init(_ t: Table) {
        table = t; frame = BayFrame(t.window, t.layout)
        for (i, n) in [sky, clouds, shop, sea, wave, front, near].enumerated() { n.zPosition = CGFloat(i) * 10; node.addChild(n) }
        sky.addChild(plate); for (i, p) in [(330.0, 190.0), (1420, 170), (600, 84)].enumerated() { clouds.addChild(Sprite.cloud[i].node(at: BayFrame.at(p.0, p.1))) }
        clouds.addChild(Sprite.boat.node(at: BayFrame.at(150, 352), scale: 0.62))
        shop.addChild(house); shop.addChild(cook); shop.addChild(ledge); cook.setScale(0.76); cook.zPosition = 1
        sea.addChild(Sprite.seaBack.node(at: BayFrame.at(0, 0))); wave.addChild(crest); front.addChild(Sprite.seaFront.node(at: BayFrame.at(0, 0)))
        near.addChild(planks); near.addChild(awning); awning.zPosition = 1
    }
    /// Puts the layers of the bay into the rig, each at its own depth, in place of `node`.
    public func mount(on rig: CameraRig) {
        for (n, d) in [(sky, 0.03), (clouds, 0.12), (shop, 1), (sea, 1.1), (wave, 1.3), (front, 1.5)] { n.removeFromParent(); layers.append(rig.add(n, depth: d)) }
        near.removeFromParent(); rig.node.addChild(near)
    }
    public func layout() {
        let w = table.window; frame = BayFrame(w, table.layout)
        let u = frame.unit, planksScale = max(w.height / 1080, w.width * 1.04 / 2350) / u
        node.position = CGPoint(x: w.width / 2, y: w.height / 2); node.setScale(u)
        if layers.isEmpty { for n in [sky, clouds, shop, sea, wave, front] { n.position = frame.sill } } else { layers.forEach { $0.home = frame.sill } }
        let k = max(1.1, (w.width / u + 120) / 2350); plate.setScale(k); plate.position = CGPoint(x: -frame.sill.x - (768 * k - 0), y: BayFrame.horizon + 313 * k)
        planks.setScale(planksScale); planks.position = CGPoint(x: -768 * planksScale, y: frame.counter + 500 * planksScale)
        awning.setScale(planksScale); awning.position = CGPoint(x: -768 * planksScale, y: frame.top)
    }
    public func update(_ dt: Double) {
        time += dt; tide.goal = table.tide; let t = tide.step(dt), i = Int(time * 10) % 6
        crest.show(Sprite.wave[i]); cook.show(table.rival.looks.cook[Int(time * 8) % 4])
        let stage = Int((max(0, t) * 4).rounded()); house.show(Sprite.shop[min(4, stage)]); ledge.show(Sprite.shopLedge[min(4, stage)])
        let side = t < 0 ? -1.0 : 1.0, s = abs(t)
        crest.position = side > 0 ? BayFrame.at(590 + 50 * s, 488 - 48 * s) : BayFrame.at(590 + 80 * s, 488 + 48 * s)
        crest.xScale = side * (side > 0 ? 1.12 - 0.2 * s : 1.12 + 0.34 * s); crest.yScale = abs(crest.xScale)
    }
    public func moment(_ m: Moment) {}
    public func point(_ p: Place) -> CGPoint? {
        switch p {
        case .rivalChef: window(x: 0, y: 110)
        case .rivalShop: window(x: 0, y: 40)
        case .bigWave: table.window.point(table.window.width / 2, table.layout.counterTop)
        default: nil
        }
    }
    /// A point near the sill, in units, as a point of the window at rest.
    private func window(x: CGFloat, y: CGFloat) -> CGPoint {
        CGPoint(x: table.window.width / 2 + (frame.sill.x + x) * frame.unit, y: table.window.height / 2 + (frame.sill.y + y) * frame.unit)
    }
}
