import Testing
@testable import CuvenCore

/// When the kitchen stands still or the board is changed: stars round the cook's head, a newcomer's first patties, the golden order, the last second.
@Suite struct KitchenPauseTests {
    /// A kitchen 0.2 s after an order has come.
    private func kitchen(_ order: String = "LBk", warm: Bool = false) -> Kitchen {
        var k = Kitchen(); if warm { k.warmUp() }; k.begin(Order(order)!); k.step(0.2); k.events = []; return k
    }
    private func lay(_ f: Food, _ k: inout Kitchen) { k.hold(f); k.step(f.isSauce ? 1.2 : 0.45); k.release(f); k.step(0.5) }

    // MARK: Stars round the head

    @Test func theGriddleStandsStillWhileTheStarsCircle() {
        var k = kitchen(warm: true); let ages = k.spots.map { $0?.age ?? 0 }
        k.suffer(.fish); k.step(1.5); #expect(k.isStunned && k.spots.map { $0?.age ?? 0 } == ages)
        k.step(0.6); #expect(!k.isStunned && zip(k.spots, ages).prefix(2).allSatisfy { abs(($0?.age ?? 0) - $1 - 0.5) < 1e-6 })
    }
    @Test func aFingerThatRestsOnACrateGetsItsTurnAfterwards() {
        var k = kitchen(); k.suffer(.fish); k.step(0.5); #expect(k.hold(.lettuce) == nil)
        k.step(1.05); #expect(k.load == nil && k.waiting?.food == .lettuce); k.step(0.1); #expect(k.load?.food == .lettuce && k.events.contains(.picked(.lettuce)))
        k = kitchen(); k.hold(.lettuce); k.step(0.3); k.hold(.tomato); k.suffer(.fish); k.step(1.7)                      // the one in the hand falls, the one that waited still waits
        #expect(k.layers.map(\.food) == [.lettuce] && k.load?.food == .tomato)
        k = kitchen(); k.suffer(.fish); k.step(0.2); k.hold(.lettuce); k.step(0.2); k.release(.lettuce); k.step(2)        // let go long before the end: forgotten
        #expect(k.load == nil && k.waiting == nil && k.layers.isEmpty)
    }
    @Test func aTapInTheLastMomentIsCarriedOut() {
        var k = kitchen(warm: true); k.step(3.2); k.suffer(.fish); #expect(k.tap(spot: 0) == .stunned)
        k.step(1.35); #expect(k.tap(spot: 0) == nil && k.spots[0]?.stage == .first)
        k.step(0.3); #expect(k.spots[0]?.stage == .flipping && k.spots[0]?.firstLoss == 0)                               // the star has waited for him
        k = kitchen("L"); lay(.lettuce, &k); k.suffer(.fish); #expect(k.ring() == .refused(.stunned)); k.step(1.4); k.events = []
        k.tap(spot: 2); #expect(k.ring() == .refused(.busy) && !k.isRingDue); k.step(0.3)
        #expect(k.isRingDue && k.spots[2] == nil)                                                         // only the last one counts
        guard case .served(let s) = k.ring() else { Issue.record("not served"); return }; #expect(s.layers.count == 1)
    }

    // MARK: The first patties of somebody's life

    @Test func aPatientGriddleWaitsAndCalls() {
        var k = Kitchen(); k.warmUp(patient: true); k.begin(Order("LBk")!); k.step(3.5); #expect(k.events.contains(.star(spot: 0, side: 1))); k.events = []; k.step(12)
        #expect(k.flag(0) < 1.0001 && k.flag(1) < 1.0001 && k.events.allSatisfy { if case .star = $0 { true } else { false } })
        #expect(k.events.count { $0 == .star(spot: 0, side: 1) } == 10 && k.events.contains(.star(spot: 1, side: 1)))
        #expect(k.tap(spot: 0) == nil && !k.isPatient && k.spots[0]?.firstLoss == 0); k.step(4)                          // now he knows, and the second one burns like any other
        #expect(k.events.contains(.burnt(spot: 1)) && !k.events.contains(.burnt(spot: 0)))
    }
    @Test func theFirstPattiesLeaveTimeToRead() {
        var k = Kitchen(); k.warmUp(); k.begin(Order("LTB")!); k.step(3.3); #expect(!k.events.contains(.star(spot: 0, side: 1))); k.step(0.2); #expect(k.events.contains(.star(spot: 0, side: 1)))
        k.step(1.3); #expect(!k.events.contains(.star(spot: 1, side: 1))); k.step(0.2); #expect(k.events.contains(.star(spot: 1, side: 1)))
    }

