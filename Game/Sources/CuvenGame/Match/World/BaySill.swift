import CuvenCore
import SpriteKit

/// The friend's burger on his window sill. It grows layer by layer as it grows on his board, so I see when he is about to ring.
/// Origin = the sill where it stands.
final class BaySill {
    let node = SKNode()
    private struct Piece { let node: SKSpriteNode, rest: CGFloat; var fall = 0.0 }
    private var pieces: [Piece] = [], order: Order?, coming: Order?, layers = 0, height: CGFloat = 0
    /// Seconds since he has taken it off, and how much it floats because the sill is under water.
    private var taken: Double?, afloat = 0.0, level: CGFloat = 0
    private var time = 0.0, hop = 0.0, squash = Spring(0, frequency: 4.4, damping: 0.26)
    /// His third superb burger in a row: the sill glitters.
    var isHot = false
    private let glints = Glints(count: 6, over: CGRect(x: -58, y: -6, width: 116, height: 74), color: Palette.hex(0xFFD35C))
    private static let scale: CGFloat = 0.6

    init() { glints.node.zPosition = 1; glints.node.isHidden = true; node.addChild(glints.node) }

    /// What he builds, and how many layers lie on the bun.
    func show(_ o: Order?, layers n: Int) { coming = o; layers = n; if o != order, taken == nil { if pieces.isEmpty { order = o } else { take() } } }
    /// He has rung and lifts it off the sill. The next one begins when the bell is over.
    func take() { if !pieces.isEmpty, taken == nil { taken = 0 } }

    /// The clock has run out: what he has built so far jumps off the sill as it is. nil = nothing lies there. Origin = its middle.
    func jump() -> SKNode? {
        let all = pieces, middle = height / 2; order = nil; coming = nil; taken = nil; pieces = []; height = 0; guard all.count > 1 else { for p in all { p.node.removeFromParent() }; return nil }
        let n = SKNode(); for p in all { p.node.removeFromParent(); p.node.alpha = 1; p.node.position.y = p.rest - middle; n.addChild(p.node) }; return n
    }

    /// `water` = height of the sea above the sill, nil when it is dry.
    func update(_ dt: Double, water: CGFloat?, isCalm: Bool) {
        time += dt; afloat += ((water == nil ? 0 : 1) - afloat) * min(1, dt * 4); if let w = water { level = w }
        if let t = taken { taken = t + dt; if t > 0.14 { clear() }; if t > 0.7 { taken = nil; order = coming } } else { grow() }
        let s = isCalm ? 0 : CGFloat(squash.step(dt)), up = taken.map { CGFloat(min(1, $0 / 0.14)) } ?? 0, f = CGFloat(afloat)
        node.xScale = Self.scale * (1 - 0.3 * s); node.yScale = Self.scale * (1 + 0.45 * s)
        node.position.y = -5 + level * f + (isCalm ? 0 : 3 * f * sin(time * 2.3)) + 30 * up; node.zRotation = isCalm ? 0 : 0.07 * f * sin(time * 1.7)
        for i in pieces.indices {
            let p = pieces[i]; if p.fall < 1 { pieces[i].fall = isCalm ? 1 : min(1, p.fall + dt / 0.17); if pieces[i].fall == 1 { squash.velocity -= 4 } }
            let t = CGFloat(pieces[i].fall); p.node.position.y = p.rest + 80 * (1 - t * t); p.node.alpha = min(1, t * 5) * (1 - up)
        }
        // finished: it can hardly wait for the bell
        if let o = order, layers >= o.size, taken == nil { hop += dt; if hop > 0.7 { hop = 0; squash.velocity += 5 } }
        glints.node.isHidden = !isHot || isCalm; if isHot { glints.update(dt) }
    }
    private func grow() {
        guard let o = order else { return }
        let all: [(picture: Sprite, thick: CGFloat)] = [(.miniBunBottom, 24)] + o.layers.map { ($0.mini, $0.thick) } + [(.miniBunTop, 24)], goal = layers >= o.size ? all.count : 1 + max(0, layers)
        if pieces.count > goal, let p = pieces.popLast() { p.node.removeFromParent(); height -= all[pieces.count].thick; squash.velocity += 3 }
        if pieces.count < goal, pieces.last.map({ $0.fall >= 1 }) ?? true {
            let (picture, thick) = all[pieces.count], n = picture.node(z: CGFloat(pieces.count) * 0.02); n.alpha = 0; node.addChild(n)
            pieces.append(Piece(node: n, rest: height + thick / 2)); height += thick
        }
    }
    private func clear() { for p in pieces { p.node.removeFromParent() }; pieces = []; height = 0 }
}

private extension Food {
    /// What it adds to the height of the small burger.
    var thick: CGFloat { switch self { case .patty: 17; case .tomato, .egg: 10; case .lettuce, .onion: 9; case .cheddar, .pickles: 8; case .ketchup, .house, .mustard: 6 } }
}
