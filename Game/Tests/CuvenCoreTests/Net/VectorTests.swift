import Foundation
import Testing
@testable import CuvenCore

/// `rules/vectors.json` is written by the server's code. The same numbers have to come out here, one by one.
@Suite struct VectorTests {
    struct Roll: Decodable { var seed: UInt32, rolls: [UInt32], picks: [Int] }
    struct Deal: Decodable { var seed: UInt32, orders, golden: String, call: Int, deck: String }
    struct Match: Decodable { var events: [[Int]], end: [Json], sum: [Int], fell: Int, head: Wire.Head?, ducks: [Int] }
    struct Night: Decodable {
        struct Step: Decodable { var `in`: [Json], ducks: [Int], offer: String, wins, row, pond: [Int], pile: String }
        var seed: UInt32, newcomer: Int, steps: [Step]
    }
    struct Vectors: Decodable { var dice: [Roll], deals: [Deal], sizes, tickets: [[Json]], grades, push, tide, earn, flight, impact, crash: [[Int]], stories: [Match], evenings: [Night] }
    let v: Vectors
    init() throws { v = try JSONDecoder().decode(Vectors.self, from: Json.file("vectors.json")) }

    @Test func diceAndDeals() {
        for x in v.dice {
            var d = Dice(seed: x.seed)
            #expect((0 ..< 4).map { _ in d.roll() } == x.rolls); #expect(d.pick(100) == x.picks[0] && d.pick(7) == x.picks[1])
        }
        for x in v.deals {
            var d = Dice(seed: x.seed)
            #expect(Referee.orders(&d).map(\.text).joined(separator: " ") == x.orders); #expect(Referee.goldenOrder(&d).text == x.golden)
            #expect(d.pick(1000) == x.call); #expect(Referee.deck(&d).map { String($0.rawValue + 1) }.joined() == x.deck)
        }
    }
    @Test func orders() throws {
        for x in v.sizes {
            let n = x[0].int, p = x[1].int, second = x[2].int; var d = Dice(seed: UInt32(n * 100 + p * 10 + second))
            #expect(Int(d.roll() % 1000) == x[3].int)
            #expect((0 ..< 12).map { _ in Referee.order(size: n, patties: p, beefSecond: second == 1, &d, .standard).text }.joined(separator: " ") == x[4].string)
        }
        for x in v.tickets { #expect(Referee.ticket(try #require(Order(x[0].string)), begunAt: x[1].int).text == x[2].string, "\(x)") }
    }
    @Test func waterAndFloats() {
        for x in v.grades { #expect(Referee.grade(x[0]).rawValue == x[1] && (0 ... 3).map { Referee.fill(x[0], ducks: $0) } == Array(x[2 ... 5]), "\(x)") }
        for x in v.push { #expect(Referee.push(size: x[0], quality: x[1], lead: x[2], highTide: x[3] == 1, golden: x[4] == 1, ducks: Array(x[5 ... 6])) == x[7], "\(x)") }
        for x in v.tide { #expect(Referee.tide(x[0], seat: x[1], push: x[2], at: x[3]) == x[4], "\(x)") }
        for x in v.earn { #expect(Referee.earn([x[0], x[1]], percent: x[2]) == Array(x[3 ... 4]), "\(x)") }
    }
    @Test func pranks() {
        for x in v.flight { #expect(Referee.flight(leg: x[0]) == x[1], "\(x)") }
        for x in v.impact { #expect(Referee.impact(at: x[0], last: x[1] < 0 ? nil : x[1], leg: x[2]) ?? -1 == x[3], "\(x)") }
        for x in v.crash { #expect((Referee.crash(at: x[0], [Wire.Flight(p: 1, k: 1, from: 1, hit: x[1], leg: x[2])], seat: 0) != nil) == (x[3] == 1), "\(x)") }
    }
    @Test func headlines() {
        for (i, x) in v.stories.enumerated() {
            var s = Story()
            for e in x.events {
                switch e[0] {
                case 0: s.burger(e[1], quality: e[2], at: e[3], before: e[4], after: e[5], gold: e[6])
                case 1: s.thrown(leg: e[1])
                default: s.over(e[1], victim: e[2], e[3])
                }
            }
            let w = x.end[0].int, length = x.end[5].int; guard let why = Wire.Why(rawValue: x.end[1].string) else { Issue.record("\(x.end)"); continue }
            #expect(s.sum == x.sum && s.fell ?? -1 == x.fell, "\(i)")
            #expect(s.head(winner: w, why, tide: x.end[2].int, serves: [x.end[3].int, x.end[4].int], length: length) == x.head, "\(i): \(x.end)")
            if w >= 0 { #expect([1, 2].map { s.ducks(for: 1 - w, why, row: $0, length: length) } == x.ducks, "\(i)") }
        }
        #expect(Set(v.stories.compactMap { $0.head?.k }) == ["blitz", "comeback", "last", "rally", "crash", "golden", "streak", "gold", "nabs", "close", "total"])
    }
    /// Score, ducks and pile over seven matches of an evening.
    @Test func evenings() {
        for x in v.evenings {
            var dice = Dice(seed: x.seed), e = Evening()
            for (n, step) in x.steps.enumerated() {
                if n == x.newcomer { e.newcomer(1) }
                // Winner, reason, ducks of both, sums of their qualities, when a shop went under, what the winner chooses.
                let i = step.in; var s = Story(); guard let why = Wire.Why(rawValue: i[1].string) else { Issue.record("\(i)"); continue }
                s.burger(0, quality: i[4].int, at: 0, before: 0, after: 0, gold: 0); s.burger(1, quality: i[5].int, at: i[6].int, before: 0, after: why == .tide ? Referee.full : 0, gold: 0)
                let ducks = e.won(i[0].int, why, ducks: [i[2].int, i[3].int], s, length: 180_000, until: 1000 * n, &dice); #expect(ducks == step.ducks, "\(x.seed) \(n)")
                #expect(e.offer?.of ?? "" == step.offer && e.offer.map { $0.by == i[0].int && $0.until == 1000 * n } ?? true, "\(x.seed) \(n)")
                e.choose(i[7].int, &dice)
                #expect(e.wins == step.wins && e.row == step.row && e.pond == step.pond && e.offer == nil && e.pile.map { "\($0.seat)\($0.of)" } ?? "" == step.pile, "\(x.seed) \(n)")
            }
        }
    }
}
