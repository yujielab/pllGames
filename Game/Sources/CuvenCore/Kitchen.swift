/// One player's kitchen: griddle, warm tray, crane and the burger on its board. Pure rules, no pictures.
/// Feed it with time (`step`) and finger actions (`tap`, `hold`, `release`, `cancel`, `undo`, `ring`); collect `events` for sound and animation.
/// All times are seconds. Offsets are percent of the width of a bun, minus = left.
/// What happens by itself happens exactly on time, whether the steps are long or short.
public struct Kitchen: Sendable {

    // MARK: What can be seen

    public struct Patty: Sendable, Equatable {
        public enum Stage: Sendable { case pressing, first, flipping, second, charcoal }
        public internal(set) var stage = Stage.pressing
        /// Seconds in this stage.
        public internal(set) var age = 0.0
        /// Points lost on the first side, 0...20.
        public internal(set) var firstLoss = 0
        /// The look of the finished side.
        public internal(set) var firstLook = Look.good
        /// How many marks of this side are behind it: star, smoke, charcoal.
        var marks = 0
    }
    public enum Look: Int, Sendable { case pale, good, dark }
    /// A finished patty. `loss` = points lost on both sides, 0...40.
    public struct Beef: Sendable, Equatable { public var loss: Int, look: Look; public init(loss: Int = 0, look: Look = .good) { self.loss = loss; self.look = look } }
    public enum Landing: Int, Sendable { case neat, fine, wobbly, crooked }
    public struct Layer: Sendable, Equatable {
        public var food: Food
        /// How far from the middle it lies.
        public var offset: Double
        /// Sauce: 0...1, how much of the line was drawn. Everything else: 1.
        public var amount: Double
        public var beef: Beef?
        /// False = it does not belong here.
        public var isRight: Bool
    }
    /// What hangs on the crane, or the bottle that is being squeezed.
    public struct Load: Sendable, Equatable {
        public enum Stage: Sendable { case carrying, hanging, squeezing, falling }
        public internal(set) var food: Food
        public internal(set) var stage = Stage.carrying
        /// Seconds since the finger came down.
        public internal(set) var age = 0.0
        /// The finger has let go. In the air it drops as soon as it can.
        public internal(set) var isReleased = false
        /// Only while falling: 0...1.
        public internal(set) var fall = 0.0
        /// Where it hangs or falls. A bottle always comes to the middle.
        public internal(set) var offset = 0.0
        /// Sauce so far, 0...1.
        public internal(set) var amount = 0.0
        /// The patty that belongs under it is not there yet. It drops, or squeezes a whole line by itself, as soon as the beef has landed.
        public internal(set) var waitsForBeef = false
        var side = 1.0
        /// The bottle finishes its line without a finger.
        var isAlone = false
    }

    public enum Event: Sendable, Equatable {
        /// The ball of meat is flat, cooking begins.
        case pressed(spot: Int)
        /// The flag has reached the star: flip now (side 1) or take off now (side 2).
        case star(spot: Int, side: Int)
        /// From now on every moment costs points.
        case smoking(spot: Int)
        case burnt(spot: Int)
        /// The charcoal is gone, the place is free again.
        case cleared(spot: Int)
        case flipped(spot: Int, loss: Int)
        case lifted(spot: Int, beef: Beef, toTray: Bool)
        /// A patty moves from the tray onto the burger.
        case hopped(Beef)
        case picked(Food)
        case landed(layer: Int, food: Food, how: Landing, offset: Double)
        case sauced(layer: Int, food: Food, amount: Double)
        /// The layer does not belong there.
        case wrong(layer: Int, food: Food)
        case waitsForBeef
        /// Nothing is missing any more: ring the bell.
        case complete
        /// Taken off the burger or the hook by the player.
        case undone(Food)
        /// The gull has got something.
        case stolen(Loot)
        /// The wave has washed this off the burger or the hook.
        case slipped(Food)
    }
    /// `tooHigh` = nothing more goes on this burger, ring the bell. `busy` = in a moment.
    public enum Refusal: Sendable, Equatable { case notYet, noRoom, busy, stunned, tooHigh, nothing }
    public struct Served: Sendable, Equatable {
        public var quality: Int, grade: Grade
        /// Points lost by the meat, by crooked layers, by wrong or missing ones.
        public var doneness: Int, neatness: Int, mistakes: Int
        public var layers: [Layer]
        /// One for every layer, and what cost most: a layer that is missing before anything else, nil = nothing but gold.
        public var marks: [Mark] = [], reason: Reason?
    }
    public enum Ring: Sendable, Equatable { case served(Served), missing(row: Int), empty, refused(Refusal) }

