import CuvenCore
import SpriteKit

/// What the rooms report, and the ways that follow from it.
extension Flow {
    var isFriendHere: Bool { client.map { $0.state == .online && $0.room?.seats[$0.me.other.rawValue] != nil } ?? false }
    private func tell(_ e: RoomClient.Event) { stage.screen?.room(e); stage.sheets.forEach { $0.room(e) } }

    func computer(_ e: RoomClient.Event) {
        guard let p = practice else { return }
        switch e {
        case .entered: p.client.ready(true)
        case .starting: stage.go { MatchScreen(RoomCourse(p.client, practice: p)) }
        default: break
        }
        tell(e)
    }
    func friend(_ e: RoomClient.Event) {
        guard let c = client else { return }
        switch e {
        case .entered: entered(c)
        case .friendCame: if practice != nil || isLearning { friendCame() }
        case .back: keepPlace(c, isPlaying: c.room?.ph == .play)
        case .starting:
            keepPlace(c, isPlaying: true); isWilling = false; hasGivenUp = false; if profile.lastRoom != c.code { profile.lastRoom = c.code; profile.lastWins = nil }
            let isRunning = (c.matchTime ?? 0) > -1500, match = MatchScreen(RoomCourse(c, practice: nil)); stage.foresee(match)
            soon = (isRunning ? 0 : 0.6, { [weak self] in self?.stage.go { match } })           // both stamps want to be seen, unless the match is running already
        case .ended: keepPlace(c, isPlaying: false)
        case .closed(let why): closed(why)
        default: break
        }
        if practice == nil { tell(e) }
    }
    private func entered(_ c: RoomClient) {
        let from = returning; returning = nil; keepPlace(c, isPlaying: c.room?.ph == .play)
        if from == .match, let r = c.room?.g?.res, c.room?.ph == .result { return missed(r, c) }
        if practice != nil || isLearning { if isFriendHere { friendCame() } } else if !(stage.screen is RoomScreen), c.room?.ph != .play { stage.go { RoomScreen() } }
        stepAside(c)
    }
    /// Two people who have never chosen a cook would both be Cuven, nose to nose with themselves: the second one runs in as the next cook. That is not his choice, so nothing is saved.
    private func stepAside(_ c: RoomClient) {
        guard !profile.hasChosenChef, c.me == .guest, let r = c.room, r.ph == .lobby, let his = r.seats[0]?.ch, his == r.seats[1]?.ch, his >= 0 else { return }
        c.pick(chef: (his + 1) % Chef.allCases.count)
    }
    /// While I was playing the computer or learning. The lesson is finished first, he sees that I am in it.
    private func friendCame() {
        (stage.screen as? MatchScreen)?.friendCame(); isWilling = true
        if !isLearning { soon = (1.5, { [weak self] in self?.backToRoom() }) }
    }
    private func closed(_ why: RoomClient.Reason) {
        switch why {
        case .updateFriend: return                                                              // the client goes on knocking until he has updated
        case .noRoom, .expired, .replaced, .full, .left: forget()
        case .offline, .server, .slow, .updateMine: break                                       // my place is still there
        }
        if returning != nil { returning = nil; client = nil }
    }
    /// I am back in the room from a chat or another app.
    func cameBack() { if stage.screen is RoomScreen { isWilling = true } }
    /// Both are in the room and I have come to play: after a moment my stamp falls by itself, sooner if his is there already. Not on a phone that lies on the table.
    func agree(_ dt: Double) {
        guard isWilling, stage.idle < 60, stage.screen is RoomScreen, stage.isAtRest, stage.sheets.isEmpty, profile.hasPlayed || profile.hasLearnt || profile.hints.contains("offer"),
              let c = client, c.state == .online, let room = c.room, let me = room.seats[c.me.rawValue], let his = room.seats[c.me.other.rawValue], his.on, !me.rdy else { together = 0; return }
        together += dt; if together > (his.rdy ? 1 : 2.4) { together = 0; c.ready(true) }
    }

    // MARK: The end of a match

    /// The camera has had its three seconds.
    func finished(_ r: Wire.Result, me: Chef, rival: Chef) {
        guard let room = arena?.room else { return leave() }
        profile.hasPlayed = true; profile.matches += 1
        let isPractice = practice != nil
        let count = isPractice ? nil : tally; if let count { profile.lastWins = [count.me, count.friend] }
        stage.go { ResultScreen(r, me: me, rival: rival, seat: Seat(rawValue: room.you) ?? .host, isPractice: isPractice, tally: count) }
    }
    /// The match has ended while my app was closed.
    private func missed(_ r: Wire.Result, _ c: RoomClient) {
        guard r.why == .away else { return finished(r, me: chef(c, c.me), rival: chef(c, c.me.other)) }
        stage.go({ RoomScreen() }) { [weak self] in self?.lostMatch(gone: r.gone, seat: c.me) }
    }
    private func chef(_ c: RoomClient, _ s: Seat) -> Chef { Chef(wire: c.room?.seats[s.rawValue]?.ch ?? 0) }
    /// The match does not count: one of us was away too long, or the server had to start anew (`gone` = nil). The room stays.
    func lostMatch(gone: Int?, seat: Seat) {
        if gone == seat.rawValue, hasGivenUp { return backToRoom() }
        let isThere = gone.flatMap { client?.room?.seats[$0]?.on } ?? false                       // nobody was away: he has given up before the opening bell
        let why = gone == nil ? Self.powerCut : gone == seat.rawValue ? Say.Net.meGone : isThere ? Self.calledOff : Say.Net.friendGone
        stage.present(QuestionSheet(why, [.init(Say.Net.toRoom, isMain: true) { [weak self] in self?.isWilling = true; if !(self?.stage.screen is RoomScreen) { self?.backToRoom() } }]))
    }
    private static let calledOff = Phrase("朋友先撤了，这局不算。", "Your friend called it off. This match doesn’t count.")
    private static let powerCut = Phrase("码头刚才停电了，这局不算。", "The pier had a power cut. This match doesn’t count.")

    /// The room is closed for me in the middle of a match, and no screen of the room is open that could say why.
    func explain(_ why: RoomClient.Reason) {
        let home = QuestionSheet.Answer(Say.Result.home, isMain: true) { [weak self] in self?.leave() }
        switch why {
        case .updateMine: stage.present(QuestionSheet(Say.Version.mine, [.init(Say.Version.update, isMain: true) { [weak self] in self?.openStore(); self?.leave() }, .init(Say.Result.home) { [weak self] in self?.leave() }]))
        case .server: stage.present(QuestionSheet(Say.Net.server, [home]))
        case .replaced: stage.present(QuestionSheet(Say.Net.elsewhere, [home]))
        case .noRoom, .expired, .full: stage.present(QuestionSheet(Self.powerCut, [home]))        // the server has forgotten the room
        default: stage.present(QuestionSheet(Say.Net.none, detail: Say.Net.perm, [.init(Say.Net.settings, isMain: true) { [weak self] in self?.openSettings() }, .init(Say.Result.home) { [weak self] in self?.leave() }]))
        }
    }
}

extension RoomClient {
    /// Nothing more will come from this room.
    var isGone: Bool { if case .closed(let r) = state { r != .updateFriend } else { state == .idle } }
}