    // MARK: The golden order

    @Test func theBegunBurgerComesBackAsItWas() {
        var k = kitchen("LTBk", warm: true); lay(.lettuce, &k); k.hold(.tomato); k.step(0.4); let before = k.layers; k.events = []
        k.hold(.onion); k.park(); #expect(k.events == [.undone(.tomato)] && k.layers.isEmpty && k.order == nil && k.load == nil && k.waiting == nil && k.spots[0] != nil)
        k.begin(Order("CO")!); k.step(0.2); lay(.cheddar, &k); lay(.onion, &k); guard case .served(let s) = k.ring() else { Issue.record("not served"); return }
        #expect(s.mistakes == 0 && k.unpark() && k.order?.text == "LTBk" && k.layers == before && k.wanted == .tomato && k.parked == nil)
        k.step(0.2); lay(.tomato, &k); #expect(k.layers.map(\.isRight) == [true, true] && !k.unpark())
    }
    @Test func whatFallsCountsAndWhatIsReadyStaysReady() {
        var k = kitchen("LT"); lay(.lettuce, &k); k.hold(.tomato); k.step(0.3); k.release(.tomato); k.step(0.05); #expect(k.load?.stage == .falling); k.park()
        #expect(k.parked?.layers.count == 2); k.begin(Order("C")!); k.step(0.2); lay(.cheddar, &k); _ = k.ring(); k.events = []
        #expect(k.unpark() && k.isComplete && k.events.contains(.complete)); k.step(0.2)
        guard case .served(let s) = k.ring() else { Issue.record("not served"); return }; #expect(s.mistakes == 0 && !k.unpark())
        k = Kitchen(); k.park(); #expect(k.unpark() == false)                                                                     // between two orders there is nothing to set aside
    }

    // MARK: The last bite

    @Test func theWaveEatsWhatLiesOnTheBoard() {
        var k = kitchen("LTC"); #expect(k.lastBite() == nil)
        k = kitchen("LTC"); lay(.lettuce, &k); k.hold(.tomato); k.step(0.3); k.release(.tomato); k.step(0.05)
        let s = k.lastBite(); #expect(s?.layers.map(\.food) == [.lettuce, .tomato] && s?.mistakes == 1 && k.layers.isEmpty && k.order == nil && k.lastBite() == nil)
    }

    // MARK: The bell

    /// The last thing is let go, a patty still has to hop over from the tray: the bell remembers the hand instead of asking for a second ring.
    @Test func aBellRungBeforeTheLastPattyHasHoppedOverRingsWithIt() {
        var k = kitchen("LBB"); k.tray = [Kitchen.Beef(), Kitchen.Beef()]; k.hold(.lettuce); k.step(0.45); k.release(.lettuce); k.step(0.05)
        #expect(k.load?.stage == .falling && k.ring() == .refused(.busy) && k.isRingComing && !k.isRingDue)
        k.step(0.5); #expect(!k.isRingDue && k.layers.count < 3); k.step(1); #expect(k.isRingDue && !k.isRingComing && k.isComplete)
        guard case .served(let s) = k.ring() else { Issue.record("not served"); return }; #expect(s.mistakes == 0 && s.layers.count == 3 && !k.isRingDue)
        k = kitchen("LBT"); k.tray = [Kitchen.Beef()]; lay(.lettuce, &k); #expect(k.ring() == .missing(row: 2) || k.ring() == .missing(row: 1))          // a tomato does not come by itself
    }
    @Test func theRememberedBellForgetsWhenThePattyIsGone() {
        var k = kitchen("LB"); k.tray = [Kitchen.Beef()]; k.hold(.lettuce); k.step(0.45); k.release(.lettuce); k.step(0.05); #expect(k.ring() == .refused(.busy))
        #expect(k.suffer(.gull) == .stolen(.tray)); k.step(2); #expect(!k.isRingDue && !k.isRingComing && k.layers.count == 1)
        #expect(k.ring() == .missing(row: 1))
    }
    @Test func theSecondRingNeedsAMomentToRead() {
        var k = kitchen("LT"); lay(.lettuce, &k); #expect(k.ring() == .missing(row: 1)); k.step(0.17); #expect(k.ring() == .refused(.busy)); k.step(0.2); #expect(k.ring() == .refused(.busy))
        k.step(0.2); guard case .served(let s) = k.ring() else { Issue.record("not served"); return }; #expect(s.mistakes == 1)                       // hammering serves as well, half a second later
    }
}
