import SpriteKit

/// A picture whose edges keep their size while the middle grows: boards stretch sideways, sheets of paper in both directions.
/// One sprite with a `centerRect`, so there is never a seam. Units: art units, origin = registration point of the picture.
public final class Slices: SKNode {
    private var sprite: Sprite
    private let base: CGSize, caps: CGFloat, tall: Bool, picture: SKSpriteNode
    /// Size of the drawing without its shadow.
    public private(set) var size: CGSize

    /// `base` = size of the drawing without its shadow, `caps` = width of the edges that stay as they are.
    public init(_ s: Sprite, base: CGSize, caps: CGFloat = 60, tall: Bool = false) {
        sprite = s; self.base = base; self.caps = caps; self.tall = tall; size = base; picture = s.node()
        super.init()
        picture.anchorPoint = .zero; addChild(picture); show(s)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    /// Another picture with the same edges, for example the pressed board.
    public func show(_ s: Sprite) {
        sprite = s; picture.setScale(1); picture.texture = s.texture; picture.size = s.size
        let (x, w) = middle(s.width, s.anchor.x, base.width), (y, h) = tall ? middle(s.height, s.anchor.y, base.height) : (0, 1)
        picture.centerRect = CGRect(x: x, y: y, width: w, height: h)
        resize(width: size.width, height: size.height)
    }
    /// The part that is stretched, as a share of the whole picture.
    private func middle(_ full: CGFloat, _ anchor: CGFloat, _ base: CGFloat) -> (CGFloat, CGFloat) { ((anchor * full - base / 2 + caps) / full, (base - 2 * caps) / full) }

    public func resize(width w: CGFloat, height h: CGFloat? = nil) {
        size = CGSize(width: max(2 * caps + 1, w), height: tall ? max(2 * caps + 1, h ?? size.height) : base.height)
        let dx = size.width - base.width, dy = size.height - base.height
        picture.xScale = Self.stretch((sprite.width + dx) / sprite.width); picture.yScale = tall ? Self.stretch((sprite.height + dy) / sprite.height) : 1
        picture.position = CGPoint(x: -sprite.anchor.x * sprite.width - dx / 2, y: -sprite.anchor.y * sprite.height - dy / 2)
    }

    /// At a scale of exactly 1 the real SpriteKit lets the edges fill the whole picture (round screws became oval), at any other scale it is right. So never exactly 1.
    static func stretch(_ s: CGFloat) -> CGFloat { abs(s - 1) < 0.004 ? 1.004 : s }

    /// The boards and sheets of the game.
    public static func sign(_ s: Sprite, width: CGFloat) -> Slices { made(Slices(s, base: CGSize(width: 420, height: 130)), width, nil) }
    public static func paper(width: CGFloat, height: CGFloat) -> Slices { made(Slices(.paper, base: CGSize(width: 700, height: 500), tall: true), width, height) }
    public static func card(width: CGFloat, height: CGFloat) -> Slices { made(Slices(.card, base: CGSize(width: 420, height: 300), tall: true), width, height) }
    public static func balloon(width: CGFloat, height: CGFloat) -> Slices { made(Slices(.balloon, base: CGSize(width: 300, height: 170), caps: 72, tall: true), width, height) }
    private static func made(_ n: Slices, _ w: CGFloat, _ h: CGFloat?) -> Slices { n.resize(width: w, height: h); return n }
}
