import CuvenCore
import SpriteKit

/// The way through the game: who I am, which room I am in, which screen comes next.
/// Screens call the functions below; they never change the screen themselves. What rooms and matches report: `Flow/Flow+Room.swift`.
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
    var isLearning = false
    /// The room of the match that is running or has just ended: the computer's or my friend's.
    public var arena: RoomClient? { practice?.client ?? client }
    /// Matches won in this room.
    public internal(set) var tally = (me: 0, friend: 0)
    /// Something that has to wait for a moment: seconds, and what comes then.
    var soon: (left: Double, then: () -> Void)?

    /// Where I was when the system closed the app; until the room has answered.
    enum Return { case room, match }
    var returning: Return?
    /// From the start of the app until my screen is there: the curtain waits for it, so that the title does not flash up in between.
    var isComingBack: Bool { returning != nil || soon != nil }
    /// Whoever comes to a friend who is waiting already has said "ready" by coming: the stamp falls after a moment. "Not yet" or another cook takes that back.
    var isWilling = false
    /// Seconds both of us have been standing in the room, and seconds until the server hears from this phone for the first time.
    var together = 0.0, hello = 2.5
    var attention = Attention.relaxed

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

    /// Forty seconds of explanations. A friend who is waiting sees what I am doing.
    public func lesson() { endPractice(); isLearning = true; client?.learn(true); stage.go { MatchScreen(LessonCourse()) } }
    /// The lesson is over or was skipped. A friend who is waiting comes first, else it gets serious. Whoever has skipped it gets its sentences as hints in the first match.
    func learnt(isSkipped: Bool) {
        profile.hasLearnt = true; if !isSkipped { profile.hints.formUnion(Hint.basics.map(\.rawValue)) }
        if isFriendHere { isWilling = true; backToRoom() } else { practise(.easy) }
    }
    public func practise(_ skill: PracticeNetwork.Skill, rival: Chef? = nil) { endPractice(); practice = PracticeRoom(skill, me: profile.chef, rival: rival) }
    /// While the friend is on his way: plays the computer until he comes. Newcomers learn first.
    public func warmUp() { if profile.hasLearnt || profile.hasPlayed { practise(.normal) } else { lesson() } }
    func endPractice() { practice?.end(); practice = nil; if isLearning { isLearning = false; client?.learn(false) } }

    // MARK: The room with my friend

    /// Opens a room and shows it at once; the code appears when the server has answered.
    public func openRoom() { meet { $0.open(chef: self.profile.chefNumber) }; stage.go { RoomScreen() } }
    /// The six digits are complete. The keypad stays until the room lets me in or says why not.
    public func join(_ code: String) { meet(code) { $0.join(code, chef: self.profile.chefNumber, ticket: $1) } }
    /// By link or with the ticket "Last room". Shows the room at once and opens it again if it is gone. During a match with a friend it asks first.
    public func visit(_ code: String) {
        let isPlaying = client?.room?.ph == .play
        if client?.code == code, client?.isGone == false { if practice != nil || isLearning || !isPlaying { returning = nil; endPractice(); if !(stage.screen is RoomScreen) { stage.go { RoomScreen() } } }; return }
        guard isPlaying else { return enter(code) }
        stage.retireSheets()
        stage.present(QuestionSheet(Say.Join.leaveMatch, [.init(Say.Join.stay, isMain: true) {}, .init(Say.Join.go) { [weak self] in self?.enter(code) }]))
    }
    /// "Try again" on a closed room: asks once more with the same digits, or for a new room if there were none yet. The screen stays.
    public func knockAgain() {
        guard let old = client else { return openRoom() }
        if let code = old.code { meet(code) { $0.join(code, chef: self.profile.chefNumber, reopen: true, ticket: $1) } } else { meet { $0.open(chef: self.profile.chefNumber) } }
    }
    private func enter(_ code: String) { endPractice(); meet(code) { $0.join(code, chef: self.profile.chefNumber, reopen: true, ticket: $1) }; stage.go { RoomScreen() } }
    /// A new visit. My place in the last room is given up, unless it is the same room: then its ticket brings me back to my own place.
    private func meet(_ code: String? = nil, _ how: (RoomClient, _ ticket: String?) -> Void) {
        let mine = client?.ticket ?? savedTicket, isSame = code != nil && mine?.hasPrefix("\(code ?? "").") == true
        if isSame { client?.active(false) } else { client?.leave(); forget(); tally = (0, 0) }
        returning = nil; isWilling = false; soon = nil
        let c = RoomClient(server: server, network: DeviceNetwork(stage.services)); client = c; c.tick(stage.now); how(c, isSame ? mine : nil)
    }
    private func meet(_ how: (RoomClient) -> Void) { meet(nil) { c, _ in how(c) } }

    /// The message for the friend. The link stands alone on the last line.
    private var link: String { "\(server)/r/\(client?.code ?? "")" }
    private var invitation: String { stage.services.say(Say.Share.text.with(["code": client?.code ?? "", "link": link])) }
    /// `from` = the button, in window points, y up: on wide screens the share sheet points at it.
    public func share(from: CGRect = .null) { stage.services.share(invitation, link: link, from: from) }
    public func copyInvitation() { stage.services.copy(invitation) }
    /// Another cook, in the room or on the roster.
    public func pick(_ c: Chef) { isWilling = false; profile.chef = c; client?.pick(chef: c.rawValue) }
    /// "Ready", and after a match "Rematch". The match begins when both have said so.
    public func ready(_ on: Bool) { isWilling = false; arena?.ready(on) }
    public func again() { ready(true) }
    /// From the result back to the room, to change the cook; from practice to the title, or to the room that is still waiting for a friend.
    public func backToRoom() { endPractice(); if client == nil { title() } else { stage.go { RoomScreen() } } }
    /// Leaves whatever is going on. Practice while waiting for a friend leads back to the room, everything else to the title.
    public func leave() {
        if practice != nil || isLearning, client != nil { return backToRoom() }
        endPractice(); client?.leave(); client = nil; forget(); title()
    }

    // MARK: My place in the room, also after the app was closed

    /// The ticket of the room I am in, and "play" behind it as long as a match runs.
    private static let shelf = "room"
    private var savedTicket: String? { stage.services.load(Self.shelf)?.split(separator: " ").first.map(String.init) }
    func keepPlace(_ c: RoomClient, isPlaying: Bool) { if let t = c.ticket { stage.services.save(Self.shelf, isPlaying ? t + " play" : t) } }
    func forget() { stage.services.save(Self.shelf, nil) }
    /// The system has closed the app while I was with my friend, in a match or because I was looking for him in another app: straight back to him.
    /// Until the room has answered the title is there as always.
    func comeBack() {
        guard client == nil, let p = stage.services.load(Self.shelf)?.split(separator: " ").map(String.init), let ticket = p.first else { return }
        let c = RoomClient(server: server, network: DeviceNetwork(stage.services)); client = c; c.tick(stage.now)
        c.resume(ticket, chef: profile.chefNumber); returning = p.count > 1 ? .match : .room
    }

    // MARK: Course of time

    /// Once per frame, before the screens.
    func tick(_ dt: Double) {
        if stage.comfort.isSystemCalm != profile.wasCalm { profile.wasCalm.toggle(); profile.isCalm = profile.wasCalm }
        if let s = soon { soon = s.left > dt ? (s.left - dt, s.then) : nil; if soon == nil { s.then() } }
        if let p = practice { p.tick(dt); for e in p.client.takeEvents() { computer(e) } }
        if let c = client { c.tick(stage.now); for e in c.takeEvents() where client === c { friend(e) }; agree(dt) }
        greetServer(dt)
        // After ten minutes without a finger the phone may go to sleep, also in an open room.
        let a: Attention = stage.screen is MatchScreen ? .playing : client == nil || stage.idle > 600 ? .relaxed : .waiting
        if a != attention { attention = a; stage.services.attention(a) }
    }
    /// The first request of this phone goes out from the title: iPhones sold in mainland China ask then whether the game may use mobile data, and that question must not come while somebody joins a room.
    private func greetServer(_ dt: Double) {
        guard !profile.hasSaidHello, hello > 0, stage.screen is TitleScreen else { return }
        hello -= dt; if hello <= 0 { stage.services.post("\(server)/v1/hello", token: "") { [weak self] status, _ in if status != 0 { self?.profile.hasSaidHello = true } } }
    }
}

extension Screen { public var flow: Flow { stage.flow } }
