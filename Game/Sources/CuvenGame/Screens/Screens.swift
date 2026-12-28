import CuvenCore
import SpriteKit

// First versions: names and purpose only. The two board designers build them, each in a file of its own.

public final class TitleScreen: Screen { public override var music: String? { "music_title" } }
/// Four posters, choose my cook.
public final class RosterScreen: Screen {}
/// Nose to nose over the burger: code, share, both cooks, ready.
public final class RoomScreen: Screen {}
/// Winner on the pier, loser in the water, three boards, rematch.
public final class ResultScreen: Screen {
    let result: Wire.Result, me: Chef, rival: Chef, seat: Seat
    public init(_ r: Wire.Result, me: Chef, rival: Chef, seat: Seat) { result = r; self.me = me; self.rival = rival; self.seat = seat; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
}
/// Six digits.
public final class JoinSheet: Screen {}
public final class PracticeSheet: Screen {}
public final class SettingsSheet: Screen {}
/// The comic in six pictures.
public final class HelpSheet: Screen {}
/// A sentence and one or two buttons: every message and question of the game.
public final class QuestionSheet: Screen {
    public struct Answer { let text: Phrase, isMain: Bool, action: @MainActor () -> Void; public init(_ t: Phrase, isMain: Bool = false, _ a: @escaping @MainActor () -> Void) { text = t; self.isMain = isMain; action = a } }
    let text: Phrase, detail: Phrase?, answers: [Answer]
    public init(_ text: Phrase, detail: Phrase? = nil, _ answers: [Answer]) { self.text = text; self.detail = detail; self.answers = answers; super.init() }
    public required init?(coder aDecoder: NSCoder) { nil }
}
