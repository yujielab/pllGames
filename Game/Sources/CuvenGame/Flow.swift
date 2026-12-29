import CuvenCore
import SpriteKit

/// The way through the game: who I am, which room I am in, which screen comes next.
/// Screens call the functions below; they never change the screen themselves. What rooms and matches report: `Flow/Flow+Room.swift`.
public final class Flow {
    /// The address of our server, the only one the game knows; the app sets it when it starts. `/r/<code>` is a room, `/get` leads to the App Store.
    public static var home = "https://burger.cuven.us"
    unowned let stage: Stage
    /// Debug command `server`: another address for tests.
    var server = Flow.home
    public var profile: Profile { didSet { if profile != oldValue { stage.comfort.profile = profile; stage.services.save("profile", profile.text) } } }
    /// The room with my friend. It lives longer than one screen: room, match, result, rematch.
    public internal(set) var client: RoomClient?
    /// The cook I am: the one the room has given me, else the one I have chosen.
    public var cook: Chef { client?.room.flatMap { r in r.seats[r.you].flatMap { $0.ch < 0 ? nil : Chef(wire: $0.ch) } } ?? profile.chef }
    /// The room inside the phone where the computer plays, from the choice of the strength until I leave.
    public private(set) var practice: PracticeRoom?
    var isLearning = false
    /// After practice: the one thing that would have helped me most, one line for the result. nil after a match with a friend, or when I have not served anything.
    public private(set) var advice: Phrase?
    private var told: [Phrase] = []
    /// The room of the match that is running or has just ended: the computer's or my friend's.
    public var arena: RoomClient? { practice?.client ?? client }
    /// Matches won since the two of us have been playing with each other. The room counts them.
    public var tally: (me: Int, friend: Int) { client?.room.map { ($0.wins[$0.you], $0.wins[1 - $0.you]) } ?? (0, 0) }
    /// Something that has to wait for a moment: seconds, and what comes then.
    var soon: (left: Double, then: () -> Void)?

    /// Where I was when the system closed the app; until the room has answered.
    enum Return { case room, match }
    var returning: Return?
    /// From the start of the app until my screen is there: the curtain waits for it, so that the title does not flash up in between.
    var isComingBack: Bool { returning != nil || soon != nil }
    /// Whoever comes by link, by code or to the last room, comes back from a chat or from a match that did not count has said by that that he wants to play:
    /// the stamp falls by itself after a moment. "Not yet" or another cook takes that back. Whoever only opens a room is asked.
    var isWilling = false
    /// I have given up the match that is running.
    var hasGivenUp = false
    /// Seconds both of us have been standing in the room, and seconds until the server hears from this phone for the first time.
    var together = 0.0, hello = 2.5
    var attention = Attention.relaxed, isLively = true

    init(_ s: Stage) {
        stage = s; profile = .read(s.comfort.load("profile")); s.comfort.profile = profile
    }

    // MARK: Places without a friend

    public func title() { stage.go { TitleScreen() } }
    public func chooseChef() { stage.go { RosterScreen() } }
    public func settings() { stage.present(SettingsSheet()) }
    public func help() { stage.present(HelpSheet()) }
    public func askCode() { if stage.services.isTrial { noFriends() } else { stage.present(JoinSheet()) } }
    public func choosePractice() { stage.present(PracticeSheet()) }
    public func openSettings() { stage.services.openLink("app-settings:") }
    public func openStore() { stage.services.openLink("\(server)/get") }

    // MARK: Practice

