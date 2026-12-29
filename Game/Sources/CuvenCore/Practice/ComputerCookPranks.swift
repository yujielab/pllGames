/// The computer throws pranks and answers those of the other one, now and then with a prank of its own that meets them in the air.
extension ComputerCook {
    /// He is rubbing, holding on or looking for the fish, so the right thumb rests.
    var isDefending: Bool { defence.map { !$0.isOver && $0.kind != .gull && time >= reactsAt } ?? false }

    // MARK: Throwing

    /// A full float waits for a moment in which it does harm, but not for ever, and nothing is kept until the end.
    mutating func throwPrank(_ g: Wire.Game, _ other: Wire.Pose) {
        let isShield = shieldsAt.map { time >= $0 } ?? false && Referee.crash(at: Int(time * 1000), g.air, seat: seat, rules) != nil
        for i in 0 ... 1 {
            guard g.fill[seat][i] >= 100, let kind = Prank(rawValue: g.hand[seat][i] - 1) else { fullSince[i] = nil; continue }
            guard let since = fullSince[i] else { fullSince[i] = time; continue }
            let waited = time - since, isLate = time * 1000 > Double(g.dur - rules.pranks.last - rules.pranks.flight) - 5000
            let isGood = isLate || waited > skill.patience || hurts(kind, other), isInTime = Referee.impact(at: Int(time * 1000), last: nil, rules) != nil
            guard isShield || waited > 0.6 * skill.think + 0.5 && isGood && isInTime else { continue }
            fullSince[i] = nil; shieldsAt = nil; usedLeft(0.4); show(.looks, 0.4)
            return say { .prank(n: $0, match: $1, token: i) }
        }
    }
    /// Is there anything over there that this prank would spoil?
    private func hurts(_ k: Prank, _ other: Wire.Pose) -> Bool {
        switch k {
        case .gull: other.g >= 2
        case .wave: other.b >= 2
        case .ink, .fish: other.b >= 1
        }
    }

    // MARK: Answering

    /// Looks out for what is on its way, does something about it if he is quick enough, bears it if he is not.
    mutating func defend(_ dt: Double, _ g: Wire.Game) {
        if let d = defence, d.outcome == nil, !g.air.contains(where: { $0.p == d.flight.p }) { defence = nil }          // it has crashed on its way
        if defence == nil || defence?.outcome != nil, let f = g.air.filter({ $0.from != seat && !answered.contains($0.p) }).min(by: { $0.hit < $1.hit }) {
            answered.insert(f.p); let d = Defence(f, matchTime: time, rules: rules, ease: ease); defence = d
            let isReady = f.leg > 0 || chance(skill.watches)                 // a fish that comes back surprises nobody
            reactsAt = time - d.age + (d.kind == .wave && isReady ? -0.2 : about(isReady ? skill.alert : skill.surprised))         // whoever sees the wave coming holds on in time
            shieldsAt = f.leg == 0 && chance(skill.shields) ? time + about(skill.alert) : nil
        }
        guard var d = defence else { return }
        let wasOpen = d.outcome == nil, acts = time >= reactsAt && !kitchen.isStunned
        let isHolding = kitchen.load.map { !$0.isReleased } ?? false
        d.step(dt, fingersDown: (isHolding ? 1 : 0) + (acts && d.kind == .wave ? 1 : 0))
        if acts, d.outcome == nil || d.kind == .ink { counter(&d, dt) }
        if wasOpen, let o = d.outcome {
            say { .parry(n: $0, match: $1, prank: d.flight.p, countered: o == .countered) }
            ease = Referee.ease(ease, after: o, of: d.kind, rules)
            if o == .hit { suffer(d.kind) }
        }
        defence = d.isOver ? nil : d
    }
    private mutating func counter(_ d: inout Defence, _ dt: Double) {
        show(.defends)
        switch d.kind {
        case .ink: d.rub(dt / (skill.wipe * pace) * Double(rules.pranks.ink.wipe) / 1000)
        case .wave: break
        case .gull, .fish: if !chance(skill.hits) { reactsAt = time + 0.45 } else if d.kind == .gull { d.swat() } else { d.flick() }
        }
    }
}
