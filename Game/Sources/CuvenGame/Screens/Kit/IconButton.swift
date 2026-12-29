import SpriteKit

/// A round wooden key with a picture on it. `cog`, the ship's wheel, and `pause`, two pegs on a brass plate, are buttons of their own and come without the key.
public final class IconButton: Button {
    private let key: SKSpriteNode?, icon: SKSpriteNode, side: CGFloat
    /// A brass button: how it looks pushed in, and how many of its eight spokes the wheel has been turned so far.
    private let brass: (up: Sprite, down: Sprite)?
    private var spokes = 0
    private var calm: Bool { screen?.services.reduceMotion ?? true }

    /// `size` = diameter in points; the touch area is never smaller than 44 points. `isFlipped` = the arrow points to the other side.
    public init(_ s: Sprite, size: CGFloat = 52, label: String, isFlipped: Bool = false, action: @escaping @MainActor () -> Void) {
        brass = s == .cog ? (.cog, .cogDown) : s == .pause ? (.pause, .pauseDown) : nil; side = isFlipped ? -1 : 1
        key = brass == nil ? Sprite.key.node() : nil; icon = s.node()
        let face = SKNode(); if let key { face.addChild(key) }; face.addChild(icon); icon.zPosition = 1
        super.init(face, area: .zero, label: label, action: action)
        pressed(false); resize(size)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func resize(_ size: CGFloat) {
        face.setScale(size / (key == nil ? 84 : 105)); let a = max(48, size + 6); area = CGRect(x: -a / 2, y: -a / 2, width: a, height: a)
    }
    public func show(_ s: Sprite) { icon.show(s); pressed(isDown) }
    public override func pressed(_ on: Bool) {
        if let brass {
            icon.show(on ? brass.down : brass.up)
            // The wheel is steered on by one spoke when it is pressed and by another one when it is let go.
            guard brass.up == .cog, !calm else { return }
            spokes += 1; icon.run(SKAction.rotate(toAngle: -.pi / 4 * CGFloat(spokes), duration: on ? 0.14 : 0.6, curve: on ? Ease.out : Ease.elastic), withKey: "steer")
        }
        guard let key else { return }
        key.show(on ? .keyDown : .key); icon.xScale = 0.78 * side; icon.yScale = 0.78; icon.position.y = on ? -4 : 4
    }
}
