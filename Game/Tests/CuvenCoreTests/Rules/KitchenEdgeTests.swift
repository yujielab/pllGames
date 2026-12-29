import Testing
@testable import CuvenCore

/// Two thumbs, impatient fingers, and things that happen in the wrong order.
@Suite struct KitchenEdgeTests {

    // MARK: Two fingers at once

    @Test func griddleAndCraneDoNotDisturbEachOther() {
        var k = kitchen("LBk")
        k.tap(spot: 0); k.step(5.2); k.hold(.lettuce); k.step(0.25)
        #expect(k.tap(spot: 0) == nil && k.tap(spot: 1) == nil)                // flips and lays while the lettuce swings
        #expect(k.load?.stage == .hanging && k.spots[0]?.stage == .flipping && k.spots[1]?.stage == .pressing)
        k.step(0.2); k.release(.lettuce); k.step(0.2); #expect(k.burger == "L")
    }
    @Test func theSecondCrateWaitsForItsTurn() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.step(0.3); #expect(k.hold(.tomato) == nil && k.waiting?.food == .tomato)
        k.step(0.15); k.release(.lettuce); k.step(0.2)
        #expect(k.burger == "L" && k.load?.food == .tomato && k.waiting == nil)
        k.step(0.45); k.release(.tomato); k.step(0.2); #expect(k.burger == "LT")
    }
    @Test func twoFingersOnTheSameCrateAreOneFinger() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); #expect(k.hold(.lettuce) == .busy); k.step(0.45); k.release(.lettuce); k.release(.lettuce); k.step(1)
        #expect(k.burger == "L")
    }
    @Test func aCrateThatWasLetGoLongAgoIsForgotten() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.hold(.tomato); k.release(.tomato); k.step(0.6); k.release(.lettuce); k.step(1)
        #expect(k.burger == "L" && k.load == nil && k.waiting == nil)
    }
    @Test func aCrateThatWasTappedALittleTooEarlyStillCounts() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.step(0.45); k.release(.lettuce); k.step(0.05); k.hold(.tomato); k.release(.tomato); k.step(1)
        #expect(k.burger == "LT")
    }
    @Test func theNewestCrateWins() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.step(0.3); k.hold(.tomato); k.hold(.onion); k.release(.tomato); k.step(0.15); k.release(.lettuce); k.step(0.3)
        #expect(k.load?.food == .onion)
    }

    // MARK: Waiting for the beef

    @Test func aLayerWaitsOnTheHookForTheBeef() {
        var k = kitchen("BLk")
        k.hold(.lettuce); k.step(0.85); k.release(.lettuce)
        #expect(k.has(.waitsForBeef) && k.load?.waitsForBeef == true); k.step(3); #expect(k.layers.isEmpty)
        k.ready(); k.step(0.3); #expect(k.burger == "B" && k.load?.stage == .falling)
        k.step(0.2); #expect(k.burger == "BL" && k.layers.allSatisfy(\.isRight) && abs(k.layers[1].offset) < 0.1)
    }
    @Test func theSecondCrateWaitsWhileTheFirstWaitsForTheBeef() {
        var k = kitchen("BLTk")
        k.hold(.lettuce); k.step(0.45); k.release(.lettuce); k.hold(.tomato); k.step(2)
        #expect(k.load?.food == .lettuce && k.waiting?.food == .tomato)
        k.ready(); k.step(0.3 + 0.2); #expect(k.burger == "BL" && k.load?.food == .tomato)
        k.step(0.45); k.release(.tomato); k.step(0.2); #expect(k.burger == "BLT")
    }
    @Test func theWrongCrateOnTheHookMakesRoom() {
        var k = kitchen("BLk")
        k.hold(.egg); k.step(0.45); k.release(.egg); k.step(1)
        #expect(k.hold(.lettuce) == nil && k.has(.undone(.egg)) && k.load?.food == .lettuce)
    }
    @Test func aBottleWaitsForTheBeefAndFinishesAlone() {
        var k = kitchen("BkL")
        k.hold(.ketchup); k.step(1); #expect(k.has(.waitsForBeef)); k.release(.ketchup); k.step(1)
        k.ready(); k.step(0.3 + 0.7); #expect(k.burger == "Bk" && k.layers[1].amount == 1)
    }
    @Test func aBottleThatIsStillHeldStopsWhenTheFingerLifts() {
        var k = kitchen("BkL")
        k.hold(.ketchup); k.step(1); k.ready(); k.step(0.3 + 0.35); k.release(.ketchup)
        #expect(k.burger == "Bk" && abs(k.layers[1].amount - 0.5) < 0.01)
    }
    @Test func beefArrivesWhileSomethingFalls() {
        var k = kitchen("LBk")
        k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(5.45)
        k.hold(.lettuce); k.step(0.45); k.release(.lettuce); k.step(0.1)
        #expect(k.load?.stage == .falling && k.tap(spot: 0) == nil)
        #expect(k.tray.count == 1 && k.layers.isEmpty)                         // it must not land under the lettuce
        k.step(0.1); #expect(k.burger == "L"); k.step(0.3); #expect(k.burger == "LB" && k.tray.isEmpty)
    }
    @Test func beefGoesStraightOntoTheBurgerWhenItIsWanted() {
        var k = kitchen("BLk")
        k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(5.45); k.tap(spot: 0)
        #expect(k.burger == "B" && k.has(.lifted(spot: 0, beef: Kitchen.Beef(), toTray: false)))
    }
    @Test func twoPattiesInOneBurger() {
        var k = kitchen("BTBk"); k.ready(2)
        k.step(0.3); #expect(k.burger == "B"); k.step(2); #expect(k.burger == "B")
        k.stack(.tomato); k.step(0.3); #expect(k.burger == "BTB")
        k.stack(.ketchup); let s = k.serve(); #expect(s?.quality == 100 && s?.layers.count == 4)
    }
    @Test func theSecondPattyCountsHalfOfTheMeat() {
        var k = kitchen("BTBk"); k.tray = [Kitchen.Beef(loss: 0), Kitchen.Beef(loss: 30, look: .dark)]
        k.step(0.3); k.stack(.tomato); k.step(0.3); k.stack(.ketchup)
        #expect(k.serve()?.doneness == 15)
    }

    // MARK: Changing one's mind

    @Test func undoTakesTheLoadFirstAndThenTheTopLayer() {
        var k = kitchen("LTBk"); k.stack(.lettuce)
        k.hold(.onion); k.step(0.4); #expect(k.undo() == nil && k.load == nil && k.burger == "L")
        k.release(.onion); k.step(0.5); #expect(k.burger == "L")               // the finger that is still down does nothing any more
        #expect(k.undo() == nil && k.burger == "" && k.wanted == .lettuce); k.step(0.4)
        #expect(k.undo() == .nothing)
    }
    @Test func undoWaitsUntilTheFallIsOver() {
        var k = kitchen("LTBk")
        k.hold(.tomato); k.step(0.45); k.release(.tomato); k.step(0.1); #expect(k.undo() == .busy)
        k.step(0.1); #expect(k.undo() == nil && k.burger == "")
    }
    @Test func aPattyThatIsTakenOffRestsOnTheTrayFirst() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3); #expect(k.undo() == nil)
        #expect(k.tray.count == 1 && k.layers.isEmpty); k.step(0.9); #expect(k.layers.isEmpty)
        k.step(0.2); #expect(k.burger == "B")                                  // it belongs there after all
    }
    @Test func aRuinedPattyIsThrownAwayAndDoesNotComeBack() {
        let raw = Kitchen.Beef(loss: 20, look: .pale), nearly = Kitchen.Beef(loss: 19, look: .dark)
        var k = kitchen("BLk"); k.tray = [raw]; k.step(0.4); #expect(k.burger == "B")
        #expect(k.undo() == nil && k.tray.isEmpty); k.step(2); #expect(k.burger == "")                      // off the burger
        k = kitchen("LBk"); k.tray = [nearly, raw]; k.events = []
        #expect(k.toss() && k.tray == [nearly] && k.has(.binned(raw)))                                      // off the tray, and only the one that nobody wants
        #expect(!k.toss() && k.tray == [nearly])
    }
    @Test func undoOfAWrongLayerMakesTheBurgerPerfectAgain() {
        var k = kitchen("LBk"); k.stack(.egg); k.undo(); k.step(0.35); k.stack(.lettuce); k.ready(); k.step(0.3); k.stack(.ketchup)
        #expect(k.serve()?.mistakes == 0)
    }
    @Test func aCancelledFingerNeverDropsAnything() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.step(0.45); k.hold(.tomato); k.cancel(.tomato); k.cancel(.lettuce); k.step(1)
        #expect(k.layers.isEmpty && k.load == nil && k.waiting == nil)
        var s = kitchen("kBL"); s.hold(.ketchup); s.step(0.5); s.cancel(.ketchup); s.step(1)
        #expect(s.burger == "k" && s.layers[0].amount == 1)
    }

    // MARK: Bell and new orders

    @Test func theBellCountsWhatIsJustFalling() {
        var k = kitchen("BLT"); k.ready(); k.step(0.3); k.stack(.lettuce)
        k.hold(.tomato); k.step(0.85); k.release(.tomato); k.step(0.05)
        guard case .served(let s) = k.ring() else { Issue.record("not served"); return }
        #expect(s.mistakes == 0 && s.layers.count == 3)
    }
    @Test func theBellDoesNotTouchTheGriddle() {
        var k = kitchen("BLk"); k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(0.2); k.ready(); k.step(0.3)
        _ = k.serve(); k.begin(Order("LBk")!); #expect(k.spots[0] != nil)
        k.step(5); #expect(k.tap(spot: 0) == nil && k.tray.count == 1)
    }
    @Test func aPattyThatIsAboutToHopStaysForTheNextBurger() {
        var k = kitchen("LBk"); k.stack(.lettuce); k.ready(); k.step(0.1)
        _ = k.serve(); #expect(k.tray.count == 1); k.begin(Order("BLk")!); k.step(0.3); #expect(k.burger == "B")
    }
    @Test func aFingerThatWaitsBetweenTwoOrdersCountsForTheNext() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3); k.stack(.lettuce); k.stack(.ketchup); _ = k.serve()
        #expect(k.hold(.onion) == nil && k.load == nil && k.waiting?.food == .onion)
        k.step(0.5); k.begin(Order("OBk")!); k.step(0.1); #expect(k.load == nil)
        k.step(0.05); #expect(k.load?.food == .onion)
        k.step(0.45); k.release(.onion); k.step(0.2); #expect(k.burger == "O" && k.layers[0].isRight)
    }
    @Test func whatHangsOnTheHookIsNotTakenToTheNextOrder() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3); k.stack(.lettuce)
        k.hold(.onion); k.step(0.4); _ = k.serve(); k.begin(Order("TBk")!)
        #expect(k.load == nil); k.release(.onion); k.step(1); #expect(k.layers.isEmpty)
    }
}
