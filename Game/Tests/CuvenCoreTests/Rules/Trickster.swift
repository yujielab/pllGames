@testable import CuvenCore

/// Somebody who tries to win without cooking properly. His hands are as quick as those of a practised player, they never miss, and no prank ever hurts him.
struct Trickster: MatchPlayer {
    enum Trick: CaseIterable, Sendable {
        /// No trick at all: the same hands cook as they should. The others are measured by him.
        case none
        /// Drops one leaf on the bun and rings, again and again.
        case bell
        /// Never touches the griddle.
        case noBeef
        /// Rings when only the last layer is missing.
        case leavesOneOut
        /// Lets go of every crate at once.
        case quickTaps
        /// Takes every side off as soon as the spatula allows it.
        case flipsEarly
    }
    let trick: Trick, seat: Int
    private(set) var kitchen: Kitchen
    private let rules: Rules
    private var match = 0, number = 0, place = 0, time = 0.0, rightAt = 0.0, leftAt = 0.0, isDone = false
    /// What the right thumb rests on, and until when.
    private var holds: (food: Food, until: Double)?

    init(_ t: Trick, seat: Int, rules: Rules = .standard) { trick = t; self.seat = seat; self.rules = rules; kitchen = Kitchen(rules: rules) }

    mutating func prepare(match m: Int, _ g: Wire.Game, ducks n: Int) {
        kitchen = Kitchen(rules: rules.with(ducks: n)); kitchen.warmUp(); match = m; place = 0; time = 0; rightAt = 0.3; leftAt = 0; holds = nil; isDone = false; begin(g)
    }
    private mutating func begin(_ g: Wire.Game) { if let o = Order(g.orders[place % g.orders.count]) { kitchen.begin(Referee.ticket(o, begunAt: Int(time * 1000), rules)) } }

    mutating func live(until t: Double, _ g: Wire.Game, other: Wire.Pose) -> [Wire.Up] {
        kitchen.step(t - time); time = t; kitchen.events = []
        var says: [Wire.Up] = []
        guard time * 1000 < Double(g.dur) else { if !isDone { isDone = true; number += 1; says.append(.done(n: number, match: match)) }; return says }
        for i in 0 ... 1 where g.fill[seat][i] >= 100 && Referee.impact(at: Int(time * 1000), last: nil, rules) != nil { number += 1; says.append(.prank(n: number, match: match, token: i)) }
        if trick != .noBeef, time >= leftAt { cookBeef() }
        if let h = holds {
            if time >= h.until { kitchen.release(h.food); holds = nil; rightAt = time + 0.35 }
        } else if time >= rightAt, kitchen.load == nil {
            if isReady { ring(g, &says) } else { stack() }
        }
        return says
    }
    private var isReady: Bool {
        guard let o = kitchen.order else { return false }
        return switch trick {
        case .bell: !kitchen.layers.isEmpty
        case .noBeef: kitchen.wanted == .patty && !kitchen.layers.isEmpty
        case .leavesOneOut: kitchen.done >= o.size - 1
        case .none, .quickTaps, .flipsEarly: kitchen.isComplete
        }
    }
    private mutating func ring(_ g: Wire.Game, _ says: inout [Wire.Up]) {
        rightAt = time + 0.25                                                  // an unfinished burger needs a second ring
        guard case .served(let s) = kitchen.ring() else { return }
        number += 1; says.append(.serve(n: number, match: match, order: place, quality: s.quality, at: Int(time * 1000)))
        place += 1; rightAt = time + 0.5; begin(g)
    }
    private mutating func stack() {
        var next = kitchen.wanted
        if trick == .bell || trick == .noBeef && next == .patty { next = .lettuce }      // an empty bun is not taken
        guard let f = next, f != .patty else { return }
        guard kitchen.hold(f) == nil else { rightAt = time + 0.2; return }
        holds = (f, time + (f.isSauce ? 0.97 : trick == .quickTaps || trick == .bell ? 0.05 : 0.85))
    }
    private mutating func cookBeef() {
        for (i, p) in kitchen.spots.enumerated() {
            guard let p, p.stage == .first || p.stage == .second, p.age >= (trick == .flipsEarly ? 3.6 : 5), kitchen.tap(spot: i) == nil else { continue }
            leftAt = time + 0.35; return
        }
        if kitchen.spots.count(where: { $0 != nil }) + kitchen.tray.count < 3, let i = kitchen.spots.firstIndex(where: { $0 == nil }), kitchen.tap(spot: i) == nil { leftAt = time + 0.35 }
    }
}
