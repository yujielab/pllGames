import Testing
@testable import CuvenCore

/// Only some of the room's messages arrive, now and then a complete state in between. The events that are worked out from the difference
/// have to add up to exactly the same as if everything had been heard.
@MainActor @Suite struct ChangesTests {
    @Test(arguments: 1 ... 40) func whateverIsMissed(seed: Int) {
        var referee = PracticeReferee(seed: UInt32(seed), rules: LineTests.rules), dice = Dice(seed: UInt32(seed) &* 77), events: [RoomClient.Event] = []
        referee.enter(0, chef: 0, aid: false); referee.enter(1, chef: 1, aid: false)
        referee.hear(.ready(match: 0, on: true), from: 0); referee.hear(.ready(match: 0, on: true), from: 1)
        var known = referee.room(for: 0), n = [0, 0], first = known.g!, heardAll = 0
        let start = referee.now + 4450
        for step in 1 ... 300 {
            referee.advance(to: start + step * 200)
            for s in 0 ... 1 {
                guard let g = referee.game, g.res == nil else { break }
                func say(_ u: Wire.Up) { n[s] += 1; referee.hear(u, from: s) }
                if dice.pick(5) == 0 { let t = referee.matchTime ?? 0, isGold = t > g.gold.at && g.gold.w == -1 && dice.pick(4) == 0; say(.serve(n: n[s] + 1, match: 1, order: isGold ? Referee.golden : g.next[s], quality: 40 + dice.pick(61), at: t)) }
                if let i = g.fill[s].firstIndex(of: 100), dice.pick(6) == 0 { say(.prank(n: n[s] + 1, match: 1, token: i)) }
                if let f = g.air.first(where: { $0.from != s && $0.hit < referee.matchTime ?? 0 }), dice.pick(3) == 0 { say(.parry(n: n[s] + 1, match: 1, prank: f.p, countered: dice.pick(2) == 0)) }
            }
            referee.mail = []; heardAll += 1
            guard dice.pick(12) == 0 || step == 300 else { continue }                                        // the phone hears only this state
            let new = referee.room(for: 0); events += Changes.between(known, new); known = new
        }
        let last = known.g!; first.tide = 0
        let tides = events.compactMap { if case .tide(let t) = $0 { t } else { nil } }, outs = events.compactMap { if case .answered(let o, _) = $0 { o } else { nil } }
        #expect((0 ... 1).map { s in tides.count { $0.seat == s } } == last.serves && tides.last?.tide == last.tide && tides.last?.fill == last.fill)
        #expect(tides.count { $0.gold == 1 } == (last.gold.w == -1 ? 0 : 1) && tides.allSatisfy { $0.push >= 0 && (0 ... 100).contains($0.q) })
        var water = 0; for t in tides { #expect(abs(t.tide - water) == t.push); water = t.tide }
        #expect(outs.count { $0.r == 0 } == last.landed[0] + last.landed[1] && (outs.isEmpty || outs.last?.landed == last.landed))
        let pranks = events.compactMap { if case .prank(let f) = $0 { f.p } else { nil } }; #expect(Set(pranks).count == pranks.count)
        #expect(events.count { if case .ended = $0 { true } else { false } } == (last.res == nil ? 0 : 1) && last.serves[0] > 10)
    }
    /// The room has lost its memory in the middle of a match: this match ends without a winner, and a new one is a new one.
    @Test func aRoomThatHasForgotten() {
        var referee = PracticeReferee(seed: 4); referee.enter(0, chef: 0, aid: false); referee.enter(1, chef: 1, aid: false); let empty = referee.room(for: 0)
        for s in 0 ... 1 { referee.hear(.ready(match: 0, on: true), from: s) }
        let playing = referee.room(for: 0); var other = playing; other.m = 9
        #expect(Changes.between(nil, playing) == [.starting(match: 1)] && Changes.between(empty, playing) == [.starting(match: 1)] && Changes.between(playing, playing).isEmpty)
        guard case .ended(let r) = Changes.between(playing, empty).first else { Issue.record("no end"); return }
        #expect(r.w == -1 && r.why == .away && r.gone == nil)
        #expect(Changes.between(playing, other).count == 2 && Changes.between(playing, other).last == .starting(match: 9))
    }
}
