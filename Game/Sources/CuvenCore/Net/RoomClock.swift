/// Finds out what time it is in the room. Every answer to a ping is a measurement: the faster it came, the more exact it is.
/// All values in milliseconds.
struct RoomClock {
    private var samples: [(trip: Double, offset: Double)] = [], latest = -Double.infinity
    /// What the measurements say, and what is used: the second follows the first without jumps while a match runs.
    private var goal: Double?, used: Double?
    /// What is used is only a hint so far, too late by the time the message was on its way. The first measurement replaces it at once.
    private var isRough = false
    /// How long an answer takes when nothing holds it up. Slowly forgets, so that it learns a new line.
    private var usual = Double.infinity

    /// Typical time there and back.
    var trip: Double? { samples.isEmpty ? nil : Self.median(samples.suffix(5).map(\.trip)) }
    /// The room's time at `mine`, nil before the first word from the room.
    func room(at mine: Double) -> Double? { used.map { mine + $0 } }

    /// A new line: old measurements say nothing about it. The old offset stays in use until there are better ones.
    mutating func restart() { samples = [] }
    /// The room has mentioned its time in passing, at most `wait` ms ago. Only used when there is nothing better: at the very beginning,
    /// or when the old offset cannot be true any more because the phone has slept or the room has started anew.
    mutating func hint(_ room: Double, at mine: Double, wait: Double) {
        let least = room - mine
        if let u = used, !samples.isEmpty || u > least - 100 && u < least + wait + 100 { return }
        used = least; goal = nil; isRough = true
    }
    /// The answer to the ping that went out at `sent`. Pings are answered in order; a second answer to the same one says nothing new.
    mutating func measure(sent: Double, room: Double, received: Double) {
        let trip = received - sent
        guard trip >= 0, sent > latest else { return }
        latest = sent; samples.append((trip, room - (sent + received) / 2)); if samples.count > 16 { samples.removeFirst() }
        usual = min(trip, usual * 1.05 + 1)
        let best = samples.sorted { $0.trip < $1.trip }.prefix(5), fast = best[0].trip, m = Self.median(best.filter { $0.trip <= fast * 1.1 + 10 }.map(\.offset))
        // Answers that were held up in a tunnel only say that the truth lies somewhere around. As long as the time in use fits into that, it stays.
        let slack = max(0, (fast - usual) / 2)
        goal = isRough ? m : used.map { max(m - slack, min(m + slack, $0)) } ?? m
    }
    /// Moves on by `dt` ms. During a match the clock runs at most a tenth faster or slower to catch up; a big error is corrected at once.
    mutating func step(_ dt: Double, smooth: Bool) {
        guard let goal else { return }
        guard smooth, !isRough, let u = used, abs(goal - u) < 400 else { used = goal; isRough = false; return }
        used = u + max(-dt / 10, min(dt / 10, goal - u))
    }
    private static func median(_ v: [Double]) -> Double { let s = v.sorted(), m = s.count / 2; return s.count % 2 == 1 ? s[m] : (s[m - 1] + s[m]) / 2 }
}