    /// Forty seconds of explanations. A friend who is waiting sees what I am doing.
    public func lesson() { endPractice(); isLearning = true; client?.learn(true); stage.go { MatchScreen(LessonCourse()) } }
    /// The lesson is over or was skipped. A friend who is waiting comes first, else it gets serious. Whoever has skipped it gets its sentences as hints in the first match.
    func learnt(isSkipped: Bool) {
        profile.hasLearnt = true; if !isSkipped { profile.hints.formUnion(Hint.basics.map(\.rawValue)) }
        guard isFriendHere, let c = client else { return practise(.easy) }
        if c.room?.seats[c.me.other.rawValue]?.rdy == true {                                   // he has been waiting for nothing else: straight into the match
            endPractice(); ready(true); soon = (3, { [weak self] in self?.backToRoom() })
        } else { isWilling = true; backToRoom() }
    }
    public func practise(_ skill: PracticeNetwork.Skill, rival: Chef? = nil) {
        endPractice(); if profile.waving == skill.rawValue { profile.waving = nil }
        practice = PracticeRoom(skill, step: profile.steps[skill.rawValue], me: cook, rival: rival ?? Self.face(of: skill, me: cook))
    }
    /// Every strength has a face: the youngest for beginners, the surfer for everybody, the captain for the brave. Whoever I am myself is replaced by Cuven: nobody plays against his own twin.
    public static func face(of s: PracticeNetwork.Skill, me: Chef) -> Chef {
        switch s { case .easy: me == .cook ? .cuven : .cook; case .normal: me == .granny ? .cuven : .granny; case .hard: me == .keel ? .cuven : .keel }
    }
    /// A match against the computer is over: it has learnt something about me, and whoever has outgrown it is awaited by the next one.
    func grow(_ p: PracticeRoom) { profile.steps[p.skill.rawValue] = p.step; if p.isOutgrown { profile.waving = p.skill.next?.rawValue } }
    /// While the friend is on his way: plays the computer until he comes. Newcomers learn first.
    public func warmUp() { if profile.hasLearnt || profile.hasPlayed { practise(.normal) } else { lesson() } }
    func advise(_ c: Coach, hasLost: Bool) { advice = practice.flatMap { c.advice(after: told, isHard: $0.skill == .hard, hasLost: hasLost) }; if let advice { told = told.suffix(1) + [advice] } }
    func endPractice() { practice?.end(); practice = nil; if isLearning { isLearning = false; client?.learn(false) } }

    // MARK: The room with my friend

