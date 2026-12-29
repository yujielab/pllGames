/// A cook who is not a person: two thumbs, one head, and the same kitchen under the same rules as everybody else.
/// He knows only what a person could see, needs time to read, to think and to react, and is never exact.
struct ComputerCook {
    /// What the right thumb is about to do. The left one flips, lifts and lays patties and throws pranks.
    enum Task { case grab(Food), letGo(Food), takeOff, ring }

    let skill: CookSkill, seat: Int, rules: Rules
    private(set) var kitchen: Kitchen
    /// How many ducks he wears in this match.
    private(set) var ducks = 0
    /// What the other one sees of him.
    private(set) var act = Act.looks
    private var actUntil = 0.0
    /// Seconds since the opening bell.
    private(set) var time = 0.0
    private var length = 180.0
    var dice: Dice
    /// What he tells the referee in this step, and the number of the last action.
    private var says: [Wire.Up] = [], match = 0, number = 0
    /// More than 1 = slower than usual: his form today, and what the water does to him.
    private var form = 1.0, mood = 1.0
    /// Matches he has won more than lost, 0...3: he takes it easier against somebody who keeps losing.
    private(set) var mercy = 0
    var pace: Double { form * mood }

    /// Place of the order on his board, of the one that he has set aside for the golden one, and of the next one from the list.
    private var place = 0, asideAt = 0, following = 0
    private var hasHeardGold = false

    /// When each thumb is free again, and what the right one has in mind.
    private var task: Task?, rightAt = 0.0, leftAt = 0.0
    /// Since when he has been thinking about the next layer.
    private var thinksSince = 0.0
    private var hasSeenMistake = false, isDone = false
    /// The age at which he means to touch the patty on each place.
    private var plan: [Double]
    /// A prank that has arrived, when he will do something about it, and the ones that are over.
    var defence: Defence?, reactsAt = 0.0, answered: Set<Int> = []
    /// From when on he would throw a prank of his own at the one that is coming, nil = it does not occur to him.
    var shieldsAt: Double?
    var faces = Faces()
    /// Since when each float has been full.
    var fullSince: [Double?] = [nil, nil]
    /// The sea learns how quick he is, as it does with everybody.
    var ease: Int

    init(_ skill: CookSkill, seat: Int, seed: UInt32, rules: Rules = .standard) {
        self.skill = skill; self.seat = seat; self.rules = rules; kitchen = Kitchen(rules: rules); dice = Dice(seed: seed); ease = skill.ease
        plan = Array(repeating: 0, count: rules.griddle.spots)
    }

    // MARK: Chance

    /// Bell curve around 0: mostly between -1 and 1, never beyond 3.
    mutating func noise() -> Double {
        var sum = -6.0
        for _ in 0 ..< 12 { sum += dice.unit() }
        return max(-3, min(3, sum))
    }
    mutating func chance(_ p: CookSkill.Chance) -> Bool { dice.unit() < p }
    /// A time that is a little different every time, and longer on a bad day.
    mutating func about(_ seconds: Double) -> Double { seconds * pace * max(0.5, 1 + 0.25 * noise()) }

    // MARK: Course of a match

    /// The countdown runs: a clean kitchen, the first order on the board.
    mutating func prepare(match m: Int, _ g: Wire.Game, ducks n: Int = 0) {
        ducks = n; kitchen = Kitchen(rules: rules.with(ducks: n)); kitchen.warmUp()
        match = m; time = 0; length = Double(g.dur) / 1000; mood = 1
        form = (1 + 0.08 * noise()) * (1 + 0.07 * skill.kindness * Double(mercy))
        act = .looks; hasHeardGold = false; following = 0; isDone = false; hasSeenMistake = false
        leftAt = 0; defence = nil; answered = []; fullSince = [nil, nil]; faces = Faces()
        for i in plan.indices { plan[i] = touchAge() }
        takeOrder(g); rightAt = about(skill.read) * 0.3                      // he has read it during the countdown
    }

    /// The match is over, `winner` = seat, -1 = a draw.
    mutating func remember(winner: Int) { if winner >= 0 { mercy = max(0, min(3, mercy + (winner == seat ? 1 : -1))) } }

    /// Lives on until `t` seconds after the bell. `g` and `other` = what everybody can see. Returns what he tells the referee.
    mutating func live(until t: Double, _ g: Wire.Game, other: Wire.Pose) -> [Wire.Up] {
        let dt = t - time
        time = t; says = []; kitchen.events = []
        kitchen.step(dt); feel(g); defend(dt, g)
        for case .wrong in kitchen.events where chance(skill.notices) { hasSeenMistake = true }
        guard time < length else {
            if !isDone { isDone = true; if let s = kitchen.lastBite() { serve(s, at: length) }; say { .done(n: $0, match: $1) } }
            return says
        }
        guard !kitchen.isStunned else { task = nil; act = .looks; rightAt = kitchen.stunnedUntil + about(0.3); leftAt = rightAt; return says }
        hearGold(g)
        if makesFace(g, other) { return says }
        if time >= leftAt, !(skill.isOneHanded && isHolding) { useLeft(); if time >= leftAt { throwPrank(g, other) } }
        if time >= rightAt, !isDefending, !(skill.isOneHanded && time < leftAt) { useRight(g) }
        if time > actUntil { act = .looks }
        return says
    }
    mutating func say(_ make: (_ n: Int, _ match: Int) -> Wire.Up) { number += 1; says.append(make(number, match)) }
    mutating func show(_ a: Act, _ seconds: Double = 0.45) { act = a; actUntil = time + seconds }
    /// Far in front he takes his time, far behind he hurries a little.
    private mutating func feel(_ g: Wire.Game) {
        let lead = Double(seat == 0 ? g.tide : -g.tide) / Double(Referee.full)
        mood = lead > 0.15 ? 1 + skill.kindness * 0.7 * (lead - 0.15) : 1 + 0.06 * max(-1, lead)
    }

