import SpriteKit

/// A picture whose edges keep their size while the middle grows: boards stretch sideways, sheets of paper in both directions.
public final class Slices: SKNode {
    private var sprite: Sprite
    private let base: CGSize, caps: CGFloat, tall: Bool
    private var parts: [SKSpriteNode] = []
    public private(set) var size = CGSize.zero

    /// `base` = size of the drawing without its shadow, `caps` = width of the edges that stay as they are, both in art units.
    public init(_ s: Sprite, base: CGSize, caps: CGFloat = 60, tall: Bool = false) {
        sprite = s; self.base = base; self.caps = caps; self.tall = tall
        super.init()
        for _ in 0 ..< (tall ? 9 : 3) { let n = SKSpriteNode(texture: nil, size: .zero); n.anchorPoint = .zero; parts.append(n); addChild(n) }
        show(s); resize(width: base.width, height: base.height)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    /// Another picture with the same edges, for example the pressed board.
    public func show(_ s: Sprite) {
        sprite = s
        for (i, n) in parts.enumerated() {
            let (x, w) = cut(i % 3, s.width, s.anchor.x, base.width), (y, h) = tall ? cut(i / 3, s.height, s.anchor.y, base.height) : (0, s.height)
            n.texture = SKTexture(rect: CGRect(x: x / s.width, y: y / s.height, width: w / s.width, height: h / s.height), in: s.texture)
        }
        if size.width > 0 { resize(width: size.width, height: size.height) }
    }
    private func cut(_ i: Int, _ full: CGFloat, _ anchor: CGFloat, _ base: CGFloat) -> (CGFloat, CGFloat) {
        let a = anchor * full - base / 2 + caps, b = (1 - anchor) * full - base / 2 + caps
        return i == 0 ? (0, a) : i == 1 ? (a, full - a - b) : (full - b, b)
    }
    /// New size of the drawing without its shadow, in art units.
    public func resize(width w: CGFloat, height h: CGFloat? = nil) {
        size = CGSize(width: max(2 * caps, w), height: tall ? max(2 * caps, h ?? base.height) : base.height)
        for (i, n) in parts.enumerated() {
            let (x, dx) = span(i % 3, sprite.width, sprite.anchor.x, base.width, size.width)
            let (y, dy) = tall ? span(i / 3, sprite.height, sprite.anchor.y, base.height, size.height) : (-sprite.anchor.y * sprite.height, sprite.height)
            n.position = CGPoint(x: x, y: y); n.size = CGSize(width: dx, height: dy)
        }
    }
    private func span(_ i: Int, _ full: CGFloat, _ anchor: CGFloat, _ base: CGFloat, _ now: CGFloat) -> (CGFloat, CGFloat) {
        let a = anchor * full - base / 2 + caps, b = (1 - anchor) * full - base / 2 + caps, edge = now / 2 - caps
        return i == 0 ? (-edge - a, a) : i == 1 ? (-edge - 0.4, 2 * edge + 0.8) : (edge, b)
    }

    /// The boards and sheets of the game.
    public static func sign(_ s: Sprite, width: CGFloat) -> Slices { let n = Slices(s, base: CGSize(width: 420, height: 130)); n.resize(width: width); return n }
    public static func paper(width: CGFloat, height: CGFloat) -> Slices { let n = Slices(.paper, base: CGSize(width: 700, height: 500), tall: true); n.resize(width: width, height: height); return n }
    public static func card(width: CGFloat, height: CGFloat) -> Slices { let n = Slices(.card, base: CGSize(width: 420, height: 300), tall: true); n.resize(width: width, height: height); return n }
}
