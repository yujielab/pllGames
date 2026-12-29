import Testing
@testable import CuvenCore

/// Orders, water and floats. `rules/vectors.json` compares the same functions with the server's; here is what they have to mean.
@Suite struct RefereeTests {
    private let r = Rules.standard

    // MARK: Dealing

    @Test func diceAreFair() {
        var d = Dice(seed: 5), n = [Int](repeating: 0, count: 9)
        for _ in 0 ..< 90_000 { n[d.pick(9)] += 1 }
        #expect(n.allSatisfy { abs($0 - 10_000) < 500 })
        #expect((0 ..< 1000).allSatisfy { _ in 0 ..< 1 ~= d.unit() })
    }
    @Test func everyOrderCanBeCooked() {
        var kinds = Set<Food>(), firsts = Set<Food>()
        for seed in 1 ... 300 as ClosedRange<UInt32> {
            var d = Dice(seed: seed); let list = Referee.orders(&d, r)
            #expect(list.count == r.orders.count)
            for (i, o) in list.enumerated() {
                #expect(o.size == (i < 11 ? r.orders.sizes[i] : r.orders.sizes[3 + (i - 11) % 8]))
                #expect((o.layers.last == .patty) == (i < r.orders.beefLast) && o.patties == (o.size >= r.orders.twoPattiesFrom ? 2 : 1))
                #expect(o.layers.count(where: \.isSauce) <= 1)
                let rest = o.layers.filter { $0 != .patty }; #expect(Set(rest).count == rest.count)
                #expect(zip(o.layers, o.layers.dropFirst()).allSatisfy { $0 != .patty || $1 != .patty })      // two patties never lie on each other
                if r.orders.beefLast ..< r.orders.beefSecond ~= i { #expect(o.layers[1] == .patty) }
                kinds.formUnion(o.layers); firsts.insert(o.layers[0])
            }
        }
        #expect(kinds.count == Food.allCases.count && firsts.count == Food.allCases.count)
    }
    @Test func noTwoMatchesAreTheSame() {
        let lists = Set((1 ... 200 as ClosedRange<UInt32>).map { s in var d = Dice(seed: s); return Referee.orders(&d, r).prefix(5).map(\.text).joined(separator: " ") })
        let decks = Set((1 ... 200 as ClosedRange<UInt32>).map { s in var d = Dice(seed: s); return Referee.deck(&d, r).prefix(4).map(\.rawValue) })
        #expect(lists.count == 200 && decks.count == 24)
    }
    @Test func theGoldenOrderIsABigOne() {
        var d = Dice(seed: 3)
        for _ in 0 ..< 200 { let o = Referee.goldenOrder(&d, r); #expect(o.size == r.golden.size && o.layers.count { $0 == .patty } == r.golden.patties && o.layers.last != .patty) }
    }
    @Test func everyKindOfPrankComesBeforeAnyComesAgain() {
        var d = Dice(seed: 9)
        for _ in 0 ..< 100 { let k = Referee.deck(&d, r); for i in stride(from: 0, to: k.count, by: 4) { #expect(Set(k[i ..< i + 4]).count == 4) } }
    }
    @Test func bothGetTheSamePranksButNeverAtTheSameTime() {
        var d = Dice(seed: 12); let deck = Referee.deck(&d, r), host = (0 ..< 48).map { Referee.dealt(deck, $0, seat: 0) }, guest = (0 ..< 48).map { Referee.dealt(deck, $0, seat: 1) }
        #expect(host == deck + deck && zip(host, guest).allSatisfy { $0 != $1 })
        for i in stride(from: 0, to: 48, by: 4) { #expect(Set(host[i ..< i + 4]) == Set(guest[i ..< i + 4]) && Set(host[i ... i + 1]).isDisjoint(with: guest[i ... i + 1])) }
    }
    @Test func ticketsAreShortInTheHighTide() {
        var d = Dice(seed: 4)
        for o in (0 ..< 50).flatMap({ _ in Referee.orders(&d, r) }) {
            #expect(Referee.ticket(o, begunAt: r.match.highTide - 1, r) == o)
            let t = Referee.ticket(o, begunAt: r.match.highTide, r)
            #expect(t.size == min(o.size, r.orders.rushSize) && t.patties == 1 && (t == o || t.layers.last != .patty))
            #expect(t.layers.filter { $0 != .patty } == Array(o.layers.filter { $0 != .patty }.prefix(t.size - 1)))
        }
    }

    // MARK: Water

    @Test func oneBiteToGo() {
        var g = Wire.Game(at: 0, dur: r.match.length, high: r.match.highTide, orders: ["LTBO", "BL"], gold: Wire.Gold(at: 90_000, o: "LBTB", w: -1), tide: 700,
                          serves: [0, 0], best: [0, 0], landed: [0, 0], next: [0, 0], hand: [[1, 2], [3, 4]], fill: [[0, 0], [0, 0]], air: [], res: nil)
        func goes(_ seat: Int, _ t: Int) -> Bool { Referee.isOneBiteToGo(for: seat, g, at: t, r) }
        #expect(!goes(0, 80_000) && goes(0, 95_000) && goes(0, 160_000) && !goes(1, 160_000))                                                             // the golden one and the high tide push further
        g.gold.w = 1; #expect(!goes(0, 95_000)); g.tide = -760; #expect(goes(1, 95_000) && !goes(0, 95_000) && !goes(1, r.match.knockoutFrom - 1) && !goes(1, g.dur))
        g.next[1] = 1; #expect(!goes(1, 95_000))                                                                                                      // his next one is small
    }
    @Test func gradesAreWhatTheyLookLike() {
        #expect([100, 95, 94, 75, 74, 50, 49, 0].map { Referee.grade($0, r) } == [.superb, .superb, .good, .good, .fair, .fair, .oops, .oops])
    }
    @Test func betterAndBiggerBurgersPushMore() {
        func push(_ size: Int, _ q: Int, lead: Int = 0, high: Bool = false, gold: Bool = false) -> Int { Referee.push(size: size, quality: q, lead: lead, highTide: high, golden: gold, r) }
        #expect(push(3, 80) == 153 && push(4, 80) == 204 && push(3, 95) == 234 && push(3, 60) == 72 && push(3, 40) == 0)
        #expect(push(3, 80, high: true) == 306 && push(3, 80, gold: true) == 383 && push(3, 80, high: true, gold: true) == 383)          // the bonus counts once
        #expect(push(4, 100, gold: true) == 780 && push(4, 100, lead: -1000, gold: true) == r.push.goldenMost)
        #expect(push(3, 80, lead: 1000) == 115 && push(3, 80, lead: -1000) == 191 && push(3, 80, lead: 5000) == 115)
        #expect(push(6, 100, lead: -1000, high: true) == r.push.most)                                                                    // no burger decides a match alone
        for lead in stride(from: -1000, through: 1000, by: 50) { for q in 0 ... 100 { #expect(push(6, q, lead: lead) >= push(5, q, lead: lead) && 0 ... r.push.most ~= push(6, q, lead: lead)) } }
    }
    @Test func nobodyGoesUnderInTheFirstPart() {
        #expect(Referee.tide(900, seat: 0, push: 300, at: 74_999, r) == 950 && Referee.tide(-900, seat: 1, push: 300, at: 10_000, r) == -950)
        #expect(Referee.tide(900, seat: 0, push: 300, at: 75_000, r) == 1200)
        #expect(Referee.tide(1200, seat: 1, push: 300, at: 75_100, r) == 900)  // both bells at the same moment: both count
    }

    // MARK: Floats and pranks

    @Test func burgersFillTheFloats() {
        #expect(Referee.earn([50, 0], percent: 40) == [90, 0] && Referee.earn([90, 0], percent: 40) == [100, 30])
        #expect(Referee.earn([100, 30], percent: 40) == [100, 70] && Referee.earn([0, 70], percent: 40) == [10, 100])
        #expect(Referee.earn([100, 100], percent: 40) == [100, 100])
        for a in stride(from: 0, through: 100, by: 10) { for b in stride(from: 0, through: 100, by: 10) { for p in [0, 20, 30, 40] {
            let f = Referee.earn([a, b], percent: p); #expect(f.allSatisfy { 0 ... 100 ~= $0 } && f[0] >= a && f[1] >= b && f[0] + f[1] == min(200, a + b + p))
        } } }
    }
    @Test func pranksKeepTheirDistanceAndStopBeforeTheEnd() {
        #expect(Referee.impact(at: 20_000, last: nil, r) == 21_800 && Referee.impact(at: 20_000, last: 21_000, r) == 27_000)
        let end = r.match.length - r.pranks.last
        #expect(Referee.impact(at: end - 1800, last: nil, r) == end && Referee.impact(at: end - 1799, last: nil, r) == nil)
        #expect(Referee.impact(at: end - 5000, last: end - 5000, r) == nil)
        #expect(Referee.impact(at: 20_000, last: 15_000, leg: 2, r) == 20_000 + Referee.flight(leg: 2, r) && Referee.impact(at: 20_000, last: 21_000, leg: 2, r) == 23_500)                  // a fish that comes back waits only a moment
    }

    // MARK: Numbers

    @Test func ducksMakeTheKitchenEasier() {
        #expect(r.with(ducks: 0) == r)
        for n in 1 ... 3 {
            let less = r.with(ducks: n - 1), more = r.with(ducks: n)
            #expect(more.griddle.perfect > less.griddle.perfect && more.griddle.perfect < more.griddle.good && more.crane.reach < less.crane.reach)
            #expect(more.push == r.push && more.match == r.match && more.orders == r.orders && more.golden == r.golden && more.quality == r.quality && more.pranks == r.pranks)
        }
        #expect(r.with(ducks: 9) == r.with(ducks: 3) && r.with(ducks: -1) == r)       // whatever the other phone says
        var k = Kitchen(rules: r.with(ducks: 3)); k.begin(Order("LBk")!); k.hold(.lettuce); k.step(0.4); k.release(.lettuce); k.step(0.3)
        #expect(k.layers.first?.offset == 0)                                   // no swing at all
    }
    @Test func ducksMoveTheWater() {
        func push(_ mine: Int, _ his: Int) -> Int { Referee.push(size: 4, quality: 80, lead: 0, highTide: false, golden: false, ducks: [mine, his], r) }
        #expect(push(0, 0) == Referee.push(size: 4, quality: 80, lead: 0, highTide: false, golden: false, r))
        for n in 1 ... 3 { #expect(push(n, 0) > push(n - 1, 0) && push(0, n) < push(0, n - 1) && Referee.fill(80, ducks: n, r) >= Referee.fill(80, ducks: n - 1, r)) }
        #expect(push(5, -2) == push(3, 0) && Referee.fill(80, ducks: 1, r) > Referee.fill(80, r) && Referee.fill(20, ducks: 3, r) == 0)
    }
    @Test func twoPranksMeetInTheAir() {
        let f = Wire.Flight(p: 4, k: 1, from: 1, hit: 31_800, leg: 0), back = Wire.Flight(p: 5, k: 4, from: 1, hit: 31_800, leg: 1)
        #expect(Referee.crash(at: 30_000, [f], seat: 0, r) == f && Referee.crash(at: 31_200, [f], seat: 0, r) == f)
        #expect(Referee.crash(at: 29_999, [f], seat: 0, r) == nil)             // still waiting for its turn
        #expect(Referee.crash(at: 31_201, [f], seat: 0, r) == nil)             // too near
        #expect(Referee.crash(at: 31_000, [f], seat: 1, r) == nil && Referee.crash(at: 31_000, [back], seat: 0, r) == nil)
    }
}
