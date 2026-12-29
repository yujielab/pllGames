import SpriteKit

/// A small word with a stroke of the brush below it: the quiet way to the small print. Units: points.
final class LinkWord: Button {
    private let text: String, stroke = Sprite.underline.node(), words = SKNode()
    private var word: Lettering?
    /// Width of the word at the size of the last `resize`.
    private(set) var width: CGFloat = 0

    init(_ text: String, action: @escaping @MainActor () -> Void) {
        self.text = text; let face = SKNode(); face.addChild(words); words.addChild(stroke)
        super.init(face, area: .zero, label: text, action: action); give = 0.05
    }
    required init?(coder aDecoder: NSCoder) { nil }

    /// The finger may hit half of the space to the neighbours, `gap`, and 44 points of height.
    func resize(size: CGFloat, gap: CGFloat) {
        word?.node.removeFromParent(); let l = Lettering(text, size: size, color: Palette.navy, face: .text); words.addChild(l.node); word = l; width = l.width
        stroke.xScale = (width + size * 0.3) / 200; stroke.yScale = size / 16; stroke.position.y = -size * 0.78
        area = CGRect(x: -(width + gap) / 2, y: -max(44, size * 2.6) / 2, width: width + gap, height: max(44, size * 2.6))
    }
    /// Under the finger the word sinks and the ink of the stroke gets wet: coral, like everything that can be done here.
    override func pressed(_ on: Bool) {
        words.position = on ? CGPoint(x: 1, y: -1.5) : .zero; stroke.color = Palette.hex(0xD8402E); stroke.colorBlendFactor = on ? 1 : 0
        word?.color = on ? Palette.hex(0xB4261F) : Palette.navy
    }
}
