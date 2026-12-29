#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif
import CuvenCore

/// What the phone remembers about the player. Nothing of this leaves the device except the number of the cook.
public struct Profile: Codable, Equatable, Sendable {
    public var chefNumber = 0, isLeftHanded = false, isSoundOn = true, isMusicOn = true, isVibrationOn = true
    /// Two taps instead of holding.
    public var tapsTwice = false
    /// No swinging pictures. Follows the setting of the system until the player decides otherwise here; `wasCalm` = what the system said last.
    public var isCalm = false, wasCalm = false
    /// Has finished a match, against whomever; has seen the lesson or skipped it.
    public var hasPlayed = false, hasLearnt = false
    /// Matches that were played to the end, and whether the player has ever chosen a cook himself.
    public var matches = 0, hasChosenChef = false
    /// The computer grows with me: how far each of its three strengths has come on the way to the next one.
    public var steps = [0, 0, 0]
    /// The strength that waits for me now, because I have outgrown the one below it. It waves on the sheet until I have played against it.
    public var waving: Int?
    /// The server has answered this phone once.
    public var hasSaidHello = false
    /// Hints of the match that were shown already.
    public var hints: Set<String> = []
    /// My share of the usual time to counter a prank, in percent. The sea learns it from match to match (`Referee.ease`).
    public var pranksEase = Rules.standard.pranks.ease.start
    /// Six digits of the room of the last match with a friend.
    public var lastRoom: String?
    /// The score of the evening in that room, my wins first.
    public var lastWins: [Int]?
    public var chef: Chef { get { Chef(wire: chefNumber) } set { chefNumber = newValue.rawValue } }
    public init() {}

    /// A value that an older version did not know keeps its default, nothing else is lost.
    public init(from decoder: any Decoder) throws {
        let c = try decoder.container(keyedBy: CodingKeys.self)
        func read<T: Decodable>(_ key: CodingKeys, _ value: inout T) { if let v = try? c.decode(T.self, forKey: key) { value = v } }
        read(.chefNumber, &chefNumber); read(.isLeftHanded, &isLeftHanded); read(.isSoundOn, &isSoundOn); read(.isMusicOn, &isMusicOn); read(.isVibrationOn, &isVibrationOn)
        read(.tapsTwice, &tapsTwice); read(.isCalm, &isCalm); read(.wasCalm, &wasCalm); read(.hasPlayed, &hasPlayed); read(.hasLearnt, &hasLearnt); read(.matches, &matches); read(.hasChosenChef, &hasChosenChef); read(.hasSaidHello, &hasSaidHello); read(.hints, &hints); read(.pranksEase, &pranksEase)
        read(.steps, &steps); if steps.count != 3 { steps = [0, 0, 0] }; waving = try? c.decode(Int.self, forKey: .waving)
        lastRoom = try? c.decode(String.self, forKey: .lastRoom); lastWins = try? c.decode([Int].self, forKey: .lastWins)
    }
    /// The text in the storage of the phone.
    static func read(_ text: String?) -> Profile { text.flatMap { try? JSONDecoder().decode(Profile.self, from: Data($0.utf8)) } ?? Profile() }
    var text: String? { (try? JSONEncoder().encode(self)).map { String(decoding: $0, as: UTF8.self) } }
}
