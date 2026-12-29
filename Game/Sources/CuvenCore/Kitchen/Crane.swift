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

/// The crane of the kitchen: what it carries, how it swings, when it lets go, and how things land on the burger.
extension Kitchen {
    /// The hook swings like a pendulum that calms down. Everybody gets the same swing; only the side it starts from alternates.
    public func swing(after t: Double) -> Double { swing(after: t, now: time) }
    /// `now` = the moment that is asked about; a finger lifts a little before anybody hears of it.
    func swing(after t: Double, now: Double) -> Double {
        let c = rules.crane, u = max(0, t - sec(c.carry))
        let calm = exp(-Double(c.decay) / 100 * u), wave = cos(2 * .pi * u / sec(c.period))
        let rocking = 0.75 * max(0, min(1, (now - rocksFrom) / 0.2, (rocksUntil - now) / 0.5))                       // comes and goes softly
        return Double(c.reach) * max(calm, rocking) * wave
    }
    mutating func crane() {
        guard let l = load else { return }
        switch l.stage {
        case .carrying: if isDue(l.age, sec(rules.crane.carry)) { load?.stage = .hanging; decide() }
        case .hanging: break
        case .squeezing: if l.amount >= 1 - Self.hair { land() }
        case .falling: if l.fall >= 1 - Self.hair { land() }
        }
    }
    /// The load hangs over the burger: does it drop, does it squeeze, or does it wait for the beef?
    mutating func decide(beefLanded: Bool = false) {
        guard var l = load, l.stage == .hanging else { return }
        if goesOn(l.food) {
            l.stage = .squeezing; l.amount = min(1, (takeTop()?.amount ?? 0) + Self.drop)
        } else if wanted == .patty || l.waitsForBeef && !beefLanded {
            if !l.waitsForBeef, l.isReleased || l.food.isSauce { l.waitsForBeef = true; events.append(.waitsForBeef) }
        } else if l.food.isSauce { l.stage = .squeezing; l.isAlone = l.waitsForBeef && l.isReleased; l.waitsForBeef = false
        } else if l.isReleased { l.stage = .falling; l.waitsForBeef = false }
        load = l
        if l.stage == .squeezing, l.isReleased, !l.isAlone { land() }                     // the bottle was only tapped: a drop
    }
    /// A line of sauce that was too short goes on where it ended, as long as nothing lies on it.
    func goesOn(_ food: Food) -> Bool { food.isSauce && !isComplete && layers.last.map { $0.food == food && $0.amount < 1 } ?? false }
    mutating func land() {
        guard let l = load else { return }
        let isWhole = !l.food.isSauce || l.amount >= 1 - Self.hair
        load = nil; put(l.food, offset: l.offset, amount: isWhole ? 1 : max(Self.drop, l.amount))
    }
    /// Something else is about to happen to the burger: what is on its way down counts as landed.
    mutating func hurry() { if load?.stage == .falling || load?.stage == .squeezing { land() } }

    mutating func start(_ food: Food) {
        side = -side; load = Load(food: food, offset: food.isSauce ? 0 : Double(rules.crane.reach) * side, side: side); events.append(.picked(food))
    }
    mutating func nextInQueue() {
        guard let w = waiting else { return }
        if w.isReleased, isDue(waited, Self.patience) { waiting = nil; return }
        guard load == nil, !isFull, time >= busyUntil - Self.hair else { return }
        waiting = nil; start(w.food); load?.isReleased = w.isReleased
    }
    /// Nothing more goes on this burger. Also true between two orders.
    var isFull: Bool { order.map { isComplete || layers.count >= $0.size + 3 } ?? true }

    // MARK: Putting things on the burger

    private mutating func put(_ food: Food, offset: Double, amount: Double) {
        let right = wanted == food, i = layers.count
        layers.append(Layer(food: food, offset: offset, amount: amount, beef: nil, isRight: right))
        events.append(food.isSauce ? .sauced(layer: i, food: food, amount: amount) : .landed(layer: i, food: food, how: landing(offset), offset: offset))
        settle(right, i, food)
    }
    mutating func put(beef: Beef) {
        let right = wanted == .patty, i = layers.count
        layers.append(Layer(food: .patty, offset: 0, amount: 1, beef: beef, isRight: right))
        events.append(.landed(layer: i, food: .patty, how: .neat, offset: 0)); settle(right, i, .patty)
        decide(beefLanded: true)
    }
    private mutating func settle(_ right: Bool, _ i: Int, _ food: Food) {
        lastRing = -99
        if right { done += 1; if isComplete { events.append(.complete) } } else { events.append(.wrong(layer: i, food: food)) }
    }
    mutating func takeTop() -> Layer? { let t = layers.popLast(); if t?.isRight == true { done -= 1 }; return t }
    public func landing(_ offset: Double) -> Landing {
        let a = abs(offset), c = rules.crane
        return a <= Double(rules.quality.neatFree) ? .neat : a <= Double(c.fine) ? .fine : a <= Double(c.wobbly) ? .wobbly : .crooked
    }
}
