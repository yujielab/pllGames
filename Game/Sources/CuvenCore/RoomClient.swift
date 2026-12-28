#if canImport(FoundationEssentials)
import FoundationEssentials
#else
import Foundation
#endif

/// One connection to a room.
@MainActor public protocol Line: AnyObject {
    func send(_ text: String)
    func close()
}
public enum LineEvent: Sendable, Equatable {
    case open
    case text(String)
    /// `status` = HTTP status when the room refused the visit, else 0. `code` = WebSocket close code, 0 when the line simply broke.
    case closed(status: Int, code: Int)
}
/// The two things the room client needs from the outside. The app has the internet behind it, practice has `PracticeNetwork`, tests have their own.
@MainActor public protocol Network: AnyObject {
    /// Status 0 = no connection.
    func post(_ url: String, token: String, answer: @escaping @MainActor (_ status: Int, _ body: String) -> Void)
    func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line
}

/// The phone's side of a room: opens and joins it, keeps the clocks together, repeats what the room has not confirmed, comes back after a break.
/// The screens read `room`, call the actions and empty `events` once per frame. There are no timers: everything happens in `tick`.
@MainActor public final class RoomClient {
    public enum State: Equatable, Sendable {
        case idle
        /// Asking the server for a new room, or entering one.
        case opening, joining
        case online
        /// The line broke. `since` is a value of the clock given to `tick`.
        case lost(since: Double)
        case closed(Reason)
    }
    public enum Reason: Equatable, Sendable {
        case noRoom, full
        /// This app is older than the room, or the room is older than this app.
        case updateMine, updateFriend
        /// Too many tries, seconds to wait.
        case slow(Int)
        /// No internet, or the server does not answer.
        case offline, server
        /// The friend closed the room, nobody was in it for 15 minutes, the same player came in with another device, or I left.
        case friendLeft, expired, replaced, left
    }
    public enum Event: Equatable, Sendable {
        case entered
        case friendCame, friendLeft
        /// The friend's phone does not answer, or it is back.
        case friendAway(Bool)
        case friendReady(Bool)
        /// Both are ready, the countdown runs. Also after `resume`, then in the middle of the match.
        case starting(match: Int)
        case tide(Wire.Tide)
        case prank(Wire.Flight)
        case answered(Wire.Out, flight: Wire.Flight?)
        case ended(Wire.Result)
        case lost, back
        /// The room did not accept an action: "late", "order", "fast", "none", "away", "old".
        case refused(String)
        case closed(Reason)
    }

    public private(set) var state = State.idle
    /// The newest complete state; small messages are worked in at once.
    public internal(set) var room: Wire.Room?
    public internal(set) var events: [Event] = []
    /// What the friend is doing right now.
    public internal(set) var friendPose = Wire.Pose(a: 0, b: 0, g: 0)
    /// Milliseconds there and back, nil before the first answer.
    public var roundTrip: Double? { clock.trip }
    /// 128 random bits, made for this room only; they prove who I am when I come back.
    public private(set) var token = ""
    public let server: String

    public init(server: String, network: any Network) { self.server = server; self.network = network }
    private let network: any Network

    public var me: Seat { Seat(rawValue: room?.you ?? 0)! }
    public var code: String? { room?.code ?? address }
    public func takeEvents() -> [Event] { defer { events = [] }; return events }

    // Who I am in this room
    private var chef = 0, aid = false
    /// The six digits, known before the room has answered. `mayMake`: open it again under these digits when it is gone. `isReturning`: only for a place I had before.
    private var address: String?, mayMake = false, isReturning = false
    // The line. Everything that arrives waits in `inbox` for the next tick; `visit` tells the mail of the current line from that of older ones.
    private enum Mail { case answer(Int, String), line(LineEvent) }
    private var line: (any Line)?, visit = 0, inbox: [(visit: Int, mail: Mail)] = []
    private var isSynced = false, asked: Double?, nextTry: Double?, tries = 0, isAsleep = false
    private var now = 0.0, heard = 0.0, spoke = 0.0, quickPings = 0
    private var clock = RoomClock()
    // What I have done. An action stays in the queue until the room has confirmed it.
    struct Action { let n: Int, match: Int, up: Wire.Up; var sent: Double? }
    var queue: [Action] = [], lastNumber = 0
    /// Burgers whose effect on the water has not been told yet: place of the order and quality.
    var uncounted: [Int: Int] = [:]
    var lastPrank = 0
    private var myPose = Wire.Pose(a: 0, b: 0, g: 0), sentPose: Wire.Pose?, wantsReady: Bool?

