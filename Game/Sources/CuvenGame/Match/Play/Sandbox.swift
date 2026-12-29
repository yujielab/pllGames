import CuvenCore

/// A match without a rival, for pictures and tests: my kitchen works, everything else comes from debug commands (`MatchScreen.debug`).
final class Sandbox: Course {
    weak var match: MatchScreen!
    private var orders: [Order] = [], count = 4
    var isRunning: Bool { table.clock > 0 }
    var cooks: [Chef] { Chef.allCases }

    func build() { var dice = Dice(seed: 7); orders = Referee.orders(&dice); table.kitchen.warmUp() }
    func opened() { next() }
    private func next() {
        let o = orders[(table.number - 1) % orders.count]; table.next = orders[table.number % orders.count]
        table.kitchen.begin(o); match.say(.order(o, golden: false))
    }
    func update(_ dt: Double) {
        table.clock += dt; if table.clock > 0 { table.left = max(0, table.left - dt) }
        let c = Int((-table.clock).rounded(.up)); if c < count, c >= 0, c <= 3 { count = c; match.say(.count(c)) }
    }
    func served(_ s: Kitchen.Served) {
        table.serves.me += 1; table.tide = min(1, table.tide + 0.08); match.say(.pushed(by: .me, quality: s.quality, amount: 0.08, golden: false))
        if let o = table.kitchen.parked?.order, table.kitchen.unpark() { table.golden = nil; return match.say(.order(o, golden: false)) }
        table.number += 1; next()
    }
    func send(_ i: Int) -> Kitchen.Refusal? {
        let f = table.floats[i]; table.floats[i] = Float2(f.kind); match.say(.thrown(f.kind, by: .me, slot: i, leg: 0)); return nil
    }
    /// A fish that was sent back leaves at once.
    func answered(_ d: Defence) { if d.kind == .fish, d.outcome == .countered { match.say(.thrown(.fish, by: .me, slot: nil, leg: d.flight.leg + 1)) } }
    func openMenu() { match.stage.present(MatchMenu(isPractice: false) {}) }
}
