import CuvenCore
import SpriteKit

/// Entry points for the app and for the browser preview.
public enum Game {
    public static func firstScreen(_ stage: Stage) -> Screen { TitleScreen() }
    /// A room link: cuvenhamburger://r/482913 or https://…/r/482913
    public static func open(_ link: String, _ stage: Stage) {
        if !stage.isBorn { stage.link = link } else if let code = code(in: link) { stage.flow.visit(code) }
    }
    /// The six digits behind "/r/", or nil when the link is none of ours.
    static func code(in link: String) -> String? {
        guard link.hasPrefix("cuvenhamburger:") || link.hasPrefix("http"), let r = link.firstRange(of: "/r/") else { return nil }
        let digits = link[r.upperBound...].prefix(6)
        return digits.count == 6 && digits.allSatisfy(("0" ... "9").contains) && digits.first != "0" ? String(digits) : nil
    }
    /// Development only.
    private static var bot: AutoPlayer?
    /// Development only: opens a screen in a chosen state, for pictures and tests.
    /// title · roster · room <state> · join <state> · practice · settings · help · result <variant> · ask · lesson · practise easy|normal|hard · match (a sandbox, see `MatchScreen.debug`)
    /// server <url> · link <url> · open · code <digits> · ready · chef <n> · left-handed · twice · played · ticket <digits> · bot <skill> <seed> (cooks by itself) · wake (as if the app had been closed in a room) · leave · back · nodes · spoken (what VoiceOver finds); the screen on top hears everything else
    public static func debug(_ command: String, _ stage: Stage) {
        let w = command.split(separator: " ").map(String.init), rest = Array(w.dropFirst())
        switch w.first {
        case "title": stage.put(TitleScreen())
        case "roster": stage.put(RosterScreen())
        case "room": RoomScreen.debug(rest, stage)
        case "join": JoinSheet.debug(rest, stage)
        case "result": ResultScreen.debug(rest, stage)
        case "practice": stage.present(PracticeSheet())
        case "settings": stage.present(SettingsSheet())
        case "help": stage.present(HelpSheet())
        case "ask": stage.present(QuestionSheet(Say.Net.none, detail: Say.Net.perm, [.init(Say.Net.retry, isMain: true) {}, .init(Say.Net.offline) {}]))
        case "match": stage.put(MatchScreen(Sandbox())); stage.screen?.appeared()
        case "lesson": stage.flow.lesson()
        case "practise": stage.flow.practise(rest.first == "hard" ? .hard : rest.first == "normal" ? .normal : .easy)
        case "open": stage.flow.openRoom()
        case "code": stage.flow.join(rest.first ?? "")
        case "ready": stage.flow.ready(true)
        case "leave": stage.flow.leave()
        case "back": _ = stage.goBack()
        case "nodes": stage.services.announce("nodes \(stage.nodeCount) \(stage.screen.map { "\(type(of: $0))" } ?? "-") \(stage.sheets.count)")
        case "spoken": for i in stage.reader.items() { stage.services.announce("\(i.kind)\(i.isOn ? "" : " (off)") \(i.text)\(i.value.map { " = " + $0 } ?? "") [\(Int(i.box.minX)) \(Int(i.box.minY)) \(Int(i.box.width)) \(Int(i.box.height))]") }
        case "wake": stage.flow.comeBack()
        case "server": stage.flow.server = w.count > 1 ? w[1] : Flow.home
        case "link": open(w.count > 1 ? w[1] : "", stage)
        case "chef": stage.flow.profile.chefNumber = w.count > 1 ? Int(w[1]) ?? 0 : 0
        case "left-handed": stage.flow.profile.isLeftHanded = true; stage.screen?.layout()
        case "twice": stage.flow.profile.tapsTwice = true
        case "ticket": stage.flow.profile.lastRoom = rest.first
        case "bot" where rest.first == "off": bot = nil
        case "bot": let p = AutoPlayer(stage, skill: Double(rest.first ?? "") ?? 0.8, seed: rest.count > 1 ? Int(rest[1]) ?? 1 : 1); p.play(); bot = p
        case "played": stage.flow.profile.hasPlayed = true; stage.flow.profile.hasLearnt = true
        case "waving": stage.flow.profile.waving = rest.first.flatMap { Int($0) }
        default: (stage.sheets.last ?? stage.screen)?.command(w)
        }
    }
}
