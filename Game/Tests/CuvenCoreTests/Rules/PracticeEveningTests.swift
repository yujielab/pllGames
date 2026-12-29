import Testing
@testable import CuvenCore

/// What goes on from match to match: the score, the pile on the loser's head, faces, and the headline of the result.
@Suite struct PracticeEveningTests {
    /// Both want to play, nobody cooks but `winner`, and he rings once. Returns when the match is over.
    private func play(_ f: inout PracticeReferee, winner: Int?) {
        for s in 0 ... 1 { f.hear(.ready(match: f.match, on: true), from: s) }
        if let winner { f.go(to: 20_000); f.serve(winner, 0, 90, at: 20_000) }
        if let g = f.game { f.advance(to: g.at + g.dur + f.rules.match.settle) }
    }
    private func start() -> PracticeReferee { var f = PracticeReferee(seed: 21); f.enter(0, chef: 1); f.enter(1, chef: 2); return f }
    /// Lets time pass on the referee's clock.
    private func wait(_ ms: Int, _ f: inout PracticeReferee) { f.advance(to: f.now + ms) }

    @Test func theWinnerCrownsTheLoser() {
        var f = start(); play(&f, winner: 0); var r = f.room(for: 1)
        #expect(r.ph == .result && r.wins == [1, 0] && r.pile == nil && r.offer?.by == 0 && Set(r.offer?.of ?? "").count == 3 && r.offer?.until == f.now + 18_000)
        let three = (r.offer?.of ?? "???").map(String.init)
        f.hear(.hat(match: 1, 1), from: 1); f.hear(.hat(match: 0, 1), from: 0); #expect(f.room(for: 0).pile == nil)          // not his choice, not this match
        f.hear(.hat(match: 1, 1), from: 0); r = f.room(for: 1); #expect(r.pile == Wire.Pile(seat: 1, of: three[1]) && r.offer == nil)
        f.hear(.hat(match: 1, 2), from: 0); #expect(f.room(for: 1).pile == r.pile)
    }
    @Test func threeLayersMakeABurgerAndThenItStartsAgain() {
        var f = start(); play(&f, winner: 0); f.hear(.hat(match: 1, 0), from: 0); let first = f.room(for: 0).pile?.of ?? "?"
        play(&f, winner: 1); #expect(f.room(for: 0).offer?.of.contains(first) == false); f.hear(.hat(match: 2, 2), from: 1)
        let two = f.room(for: 0).pile; #expect(two?.seat == 0 && two?.of.count == 2 && two?.of.hasPrefix(first) == true)        // it moves to the head of the new loser
        play(&f, winner: nil); #expect(f.room(for: 0).pile == two && f.room(for: 0).offer == nil && f.room(for: 0).wins == [1, 1])         // a draw changes nothing
        play(&f, winner: 0); let whole = f.room(for: 0); #expect(whole.offer == nil && whole.pile == Wire.Pile(seat: 1, of: (two?.of ?? "") + "^"))
        for s in 0 ... 1 { f.hear(.ready(match: 4, on: true), from: s) }; #expect(f.room(for: 0).pile == whole.pile)            // he wears it through the whole next match
        play(&f, winner: 1); #expect(f.room(for: 0).pile == nil && f.room(for: 0).offer?.by == 1 && f.room(for: 0).wins == [2, 2])
    }
    @Test func whoeverDoesNotChooseLeavesItToTheGull() {
        var f = start(); play(&f, winner: 1); let o = f.room(for: 0).offer; wait(17_999, &f); #expect(f.room(for: 0).offer == o)
        f.mail = []; wait(1, &f); #expect(f.room(for: 0).pile?.seat == 0 && f.room(for: 0).offer == nil && f.mail.count == 2)
        play(&f, winner: 1); for s in 0 ... 1 { f.hear(.ready(match: 2, on: true), from: s) }
        #expect(f.phase == .play && f.room(for: 0).pile?.of.count == 2 && f.room(for: 0).offer == nil)                          // both want to go on before he has chosen
    }
    @Test func nobodyGetsDucksInPractice() {
        var f = start(); for _ in 0 ..< 4 { play(&f, winner: 1) }
        f.hear(.pick(chef: 3, ducks: 2), from: 0); #expect(f.seats[0]?.ch == 3 && f.seats.allSatisfy { $0?.aid == 0 && $0?.pond == 0 })
    }
    @Test func facesBetweenTheMatchesOnly() {
        var f = start(); func heard() -> [Int] { f.mail.compactMap { if case .tease(let k) = $0.message { $0.to == 1 ? k : -1 } else { nil } } }
        play(&f, winner: 0); f.mail = []
        for k in 0 ... 3 { f.hear(.tease(k), from: 0); wait(300, &f) }; #expect(heard() == [0, 2])                              // at most twice a second
        for s in 0 ... 1 { f.hear(.ready(match: 1, on: true), from: s) }; f.mail = []; f.hear(.tease(1), from: 0); #expect(heard().isEmpty)
    }
    @Test func twoWhoPokeEachOtherAtTheSameMomentBumpTheirHeads() {
        var f = start(); func heard() -> [[Int]] { defer { f.mail = [] }; return f.mail.compactMap { if case .tease(let k) = $0.message { [$0.to ?? -1, k] } else { nil } } }
        play(&f, winner: 0); f.mail = []
        f.hear(.tease(3), from: 0); wait(350, &f); f.hear(.tease(3), from: 1); #expect(heard() == [[1, 3], [-1, 4]])             // both are told
        wait(600, &f); f.hear(.tease(3), from: 1); wait(351, &f); f.hear(.tease(3), from: 0); #expect(heard() == [[0, 3], [1, 3]])
        wait(200, &f); f.hear(.tease(2), from: 1); #expect(heard() == [[0, 2]])                                                 // only two pokes do that
    }
    @Test func whoeverGivesUpStaysInTheRoom() {
        var f = start(); func begin() { for s in 0 ... 1 { f.hear(.ready(match: f.match, on: true), from: s) } }
        begin(); f.hear(.quit(n: 1, match: 1), from: 1); #expect(f.game?.res?.w == -1 && f.game?.res?.why == .away && f.game?.res?.gone == 1 && f.room(for: 0).wins == [0, 0])        // the bell has not rung yet
        begin(); f.go(to: 40_000); f.hear(.quit(n: 1, match: 2), from: 0); let r = f.room(for: 0)
        #expect(r.ph == .result && r.g?.res?.w == 1 && r.g?.res?.why == .left && r.g?.res?.gone == 0 && r.wins == [0, 1] && r.offer == nil && r.seats.allSatisfy { $0 != nil })
        begin(); f.go(to: f.rules.match.length); f.hear(.quit(n: 2, match: 3), from: 0); #expect(f.phase == .play)                              // too late: the last burgers are being counted
    }
    @Test func everyMatchHasAHeadlineUnlessSomebodyLeft() {
        var f = start(); play(&f, winner: 0); #expect(f.game?.res?.head != nil); play(&f, winner: nil); #expect(f.game?.res?.head == Wire.Head(k: "total", n: 0))
        for s in 0 ... 1 { f.hear(.ready(match: 2, on: true), from: s) }; f.go(to: 9000); f.hear(.bye, from: 1); #expect(f.game?.res?.why == .left && f.game?.res?.head == nil && f.room(for: 0).wins == [2, 0])
    }
}

