import Testing
@testable import CuvenCore

/// The referee inside the phone decides like the room on the server.
@Suite struct PracticeRefereeTests {
    private let r = Rules.standard

    /// A match that has been running for `t` ms. `matches` = which one it is.
    private func referee(at t: Int, match: Int = 1, seed: UInt32 = 5) -> PracticeReferee {
        var f = PracticeReferee(seed: seed); f.enter(0, chef: 1); f.enter(1, chef: 2)
        while f.match < match {
            if let g = f.game, f.phase == .play { f.advance(to: g.at + g.dur + r.match.settle) }
            for s in 0 ... 1 { f.hear(.ready(match: f.match, on: true), from: s) }
        }
        f.go(to: t); f.mail = []; return f
    }

    // MARK: Burgers

    @Test func aBurgerPushesTheWater() {
        var f = referee(at: 20_000); f.serve(0, 0, 95, at: 20_000)
        #expect(f.game?.tide == 234 && f.game?.serves == [1, 0] && f.game?.next == [1, 0] && f.game?.fill[0] == [90, 0])
        f.go(to: 21_000); f.serve(1, 0, 60, at: 21_000); #expect(f.game?.tide == 234 - Referee.push(size: 3, quality: 60, lead: -234, highTide: false, golden: false))
        #expect(f.refusals.isEmpty)
    }
    @Test func whatTheRefereeRefuses() {
        var f = referee(at: 20_000)
        f.serve(0, 1, 95, at: 20_000); #expect(f.refusals == ["order"])
        f.serve(0, 0, 95, at: -5); f.serve(0, Referee.golden, 95, at: 20_000); #expect(f.refusals == ["order", "fast", "order"])
        f.hear(.prank(n: 9, match: 1, token: 0), from: 0); #expect(f.refusals.last == "none")
        f.hear(.prank(n: 10, match: 1, token: 7), from: 0); f.hear(.parry(n: 11, match: 1, prank: 3, countered: true), from: 0); #expect(f.refusals.suffix(2) == ["none", "none"])
        f.hear(.done(n: 12, match: 1), from: 0); f.hear(.serve(n: 13, match: 2, order: 0, quality: 95, at: 20_000), from: 0); #expect(f.refusals.suffix(2) == ["fast", "old"])
        #expect(f.game?.tide == 0 && f.game?.serves == [0, 0])
    }
    @Test func everyActionCountsOnce() {
        var f = referee(at: 20_000)
        for _ in 0 ..< 3 { f.hear(.serve(n: 1, match: 1, order: 0, quality: 95, at: 20_000), from: 0) }
        #expect(f.game?.serves == [1, 0]); f.enter(0, chef: 1)     // comes back and repeats what was not confirmed
        #expect(f.room(for: 0).n == 1)
        f.hear(.serve(n: 1, match: 1, order: 0, quality: 95, at: 20_000), from: 0); #expect(f.game?.serves == [1, 0] && f.refusals.isEmpty)
    }
    @Test func whoeverComesBackIsStillReady() {
        var f = PracticeReferee(seed: 1); f.enter(0, chef: 1); f.hear(.ready(match: 0, on: true), from: 0); f.enter(0, chef: 1)
        #expect(f.seats[0]?.rdy == true); f.hear(.bye, from: 0); f.enter(0, chef: 3); #expect(f.seats[0]?.rdy == false && f.seats[0]?.ch == 3)
    }
    @Test func quickerThanHandsCanBeIsWorthNothing() {
        var f = referee(at: 3900); f.serve(0, 0, 100, at: 3900); #expect(f.game?.tide == 0 && f.game?.serves == [1, 0])
        f.go(to: 9000); f.serve(0, 1, 100, at: 9000); let t = f.game?.tide ?? 0; #expect(t > 0)
        f.go(to: 10_100); f.serve(0, 2, 100, at: 10_100); #expect(f.game?.tide == t)
        f.go(to: 11_400); f.serve(0, 3, 100, at: 99_999); #expect((f.game?.tide ?? 0) > t)                 // nobody rings in the future either
    }
    @Test func ordersOfTheHighTideAreShort() {
        var f = referee(at: 20_000); f.serve(0, 0, 80, at: 20_000); f.go(to: 149_000); f.serve(0, 1, 80, at: 149_000)       // begun before the high tide, a whole ticket
        f.go(to: 160_000); let before = f.game?.tide ?? 0; f.serve(0, 2, 80, at: 160_000)
        let whole = Referee.push(size: 4, quality: 80, lead: before, highTide: true, golden: false); #expect((f.game?.tide ?? 0) - before == whole)
        f.go(to: 170_000); let next = f.game?.tide ?? 0; f.serve(0, 3, 80, at: 170_000)
        #expect((f.game?.tide ?? 0) - next == Referee.push(size: 3, quality: 80, lead: next, highTide: true, golden: false))
    }

