import Testing
@testable import CuvenCore

/// Whole matches over lines that are slow, jerky, broken, or deliver everything twice. Whatever happens on the way:
/// both phones end with the same numbers, every burger and every prank is told exactly once, and nothing hangs.
@MainActor @Suite struct LineTests {
    struct Weather: Sendable, CustomTestStringConvertible {
        var name: String, delay: Double, jitter = 0.0, loss = 0.0, isDouble = false
        /// Every so many seconds the guest's line breaks for `cut` seconds, now and then by going to another app.
        var every = 0.0, cut = 0.0
        var testDescription: String { name }
    }
    nonisolated static let weathers = [
        Weather(name: "at home", delay: 0.01), Weather(name: "far away", delay: 0.15, jitter: 0.1), Weather(name: "in the train", delay: 0.06, jitter: 0.3, loss: 0.05),
        Weather(name: "everything twice", delay: 0.04, jitter: 0.05, isDouble: true), Weather(name: "short breaks", delay: 0.04, jitter: 0.05, every: 7, cut: 1.2),
        Weather(name: "long breaks", delay: 0.05, jitter: 0.1, loss: 0.02, isDouble: true, every: 20, cut: 9)
    ]
    static var rules: Rules {
        var r = Rules.standard
        r.match.length = 60_000; r.match.highTide = 48_000; r.match.knockoutFrom = 60_000; r.match.firstServe = 500; r.match.serveGap = 200
        r.golden.from = 20_000; r.golden.to = 26_000; r.pranks.gap = 1500; r.pranks.last = 7000; r.pranks.answer = 3000
        return r
    }
    /// A player without hands: rings, throws and answers at random, by the clock of his own phone.
    @MainActor final class Cook {
        let phone: TestPhone; var dice: Dice, bell = 1.0, answers: [(at: Double, p: Int)] = [], isGoldTried = false, served = 0, shown: [Int: Int] = [:]
        init(_ p: TestPhone, seed: UInt32) { phone = p; dice = Dice(seed: seed) }
        func play(_ new: [RoomClient.Event]) {
            let c = phone.client!
            for e in new {
                if case .prank(let f) = e { shown[f.p, default: 0] += 1; if f.from != c.me.rawValue { answers.append((Double(f.hit) / 1000 + 0.2 + dice.unit(), f.p)) } }
                if case .answered(let o, _) = e { answers.removeAll { $0.p == o.p } }                // it met another one in the air, or the room had no more patience
            }
            guard let g = c.room?.g, let ms = c.matchTime, ms > 0 else { return }
            let t = ms / 1000
            for a in answers where t >= a.at { c.answer(a.p, countered: dice.pick(2) == 0) }
            answers.removeAll { t >= $0.at }
            guard t < 60 else { return c.done() }
            if t >= bell {
                bell = t + 0.5 + 1.5 * dice.unit(); let isGold = !isGoldTried && ms > Double(g.gold.at) + 300 && g.gold.w == -1; isGoldTried = isGoldTried || isGold; served += 1
                c.serve(order: isGold ? Referee.golden : c.nextOrder, quality: 70 + dice.pick(31))
            }
            guard !c.arePranksOver else { return }
            for i in 0 ... 1 where g.fill[c.me.rawValue][i] == 100 && !c.isPending(token: i) && c.state == .online && dice.pick(30) == 0 { c.throwPrank(token: i) }
        }
    }

    @Test(arguments: weathers, [1, 2, 3] as [UInt32]) func aWholeMatch(_ w: Weather, seed: UInt32) {
        let room = TestRoom(seed: seed, rules: Self.rules), a = room.phone(delay: w.delay), b = room.phone(delay: w.delay)
        for p in [a, b] { p.jitter = w.jitter; p.loss = w.loss; p.isDouble = w.isDouble }
        a.client.open(chef: 0); room.run(5) { a.client.state == .online }; b.client.join(TestRoom.code, chef: 1); room.run(5) { b.client.state == .online }
        a.client.ready(true); b.client.ready(true); room.run(5) { a.client.room?.isPlaying == true && b.client.room?.isPlaying == true }
        let cooks = [Cook(a, seed: seed * 7), Cook(b, seed: seed * 13)]; a.plays = cooks[0].play; b.plays = cooks[1].play
        var breaks = 0, apart = 0.0
        func watch() -> Bool {
            if a.client.state == .online, b.client.state == .online, let x = a.client.matchTime, let y = b.client.matchTime, x > 0 { apart = max(apart, abs(x - y)) }
            return a.client.room?.ph == .result && b.client.room?.ph == .result
        }
        if w.every > 0 {
            while a.client.matchTime ?? 99_999 < 50_000 {
                room.run(w.every, until: watch); breaks += 1
                if breaks % 3 == 0 { b.isAsleep = true; room.run(w.cut); b.isAsleep = false } else { b.isCut = true; room.run(w.cut); b.isCut = false }
            }
        }
        room.run(90, until: watch); room.run(1)
        let g = a.client.room!.g!, r = g.res!
        #expect(b.client.room?.g == g && r.why == .time && r.gone == nil)
        #expect(r.serves == cooks.map(\.served) && room.gaps == 0, "every burger counts once")
        #expect(apart < 40 + 1000 * w.jitter * 0.5, "the clocks run together")
        for p in [a, b] {
            let e = p.events, tides = e.compactMap { if case .tide(let t) = $0 { t } else { nil } }, pranks = e.compactMap { if case .prank(let f) = $0 { f.p } else { nil } }
            let outs = e.compactMap { x -> (Wire.Out, Wire.Flight?)? in if case .answered(let o, let f) = x { (o, f) } else { nil } }
            let told: [Int] = [tides.count { $0.seat == 0 }, tides.count { $0.seat == 1 }]
            #expect(told == r.serves && tides.last?.tide == r.tide && tides.last?.serves == r.serves)
            for s in 0 ... 1 { let o = tides.filter { $0.seat == s && $0.o != Referee.golden }.map(\.o); #expect(o == Array(0 ..< o.count), "in the right order") }
            #expect(tides.count { $0.gold == 1 } == (g.gold.w == -1 ? 0 : 1))
            #expect(Set(pranks).count == pranks.count && pranks == pranks.sorted())
            let over: [Int] = outs.map { $0.0.p }.filter { $0 != 0 }, once: Set<Int> = Set(over); #expect(over.count == once.count)
            let hits: Int = outs.count { $0.0.r == 0 }, met: Int = outs.count { $0.0.r == 2 }, landed: Int = r.landed[0] + r.landed[1]
            #expect(hits == landed && outs.last?.0.landed == r.landed && met % 2 == 0)
            #expect(e.count { if case .starting = $0 { true } else { false } } == 1 && e.count { if case .ended = $0 { true } else { false } } == 1)
            let line = e.filter { $0 == .lost || $0 == .back }; #expect(line.enumerated().allSatisfy { $1 == ($0 % 2 == 0 ? .lost : .back) } && line.count % 2 == 0)
            #expect(p.client.state == .online && p.client.queue.isEmpty)
            if w.every == 0 { #expect(!e.contains { if case .refused(let no) = $0 { no != "late" || w.loss == 0 } else { false } }, "nothing looks possible that the room will not accept") }
        }
        let over = a.events.count { if case .answered = $0 { true } else { false } }
        let isEachShownOnce: Bool = cooks.allSatisfy { c in c.shown.values.allSatisfy { $0 == 1 } }
        #expect(isEachShownOnce && r.serves[0] > 15 && (w.every > 0 || over > 4))
        if w.every > 0 { #expect(b.events.contains(.back) && !a.events.contains(.lost)) }
    }
}
