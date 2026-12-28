import CuvenCore

/// What the keypad for the room code is doing.
public enum JoinState: Equatable, Sendable {
    case typing
    /// All six digits are there, the server is looking for the room.
    case looking
    /// The door opens, the room screen comes.
    case found
    /// Everything that can go wrong. The digits stay readable; the next key starts anew.
    case failed(RoomClient.Reason)
    /// Too many tries: the pad is grey until this moment of `Stage.now`.
    case resting(until: Double)

    /// The states by name, for debug commands. The keypad then shows it after six digits.
    public static func sample(_ name: String) -> JoinState {
        switch name {
        case "wrong": .failed(.noRoom)
        case "full": .failed(.full)
        case "offline": .failed(.offline)
        case "server": .failed(.server)
        case "old": .failed(.updateMine)
        case "update": .failed(.updateFriend)
        case "many": .failed(.slow(30))
        case "looking": .looking
        case "found": .found
        default: .typing
        }
    }

    /// The sentence under the digits, and whether it is bad news.
    var words: Phrase {
        switch self {
        case .typing: Phrase("朋友屏幕上的那六个数字", "The six digits on your friend’s screen")
        case .looking: Say.Join.busy
        case .found: Phrase("找到了！", "Found it!")
        case .resting: Say.Join.many
        case .failed(let r):
            switch r {
            case .full: Say.Join.full
            case .offline: Say.Net.none
            case .server: Say.Net.server
            case .updateMine: Say.Version.mine
            case .updateFriend: Say.Version.friend
            default: Say.Join.wrong
            }
        }
    }
    var isBad: Bool { switch self { case .failed, .resting: true; default: false } }
}
