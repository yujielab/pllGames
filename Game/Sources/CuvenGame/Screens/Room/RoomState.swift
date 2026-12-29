import CuvenCore

/// Everything the room screen shows, as plain values. Computed from the room client once per frame, or made by hand for pictures and tests.
public struct RoomState: Equatable, Sendable {
    public struct Cook: Equatable, Sendable {
        public var chef: Chef, isReady = false
        /// False = the phone of this player does not answer; `isElsewhere` = because he has gone to another app himself, for example to send the link.
        public var isHere = true, isElsewhere = false
        /// False = the room has forgotten which cook he is; he says it again when he is back.
        public var isKnown = true
        /// He has the lesson first and is so far with it, 0 to 1.
        public var lesson: Double?
        public var isLearning: Bool { lesson != nil }
        /// He still stands at the result of the last match.
        public var isAtResult = false
        /// In his lesson he has just thrown the first gull of his life. It hits me.
        public var isMean = false
        /// Lucky ducks he wears, and how many swim in his pond, which are the ones he may take.
        public var ducks = 0, pond = 0
    }
    /// The toppings on the head of whoever has lost the last match, from the bottom up, "^" = the lid.
    public struct Pile: Equatable, Sendable { public var isMine: Bool, of: String }
    /// The winner chooses the next one from these three. `isMine` = I am the winner; `isOpen` false = I have chosen already.
    public struct Offer: Equatable, Sendable { public var isMine: Bool, of: String, isOpen = true }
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
    /// Matches won this evening, mine first, and what the last loser wears or is about to get.
    public var wins = [0, 0], pile: Pile?, offer: Offer?
    /// This time the lid has landed on the gull, and neither of us wears anything.
    public var isLidOnGull = false
    public var isStarting: Bool { me.isReady && friend?.isReady == true }
    /// Two layers lie on somebody's head: everybody knows what comes next. A choice that is still open makes one layer more: both phones say the same, whichever message comes first.
    var battleCry: Phrase { (pile?.of.count ?? 0) + (offer == nil ? 0 : 1) == 2 ? RoomWords.stake : RoomWords.start }

    public init(line: Line = .opening, code: String? = nil, me: Cook, friend: Cook? = nil) { self.line = line; self.code = code; self.me = me; self.friend = friend }

    /// `mine` = the cook of the profile, as long as the room has not said who I am.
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
        func cook(_ s: Seat) -> Cook? { room.seats.indices.contains(s.rawValue) ? room.seats[s.rawValue].map { Cook(chef: Chef(wire: $0.ch), isReady: $0.rdy, isHere: $0.on, isElsewhere: $0.isElsewhere, isKnown: $0.ch >= 0, ducks: $0.aid, pond: $0.pond) } : nil }
        let isPlaying = room.ph == .play                                                             // the room takes the word back when the match starts, but both have given it
        me.isReady = client.isReady; friend = cook(client.me.other); if isPlaying { friend?.isReady = true }
        friend?.isAtResult = client.friendPlace == .result
        door = friend != nil ? .quiet : room.knock == -1 ? .hisIsOld : room.knock == 1 ? .mineIsOld : .quiet
        if client.isFriendLearning { let p = client.friendPose; friend?.lesson = min(1, Double(p.b) / Double(max(1, p.g))); friend?.isMean = p.g > 1 && p.b == p.g - 1 }
        let seat = client.me.rawValue
        if let mine = room.seats.indices.contains(seat) ? room.seats[seat] : nil { me.ducks = mine.aid; me.pond = mine.pond; if mine.ch >= 0 { me.chef = Chef(wire: mine.ch) } }      // the room may have given me another one, so that we are not twins
        if room.wins.count == 2 { wins = [room.wins[seat], room.wins[1 - seat]] }
        isLidOnGull = room.pile?.seat == Wire.Pile.gull; pile = isLidOnGull ? nil : room.pile.map { Pile(isMine: (room.offer.map { 1 - $0.by } ?? $0.seat) == seat, of: $0.of) }      // while the winner still chooses, the room names the old wearer, but the pile is on the loser's head already
        offer = room.offer.map { Offer(isMine: $0.by == seat, of: $0.of, isOpen: $0.by != seat || client.isMyChoice) }
    }

    /// The states by name, for debug commands: opening, alone, both, ready, friend, start, away, offlinefriend, unknown, lesson, lesson2, lesson3, atresult, readyaway, lost, alonelost, hisold, myold, evening, lid, gulllid, ducks, and the reasons why a room is closed.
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
        case "lesson": s.friend?.lesson = 0.3
        case "lesson2": s.friend?.lesson = 0.8
        case "lesson3": s.friend?.lesson = 0.92; s.friend?.isMean = true
        case "evening": s.wins = [2, 1]; s.pile = Pile(isMine: false, of: "LE")
        case "atresult": s.wins = [1, 2]; s.friend?.isAtResult = true
        case "readyaway": s.me.isReady = true; s.friend?.isHere = false; s.friend?.isElsewhere = true
        case "ducks": s.wins = [1, 5]; s.me.ducks = 1; s.me.pond = 3; s.friend?.ducks = 1; s.pile = Pile(isMine: true, of: "O")
        case "lid": s.wins = [2, 4]; s.pile = Pile(isMine: true, of: "TC^")
        case "gulllid": s.wins = [3, 2]; s.isLidOnGull = true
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
