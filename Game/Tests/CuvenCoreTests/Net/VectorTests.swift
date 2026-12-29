import Foundation
import Testing
@testable import CuvenCore

/// `rules/vectors.json` is written by the server's code. The same numbers have to come out here, one by one.
@Suite struct VectorTests {
    struct Roll: Decodable { var seed: UInt32, rolls: [UInt32], picks: [Int] }
    struct Deal: Decodable { var seed: UInt32, orders, golden: String, call: Int, deck: String, hands: [String] }
    struct Match: Decodable { var events: [[Int]], end: [Json], before, sum: [Int], fell: Int, lines: [Wire.Head], ducks: Int }
    struct Night: Decodable {
        struct Step: Decodable { var events: [[Int]], `in`: [Json], head: Wire.Head?, ducks: [Int], offer: String, wins, row, pond: [Int], first: Int, pile: String }
        var seed: UInt32, newcomer: Int, steps: [Step]
    }
    struct Vectors: Decodable { var dice: [Roll], deals: [Deal], sizes, tickets: [[Json]], grades, push, tide, floats, earn, flight, impact, crash: [[Int]], stories: [Match], evenings: [Night] }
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
            let call = d.pick(1000), deck = Referee.deck(&d)
            #expect(call == x.call && deck.map { "\($0.wire)" }.joined() == x.deck)
            #expect((0 ... 1).map { seat in (0 ..< 10).map { "\(Referee.dealt(deck, $0, seat: seat).wire)" }.joined() } == x.hands)
        }
    }
    @Test func orders() throws {
        for x in v.sizes {
            let n = x[0].int, p = x[1].int, row = x[2].int; var d = Dice(seed: UInt32(n * 100 + p * 10 + row))
            #expect(Int(d.roll() % 1000) == x[3].int)
            #expect((0 ..< 12).map { _ in Referee.order(size: n, patties: p, beefAt: row < 0 ? nil : row, &d, .standard).text }.joined(separator: " ") == x[4].string)
        }
        for x in v.tickets { #expect(Referee.ticket(try #require(Order(x[0].string)), begunAt: x[1].int).text == x[2].string, "\(x)") }
    }
    @Test func waterAndFloats() {
        for x in v.grades { #expect(Referee.grade(x[0]).rawValue == x[1] && (0 ... 3).map { Referee.fill(x[0], ducks: $0) } == Array(x[2 ... 5]), "\(x)") }
        for x in v.push { #expect(Referee.push(size: x[0], quality: x[1], lead: x[2], highTide: x[3] == 1, golden: x[4] == 1, ducks: Array(x[5 ... 6])) == x[7], "\(x)") }
        for x in v.tide { #expect(Referee.tide(x[0], seat: x[1], push: x[2], at: x[3]) == x[4], "\(x)") }
        for x in v.floats { #expect(Referee.floats(first: x[0]).flatMap(\.self) == Array(x[1 ... 4]), "\(x)") }
        for x in v.earn { #expect(Referee.earn([x[0], x[1]], percent: x[2]) == Array(x[3 ... 4]), "\(x)") }
    }
    @Test func pranks() {
        for x in v.flight { #expect(Referee.flight(leg: x[0]) == x[1], "\(x)") }
        for x in v.impact { #expect(Referee.impact(at: x[0], last: x[1] < 0 ? nil : x[1], leg: x[2]) ?? -1 == x[3], "\(x)") }
        for x in v.crash { #expect((Referee.crash(at: x[0], [Wire.Flight(p: 1, k: 1, from: 1, hit: x[1], leg: x[2])], seat: 0) != nil) == (x[3] == 1), "\(x)") }
    }
    /// Burger: 0, seat, quality, served at, tide before, tide after, its push if it won the golden order. Throw: 1, leg. Over: 2, kind, victim, r.
    func story(_ events: [[Int]]) -> Story {
        var s = Story()
        for e in events {
            switch e[0] {
            case 0: s.burger(e[1], quality: e[2], at: e[3], before: e[4], after: e[5], gold: e[6])
            case 1: s.thrown(leg: e[1])
            default: s.over(e[1], victim: e[2], e[3])
            }
        }
        return s
    }
    @Test func headlines() throws {
        for (i, x) in v.stories.enumerated() {
            let s = story(x.events), w = x.end[0].int, why = try #require(Wire.Why(rawValue: x.end[1].string))
            #expect(s.sum == x.sum && s.fell ?? -1 == x.fell, "\(i)")
            if why != .left {
                #expect(s.lines(winner: w, why, tide: x.end[2].int, serves: [x.end[3].int, x.end[4].int], length: x.end[5].int, wins: Array(x.before[0 ... 1]), row: Array(x.before[2 ... 3])) == x.lines, "\(i): \(x.end)")
            }
            if w >= 0 { #expect(s.ducks(for: 1 - w) == x.ducks, "\(i)") }
        }
        #expect(Set(v.stories.flatMap(\.lines).map(\.k)) == ["blitz", "comeback", "nabs", "crash", "last", "rally", "streak", "close", "golden", "gold", "atlast", "level", "turns", "total"])
    }
    /// Headline, score, ducks and pile over nine matches of an evening.
    @Test func evenings() throws {
        for x in v.evenings {
            var dice = Dice(seed: x.seed), e = Evening()
            for (n, step) in x.steps.enumerated() {
                if n == x.newcomer { e.newcomer(0) }
                // Winner, reason, tide, burgers of both, ducks of both, what the winner chooses.
                let i = step.in, s = story(step.events), w = i[0].int, why = try #require(Wire.Why(rawValue: i[1].string))
                #expect(e.head(s, winner: w, why, tide: i[2].int, serves: [i[3].int, i[4].int], length: 180_000) == step.head, "\(x.seed) \(n)")
                if w < 0 { e.undecided() } else { let ducks = e.won(w, why, ducks: [i[5].int, i[6].int], s, until: 1000 * n, &dice); #expect(ducks == step.ducks, "\(x.seed) \(n)") }
                #expect(e.offer?.of ?? "" == step.offer && e.offer.map { $0.by == w && $0.until == 1000 * n } ?? true, "\(x.seed) \(n)")
                e.choose(i[7].int, &dice)
                #expect(e.wins == step.wins && e.row == step.row && e.pond == step.pond && e.first == step.first, "\(x.seed) \(n)")
                #expect(e.offer == nil && e.pile.map { "\($0.seat)\($0.of)" } ?? "" == step.pile, "\(x.seed) \(n)")
            }
        }
    }
}
