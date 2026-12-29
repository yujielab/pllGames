/// What the computer does between two matches, when nobody cooks: it wants to play on, chooses what the loser gets on his head, makes faces, and pokes back.
struct ComputerManners {
    /// Milliseconds after the end of a match: until it wants to play again, until it has chosen a topping, until the lid has closed the pile on somebody's head,
    /// and until it finds that nothing happens. First the loser goes under and everybody laughs, so it holds back for a while.
    private static let ready = 5_000, chosen = 7_500, lid = 8_000, bored = 17_000
    private var dice: Dice
    /// What it is going to do, and when, on the referee's clock.
    private var plans: [(at: Int, what: Wire.Up)] = []
    /// The last match whose end it has seen, and what lay on somebody's head when it looked last.
    private var match = 0, pile: Wire.Pile?

    init(seed: UInt32) { dice = Dice(seed: seed) }

    /// The referee has told how things stand.
    mutating func sees(_ r: Wire.Room) {
        let last = pile; pile = r.pile
        guard r.ph == .result, let end = r.g?.res else { return plans = [] }
        let hasWon = end.w == r.you, laughs = Wire.Up.tease(r.pile?.seat == r.you ? 0 : 1)       // whoever has something new on his head sticks out his tongue, the others laugh
        if r.m != match {
            match = r.m
            plan(.ready(match: r.m, on: true), r.now + Self.ready, 1500)
            if let o = r.offer, o.by == r.you { plan(.hat(match: r.m, dice.pick(3)), min(r.now + Self.chosen, o.until - 1500), 1500) }
            if end.w >= 0, r.pile?.of.last == Evening.lid { plan(laughs, r.now + Self.lid, 1000) }
            let faces = hasWon ? [2, 2, 6] : [3, 3, 5]                           // the winner shows off, the loser pokes: he wants his revenge
            plan(.tease(faces[dice.pick(3)]), r.now + Self.bored, 1500)
        } else if r.pile != last { plan(laughs, r.now + 700, 600) }
        // Nobody waits for a computer.
        if r.seats[1 - r.you]?.rdy == true, let i = plans.firstIndex(where: { if case .ready = $0.what { true } else { false } }) { plans[i].at = min(plans[i].at, r.now + 300) }
    }
    /// Somebody has made a face at it, or poked it. It does not take that lying down, but it does not answer every time. Now and then it pokes at the same moment.
    mutating func isTeased(_ k: Int, now: Int) {
        guard k != Wire.bump, !plans.contains(where: { if case .tease = $0.what { $0.at < now + 1500 } else { false } }), dice.pick(100) < 75 else { return }
        if k == 3, dice.pick(100) < 25 { return plan(.tease(3), now + 100, 200) }
        plan(.tease(k == 3 && dice.pick(100) < 65 ? 3 : dice.pick(3)), now + 500, 500)
    }
    private mutating func plan(_ u: Wire.Up, _ at: Int, _ spread: Int) { plans.append((at + dice.pick(spread), u)) }

    /// What it says now.
    mutating func speaks(_ now: Int) -> [Wire.Up] {
        let due = plans.filter { $0.at <= now }; plans.removeAll { $0.at <= now }; return due.map(\.what)
    }
}
