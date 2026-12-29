import SpriteKit

/// The water between the two shops: ripples, glints, foam that drifts, a buoy, the big wave, the swells of the burgers, and the near swell in front of our counter.
final class BaySea {
    let back = SKNode(), crest = SKNode(), front = SKNode()
    let wave = TideWave(), spray = Splashes()
    /// Below the painted water there is only colour, for windows that are taller than all of it.
    let deep = SKSpriteNode(color: Palette.hex(0x2389A6), size: CGSize(width: 2650, height: 700)), ripples = Sprite.seaBack.node(), swell = Sprite.seaFront.node(), buoy = Sprite.buoy.node(scale: 0.8, z: 1), glints = Glints(count: 9, over: CGRect(x: -900, y: -84, width: 1800, height: 140))
    /// The sea before my counter goes on towards us, each row of crests nearer and larger than the last. One sees it when the camera is high or my kitchen has left the picture.
    private let rows = [(top: -548, size: 1.3), (top: -690, size: 1.7), (top: -872, size: 2.2), (top: -1125, size: 2.8)].enumerated().map { i, r in (node: Sprite.seaFront.node(z: 0.1 * CGFloat(i + 1)), top: CGFloat(r.top), size: CGFloat(r.size)) }
    /// Between the lower edge of the strip and the troughs of the first row one would see what sinks behind them.
    private let seam = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0.3, y: 0, width: 0.4, height: 0.02), in: Sprite.seaFront.texture), size: CGSize(width: Sprite.seaFront.width, height: 40))
    private var foam: [Foam] = [], surges = (0 ..< 3).map { _ in Surge() }
    /// The water in front of my counter runs out of the picture, 0...1: the big wave comes for me. How much higher than usual the sea stands on both sides.
    var ebb = 0.0, rise = 0.0
    /// Left end of the long strips at rest.
    private var rest: CGFloat = 0
    private var time = 0.0, drift = Spring(0, frequency: 0.35, damping: 0.9), nudge = Spring(0, frequency: 1, damping: 0.2)

    init() {
        deep.anchorPoint = CGPoint(x: Sprite.seaBack.anchor.x, y: 1); deep.position.y = -582; deep.zPosition = -1; ripples.addChild(deep); back.addChild(ripples); back.addChild(glints.node); back.addChild(buoy); glints.node.zPosition = 0.5
        foam = (0 ..< 5).map { Foam($0) }; for f in foam { f.node.zPosition = 2; back.addChild(f.node) }
        crest.addChild(wave.node); for s in surges { s.node.zPosition = 1; crest.addChild(s.node) }
        crest.addChild(spray.node); spray.node.zPosition = 2; front.addChild(swell); seam.anchorPoint = CGPoint(x: Sprite.seaFront.anchor.x, y: 1); seam.position.y = -583; seam.zPosition = 0.05; swell.addChild(seam); for (i, r) in rows.enumerated() { r.node.xScale = i % 2 == 0 ? -r.size : r.size; r.node.yScale = r.size; swell.addChild(r.node) }
    }
    func layout(_ f: BayFrame) {
        // the strips are 2650 wide and slide a little
        let need = (2 * f.half.width + 260) / 2350, k = max(1, need), x = -f.sill.x - 768 * k
        for s in [ripples, swell] { s.xScale = k; s.position.x = x }
        wave.layout(); buoy.position.x = f.buoy; glints.reach = f.half.width; glints.middle = -f.sill.x
        for a in foam { a.reach = f.half.width; a.middle = -f.sill.x }
        rest = x
    }

    /// The colour of the hour, for the water that moves.
    var light = SKColor.white { didSet { wave.light = light; spray.light = light; for s in surges { s.light = light } } }
    /// A swell that is on its way.
    var rolling: CGPoint? { surges.first { $0.isOn }?.at }
    /// What gets dark with the night. The deep water is plain colour without a picture.
    var water: [SKSpriteNode] { [ripples, swell, seam, buoy] + rows.map(\.node) }
    /// A swell runs from the mouth of the wave to one of the shops.
    func send(_ t: Surge.Trip, arrive: @escaping () -> Void) {
        (surges.first { !$0.isOn } ?? surges[0]).start(t, arrive: arrive); spray.play(at: CGPoint(x: t.from.x, y: t.from.y - 20), scale: 0.4 * t.start); nudge.velocity += 5
    }
    /// True when the lip of the big wave hits the water.
    func update(_ dt: Double, tide: Double, heave: Double) -> Bool {
        // when we are losing, the water stands at our rope
        time += dt; drift.goal = tide * 60; let d = drift.step(dt), n = nudge.step(dt), high = max(0, -tide)
        ripples.position = CGPoint(x: rest + 26 * sin(time * 0.21) + d * 0.5, y: BayFrame.at(0, 0).y + 1.5 * sin(time * 0.8) + rise)
        swell.position = CGPoint(x: rest + 44 * sin(time * 0.31 + 1) + d, y: BayFrame.at(0, -6).y + 90 * high * high.squareRoot() + (4.5 + 3 * high) * heave * sin(time * 1.25) + 4 * n - 800 * ebb + rise)
        // the middle of the painted strip is at 768, its crests begin 449 below its origin
        for (i, r) in rows.enumerated() { r.node.position = CGPoint(x: 768 - 768 * r.node.xScale + 30 * r.size * sin(time * 0.31 + Double(i) * 2.2), y: r.top + 449 * r.size + 4 * r.size * sin(time * 1.1 - Double(i) * 1.3)) }
        buoy.position.y = BayFrame.at(0, 452).y + rise + 3 * heave * sin(time * 1.5 + 2) + 5 * n; buoy.zRotation = 0.1 * sin(time * 1.15) + 0.05 * n
        for f in foam { f.update(dt, wind: drift.velocity * 0.4, rise: rise) }
        glints.node.position.y = rise; glints.update(dt); for s in surges { s.update(dt) }; spray.update(dt)
        return wave.update(dt, tide: tide, heave: heave)
    }

    /// A patch of lace on the water: comes, drifts, goes, and is somewhere else the next time.
    private final class Foam {
        let node: SKSpriteNode
        var reach: CGFloat = 800, middle: CGFloat = 0
        private var time: Double, life = 6.0, far = 0.5, lies: CGFloat = 0
        init(_ i: Int) { node = Sprite.foam[i % 3].node(); time = -Double(i) * 1.3; node.alpha = 0 }
        func update(_ dt: Double, wind: Double, rise: CGFloat) {
            time += dt
            if time > life || (node.alpha == 0 && time >= 0 && time < dt * 1.5) {
                time = 0; life = .random(in: 5 ... 9); far = .random(in: 0 ... 1)
                node.position = CGPoint(x: middle + .random(in: -reach ... reach), y: 0); lies = BayFrame.at(0, 466 - 74 * far).y; node.setScale(0.95 - 0.55 * far)
            }
            node.position.y = lies + rise; node.alpha = time < 0 ? 0 : 0.85 * min(1, time / 1.4, (life - time) / 1.8); node.position.x += (7 + wind) * (1 - 0.5 * far) * dt
        }
    }
}
