import CuvenCore

/// Everything the room screen shows, as plain values. Computed from the room client once per frame, or made by hand for pictures and tests.
public struct RoomState: Equatable, Sendable {
    public struct Cook: Equatable, Sendable {
        public var chef: Chef, isReady = false
        /// False = the phone of this player does not answer.
        public var isHere = true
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
        func cook(_ s: Seat) -> Cook? { room.seats.indices.contains(s.rawValue) ? room.seats[s.rawValue].map { Cook(chef: Chef(wire: $0.ch), isReady: $0.rdy, isHere: $0.on) } : nil }
        me.isReady = cook(client.me)?.isReady ?? false; friend = cook(client.me.other)
    }

    /// The states by name, for debug commands: opening, alone, both, ready, friend, start, away, lost, and the reasons why a room is closed.
    public static func sample(_ name: String, me: Chef = .cuven) -> RoomState {
        let rival: Chef = me == .keel ? .granny : .keel
        var s = RoomState(line: .fine, code: "482913", me: Cook(chef: me), friend: Cook(chef: rival))
        switch name {
        case "opening": s = RoomState(me: Cook(chef: me))
        case "alone": s.friend = nil
        case "ready": s.me.isReady = true
        case "friend": s.friend?.isReady = true
        case "start": s.me.isReady = true; s.friend?.isReady = true
        case "away": s.friend?.isHere = false
        case "lost": s.line = .lost
        case "update": s.friend = nil; s.line = .closed(.updateFriend)
        case "old": s = RoomState(line: .closed(.updateMine), me: Cook(chef: me))
        case "full": s = RoomState(line: .closed(.full), me: Cook(chef: me))
        case "gone": s = RoomState(line: .closed(.noRoom), me: Cook(chef: me))
        case "offline": s = RoomState(line: .closed(.offline), me: Cook(chef: me))
        case "server": s = RoomState(line: .closed(.server), me: Cook(chef: me))
        case "expired": s.friend = nil; s.line = .closed(.expired)
        case "replaced": s.friend = nil; s.line = .closed(.replaced)
        default: break
        }
        return s
    }
}
