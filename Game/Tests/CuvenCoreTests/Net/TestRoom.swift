@testable import CuvenCore

/// A room without an internet. The referee of the practice judges two real room clients here; this class adds everything he does not know about:
/// the door with its refusals, places and tickets, and lines that are slow, jerky or broken. Time passes only in `run`.
@MainActor final class TestRoom {
    static let code = "482913"
    /// Seconds. Every phone has a clock of its own, `TestPhone.skew` ahead of this one.
    private(set) var now = 0.0
    private(set) var referee: PracticeReferee, phones: [TestPhone] = []
    /// What the door says instead of "come in"; gets the query of the address.
    var refuses: ([String: String]) -> Int? = { _ in nil }
    /// The room is closed. Only somebody with make=1 opens it again.
    var isGone = false
    /// Everybody who has knocked.
    private(set) var visits: [(at: Double, code: String, query: [String: String])] = []
    /// Everything that was said to the room, in the order in which it arrived.
    private(set) var heard: [(seat: Int, up: Wire.Up)] = []
    /// How often the number of an action was more than one higher than the one before. The real room closes the line then.
    private(set) var gaps = 0
    private var numbers = [0, 0], poses = [Wire.Pose(), Wire.Pose()], costume: ((inout Wire.Room) -> Void)?

    private var tokens: [String?] = [nil, nil], lines: [TestLine?] = [nil, nil], lastWord = [0.0, 0.0], calledOff: Wire.Result?
    private var jobs: [(at: Double, number: Int, run: @MainActor () -> Void)] = [], number = 0

    let seed: UInt32
    init(seed: UInt32 = 1, rules: Rules = .standard) { self.seed = seed; referee = PracticeReferee(seed: seed, rules: rules) }
    func phone(delay: Double = 0.02) -> TestPhone { let p = TestPhone(self, skew: Double(phones.count) * 5000 + 17.3); p.delay = delay; phones.append(p); return p }

    // MARK: Time

    func after(_ seconds: Double, _ run: @escaping @MainActor () -> Void) { number += 1; jobs.append((now + seconds, number, run)) }
    /// Lets time pass, 60 frames a second. Stops early when `until` is true.
    func run(_ seconds: Double, until: () -> Bool = { false }) {
        let end = now + seconds
        while now < end, !until() {
            let frame = now + 1.0 / 60
            while let i = jobs.indices.filter({ jobs[$0].at <= frame }).min(by: { (jobs[$0].at, jobs[$0].number) < (jobs[$1].at, jobs[$1].number) }) {
                let j = jobs.remove(at: i); now = max(now, j.at); advance(); j.run()
            }
            now = frame; advance()
            for p in phones { p.frame(now) }
        }
    }
    private func advance() {
        referee.advance(to: Int(now * 1000)); deliver()
        for s in 0 ... 1 where referee.phase == .play && calledOff == nil && lines[s] == nil && tokens[s] != nil && now - lastWord[s] > RoomClient.grace {
            guard let g = referee.game else { continue }
            calledOff = Wire.Result(w: -1, why: .away, tide: g.tide, serves: g.serves, best: g.best, landed: g.landed, gone: s); tellState()
        }
    }

    // MARK: The door