    public let rules: Rules
    public internal(set) var time = 0.0
    public internal(set) var spots: [Patty?]
    public internal(set) var tray: [Beef] = []
    public internal(set) var order: Order?
    public internal(set) var layers: [Layer] = []
    /// Rows of the order that lie on the bun already, counted from the bottom.
    public internal(set) var done = 0
    public internal(set) var load: Load?
    /// A crate that was pressed while the crane was busy. It keeps its turn as long as the finger stays, and a moment longer.
    public internal(set) var waiting: (food: Food, isReleased: Bool)?
    /// Emptied by whoever draws the kitchen.
    public var events: [Event] = []
    /// The counter rocks: the crane swings and does not calm down.
    public internal(set) var rocksUntil = 0.0
    /// Hit by a fish: nothing reacts.
    public internal(set) var stunnedUntil = 0.0
    var rocksFrom = 0.0, lastRing = -99.0, busyUntil = 0.0, side = 1.0, hop = 0.0, waited = 0.0
    /// When each place on the griddle was cleared by a tap.
    var freed: [Double]

    /// Seconds: how long a patty rests on the tray before it hops onto the burger, how long charcoal glows, how long a crate that was let go
    /// too early keeps its turn, how long a place ignores the second half of a nervous double tap.
    static let hopAfter = 0.3, glow = 1.2, patience = 0.3, doubleTap = 0.15
    /// The least amount of sauce that comes out of a bottle.
    static let drop = 0.05
    /// Shorter than anything a player can notice. Keeps rounding errors from stopping the clock just before a change.
    static let hair = 1e-6

    /// For somebody with ducks: `Kitchen(rules: Rules.standard.with(ducks: 2))`.
    public init(rules: Rules = .standard) {
        self.rules = rules; spots = Array(repeating: nil, count: rules.griddle.spots); freed = Array(repeating: -1, count: rules.griddle.spots)
    }

    /// Every row of the order lies on the bun.
    public var isComplete: Bool { order.map { done == $0.size } ?? false }
    public var isStunned: Bool { time < stunnedUntil }
    public var isRocking: Bool { time < rocksUntil }
    /// The food that belongs on top next, nil when nothing is missing.
    public var wanted: Food? { order.flatMap { done < $0.size ? $0.layers[done] : nil } }
    /// Height of the flag at the pole: 0 = foot, 1 = star, more = too late.
    public func flag(_ spot: Int) -> Double {
        guard let p = spots[spot], p.stage == .first || p.stage == .second else { return 0 }
        return p.age / sec(rules.griddle.side)
    }
    /// What this side would look like if it left the fire now.
    public func look(_ spot: Int) -> Look {
        guard let p = spots[spot] else { return .good }
        return p.stage == .charcoal ? .dark : p.stage == .first || p.stage == .second ? loss(p.age, second: p.stage == .second).1 : p.firstLook
    }
    func sec(_ ms: Int) -> Double { Double(ms) / 1000 }

    // MARK: Time

