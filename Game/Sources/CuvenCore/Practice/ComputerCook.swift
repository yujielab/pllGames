/// A cook who is not a person: two hands, one head, and the same kitchen and the same rules as everybody else.
/// He knows only what a person could see, needs time to think and to react, and is never exact. The practice match has three of him.
struct ComputerCook {
    let skill: CookSkill, seat: Int, rules: Rules
    private(set) var kitchen: Kitchen
    /// What the other one sees of him.
    private(set) var act = Act.looks
    private var actUntil = 0.0
    var dice: Dice
    /// Seconds since the opening bell.
    private(set) var time = 0.0
    /// Messages for the referee, collected during one step.
    private var says: [Wire.Up] = [], match = 0, number = 0
    /// Slower (more than 1) or faster than usual: his form today, and how he feels about the water.
    private var form = 1.0, mood = 1.0

    // The order on his board
    private var place = 0, hasTriedGold = false, isGold = false, nextOrderAt: Double?
    // His hands: what each is about to do and when, or since when it is free
    private enum Task { case grab(Food), letGo(Food), undo, ring, rest }
    private struct Hand { var task: Task?, at = 0.0 }
    private var right = Hand(), left = Hand()
    /// The age at which he means to flip or lift the patty on each place.
    private var plan: [Double]
    private var hasDone = false
    // Pranks
    private var defence: Defence?, reactsAt = 0.0, isBusyDefending = false, fullSince: [Double?] = [nil, nil], known = 0

    init(_ skill: CookSkill, seat: Int, seed: UInt32, rules: Rules = .standard) {
        self.skill = skill; self.seat = seat; self.rules = rules; kitchen = Kitchen(rules: rules); dice = Dice(seed: seed)
        plan = Array(repeating: 0, count: rules.griddle.spots)
    }

    // MARK: Chance

    /// Around 0, mostly between -1 and 1, never beyond 3.
    private mutating func noise() -> Double { var s = -6.0; for _ in 0 ..< 12 { s += dice.unit() }; return max(-3, min(3, s)) }
    private mutating func chance(_ p: Double) -> Bool { dice.unit() < p }
    /// A time that is a little different every time, and longer on a bad day.
    private mutating func vary(_ t: Double) -> Double { t * form * mood * max(0.5, 1 + 0.25 * noise()) }

    // MARK: Course of a match

    /// The countdown runs: a clean kitchen, the first order on the board.
    mutating func prepare(match m: Int, _ g: Wire.Game) {
        kitchen = Kitchen(rules: rules); match = m; time = 0; place = 0; hasTriedGold = false; isGold = false; nextOrderAt = nil; hasDone = false
        right = Hand(task: nil, at: vary(skill.read) * 0.5); left = Hand(); defence = nil; known = 0; fullSince = [nil, nil]; form = max(0.7, 1 + 0.08 * noise()); mood = 1
        kitchen.warmUp(); for i in plan.indices { plan[i] = when() }
        takeOrder(g)
    }
    /// Lives on until `t` seconds after the bell. `g` and `other` = what everybody can see. Returns what he tells the referee.
    mutating func live(until t: Double, _ g: Wire.Game, other: Wire.Pose) -> [Wire.Up] {
        let dt = t - time; time = t; says = []
        kitchen.step(dt); kitchen.events = []
        let lead = Double(seat == 0 ? g.tide : -g.tide) / 1000
        mood = lead > 0.2 ? 1 + skill.kindness * 0.6 * (lead - 0.2) : 1 + 0.1 * max(-1, lead)
        defend(dt, g)
        if time * 1000 >= Double(g.dur) { if !hasDone { hasDone = true; say { .done(n: $0, match: $1) } }; return says }
        guard !kitchen.isStunned else { return says }
        if let n = nextOrderAt, time >= n { nextOrderAt = nil; takeOrder(g); right.at = max(right.at, time + vary(skill.read)) }
        useLeft(g, other); useRight()
        if time > actUntil { act = .looks }
        return says
    }
    private mutating func say(_ make: (Int, Int) -> Wire.Up) { number += 1; says.append(make(number, match)) }
    private mutating func show(_ a: Act, _ seconds: Double = 0.45) { act = a; actUntil = time + seconds }
    private mutating func takeOrder(_ g: Wire.Game) {
        isGold = !hasTriedGold && g.gold.w == -1 && time * 1000 >= Double(g.gold.at)
        if let o = Order(isGold ? g.gold.o : g.orders[place % g.orders.count]) { kitchen.begin(o) }
    }

    // MARK: The left hand: griddle and pranks

    /// The age at which he will touch a patty: near the star, or much later if he forgets it.
    private mutating func when() -> Double { Double(rules.griddle.side) / 1000 + skill.late + skill.spread * noise() + (chance(skill.forgets) ? 1.5 + 3 * dice.unit() : 0) }

    private mutating func useLeft(_ g: Wire.Game, _ other: Wire.Pose) {
        guard time >= left.at, !(skill.isOneHanded && right.task != nil) else { return }
        for (i, p) in kitchen.spots.enumerated() {
            guard let p, p.stage == .first || p.stage == .second, p.age >= plan[i] else { continue }
            let isFirst = p.stage == .first
            guard kitchen.tap(spot: i) == nil else { continue }
            plan[i] = when(); show(.flips); return used(isFirst ? 0.3 : 0.35)
        }
        let going = kitchen.spots.count { $0 != nil && $0?.stage != .charcoal } + kitchen.tray.count
        if going < skill.ahead, time < Double(g.dur) / 1000 - 13, let i = kitchen.spots.firstIndex(where: { $0 == nil }), kitchen.tap(spot: i) == nil {
            plan[i] = when(); show(.smashes, 0.6); return used(0.45)
        }
        throwPrank(g, other)
    }
    /// The hand is busy for a moment, and the head too.
    private mutating func used(_ seconds: Double) { left.at = time + vary(seconds); right.at += skill.isOneHanded ? seconds : 0.12 }

