import CuvenCore

/// Everything the room screen shows, as plain values. Computed from the room client once per frame, or made by hand for pictures and tests.
public struct RoomState: Equatable, Sendable {
    public struct Cook: Equatable, Sendable {
        public var chef: Chef, isReady = false
        /// False = the phone of this player does not answer; `isElsewhere` = because he has gone to another app himself, for example to send the link.
        public var isHere = true, isElsewhere = false
        /// False = the room has forgotten which cook he is; he says it again when he is back.
        public var isKnown = true
        /// He takes the lesson first.
        public var isLearning = false
    }
    public enum Line: Equatable, Sendable {
        /// Asking the server for a room, or entering one.
        case opening
        case fine
        /// My own line is down, the phone tries to come back.
        case lost
        case closed(RoomClient.Reason)
    }
    public var line = Line.opening
    /// Six digits, nil until the server has answered.
    public var code: String?
    public var me: Cook
    /// nil = the other place is empty.
    public var friend: Cook?
    /// Somebody stood at the door and could not come in, because one of the two apps is too old.
    public enum Door: Sendable { case quiet, hisIsOld, mineIsOld }
    public var door = Door.quiet
    public var isStarting: Bool { me.isReady && friend?.isReady == true }

    public init(line: Line = .opening, code: String? = nil, me: Cook, friend: Cook? = nil) { self.line = line; self.code = code; self.me = me; self.friend = friend }

    /// `mine` = the cook of the profile, until the room knows better.
    @MainActor public init(_ client: RoomClient?, mine: Chef) {
        me = Cook(chef: mine)
        guard let client else { return }
        switch client.state {
        case .idle, .opening, .joining: line = .opening
        case .online: line = .fine
        case .lost: line = .lost
        case .closed(let r): line = .closed(r)
        }
        guard let room = client.room else { return }
        code = room.code
        func cook(_ s: Seat) -> Cook? { room.seats.indices.contains(s.rawValue) ? room.seats[s.rawValue].map { Cook(chef: Chef(wire: $0.ch), isReady: $0.rdy, isHere: $0.on, isElsewhere: $0.isElsewhere, isKnown: $0.ch >= 0) } : nil }
        let isPlaying = room.ph == .play                                                             // the room takes the word back when the match starts, but both have given it
        me.isReady = cook(client.me)?.isReady ?? false || isPlaying; friend = cook(client.me.other); if isPlaying { friend?.isReady = true }
        door = friend != nil ? .quiet : room.knock == -1 ? .hisIsOld : room.knock == 1 ? .mineIsOld : .quiet
        friend?.isLearning = client.isFriendLearning
    }

    /// The states by name, for debug commands: opening, alone, both, ready, friend, start, away, offlinefriend, unknown, lesson, lost, alonelost, hisold, myold, and the reasons why a room is closed.
    public static func sample(_ name: String, me: Chef = .cuven) -> RoomState {
        let rival: Chef = me == .keel ? .granny : .keel
        var s = RoomState(line: .fine, code: "482913", me: Cook(chef: me), friend: Cook(chef: rival))
        switch name {
        case "opening": s = RoomState(me: Cook(chef: me))
        case "alone": s.friend = nil
        case "ready": s.me.isReady = true
        case "friend": s.friend?.isReady = true
        case "start": s.me.isReady = true; s.friend?.isReady = true
        case "away": s.friend?.isHere = false; s.friend?.isElsewhere = true
        case "offlinefriend": s.friend?.isHere = false
        case "hisold": s.friend = nil; s.door = .hisIsOld
        case "myold": s.friend = nil; s.door = .mineIsOld
        case "unknown": s.friend?.isHere = false; s.friend?.isKnown = false
        case "lesson": s.friend?.isLearning = true
        case "lost": s.line = .lost
        case "alonelost": s.friend = nil; s.line = .lost
        case "update": s.friend = nil; s.line = .closed(.updateFriend)
        case "old": s = RoomState(line: .closed(.updateMine), me: Cook(chef: me))
        case "full": s = RoomState(line: .closed(.full), me: Cook(chef: me))
        case "gone": s = RoomState(line: .closed(.noRoom), me: Cook(chef: me))
        case "offline": s = RoomState(line: .closed(.offline), me: Cook(chef: me))
        case "server": s = RoomState(line: .closed(.server), me: Cook(chef: me))
        case "slow": s = RoomState(line: .closed(.slow(60)), me: Cook(chef: me))
        case "expired": s = RoomState(line: .closed(.expired), me: Cook(chef: me))
        case "replaced": s.friend = nil; s.line = .closed(.replaced)
        default: break
        }
        return s
    }
}
