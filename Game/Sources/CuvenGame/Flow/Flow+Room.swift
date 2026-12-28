import CuvenCore
import SpriteKit

/// What the rooms report, and the ways that follow from it.
extension Flow {
    var isFriendHere: Bool { client.map { $0.state == .online && $0.room?.seats[$0.me.other.rawValue] != nil } ?? false }
    private func tell(_ e: RoomClient.Event) { stage.screen?.room(e); stage.sheets.forEach { $0.room(e) } }
    private func play(_ c: RoomClient, _ p: PracticeRoom?) { stage.go { MatchScreen(RoomCourse(c, practice: p)) } }

    func computer(_ e: RoomClient.Event) {
        guard let p = practice else { return }
        switch e {
        case .entered: p.client.ready(true)
        case .starting: play(p.client, p)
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
            keepPlace(c, isPlaying: true); profile.lastRoom = c.code; isWilling = false
            let isRunning = (c.matchTime ?? 0) > -1.5                                          // both stamps want to be seen, unless the match is running already
            soon = (isRunning ? 0 : 0.6, { [weak self] in self?.play(c, nil) })
        case .ended: keepPlace(c, isPlaying: false)
        case .closed(let why): closed(why)
        default: break
        }
        if practice == nil { tell(e) }
    }
    private func entered(_ c: RoomClient) {
        let from = returning; returning = nil; keepPlace(c, isPlaying: c.room?.ph == .play)
        if from == .match, let r = c.room?.g?.res, c.room?.ph == .result { return missed(r, c) }
        if practice != nil || isLearning { if isFriendHere { friendCame() } } else if !(stage.screen is RoomScreen) { stage.go { RoomScreen() } }
        if from == nil { isWilling = isFriendHere }
    }
    /// While I was playing the computer or learning. The lesson is finished first, he sees that I am in it.
    private func friendCame() {
        (stage.screen as? MatchScreen)?.friendCame()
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
    /// Both are in the room and one of them has come to play: after a moment his stamp falls by itself.
    func agree(_ dt: Double) {
        guard isWilling, stage.screen is RoomScreen, stage.isAtRest, stage.sheets.isEmpty, profile.hasPlayed || profile.hasLearnt || profile.hints.contains("offer"),
              let c = client, c.state == .online, let room = c.room, let me = room.seats[c.me.rawValue], room.seats[c.me.other.rawValue]?.on == true, !me.rdy else { together = 0; return }
        together += dt; if together > 2.4 { together = 0; c.ready(true) }
    }

    // MARK: The end of a match

    /// The camera has had its three seconds.
    func finished(_ r: Wire.Result, me: Chef, rival: Chef) {
        guard let room = arena?.room else { return leave() }
        profile.hasPlayed = true
        let isPractice = practice != nil
        if !isPractice { if r.w == room.you { tally.me += 1 } else if r.w >= 0 { tally.friend += 1 } }
        let count = isPractice ? nil : tally; stage.go { ResultScreen(r, me: me, rival: rival, seat: Seat(rawValue: room.you) ?? .host, isPractice: isPractice, tally: count) }
    }
    /// The match has ended while my app was closed.
    private func missed(_ r: Wire.Result, _ c: RoomClient) {
        guard r.why == .away else { return finished(r, me: chef(c, c.me), rival: chef(c, c.me.other)) }
        stage.go({ RoomScreen() }) { [weak self] in self?.lostMatch(gone: r.gone, seat: c.me) }
    }
    private func chef(_ c: RoomClient, _ s: Seat) -> Chef { Chef(wire: c.room?.seats[s.rawValue]?.ch ?? 0) }
    /// The match does not count: one of us was away too long, or the server had to start anew (`gone` = nil). The room stays.
    func lostMatch(gone: Int?, seat: Seat) {
        let why = gone == nil ? Self.powerCut : gone == seat.rawValue ? Say.Net.meGone : Say.Net.friendGone
        stage.present(QuestionSheet(why, [.init(Say.Net.toRoom, isMain: true) { [weak self] in if !(self?.stage.screen is RoomScreen) { self?.backToRoom() } }]))
    }
    private static let powerCut = Phrase("码头刚才停电了，这局不算。", "The pier had a power cut. This match doesn’t count.")

    /// The room is closed for me in the middle of a match, and no screen of the room is open that could say why.
    func explain(_ why: RoomClient.Reason) {
        let home = QuestionSheet.Answer(Say.Result.home, isMain: true) { [weak self] in self?.leave() }
        switch why {
        case .left: leave()
        case .updateMine: stage.present(QuestionSheet(Say.Version.mine, [.init(Say.Version.update, isMain: true) { [weak self] in self?.openStore(); self?.leave() }, .init(Say.Result.home) { [weak self] in self?.leave() }]))
        case .server: stage.present(QuestionSheet(Say.Net.server, [home]))
        case .replaced: stage.present(QuestionSheet(Say.Net.elsewhere, [home]))
        default: stage.present(QuestionSheet(Say.Net.none, detail: Say.Net.perm, [home, .init(Say.Net.settings) { [weak self] in self?.openSettings() }]))
        }
    }
}

extension RoomClient {
    /// Nothing more will come from this room.
    var isGone: Bool { if case .closed(let r) = state { r != .updateFriend } else { state == .idle } }
}
