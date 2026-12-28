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
/// Feed it with time (`step`) and finger actions (`tap`, `hold`, `release`, `undo`, `ring`); collect `events` for sound and animation.
/// All times are seconds. Offsets are percent of the width of a bun, minus = left.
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
        fileprivate var called = 0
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
        /// Where it hangs or falls.
        public internal(set) var offset = 0.0
        /// Sauce so far, 0...1.
        public internal(set) var amount = 0.0
        /// Let go, but the patty that belongs under it is not there yet.
        public internal(set) var waitsForBeef = false
        var side = 1.0
    }

    public enum Event: Sendable, Equatable {
        /// The ball of meat is flat, cooking begins.
        case pressed(spot: Int)
        /// The flag has reached the star: flip now (side 1) or take off now (side 2).
        case star(spot: Int, side: Int)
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
        case undone(Food)
    }
    public enum Refusal: Sendable, Equatable { case notYet, noRoom, busy, stunned, tooHigh, nothing }
    public struct Served: Sendable, Equatable {
        public var quality: Int, grade: Grade
        /// Points lost by the meat, by crooked layers, by wrong or missing ones.
        public var doneness: Int, neatness: Int, mistakes: Int
        public var layers: [Layer]
    }
    public enum Ring: Sendable, Equatable { case served(Served), missing(row: Int), empty, refused(Refusal) }

    public let rules: Rules
    public private(set) var time = 0.0
    public private(set) var spots: [Patty?]
    public private(set) var tray: [Beef] = []
    public private(set) var order: Order?
    public private(set) var layers: [Layer] = []
    /// Rows of the order that lie on the bun already, counted from the bottom.
    public private(set) var done = 0
    public private(set) var load: Load?
    /// A second crate was pressed while the crane was busy.
    public private(set) var waiting: (food: Food, isReleased: Bool)?
    /// Emptied by whoever draws the kitchen.
    public var events: [Event] = []
    /// The counter rocks: the crane swings and does not calm down.
    public private(set) var rocksUntil = 0.0
    /// Hit by a fish: nothing reacts.
    public private(set) var stunnedUntil = 0.0
    private var lastRing = -99.0, busyUntil = 0.0, swing = 1.0, hop = 0.0

    public init(rules: Rules = .standard) { self.rules = rules; spots = Array(repeating: nil, count: rules.griddle.spots) }

    public var isComplete: Bool { order.map { done == $0.size && layers.allSatisfy(\.isRight) } ?? false }
    public var isStunned: Bool { time < stunnedUntil }
    public var isRocking: Bool { time < rocksUntil }
    /// The food that belongs on top next, nil when nothing is missing.
    public var wanted: Food? { order.flatMap { done < $0.size ? $0.layers[done] : nil } }
    /// Height of the flag at the pole: 0 = foot, 1 = star, more = too late.
    public func flag(_ spot: Int) -> Double {
        guard let p = spots[spot] else { return 0 }
        return p.stage == .first || p.stage == .second ? p.age / sec(rules.griddle.side) : 0
    }
    private func sec(_ ms: Int) -> Double { Double(ms) / 1000 }

    // MARK: Time

    public mutating func step(_ dt: Double) {
        time += dt
        for i in spots.indices { cook(i, dt) }
        if wanted == .patty, load?.stage != .falling, !tray.isEmpty { hop += dt; if hop >= 0.3 { hop = 0; let b = tray.removeFirst(); events.append(.hopped(b)); put(beef: b) } } else { hop = 0 }
        crane(dt)
    }

    private mutating func cook(_ i: Int, _ dt: Double) {
        guard var p = spots[i] else { return }
        let g = rules.griddle; p.age += dt
        switch p.stage {
        case .pressing: if p.age >= sec(g.press) { p.stage = .first; p.age -= sec(g.press); events.append(.pressed(spot: i)) }
        case .flipping: if p.age >= sec(g.flip) { p.stage = .second; p.age -= sec(g.flip); p.called = 0; events.append(.flipped(spot: i, loss: p.firstLoss)) }
        case .first, .second:
            let side = p.stage == .first ? 1 : 2, over = p.age - sec(g.side), end = side == 1 ? sec(g.dark) : sec(g.burnt)
            if p.called == 0, over >= 0 { p.called = 1; events.append(.star(spot: i, side: side)) }
            if p.called == 1, over >= end * 0.6 { p.called = 2; events.append(.smoking(spot: i)) }
            if over >= end { p.stage = .charcoal; p.age = 0; events.append(.burnt(spot: i)) }
        case .charcoal: if p.age >= 1.2 { spots[i] = nil; events.append(.cleared(spot: i)); return }
        }
        spots[i] = p
    }
    /// Points lost by taking a side off at `age`: nothing near the star, then 20 per second.
    private func loss(_ age: Double, second: Bool) -> (Int, Look) {
        let g = rules.griddle, d = age - sec(g.side), late = second ? max(0, d - sec(g.rest)) : d
        let off = d < 0 ? -d : max(0, late), points = min(20, Int((max(0, off - sec(g.perfect)) * 20).rounded()))
        return (points, points < 8 ? .good : d < 0 ? .pale : .dark)
    }

    /// The hook swings like a pendulum that calms down. Everybody gets the same swing; only the side it starts from alternates.
    public func swing(after t: Double) -> Double {
        let c = rules.crane, u = max(0, t - sec(c.carry))
        let calm = exp(-Double(c.decay) / 100 * u), wave = cos(2 * .pi * u / sec(c.period))
        return Double(c.reach) * (isRocking ? max(calm, 0.75) : calm) * wave
    }
    private mutating func crane(_ dt: Double) {
        guard var l = load else {
            if let w = waiting { waiting = nil; start(w.food); if w.isReleased { load?.isReleased = true } }
            return
        }
        let c = rules.crane; l.age += dt
        switch l.stage {
        case .carrying:
            l.offset = Double(c.reach) * l.side
            if l.age >= sec(c.carry) { l.stage = l.food.isSauce ? .squeezing : .hanging }
        case .hanging: if !l.waitsForBeef { l.offset = swing(after: l.age) * l.side }
        case .squeezing:
            l.offset = 0; l.amount = min(1, l.amount + dt / sec(c.sauce))
            if l.amount >= 1 || l.isReleased && l.amount > 0.05 { load = nil; put(l.food, offset: 0, amount: l.amount); return }
        case .falling:
            l.fall += dt / sec(c.fall)
            if l.fall >= 1 { load = nil; put(l.food, offset: l.offset, amount: 1); return }
        }
        if l.isReleased, l.stage == .hanging {
            if wanted == .patty { if !l.waitsForBeef { l.waitsForBeef = true; events.append(.waitsForBeef) } } else { l.waitsForBeef = false; l.stage = .falling; l.fall = 0 }
        }
        load = l
    }

    // MARK: Putting things on the burger

    private mutating func put(_ food: Food, offset: Double, amount: Double) {
        let right = wanted == food, i = layers.count
        layers.append(Layer(food: food, offset: offset, amount: amount, beef: nil, isRight: right))
        if food.isSauce { events.append(.sauced(layer: i, food: food, amount: amount)) } else { events.append(.landed(layer: i, food: food, how: landing(offset), offset: offset)) }
        settle(right, i, food)
    }
    private mutating func put(beef: Beef) {
        let right = wanted == .patty, i = layers.count
        layers.append(Layer(food: .patty, offset: 0, amount: 1, beef: beef, isRight: right))
        events.append(.landed(layer: i, food: .patty, how: .neat, offset: 0)); settle(right, i, .patty)
    }
    private mutating func settle(_ right: Bool, _ i: Int, _ food: Food) {
        if right { done += 1; if isComplete { events.append(.complete) } } else { events.append(.wrong(layer: i, food: food)) }
    }
    public func landing(_ offset: Double) -> Landing {
        let a = abs(offset), c = rules.crane
        return a <= Double(c.neat) ? .neat : a <= Double(c.fine) ? .fine : a <= Double(c.wobbly) ? .wobbly : .crooked
    }

    // MARK: Fingers

    /// Griddle: an empty place gets a new patty, a patty is flipped, then taken off.
    @discardableResult public mutating func tap(spot i: Int) -> Refusal? {
        if isStunned { return .stunned }
        guard var p = spots[i] else { spots[i] = Patty(); return nil }
        let g = rules.griddle
        switch p.stage {
        case .pressing, .flipping, .charcoal: return .busy
        case .first:
            guard p.age >= sec(g.side - g.good) else { return .notYet }
            (p.firstLoss, p.firstLook) = loss(p.age, second: false); p.stage = .flipping; p.age = 0; spots[i] = p
        case .second:
            guard p.age >= sec(g.side - g.good) else { return .notYet }
            let straight = wanted == .patty && tray.isEmpty && load?.stage != .falling
            guard straight || tray.count < g.tray else { return .noRoom }
            let (l, look) = loss(p.age, second: true), beef = Beef(loss: p.firstLoss + l, look: look == .good ? p.firstLook : look)
            spots[i] = nil; events.append(.lifted(spot: i, beef: beef, toTray: !straight))
            if straight { put(beef: beef) } else { tray.append(beef) }
        }
        return nil
    }
    /// A finger rests on a crate or a bottle.
    @discardableResult public mutating func hold(_ food: Food) -> Refusal? {
        if isStunned { return .stunned }
        guard let order else { return .busy }
        guard time >= busyUntil else { return .busy }
        guard layers.count < order.size + 3 else { return .tooHigh }
        if load == nil { start(food) } else { waiting = (food, false) }
        return nil
    }
    private mutating func start(_ food: Food) { swing = -swing; load = Load(food: food, side: swing); load?.offset = Double(rules.crane.reach) * swing; events.append(.picked(food)) }
    /// The finger lets go of a crate or a bottle.
    public mutating func release(_ food: Food) {
        if waiting?.food == food, waiting?.isReleased == false { waiting?.isReleased = true } else if load?.food == food { load?.isReleased = true }
    }
    /// A tap on the burger takes off the last thing: the load on the hook, else the top layer.
    @discardableResult public mutating func undo() -> Refusal? {
        if isStunned { return .stunned }
        guard time >= busyUntil else { return .busy }
        if let l = load, l.stage != .falling { load = nil; waiting = nil; events.append(.undone(l.food)); busyUntil = time + 0.1; return nil }
        guard load == nil, let top = layers.popLast() else { return .nothing }
        if top.isRight { done -= 1 }
        if let b = top.beef, tray.count < rules.griddle.tray { tray.insert(b, at: 0); hop = -0.7 }                  // stays on the tray for a moment before it hops back
        busyUntil = time + sec(rules.crane.undo); events.append(.undone(top.food)); return nil
    }
    /// The bell. An unfinished burger needs a second ring within two seconds.
    public mutating func ring() -> Ring {
        if isStunned { return .refused(.stunned) }
        guard order != nil else { return .refused(.busy) }
        if load?.stage == .falling || load?.stage == .squeezing { return .refused(.busy) }
        guard !layers.isEmpty else { return .empty }
        if !isComplete, time - lastRing > sec(rules.quality.ringAgain) { lastRing = time; return .missing(row: done) }
        let s = judge(); lastRing = -99; order = nil; layers = []; done = 0; load = nil; waiting = nil
        return .served(s)
    }
    public func judge() -> Served {
        let q = rules.quality, beefs = layers.compactMap(\.beef), rest = layers.filter { $0.beef == nil }
        let doneness = beefs.isEmpty ? q.donenessLoss : beefs.map(\.loss).reduce(0, +) / beefs.count
        let neat = rest.map { l in l.food.isSauce ? (1 - l.amount) * Double(q.neatLoss) : min(1, max(0, (abs(l.offset) - Double(q.neatFree)) / Double(q.neatZero - q.neatFree))) * Double(q.neatLoss) }
        let neatness = rest.isEmpty ? 0 : Int((neat.reduce(0, +) / Double(rest.count)).rounded())
        let mistakes = layers.count { !$0.isRight } + ((order?.size ?? done) - done)
        let quality = max(0, 100 - min(q.donenessLoss, doneness) - neatness - mistakes * q.mistake)
        return Served(quality: quality, grade: Referee.grade(quality, rules), doneness: doneness, neatness: neatness, mistakes: mistakes, layers: layers)
    }

    // MARK: Course of the match

    /// A new order comes to an empty board.
    public mutating func begin(_ o: Order) { order = o; layers = []; done = 0; load = nil; waiting = nil; lastRing = -99; busyUntil = time + 0.15 }
    /// Two patties lie on the hot griddle when the match begins, so that nobody waits for the first one.
    public mutating func warmUp() {
        for (i, ahead) in [1.4, 2.6].enumerated() where i < spots.count { var p = Patty(); p.stage = .first; p.age = sec(rules.griddle.side) - ahead; spots[i] = p }
    }
    /// The gull takes the patty that is worth most: from the tray, else the one that has cooked longest, else the top layer.
    public enum Loot: Sendable, Equatable { case tray, spot(Int), layer(Food) }
    public func loot() -> Loot? {
        if !tray.isEmpty { return .tray }
        let best = spots.indices.filter { spots[$0] != nil && spots[$0]!.stage != .charcoal }.max { worth(spots[$0]!) < worth(spots[$1]!) }
        if let best { return .spot(best) }
        return layers.last.map { .layer($0.food) }
    }
    private func worth(_ p: Patty) -> Double { (p.stage == .second ? 100 : p.stage == .flipping ? 50 : 0) + p.age }
    public mutating func steal(_ l: Loot) {
        switch l {
        case .tray: if !tray.isEmpty { tray.removeLast() }
        case .spot(let i): spots[i] = nil
        case .layer: if let t = layers.popLast(), t.isRight { done -= 1 }
        }
    }
    /// A big wave hits the counter: the top layer slides off and the crane swings for a while. Returns the lost layer.
    @discardableResult public mutating func rock(for seconds: Double) -> Layer? {
        rocksUntil = time + seconds
        guard layers.count >= 2, let t = layers.last, t.beef == nil, load?.stage != .falling else { return nil }
        layers.removeLast(); if t.isRight { done -= 1 }; return t
    }
    public mutating func stun(for seconds: Double) { stunnedUntil = time + seconds; load?.isReleased = true }
}
