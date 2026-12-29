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

    /// The sentence under the digits.
    var words: Phrase {
        switch self {
        case .typing: Phrase("点朋友发的链接最快，也可以输房间号", "Quickest: tap your friend’s link. Or type the code")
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
    /// The keys answer.
    var isOpen: Bool { switch self { case .typing, .failed: true; default: false } }
    /// The code of a room in a copied text: the first six digits in a row, with or without a space in the middle.
    static func code(in text: String) -> [Character]? {
        var run: [Character] = []
        for c in text + "." {
            if c.isASCII, c.isNumber { run.append(c); continue }
            if c == " ", run.count == 3 { continue }
            if run.count == 6, run[0] != "0" { return run }
            run = []
        }
        return nil
    }
    /// The digits are right, but my friend has to bring his game up to date first. The phone goes on knocking and enters by itself.
    var isKnocking: Bool { self == .failed(.updateFriend) }
    var isBad: Bool { if isKnocking { return false }; switch self { case .failed, .resting: return true; default: return false } }
}