    // MARK: Coming and going

    public func open(chef: Int, aid: Bool = false) { begin(.opening, chef, aid, code: nil) }
    /// `reopen`: open the room again under the same digits if it is gone. For links and "last room"; digits typed by hand need an existing room.
    public func join(_ code: String, chef: Int, aid: Bool = false, reopen: Bool = false) { begin(.joining, chef, aid, code: code); mayMake = reopen }
    /// Comes back to a match after the app was closed. Tells `.entered` and `.starting`, or `.ended` if it is over by now, or `.closed(.noRoom)` if the room has forgotten me.
    public func resume(_ code: String, token: String, chef: Int, aid: Bool = false) { begin(.joining, chef, aid, code: code); self.token = token; isReturning = true }

    private func begin(_ s: State, _ chef: Int, _ aid: Bool, code: String?) {
        hangUp()
        self.chef = chef; self.aid = aid; address = code; mayMake = false; isReturning = false; token = Self.newToken()
        room = nil; events = []; queue = []; lastNumber = 0; uncounted = [:]; lastPrank = 0; wantsReady = nil; clock = RoomClock()
        tries = 0; state = s; nextTry = now
    }
    static func newToken() -> String {
        let s = Data((0 ..< 16).map { _ in UInt8.random(in: 0 ... 255) }).base64EncodedString()
        return String(s.compactMap { $0 == "+" ? "-" : $0 == "/" ? "_" : $0 == "=" ? nil : $0 })
    }
    /// Gives my place up. A running match is lost by that.
    public func leave() {
        if isSynced { line?.send(Wire.Up.bye.text); line = nil }                     // the room hangs up, so that the word still arrives
        hangUp(); queue = []; state = .closed(.left)
    }
    /// The app goes to the background (not for a banner or the control centre), or comes back. The friend sees at once that nobody stands at the griddle.
    public func active(_ on: Bool) {
        isAsleep = !on
        switch state {
        case .online where !on: lose()
        case .lost where on, .joining where on, .opening where on: tries = 0; nextTry = now
        default: break
        }
    }
    private func hangUp() { line?.close(); line = nil; visit += 1; isSynced = false; asked = nil; nextTry = nil; sentPose = nil }
    private func end(_ r: Reason) { hangUp(); state = .closed(r); events.append(.closed(r)) }

    // MARK: Time

    /// Call once per frame with a clock that never jumps back, in seconds.
    public func tick(_ time: Double) {
        let before = now; now = max(now, time); let dt = now - before
        let arrival = dt < 0.1 ? before + dt / 2 : now                               // somewhere between the two ticks
        let mail = inbox; inbox = []
        for m in mail where m.visit == visit { read(m.mail, at: arrival) }
        clock.step(dt * 1000, smooth: room?.isPlaying ?? false)
        if isSynced { talk(pause: dt) } else if let asked, now - asked > 8 { failed(status: 504) }
        if let t = nextTry, now >= t, !isAsleep { knock() }
        giveUpIfTooLong()
    }
    /// Milliseconds since the opening bell on the room's clock. Negative during the countdown, nil outside a match.
    public var matchTime: Double? {
        guard let r = room, r.isPlaying, let g = r.g, let t = clock.room(at: now * 1000) else { return nil }
        return t - Double(g.at)
    }

    // MARK: The line

