/// Finds out what time it is in the room. Every answer to a ping is a measurement: the faster it came, the more exact it is.
/// All values in milliseconds.
struct RoomClock {
    private var samples: [(trip: Double, offset: Double)] = []
    /// What the measurements say, and what is used: the second follows the first without jumps while a match runs.
    private var goal: Double?, used: Double?

    /// Typical time there and back.
    var trip: Double? { samples.isEmpty ? nil : Self.median(samples.suffix(5).map(\.trip)) }
    /// The room's time at `mine`, nil before the first word from the room.
    func room(at mine: Double) -> Double? { used.map { mine + $0 } }

    /// A new line: old measurements say nothing about it. The old offset stays in use until there are better ones.
    mutating func restart() { samples = [] }
    /// The room has mentioned its time in passing. Good enough as long as nothing better is known, and better than an old offset from before the phone slept.
    mutating func hint(_ room: Double, at mine: Double) {
        if let u = used, !samples.isEmpty || abs(room - mine - u) < 1000 { return }
        used = room - mine; goal = nil
    }
    mutating func measure(sent: Double, room: Double, received: Double) {
        let trip = received - sent
        guard trip >= 0 else { return }
        samples.append((trip, room - (sent + received) / 2)); if samples.count > 16 { samples.removeFirst() }
        let best = samples.sorted { $0.trip < $1.trip }.prefix(max(1, min(5, samples.count / 2)))
        goal = Self.median(best.map(\.offset))
    }
    /// Moves on by `dt` ms. During a match the clock runs at most a tenth faster or slower to catch up; big errors are corrected at once.
    mutating func step(_ dt: Double, smooth: Bool) {
        guard let goal else { return }
        guard smooth, let u = used, abs(goal - u) < 400 else { used = goal; return }
        used = u + max(-dt / 10, min(dt / 10, goal - u))
    }
    private static func median(_ v: [Double]) -> Double { let s = v.sorted(), m = s.count / 2; return s.count % 2 == 1 ? s[m] : (s[m - 1] + s[m]) / 2 }
}
