import CuvenCore
import SpriteKit

/// The way through the game: who I am, which room I am in, which screen comes next.
/// Screens call the functions below; they never change the screen themselves.
public final class Flow {
    /// The address of our server, the only one the app knows. `/r/<code>` is a room, `/get` leads to the App Store.
    public static let home = "https://play.cuven.example"
    unowned let stage: Stage
    /// Debug command `server`: another address for tests.
    var server = Flow.home
    public var profile: Profile { didSet { if profile != oldValue { stage.comfort.profile = profile; stage.services.save("profile", profile.text) } } }
    /// The room with my friend. It lives longer than one screen: room, match, result, rematch.
    public internal(set) var client: RoomClient?
    /// The room inside the phone where the computer plays, from the choice of the strength until I leave.
    public private(set) var practice: PracticeRoom?
    /// The room of the match that is running or has just ended: the computer's or my friend's.
    public var arena: RoomClient? { practice?.client ?? client }
    /// Matches won in this room.
    public private(set) var tally = (me: 0, friend: 0)
    /// Something that has to wait for a moment: seconds, and what comes then.
    private var soon: (left: Double, then: () -> Void)?

    init(_ s: Stage) {
        stage = s; profile = .read(s.comfort.load("profile")); s.comfort.profile = profile
    }

    // MARK: Places without a friend

    public func title() { stage.go { TitleScreen() } }
    public func chooseChef() { stage.go { RosterScreen() } }
    public func settings() { stage.present(SettingsSheet()) }
    public func help() { stage.present(HelpSheet()) }
    public func askCode() { stage.present(JoinSheet()) }
    public func choosePractice() { stage.present(PracticeSheet()) }
    public func openSettings() { stage.services.openLink("app-settings:") }
    public func openStore() { stage.services.openLink("\(server)/get") }

    // MARK: Practice

    public func lesson() { endPractice(); stage.go { MatchScreen(Sandbox()) } }
    /// The lesson is over or was skipped. A friend who is waiting comes first, else it gets serious.
    func learnt() {
        profile.hasLearnt = true
        if isFriendHere { stage.go { RoomScreen() } } else { practise(.easy) }
    }
    public func practise(_ skill: PracticeNetwork.Skill) { endPractice(); practice = PracticeRoom(skill, me: profile.chef) }
    /// While the friend is on his way: plays the computer until he comes. Newcomers learn first.
    public func warmUp() { if profile.hasLearnt || profile.hasPlayed { practise(.normal) } else { lesson() } }
    private func endPractice() { practice?.end(); practice = nil }

    // MARK: The room with my friend

    private var isFriendHere: Bool { client.map { $0.state == .online && $0.room?.seats[$0.me.other.rawValue] != nil } ?? false }
    /// Opens a room and shows it at once; the code appears when the server has answered.
    public func openRoom() { meet { $0.open(chef: self.profile.chefNumber) }; stage.go { RoomScreen() } }
    /// The six digits are complete. The keypad stays until the room lets me in or says why not.
    public func join(_ code: String) { meet { $0.join(code, chef: self.profile.chefNumber) } }
    /// By link or with the ticket "Last room". Shows the room at once and opens it again if it is gone. During a match with a friend it asks first.
    public func visit(_ code: String) {
        let isPlaying = client?.room.map { $0.ph == .play } ?? false
        if client?.code == code, client?.isGone == false { if practice != nil || !isPlaying { endPractice(); if !(stage.screen is RoomScreen) { stage.go { RoomScreen() } } }; return }
        guard isPlaying else { return enter(code) }
        stage.present(QuestionSheet(Say.Join.leaveMatch, [.init(Say.Join.stay, isMain: true) {}, .init(Say.Join.go) { [weak self] in self?.enter(code) }]))
    }
    private func enter(_ code: String) { endPractice(); meet { $0.join(code, chef: self.profile.chefNumber, reopen: true) }; stage.go { RoomScreen() } }
    private func meet(_ how: (RoomClient) -> Void) {
        client?.leave(); remember(nil); tally = (0, 0); let c = RoomClient(server: server, network: DeviceNetwork(stage.services)); client = c; c.tick(stage.now); how(c)
    }
    /// The message for the friend. The link stands alone on the last line.
    private var link: String { "\(server)/r/\(client?.code ?? "")" }
    private var invitation: String { stage.services.say(Say.Share.text.with(["code": client?.code ?? "", "link": link])) }
    /// `from` = the button, in window points, y up: on wide screens the share sheet points at it.
    public func share(from: CGRect = .null) { stage.services.share(invitation, link: link, from: from) }
    public func copyInvitation() { stage.services.copy(invitation) }
    /// Another cook, in the room or on the roster.
    public func pick(_ c: Chef) { profile.chef = c; client?.pick(chef: c.rawValue) }
    /// "Ready", and after a match "Rematch". The match begins when both have said so.
    public func ready(_ on: Bool) { arena?.ready(on) }
    public func again() { ready(true) }
    /// From the result back to the room, to change the cook; from practice to the title, or to the room that is still waiting for a friend.
    public func backToRoom() { endPractice(); if client == nil { title() } else { stage.go { RoomScreen() } } }
    /// Leaves whatever is going on. Practice while waiting for a friend leads back to the room, everything else to the title.
    public func leave() {
        if practice != nil, client != nil { return backToRoom() }
        endPractice(); client?.leave(); client = nil; remember(nil); title()
    }