    // MARK: The right hand: crates, bottles, bell

    private mutating func useRight() {
        guard time >= right.at, !isBusyDefending else { return }
        if let t = right.task { right.task = nil; perform(t); return }
        guard kitchen.order != nil, !(skill.isOneHanded && time < left.at) else { return }
        if kitchen.isComplete { right = Hand(task: .ring, at: time + vary(0.25 + skill.think * 0.4)); return }
        guard kitchen.load == nil, kitchen.waiting == nil else { return }
        guard let food = kitchen.wanted == .patty && skill.plansAhead ? garnishAfterBeef : kitchen.wanted, food != .patty else { return }
        let isSlip = chance(skill.slips), taken = isSlip ? Food.crates[dice.pick(9)] : food
        right = Hand(task: .grab(taken), at: time + vary(skill.think) + vary(skill.reach))
    }
    private var garnishAfterBeef: Food? { kitchen.order?.layers.dropFirst(kitchen.done).first { $0 != .patty } }

    private mutating func perform(_ t: Task) {
        switch t {
        case .grab(let f):
            guard kitchen.hold(f) == nil else { right.at = time + 0.3; return }
            let c = rules.crane, arrives = Double(c.carry) / 1000
            if f.isSauce { right = Hand(task: .letGo(f), at: time + arrives + Double(c.sauce) / 1000 * (chance(0.15) ? 0.7 : 1) + abs(skill.aim * noise())); show(.squeezes, 1) }
            else { right = Hand(task: .letGo(f), at: time + max(0.1, arrives + Double(c.period) / 1000 * (Double(skill.pass) / 2 - 0.25) + skill.aim * noise())); show(.stacks, 1) }
        case .letGo(let f):
            let isWrong = f != (kitchen.wanted == .patty ? garnishAfterBeef : kitchen.wanted)
            kitchen.release(f, ago: time - right.at); right.at = time
            if isWrong, chance(skill.notices) { right = Hand(task: .undo, at: time + vary(0.6)) }
        case .undo: if kitchen.undo() == .busy { right = Hand(task: .undo, at: time + 0.1) } else { right.at = time + vary(0.3) }
        case .ring:
            guard case .served(let s) = kitchen.ring() else { right.at = time + 0.2; return }
            show(.rings, 0.6)
            let order = isGold ? Referee.golden : place, at = Int(time * 1000)
            say { .serve(n: $0, match: $1, order: order, quality: s.quality, at: at) }
            if isGold { hasTriedGold = true } else { place += 1 }
            nextOrderAt = time + 0.4; right.at = time + 0.4
        case .rest: break
        }
    }

    // MARK: Pranks

    private mutating func throwPrank(_ g: Wire.Game, _ other: Wire.Pose) {
        for i in 0 ... 1 {
            guard g.fill[seat][i] >= 100 else { fullSince[i] = nil; continue }
            guard let since = fullSince[i] else { fullSince[i] = time + dice.unit(); continue }
            guard let k = Prank(rawValue: g.hand[seat][i] - 1), time - since > 0.8, isGoodMoment(k, other) || time - since > skill.patience else { continue }
            fullSince[i] = nil; used(0.4); say { .prank(n: $0, match: $1, token: i) }; return
        }
    }
    /// Is there anything over there that this prank would spoil?
    private func isGoodMoment(_ k: Prank, _ other: Wire.Pose) -> Bool {
        switch k { case .gull: other.g >= 2; case .wave: other.b >= 2; case .ink, .fish: other.b >= 1 }
    }
    /// Looks out for what the other one throws, does something about it if he is quick enough, bears it if he is not.
    private mutating func defend(_ dt: Double, _ g: Wire.Game) {
        if defence == nil, let f = g.air.first(where: { $0.from != seat && $0.p > known }) {
            known = f.p; let d = Defence(f, matchTime: time, rules: rules); defence = d
            reactsAt = max(time, Double(f.hit) / 1000) + vary(chance(skill.watches) ? skill.alert : skill.surprised) - (f.leg > 0 ? 0.15 : 0)
        }
        guard var d = defence else { return }
        let acts = time >= reactsAt && !kitchen.isStunned, isHolding = kitchen.load.map { !$0.isReleased } ?? false
        d.step(dt, fingersDown: isHolding || acts && d.kind == .wave ? 1 : 0)
        if acts, d.outcome == nil || d.kind == .ink {
            if d.kind == .ink { d.rub(dt / (skill.wipe * form) * Double(rules.pranks.ink.wipe) / 1000) }
            else if d.kind != .wave { if chance(skill.hits) { d.swat(); d.flick() } else { reactsAt = time + 0.45 } }
            show(.defends)
        }
        isBusyDefending = acts && !d.isOver && d.kind != .gull
        if let o = d.outcome, defence?.outcome == nil {
            say { .parry(n: $0, match: $1, prank: d.flight.p, countered: o == .countered) }
            if o == .hit { kitchen.suffer(d.kind) }
        }
        defence = d.isOver ? nil : d
    }
}
