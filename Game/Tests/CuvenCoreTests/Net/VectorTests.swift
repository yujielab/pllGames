import Foundation
import Testing
@testable import CuvenCore

/// `rules/vectors.json` is written by the server's code. The same numbers have to come out here, one by one.
@Suite struct VectorTests {
    struct Roll: Decodable { var seed: UInt32, rolls: [UInt32], picks: [Int] }
    struct Deal: Decodable { var seed: UInt32, orders, golden: String, call: Int, deck: String }
    struct Vectors: Decodable { var dice: [Roll], deals: [Deal], sizes, tickets: [[Json]], grades, push, tide, earn, flight, impact: [[Int]] }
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
        for x in v.grades { #expect(Referee.grade(x[0]).rawValue == x[1] && Referee.fill(x[0]) == x[2], "\(x)") }
        for x in v.push { #expect(Referee.push(size: x[0], quality: x[1], lead: x[2], highTide: x[3] == 1, golden: x[4] == 1) == x[5], "\(x)") }
        for x in v.tide { #expect(Referee.tide(x[0], seat: x[1], push: x[2], at: x[3]) == x[4], "\(x)") }
        for x in v.earn { #expect(Referee.earn([x[0], x[1]], percent: x[2]) == Array(x[3 ... 4]), "\(x)") }
    }
    @Test func pranks() {
        for x in v.flight { #expect(Referee.flight(leg: x[0]) == x[1], "\(x)") }
        for x in v.impact { #expect(Referee.impact(at: x[0], last: x[1] < 0 ? nil : x[1], leg: x[2]) ?? -1 == x[3], "\(x)") }
    }
}
