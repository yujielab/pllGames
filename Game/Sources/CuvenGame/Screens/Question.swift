import CuvenCore
import SpriteKit

/// A sentence and one to three buttons: every message and question of the game.
public final class QuestionSheet: Screen {
    public struct Answer { let text: Phrase, isMain: Bool, action: @MainActor () -> Void; public init(_ t: Phrase, isMain: Bool = false, _ a: @escaping @MainActor () -> Void) { text = t; self.isMain = isMain; action = a } }
    private let text: Phrase, detail: Phrase?, answers: [Answer]
    private var sheet: Sheet!, words: Lettering!, small: Lettering?, signs: [SignButton] = []

    /// An answer closes the sheet before its action runs. Without answers there is only the cross.
    public init(_ text: Phrase, detail: Phrase? = nil, _ answers: [Answer]) { self.text = text; self.detail = detail; self.answers = answers; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }

    public override func build() {
        sheet = Sheet(self, isClosable: answers.isEmpty); addChild(sheet.node)
        signs = answers.map { a in SignButton(services.say(a.text), a.isMain ? .coral : .cream) { [weak self] in self?.sheet.close(then: a.action) } }
        signs.forEach { add($0, to: sheet.content) }
    }
    public override func layout() {
        let g = window.grow, width = min(480 * g, window.free.width - 40), inner = width - 60 * g, count = CGFloat(max(1, signs.count))
        words?.node.removeFromParent(); small?.node.removeFromParent()
        words = Lettering(services.say(text), size: 22 * g, color: Palette.navy, wrap: inner)
        small = detail.map { Lettering(services.say($0), size: 15 * g, color: Palette.brown, face: .text, wrap: inner) }
        let gap = 14 * g, sign = 54 * g, second = small.map { $0.height + gap } ?? 0
        let height = 34 * g + words.height + second + gap + sign + 24 * g
        sheet.layout(width: width, height: height)
        var y = sheet.size.height / 2 - 32 * g
        words.node.position.y = y; sheet.content.addChild(words.node); y -= words.height + gap
        if let small { small.node.position.y = y; sheet.content.addChild(small.node) }
        let one = (inner - gap * (count - 1)) / count
        for (i, s) in signs.enumerated() { s.resize(width: min(one, 210 * g), height: sign); s.position = CGPoint(x: (CGFloat(i) - (count - 1) / 2) * (min(one, 210 * g) + gap), y: -sheet.size.height / 2 + 22 * g + sign / 2) }
    }
    public override func update(_ dt: Double) { sheet.update(dt) }
    public override func touch(_ f: Finger) { sheet.touch(f) }
    public override func back() -> Bool { if answers.isEmpty { sheet.close() }; return true }
}