    fileprivate func enter(_ line: TestLine, code: String, query q: [String: String], token: String) {
        visits.append((now, code, q))
        let isMine = tokens.firstIndex(of: token)
        if let no = refuses(q) { return line.phone.down(line, .closed(status: no, code: 0)) }
        if code != Self.code || isGone && q["make"] != "1" || isMine == nil && q["re"] == "1" { return line.phone.down(line, .closed(status: 404, code: 0)) }
        if isGone { isGone = false; tokens = [nil, nil]; referee = PracticeReferee(seed: 99, rules: referee.rules); calledOff = nil }
        guard let seat = tokens.firstIndex(of: token) ?? tokens.firstIndex(of: nil) else { return line.phone.down(line, .closed(status: 409, code: 0)) }
        if tokens[seat] != token { numbers[seat] = 0; poses[seat] = Wire.Pose() }
        tokens[seat] = token; line.seat = seat; lines[seat] = line; lastWord[seat] = now
        line.phone.down(line, .open)
        let chef = Int(q["ch"] ?? "") ?? 0; referee.enter(seat, chef: q["any"] == "1" && referee.seats[1 - seat]?.ch == chef ? (chef + 1) % 4 : chef); deliver()
        if tokens[1 - seat] != nil { say(Wire.Down.pose(poses[1 - seat]).text, to: seat) }
    }
    fileprivate func receive(_ line: TestLine, _ text: String) {
        guard lines.contains(where: { $0 === line }), let u = Wire.Up(text) else { return }
        let s = line.seat; lastWord[s] = now; heard.append((s, u))
        if let n = Self.number(u) { if n > numbers[s] + 1 { gaps += 1 }; numbers[s] = max(numbers[s], n) }
        if case .pose(_, let a, let b, let g) = u { poses[s] = Wire.Pose(a: a, b: b, g: g) }
        if case .tease(let k) = u, referee.phase != .play { say(Wire.Down.tease(k).text, to: 1 - s) }
        referee.hear(u, from: s); deliver()
        if case .quit(let n, _) = u, referee.phase == .play, calledOff == nil, let g = referee.game {   // unless the referee knows it himself
            calledOff = Wire.Result(w: 1 - s, why: .left, tide: g.tide, serves: g.serves, best: g.best, landed: g.landed, gone: s); say(Wire.Down.ack(n: n, no: nil).text, to: s); tellState()
        } else if case .quit(let n, _) = u { say(Wire.Down.ack(n: n, no: "late").text, to: s) }
        if u == .bye { lines[s] = nil; tokens[s] = nil; line.phone.down(line, .closed(status: 0, code: 1000)); tellState() }
    }
    private static func number(_ u: Wire.Up) -> Int? {
        switch u { case .serve(let n, _, _, _, _), .prank(let n, _, _), .parry(let n, _, _, _), .done(let n, _), .quit(let n, _): n; default: nil }
    }
    /// The room notices that a line is dead.
    fileprivate func miss(_ line: TestLine) { if let s = lines.firstIndex(where: { $0 === line }) { lines[s] = nil; tellState() } }
    /// The room closes the line of this seat itself.
    func close(_ seat: Int, code: Int) { if let l = lines[seat] { lines[seat] = nil; l.phone.down(l, .closed(status: 0, code: code)) } }

    // MARK: What the room says

    func say(_ text: String, to seat: Int) { if let l = lines[seat] { l.phone.down(l, .text(text)) } }
    func tellState() { for s in 0 ... 1 where tokens[s] != nil { say(state(for: s).text, to: s) } }
    private func state(for seat: Int) -> Wire.Down { .room(dressed(referee.room(for: seat))) }
    /// What the next states show although the referee knows nothing about it.
    func dress(_ change: @escaping (inout Wire.Room) -> Void) { costume = change }
    /// The referee thinks that everybody is always there.
    private func dressed(_ r: Wire.Room) -> Wire.Room {
        var r = r; r.code = Self.code
        for s in 0 ... 1 where lines[s] == nil { r.seats[s]?.on = false; if r.ph == .play { r.seats[s]?.end = Int((lastWord[s] + RoomClient.grace) * 1000) } }
        if let calledOff { r.ph = .result; r.g?.res = calledOff; r.g?.air = [] }
        costume?(&r)
        return r
    }
    private func deliver() {
        let mail = referee.mail; referee.mail = []
        for m in mail {
            var message = m.message; if case .room(let r) = message { message = .room(dressed(r)) }
            for s in m.to.map({ [$0] }) ?? [0, 1] { say(message.text, to: s) }
        }
    }
}

