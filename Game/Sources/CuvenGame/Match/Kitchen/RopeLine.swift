import SpriteKit

/// A rope between two points, made of short pieces, so that it can bow when it is pulled through the air.
final class RopeLine {
    let node = SKNode()
    private let pieces: [SKSpriteNode], length: CGFloat

    init(pieces n: Int = 5) {
        let s = Sprite.rope; length = s.height / CGFloat(n)
        pieces = (0 ..< n).map { i in
            let p = SKSpriteNode(texture: SKTexture(rect: CGRect(x: 0, y: 1 - Double(i + 1) / Double(n), width: 1, height: 1 / Double(n)), in: s.texture), size: CGSize(width: s.width, height: s.height / CGFloat(n)))
            p.anchorPoint = CGPoint(x: s.anchor.x, y: 1); return p
        }
        pieces.forEach { node.addChild($0) }
    }
    /// `bow` = how far its middle hangs sideways.
    func hang(from a: CGPoint, to b: CGPoint, bow: Double) {
        let dx = Double(b.x - a.x), dy = Double(b.y - a.y), long = max(1, hypot(dx, dy)), n = Double(pieces.count)
        func at(_ t: Double) -> CGPoint { let s = sin(.pi * t) * bow / long; return CGPoint(x: Double(a.x) + dx * t - dy * s, y: Double(a.y) + dy * t + dx * s) }
        for (i, p) in pieces.enumerated() {
            let u = at(Double(i) / n), v = at(Double(i + 1) / n)
            p.position = u; p.yScale = (hypot(v.x - u.x, v.y - u.y) + 1.5) / length; p.zRotation = atan2(v.x - u.x, u.y - v.y)
        }
    }
}
