import CuvenCore
import SpriteKit

/// Entry points for the app and for the browser preview.
public enum Game {
    private static var commands: [String] = []

    public static func firstScreen(_ stage: Stage) -> Screen { TitleScreen() }
    /// A room link: cuvenhamburger://r/482913 or https://…/r/482913
    public static func open(_ link: String, _ stage: Stage) { if let code = code(in: link) { stage.flow.visit(code) } }
    /// The six digits behind "/r/", or nil when the link is none of ours.
    static func code(in link: String) -> String? {
        guard link.hasPrefix("cuvenhamburger:") || link.hasPrefix("http"), let r = link.firstRange(of: "/r/") else { return nil }
        let digits = link[r.upperBound...].prefix(6)
        return digits.count == 6 && digits.allSatisfy(("0" ... "9").contains) && digits.first != "0" ? String(digits) : nil
    }
    /// Launch arguments of the app: "-debug <command>" opens a screen in a chosen state, for pictures and tests.
    public static func launch(_ arguments: [String]) {
        if let i = arguments.firstIndex(of: "-debug") { commands = arguments[(i + 1)...].joined(separator: " ").split(separator: ";").map(String.init) }
    }
    /// Development only: opens a screen in a chosen state, for pictures and tests.
    /// title · roster · room · join · practice · settings · help · result win|lose|draw · match · then for the match: tide, left, floats, moment (see `MatchScreen.debug`).
    public static func debug(_ command: String, _ stage: Stage) {
        let w = command.split(separator: " ").map(String.init)
        switch w.first {
        case "title": stage.put(TitleScreen())
        case "roster": stage.put(RosterScreen())
        case "room": stage.put(RoomScreen())
        case "join": stage.present(JoinSheet())
        case "practice": stage.present(PracticeSheet())
        case "settings": stage.present(SettingsSheet())
        case "help": stage.present(HelpSheet())
        case "ask": stage.present(QuestionSheet(Say.Net.none, detail: Say.Net.perm, [.init(Say.Net.retry, isMain: true) {}, .init(Say.Net.offline) {}]))
        case "result":
            let who = w.count > 1 ? w[1] : "win"
            stage.put(ResultScreen(Wire.Result(w: who == "win" ? 0 : who == "lose" ? 1 : -1, why: .time, tide: 420, serves: [14, 11], best: [97, 88], landed: [3, 1]), me: stage.flow.profile.chef, rival: .keel, seat: .host))
        case "match": stage.put(MatchScreen()); stage.screen?.appeared()
        case "server": stage.flow.server = w.count > 1 ? w[1] : Flow.home
        case "link": open(w.count > 1 ? w[1] : "", stage)
        case "chef": stage.flow.profile.chefNumber = w.count > 1 ? Int(w[1]) ?? 0 : 0
        case "left-handed": stage.flow.profile.isLeftHanded = true; stage.screen?.layout()
        default: (stage.screen as? MatchScreen)?.debug(w)
        }
    }
}
