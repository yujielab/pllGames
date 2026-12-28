import CuvenCore
import SpriteKit

/// A sentence and one to three buttons: every message and question of the game. (First version, still empty.)
public final class QuestionSheet: Screen {
    public struct Answer { let text: Phrase, isMain: Bool, action: @MainActor () -> Void; public init(_ t: Phrase, isMain: Bool = false, _ a: @escaping @MainActor () -> Void) { text = t; self.isMain = isMain; action = a } }
    let text: Phrase, detail: Phrase?, answers: [Answer]
    /// An answer closes the sheet before its action runs.
    public init(_ text: Phrase, detail: Phrase? = nil, _ answers: [Answer]) { self.text = text; self.detail = detail; self.answers = answers; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
}