    private func knock() {
        nextTry = nil; asked = now; visit += 1; let id = visit
        guard let address else {
            network.post("\(server)/v1/rooms?rules=\(rulesVersion)", token: token) { [weak self] s, b in self?.inbox.append((id, .answer(s, b))) }
            return
        }
        let ws = server.hasPrefix("http") ? "ws" + server.dropFirst(4) : server
        let url = "\(ws)/v1/rooms/\(address)/ws?rules=\(rulesVersion)&ch=\(chef)&aid=\(aid ? 1 : 0)&seen=\(lastPrank)&re=\(isReturning ? 1 : 0)&make=\(mayMake ? 1 : 0)"
        line = network.connect(url, token: token) { [weak self] e in self?.inbox.append((id, .line(e))) }
    }
    private func read(_ mail: Mail, at time: Double) {
        switch mail {
        case .answer(let status, let body):
            struct Opened: Decodable { var code: String }
            guard status == 201 || status == 200, let o = try? JSONDecoder().decode(Opened.self, from: Data(body.utf8)) else { return failed(status: status) }
            address = o.code; asked = nil; nextTry = now
        case .line(.open): heard = now
        case .line(.text(let t)): heard = now; if let m = Wire.Down(t) { hear(m, at: time) }
        case .line(.closed(let status, let code)):
            line = nil
            if 4400 ..< 4600 ~= code { failed(status: code - 4000) } else if status != 0 { failed(status: status) }
            else if code == Wire.Close.expired { room?.isPlaying == true ? lose() : reopen() }
            else if code == Wire.Close.replaced { end(.replaced) }
            else { if code == Wire.Close.bad { queue = [] }; isSynced ? lose() : failed(status: 0) }
        }
    }
    /// The line is dead: come back as soon as possible.
    private func lose() {
        hangUp(); clock.restart()
        if state == .online { state = .lost(since: now); events.append(.lost); tries = 0 }
        isReturning = room?.isPlaying ?? false; again()
    }
    private func again() { let wait = [0.25, 0.5, 1, 2, 4][min(tries, 4)]; tries += 1; nextTry = now + wait * Double.random(in: 0.75 ... 1.25) }
    /// The room has forgotten me or is gone: come in like a newcomer, under the same digits.
    private func reopen() { hangUp(); isReturning = false; mayMake = true; if state == .online { state = .lost(since: now); events.append(.lost) }; nextTry = now }
    private func failed(status: Int) {
        let known = room != nil; hangUp()
        switch status {
        case 404: if known, isReturning || !mayMake { reopen() } else { end(.noRoom) }
        case 409: end(.full)
        case 412: end(.updateFriend)
        case 426: end(.updateMine)
        case 429: if known { nextTry = now + 10 } else { end(.slow(60)) }
        case 400 ..< 500: end(.server)
        default: if known || tries < 3 { again() } else { end(status == 0 ? .offline : .server) }
        }
    }
    /// Longer away than anybody waits: the match is over without a winner, and after two minutes the room is given up too.
    private func giveUpIfTooLong() {
        guard case .lost(let since) = state else { return }
        if let r = room, r.isPlaying, now - since > 25 { let v = Changes.void(r); room?.g?.res = v; room?.ph = .result; events.append(.ended(v)) }
        if now - since > 120 { end(.offline) }
    }

    // MARK: What I say

    private func send(_ u: Wire.Up) { line?.send(u.text); spoke = now }
    private var stamp: Int { Int(now * 1000) }
    /// Heartbeat, measurements of the clock, what the friend sees of my kitchen, repetition of what was not confirmed.
    private func talk(pause: Double) {
        let isPlaying = room?.isPlaying ?? false, limit = isPlaying ? 3.0 : 10
        if pause > 1 { heard = max(heard, now - limit + 1); clock.restart(); quickPings = 5; spoke = 0 }   // the phone itself was asleep: listen for one more second
        if now - heard > limit { return lose() }
        if quickPings > 0 { if now - spoke >= 0.12 { quickPings -= 1; send(.ping(c: stamp)) } }
        else if isPlaying {
            if now - spoke >= 1 || myPose != sentPose && now - spoke >= 0.25 { sentPose = myPose; send(.pose(c: stamp, act: myPose.a, layers: myPose.b, patties: myPose.g)) }
        } else if now - spoke >= 4 { send(.ping(c: stamp)) }
        if let s = queue.first?.sent, now - s > 2.5 { sendQueue() }
    }
    private func sendQueue() { for i in queue.indices.prefix(12) { queue[i].sent = now; line?.send(queue[i].up.text) } }

