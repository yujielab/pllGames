import SpriteKit

/// One round wooden key of the keypad, with a digit, a word or a picture. A key that is of no use right now is pushed in and has the colour of sand.
final class PadKey: Button {
    private let key = Sprite.key.node(), digit: Lettering?, picture: SKSpriteNode?
    /// False = pushed in and dead.
    var isUseful = true { didSet { if isUseful != oldValue { isListening = isUseful; show() } } }

    init(digit d: String, label: String, action: @escaping @MainActor () -> Void) { digit = Lettering(d, size: 66, color: Palette.navy, face: .digit); picture = nil; super.init(SKNode(), area: .zero, label: label, action: action); finish() }
    init(word w: String, action: @escaping @MainActor () -> Void) { digit = Lettering(w, size: w.utf8.count > w.count ? 36 : 25, color: Palette.navy, face: .hand, maxWidth: 76); picture = nil; super.init(SKNode(), area: .zero, label: w, action: action); finish() }
    init(_ p: Sprite, label: String, action: @escaping @MainActor () -> Void) { digit = nil; picture = p.node(scale: 0.74); super.init(SKNode(), area: .zero, label: label, action: action); finish() }
    required init?(coder aDecoder: NSCoder) { nil }
    private func finish() {
        face.addChild(key); for n in [digit?.node, picture] as [SKNode?] { if let n { n.zPosition = 1; face.addChild(n) } }
        sound = "ui_key"; show()
    }
    /// Diameter in points, and the distance to the next key, which is also the touch area.
    func resize(_ size: CGFloat, pitch: CGSize) { face.setScale(size / 114); area = CGRect(x: -pitch.width / 2, y: -pitch.height / 2, width: pitch.width, height: pitch.height) }
    override func pressed(_ on: Bool) { show() }
    private func show() {
        key.show(!isUseful ? .keyOff : isDown ? .keyDown : .key); let y: CGFloat = isUseful && !isDown ? 4 : -4
        digit?.color = isUseful ? Palette.navy : Palette.hex(0x94744A); digit?.node.position.y = y
        picture?.color = Palette.hex(0xD9BC86); picture?.colorBlendFactor = isUseful ? 0 : 0.75; picture?.position.y = y
    }
}
