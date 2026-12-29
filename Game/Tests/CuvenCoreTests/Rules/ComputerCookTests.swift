import Testing
@testable import CuvenCore

/// The computer as a cook: it treats its board and the last seconds like a player on the glass.
@Suite struct ComputerCookTests {
    /// A whole match in which nobody else cooks. Returns the bells of the computer, `done` = where it said that it had finished.
    private func match(seed: UInt32) -> (serves: [(order: Int, at: Int, quality: Int)], done: Int?, parked: Int, refused: [String]) {
        var f = PracticeReferee(seed: seed), cook = ComputerCook(.practice(.normal), seat: 1, seed: seed); for s in 0 ... 1 { f.enter(s, chef: 1) }
        for s in 0 ... 1 { f.hear(.ready(match: 0, on: true), from: s) }
        guard let g = f.game else { return ([], nil, 0, []) }
        cook.prepare(match: 1, g); f.go(to: 0)
        var serves: [(order: Int, at: Int, quality: Int)] = [], done: Int?, parked = 0
        for i in 0 ... g.dur / 50 + 2 {
            f.go(to: i * 50); f.game?.tide = 0                                 // nobody drowns before the last bell
            guard let now = f.game else { break }
            for u in cook.live(until: Double(i) * 0.05, now, other: Wire.Pose()) {
                if case .serve(_, _, let o, let q, let at) = u { serves.append((o, at, q)) }
                if case .done = u { done = serves.count }
                f.hear(u, from: 1)
            }
            if cook.kitchen.parked != nil { parked += 1 }
        }
        return (serves, done, parked, f.refusals)
    }
    @Test(arguments: 1 ... 8 as ClosedRange<UInt32>) func theGoldenOrderComesFirstAndNothingIsLost(seed: UInt32) {
        let m = match(seed: seed), i = m.serves.firstIndex { $0.order == Referee.golden }
        #expect(m.refused.isEmpty && m.parked > 0 && m.serves.filter { $0.order != Referee.golden }.map(\.order) == Array(0 ..< m.serves.count - 1))
        #expect(i.map { m.serves.count > $0 + 1 } ?? false)                    // he goes on with what he has set aside
    }
    @Test func whatLiesOnItsBoardAtTheLastBellIsServed() {
        let all = (1 ... 8 as ClosedRange<UInt32>).map(match); #expect(all.allSatisfy { $0.done == $0.serves.count && $0.serves.allSatisfy { $0.at <= 180_000 } })
        #expect(2 ... 7 ~= all.count { $0.serves.last?.at == 180_000 })            // often something lies there, but not always
    }
}
