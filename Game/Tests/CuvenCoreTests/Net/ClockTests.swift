import Testing
@testable import CuvenCore

/// The clock of the room as a phone sees it. All values in milliseconds; the room's clock is 1 000 000 ahead of the phone's one here.
@Suite struct ClockTests {
    static let ahead = 1_000_000.0
    /// One ping: `up` and `down` = how long it took in each direction.
    static func ping(_ c: inout RoomClock, at t: Double, up: Double, down: Double, ahead: Double = ahead) { c.measure(sent: t, room: (t + up + ahead).rounded(), received: t + up + down) }

    @Test func knowsNothingBeforeTheFirstWord() {
        var c = RoomClock(); #expect(c.room(at: 5) == nil && c.trip == nil)
        c.step(16, smooth: false); #expect(c.room(at: 5) == nil)
        c.hint(1_000_040, at: 100, wait: 200); #expect(c.room(at: 100) == 1_000_040)
        Self.ping(&c, at: 100, up: 150, down: 150); c.step(16, smooth: true); #expect(abs(c.room(at: 100)! - 1_000_100) <= 1)      // the first measurement counts at once, also in a match
    }
    /// A mobile line with a long tail: the best answers count, so the error stays far below the jitter.
    @Test(arguments: [(20.0, 5.0), (75, 60), (150, 300)]) func isExactOnAJerkyLine(delay: Double, jitter: Double) {
        var dice = Dice(seed: 11), worst = 0.0
        for _ in 0 ..< 40 {
            var c = RoomClock(), t = 0.0
            for i in 0 ..< 30 {
                Self.ping(&c, at: t, up: delay + jitter * dice.unit() * dice.unit(), down: delay + jitter * dice.unit() * dice.unit())
                t += i < 5 ? 120 : 1000; c.step(i < 5 ? 120 : 1000, smooth: false)
            }
            worst = max(worst, abs(c.room(at: t)! - t - Self.ahead))
        }
        #expect(worst < 2 + jitter * 0.2)
    }
    /// During a match nothing jumps: it catches up by a tenth at most. A big error is put right at once, and so is every error outside a match.
    @Test func catchesUpSmoothly() {
        var c = RoomClock(); Self.ping(&c, at: 0, up: 20, down: 20); c.step(16, smooth: false)
        c.restart(); for i in 1 ..< 7 { Self.ping(&c, at: Double(i), up: 20, down: 20, ahead: Self.ahead + 100) }
        var before = c.room(at: 0)! - 0, steps = 0
        while abs(before - Self.ahead - 100) > 1, steps < 200 { c.step(16, smooth: true); let now = c.room(at: 0)!; #expect(now >= before && now - before <= 1.7); before = now; steps += 1 }
        #expect(steps > 55 && steps < 80)
        for i in 10 ..< 26 { Self.ping(&c, at: Double(i), up: 20, down: 20, ahead: Self.ahead + 2000) }
        c.step(16, smooth: true); #expect(abs(c.room(at: 0)! - Self.ahead - 2000) <= 1)
    }
    /// A new line begins without measurements, but the old time stays good until there are better ones. After a long sleep the room's word counts at once.
    @Test func newLine() {
        var c = RoomClock(); Self.ping(&c, at: 0, up: 20, down: 20); c.step(16, smooth: false); c.restart()
        #expect(c.trip == nil && abs(c.room(at: 0)! - Self.ahead) <= 1)
        for late in [80.0, 1900] { c.hint(Self.ahead - late, at: 0, wait: 2000); #expect(abs(c.room(at: 0)! - Self.ahead) <= 1) }      // the word was on its way for so long: nothing new
        c.hint(Self.ahead + 600_000, at: 0, wait: 200); #expect(c.room(at: 0) == Self.ahead + 600_000)                                   // the phone has slept
        c.hint(12, at: 0, wait: 200); #expect(c.room(at: 0) == 12)                                                                       // the room has started anew
    }
    /// The first answers on a new line were stuck in the tunnel, one behind the other. The old time was right, and it does not move.
    @Test(arguments: [true, false]) func lateAnswers(isUp: Bool) {
        var c = RoomClock(), worst = 0.0; for i in 0 ..< 6 { Self.ping(&c, at: Double(i), up: 20, down: 20) }; c.step(16, smooth: true); c.restart()
        for i in 0 ..< 5 { let late = 1200 - 120 * Double(i); Self.ping(&c, at: 100 + 120 * Double(i), up: isUp ? late : 20, down: isUp ? 20 : late) }
        for i in 0 ..< 300 { if i % 60 == 30 { Self.ping(&c, at: 1300 + 16 * Double(i), up: 20, down: 20) }; c.step(16, smooth: true); worst = max(worst, abs(c.room(at: 0)! - Self.ahead)) }
        #expect(worst < 10)
    }
    /// The same after five seconds of sleep: now the late answers prove that the old time is wrong, and the first good one puts it right.
    @Test func lateAnswersAfterSleep() {
        var c = RoomClock(); for i in 0 ..< 6 { Self.ping(&c, at: Double(i), up: 20, down: 20) }; c.step(16, smooth: true); c.restart()
        for i in 0 ..< 5 { Self.ping(&c, at: 100 + 120 * Double(i), up: 1200 - 120 * Double(i), down: 20, ahead: Self.ahead + 5000) }
        c.step(16, smooth: true); #expect(abs(c.room(at: 0)! - Self.ahead - 5000) < 700)
        for i in 0 ..< 2 { Self.ping(&c, at: 1300 + Double(i), up: 20, down: 20, ahead: Self.ahead + 5000) }; for _ in 0 ..< 260 { c.step(16, smooth: true) }
        #expect(abs(c.room(at: 0)! - Self.ahead - 5000) <= 1)
    }
    @Test func onlyTheFirstAnswerCounts() {
        var c = RoomClock(); c.measure(sent: 500, room: 1, received: 400); #expect(c.trip == nil)                                        // an answer from the future
        c.measure(sent: 500, room: 900, received: 540); c.measure(sent: 500, room: 1500, received: 2000); #expect(c.trip == 40)
    }
}
