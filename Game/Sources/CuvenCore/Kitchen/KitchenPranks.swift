/// What the pranks of the other player do to a kitchen when nobody stops them.
extension Kitchen {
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
        case .layer: guard let top = takeTop() else { return }; events.append(.stolen(.layer(top.food))); return
        }
        events.append(.stolen(l))
    }
    /// A big wave hits the counter: the crane swings for a while, and the load on the hook is gone, or else the top layer. Returns what was lost.
    @discardableResult public mutating func rock(for seconds: Double) -> Food? {
        if !isRocking { rocksFrom = time }
        rocksUntil = max(rocksUntil, time + seconds); hurry()
        if let l = load { load = nil; events.append(.slipped(l.food)); return l.food }
        guard layers.count >= 2, layers.last?.beef == nil, let top = takeTop() else { return nil }
        events.append(.slipped(top.food)); return top.food
    }
    /// A fish slaps the cook: he drops what he holds, nothing reacts for a while, and the griddle stands still. A finger that rests on a crate gets its turn afterwards.
    public mutating func stun(for seconds: Double) {
        if let f = load?.food { release(f) }
        if waiting?.isReleased == true { waiting = nil }
        stunnedUntil = max(stunnedUntil, time + seconds); busyUntil = max(busyUntil, stunnedUntil); late = nil
    }

    /// What a prank did to the kitchen.
    public enum Harm: Sendable, Equatable {
        /// Nothing to grab, nothing to lose; ink only covers the glass.
        case none
        case stolen(Loot)
        /// The counter rocks; what slid off the hook or the burger, if there was something.
        case rocked(Food?)
        case stunned
    }
    /// A prank that was not countered hits the kitchen. `guarded` = places on the griddle with a finger on them.
    @discardableResult public mutating func suffer(_ prank: Prank, guarded: Set<Int> = []) -> Harm {
        let r = rules.pranks
        switch prank {
        case .gull: guard let l = loot(except: guarded) else { return .none }; steal(l); return .stolen(l)
        case .ink: return .none
        case .wave: return .rocked(rock(for: sec(r.wave.rocks)))
        case .fish: stun(for: sec(r.fish.stun)); return .stunned
        }
    }
}