    // MARK: What a match tells

    /// The camera has had its three seconds.
    func finished(_ r: Wire.Result, me: Chef, rival: Chef) {
        guard let room = arena?.room else { return leave() }
        profile.hasPlayed = true
        let isPractice = practice != nil
        if !isPractice { if r.w == room.you { tally.me += 1 } else if r.w >= 0 { tally.friend += 1 } }
        stage.go { ResultScreen(r, me: me, rival: rival, seat: Seat(rawValue: room.you) ?? .host) }
    }
    /// Somebody was away too long: the match does not count, the room stays.
    func lostMatch(isMine: Bool) { stage.present(QuestionSheet(isMine ? Say.Net.meGone : Say.Net.friendGone, [.init(Say.Net.toRoom, isMain: true) { [weak self] in self?.backToRoom() }])) }
    /// The room is closed for me and no screen of the room is open that could say why.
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

    // MARK: Coming back after the app was closed

    /// Code and secret of a match with a friend, as long as it runs.
    private func remember(_ c: RoomClient?) { stage.services.save("match", c.flatMap { c in c.code.map { "\($0) \(c.token)" } }) }
    /// The app was closed in the middle of a match: straight back into it if it still runs. Until the room has answered the title is there as always.
    func comeBack() {
        guard client == nil, let p = stage.services.load("match")?.split(separator: " "), p.count == 2 else { return }
        meet { $0.resume(String(p[0]), token: String(p[1]), chef: self.profile.chefNumber) }; isReturning = true
    }
    private var isReturning = false

    // MARK: Course of time

    /// Once per frame, before the screens.
    func tick(_ dt: Double) {
        if stage.comfort.isSystemCalm != profile.wasCalm { profile.wasCalm.toggle(); profile.isCalm = profile.wasCalm }
        if let s = soon { soon = s.left > dt ? (s.left - dt, s.then) : nil; if soon == nil { s.then() } }
        if let p = practice { p.tick(dt); for e in p.client.takeEvents() { computer(e) } }
        if let c = client { c.tick(stage.now); for e in c.takeEvents() { friend(e) } }
        let a: Attention = stage.screen is MatchScreen ? .playing : client == nil ? .relaxed : .waiting
        if a != attention { attention = a; stage.services.attention(a) }
    }
    private var attention = Attention.relaxed
    private func tell(_ e: RoomClient.Event) { stage.screen?.room(e); stage.sheets.forEach { $0.room(e) } }
    private func play(_ c: RoomClient, _ p: PracticeRoom?) { stage.go { MatchScreen(RoomCourse(c, practice: p)) } }

    private func computer(_ e: RoomClient.Event) {
        guard let p = practice else { return }
        switch e {
        case .entered: p.client.ready(true)
        case .starting: play(p.client, p)
        default: break
        }
        tell(e)
    }
    private func friend(_ e: RoomClient.Event) {
        guard let c = client else { return }
        switch e {
        case .entered: if practice == nil, !(stage.screen is RoomScreen) { stage.go { RoomScreen() } }; isReturning = false
        case .friendCame where practice != nil:                                                 // the warm-up is over; whoever is still learning goes on
            (stage.screen as? MatchScreen)?.friendCame(); soon = (1.5, { [weak self] in self?.backToRoom() })
        case .starting:
            remember(c); let isBack = (c.matchTime ?? 0) > -1.5                                 // both stamps want to be seen, unless the match is running already
            soon = (isBack ? 0 : 0.6, { [weak self] in self?.play(c, nil) })
        case .ended: remember(nil); if c.room?.g?.res?.why != .away { profile.lastRoom = c.code }
        case .closed where isReturning: isReturning = false; client = nil; remember(nil); return
        case .closed: remember(nil)
        default: break
        }
        if practice == nil { tell(e) }
    }
}

extension RoomClient {
    /// Nothing more will come from this room.
    var isGone: Bool { if case .closed = state { true } else { state == .idle } }
}
extension Screen { public var flow: Flow { stage.flow } }