    // MARK: What the room says

    private func hear(_ m: Wire.Down, at time: Double) {
        switch m {
        case .pong(let c, let s): clock.measure(sent: Double(c), room: Double(s), received: time * 1000)
        case .pose(let p): friendPose = p
        case .room(let r): take(r, at: time)
        case .ack(let n, let no): confirm(n, no)
        default: if isSynced { work(m) }
        }
    }
    private func take(_ new: Wire.Room, at time: Double) {
        let old = room, isFirst = !isSynced
        clock.hint(Double(new.now), at: time * 1000)
        queue.removeAll { $0.match != new.m || $0.n <= new.n }
        if old?.m != new.m { uncounted = [:]; lastPrank = 0 }
        room = new; address = new.code
        if isFirst {
            isSynced = true; asked = nil; tries = 0; quickPings = 5; lastNumber = queue.last?.n ?? new.n
            if case .lost = state { events.append(.back) } else { events.append(.entered); if isReturning, let r = new.g?.res { events.append(.ended(r)) } }
            state = .online
        }
        events += Changes.between(old, new, mine: uncounted)
        if let g = new.g { lastPrank = max(lastPrank, g.air.map(\.p).max() ?? 0); uncounted = uncounted.filter { $0.key == Referee.golden ? g.gold.w == -1 : $0.key >= g.next[new.you] } }
        if isFirst { sendQueue() }
        if let w = wantsReady { if new.isPlaying || new.seats[new.you]?.rdy == w { wantsReady = nil } else if isFirst { send(.ready(match: new.m, on: w)) } }
    }

    // MARK: Actions

    /// Changes my cook or my life ring in the room. Takes "ready" back.
    public func pick(chef: Int, aid: Bool? = nil) {
        self.chef = chef; self.aid = aid ?? self.aid; wantsReady = nil
        if isSynced { send(.pick(chef: chef, aid: self.aid)) }
    }
    /// After a match it means "again".
    public func ready(_ on: Bool) { wantsReady = on; if isSynced, let r = room { send(.ready(match: r.m, on: on)) } }
    private func act(_ make: (_ n: Int, _ match: Int) -> Wire.Up) {
        guard let r = room, r.isPlaying else { return }
        lastNumber += 1; queue.append(Action(n: lastNumber, match: r.m, up: make(lastNumber, r.m), sent: nil))
        if isSynced { queue[queue.count - 1].sent = now; line?.send(queue.last!.up.text) }
    }
    /// The bell. `order` = place in the list of orders, `Referee.golden` for the golden one.
    public func serve(order: Int, quality: Int) {
        guard let t = matchTime else { return }
        uncounted[order] = quality; act { .serve(n: $0, match: $1, order: order, quality: quality, at: max(0, Int(t))) }
    }
    public func throwPrank(token: Int) { act { .prank(n: $0, match: $1, token: token) } }
    public func answer(_ prank: Int, countered: Bool) { act { .parry(n: $0, match: $1, prank: prank, countered: countered) } }
    /// My final bell rang and everything before it has been sent.
    public func done() { if !queue.contains(where: { if case .done = $0.up { true } else { false } }) { act { .done(n: $0, match: $1) } } }
    /// Call it as often as you like; it is sent when it changes, at most four times a second.
    public func pose(act: Int, layers: Int, patties: Int) { myPose = Wire.Pose(a: min(31, max(0, act)), b: min(15, max(0, layers)), g: min(4, max(0, patties))) }

    /// The token in this place has been thrown, but the room has not confirmed it yet.
    public func isPending(token: Int) -> Bool { queue.contains { if case .prank(_, _, let i) = $0.up { i == token } else { false } } }
    /// Place of the order that I have to cook now, including burgers the room does not know yet.
    public var nextOrder: Int { max(room?.g?.next[me.rawValue] ?? 0, (uncounted.keys.filter { $0 != Referee.golden }.max() ?? -1) + 1) }
}
