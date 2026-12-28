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

/// The way through the game: who I am, which room I am in, which screen comes next. (First version, the interaction designer builds it.)
public final class Flow {
    unowned let stage: Stage
    public var profile = Profile() { didSet { save() } }
    /// The room I am in. It lives longer than one screen: room, match, result, rematch.
    public internal(set) var client: RoomClient?
    public init(_ s: Stage) { stage = s; if let t = s.services.load("profile"), let p = try? JSONDecoder().decode(Profile.self, from: Data(t.utf8)) { profile = p } }
    private func save() { if let d = try? JSONEncoder().encode(profile) { stage.services.save("profile", String(decoding: d, as: UTF8.self)) } }

    public func title() { stage.go { TitleScreen() } }
    /// Opens a room and shows it at once; the code appears when the server has answered.
    public func openRoom() { stage.go { RoomScreen() } }
    public func askCode() { stage.present(JoinSheet()) }
    public func join(_ code: String) { stage.go { RoomScreen() } }
    public func choosePractice() { stage.present(PracticeSheet()) }
    public func practise(_ skill: PracticeNetwork.Skill) { stage.go { MatchScreen() } }
    public func lesson() { stage.go { MatchScreen() } }
    public func chooseChef() { stage.go { RosterScreen() } }
    public func settings() { stage.present(SettingsSheet()) }
    public func help() { stage.present(HelpSheet()) }
    /// Leaves room and match and goes to the title.
    public func leave() { client?.leave(); client = nil; title() }
    public func again() {}
}

extension Screen { public var flow: Flow { stage.flow } }
