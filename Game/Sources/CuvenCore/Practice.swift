/// Practice against the computer: a referee and a second player inside the phone. For the screens it looks exactly like a room on the server.
/// The match begins when `RoomClient.ready(true)` is called; the computer is always ready.
/// Pause: do not call `tick` for a while, neither here nor for the room client, and give both a clock that stood still meanwhile.
@MainActor public final class PracticeNetwork: Network {
    public enum Skill: Int, CaseIterable, Sendable {
        case easy, normal, hard
        /// The next stronger one, and in how many steps the computer gets there.
        public var next: Skill? { Skill(rawValue: rawValue + 1) }
        public static let steps = 4
        /// The computer grows with whoever plays against it: a win is one step up, a defeat two steps down. The strongest one stays as it is.
        public func step(from s: Int, hasWon: Bool) -> Int { next == nil ? 0 : max(0, min(Self.steps - 1, s + (hasWon ? 1 : -2))) }
    }
    /// How far the computer has come on the way to the next face, 0...3. It changes at the end of a match; keep it for the next time.
    public private(set) var step: Int
    /// The player has just beaten the last step of this face: the next one is waiting for him.
    public private(set) var isOutgrown = false
    private let skill: Skill

    private var referee: PracticeReferee, manners: ComputerManners
    private(set) var cook: ComputerCook
    private let chef: Int
    private var hear: (@MainActor (LineEvent) -> Void)?
    /// What happens with the next tick: a network never answers while it is still being asked.
    private var soon: [@MainActor () -> Void] = []
    private var last: Double?, clock = 0.0, lived = 0.0
    private var pose = Wire.Pose(a: 0, b: 0, g: 0), posedAt = 0.0, seen = Wire.Pose(a: 0, b: 0, g: 0)
    /// The match for which the computer has got ready, and the last one whose end he has seen.
    private var cookedFor = 0, sawEndOf = 0
    /// The computer thinks 50 times a second, no matter how fast the screen is.
    private static let beat = 0.02

    /// `step` = how far this face had come when it was played last, `chef` = number of the cook the computer plays.
    public init(skill: Skill, step: Int = 0, chef: Int, seed: UInt32, rules: Rules = .standard) {
        self.skill = skill; self.step = step; self.chef = chef
        referee = PracticeReferee(seed: seed, rules: rules); cook = ComputerCook(.practice(skill, step: step), seat: 1, seed: seed ^ 0x5EA_D06, rules: rules)
        manners = ComputerManners(seed: seed ^ 0xB0A_7)
    }

    // MARK: Network

    public func post(_ url: String, token: String, answer: @escaping @MainActor (Int, String) -> Void) {
        soon.append { answer(201, #"{"code":"\#(PracticeReferee.code)"}"#) }
    }
    public func connect(_ url: String, token: String, event: @escaping @MainActor (LineEvent) -> Void) -> any Line {
        func value(_ key: String) -> Int { url.split(whereSeparator: { "?&".contains($0) }).first { $0.hasPrefix(key + "=") }.flatMap { Int($0.dropFirst(key.count + 1)) } ?? 0 }
        let me = value("ch")
        soon.append { [weak self] in
            guard let self else { return }
            hear = event; event(.open)
            if referee.seats[1] == nil { referee.enter(1, chef: chef); referee.hear(.ready(match: 0, on: true), from: 1) }
            referee.enter(0, chef: me); deliver()
        }
        return PracticeLine(self)
    }
    fileprivate func receive(_ text: String) {
        guard hear != nil, let u = Wire.Up(text) else { return }
        referee.hear(u, from: 0); deliver()
        if u == .bye { stop() }
    }
    /// Ends everything, for example because the friend has arrived. The room client stays away afterwards.
    public func stop() { let h = hear; hear = nil; soon = []; h?(.closed(status: 0, code: Wire.Close.replaced)) }
    fileprivate func hangUp() { hear = nil; soon = [] }

    // MARK: Time

    /// Moves the referee and the computer on. Same clock as `RoomClient.tick`, in seconds.
    public func tick(_ now: Double) {
        clock += max(0, now - (last ?? now)); last = now
        let jobs = soon; soon = []; jobs.forEach { $0() }
        while clock - lived >= Self.beat {
            lived += Self.beat
            referee.advance(to: Int(lived * 1000)); deliver(); live()
        }
        referee.advance(to: Int(clock * 1000)); deliver()
    }
    private func live() {
        guard let g = referee.game else { return }
        guard let t = referee.matchTime else { return say(manners.speaks(referee.now)) }
        if t >= 0 { say(cook.live(until: Double(t) / 1000, g, other: seen)); show() }
    }
    private func say(_ all: [Wire.Up]) { for u in all { referee.hear(u, from: 1); deliver() } }
    /// Tells what his kitchen looks like, at most four times a second like a real phone.
    private func show() {
        let k = cook.kitchen, p = Wire.Pose(a: cook.act.rawValue, b: min(15, k.layers.count), g: k.spots.count { $0 != nil })
        guard p != pose, lived - posedAt >= 0.25 else { return }
        pose = p; posedAt = lived; referee.hear(.pose(c: 0, act: p.a, layers: p.b, patties: p.g), from: 1); deliver()
    }
    /// Carries the referee's messages to both players.
    private func deliver() {
        let mail = referee.mail; referee.mail = []
        for m in mail {
            if m.to != 1 { hear?(.text(m.message.text)) }
            guard m.to != 0 else { continue }
            if case .pose(let p) = m.message { seen = p }
            if case .tease(let k) = m.message { manners.isTeased(k, now: referee.now) }
            guard case .room(let r) = m.message else { continue }
            manners.sees(r); guard let g = r.g else { continue }
            if r.ph == .play, r.now < g.at, r.m != cookedFor { cookedFor = r.m; cook.prepare(match: r.m, g, ducks: r.seats[1]?.aid ?? 0) }
            if let end = g.res, r.m != sawEndOf { sawEndOf = r.m; grow(winner: end.w) }
        }
    }
    private func grow(winner: Int) {
        guard winner >= 0 else { return isOutgrown = false }
        isOutgrown = winner == 0 && step == Skill.steps - 1
        step = skill.step(from: step, hasWon: winner == 0); cook.skill = .practice(skill, step: step)
    }
}
private final class PracticeLine: Line {
    private weak var network: PracticeNetwork?
    init(_ n: PracticeNetwork) { network = n }
    func send(_ text: String) { network?.receive(text) }
    func close() { network?.hangUp() }
}
