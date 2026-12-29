import CuvenCore

/// A way on from a room that is closed to me. "Leave" is always there as well.
enum RoomWay {
    /// Asks again under the same digits; the same from the device that I hold now.
    case retry, here
    /// `practice` = the same as `computer` for somebody who is online.
    case own, computer, practice, settings, update

    var word: Phrase {
        switch self {
        case .retry: Say.Net.retry
        case .here: Phrase("在这台上玩", "Play here")
        case .own: Say.Join.own
        case .computer: Say.Net.offline
        case .practice: Say.Title.practice
        case .settings: Say.Net.settings
        case .update: Say.Version.update
        }
    }
}

/// Why the room is closed to me: a word for the big board, the sentences on the card and at most three ways on, the best one first.
struct RoomNotice {
    let head: Phrase, text: Phrase, ways: [RoomWay], detail: Phrase?
    private init(_ head: Phrase, _ text: Phrase, _ ways: [RoomWay], detail: Phrase? = nil) { self.head = head; self.text = text; self.ways = ways; self.detail = detail }

    private static let update = Phrase("先更新", "Update first")
    /// nil = there is nothing to explain.
    init?(_ s: RoomState) {
        if case .closed(let why) = s.line { self.init(why) }
        else if s.door == .mineIsOld { self.init(Self.update, Phrase("朋友在门口了，就差你更新。更新好，再点「上次的房间」。", "Your friend is at the door with a newer game. Update yours, then tap “Last room”."), [.update]) }
        else { return nil }
    }
    private init?(_ why: RoomClient.Reason) {
        switch why {
        case .left: return nil
        case .offline: self.init(Phrase("没连上网", "No internet"), Say.Net.none, [.retry, .computer, .settings], detail: Say.Net.perm)
        case .server: self.init(Phrase("停电了", "Blackout"), Say.Net.server, [.retry, .computer])
        case .full: self.init(Phrase("客满了", "Full house"), Say.Join.full, [.own, .retry])
        case .noRoom: self.init(Phrase("没找到", "Not found"), Say.Join.wrong, [.own])
        case .expired: self.init(Phrase("关门了", "Closed"), Phrase("这间房关门了。再开一间，把新号码发给朋友。", "This room has closed. Open a new one and send your friend the new code."), [.own])
        case .updateMine: self.init(Self.update, Say.Version.mine, [.update])
        case .updateFriend: self.init(RoomWords.holdOld, Say.Version.friend, [.practice])                                     // the phone knocks again by itself
        case .slow: self.init(Phrase("歇一会儿", "Take a break"), Say.Join.many, [.practice])
        case .replaced: self.init(Phrase("换设备了", "Moved over"), Say.Net.elsewhere, [.here])
        }
    }
}
