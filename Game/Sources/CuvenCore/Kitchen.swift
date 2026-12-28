#if canImport(FoundationEssentials)
import FoundationEssentials
#if canImport(WASILibc)
import WASILibc
#elseif canImport(Glibc)
import Glibc
#endif
#else
import Foundation
#endif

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
        fileprivate var marks = 0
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
        fileprivate var side = 1.0
        /// The bottle finishes its line without a finger.
        fileprivate var isAlone = false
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
    }
    /// `tooHigh` = nothing more goes on this burger, ring the bell. `busy` = in a moment.
    public enum Refusal: Sendable, Equatable { case notYet, noRoom, busy, stunned, tooHigh, nothing }
    public struct Served: Sendable, Equatable {
        public var quality: Int, grade: Grade
        /// Points lost by the meat, by crooked layers, by wrong or missing ones.
        public var doneness: Int, neatness: Int, mistakes: Int
        public var layers: [Layer]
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
    private var rocksFrom = 0.0, lastRing = -99.0, busyUntil = 0.0, side = 1.0, hop = 0.0, waited = 0.0
    /// When each place on the griddle was cleared by a tap.
    private var freed: [Double]

    /// Seconds: how long a patty rests on the tray before it hops onto the burger, how long charcoal glows, how long a crate that was let go
    /// too early keeps its turn, how long a place ignores the second half of a nervous double tap.
    private static let hopAfter = 0.3, glow = 1.2, patience = 0.3, doubleTap = 0.15
    /// The least amount of sauce that comes out of a bottle.
    private static let drop = 0.05
    /// Shorter than anything a player can notice. Keeps rounding errors from stopping the clock just before a change.
    private static let hair = 1e-6

    /// With the life ring: `Kitchen(rules: Rules.standard.withLifeRing)`.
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
    private func sec(_ ms: Int) -> Double { Double(ms) / 1000 }

    // MARK: Time

    /// Goes from one change to the next, so that a long step gives the same result as many short ones.
    public mutating func step(_ dt: Double) {
        var rest = dt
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
        if wanted == .patty, !tray.isEmpty { t = min(t, Self.hopAfter - hop) }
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
        if wanted == .patty, !tray.isEmpty { hop += d } else { hop = 0 }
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
    private func isDue(_ age: Double, _ limit: Double) -> Bool { age >= limit - Self.hair }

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
    private func loss(_ age: Double, second: Bool) -> (points: Int, look: Look) {
        let g = rules.griddle, d = age - sec(g.side), off = d < 0 ? -d : max(0, d - (second ? sec(g.rest) : 0))
        let points = min(20, Int((max(0, off - sec(g.perfect)) * 20).rounded()))
        return (points, points < 8 ? .good : d < 0 ? .pale : .dark)
    }
    private mutating func serveFromTray() {
        guard wanted == .patty, !tray.isEmpty, isDue(hop, Self.hopAfter) else { return }
        hop = 0; let b = tray.removeFirst(); events.append(.hopped(b)); put(beef: b)
    }

    // MARK: The crane

    /// The hook swings like a pendulum that calms down. Everybody gets the same swing; only the side it starts from alternates.
    public func swing(after t: Double) -> Double {
        let c = rules.crane, u = max(0, t - sec(c.carry))
        let calm = exp(-Double(c.decay) / 100 * u), wave = cos(2 * .pi * u / sec(c.period))
        let rocking = 0.75 * max(0, min(1, (time - rocksFrom) / 0.2, (rocksUntil - time) / 0.5))                    // comes and goes softly
        return Double(c.reach) * max(calm, rocking) * wave
    }
    private mutating func crane() {
        guard let l = load else { return }
        switch l.stage {
        case .carrying: if isDue(l.age, sec(rules.crane.carry)) { load?.stage = .hanging; decide() }
        case .hanging: break
        case .squeezing: if l.amount >= 1 - Self.hair || l.isReleased && !l.isAlone { land() }
        case .falling: if l.fall >= 1 - Self.hair { land() }
        }
    }
    /// The load hangs over the burger: does it drop, does it squeeze, or does it wait for the beef?
    private mutating func decide(beefLanded: Bool = false) {
        guard var l = load, l.stage == .hanging else { return }
        if wanted == .patty || l.waitsForBeef && !beefLanded {
            if !l.waitsForBeef, l.isReleased || l.food.isSauce { l.waitsForBeef = true; events.append(.waitsForBeef) }
        } else if l.food.isSauce { l.stage = .squeezing; l.isAlone = l.waitsForBeef && l.isReleased; l.waitsForBeef = false
        } else if l.isReleased { l.stage = .falling; l.waitsForBeef = false }
        load = l
    }
    private mutating func land() {
        guard let l = load else { return }
        load = nil; put(l.food, offset: l.offset, amount: l.food.isSauce ? max(Self.drop, l.amount) : 1)
    }
    /// Something else is about to happen to the burger: what is on its way down counts as landed.
    private mutating func hurry() { if load?.stage == .falling || load?.stage == .squeezing { land() } }

    private mutating func start(_ food: Food) {
        side = -side; load = Load(food: food, offset: food.isSauce ? 0 : Double(rules.crane.reach) * side, side: side); events.append(.picked(food))
    }
    private mutating func nextInQueue() {
        guard let w = waiting else { return }
        if w.isReleased, isDue(waited, Self.patience) { waiting = nil; return }
        guard load == nil, !isFull, time >= busyUntil - Self.hair else { return }
        waiting = nil; start(w.food); load?.isReleased = w.isReleased
    }
    /// Nothing more goes on this burger. Also true between two orders.
    private var isFull: Bool { order.map { isComplete || layers.count >= $0.size + 3 } ?? true }

    // MARK: Putting things on the burger

    private mutating func put(_ food: Food, offset: Double, amount: Double) {
        let right = wanted == food, i = layers.count
        layers.append(Layer(food: food, offset: offset, amount: amount, beef: nil, isRight: right))
        events.append(food.isSauce ? .sauced(layer: i, food: food, amount: amount) : .landed(layer: i, food: food, how: landing(offset), offset: offset))
        settle(right, i, food)
    }
    private mutating func put(beef: Beef) {
        let right = wanted == .patty, i = layers.count
        layers.append(Layer(food: .patty, offset: 0, amount: 1, beef: beef, isRight: right))
        events.append(.landed(layer: i, food: .patty, how: .neat, offset: 0)); settle(right, i, .patty)
        decide(beefLanded: true)
    }
    private mutating func settle(_ right: Bool, _ i: Int, _ food: Food) {
        lastRing = -99
        if right { done += 1; if isComplete { events.append(.complete) } } else { events.append(.wrong(layer: i, food: food)) }
    }
    private mutating func takeTop() -> Layer? { let t = layers.popLast(); if t?.isRight == true { done -= 1 }; return t }
    public func landing(_ offset: Double) -> Landing {
        let a = abs(offset), c = rules.crane
        return a <= Double(c.neat) ? .neat : a <= Double(c.fine) ? .fine : a <= Double(c.wobbly) ? .wobbly : .crooked
    }

    // MARK: Fingers

    /// Griddle: an empty place gets a new patty, a patty is flipped, then taken off.
    @discardableResult public mutating func tap(spot i: Int) -> Refusal? {
        guard spots.indices.contains(i) else { return .nothing }
        if isStunned { return .stunned }
        guard var p = spots[i] else {
            guard time - freed[i] >= Self.doubleTap else { return .busy }
            spots[i] = Patty(); return nil
        }
        guard p.stage == .first || p.stage == .second else { return .busy }
        guard p.age >= sec(rules.griddle.side - rules.griddle.good) - Self.hair else { return .notYet }
        let (points, look) = loss(p.age, second: p.stage == .second)
        if p.stage == .first { p.firstLoss = points; p.firstLook = look; p.stage = .flipping; p.age = 0; spots[i] = p; return nil }
        let straight = wanted == .patty && tray.isEmpty
        guard straight || tray.count < rules.griddle.tray else { return .noRoom }
        let beef = Beef(loss: p.firstLoss + points, look: look == .good ? p.firstLook : look)
        spots[i] = nil; freed[i] = time; events.append(.lifted(spot: i, beef: beef, toTray: !straight))
        if straight { put(beef: beef) } else { tray.append(beef) }
        return nil
    }
    /// A finger rests on a crate or a bottle. While the crane is busy the crate waits for its turn;
    /// but a load that nobody holds and that is not needed next makes room at once.
    @discardableResult public mutating func hold(_ food: Food) -> Refusal? {
        if isStunned { return .stunned }
        if order != nil, isFull { return .tooHigh }
        if load?.food == food && load?.isReleased == false || waiting?.food == food && waiting?.isReleased == false { return .busy }
        if let l = load, l.isReleased, l.waitsForBeef, l.food == food || l.food != nextGarnish { load = nil; events.append(.undone(l.food)) }
        if load == nil, order != nil, time >= busyUntil { waiting = nil; start(food) } else { waiting = (food, false); waited = 0 }
        return nil
    }
    /// The next row that does not come from the griddle.
    private var nextGarnish: Food? { order?.layers.dropFirst(done).first { $0 != .patty } }

    /// The finger lets go of a crate or a bottle. `ago` = seconds since it really happened, so that the drop is judged by what the player saw.
    public mutating func release(_ food: Food, ago: Double = 0) {
        if waiting?.food == food, waiting?.isReleased == false { waiting?.isReleased = true; waited = 0; return }
        guard var l = load, l.food == food, !l.isReleased else { return }
        l.isReleased = true
        if l.stage == .hanging, !l.food.isSauce { l.offset = swing(after: l.age - ago) * l.side }
        if l.stage == .squeezing { l.amount -= ago / sec(rules.crane.sauce); load = l; land(); return }
        load = l; decide()
    }
    /// The system took the finger away, the player did not mean anything by it: nothing drops, a line of sauce that has begun is finished.
    public mutating func cancel(_ food: Food) {
        if waiting?.food == food, waiting?.isReleased == false { waiting = nil; return }
        guard var l = load, l.food == food, !l.isReleased else { return }
        if l.stage == .squeezing { l.isReleased = true; l.isAlone = true; load = l } else { load = nil; events.append(.undone(food)) }
    }
    /// A tap on the burger takes off the last thing: the load on the hook, else the top layer.
    @discardableResult public mutating func undo() -> Refusal? {
        if isStunned { return .stunned }
        if let l = load {
            guard l.stage != .falling else { return .busy }
            load = nil; events.append(.undone(l.food)); busyUntil = max(busyUntil, time + 0.1); return nil
        }
        guard time >= busyUntil else { return .busy }
        guard let top = takeTop() else { return .nothing }
        if let b = top.beef { hop = -0.7; if tray.count < rules.griddle.tray { tray.insert(b, at: 0) } }         // rests for a moment before it hops back; a full tray has no place for it
        busyUntil = time + sec(rules.crane.undo); events.append(.undone(top.food)); return nil
    }
    /// The bell. An unfinished burger needs a second ring within two seconds. What is just falling still counts.
    public mutating func ring() -> Ring {
        if isStunned { return .refused(.stunned) }
        guard let o = order else { return .refused(.busy) }
        let comes = load.map { ($0.stage == .falling || $0.stage == .squeezing) && $0.food == wanted } ?? false
        if done + (comes ? 1 : 0) < o.size, time - lastRing > sec(rules.quality.ringAgain) {
            if layers.isEmpty { return .empty }
            lastRing = time; return .missing(row: done)
        }
        hurry()
        guard !layers.isEmpty else { return .empty }
        let s = judge(); order = nil; layers = []; done = 0; load = nil; lastRing = -99
        if waiting?.isReleased == true { waiting = nil }
        return .served(s)
    }
    public func judge() -> Served {
        let q = rules.quality, beefs = layers.compactMap(\.beef), rest = layers.filter { $0.beef == nil }
        let doneness = beefs.isEmpty ? q.donenessLoss : beefs.map(\.loss).reduce(0, +) / beefs.count
        let neat = rest.map { l in l.food.isSauce ? 1 - l.amount : min(1, max(0, (abs(l.offset) - Double(q.neatFree)) / Double(q.neatZero - q.neatFree))) }
        let neatness = rest.isEmpty ? 0 : Int((neat.reduce(0, +) / Double(rest.count) * Double(q.neatLoss)).rounded())
        let mistakes = layers.count { !$0.isRight } + ((order?.size ?? done) - done)
        let quality = max(0, 100 - min(q.donenessLoss, doneness) - neatness - mistakes * q.mistake)
        return Served(quality: quality, grade: Referee.grade(quality, rules), doneness: doneness, neatness: neatness, mistakes: mistakes, layers: layers)
    }

    // MARK: Course of the match

    /// A new order comes to an empty board. A finger that already rests on a crate counts for it.
    public mutating func begin(_ o: Order) { order = o; layers = []; done = 0; load = nil; lastRing = -99; busyUntil = max(busyUntil, time + 0.15) }
    /// Two patties lie on the hot griddle when the match begins, so that nobody waits for the first one. Call it at the opening bell, or stop the clock until then.
    public mutating func warmUp() {
        for (i, ahead) in [1.4, 2.6].enumerated() where i < spots.count { var p = Patty(); p.stage = .first; p.age = sec(rules.griddle.side) - ahead; spots[i] = p }
    }

    // MARK: Pranks

    /// The gull takes the patty that is worth most: from the tray, else the one that has cooked longest, else the top layer.
    public enum Loot: Sendable, Equatable { case tray, spot(Int), layer(Food) }
    /// What he would take now. A patty under a resting finger is safe.
    public func loot(except guarded: Set<Int> = []) -> Loot? {
        if !tray.isEmpty { return .tray }
        var best: (spot: Int, worth: Double)?
        for i in spots.indices where !guarded.contains(i) {
            if let p = spots[i], p.stage != .charcoal, worth(p) > best?.worth ?? -1 { best = (i, worth(p)) }
        }
        return best.map { .spot($0.spot) } ?? layers.last.map { .layer($0.food) }
    }
    private func worth(_ p: Patty) -> Double { (p.stage == .second ? 100 : p.stage == .flipping ? 50 : 0) + p.age }
    public mutating func steal(_ l: Loot) {
        hurry()
        switch l {
        case .tray: guard tray.popLast() != nil else { return }
        case .spot(let i): guard spots.indices.contains(i), spots[i] != nil else { return }; spots[i] = nil
        case .layer: guard let t = takeTop() else { return }; return
        }
    }
    /// A big wave hits the counter: the crane swings for a while, and the load on the hook is gone, or else the top layer. Returns what was lost.
    @discardableResult public mutating func rock(for seconds: Double) -> Food? {
        if !isRocking { rocksFrom = time }
        rocksUntil = max(rocksUntil, time + seconds); hurry()
        if let l = load { load = nil; return l.food }
        guard layers.count >= 2, layers.last?.beef == nil, let t = takeTop() else { return nil }
        return t.food
    }
    /// A fish slaps the cook: he lets go of everything and nothing reacts for a while.
    public mutating func stun(for seconds: Double) { if let f = load?.food { release(f) }; waiting = nil; stunnedUntil = max(stunnedUntil, time + seconds) }
}