    // MARK: Golden order

    @Test func whoeverRingsFirstWinsTheGoldenOrder() {
        var f = referee(at: 100_000); f.serve(0, Referee.golden, 80, at: 99_990); f.go(to: 100_200); f.serve(1, Referee.golden, 100, at: 99_900)      // his message had the longer way
        #expect(f.game?.gold.w == 1 && f.game?.serves == [1, 1] && (f.game?.tide ?? 0) < 0)
        f.go(to: 101_000); f.serve(0, Referee.golden, 80, at: 101_000); #expect(f.refusals == ["order"])   // only once
    }
    @Test func theGoldenOrderIsDecidedAfterAMoment() {
        var f = referee(at: 100_000); f.serve(1, Referee.golden, 80, at: 100_000)
        f.go(to: 100_499); #expect(f.game?.gold.w == -1); f.go(to: 100_500); #expect(f.game?.gold.w == 1)
        f.go(to: 104_000); let t = f.game?.tide ?? 0; f.serve(0, Referee.golden, 80, at: 104_000)           // too late: a burger like any other
        #expect(f.game?.gold.w == 1 && (f.game?.tide ?? 0) - t == Referee.push(size: 4, quality: 80, lead: t, highTide: false, golden: false))
    }
    @Test func aBadBurgerDoesNotWinTheGoldenOrder() {
        var f = referee(at: 100_000); f.serve(0, Referee.golden, 74, at: 100_000); #expect(f.game?.gold.w == -1 && f.game?.serves == [1, 0])
        f.go(to: 101_000); f.serve(1, Referee.golden, 75, at: 101_000); f.go(to: 101_500); #expect(f.game?.gold.w == 1)
    }
    @Test func twoEqualGoldenBurgersGoToEachShopInTurn() {
        for (match, winner) in [(1, 0), (2, 1), (3, 0)] {                      // the same turns as on the server
            for first in 0 ... 1 { var f = referee(at: 100_000, match: match); for s in [first, 1 - first] { f.serve(s, Referee.golden, 90, at: 100_000) }; #expect(f.game?.gold.w == winner) }
        }
    }

    // MARK: Pranks

    @Test func aFullFloatFliesAndTheNextOneIsDealt() {
        var f = referee(at: 20_000); f.serve(0, 0, 95, at: 20_000); f.go(to: 30_000); f.serve(0, 1, 95, at: 30_000)
        let hand = f.game?.hand[0] ?? []; #expect(f.game?.fill[0] == [100, 30])
        f.say(.prank(n: 0, match: 1, token: 0), from: 0)
        let flight = f.game?.air.first; #expect(flight?.k == hand[0] && flight?.from == 0 && flight?.hit == 31_800 && f.game?.fill[0] == [0, 30] && f.game?.hand[0][1] == hand[1])
        f.go(to: 31_900); f.say(.parry(n: 0, match: 1, prank: flight?.p ?? 0, countered: false), from: 1)
        #expect(f.game?.landed == [1, 0] && (f.game?.air.isEmpty ?? false || flight?.k == Prank.fish.wire))
    }
    @Test func whoeverSaysNothingWasHit() {
        var f = referee(at: 20_000); f.game?.fill[0] = [100, 0]; f.game?.hand[0] = [Prank.gull.wire, Prank.ink.wire]; f.say(.prank(n: 0, match: 1, token: 0), from: 0)
        f.go(to: 20_000 + r.pranks.flight + r.pranks.answer - 1); #expect(f.game?.landed == [0, 0])
        f.go(to: 20_000 + r.pranks.flight + r.pranks.answer); #expect(f.game?.landed == [1, 0] && f.game?.air.isEmpty == true)
    }
    @Test func theFishFliesBackAndForthButNotForEver() {
        var f = referee(at: 20_000); f.game?.fill[0] = [100, 0]; f.game?.hand[0] = [Prank.fish.wire, Prank.ink.wire]; f.say(.prank(n: 0, match: 1, token: 0), from: 0)
        var legs = 0
        while let a = f.game?.air.first, legs < 20 { #expect(a.leg == legs && a.from == legs % 2); legs += 1; f.go(to: a.hit + 100); f.say(.parry(n: 0, match: 1, prank: a.p, countered: true), from: 1 - a.from) }
        #expect(legs == r.pranks.fish.legs && f.game?.landed == [0, 0])
    }
    @Test func noPrankArrivesInTheLastSeconds() {
        let end = r.match.length - r.pranks.last - r.pranks.flight
        var f = referee(at: end); f.game?.fill[0] = [100, 100]; f.say(.prank(n: 0, match: 1, token: 0), from: 0); #expect(f.refusals.isEmpty)
        f.go(to: end + 1); f.say(.prank(n: 0, match: 1, token: 1), from: 0); #expect(f.refusals == ["late"] && f.game?.fill[0][1] == 100)
    }

    @Test func aFishThatComesBackLeavesTimeToBreathe() {
        var f = referee(at: 20_000); f.game?.hand = [[4, 2], [1, 2]]; f.game?.fill = [[100, 0], [100, 0]]; let fish = { (f: PracticeReferee) in f.game?.air.first { $0.k == 4 } }
        f.say(.prank(n: 0, match: 1, token: 0), from: 0); f.go(to: 21_300); f.say(.prank(n: 0, match: 1, token: 0), from: 1); #expect(f.game?.air.map(\.hit) == [21_800, 23_100])
        f.go(to: 21_800); f.say(.parry(n: 0, match: 1, prank: fish(f)?.p ?? 0, countered: true), from: 1); #expect(fish(f)?.hit == 23_100 + r.pranks.apart)       // the gull comes first
        f.go(to: 25_600); f.say(.parry(n: 0, match: 1, prank: fish(f)?.p ?? 0, countered: true), from: 0); #expect(fish(f)?.hit == 25_600 + 1000)
        f.go(to: 26_600); f.say(.parry(n: 0, match: 1, prank: fish(f)?.p ?? 0, countered: true), from: 1); #expect(fish(f)?.hit == 26_600 + 800)                  // its own flights do not count
        #expect(f.refusals.isEmpty)
    }

    // MARK: The end

    @Test func theLastBiteCounts() {
        var f = referee(at: r.match.length); f.game?.tide = -200; f.serve(0, 0, 50, at: r.match.length); #expect(f.refusals.isEmpty && f.game?.tide == -200 + Referee.push(size: 3, quality: 50, lead: -200, highTide: true, golden: false))
        f.serve(1, 0, 50, at: r.match.length + 1); #expect(f.refusals == ["late"]); for s in 0 ... 1 { f.say(.done(n: 0, match: 1), from: s) }; #expect(f.phase == .result && f.game?.res?.why == .time)
    }
    @Test func theWaterEndsTheMatchAfterAMoment() {
        var f = referee(at: 80_000); f.game?.tide = 900; f.serve(0, 0, 95, at: 80_000); #expect(f.phase == .play && (f.game?.tide ?? 0) >= 1000)
        var saved = f; saved.go(to: 80_800); saved.serve(1, 0, 95, at: 80_050); #expect((saved.game?.tide ?? 0) < 1000)          // his bell was as early: he is still in it
        saved.go(to: 90_000); #expect(saved.phase == .play)
        f.go(to: 80_899); #expect(f.phase == .play); f.go(to: 80_900); #expect(f.phase == .result && f.game?.res?.w == 0 && f.game?.res?.why == .tide && f.game?.res?.tide == 1000)
    }
    @Test func theFinalBell() {
        var f = referee(at: r.match.length); f.game?.tide = -3; f.say(.done(n: 0, match: 1), from: 0); #expect(f.phase == .play)
        f.say(.done(n: 0, match: 1), from: 1); #expect(f.phase == .result && f.game?.res?.w == 1 && f.game?.res?.why == .time)
        var d = referee(at: r.match.length); d.go(to: r.match.length + r.match.settle - 1); #expect(d.phase == .play)
        d.go(to: r.match.length + r.match.settle); #expect(d.phase == .result && d.game?.res?.w == -1)       // nobody has done anything: a draw
    }
    @Test func whoeverLeavesHasLost() {
        var f = referee(at: 20_000); f.hear(.bye, from: 0); #expect(f.phase == .result && f.game?.res?.w == 1 && f.game?.res?.why == .left && f.game?.res?.gone == 0 && f.seats[0] == nil)
    }
}

extension PracticeReferee {
    /// Seconds count from the opening bell.
    mutating func go(to t: Int) { if let g = game { advance(to: g.at + t) } }
    /// Says it with the right number of the action.
    mutating func say(_ u: Wire.Up, from seat: Int) {
        let n = room(for: seat).n + 1
        switch u {
        case .prank(_, let m, let i): hear(.prank(n: n, match: m, token: i), from: seat)
        case .parry(_, let m, let p, let c): hear(.parry(n: n, match: m, prank: p, countered: c), from: seat)
        case .done(_, let m): hear(.done(n: n, match: m), from: seat)
        default: hear(u, from: seat)
        }
    }
    mutating func serve(_ seat: Int, _ order: Int, _ quality: Int, at: Int) { hear(.serve(n: room(for: seat).n + 1, match: match, order: order, quality: quality, at: at), from: seat) }
    var refusals: [String] { mail.compactMap { if case .ack(_, let no) = $0.message { no } else { nil } } }
}
