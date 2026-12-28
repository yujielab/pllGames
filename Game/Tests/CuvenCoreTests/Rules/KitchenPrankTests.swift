import Testing
@testable import CuvenCore

/// Pranks that got through, in the middle of everything.
@Suite struct KitchenPrankTests {

    // MARK: Gull

    @Test func theGullTakesTheBestPiece() {
        var k = kitchen("LBk"); k.stack(.lettuce); #expect(k.loot() == .layer(.lettuce))
        k.tap(spot: 0); k.step(2); k.tap(spot: 3); k.step(1); #expect(k.loot() == .spot(0))
        k.step(2.45); k.tap(spot: 0); k.step(0.5); #expect(k.loot() == .spot(0))         // the second side is worth more than any first one
        k.ready(); #expect(k.loot() == .tray)
        #expect(k.suffer(.gull) == .stolen(.tray) && k.tray.isEmpty && k.has(.stolen(.tray)))
        #expect(k.suffer(.gull) == .stolen(.spot(0)) && k.spots[0] == nil)
    }
    @Test func aFingerGuardsItsPatty() {
        var k = kitchen("BLk"); k.tap(spot: 0); k.tap(spot: 1); k.step(3)
        #expect(k.suffer(.gull, guarded: [0]) == .stolen(.spot(1)))
        #expect(k.suffer(.gull, guarded: [0]) == .none && k.spots[0] != nil)
    }
    @Test func charcoalIsNotLoot() {
        var k = kitchen("BLk"); k.tap(spot: 0); k.step(0.45 + 8.5 + 0.1); #expect(k.spots[0]?.stage == .charcoal && k.loot() == nil)
    }
    @Test func thePattyThatIsJustLiftedIsSafe() {
        var k = kitchen("BLk"); k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(5.45)
        k.tap(spot: 0)                                                         // it lies on the burger from this moment on
        #expect(k.suffer(.gull) == .stolen(.layer(.patty)) && k.layers.isEmpty && k.wanted == .patty)
        #expect(k.suffer(.gull) == .none)
    }
    @Test func aStolenLayerIsWantedAgain() {
        var k = kitchen("BLTk"); k.ready(); k.step(0.3); k.stack(.lettuce); k.stack(.tomato)
        #expect(k.suffer(.gull) == .stolen(.layer(.tomato)) && k.wanted == .tomato)
        k.stack(.tomato); k.stack(.ketchup); #expect(k.serve()?.quality == 100)
    }
    @Test func whatFallsLandsBeforeTheGullGrabs() {
        var k = kitchen("LTBk"); k.stack(.lettuce); k.hold(.tomato); k.step(0.45); k.release(.tomato); k.step(0.1)
        #expect(k.loot() == .layer(.lettuce)); k.suffer(.gull)
        #expect(k.burger == "L" && k.wanted == .tomato && k.load == nil)
    }

    // MARK: Wave

    @Test func theWaveTakesTheLoadOffTheHook() {
        var k = kitchen("LTBk"); k.stack(.lettuce); k.hold(.tomato); k.step(0.4)
        #expect(k.suffer(.wave) == .rocked(.tomato) && k.load == nil && k.burger == "L" && k.has(.slipped(.tomato)))
        k.release(.tomato); k.step(1); #expect(k.burger == "L")
    }
    @Test func theWaveDuringASauce() {
        var k = kitchen("LkBT"); k.stack(.lettuce); k.hold(.ketchup); k.step(0.25 + 0.35)
        #expect(k.suffer(.wave) == .rocked(.ketchup) && k.burger == "L" && k.wanted == .ketchup)
        k.release(.ketchup); k.step(0.1); k.stack(.ketchup); #expect(k.burger == "Lk" && k.layers[1].amount == 1)
    }
    @Test func theWaveLeavesBeefAndTheFirstLayer() {
        var k = kitchen("LBk"); k.stack(.lettuce); #expect(k.suffer(.wave) == .rocked(nil) && k.burger == "L")
        k.ready(); k.step(0.3); #expect(k.burger == "LB" && k.suffer(.wave) == .rocked(nil) && k.burger == "LB")
    }
    @Test func theHookSwingsWideForThreeSecondsAndCalmsDownAgain() {
        var k = kitchen("LBk"); k.suffer(.wave); k.step(1); #expect(k.isRocking)
        #expect(abs(k.swing(after: 0.25 + 4)) > 20); k.step(2.1); #expect(!k.isRocking && abs(k.swing(after: 0.25 + 4)) < 1)
    }

    // MARK: Fish

    @Test func theFishStopsEveryFinger() {
        var k = kitchen("LTBk"); k.tap(spot: 0); k.step(5.4); k.hold(.lettuce); k.step(0.45); k.hold(.tomato)
        #expect(k.suffer(.fish) == .stunned && k.isStunned && k.waiting == nil)
        #expect(k.tap(spot: 0) == .stunned && k.hold(.onion) == .stunned && k.undo() == .stunned && k.ring() == .refused(.stunned))
        k.step(0.3); #expect(k.burger == "L")                                  // what hung on the hook fell where it was
        k.step(1.31); #expect(!k.isStunned && k.tap(spot: 0) == nil)
    }
    @Test func inkDoesNotTouchTheKitchen() {
        var k = kitchen("LBk"); k.stack(.lettuce); let before = k.layers
        #expect(k.suffer(.ink) == .none && k.layers == before)
    }
}
