import CuvenCore
import SpriteKit

/// What the phone remembers. Nothing of this leaves the device except the number of the cook.
public struct Profile: Codable, Equatable, Sendable {
    public var chefNumber = 0, isLeftHanded = false, isSoundOn = true, isMusicOn = true, isVibrationOn = true
    /// Two taps instead of holding, and no swinging pictures.
    public var tapsTwice = false, isCalm = false
    public var hasPlayed = false, hasLearnt = false
    public var lastRoom: String?
    public var chef: Chef { get { Chef(wire: chefNumber) } set { chefNumber = newValue.rawValue } }
    public init() {}
}

/// The way through the game: who I am, which room I am in, which screen comes next.
/// Screens call the functions below; they never change the screen themselves.
public final class Flow {
    /// The address of our server, the only one the app knows.
    public static let home = "https://play.cuven.example"
    unowned let stage: Stage
    /// Debug command `server`: another address for tests.
    var server = Flow.home
    public var profile = Profile() { didSet { if profile != oldValue { save() } } }
    /// The room with my friend. It lives longer than one screen: room, match, result, rematch.
    public internal(set) var client: RoomClient?
    /// The room inside the phone where the computer plays, from the choice of the strength until I leave.
    public private(set) var practice: PracticeRoom?
    /// The room of the match that is running or has just ended: the computer's or my friend's.
    public var arena: RoomClient? { practice?.client ?? client }

    public init(_ s: Stage) {
        stage = s
        if let t = s.services.load("profile"), let p = try? JSONDecoder().decode(Profile.self, from: Data(t.utf8)) { profile = p }
    }
    private func save() { if let d = try? JSONEncoder().encode(profile) { stage.services.save("profile", String(decoding: d, as: UTF8.self)) } }

    // MARK: Places without a friend

    public func title() { stage.go { TitleScreen() } }
    public func chooseChef() { stage.go { RosterScreen() } }
    public func settings() { stage.present(SettingsSheet()) }
    public func help() { stage.present(HelpSheet()) }
    public func askCode() { stage.present(JoinSheet()) }
    public func choosePractice() { stage.present(PracticeSheet()) }
    public func lesson() { stage.go { MatchScreen() } }
    public func practise(_ skill: PracticeNetwork.Skill) {
        practice?.client.leave()
        let p = PracticeRoom(skill, me: profile.chef); practice = p; stage.go { MatchScreen() }
    }

    // MARK: The room with my friend

    /// Opens a room and shows it at once; the code appears when the server has answered.
    public func openRoom() { meet { $0.open(chef: self.profile.chefNumber) }; stage.go { RoomScreen() } }
    /// The six digits are complete. The keypad stays until the room lets me in or says why not.
    public func join(_ code: String) { meet { $0.join(code, chef: self.profile.chefNumber) } }
    /// By link or with the ticket "Last room": shows the room at once.
    public func visit(_ code: String) { join(code); stage.go { RoomScreen() } }
    private func meet(_ how: (RoomClient) -> Void) {
        client?.leave(); let c = RoomClient(server: server, network: DeviceNetwork(stage.services)); client = c; how(c)
    }
    /// The message for the friend. The link stands alone on the last line; the share sheet gets it as a thing of its own.
    private func invitation(link: String) -> String { stage.services.say(Say.Share.text.with(["code": client?.code ?? "", "link": link])) }
    private var link: String { "\(server)/r/\(client?.code ?? "")" }
    public func share() { stage.services.share(String(invitation(link: "").dropLast()), link: link) }
    public func copyInvitation() { stage.services.copy(invitation(link: link)) }
    /// Another cook, in the room or on the roster.
    public func pick(_ c: Chef) { profile.chef = c; client?.pick(chef: c.rawValue) }
    /// "Ready", and after a match "Rematch". The match begins when both have said so.
    public func ready(_ on: Bool) { arena?.ready(on) }
    /// Plays the computer until the friend comes.
    public func warmUp() { practise(.normal) }
    /// From the result back to the room, to change the cook.
    public func backToRoom() { if practice != nil { leave() } else { stage.go { RoomScreen() } } }
    /// Leaves room and match and goes to the title.
    public func leave() { practice?.client.leave(); practice = nil; client?.leave(); client = nil; title() }
    public func again() { ready(true) }

    // MARK: Course of time

    /// Once per frame, before the screens.
    func tick(_ dt: Double) {
        if let p = practice { p.tick(dt); p.client.takeEvents().forEach { tell($0) } }
        if let c = client { c.tick(stage.now); c.takeEvents().forEach { tell($0) } }
    }
    private func tell(_ e: RoomClient.Event) {
        switch e {
        case .entered: if practice == nil, !(stage.screen is RoomScreen) { stage.go { RoomScreen() } }
        case .starting: stage.go { MatchScreen() }
        default: break
        }
        stage.screen?.room(e); stage.sheets.forEach { $0.room(e) }
    }
}

/// A match against the computer. Referee and rival sit inside the phone; for the screens it is a room like any other.
public final class PracticeRoom {
    public let client: RoomClient, skill: PracticeNetwork.Skill
    private let network: PracticeNetwork
    /// Stands still while the menu is open.
    public var isPaused = false
    private var clock = 0.0
    init(_ skill: PracticeNetwork.Skill, me: Chef) {
        self.skill = skill
        let rival = Chef.allCases.filter { $0 != me }.randomElement() ?? .keel
        network = PracticeNetwork(skill: skill, chef: rival.rawValue, seed: .random(in: 0 ... .max)); client = RoomClient(server: "", network: network)
        client.open(chef: me.rawValue)
    }
    func tick(_ dt: Double) { if !isPaused { clock += dt; network.tick(clock); client.tick(clock) } }
}

extension Screen { public var flow: Flow { stage.flow } }
