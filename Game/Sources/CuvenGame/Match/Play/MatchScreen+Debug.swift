import CuvenCore

/// Commands for pictures and tests.
extension MatchScreen {
    /// tide 0.5 · left 25 · chefs 1 2 · floats gull 0.4 ink 1 · parcels 2 · moment <name> [values] · state (what a robot player has to know, as JSON) · boxes (its controls)
    func debug(_ w: [String]) {
        func number(_ i: Int) -> Double { w.count > i ? Double(w[i]) ?? 0 : 0 }
        func prank(_ i: Int) -> Prank { Prank.allCases.first { w.count > i && "\($0)" == w[i] } ?? Prank(rawValue: Int(number(i))) ?? .gull }
        switch w.first {
        case "tide": table.tide = number(1)
        case "left": table.left = number(1); table.clock = 180 - number(1)
        case "chefs": table.me = Chef(wire: Int(number(1))); table.rival = Chef(wire: Int(number(2)))
        case "floats": table.floats = [1, 3].map { Float2(prank($0), fill: min(1, number($0 + 1)), isFull: number($0 + 1) >= 1) }
        case "parcels": table.parcels = Int(number(1))
        case "moment": moment(Array(w.dropFirst()))
        case "state": services.announce(state)
        case "boxes": services.announce(boxes)
        default: break
        }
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
        case "count": say(.count(number))
        case "push": table.tide = max(-1, min(1, table.tide + (who == .me ? 0.12 : -0.12))); say(.pushed(by: who, quality: 92, amount: 0.12, golden: false))
        case "lead": say(.lead(who))
        case "golden": if let o = Order("BCLTh") { table.golden = (o, side == .me); say(.goldenCalls(o)) }
        case "goldenwon": table.golden = nil; say(.goldenWon(who))
        case "hightide": table.left = 30; say(.highTide)
        case "seconds": say(.seconds(number))
        case "full": table.floats[0] = Float2(kind, fill: 1, isFull: true); say(.floatFull(slot: 0, kind))
        case "send": say(.thrown(kind, by: .me, slot: 0, leg: 0))
        case "incoming": arrive(in: 1.8)
        case "strikes": arrive(in: 0)
        case "countered": if who == .me { table.defence = nil }; say(.countered(kind, by: who))
        case "suffered":
            if who == .me { table.defence = nil; if case .stolen(let l) = table.kitchen.suffer(kind) { table.loot = l } else { table.loot = nil } }
            say(.suffered(kind, by: who)); flush()
        case "away": if who == .me { table.isOffline = true } else { table.isRivalAway = true }; table.patience = 20; say(.away(who, true))
        case "back": table.isOffline = false; table.isRivalAway = false; table.patience = nil; say(.away(who, false))
        case "parked": table.parcels += 1; say(.parked)
        case "posted": table.parcels = max(0, table.parcels - 1); say(.posted)
        case "ko": table.tide = who == .me ? 1 : -1; say(.knockOut(winner: who))
        case "time": say(.timeUp(winner: side))
        default: break
        }
    }

    // MARK: For robots

    private var state: String {
        let k = table.kitchen, target = pranks.point(.intruder)
        let spots = k.spots.indices.map { i in k.spots[i].map { #"["\#($0.stage)",\#(k.flag(i))]"# } ?? "null" }.joined(separator: ",")
        let load = k.load.map { #"{"food":"\#($0.food.code)","stage":"\#($0.stage)","offset":\#($0.offset),"age":\#($0.age),"released":\#($0.isReleased)}"# } ?? "null"
        let floats = table.floats.map { #"["\#($0.kind)",\#($0.isFull ? 1 : $0.fill)]"# }.joined(separator: ",")
        let defence = table.defence.map { #"{"kind":"\#($0.kind)","age":\#($0.age),"outcome":"\#($0.outcome.map { "\($0)" } ?? "")","ink":\#($0.ink),"x":\#(Double(target?.x ?? -1)),"y":\#(Double(target.map { window.height - $0.y } ?? -1))}"# } ?? "null"
        return #"{"clock":\#(table.clock),"left":\#(table.left),"tide":\#(table.tide),"running":\#(course.isRunning),"order":"\#(k.order?.text ?? "")","done":\#(k.done),"wrong":\#(k.layers.count { !$0.isRight }),"complete":\#(k.isComplete),"stunned":\#(k.isStunned),"golden":\#(table.golden != nil),"tray":\#(k.tray.count),"spots":[\#(spots)],"load":\#(load),"waiting":\#(k.waiting != nil),"floats":[\#(floats)],"defence":\#(defence),"serves":[\#(table.serves.me),\#(table.serves.rival)],"parcels":\#(table.parcels)}"#
    }
    private var boxes: String {
        func text(_ b: Box) -> String { "[\(b.x),\(b.y),\(b.w),\(b.h)]" }
        let l = table.layout, crates = zip(Food.crates, l.crates).map { #""\#($0.code)":\#(text($1))"# }.joined(separator: ",")
        return #"{"spots":[\#(l.spots.map(text).joined(separator: ","))],"floats":[\#(l.tokens.map(text).joined(separator: ","))],"crates":{\#(crates)},"bell":\#(text(l.bell)),"burger":\#(text(l.burger)),"menu":\#(text(l.menu))}"#
    }
}
