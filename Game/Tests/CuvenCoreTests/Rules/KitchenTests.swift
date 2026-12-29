import Testing
@testable import CuvenCore

/// A kitchen that has an order and nothing to wait for.
func kitchen(_ order: String, rules: Rules = .standard) -> Kitchen { var k = Kitchen(rules: rules); k.begin(Order(order)!); k.step(0.2); k.events = []; return k }

extension Kitchen {
    /// Holds a crate and lets go at the given pass through the middle (1 = first). A bottle: a whole line.
    mutating func stack(_ f: Food, pass: Int = 3) { hold(f); step(f.isSauce ? 1 : 0.45 + 0.4 * Double(pass - 1)); release(f); step(0.25) }
    /// Perfect patties lie on the tray at once.
    mutating func ready(_ n: Int = 1) { for _ in 0 ..< n { tray.append(Beef()) } }
    /// Rings, and once more if something is missing.
    mutating func serve() -> Served? {
        if case .served(let s) = ring() { return s }
        if case .served(let s) = ring() { return s }
        return nil
    }
    func has(_ e: Event) -> Bool { events.contains(e) }
    /// Food on the bun from the bottom up, as in an order.
    var burger: String { String(layers.map(\.food.code)) }
}

/// Griddle, crane, bottles and bell as they should work when nothing special happens.
@Suite struct KitchenTests {
    let rules = Rules.standard

    @Test func aPerfectBurger() {
        var k = kitchen("BLk")
        #expect(k.tap(spot: 0) == nil)
        k.step(0.45); #expect(k.events == [.pressed(spot: 0)])
        k.step(5); #expect(k.events.last == .star(spot: 0, side: 1))
        #expect(k.tap(spot: 0) == nil)
        k.step(0.45 + 5); #expect(k.tap(spot: 0) == nil)
        #expect(k.burger == "B" && k.wanted == .lettuce)
        k.stack(.lettuce); k.stack(.ketchup)
        #expect(k.isComplete && k.has(.complete))
        let s = k.serve()
        #expect(s?.quality ?? 0 >= 98 && s?.grade == .superb && s?.mistakes == 0)
        #expect(k.order == nil && k.layers.isEmpty)
    }

    // MARK: Griddle

    /// Seconds beside the star on the first side -> points lost.
    @Test(arguments: [(0.0, 0), (0.8, 0), (-0.8, 0), (1, 3), (-1, 3), (1.3, 7), (3, 20)])
    func flippingBesideTheStar(late: Double, loss: Int) {
        var k = kitchen("BLk")
        k.tap(spot: 1); k.step(0.45 + 5 + late)
        #expect(k.tap(spot: 1) == nil)
        #expect(k.spots[1]?.firstLoss == loss)
    }
    @Test func aPattyIsNotTouchedTooEarly() {
        var k = kitchen("BLk")
        k.tap(spot: 0); #expect(k.tap(spot: 0) == .busy)                       // the ball is just being pressed
        k.step(0.45 + 3.5); #expect(k.tap(spot: 0) == .notYet)
        k.step(0.2); #expect(k.tap(spot: 0) == nil)
        #expect(k.tap(spot: 0) == .busy)                                       // it turns in the air
        #expect(k.tap(spot: 9) == .nothing && k.tap(spot: -1) == .nothing)
    }
    @Test func aFinishedPattyMayRestForAWhile() {
        var k = kitchen("LBk")
        k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(0.45 + 5 + 4.4)   // 4 seconds of rest and 0.4 of grace
        #expect(!k.has(.smoking(spot: 0)))
        #expect(k.tap(spot: 0) == nil && k.tray == [Kitchen.Beef(loss: 0, look: .good)])
    }
    @Test func forgottenPattiesBurnAndGoAway() {
        var k = kitchen("BLk")
        k.tap(spot: 2); k.step(0.45 + 5 + 3.5)
        #expect(k.has(.smoking(spot: 2)) && k.has(.burnt(spot: 2)) && k.spots[2]?.stage == .charcoal)
        #expect(k.tap(spot: 2) == .busy)
        k.step(Kitchen.glow); #expect(k.spots[2] == nil && k.has(.cleared(spot: 2)))
        #expect(k.tap(spot: 2) == nil)
    }
    @Test func smokeBeginsExactlyWhenPointsAreLost() {
        var k = kitchen("LBk")
        k.tap(spot: 0); k.step(0.45 + 5.79); #expect(!k.has(.smoking(spot: 0)))
        k.step(0.02); #expect(k.has(.smoking(spot: 0)))
    }
    @Test func theTrayHoldsThree() {
        var k = kitchen("LBk"); k.ready(3)
        k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(5.45)
        #expect(k.tap(spot: 0) == .noRoom && k.spots[0] != nil)
        k.stack(.lettuce); k.step(0.3)                                         // one hops onto the burger
        #expect(k.tap(spot: 0) == nil && k.tray.count == 3)
    }
    @Test func aNervousDoubleTapDoesNotLayANewPatty() {
        var k = kitchen("LBk")
        k.tap(spot: 0); k.step(5.45); k.tap(spot: 0); k.step(5.45)
        #expect(k.tap(spot: 0) == nil); k.step(0.1)
        #expect(k.tap(spot: 0) == .busy && k.spots[0] == nil)
        k.step(0.1); #expect(k.tap(spot: 0) == nil)
    }
    @Test func twoPattiesLieReadyAtTheBell() {
        var k = Kitchen(); k.warmUp(); k.begin(Order("kBL")!); k.step(3.3); #expect(!k.has(.star(spot: 0, side: 1)))             // first there is time to read
        k.step(0.1); #expect(k.has(.star(spot: 0, side: 1)) && !k.has(.star(spot: 1, side: 1)))
        k.step(1.5); #expect(k.has(.star(spot: 1, side: 1)) && k.spots[2] == nil && k.spots[3] == nil)
    }