    /// Goes from one change to the next, so that a long step gives the same result as many short ones.
    public mutating func step(_ dt: Double) {
        var rest = dt
        nextInQueue()                                                          // a prank may have cleared the hook since the last step
        while rest > 0 {
            let d = min(rest, max(Self.hair, untilChange()))
            rest -= d; pass(d)
            for i in spots.indices { cook(i) }
            crane(); serveFromTray(); nextInQueue()
        }
    }
    /// Seconds until something changes by itself.
    private func untilChange() -> Double {
        var t = 1.0
        for i in spots.indices { if let p = spots[i] { t = min(t, nextMark(p) - p.age) } }
        if isHopping { t = min(t, Self.hopAfter - hop) }
        if waiting?.isReleased == true { t = min(t, Self.patience - waited) }
        guard let l = load else { return waiting != nil && !isFull && time < busyUntil ? min(t, busyUntil - time) : t }
        switch l.stage {
        case .carrying: return min(t, sec(rules.crane.carry) - l.age)
        case .hanging: return t
        case .squeezing: return min(t, (1 - l.amount) * sec(rules.crane.sauce))
        case .falling: return min(t, (1 - l.fall) * sec(rules.crane.fall))
        }
    }
    /// Everything gets older, nothing changes.
    private mutating func pass(_ d: Double) {
        time += d
        for i in spots.indices { spots[i]?.age += d }
        if isHopping { hop += d } else { hop = 0 }
        if waiting?.isReleased == true { waited += d }
        guard var l = load else { return }
        l.age += d
        switch l.stage {
        case .carrying: break
        case .hanging: if !l.isReleased, !l.food.isSauce { l.offset = swing(after: l.age) * l.side }
        case .squeezing: l.amount = min(1, l.amount + d / sec(rules.crane.sauce))
        case .falling: l.fall = min(1, l.fall + d / sec(rules.crane.fall))
        }
        load = l
    }
    func isDue(_ age: Double, _ limit: Double) -> Bool { age >= limit - Self.hair }

    /// Seconds in its stage at which the next thing happens to a patty.
    private func nextMark(_ p: Patty) -> Double {
        let g = rules.griddle, second = p.stage == .second
        switch (p.stage, p.marks) {
        case (.pressing, _): return sec(g.press)
        case (.flipping, _): return sec(g.flip)
        case (.charcoal, _): return Self.glow
        case (_, 0): return sec(g.side)
        case (_, 1): return sec(g.side + g.perfect + (second ? g.rest : 0))
        default: return sec(g.side + (second ? g.burnt : g.dark))
        }
    }
    private mutating func cook(_ i: Int) {
        guard var p = spots[i], isDue(p.age, nextMark(p)) else { return }
        switch p.stage {
        case .pressing: p.stage = .first; p.age = 0; events.append(.pressed(spot: i))
        case .flipping: p.stage = .second; p.age = 0; p.marks = 0; events.append(.flipped(spot: i, loss: p.firstLoss))
        case .charcoal: spots[i] = nil; events.append(.cleared(spot: i)); return
        case .first, .second:
            p.marks += 1
            switch p.marks {
            case 1: events.append(.star(spot: i, side: p.stage == .first ? 1 : 2))
            case 2: events.append(.smoking(spot: i))
            default: p.stage = .charcoal; p.age = 0; events.append(.burnt(spot: i))
            }
        }
        spots[i] = p
    }
    /// Points lost by taking a side off at `age`: nothing near the star, then 20 per second. The second side may rest for a while.
    func loss(_ age: Double, second: Bool) -> (points: Int, look: Look) {
        let g = rules.griddle, d = age - sec(g.side), off = d < 0 ? -d : max(0, d - (second ? sec(g.rest) : 0))
        let points = min(20, Int((max(0, off - sec(g.perfect)) * 20).rounded()))
        return (points, points < 8 ? .good : d < 0 ? .pale : .dark)
    }
    /// The burger wants a patty and there is one on the tray. It waits while a line of sauce is being finished.
    private var isHopping: Bool { wanted == .patty && !tray.isEmpty && !(load.map { goesOn($0.food) } ?? false) }
    private mutating func serveFromTray() {
        guard isHopping, isDue(hop, Self.hopAfter) else { return }
        hop = 0; let b = tray.removeFirst(); events.append(.hopped(b)); put(beef: b)
    }

    // MARK: Course of the match

    /// A new order comes to an empty board. A finger that already rests on a crate counts for it.
    public mutating func begin(_ o: Order) { order = o; layers = []; done = 0; load = nil; lastRing = -99; busyUntil = max(busyUntil, time + 0.15) }
    /// Two patties lie on the hot griddle when the match begins, so that nobody waits for the first one. Call it at the opening bell, or stop the clock until then.
    public mutating func warmUp() {
        for (i, ahead) in [1.4, 2.6].enumerated() where i < spots.count { var p = Patty(); p.stage = .first; p.age = sec(rules.griddle.side) - ahead; spots[i] = p }
    }
}
