import Testing
@testable import CuvenCore

/// Counter-moves: what a finger does in time, too late, or by accident.
@Suite struct DefenceTests {
    private func prank(_ k: Prank, leg: Int = 0, ease: Int = 100, heardAt: Double = 58.2) -> Defence {
        Defence(Wire.Flight(p: 1, k: k.rawValue + 1, from: 1, hit: 60_000, leg: leg), matchTime: heardAt, ease: ease)
    }

    // MARK: Gull and fish

    private func touch(_ d: inout Defence) { d.swat(); d.flick() }
    /// The prank is `age` seconds behind its impact.
    private func arrived(_ k: Prank, _ age: Double, ease: Int = 100) -> Defence { var d = prank(k, ease: ease); d.step(1.8 + age, fingersDown: 0); return d }

    @Test(arguments: [Prank.gull, .fish]) func aTouchInTimeSendsItBack(kind: Prank) {
        var d = arrived(kind, 0.1); touch(&d); #expect(d.outcome == .countered && d.isOver && d.progress == 1)
        d = arrived(kind, 0); touch(&d); #expect(d.outcome == .countered)
        d = arrived(kind, d.window - 0.01); touch(&d); #expect(d.outcome == .countered)
        d = arrived(kind, d.window + 0.01); #expect(d.outcome == .hit); touch(&d); #expect(d.outcome == .hit)
    }
    @Test(arguments: [Prank.gull, .fish]) func aHairTooEarlyIsGoodEnough(kind: Prank) {
        var d = arrived(kind, -0.08); touch(&d); #expect(d.outcome == nil && !d.isStartled)                // it is still in the air
        d.step(0.05, fingersDown: 0); #expect(d.outcome == nil); d.step(0.05, fingersDown: 0); #expect(d.outcome == .countered)
    }
    @Test(arguments: [Prank.gull, .fish]) func whoeverIsTooEarlyStartlesIt(kind: Prank) {
        var d = arrived(kind, -0.3); touch(&d); #expect(d.isStartled && d.outcome == nil)
        d.step(0.4, fingersDown: 0); touch(&d); #expect(d.isStartled && d.outcome == nil)                   // here, but out of reach
        d.step(0.21, fingersDown: 0); #expect(!d.isStartled); touch(&d); #expect(d.outcome == .countered)   // one more try, nobody is helpless
    }
    /// Drumming on it needs no reaction at all, so it must not be better than a quick eye.
    @Test(arguments: [Prank.gull, .fish], [5.0, 8, 12]) func drummingIsNoAnswer(kind: Prank, perSecond: Double) {
        func countered(ease: Int) -> Double? {
            var d = prank(kind, ease: ease), next = 0.03
            while d.outcome == nil { d.step(0.01, fingersDown: 0); next -= 0.01; if next <= 0 { touch(&d); next += 1 / perSecond } }
            return d.outcome == .countered ? d.age : nil
        }
        #expect((countered(ease: 130) ?? 0) > 0.35)                            // a slow player gets there in the end
        if kind == .gull { #expect(countered(ease: 40) == nil) }               // a quick one has no time for it
    }
    @Test func theWrongMoveDoesNothing() {
        var g = prank(.gull); g.step(1.9, fingersDown: 1); g.flick(); g.rub(5); #expect(g.outcome == nil)
        var f = prank(.fish); f.step(1.9, fingersDown: 1); f.swat(); f.rub(5); #expect(f.outcome == nil)
        var w = prank(.wave); w.step(1.9, fingersDown: 0); w.swat(); w.flick(); w.rub(5); #expect(w.outcome == nil)
        var i = prank(.ink); i.step(1.9, fingersDown: 1); i.swat(); i.flick(); #expect(i.outcome == nil && i.progress == 0)
    }
    @Test func theFishGetsFasterWithEveryLegButNeverImpossible() {
        let w = (0 ..< 8).map { Prank.fish.window(leg: $0) }
        #expect(w == [1300, 1200, 1100, 1000, 900, 800, 700, 600] && prank(.fish, leg: 3).window == 1)
        #expect((0 ..< 8).map { Referee.flight(leg: $0) } == [1800, 1200, 1000, 800, 700, 700, 700, 700])
    }
    @Test func everybodyHasHisOwnWindow() {
        #expect(abs(prank(.gull, ease: 160).window - 1.44) < 1e-9 && abs(prank(.gull, ease: 60).window - 0.54) < 1e-9)
        #expect(prank(.fish, leg: 7, ease: 60).window == 0.4)                  // no hand is quicker than that
    }
    @Test func aPrankThatIsHeardOfLateIsStillSeenComing() {
        for late in [59.7, 60, 62.5] {
            var d = prank(.gull, heardAt: late); #expect(d.age == -0.6 && d.urgency == 0)
            d.step(1.4, fingersDown: 0); #expect(d.outcome == nil); d.swat(); #expect(d.outcome == .countered)
        }
        #expect(prank(.gull, heardAt: 59).age == -1)
    }

    // MARK: Ink

    @Test func inkIsRubbedOffByDistance() {
        var d = prank(.ink); d.step(1.8, fingersDown: 1); #expect(d.ink == 1)
        d.rub(0.45); #expect(abs(d.progress - 0.5) < 1e-9 && abs(d.ink - 0.5) < 1e-9 && d.outcome == nil)
        d.rub(-3); #expect(abs(d.progress - 0.5) < 1e-9)
        d.rub(0.46); #expect(d.outcome == .countered && d.isOver && d.ink == 0)
    }
    @Test func inkThatStaysTooLongHasHitButDriesByItself() {
        var d = prank(.ink); d.step(1.8, fingersDown: 0); d.rub(0.3); d.step(d.window + 0.01, fingersDown: 0)
        #expect(d.outcome == .hit && !d.isOver && d.ink > 0.6)
        d.step(6.4 - d.age, fingersDown: 0); #expect(d.ink > 0 && d.ink < 0.45)   // the last second
        d.step(0.6, fingersDown: 0); #expect(d.ink == 0 && d.isOver)
    }
    @Test func inkMayStillBeRubbedOffAfterItHasHit() {
        var d = prank(.ink); d.step(1.8, fingersDown: 0); d.step(3.1, fingersDown: 0); d.rub(1)
        #expect(d.outcome == .hit && d.ink == 0 && d.isOver)
    }
    @Test func rubbingBeforeItIsThereDoesNotCount() {
        var d = prank(.ink); d.step(1, fingersDown: 1); d.rub(2); d.tear(0); #expect(d.progress == 0)
    }
    @Test func everyBlotGoesAsAWhole() {
        var d = prank(.ink), n = Rules.standard.pranks.ink.blots; d.step(1.8, fingersDown: 1)
        d.tear(2); d.tear(2); #expect(abs(d.progress - 1 / Double(n)) < 1e-9 && abs(d.ink - 1 + 1 / Double(n)) < 1e-9)                 // each of them once
        while n > 0 { n -= 1; #expect(d.outcome == nil); d.tear(n) }; #expect(d.outcome == .countered && d.isOver)
    }

    // MARK: Wave

    private func wave(_ plan: [(seconds: Double, fingers: Int)], step: Double = 1.0 / 60) -> Defence {
        var d = prank(.wave)
        for p in plan { var rest = p.seconds; while rest > 1e-9 { let dt = min(rest, step); d.step(dt, fingersDown: p.fingers); rest -= dt } }
        return d
    }
    // It sets off at 0, is here at 1.8 and breaks at 2.7.
    @Test func aFingerThatHoldsOnUntilItBreaksStopsTheWave() {
        #expect(wave([(2.0, 0), (0.6, 1)]).outcome == nil && wave([(2.0, 0), (0.75, 1)]).outcome == .countered)
        #expect(wave([(1.0, 0), (1.75, 1)]).outcome == .countered)             // early is fine
        #expect(wave([(2.65, 0), (0.2, 1)]).outcome == nil && wave([(2.65, 0), (0.35, 1)]).outcome == .countered)     // just in time: it curls over while he gets hold
        #expect(wave([(2.65, 0), (0.2, 1), (0.05, 0)]).outcome == .hit)
        #expect(wave([(2.75, 0), (0.35, 1)]).outcome == .hit)
    }
    @Test func lettingGoTooEarlyMeansHoldingOnAgain() {
        #expect(wave([(1.6, 0), (0.7, 1), (0.1, 0)]).outcome == nil)
        #expect(wave([(1.6, 0), (0.7, 1), (0.1, 0), (0.35, 1)]).outcome == .countered)
        #expect(wave([(1.6, 0), (0.7, 1), (0.5, 0)]).outcome == .hit)          // whoever just goes on stacking gets wet
    }
    @Test func whoeverLetsGoInTheLastMomentHasHeldOn() {
        #expect(wave([(1.6, 0), (0.92, 1), (0.3, 0)]).outcome == .countered && wave([(1.6, 0), (0.86, 1), (0.3, 0)]).outcome == .hit)
        #expect(wave([(2.45, 0), (0.2, 1), (0.3, 0)]).outcome == .hit)          // but he must have held on at all
    }
    @Test func theRingIsTightWhenTheWaveBreaks() {
        #expect(wave([(1.8, 0)]).grip == 0 && abs(wave([(1.8, 0), (0.45, 1)]).grip - 0.5) < 0.02 && abs(wave([(1.8, 0), (0.89, 1)]).grip - 0.99) < 0.02)
        #expect(abs(wave([(2.65, 0), (0.15, 1)]).grip - 0.5) < 0.02)            // whoever comes late needs as long as everybody
        #expect(wave([(1.8, 0), (0.45, 1), (0.05, 0)]).grip == 0 && prank(.gull).grip == 0)
    }
    @Test func aThumbThatHasBeenRestingAllAlongHoldsNothing() {
        #expect(wave([(3, 1)]).outcome == .hit)                                 // the finger on the lettuce
        #expect(wave([(2, 1), (0.75, 2)]).outcome == .countered)                // the other hand holds on
        #expect(wave([(1.9, 1), (0.05, 0), (0.8, 1)]).outcome == .countered)    // let go and hold on again
    }
    @Test(arguments: [1.0 / 120, 1.0 / 60, 0.05, 0.1]) func everyPhoneJudgesTheSame(step: Double) {
        #expect(wave([(2.1, 0), (0.7, 1)], step: step).outcome == .countered)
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