    // MARK: Crane and bottles

    @Test func theHookPassesTheMiddleEvery400Milliseconds() {
        let k = Kitchen()
        for pass in 0 ..< 4 { #expect(abs(k.swing(after: 0.45 + 0.4 * Double(pass))) < 0.001) }
        #expect(k.swing(after: 0.25) == Double(rules.crane.reach))
        #expect(abs(k.swing(after: 3)) < 1)                                    // calm after a while: patience is always rewarded
    }
    @Test func waitingForALaterPassForgivesMore() {
        let losses = (1 ... 3).map { pass -> Int in
            var k = kitchen("LBk"); k.hold(.lettuce); k.step(0.45 + 0.4 * Double(pass - 1) + 0.06); k.release(.lettuce); k.step(0.3); k.ready(); k.step(0.4); k.stack(.ketchup)
            return k.serve()?.neatness ?? 99
        }
        #expect(losses[0] > losses[1] && losses[1] > losses[2] && losses[2] == 0)
    }
    @Test func aQuickTapDropsWhereTheHookArrives() {
        var k = kitchen("LBk")
        k.hold(.lettuce); k.step(0.05); k.release(.lettuce); k.step(0.5)
        #expect(k.burger == "L" && abs(k.layers[0].offset) == 34)
        #expect(k.landing(34) == .crooked && k.landing(-12) == .fine && k.landing(4) == .neat && k.landing(-22) == .wobbly)
    }
    @Test func theDropIsJudgedByTheTouchAndNotByThePicture() {
        var a = kitchen("LBk"), b = a
        a.hold(.lettuce); a.step(0.45); a.release(.lettuce); a.step(0.3)
        b.hold(.lettuce); b.step(0.5); b.release(.lettuce, ago: 0.05); b.step(0.3)
        #expect(abs(a.layers[0].offset - b.layers[0].offset) < 0.001)
    }
    @Test func theHookStartsFromBothSidesInTurn() {
        var k = kitchen("LTBk")
        k.hold(.lettuce); k.step(0.3); let first = k.load!.offset; k.release(.lettuce); k.step(0.3)
        k.hold(.tomato); k.step(0.3); #expect(first * k.load!.offset < 0)
    }
    @Test func aLineOfSauceEndsByItself() {
        var k = kitchen("kBL")
        k.hold(.ketchup); k.step(0.25 + 0.69); #expect(k.layers.isEmpty)
        k.step(0.02); #expect(k.burger == "k" && k.layers[0].amount == 1)
    }
    @Test func lettingGoOfABottleTooEarlyLeavesHalfALine() {
        var k = kitchen("kBL")
        k.hold(.ketchup); k.step(0.25 + 0.35); k.release(.ketchup)
        #expect(k.burger == "k" && abs(k.layers[0].amount - 0.5) < 0.01)
        k.ready(); k.step(0.3); k.stack(.lettuce)
        #expect(k.serve()?.neatness == 11)                                     // half of 45 points on one of two layers
    }
    @Test func aBottleThatIsOnlyTappedStillGivesADrop() {
        var k = kitchen("kBL")
        k.hold(.ketchup); k.release(.ketchup); k.step(0.3)
        #expect(k.burger == "k" && k.layers[0].amount == Kitchen.drop)
    }
    @Test func aShortLineGoesOnWhereItEnded() {
        var k = kitchen("kBL")
        k.hold(.ketchup); k.release(.ketchup); k.step(0.3)
        k.hold(.ketchup); k.step(0.25 + 0.35); k.release(.ketchup)
        #expect(k.burger == "k" && abs(k.layers[0].amount - 0.6) < 0.01 && !k.has(.wrong(layer: 0, food: .ketchup)))
        k.hold(.ketchup); k.step(0.25 + 0.7); #expect(k.burger == "k" && k.layers[0].amount == 1)
        k.release(.ketchup); k.stack(.ketchup); #expect(k.has(.wrong(layer: 1, food: .ketchup)) == false)         // waits for the beef first
    }
    @Test func aWholeLineIsWholeWhateverTheSteps() {
        for steps in 1 ... 400 {
            var k = kitchen("kBL"); k.hold(.ketchup); k.step(0.25)
            for _ in 0 ..< steps { k.step(0.7 / Double(steps)) }
            k.step(0.001); #expect(k.layers.first?.amount == 1, "\(steps) steps")
        }
    }
    @Test func theBeefWaitsUntilTheLineIsDone() {
        var k = kitchen("kBL"); k.hold(.ketchup); k.release(.ketchup); k.step(0.3)
        k.hold(.ketchup); k.ready(); k.step(0.6); #expect(k.burger == "" && k.load?.stage == .squeezing)
        k.step(0.4); #expect(k.burger == "k"); k.step(0.3); #expect(k.burger == "kB")
    }

    // MARK: Bell and quality

    @Test func anUnfinishedBurgerAsksOnce() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3)
        #expect(k.ring() == .missing(row: 1)); k.step(1.9)
        guard case .served(let s) = k.ring() else { Issue.record("the second ring serves"); return }
        #expect(s.mistakes == 2 && s.quality == 50)
    }
    @Test func theQuestionIsForgottenAfterTwoSecondsAndAfterANewLayer() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3)
        #expect(k.ring() == .missing(row: 1)); k.step(2.1); #expect(k.ring() == .missing(row: 1))
        k.stack(.lettuce); #expect(k.ring() == .missing(row: 2))
    }
    @Test func anEmptyBunIsNeverServed() {
        var k = kitchen("BLk")
        #expect(k.ring() == .empty && k.ring() == .empty && k.order != nil)
        k.stack(.lettuce); k.undo(); k.step(0.4)
        #expect(k.ring() == .empty)
        k.ready(); k.step(0.4); _ = k.serve()
        #expect(k.ring() == .refused(.busy))                                   // no order on the board
    }
    @Test func aWrongLayerCostsPointsAndTheRestStillCounts() {
        var k = kitchen("BLTk"); k.ready(); k.step(0.3)
        k.stack(.tomato); #expect(k.has(.wrong(layer: 1, food: .tomato)) && k.wanted == .lettuce)
        k.stack(.lettuce); k.stack(.tomato); k.stack(.ketchup)
        #expect(k.isComplete && k.burger == "BTLTk")
        let s = k.serve(); #expect(s?.mistakes == 1 && s?.quality == 75 && s?.grade == .good)
    }
    @Test func withoutBeefThereIsNoPush() {
        for order in ["BLk", "BLTOC", "BLBTOk"] {
            var k = kitchen(order)
            for f in Order(order)!.layers where f != .patty { k.hold(f); k.step(1); k.release(f); k.step(0.3) }
            let q = k.serve()?.quality ?? 0
            #expect(Referee.fill(q) == 0 && Referee.push(size: 6, quality: q, lead: 0, highTide: true, golden: true) == 0)
        }
    }
    @Test func aBurgerDoesNotGrowForEver() {
        var k = kitchen("BLk")
        for _ in 0 ..< 9 { k.hold(.tomato); k.step(1); k.release(.tomato); k.step(0.3) }
        #expect(k.layers.isEmpty)                                              // everything waits for the beef
        k.ready(); for _ in 0 ..< 9 { k.hold(.tomato); k.step(1); k.release(.tomato); k.step(0.3) }
        #expect(k.layers.count == 6 && k.hold(.lettuce) == .tooHigh)
        k.undo(); k.step(0.4); #expect(k.hold(.lettuce) == nil)
    }
    @Test func nothingGoesOnAFinishedBurger() {
        var k = kitchen("BLk"); k.ready(); k.step(0.3); k.stack(.lettuce); k.stack(.ketchup)
        #expect(k.isComplete && k.hold(.onion) == .tooHigh)
    }
}
