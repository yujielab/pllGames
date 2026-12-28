import SpriteKit

// What moves in the distance and in the air, in the painted backgrounds and in the bay.

/// Crosses the picture without hurry and comes in again on the other side: a cloud, a boat.
final class Drifter {
    let node: SKSpriteNode
    private let speed: Double, half: CGFloat
    /// `speed` in units per second, negative = to the left.
    init(_ s: Sprite, at p: CGPoint, scale: CGFloat = 1, speed v: Double) { node = s.node(at: p, scale: scale); speed = v; half = s.width * scale / 2 }
    func update(_ dt: Double, reach: CGFloat) {
        node.position.x += speed * dt; let far = reach + half
        if abs(node.position.x) > far, node.position.x * speed > 0 { node.position.x = speed > 0 ? -far : far }
    }
}

/// A gull far away: beats its wings a few times, then sails.
final class FarGull {
    let node: SKSpriteNode
    private let frames: [Sprite], height: CGFloat, phase: Double, speed: Double
    private var time = 0.0
    init(_ f: [Sprite], at p: CGPoint, scale: CGFloat, phase a: Double, speed v: Double = -34) { frames = f; node = f[0].node(at: p, scale: scale); node.xScale = v > 0 ? -scale : scale; height = p.y; phase = a; speed = v }
    func update(_ dt: Double, reach: CGFloat) {
        time += dt; let beat = (time + phase).truncatingRemainder(dividingBy: 3.4)
        node.show(frames[beat < 2 ? Int(beat * 5) % 2 : 1]); node.position = CGPoint(x: node.position.x + speed * dt, y: height + 16 * sin((time + phase) * 0.55))
        if abs(node.position.x) > reach, node.position.x * speed > 0 { node.position.x = speed > 0 ? -reach - 400 : reach + 400 }
    }
}

/// Shafts of sunlight that sway a little, and the dust that floats in them.
final class Sunbeams {
    let node = SKNode()
    private var shafts: [(node: SKSpriteNode, turn: Double, light: Double)] = [], dust: [(node: SKSpriteNode, home: CGPoint, phase: Double)] = [], time = 0.0

    /// `from` = where each shaft comes in, with its direction in radians (0 = straight down, positive = to the right), its width and its strength.
    init(_ from: [(at: CGPoint, turn: Double, width: CGFloat, light: Double)], length: CGFloat, color: UInt32, motes: Int, in area: CGRect) {
        for f in from {
            let n = Sprite.airBeam.node(at: f.at); n.xScale = f.width; n.yScale = length / Sprite.airBeam.height; n.color = Palette.hex(color); n.colorBlendFactor = 1; node.addChild(n); shafts.append((n, f.turn, f.light))
        }
        for i in 0 ..< motes {
            let p = CGPoint(x: .random(in: area.minX ... area.maxX), y: .random(in: area.minY ... area.maxY)), n = Sprite.airMote.node(at: p, scale: .random(in: 0.25 ... 0.6)); n.color = Palette.hex(color); n.colorBlendFactor = 1; node.addChild(n); dust.append((n, p, Double(i) * 1.9))
        }
        update(0, isCalm: true)
    }
    func update(_ dt: Double, isCalm: Bool) {
        if !isCalm { time += dt }
        for (i, s) in shafts.enumerated() { let q = Double(i) * 2.1; s.node.zRotation = s.turn + 0.035 * sin(time * 0.21 + q); s.node.alpha = s.light * (1 + 0.3 * sin(time * 0.37 + q * 1.7)) }
        for d in dust { let t = time + d.phase; d.node.position = CGPoint(x: d.home.x + 44 * sin(t * 0.17), y: d.home.y + 30 * sin(t * 0.23 + d.phase)); d.node.alpha = 0.5 * max(0, sin(t * 0.47)) }
    }
}

/// The sun on the water: a handful of glints that flash up in turns, never two at once in step.
final class Glints {
    let node = SKNode()
    var reach: CGFloat, middle: CGFloat
    private let area: CGRect
    private var list: [(node: SKSpriteNode, time: Double, life: Double)] = []
    init(count: Int, over r: CGRect, color: SKColor? = nil, pictures: [Sprite] = Sprite.glint) {
        area = r; reach = r.width / 2; middle = r.midX
        for i in 0 ..< count { let n = pictures[i % 3 == 0 ? 1 : 0].node(); n.alpha = 0; n.blendMode = .add; if let c = color { n.color = c; n.colorBlendFactor = 1 }; node.addChild(n); list.append((n, .random(in: 0 ... 1), 0)) }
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
