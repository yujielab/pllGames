import SpriteKit

/// The water between the two shops: ripples, glints, foam that drifts, a buoy, the big wave, the swells of the burgers, and the near swell in front of our counter.
final class BaySea {
    let back = SKNode(), crest = SKNode(), front = SKNode()
    let wave = TideWave(), spray = Splashes()
    private let ripples = Sprite.seaBack.node(), swell = Sprite.seaFront.node(), buoy = Sprite.buoy.node(at: BayFrame.at(1330, 452), scale: 0.8, z: 1), glints = Glints(count: 9, over: CGRect(x: -900, y: -84, width: 1800, height: 140))
    private var foam: [Foam] = [], surges = (0 ..< 3).map { _ in Surge() }
    private var time = 0.0, drift = Spring(0, frequency: 0.35, damping: 0.9), nudge = Spring(0, frequency: 1, damping: 0.2)

    init() {
        back.addChild(ripples); back.addChild(glints.node); back.addChild(buoy); glints.node.zPosition = 0.5
        foam = (0 ..< 5).map { Foam($0) }; for f in foam { f.node.zPosition = 2; back.addChild(f.node) }
        crest.addChild(wave.node); for s in surges { s.node.zPosition = 1; crest.addChild(s.node) }
        crest.addChild(spray.node); spray.node.zPosition = 2; front.addChild(swell)
    }
    func layout(_ f: BayFrame) {
        // the strips are 2650 wide and slide a little
        let need = (2 * f.half.width + 260) / 2350, k = max(1, need), x = -f.sill.x - 768 * k
        for s in [ripples, swell] { s.xScale = k; s.position.x = x }
        wave.edge = 954 - f.sill.x - f.half.width; glints.reach = f.half.width; glints.middle = -f.sill.x
        for a in foam { a.reach = f.half.width; a.middle = -f.sill.x }
        rest = x
    }
    private var rest: CGFloat = 0

    /// A burger goes into the water and sends a swell to the other side.
    func send(_ t: Surge.Trip, arrive: @escaping () -> Void) {
        (surges.first { !$0.isOn } ?? surges[0]).start(t, plop: { [weak self] in
            guard let self else { return }
            spray.play(at: CGPoint(x: t.from.x, y: t.from.y + 30 * t.start), scale: 0.44 * t.start); if !t.isDud { nudge.velocity += 5 }
        }, arrive: arrive)
    }
    /// True when the lip of the big wave hits the water.
    func update(_ dt: Double, tide: Double, heave: Double) -> Bool {
        time += dt; drift.goal = tide * 60; let d = drift.step(dt), n = nudge.step(dt)
        ripples.position = CGPoint(x: rest + 26 * sin(time * 0.21) + d * 0.5, y: BayFrame.at(0, 0).y + 1.5 * sin(time * 0.8))
        swell.position = CGPoint(x: rest + 44 * sin(time * 0.31 + 1) + d, y: BayFrame.at(0, -6).y + 4.5 * heave * sin(time * 1.25) + 4 * n)
        buoy.position.y = BayFrame.at(0, 452).y + 3 * heave * sin(time * 1.5 + 2) + 5 * n; buoy.zRotation = 0.1 * sin(time * 1.15) + 0.05 * n
        for f in foam { f.update(dt, wind: drift.velocity * 0.4) }
        glints.update(dt); for s in surges { s.update(dt) }; spray.update(dt)
        return wave.update(dt, tide: tide, heave: heave)
    }

    /// A patch of lace on the water: comes, drifts, goes, and is somewhere else the next time.
    private final class Foam {
        let node: SKSpriteNode
        var reach: CGFloat = 800, middle: CGFloat = 0
        private var time: Double, life = 6.0, far = 0.5
        init(_ i: Int) { node = Sprite.foam[i % 3].node(); time = -Double(i) * 1.3; node.alpha = 0 }
        func update(_ dt: Double, wind: Double) {
            time += dt
            if time > life || (node.alpha == 0 && time >= 0 && time < dt * 1.5) {
                time = 0; life = .random(in: 5 ... 9); far = .random(in: 0 ... 1)
                node.position = CGPoint(x: middle + .random(in: -reach ... reach), y: BayFrame.at(0, 466 - 74 * far).y); node.setScale(0.95 - 0.55 * far)
            }
            node.alpha = time < 0 ? 0 : 0.85 * min(1, time / 1.4, (life - time) / 1.8); node.position.x += (7 + wind) * (1 - 0.5 * far) * dt
        }
    }
}

/// The sun on the water: a handful of glints that flash up in turns, never two at once in step.
final class Glints {
    let node = SKNode()
    var reach: CGFloat, middle: CGFloat
    private let area: CGRect
    private var list: [(node: SKSpriteNode, time: Double, life: Double)] = []
    init(count: Int, over r: CGRect) {
        area = r; reach = r.width / 2; middle = r.midX
        for i in 0 ..< count { let n = Sprite.glint[i % 3 == 0 ? 1 : 0].node(); n.alpha = 0; n.blendMode = .add; node.addChild(n); list.append((n, .random(in: 0 ... 1), 0)) }
    }
    func update(_ dt: Double) {
        for i in list.indices {
            list[i].time += dt; let l = list[i], n = l.node
            if l.time > l.life {
                let y = CGFloat.random(in: 0 ... 1); n.position = CGPoint(x: middle + .random(in: -reach ... reach), y: area.minY + area.height * y); n.setScale(1 - 0.55 * y)
                list[i].time = -.random(in: 0.1 ... 1.4); list[i].life = .random(in: 0.35 ... 0.8)
            }
            n.alpha = list[i].time < 0 ? 0 : 0.9 * sin(.pi * min(1, list[i].time / list[i].life))
        }
    }
}
