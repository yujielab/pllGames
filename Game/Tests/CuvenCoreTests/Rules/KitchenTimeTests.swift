import Testing
@testable import CuvenCore

/// Two minutes of wild fingers: often they do the right thing, so that whole burgers come out, and sometimes anything.
struct WildFingers {
    enum Move { case tap(Int), hold(Food), release(Food), cancel(Food), undo, ring, begin(Order), suffer(Prank) }
    private(set) var moves: [(at: Double, move: Move)] = []

    init(seed: UInt32) {
        var dice = Dice(seed: seed), k = Kitchen(), down: [Food] = [], i = 0
        let orders = Referee.orders(&dice)
        func note(_ m: Move, _ k: inout Kitchen) -> Kitchen.Ring? { moves.append((k.time, m)); return Self.make(m, &k) }
        k.warmUp(); _ = note(.begin(orders[0]), &k)
        while k.time < 120 {
            k.step(0.02 + 0.9 * dice.unit() * dice.unit())
            let isSensible = dice.pick(10) < 8, hasRoom = k.tray.count < 3
            let ripe = k.spots.firstIndex { $0.map { ($0.stage == .first || $0.stage == .second && hasRoom) && $0.age > 4.5 } ?? false }
            if isSensible, let ripe { _ = note(.tap(ripe), &k); continue }
            if isSensible, let f = down.last, k.load.map({ $0.food == f && $0.age > 0.4 }) ?? true { down.removeLast(); _ = note(.release(f), &k); continue }
            switch dice.pick(isSensible ? 8 : 20) {
            case 0 ..< 2: if hasRoom, let s = k.spots.firstIndex(where: { $0 == nil }) { _ = note(.tap(s), &k) }
            case 2 ..< 6: if let f = k.order?.layers.dropFirst(k.done).first(where: { $0 != .patty }) { down.append(f); _ = note(.hold(f), &k) }
            case 6 ..< 8: if k.isComplete, case .served = note(.ring, &k) { i += 1; _ = note(.begin(orders[i % orders.count]), &k) }
            case 8 ..< 11: _ = note(.tap(dice.pick(4)), &k)
            case 11, 12: let f = Food.crates[dice.pick(9)]; down.append(f); _ = note(.hold(f), &k)
            case 13: if let f = down.popLast() { _ = note(.cancel(f), &k) }
            case 14, 15: _ = note(.undo, &k)
            case 16: if case .served = note(.ring, &k) { i += 1; _ = note(.begin(orders[i % orders.count]), &k) }
            default: if dice.pick(3) == 0 { _ = note(.suffer(Prank.allCases[dice.pick(4)]), &k) }
            }
        }
    }
    @discardableResult static func make(_ m: Move, _ k: inout Kitchen) -> Kitchen.Ring? {
        switch m {
        case .tap(let i): k.tap(spot: i)
        case .hold(let f): k.hold(f)
        case .release(let f): k.release(f)
        case .cancel(let f): k.cancel(f)
        case .undo: k.undo()
        case .ring: return k.ring()
        case .begin(let o): k.begin(o)
        case .suffer(let p): k.suffer(p)
        }
        return nil
    }
    /// Repeats everything with other steps and tells what happened. `step` gives the length of the next one; before a move it is cut to fit.
    func play(step: () -> Double, check: ((Kitchen, _ news: Int) -> Void)? = nil) -> [String] {
        var k = Kitchen(), log: [String] = [], t = 0.0
        k.warmUp()
        for (at, move) in moves {
            while t < at { let d = min(at - t, step()), before = k.events.count; k.step(d); t = at - t <= d ? at : t + d; check?(k, k.events.count - before) }
            if case .served(let s) = Self.make(move, &k) { log.append("served \(s.quality) \(s.doneness) \(s.neatness) \(s.mistakes)") }
            check?(k, 0)
        }
        return k.events.map(Self.gist) + log + ["\(k.burger) \(k.tray.count) \(k.spots.map { $0.map { "\($0.stage)" } ?? "-" })"]
    }
    /// An event without the last digits.
    static func gist(_ e: Kitchen.Event) -> String {
        switch e {
        case .landed(let i, let f, let how, let x): "landed \(i) \(f) \(how) \(Int((x * 1000).rounded()))"
        case .sauced(let i, let f, let a): "sauced \(i) \(f) \(Int((a * 1000).rounded()))"
        default: "\(e)"
        }
    }
}

/// The same fingers at the same moments must give the same burgers on a slow and on a fast phone, whatever the fingers do.
@Suite struct KitchenTimeTests {
    @Test func longAndShortStepsGiveTheSameBurgers() {
        var events = 0, served = 0
        for seed in 1 ... 20 as ClosedRange<UInt32> {
            let fingers = WildFingers(seed: seed); var dice = Dice(seed: seed)
            let slow = fingers.play { 0.1 }, fast = fingers.play { 1.0 / 120 }, uneven = fingers.play { 0.001 + 0.2 * dice.unit() }
            #expect(slow == fast, "seed \(seed)"); #expect(slow == uneven, "seed \(seed)")
            events += slow.count; served += slow.count { $0.hasPrefix("served") }
        }
        print("events", events, "served", served)
        #expect(events > 20 * 200 && served > 20 * 6)                          // otherwise the fingers were asleep
    }

    /// What must be true at every moment, however wild the fingers are.
    @Test func theKitchenNeverGetsConfused() {
        for seed in 100 ... 140 as ClosedRange<UInt32> {
            var wrong: [String] = []
            func must(_ isTrue: Bool, _ what: String) { if !isTrue { wrong.append(what) } }
            _ = WildFingers(seed: seed).play(step: { 0.05 }) { k, news in
                must(k.done == k.layers.count { $0.isRight }, "rows are counted right")
                if let o = k.order {
                    must(k.layers.count <= o.size + 3, "the burger is not endless")
                    must(k.layers.filter(\.isRight).map(\.food) == Array(o.layers.prefix(k.done)), "right layers are the order")
                } else { must(k.layers.isEmpty && k.load == nil, "an empty board") }
                must(k.tray.count <= 3, "the tray holds three")
                if k.wanted == .patty, let l = k.load { must(l.stage == .carrying || l.stage == .hanging || k.goesOn(l.food), "nothing falls into the place of a patty") }
                if let l = k.load { must(0 ... 1 ~= l.amount && 0 ... 1 ~= l.fall && abs(l.offset) <= 34.001, "the load is where it can be") }
                must(k.layers.allSatisfy { ($0.food == .patty) == ($0.beef != nil) }, "every patty has a taste")
                must(news < 12, "no flood of events")
            }
            #expect(wrong.isEmpty, "seed \(seed): \(Set(wrong))")
        }
    }
    @Test func thePhoneMaySleepForAMinute() {
        var k = Kitchen(); k.warmUp(); k.begin(Order("BLk")!); k.hold(.lettuce); k.step(60)
        #expect(abs(k.time - 60) < 0.001 && k.spots.allSatisfy { $0 == nil } && k.load?.stage == .hanging)
    }
}