    /// Opens a room and shows it at once; the code appears when the server has answered.
    public func openRoom() {
        guard !stage.services.isTrial else { return noFriends() }
        if let o = own, stage.now < o.until { own = nil; enter(o.code); isWilling = false; return }
        meet { $0.open(chef: self.profile.chefNumber) }; stage.go { RoomScreen() }
    }
    /// The trial version has no line to anybody.
    private func noFriends() {
        stage.present(QuestionSheet(Say.Trial.friends, detail: Say.Trial.app, [.init(Say.Trial.computer, isMain: true) { [weak self] in self?.choosePractice() }, .init(Say.Trial.later) {}]))
    }
    /// The six digits are complete. The keypad stays until the room lets me in or says why not.
    public func join(_ code: String) { meet(code) { $0.join(code, chef: self.profile.chefNumber, isAnyChef: !self.profile.hasChosenChef, ticket: $1) } }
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
        if let code = old.code { meet(code) { $0.join(code, chef: self.profile.chefNumber, isAnyChef: !self.profile.hasChosenChef, reopen: true, ticket: $1) } } else { meet { $0.open(chef: self.profile.chefNumber) } }
    }
    private func enter(_ code: String) { endPractice(); meet(code) { $0.join(code, chef: self.profile.chefNumber, isAnyChef: !self.profile.hasChosenChef, reopen: true, ticket: $1) }; stage.go { RoomScreen() } }
    /// A new visit. My place in the last room is given up, unless it is the same room: then its ticket brings me back to my own place.
    private func meet(_ code: String? = nil, _ how: (RoomClient, _ ticket: String?) -> Void) {
        let mine = code.flatMap { c in [client?.ticket, savedTicket, stage.services.load(Self.lastShelf)].compactMap { $0 }.first { $0.hasPrefix(c + ".") } }
        if mine != nil, client?.code == nil || client?.code == code { client?.active(false) } else { giveUpPlace() }
        returning = nil; isWilling = code != nil; soon = nil
        let c = RoomClient(server: server, network: DeviceNetwork(stage.services)); client = c; c.tick(stage.now); how(c, mine)
    }
    private func meet(_ how: (RoomClient) -> Void) { meet(nil) { c, _ in how(c) } }

    /// The message for the friend. The link stands alone on the last line.
    private var link: String { "\(server)/r/\(client?.code ?? "")" }
    private var invitation: String { stage.services.say(Say.Share.text.with(["code": client?.code ?? "", "link": link])) }
    /// `from` = the button, in window points, y up: on wide screens the share sheet points at it.
    public func share(from: CGRect = .null) { stage.services.share(invitation, link: link, from: from) }
    public func copyInvitation() { stage.services.copy(invitation) }
    /// Another cook, in the room or on the roster.
    public func pick(_ c: Chef) { isWilling = false; profile.chef = c; profile.hasChosenChef = true; client?.pick(chef: c.rawValue) }
    /// "Ready", and after a match "Rematch". The match begins when both have said so.
    public func ready(_ on: Bool) { isWilling = false; arena?.ready(on) }
    public func again() { ready(true) }
    /// From the result back to the room, to change the cook; from practice to the title, or to the room that is still waiting for a friend.
    public func backToRoom() { endPractice(); if client == nil { title() } else { stage.go { RoomScreen() } } }
    /// I give this match up but stay with my friend: the wave gets me, and we can play again at once. In a tunnel nobody hears that, so I simply go.
    public func giveUp() {
        guard practice == nil, !isLearning, let c = client, c.state == .online else { return leave() }
        hasGivenUp = true; stage.retireSheets(); c.giveUp()
    }
    /// Leaves whatever is going on. Practice while waiting for a friend leads back to the room, everything else to the title.
    public func leave() {
        if practice != nil || isLearning, client != nil { return backToRoom() }
        endPractice(); remember(); giveUpPlace(); client = nil; title()
    }
    /// The room I leave has not seen a match yet. If my friend is in it, its ticket hangs on the title. If not, the link may be on its way to him:
    /// whoever asks for a room again while the server keeps the old one gets the same digits, else each of us would wait in a room of his own.
    private func remember() {
        guard let c = client, let code = c.code, !c.isGone, profile.lastRoom != code else { return }
        if isFriendHere { profile.lastRoom = code; profile.lastWins = nil } else { own = (code, stage.now + 900) }
    }
    private var own: (code: String, until: Double)?

    // MARK: My place in the room, also after the app was closed

    /// The ticket of the room I am in, and "play" behind it as long as a match runs.
    /// The ticket of the room I have left stays on another shelf: whoever comes back by "Last room" gets his wins and his ducks back.
    private static let shelf = "room", lastShelf = "last"
    private var savedTicket: String? { stage.services.load(Self.shelf)?.split(separator: " ").first.map(String.init) }
    func keepPlace(_ c: RoomClient, isPlaying: Bool) { if let t = c.ticket { stage.services.save(Self.shelf, isPlaying ? t + " play" : t) } }
    func forget() { stage.services.save(Self.shelf, nil) }
    private func giveUpPlace() { if let t = client?.ticket { stage.services.save(Self.lastShelf, t) }; client?.leave(); forget() }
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
        // Without a finger the phone may go to sleep: after ten minutes in an open room, after two when I play alone.
        let a: Attention = stage.idle > (client == nil ? 120 : 600) ? .relaxed : stage.screen is MatchScreen ? .playing : client == nil ? .relaxed : .waiting
        if a != attention { attention = a; stage.services.attention(a) }
        let lively = a == .playing || stage.idle < 10; if lively != isLively { isLively = lively; stage.services.pace(lively) }
    }
    /// The first request of this phone goes out from the title: iPhones sold in mainland China ask then whether the game may use mobile data, and that question must not come while somebody joins a room.
    private func greetServer(_ dt: Double) {
        guard !profile.hasSaidHello, hello > 0, stage.screen is TitleScreen else { return }
        hello -= dt; if hello <= 0 { stage.services.post("\(server)/v1/hello", token: "") { [weak self] status, _ in if status != 0 { self?.profile.hasSaidHello = true } } }
    }
}

extension Screen { public var flow: Flow { stage.flow } }