    // MARK: Orders

    /// The next order lies on his board: the one that he has set aside, or a new one.
    private mutating func takeOrder(_ g: Wire.Game) {
        if kitchen.unpark() { place = asideAt } else {
            place = following; following += 1
            guard let o = Order(g.orders[place % g.orders.count]) else { return }
            kitchen.begin(Referee.ticket(o, begunAt: Int(time * 1000), rules))
        }
        readsOrder()
    }
    /// The golden order lies on both boards at the same moment; what he has begun waits.
    private mutating func hearGold(_ g: Wire.Game) {
        guard !hasHeardGold, time * 1000 >= Double(g.gold.at) else { return }
        hasHeardGold = true
        guard g.gold.w < 0, let o = Order(g.gold.o) else { return }
        kitchen.park(); asideAt = place; place = Referee.golden; kitchen.begin(o); readsOrder()
    }
    private mutating func readsOrder() { task = nil; hasSeenMistake = false; rightAt = time + about(skill.read); thinksSince = rightAt }

    private mutating func serve(_ s: Kitchen.Served, at t: Double) {
        let order = place; say { .serve(n: $0, match: $1, order: order, quality: s.quality, at: Int(t * 1000)) }
    }

    // MARK: Left thumb: the griddle

    /// The age at which he touches a patty: near the star, or much later when he forgets it.
    private mutating func touchAge() -> Double {
        Double(rules.griddle.side) / 1000 + skill.late + skill.flip * noise() + (chance(skill.forgets) ? 1.5 + 3 * dice.unit() : 0)
    }
    private mutating func useLeft() {
        for (i, p) in kitchen.spots.enumerated() {
            guard let p, p.stage == .first || p.stage == .second, p.age >= plan[i], kitchen.tap(spot: i) == nil else { continue }
            plan[i] = touchAge(); show(.flips); return usedLeft(0.35)
        }
        let going = kitchen.spots.count { $0 != nil && $0?.stage != .charcoal } + kitchen.tray.count
        guard going < skill.ahead, time < length - 13, let i = kitchen.spots.firstIndex(where: { $0 == nil }), kitchen.tap(spot: i) == nil else { return }
        plan[i] = touchAge(); show(.smashes, 0.6); usedLeft(0.4)
    }
    /// The thumb was busy for a moment; the other one waits for it, or at least the head was elsewhere.
    mutating func usedLeft(_ seconds: Double) {
        let t = about(seconds); leftAt = time + t; rightAt += skill.isOneHanded ? t : 0.1
    }

    // MARK: Right thumb: crates, bottles, bell

    private var isHolding: Bool { if case .letGo = task { true } else { false } }
    private mutating func useRight(_ g: Wire.Game) {
        guard let t = task else { return decide() }
        task = nil
        switch t {
        case .grab(let f): grab(f)
        case .letGo(let f): kitchen.release(f, ago: time - rightAt); thinksSince = time
        case .takeOff: if kitchen.undo() == .busy { task = .takeOff; rightAt = time + 0.1 } else { hasSeenMistake = false; rightAt = time + about(0.3) }
        case .ring:
            guard case .served(let s) = kitchen.ring() else { rightAt = time + 0.2; return }
            serve(s, at: time); show(.rings, 0.6); takeOrder(g); if s.grade == .superb { wantsFace(skill.teases) }
        }
    }
    /// What comes next: take off a mistake, ring, or the next layer.
    private mutating func decide() {
        guard kitchen.load == nil, kitchen.waiting == nil else { return }
        if hasSeenMistake, kitchen.layers.last?.isRight == false { return prepare(.takeOff, 0.5) }
        hasSeenMistake = false
        if kitchen.isComplete { return prepare(.ring, 0.3 + skill.think * 0.5) }
        let next = kitchen.wanted == .patty && skill.plansAhead ? kitchen.order?.layers.dropFirst(kitchen.done).first { $0 != .patty } : kitchen.wanted
        guard let next, next != .patty else { return }
        let taken = chance(skill.slips) ? Food.crates[dice.pick(Food.crates.count)] : next
        prepare(.grab(taken), skill.think + skill.reach)
    }
    /// He has been thinking since he let go of the last thing, so part of the time is over already.
    private mutating func prepare(_ t: Task, _ seconds: Double) { task = t; rightAt = max(time + 0.1, thinksSince + skill.late + about(seconds)) }

    private mutating func grab(_ f: Food) {
        guard kitchen.hold(f) == nil else { rightAt = time + 0.3; return }
        let c = rules.crane, arrives = Double(c.carry) / 1000
        if f.isSauce {                                                       // a whole line; now and then he lets go too early
            let part = chance(skill.slips * 3) ? 0.5 + 0.5 * dice.unit() : 1.1
            rightAt = time + arrives + Double(c.sauce) / 1000 * part; show(.squeezes, 1)
        } else {                                                             // the hook is over the middle a quarter of a swing after it has arrived, then every half swing; with three ducks always
            let middle = kitchen.rules.crane.reach == 0 ? 0 : Double(c.period) / 1000 * (Double(skill.pass) / 2 - 0.25)
            rightAt = time + max(0.08, arrives + middle + skill.aim * noise()); show(.stacks, 1)
        }
        task = .letGo(f)
    }
    mutating func suffer(_ p: Prank) { kitchen.suffer(p) }
}
