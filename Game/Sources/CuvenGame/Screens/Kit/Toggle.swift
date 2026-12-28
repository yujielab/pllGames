import SpriteKit

/// One line of the settings: picture, words, switch. The whole line can be touched.
public final class Toggle: Button {
    private let icon: SKSpriteNode?, knob: SKSpriteNode, word: Lettering
    public private(set) var isSet: Bool

    public init(_ text: String, icon: Sprite? = nil, isSet: Bool, width: CGFloat, height: CGFloat = 48, _ change: @escaping @MainActor (Bool) -> Void) {
        self.isSet = isSet; self.icon = icon?.node(); knob = (isSet ? Sprite.switchOn : .switchOff).node()
        word = Lettering(text, size: height * 0.42, color: Palette.navy, align: .left)
        let face = SKNode(); if let i = self.icon { face.addChild(i) }; face.addChild(word.node); face.addChild(knob)
        super.init(face, area: .zero, label: text) {}
        sound = "ui_toggle"
        action = { [weak self] in guard let self else { return }; set(!self.isSet); change(self.isSet) }
        resize(width: width, height: height)
    }
    public required init?(coder aDecoder: NSCoder) { nil }

    public func set(_ on: Bool) {
        isSet = on; let k = knob.yScale; knob.show(on ? .switchOn : .switchOff); knob.setScale(k); knob.run(.squash(k, amount: 0.18))
    }
    public func resize(width: CGFloat, height: CGFloat) {
        area = CGRect(x: -width / 2, y: -height / 2, width: width, height: height)
        let k = height * 0.72 / 58, side = icon == nil ? 0 : height * 0.95
        icon?.setScale(height * 0.72 / 84); icon?.position.x = -width / 2 + side / 2
        knob.setScale(k); knob.position.x = width / 2 - 56 * k
        word.node.position.x = -width / 2 + side + height * 0.1; word.maxWidth = width - side - 112 * k - height * 0.35
    }
}
