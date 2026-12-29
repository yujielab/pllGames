import CuvenCore
import SpriteKit

/// The painted waves in the tube: three rows on each side, laid of single waves, which slide against each other and always with the push of their water.
/// A row ends where the crest is opaque from rim to rim, so nothing has to be cut.
final class TideRows {
    let node = SKNode()
    /// Length of one wave of a row in units, and how fast the row walks.
    private static let length: [CGFloat] = [48, 44, 40], pace = [1, 0.55, 1.35]
    private var tiles: [[SKSpriteNode]] = [], long: CGFloat = 0, walk = 0.0

    func layout(_ l: CGFloat) {
        guard l != long else { return }
        long = l; node.removeAllChildren(); tiles = []
        for s in [Sprite.barWavesMine, Sprite.barWavesHis] {
            for (i, p) in s.enumerated() { let row = (0 ..< Int((2 * l / Self.length[i]).rounded(.up)) + 1).map { _ in p.node(z: 0.1 + 0.1 * CGFloat(i)) }; row.forEach { $0.isHidden = true; node.addChild($0) }; tiles.append(row) }
        }
    }
    /// `leansRight` = my crest is on top.
    func update(_ dt: Double, crest b: CGFloat, leansRight: Bool, speed: Double) {
        walk += dt * speed
        for i in 0 ..< 3 {
            let l = Self.length[i], shift = CGFloat((walk * Self.pace[i]).truncatingRemainder(dividingBy: Double(l)))
            for (k, n) in tiles[i].enumerated() { let x = -long - l + shift + CGFloat(k) * l; n.isHidden = x + l > b + (leansRight ? 6 : 46); n.position.x = x }
            for (k, n) in tiles[3 + i].enumerated() { let x = long - shift - CGFloat(k) * l; n.isHidden = x < b - (leansRight ? 46 : 6) || x >= long; n.position.x = x }
        }
    }
}

/// What lives in one of the two waters: a small fish that swims against the crest, and flecks of foam that drift with the push. The less water, the less room for it.
final class TideLife {
    let node = SKNode()
    var long: CGFloat = 390
    private let side: Side, fish: SKSpriteNode, pictures: [Sprite], flecks: [SKSpriteNode]
    private var time = Double.random(in: 0 ... 9), x: CGFloat?, size = Spring(0, frequency: 3, damping: 0.4), hop = Spring(0, frequency: 1.9, damping: 0.3), drift = [0.2, 0.7]

    init(_ s: Side) {
        side = s; pictures = s == .me ? Sprite.barFishMine : Sprite.barFishHis; fish = pictures[0].node(z: 0.9); flecks = (0 ..< 2).map { Sprite.barFleck[(s == .me ? $0 : 2 - $0)].node(z: 0.6) }
        for n in flecks + [fish] { n.isHidden = true; node.addChild(n) }
    }
    /// `runner` = where a small wave runs through this water right now.
    func update(_ dt: Double, crest b: CGFloat, leansRight: Bool, runner: CGFloat?, isCalm: Bool) {
        time += dt; let d: CGFloat = side == .me ? 1 : -1, wall = -d * (long - 62), foot = b - d * (leansRight == (side == .me) ? 112 : 84), room = max(0, (foot - wall) * d)
        let goal = wall + d * room * CGFloat(0.56 + (isCalm ? 0 : 0.16 * sin(time * 0.55))); x = x.map { $0 + (goal - $0) * CGFloat(min(1, dt * 2.6)) } ?? goal
        size.goal = room > 64 ? 1 : 0; let s = CGFloat(max(0, isCalm ? size.goal : size.step(dt))); fish.isHidden = s < 0.03
        if let r = runner, !isCalm, abs(r - (x ?? 0)) < 34 { hop.velocity += 230 * dt * 6 }
        hop.step(dt); fish.position = CGPoint(x: x ?? 0, y: CGFloat(isCalm ? 0 : 3.5 * sin(time * 2.2) + max(-6, min(30, hop.value)))); fish.setScale(s); fish.zRotation = isCalm ? 0 : d * CGFloat(0.05 * sin(time * 2.2 + 0.9) + min(0.5, hop.velocity * 0.0035))
        fish.show(pictures[[0, 1, 2, 1][Int(time * (runner == nil ? 8 : 15)) % 4]])
        for (i, n) in flecks.enumerated() {
            drift[i] += dt * (isCalm ? 0.02 : 0.045 + 0.018 * Double(i)); if drift[i] > 1 { drift[i] = 0 }; let t = drift[i]; n.isHidden = room < 40
            n.position = CGPoint(x: wall + d * room * CGFloat(t), y: CGFloat((i == 0 ? 14 : -17) + 2.5 * sin(time * 1.5 + Double(i) * 2))); n.setScale(CGFloat((0.85 + 0.2 * Double(i)) * min(1, 9 * min(t, 1 - t))))
        }
    }
}