/// A phone with a real `RoomClient` and an unreliable line. Order is kept in both directions, as TCP does it.
@MainActor final class TestPhone: Network {
    let room: TestRoom, skew: Double
    private(set) var client: RoomClient! = nil
    /// Seconds one way, and up to how much longer now and then. `loss` = share of the messages that get lost and come a second time a little later.
    var delay = 0.02, jitter = 0.0, loss = 0.0
    /// Every message arrives twice.
    var isDouble = false
    /// Nothing gets through, and nobody says so. What was sent meanwhile arrives afterwards, if both ends still hold the line.
    var isCut = false { didSet { if !isCut { let h = held; held = []; h.forEach { $0() } } } }
    /// The same, but what was sent meanwhile is lost for good.
    var isDead = false
    /// The phone knows that it has no internet.
    var isOffline = false
    /// The app is in the background: nobody calls `tick`.
    var isAsleep = false { didSet { if isAsleep != oldValue { client.active(!isAsleep) } } }
    /// The status of the answer to "open a room", nil = it works.
    var opens: Int?
    private(set) var events: [RoomClient.Event] = [], tries: [Double] = []
    /// Called once per frame, after the client.
    var plays: (@MainActor (_ new: [RoomClient.Event]) -> Void)?
    private var held: [@MainActor () -> Void] = [], busy = [0.0, 0.0], dice: Dice

    init(_ r: TestRoom, skew: Double) { room = r; self.skew = skew; dice = Dice(seed: r.seed &* 31 &+ UInt32(r.phones.count)); client = RoomClient(server: "https://pier.test", network: self) }
    /// The app is closed and started again. Only what it had written down is left.
    func restart() { client = RoomClient(server: "https://pier.test", network: self); events = [] }
    fileprivate func frame(_ now: Double) {
        guard !isAsleep else { return }
        client.tick(now + skew); let new = client.takeEvents(); events += new; plays?(new)
    }

    // MARK: Network

    func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) {
        tries.append(room.now)
        guard !isOffline else { return answer(0, "") }
        pass(0) { [self] in let s = opens ?? 201; pass(1) { answer(s, s == 201 ? #"{"code":"\#(TestRoom.code)"}"# : #"{"e":"no"}"#) } }
    }
    func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line {
        let line = TestLine(self, event), parts = url.split(separator: "?"), code = parts[0].split(separator: "/").dropLast().last.map(String.init) ?? ""
        var q: [String: String] = [:]
        for x in parts[1].split(separator: "&") { let p = x.split(separator: "="); q[String(p[0])] = p.count > 1 ? String(p[1]) : "" }
        tries.append(room.now)
        if isOffline { event(.closed(status: 0, code: 0)) } else { pass(0) { [self] in room.enter(line, code: code, query: q, token: token) } }
        return line
    }
    fileprivate func up(_ line: TestLine, _ text: String) { for _ in 0 ... (isDouble ? 1 : 0) { pass(0) { [self] in room.receive(line, text) } } }
    fileprivate func down(_ line: TestLine, _ e: LineEvent) {
        var isText = false; if case .text = e { isText = true }
        for _ in 0 ... (isDouble && isText ? 1 : 0) { pass(1) { line.event?(e) } }
    }
    fileprivate func ended(_ line: TestLine) { if isCut { room.after(5) { [self] in room.miss(line) } } else { pass(0) { [self] in room.miss(line) } } }
    private func pass(_ way: Int, _ run: @escaping @MainActor () -> Void) {
        guard !isDead else { return }
        let late = dice.unit() < loss ? 0.2 + dice.unit() : 0
        busy[way] = max(busy[way], room.now + delay + jitter * dice.unit() * dice.unit() + late)
        room.after(busy[way] - room.now) { [self] in if isCut { held.append(run) } else { run() } }
    }
}
@MainActor final class TestLine: Line {
    let phone: TestPhone
    fileprivate var event: (@MainActor (LineEvent) -> Void)?, seat = -1
    fileprivate init(_ p: TestPhone, _ e: @escaping @MainActor (LineEvent) -> Void) { phone = p; event = e }
    func send(_ text: String) { if event != nil { phone.up(self, text) } }
    func close() { if event != nil { event = nil; phone.ended(self) } }
}
