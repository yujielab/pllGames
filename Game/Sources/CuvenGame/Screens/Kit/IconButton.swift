import SpriteKit

/// A round wooden key with a picture on it. `cog` and `pause` are brass buttons of their own and come without the key.
public final class IconButton: Button {
    private let key: SKSpriteNode?, icon: SKSpriteNode, side: CGFloat

    /// `size` = diameter in points; the touch area is never smaller than 44 points. `isFlipped` = the arrow points to the other side.
    public init(_ s: Sprite, size: CGFloat = 52, label: String, isFlipped: Bool = false, action: @escaping @MainActor () -> Void) {
        let isWhole = s == .cog || s == .pause; side = isFlipped ? -1 : 1
        key = isWhole ? nil : Sprite.key.node(); icon = s.node()
        let face = SKNode(); if let key { face.addChild(key) }; face.addChild(icon); icon.zPosition = 1
        super.init(face, area: .zero, label: label, action: action)
        pressed(false); resize(size)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func resize(_ size: CGFloat) {
        face.setScale(size / (key == nil ? 80 : 114)); let a = max(48, size + 6); area = CGRect(x: -a / 2, y: -a / 2, width: a, height: a)
    }
    public func show(_ s: Sprite) { icon.show(s); pressed(isDown) }
    public override func pressed(_ on: Bool) {
        guard let key else { return }
        key.show(on ? .keyDown : .key); icon.xScale = 0.78 * side; icon.yScale = 0.78; icon.position.y = on ? -5 : 5
    }
}
