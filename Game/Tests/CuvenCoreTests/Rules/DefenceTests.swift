import Testing
@testable import CuvenCore

/// Counter-moves: what a finger does in time, too late, or by accident.
@Suite struct DefenceTests {
    private func prank(_ k: Prank, leg: Int = 0, ease: Int = 100, heardAt: Double = 58.2) -> Defence {
        Defence(Wire.Flight(p: 1, k: k.rawValue + 1, from: 1, hit: 60_000, leg: leg), matchTime: heardAt, ease: ease)
    }

    // MARK: Gull and fish

    @Test(arguments: [Prank.gull, .fish]) func aTouchInTimeSendsItBack(kind: Prank) {
        func touch(_ d: inout Defence) { if kind == .gull { d.swat() } else { d.flick() } }
        var early = prank(kind); early.step(1.7, fingersDown: 0); touch(&early); #expect(early.outcome == nil)        // it is still in the air
        early.step(0.2, fingersDown: 0); touch(&early); #expect(early.outcome == .countered && early.isOver)
        var late = prank(kind); late.step(1.8, fingersDown: 0); late.step(late.window + 0.01, fingersDown: 0)
        #expect(late.outcome == .hit); touch(&late); #expect(late.outcome == .hit)
    }
    @Test func theWrongMoveDoesNothing() {
        var g = prank(.gull); g.step(1.9, fingersDown: 1); g.flick(); g.rub(5); #expect(g.outcome == nil)
        var f = prank(.fish); f.step(1.9, fingersDown: 1); f.swat(); f.rub(5); #expect(f.outcome == nil)
        var w = prank(.wave); w.step(1.9, fingersDown: 0); w.swat(); w.flick(); w.rub(5); #expect(w.outcome == nil)
        var i = prank(.ink); i.step(1.9, fingersDown: 1); i.swat(); i.flick(); #expect(i.outcome == nil && i.progress == 0)
    }
    @Test func theFishGetsFasterWithEveryLegButNeverImpossible() {
        let w = (0 ..< 8).map { Prank.fish.window(leg: $0) }
        #expect(w == w.sorted(by: >) && w.first == 1000 && w.last == 500)
        #expect(prank(.fish, leg: 3).window == 0.7)
        let f = (0 ..< 8).map { Referee.flight(leg: $0) }; #expect(f == f.sorted(by: >) && f.allSatisfy { $0 >= 500 })
    }
    @Test func everybodyHasHisOwnWindow() {
        #expect(abs(prank(.gull, ease: 160).window - 1.44) < 1e-9 && abs(prank(.gull, ease: 60).window - 0.54) < 1e-9)
    }
    @Test func aPrankThatIsHeardOfLateStillGivesTheWholeWindow() {
        var d = prank(.gull, heardAt: 62.5); #expect(d.age == 0 && d.urgency == 0)
        d.step(0.8, fingersDown: 0); #expect(d.outcome == nil); d.swat(); #expect(d.outcome == .countered)
    }

    // MARK: Ink

    @Test func inkIsRubbedOffByDistance() {
        var d = prank(.ink); d.step(1.8, fingersDown: 1); #expect(d.ink == 1)
        d.rub(0.45); #expect(abs(d.progress - 0.5) < 1e-9 && abs(d.ink - 0.5) < 1e-9 && d.outcome == nil)
        d.rub(-3); #expect(abs(d.progress - 0.5) < 1e-9)
        d.rub(0.46); #expect(d.outcome == .countered && d.isOver && d.ink == 0)
    }
    @Test func inkThatStaysTooLongHasHitButDriesByItself() {
        var d = prank(.ink); d.step(1.8, fingersDown: 0); d.rub(0.3); d.step(2.61, fingersDown: 0)
        #expect(d.outcome == .hit && !d.isOver && d.ink > 0.6)
        d.step(3.8, fingersDown: 0); #expect(d.ink > 0 && d.ink < 0.45)        // the last second
        d.step(0.6, fingersDown: 0); #expect(d.ink == 0 && d.isOver)
    }
    @Test func inkMayStillBeRubbedOffAfterItHasHit() {
        var d = prank(.ink); d.step(1.8, fingersDown: 0); d.step(3, fingersDown: 0); d.rub(1)
        #expect(d.outcome == .hit && d.ink == 0 && d.isOver)
    }
    @Test func rubbingBeforeItIsThereDoesNotCount() {
        var d = prank(.ink); d.step(1, fingersDown: 1); d.rub(2); #expect(d.progress == 0)
    }

    // MARK: Wave

    private func wave(_ plan: [(seconds: Double, fingers: Int)], step: Double = 1.0 / 60) -> Defence {
        var d = prank(.wave)
        for p in plan { var rest = p.seconds; while rest > 1e-9 { let dt = min(rest, step); d.step(dt, fingersDown: p.fingers); rest -= dt } }
        return d
    }
    @Test func aFingerThatComesDownAndHoldsStopsTheWave() {
        #expect(wave([(2.0, 0), (0.35, 1)]).outcome == .countered)
        #expect(wave([(1.6, 0), (0.5, 1)]).outcome == .countered)              // a little early is fine: he holds on when it arrives
        #expect(wave([(2.65, 0), (0.35, 1)]).outcome == .countered)            // just in time, the hold may end after the window
        #expect(wave([(2.75, 0), (0.35, 1)]).outcome == .hit)
    }
    @Test func lettingGoTooEarlyMeansTryingAgain() {
        #expect(wave([(1.9, 0), (0.2, 1), (0.1, 0)]).outcome == nil)
        #expect(wave([(1.9, 0), (0.2, 1), (0.1, 0), (0.35, 1)]).outcome == .countered)
        #expect(wave([(1.9, 0), (0.2, 1), (1, 0)]).outcome == .hit)
    }
    @Test func aThumbThatHasBeenRestingAllAlongHoldsNothing() {
        #expect(wave([(3, 1)]).outcome == .hit)                                 // the finger on the lettuce
        #expect(wave([(2, 1), (0.35, 2)]).outcome == .countered)                // the other hand holds on
        #expect(wave([(1.9, 1), (0.05, 0), (0.35, 1)]).outcome == .countered)   // let go and hold on again
    }
    @Test(arguments: [1.0 / 120, 1.0 / 60, 0.05, 0.1]) func everyPhoneJudgesTheSame(step: Double) {
        #expect(wave([(2.1, 0), (0.4, 1)], step: step).outcome == .countered)
        #expect(wave([(3.0, 0), (0.4, 1)], step: step).outcome == .hit)
    }

    // MARK: Learning

    @Test func theSeaLearnsHowQuickAPlayerIs() {
        var e = 160; for _ in 0 ..< 60 { e = Referee.ease(e, after: .countered, of: .gull) }; #expect(e == 60)
        for _ in 0 ..< 60 { e = Referee.ease(e, after: .hit, of: .ink) }; #expect(e == 180)
        #expect(Referee.ease(100, after: .hit, of: .fish) == 100 && Referee.ease(100, after: .countered, of: .fish) == 100)
        // Somebody who counters 60 of 100 ends up where he started: that is the share the sea is looking for.
        e = 120; for i in 0 ..< 1000 { e = Referee.ease(e, after: i % 5 < 3 ? .countered : .hit, of: .wave) }; #expect(e > 80 && e < 170)
    }
}
