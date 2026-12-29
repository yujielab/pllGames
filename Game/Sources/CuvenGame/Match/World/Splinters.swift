import SpriteKit

/// Bits of the rival's shop: planks, a piece of the frame, slates of the roof. They fly off when the water breaks the next part of it, and fall into the sea. Reused, they never make new nodes.
final class Splinters {
    let node = SKNode()
    private struct Bit { let node: SKSpriteNode, from: CGPoint, way: CGVector, spin: CGFloat }
    /// Units from the sill, units and turns per second.
    private let bits = [(0, -196, 40, -300, 560, 1.1), (1, 170, 30, 220, 640, -1.6), (2, 70, 236, 130, 420, 1.3), (2, -130, 226, -210, 480, -1.5), (0, 250, 60, 360, 470, -0.9)].map { i, x, y, dx, dy, s in
        Bit(node: Sprite.splinter[i].node(scale: 0.8), from: CGPoint(x: x, y: y), way: CGVector(dx: dx, dy: dy), spin: s * 2 * .pi)
    }
    private var time = Splinters.lasts, side: CGFloat = 1
    private static let lasts = 1.2, pull: CGFloat = 1700, sea: CGFloat = -84
    init() { for b in bits { b.node.isHidden = true; node.addChild(b.node) } }

    func fly() { time = 0; side = Bool.random() ? 1 : -1 }
    func update(_ dt: Double) {
        guard time < Self.lasts else { return }
        time += dt; let t = CGFloat(time)
        for b in bits {
            let p = CGPoint(x: side * (b.from.x + b.way.dx * t), y: b.from.y + b.way.dy * t - Self.pull * t * t / 2)
            b.node.position = p; b.node.zRotation = side * b.spin * t; b.node.isHidden = p.y < Self.sea || time >= Self.lasts
        }
    }
}
