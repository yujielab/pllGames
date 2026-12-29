import Testing
@testable import CuvenCore

/// Gold, good, flaw, wrong: what the ticket and the sounds say must be true, and it must be what the bell says in the end.
@Suite struct MarkTests {
    typealias Mark = Kitchen.Mark
    /// A burger with layers of any kind lies on the board.
    private func burger(_ dice: inout Dice) -> Kitchen {
        var k = kitchen(["BLk", "LBT", "kLBC", "BLBTk", "OkBLBE"][dice.pick(5)]); let rows = k.order!.layers
        for f in rows {
            let isFine = dice.pick(3) > 0
            if f == .patty { let l = isFine ? 0 : dice.pick(9); k.layers.append(Kitchen.Layer(food: f, offset: 0, amount: 1, beef: Kitchen.Beef(loss: l), isRight: true)) }
            else if f.isSauce { k.layers.append(Kitchen.Layer(food: f, offset: 0, amount: isFine ? 1 : 0.9 + 0.1 * dice.unit(), isRight: true)) }
            else { k.layers.append(Kitchen.Layer(food: f, offset: (isFine ? 4 : 9) * (2 * dice.unit() - 1), amount: 1, isRight: true)) }
        }
        k.done = rows.count; return k
    }

    @Test func aHundredMeansNothingButGold() {
        var dice = Dice(seed: 5), golden = 0
        for _ in 0 ..< 3000 {
            let k = burger(&dice), s = k.judge(); golden += s.quality == 100 ? 1 : 0
            #expect(s.marks == k.marks && s.marks.count == k.done && (s.quality == 100) == s.marks.allSatisfy { $0 == .gold } && (s.reason == nil) == (s.quality == 100))
            #expect(s.reason.map { $0.mark == s.marks.max { $0.rawValue < $1.rawValue } } ?? true)
        }
        #expect(300 ... 2700 ~= golden)
    }
    @Test func theLimitsAreThoseOfTheRules() {
        var k = kitchen("BLTk"); let q = Rules.standard.quality; k.done = 2
        func mark(_ offset: Double) -> Mark { k.mark(Kitchen.Layer(food: .lettuce, offset: offset, amount: 1, isRight: true)) }
        #expect(mark(Double(q.neatFree)) == .gold && mark(-Double(q.neatFree)) == .gold && mark(Double(q.neatFree) + 0.1) == .good && mark(Double(q.neatZero)) == .flaw)
        #expect(k.landing(Double(q.neatFree)) == .neat && k.landing(Double(q.neatFree) + 0.1) == .fine)          // a neat sound is a golden tick
        #expect(k.mark(loss: 0) == .gold && k.mark(loss: q.flaw) == .good && k.mark(loss: q.flaw + 1) == .flaw)
        #expect(k.mark(Kitchen.Layer(food: .pickles, offset: 0, amount: 1, isRight: false)) == .wrong)
    }
    /// The same pink patty never gets an orange scribble on one ticket and a green tick on the next.
    @Test func aPattyHasOneMarkHoweverManyThereAre() {
        let pink = Kitchen.Layer(food: .patty, offset: 0, amount: 1, beef: .init(loss: 8, look: .pale), isRight: true)
        #expect(kitchen("BLk").mark(pink) == .flaw && kitchen("BBLk").mark(pink) == .flaw)
    }
    @Test func theTicketTicksRowAfterRow() {
        var k = kitchen("BLTk"); #expect(k.marks.isEmpty)
        k.ready(); k.step(0.4); #expect(k.marks == [.gold])
        k.stack(.pickles); #expect(k.marks == [.gold, .wrong])                  // the cross stands where the lettuce should lie
        k.undo(); k.step(0.5); #expect(k.marks == [.gold])
        k.stack(.pickles); k.stack(.lettuce); #expect(k.marks.count == 2 && k.marks[1] != .wrong)               // built over it: the row is right, the mistake stays inside
        k.hold(.tomato); k.step(0.26); k.release(.tomato); k.step(0.3); #expect(k.marks.last == .flaw)
    }
    @Test func theSlipNamesWhatCostMost() {
        var k = kitchen("BLT"); k.ready(); k.step(0.4); k.stack(.lettuce)
        guard case .missing = k.ring() else { Issue.record("nothing is missing"); return }
        k.step(0.5); guard case .served(let early) = k.ring() else { Issue.record("rings twice"); return }
        #expect(early.reason == Kitchen.Reason(mark: .wrong, food: .tomato))
        k = kitchen("BLT"); k.tray.append(Kitchen.Beef(loss: 12, look: .dark)); k.step(0.4); k.stack(.lettuce); k.stack(.tomato)
        #expect(k.serve()?.reason == Kitchen.Reason(mark: .flaw, food: .patty))
        k = kitchen("BLT"); k.tray.append(Kitchen.Beef(loss: 12, look: .dark)); k.step(0.4); k.stack(.onion); k.stack(.lettuce); k.stack(.tomato)
        #expect(k.serve()?.reason == Kitchen.Reason(mark: .wrong, food: .onion))
    }
}
