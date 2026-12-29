import CuvenCore

/// Commands for pictures and tests.
extension MatchScreen {
    /// tide 0.5 · left 25 · chefs 1 2 · floats gull 0.4 ink 1 · rivalfloats 2 · parcels 2 · ping 600 · hint tomato | bell | spot 2 | nothing
    /// streak 3 0 · ducks 2 0 (mine, his) · pile me LTO | rival LE^ | gull LE^ | none · rivalorder BCLT 2 (and how many layers lie on his bun)
    /// step <smash|flip|lift|hold|drop|sauce|bell|tide|gull|prank|real> (in the lesson) · tip <smash|flip|lift|hold|drop|bell|send|gull|ink|wave|fish|undo> (in a practice match)
    /// moment struck rival gull [returned] · moment gone me gull · match 2 (its number: which ending is played)
    /// order [golden] BCLTKPhEs · lay 3 | wrong (the next layers lie on the bun at once) · moment <name> [values]
    func debug(_ w: [String]) {
        func number(_ i: Int) -> Double { w.count > i ? Double(w[i]) ?? 0 : 0 }
        func prank(_ i: Int) -> Prank { Prank.allCases.first { w.count > i && "\($0)" == w[i] } ?? Prank(rawValue: Int(number(i))) ?? .gull }
        switch w.first {
        case "tide": table.tide = number(1)
        case "left": table.left = number(1); table.clock = 180 - number(1)
        case "chefs": table.me = Chef(wire: Int(number(1))); table.rival = Chef(wire: Int(number(2)))
        case "floats": table.floats = [1, 3].map { Float2(prank($0), fill: min(1, number($0 + 1)), isFull: number($0 + 1) >= 1) }
        case "parcels": table.parcels = Int(number(1))
        case "rivalfloats": table.rivalFloats = Int(number(1))
        case "ping": table.ping = number(1)
        case "streak": table.streak = (Int(number(1)), Int(number(2)))
        case "number": table.matchNumber = Int(number(1))
        case "ducks": table.ducks = (Int(number(1)), Int(number(2)))
        case "pile": let of = w.count > 2 ? w[2] : nil; table.gullWears = w.contains("gull") ? of : nil; table.pile = w.contains("gull") ? nil : of.map { (w[1] == "me" ? .me : .rival, $0) }
        case "rivalorder": table.rivalOrder = w.count > 1 ? Order(w[1]) : nil; table.pose.b = Int(number(2))
        case "order":
            guard let o = w.last.flatMap(Order.init) else { return }
            let isGold = w.contains("golden"); if isGold { table.golden = (o, true); table.kitchen.park() }
            table.kitchen.begin(o); say(.order(o, golden: isGold))
        case "lay":
            if w.contains("wrong") { lay(Food.crates.first { $0 != table.kitchen.wanted && !$0.isSauce }) } else { for _ in 0 ..< max(1, Int(number(1))) { lay(table.kitchen.wanted) } }
            flush()
        case "hint": kitchen.hint = w.count < 2 ? nil : w[1] == "bell" ? .bell : w[1] == "spot" ? .spot(Int(number(2))) : Food.allCases.first { "\($0)" == w[1] }.map { .crate($0) }
        case "moment": moment(Array(w.dropFirst()))
        case "step": (course as? LessonCourse)?.debug(w.last ?? "")
        case "tip": (course as? RoomCourse)?.hints.debug(w.last ?? "")
        case "fx": table.fx.debug(Array(w.dropFirst()))
        case "gag": laughs.debug(Array(w.dropFirst()))
        default: break
        }
    }
    /// The kitchen runs ahead until this layer lies on the bun.
    private func lay(_ food: Food?) { if let food, table.kitchen.load == nil { Self.lay(food, in: &table.kitchen) } }
    private static func lay(_ food: Food, in k: inout Kitchen) {
        let count = k.layers.count
        for _ in 0 ..< 4000 where k.layers.count == count {
            if food == .patty { if k.tray.isEmpty { if let i = k.spots.firstIndex(where: { $0 != nil }) { if k.flag(i) >= 1 { k.tap(spot: i) } } else { k.tap(spot: 0) } } }
            else if let l = k.load { if food.isSauce ? l.amount >= 1 : l.stage == .hanging && abs(l.offset) < 3 { k.release(food) } } else { k.hold(food) }
            k.step(1 / 120)
        }
    }
    /// A finished burger of this quality: `served 87 [pale|dark|crooked|wrong]`. The words say what has cost the points.
    private func served(_ quality: Int, _ w: [String]) {
        var k = Kitchen(); k.begin(Order([.patty])); Self.lay(.patty, in: &k)
        guard case .served(var s) = k.ring() else { return }
        let lost = 100 - quality
        s.quality = quality; s.grade = Referee.grade(quality); if !table.kitchen.layers.isEmpty { s.layers = table.kitchen.layers }; s.neatness = w.contains("crooked") ? lost : 0; s.mistakes = w.contains("wrong") ? lost : 0; s.doneness = s.neatness + s.mistakes > 0 ? 0 : lost
        for i in s.layers.indices where s.layers[i].beef != nil { s.layers[i].beef = Kitchen.Beef(loss: s.doneness, look: w.contains("pale") ? .pale : w.contains("dark") ? .dark : .good) }
        if lost > 0, let i = s.layers.lastIndex(where: { ($0.beef != nil) == (s.doneness > 0) }) ?? s.layers.indices.last {
            if s.mistakes > 0 { s.layers[i].isRight = false }; if s.neatness > 0 { s.layers[i].offset = 40 }
            s.reason = Kitchen.Reason(mark: table.kitchen.mark(s.layers[i]), food: s.layers[i].food)
        }
        s.marks = s.layers.map { table.kitchen.mark($0) }
        table.count(quality, of: .me); say(.served(s))
    }
    /// The name of the moment, then a side (me, rival), a prank (gull, ink, wave, fish) or a number, in any order.
    private func moment(_ w: [String]) {
        let side: Side? = w.contains("rival") ? .rival : w.contains("me") ? .me : nil, who = side ?? .me
        let kind = Prank.allCases.first { w.contains("\($0)") } ?? .gull, number = w.lazy.compactMap(Int.init).first ?? 0
        func arrive(in seconds: Double) {
            face(Defence(Wire.Flight(p: 1, k: kind.rawValue + 1, from: 1, hit: Int((table.clock + seconds) * 1000), leg: number), matchTime: table.clock))
        }
        switch w.first {
        case "opening": say(.opening)
        case "teased": say(.teased(by: who))
        case "poked": say(.poked(w.contains("wave") ? .bigWave : w.contains("clock") ? .clock : w.contains("ticket") ? .ticket : w.contains("tray") ? .tray : side.map(Place.porthole) ?? .rivalChef))
        case "count": say(.count(number))
        case "push":                                                                                                    // push rival 40 [golden]
            let q = number > 0 ? number : 92, by = who == .me ? 1.0 : -1, isGold = w.contains("golden")
            let a = Double(Referee.push(size: 4, quality: q, lead: Int(table.tide * by * 1000), highTide: table.isHighTide, golden: isGold)) / Double(Referee.full)
            if who == .rival { table.count(q, of: .rival) }; table.tide = max(-1, min(1, table.tide + by * a)); say(.pushed(by: who, quality: q, amount: a, golden: isGold))
        case "lead": say(.lead(who))
        case "missing": say(.missing(row: number))
        case "served": served(number, w)
        case "golden": if let o = Order("BCLTh") { table.golden = (o, side == .me); say(.goldenCalls(o)) }
        case "goldensoon": say(.goldenSoon)
        case "pranksover": table.arePranksOver = true; say(.pranksOver)
        case "praised": say(.praised)
        case "goldenwon": table.golden = nil; say(.goldenWon(who))
        case "hightide": table.left = 30; say(.highTide)
        case "seconds": say(.seconds(number))
        case "full": table.floats[0] = Float2(kind, fill: 1, isFull: true); say(.floatFull(slot: 0, kind))
        case "send": say(.thrown(kind, by: .me, slot: 0, leg: 0))
        case "incoming": arrive(in: 1.8)
        case "crash":                                                                                                   // crash <his> <mine>
            let k = w.compactMap { n in Prank.allCases.first { "\($0)" == n } }; table.defence = nil; say(.crashed(his: k.first ?? .gull, mine: k.count > 1 ? k[1] : .ink))
        case "strikes": arrive(in: 0)
        case "countered": if who == .me { table.defence = nil }; say(.countered(kind, by: who))
        case "struck": say(.struck(who, kind, returned: w.contains("returned")))
        case "gone": say(.gone(who, kind))
        case "suffered":
            if who == .me { table.defence = nil; if case .stolen(let l) = table.kitchen.suffer(kind) { table.loot = l } else { table.loot = nil } }
            say(.suffered(kind, by: who)); flush()
        case "away": if who == .me { table.isOffline = true } else { table.isRivalAway = true }; table.patience = 20; say(.away(who, true))
        case "back": table.isOffline = false; table.isRivalAway = false; table.patience = nil; say(.away(who, false))
        case "parked": table.parcels += 1; say(.parked)
        case "posted": table.parcels = max(0, table.parcels - 1); say(.posted)
        case "ko": table.tide = who == .me ? 1 : -1; say(.knockOut(winner: who))
        case "zero": say(.zero); say(.lastBite(.me, table.kitchen.layers)); say(.lastBite(.rival, table.rivalOrder?.layers.prefix(3).map(Kitchen.Layer.seen) ?? []))
        case "time": say(.timeUp(winner: side))
        default: break
        }
    }
}
