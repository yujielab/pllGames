import SpriteKit

/// One round wooden key of the keypad, with a digit or a picture.
final class PadKey: Button {
    private let key = Sprite.key.node(), sign: SKNode

    init(digit: String, label: String, action: @escaping @MainActor () -> Void) { sign = Lettering(digit, size: 66, color: Palette.navy, face: .digit).node; super.init(SKNode(), area: .zero, label: label, action: action); finish() }
    init(_ picture: Sprite, label: String, action: @escaping @MainActor () -> Void) { sign = picture.node(scale: 0.74); super.init(SKNode(), area: .zero, label: label, action: action); finish() }
    required init?(coder aDecoder: NSCoder) { nil }
    private func finish() { face.addChild(key); sign.zPosition = 1; face.addChild(sign); sound = "ui_key"; pressed(false) }

    /// Diameter in points, and the distance to the next key, which is also the touch area.
    func resize(_ size: CGFloat, pitch: CGSize) { face.setScale(size / 114); area = CGRect(x: -pitch.width / 2, y: -pitch.height / 2, width: pitch.width, height: pitch.height) }
    override func pressed(_ on: Bool) { key.show(on ? .keyDown : .key); sign.position.y = on ? -7 : 4 }
}