/// The computer between two matches, seen from the phone.
@MainActor @Suite struct ComputerMannersTests {
    /// A phone right after a match against the computer. `isIdle` = nobody cooked on this side, so the computer has won.
    private func afterMatch(isIdle: Bool, seed: UInt32 = 7) -> PracticeTests.Phone {
        let p = PracticeTests.Phone(isIdle ? .normal : .easy, seed: seed, person: isIdle ? nil : .expert); p.start()
        while p.results.isEmpty, p.time < 200 { p.run(0.1) }
        p.events = []; return p
    }
    private func faces(_ p: PracticeTests.Phone) -> [Int] { p.events.compactMap { if case .teased(let k) = $0 { k } else { nil } } }

    @Test func itChoosesInTimeAndThenLaughs() {
        let p = afterMatch(isIdle: true); #expect(p.client.room?.offer?.by == 1 && !p.client.isMyChoice); p.run(7.9); #expect(p.client.room?.pile == nil && faces(p).isEmpty)
        p.run(2.2); #expect(p.client.room?.pile?.seat == 0 && p.client.room?.pile?.of.count == 1); p.run(1.4); #expect(faces(p) == [1]); p.run(8); #expect(faces(p) == [1, 2] || faces(p) == [1, 6])
        p.run(60); #expect(faces(p).count == 2)                                // then it waits in peace
    }
    @Test func itSticksOutItsTongueWhenItGetsSomethingOnItsHead() {
        let p = afterMatch(isIdle: false); #expect(p.client.isMyChoice); p.run(5); p.client.choose(layer: 0); p.run(1.5)
        #expect(p.client.room?.pile?.seat == 1 && faces(p) == [0]); p.run(13); #expect(faces(p) == [0, 3] || faces(p) == [0, 5])                      // it wants its revenge
    }
    @Test func itWearsAWholeBurgerAfterThreeDefeats() {
        let p = afterMatch(isIdle: false)
        for m in 1 ... 3 {
            #expect(p.client.room?.m == m && p.client.room?.wins == [m, 0]); p.run(6.6); if m == 3 { break }
            p.client.ready(true); p.run(1); p.events = []; while p.results.isEmpty, p.client.room?.isPlaying == true { p.run(0.1) }
        }
        #expect(p.client.room?.pile?.seat == 1 && p.client.room?.pile?.of.count == 3 && p.client.room?.pile?.of.last == "^" && p.client.room?.offer == nil)
    }
    @Test func itAnswersFacesButNotAlways() {
        let p = afterMatch(isIdle: true); p.run(30); p.events = []; var answers = 0
        for i in 0 ..< 40 { let before = faces(p).count; #expect(p.client.tease(i % 4)); p.run(1.6); answers += faces(p).count - before }
        #expect(20 ... 38 ~= answers)
    }
}
