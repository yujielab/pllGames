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
        /// The line broke. `since` = when it was last known to work, a value of the clock given to `tick`.
        case lost(since: Double)
        case closed(Reason)
    }
    public enum Reason: Equatable, Sendable {
        case noRoom, full
        /// This app is older than the room: the player has to update.
        case updateMine
        /// The room is older than this app: the friend has to update. The client goes on knocking and enters by itself when he has done so.
        case updateFriend
        /// Too many tries, seconds to wait.
        case slow(Int)
        /// No internet, or the server is out of order.
        case offline, server
        /// Nobody was in the room for 15 minutes, the same player came in with another device, or I left.
        case expired, replaced, left
    }
    public enum Event: Equatable, Sendable {
        case entered
        case friendCame, friendLeft
        /// The friend's phone is gone (`Wire.Player.isElsewhere` says why), or it is back.
        case friendAway(Bool)
        case friendReady(Bool)
        /// So many lucky ducks he wears now.
        case friendDucks(Int)
        /// Both are ready, the countdown runs. Also after `resume`, then in the middle of the match.
        case starting(match: Int)
        case tide(Wire.Tide)
        case prank(Wire.Flight)
        /// Countered, it got him, or two of them met in the air: that one is told for both, one right after the other.
        case answered(Wire.Out, flight: Wire.Flight?)
        /// Also when the match does not count: `why` = away, `gone` = who was away too long, nil = nobody, the room had to start anew.
        case ended(Wire.Result)
        /// What the loser has on his head is another pile now, or sits on the other head. nil = the gull has carried it off.
        case pile(Wire.Pile?)
        /// My friend makes a face, 0 ... 2. 3 = he pokes me, 4 = we have bumped our heads (both hear it, also whoever has poked first), 5 = he shakes off the water, 6 = he makes the burger hop.
        case teased(Int)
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
    public private(set) var friendPose = Wire.Pose()
    /// Milliseconds there and back, nil before the first answer.
    public var roundTrip: Double? { clock.trip }
    /// 128 random bits, made for this room only; they prove who I am when I come back.
    public private(set) var token = ""
    /// Code, place and token in one line of text. Whoever keeps it gets his place back, also after the app was closed. nil before the first word from a room.
    public var ticket: String? { room.map { "\($0.code).\($0.you).\(token)" } }
    public let server: String

    public init(server: String, network: any Network) { self.server = server; self.network = network }
    private let network: any Network

    public var me: Seat { Seat(rawValue: room?.you ?? 0) ?? .host }
    public var code: String? { room?.code ?? address }
    public func takeEvents() -> [Event] { defer { events = [] }; return events }

    // Who I am in this room: my cook, my ducks (nil = only the room knows), and whether the room has not confirmed that choice yet
    var chef = 0, ducks: Int?, isChoosing = false, isAnyChef = false
    /// The six digits, known before the room has answered. `place` = the seat I had before, -1 = none. `mayMake`: open the room again under these digits when it is gone.
    private var address: String?, place = -1, mayMake = false
    /// In the middle of a match: only my own place will do.
    private var isReturning = false
    // The line. Everything that arrives waits in `inbox` for the next tick; `visit` tells the mail of the current line from that of older ones.
    private enum Mail { case answer(Int, String), line(LineEvent) }
    private var line: (any Line)?, visit = 0, inbox: [(visit: Int, mail: Mail)] = []
    var isSynced = false
    private var asked: Double?, nextTry: Double?, tries = 0, isAsleep = false
    /// `began` = since when this phone has been trying to get in; time asleep does not count.
    var now = 0.0
    private var began = 0.0, heard = 0.0, spoke = 0.0, quickPings = 0
    private(set) var clock = RoomClock()
    // What I have done. An action stays in the queue until the room has confirmed it; `sent` = when it went out on the current line.
    struct Action { let n: Int, match: Int, up: Wire.Up; var sent: Double? }
    var queue: [Action] = [], lastNumber = 0
    /// Burgers whose effect on the water has not been told yet: place of the order and quality.
    var uncounted: [Int: Int] = [:]
    var lastPrank = 0
    /// The impacts that I have planned for the friend, by the number of the prank, in ms since the bell. And the match whose final bell has rung here.
    private var planned: [Int: Int] = [:], lastDone: Int?
    private var myPose = Wire.Pose(), sentPose: Wire.Pose?
    var wantsReady: Bool?
    /// Which layer I have chosen for the loser, until the room has it. When I have made a face last, and when my friend has.
    var layer: Int?, teasedAt = -9.0, wasTeasedAt = -9.0

    /// A match waits so long for somebody who is gone, counted from his last word. The server has the same number (`TIMES.grace`).
    static let grace = 25.0

    // MARK: Coming and going

    public func open(chef: Int) { begin(.opening, chef, code: nil, ticket: nil); mayMake = true }
    /// `reopen`: open the room again under the same digits if it is gone. For links and "last room"; digits typed by hand need an existing room.
    /// `ticket`: whatever was kept from an earlier visit. It is used if it belongs to this room, so that nobody takes two places in it.
    /// `isAnyChef`: this player has never chosen a cook. If his friend has the same one, the room gives him another; `room` tells which.
    public func join(_ code: String, chef: Int, isAnyChef: Bool = false, reopen: Bool = false, ticket: String? = nil) {
        begin(.joining, chef, code: code, ticket: ticket); mayMake = reopen; self.isAnyChef = isAnyChef; isChoosing = !isAnyChef
    }
    /// Comes back after the app was closed. Tells `.entered` and then, if a match was running, `.starting` or `.ended`; `.closed(.noRoom)` if the room is gone.
    public func resume(_ ticket: String, chef: Int) { begin(.joining, chef, code: String(ticket.prefix { $0 != "." }), ticket: ticket) }

    private func begin(_ s: State, _ chef: Int, code: String?, ticket: String?) {
        hangUp()
        let t = ticket?.split(separator: ".").map(String.init) ?? [], isMine = t.count == 3 && t[0] == code
        self.chef = chef; ducks = nil; isChoosing = true; isAnyChef = false; address = code; mayMake = false; isReturning = false; token = isMine ? t[2] : Self.newToken(); place = isMine ? Int(t[1]) ?? -1 : -1
        room = nil; events = []; queue = []; lastNumber = 0; uncounted = [:]; lastPrank = 0; planned = [:]; lastDone = nil; wantsReady = nil; layer = nil; clock = RoomClock(); friendPose = Wire.Pose()
        state = s; tries = 0; began = now; nextTry = now
    }
    static func newToken() -> String {
        let s = Data((0 ..< 16).map { _ in UInt8.random(in: 0 ... 255) }).base64EncodedString()
        return String(s.compactMap { $0 == "+" ? "-" : $0 == "/" ? "_" : $0 == "=" ? nil : $0 })
    }
    /// I give this match up, but I stay in the room, and we can play again at once. `.ended` tells what it came to: `why` = left, before the opening bell away; `gone` = my seat.
    /// Said in a tunnel, it counts as soon as the line is back.
    public func giveUp() { act { .quit(n: $0, match: $1) } }
    /// Gives my place up. A running match is lost by that.
    public func leave() {
        if isSynced { line?.send(Wire.Up.bye.text); line = nil }                     // the room hangs up, so that the word still arrives
        hangUp(); queue = []; state = .closed(.left)
    }
    /// The app goes to the background (not for a banner or the control centre), or comes back. The friend sees at once that nobody stands at the griddle.
    public func active(_ on: Bool) {
        guard on == isAsleep else { return }
        isAsleep = !on; tries = 0; began = now
        switch state {
        case .online: lose(since: now)
        case .opening, .joining, .lost, .closed(.updateFriend): if on { nextTry = now } else { hangUp() }
        case .idle, .closed: break
        }
    }
    private func hangUp() { line?.close(); line = nil; visit += 1; isSynced = false; asked = nil; nextTry = nil; sentPose = nil }
    private func end(_ r: Reason) { hangUp(); if state != .closed(r) { state = .closed(r); events.append(.closed(r)) } }

    // MARK: Time

    /// Call once per frame with a clock that never jumps back, in seconds.
    public func tick(_ time: Double) {
        let before = now; now = max(now, time); let dt = now - before
        if dt > 1 { began += dt; asked = asked.map { $0 + dt } }                      // the phone was asleep, nobody has waited
        let arrival = dt < 0.1 ? before + dt / 2 : now                               // somewhere between the two ticks
        let mail = inbox; inbox = []
        for m in mail where m.visit == visit { read(m.mail, at: arrival) }
        clock.step(dt * 1000, smooth: room?.isPlaying ?? false)
        if isMyChoice, choiceTime == 0 { choose(layer: -1) }
        if isSynced { talk(pause: dt) } else if let asked, now - asked > Double(isReturning ? 3 + min(tries, 2) : 4 + 2 * min(tries, 2)) { failed(status: 0) }
        if let t = nextTry, now >= t, !isAsleep { knock() }
        giveUpIfTooLong()
    }
    /// Seconds on the room's own clock, the same on both phones; nil before its first word. For everything that both play together, such as the music while they wait.
    public var roomTime: Double? { clock.room(at: now * 1000).map { $0 / 1000 } }
    /// Milliseconds since the opening bell on the room's clock. Negative during the countdown, nil outside a match.
    public var matchTime: Double? {
        guard let r = room, r.isPlaying, let g = r.g, let t = clock.room(at: now * 1000) else { return nil }
        return t - Double(g.at)
    }
    /// Seconds until the match is called off because I am gone or my friend is, nil while both are there.
    public var patience: Double? {
        guard let r = room, r.isPlaying else { return nil }
        if case .lost(let since) = state { return max(0, since + Self.grace - now) }
        guard let end = r.seats[r.other]?.end, let t = clock.room(at: now * 1000) else { return nil }
        return max(0, (Double(end) - t) / 1000)
    }

    // MARK: The line

    private func knock() {
        line?.close(); nextTry = nil; asked = now; visit += 1; let id = visit
        guard let address else {
            network.post("\(server)/v1/rooms?rules=\(rulesVersion)", token: token) { [weak self] s, b in self?.arrive(id, .answer(s, b)) }
            return
        }
        let ws = server.hasPrefix("http") ? "ws" + server.dropFirst(4) : server
        let url = "\(ws)/v1/rooms/\(address)/ws?rules=\(rulesVersion)&ch=\(chef)&any=\(isAnyChef ? 1 : 0)&aid=\(ducks ?? 0)&seat=\(place)&seen=\(lastPrank)&re=\(isReturning ? 1 : 0)&make=\(mayMake ? 1 : 0)"
        line = network.connect(url, token: token) { [weak self] e in self?.arrive(id, .line(e)) }
    }
    /// While nobody calls `tick` the mail must not pile up for ever: then the line is given up, and the next one brings the full state.
    private func arrive(_ id: Int, _ m: Mail) {
        guard id == visit, inbox.count <= 1000 else { return }
        if inbox.count == 1000 { line?.close(); line = nil }
        inbox.append((id, inbox.count == 1000 ? .line(.closed(status: 0, code: 0)) : m))
    }
    private func read(_ mail: Mail, at time: Double) {
        switch mail {
        case .answer(let status, let body):
            struct Opened: Decodable { var code: String }
            guard status == 201 || status == 200, let o = try? JSONDecoder().decode(Opened.self, from: Data(body.utf8)) else { return failed(status: status) }
            address = o.code; asked = nil; nextTry = now
        case .line(.open): break
        case .line(.text(let t)): heard = now; if let m = Wire.Down(t) { hear(m, at: time) }
        case .line(.closed(let status, let code)):
            line = nil
            if 4400 ..< 4600 ~= code { failed(status: code - 4000) } else if status != 0 { failed(status: status) }
            else if code == Wire.Close.expired { room?.isPlaying == true ? lose(since: now) : reopen() }
            else if code == Wire.Close.replaced { end(.replaced) }
            else { if code == Wire.Close.bad { queue = []; uncounted = [:] }; isSynced ? lose(since: now) : failed(status: 0) }
        }
    }
    /// The line is dead: come back as soon as possible. `since` = when it was last known to work.
    private func lose(since: Double) {
        hangUp(); clock.restart()
        if state == .online { state = .lost(since: since); events.append(.lost) }
        isReturning = room?.isPlaying ?? false; tries = 0; began = now; again(after: now)
    }
    /// The next try. An attempt that got stuck in a tunnel has waited long enough already, and while a match runs no pause is longer than two seconds.
    private func again(after start: Double) {
        let wait = [0.25, 0.5, 1, 2, room?.isPlaying == true ? 2 : 4][min(tries, 4)] * Double.random(in: 0.75 ... 1.25)
        tries += 1; nextTry = max(now, start + wait)
    }
    /// The room has forgotten me or is gone: come in like a newcomer, under the same digits.
    private func reopen() { hangUp(); isReturning = false; mayMake = true; if state == .online { state = .lost(since: now); events.append(.lost) }; nextTry = now }
    private func failed(status: Int) {
        let known = room != nil, start = asked ?? now; hangUp()
        switch status {
        case 404: if known, isReturning || !mayMake { reopen() } else { end(.noRoom) }
        case 409: end(.full)
        case 412: end(.updateFriend); if now - began < 900 { nextTry = now + 5 }
        case 426: end(.updateMine)
        case 429: if known { nextTry = now + 10 } else { end(.slow(60)) }
        case 400 ..< 500: end(.server)
        default:
            if state == .closed(.updateFriend) { nextTry = now + 5 }
            else if known || tries < 3 && now - began < 8 { again(after: start) } else { end(status == 0 ? .offline : .server) }
        }
    }
    /// Longer away than the match waits: it is over without a winner, unless the final bell came first; then only the room knows how it ended.
    /// After two minutes without a line the room is given up too.
    private func giveUpIfTooLong() {
        guard case .lost(let since) = state else { return }
        if let r = room, let g = r.g, let t = matchTime, now - since > Self.grace, t - (now - since - Self.grace) * 1000 < Double(g.dur + Rules.standard.match.settle) {
            let v = Changes.void(r, gone: r.you); room?.g?.res = v; room?.ph = .result; events.append(.ended(v))
        }
        if now - began > 120 { end(.offline) }
    }

    // MARK: What I say

    func send(_ u: Wire.Up) { line?.send(u.text); spoke = now }
    private var stamp: Int { Int(now * 1000) }
    /// Heartbeat, measurements of the clock, what the friend sees of my kitchen, repetition of what was not confirmed.
    private func talk(pause: Double) {
        let isPlaying = room?.isPlaying ?? false, limit = isPlaying ? 3.0 : 10
        if pause > 1 { heard = max(heard, now - limit + 1); clock.restart(); quickPings = 5; spoke = 0 }   // the phone itself was asleep: listen for one more second
        if now - heard > limit { return lose(since: heard) }
        if quickPings > 0 { if now - spoke >= 0.12 { quickPings -= 1; send(.ping(c: stamp)) } }
        else if now - spoke >= (isPlaying ? 1 : 4) || myPose != sentPose && now - spoke >= 0.25 { sentPose = myPose; send(.pose(c: stamp, act: myPose.a, layers: myPose.b, patties: myPose.g)) }
        if let s = queue.first?.sent, now - s > 2.5 { sendQueue(again: true) }
    }
    /// Says something in the next tick: the room waits for a word from the shop under water before it ends the match.
    func speakUp() { quickPings = max(quickPings, 1); spoke = 0 }
    /// Not more than twelve unconfirmed actions are on their way, and none ever overtakes another: the room wants their numbers without a gap.
    private func sendQueue(again: Bool = false) {
        if again { for i in queue.indices { queue[i].sent = nil } }
        for i in queue.indices.prefix(12) where queue[i].sent == nil { queue[i].sent = now; line?.send(queue[i].up.text) }
    }

    // MARK: What the room says

    private func hear(_ m: Wire.Down, at time: Double) {
        switch m {
        case .pong(let c, let s): clock.measure(sent: Double(c), room: Double(s), received: time * 1000)
        case .pose(let p): friendPose = p
        case .tease(let k): if isSynced { teased(k) }
        case .room(let r): take(r, at: time)
        case .ack(let n, let no): confirm(n, no); sendQueue()
        default: if isSynced { work(m) }
        }
    }
    private func take(_ new: Wire.Room, at time: Double) {
        let old = room, isFirst = !isSynced
        clock.hint(Double(new.now), at: time * 1000, wait: asked.map { (time - $0) * 1000 } ?? .infinity)
        queue.removeAll { $0.match != new.m || $0.n <= new.n }
        if old?.m != new.m { uncounted = [:]; lastPrank = 0; planned = [:] }
        if old?.m != new.m || new.seats[new.other] == nil { friendPose = Wire.Pose() }
        room = new; address = new.code; place = new.you
        if isFirst {
            isSynced = true; asked = nil; tries = 0; quickPings = 5; lastNumber = queue.last?.n ?? new.n
            if case .lost = state { events.append(.back) } else { events.append(.entered); if let r = new.g?.res { events.append(.ended(r)) } }
            state = .online
        }
        events += Changes.between(old, new, mine: uncounted)
        if let g = new.g { remember(g.air); lastPrank = max(lastPrank, g.air.map(\.p).max() ?? 0); uncounted = uncounted.filter { $0.key == Referee.golden ? g.gold.w == -1 : $0.key >= g.next[new.you] } }
        sendQueue(again: isFirst)
        agree(isFirst: isFirst)
        if let w = wantsReady { if new.isPlaying || new.seats[new.you]?.rdy == w { wantsReady = nil } else if isFirst { send(.ready(match: new.m, on: w)) } }
    }

    func remember(_ air: [Wire.Flight]) { for f in air where f.from == me.rawValue { planned[f.p] = f.hit } }
    /// I have thrown it into one of my friend's, so no impact was ever planned for it. The other way round the room still counts mine: he gets the usual break after it.
    func forget(_ prank: Int) { planned[prank] = nil }

    // MARK: Actions

    /// After a match it means "again".
    public func ready(_ on: Bool) { wantsReady = on; if isSynced, let r = room { send(.ready(match: r.m, on: on)) } }
    /// True from the tap on and as long as the match runs, although the room takes everybody's "ready" back at its start.
    public var isReady: Bool { room?.isPlaying == true || (wantsReady ?? room?.seats[me.rawValue]?.rdy ?? false) }
    private func act(_ make: (_ n: Int, _ match: Int) -> Wire.Up) {
        guard let r = room, r.isPlaying else { return }
        lastNumber += 1; let up = make(lastNumber, r.m)
        queue.append(Action(n: lastNumber, match: r.m, up: up)); if isSynced { sendQueue() }
    }
    /// The bell. `order` = place in the list of orders, `Referee.golden` for the golden one. What the wave eats at the final bell counts as rung at that very moment,
    /// although the first frame of it always comes a little later.
    public func serve(order: Int, quality: Int) {
        guard let g = room?.g, let t = matchTime else { return }
        uncounted[order] = quality; act { .serve(n: $0, match: $1, order: order, quality: quality, at: min(max(0, Int(t)), g.dur)) }
    }
    /// A prank that I throw now would not arrive in time any more. Once true, it stays true for this match.
    public var arePranksOver: Bool {
        guard let g = room?.g, let t = matchTime else { return false }
        var r = Rules.standard; r.match.length = g.dur
        return t > 0 && Referee.impact(at: Int(t + (roundTrip ?? 100) / 2) + 50, last: planned.values.max(), r) == nil          // the room hears of it a moment later
    }
    public func throwPrank(token: Int) { act { .prank(n: $0, match: $1, token: token) } }
    public func answer(_ prank: Int, countered: Bool) { act { .parry(n: $0, match: $1, prank: prank, countered: countered) } }
    /// My final bell rang and everything before it has been sent. Said once per match, however often it is called.
    public func done() { if let m = room?.m, m != lastDone, room?.isPlaying == true { lastDone = m; act { .done(n: $0, match: $1) } } }
    /// What the friend sees of me, in the lobby as well as in the match. Call it as often as you like; it is sent when it changes, at most four times a second.
    public func pose(act: Int, layers: Int, patties: Int) { myPose = Wire.Pose(a: min(31, max(0, act)), b: min(15, max(0, layers)), g: min(15, max(0, patties))) }

    /// Tells the friend in the room that I have the lesson first, at which step of how many I am, or that I am done with it.
    public func learn(_ on: Bool, step: Int = 0, of all: Int = 0) { pose(act: on ? Wire.Pose.lesson : 0, layers: on ? step : 0, patties: on ? all : 0) }
    public var isFriendLearning: Bool { friendPose.a == Wire.Pose.lesson }

    /// The token in this place has been thrown, but the room has not confirmed it yet.
    public func isPending(token: Int) -> Bool { queue.contains { if case .prank(_, _, let i) = $0.up { i == token } else { false } } }
    /// Place of the order that I have to cook now, including burgers the room does not know yet.
    public var nextOrder: Int { min(Referee.golden - 1, max(room?.g?.next[me.rawValue] ?? 0, (uncounted.keys.filter { $0 != Referee.golden }.max() ?? -1) + 1)) }
}
