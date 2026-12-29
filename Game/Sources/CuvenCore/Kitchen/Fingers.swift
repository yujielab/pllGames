/// Everything a finger can do in the kitchen. All of it takes effect at once; `nil` as an answer means that it worked.
extension Kitchen {
    /// Griddle: an empty place gets a new patty, a patty is flipped, then taken off.
    @discardableResult public mutating func tap(spot i: Int) -> Refusal? {
        guard spots.indices.contains(i) else { return .nothing }
        if isStunned { guard isWaking else { return .stunned }; late = .spot(i); return nil }
        guard var p = spots[i] else {
            guard time - freed[i] >= Self.doubleTap else { return .busy }
            spots[i] = Patty(); return nil
        }
        guard p.stage == .first || p.stage == .second else { return .busy }
        guard p.age >= sec(rules.griddle.side - rules.griddle.good) - Self.hair else { return .notYet }
        let (points, look) = loss(p.age, second: p.stage == .second)
        if p.stage == .first { isPatient = false; p.firstLoss = points; p.firstLook = look; p.stage = .flipping; p.age = 0; spots[i] = p; return nil }
        let straight = wanted == .patty && tray.isEmpty
        guard straight || tray.count < rules.griddle.tray else { return .noRoom }
        let beef = Beef(loss: p.firstLoss + points, look: look == .good ? p.firstLook : look)
        spots[i] = nil; freed[i] = time; events.append(.lifted(spot: i, beef: beef, toTray: !straight))
        if straight { put(beef: beef) } else { tray.append(beef) }
        return nil
    }
    /// In a moment the last star is gone. Whoever taps now does not want to be told that he was too early.
    private var isWaking: Bool { stunnedUntil - time <= Self.waking }

    /// A finger rests on a crate or a bottle. While the crane is busy or the cook stunned the crate waits for its turn;
    /// but a load that nobody holds and that is not needed next makes room at once.
    @discardableResult public mutating func hold(_ food: Food) -> Refusal? {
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
        if l.stage == .hanging, !l.food.isSauce { l.offset = swing(after: l.age - ago, now: time - ago) * l.side }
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
        if let b = top.beef { hop = -0.7; if !isRuined(b), tray.count < rules.griddle.tray { tray.insert(b, at: 0) } }      // rests for a moment before it hops back; a full tray has no place for it
        busyUntil = time + sec(rules.crane.undo); events.append(.undone(top.food)); return nil
    }
    /// One whole side is raw or burnt: it gets the red cross on the slip above the bell, and whoever takes it off does not want it back.
    public func isRuined(_ b: Beef) -> Bool { 2 * b.loss >= rules.quality.donenessLoss }
    /// A tap on the tray throws away the first ruined patty that lies there. False = there is none.
    @discardableResult public mutating func toss() -> Bool {
        guard !isStunned, let i = tray.firstIndex(where: isRuined) else { return false }
        events.append(.binned(tray.remove(at: i))); return true
    }
    /// The bell. An unfinished burger needs a second ring, but nobody can read what the first one has told in less than half a second. What is just falling still counts,
    /// and when only patties are missing that hop over from the tray by themselves, the bell remembers the hand and rings with the last one.
    public mutating func ring() -> Ring {
        isRingDue = false
        if isStunned { guard isWaking else { return .refused(.stunned) }; late = .bell; return .refused(.busy) }
        guard let o = order else { return .refused(.busy) }
        let comes = load.map { ($0.stage == .falling || $0.stage == .squeezing) && $0.food == wanted } ?? false
        if done + (comes ? 1 : 0) < o.size {
            if isFinishing { late = .early; return .refused(.busy) }
            let since = time - lastRing
            if since < sec(rules.quality.ringGap) - Self.hair { return .refused(.busy) }
            if since > sec(rules.quality.ringAgain) {
                if layers.isEmpty { return .empty }
                lastRing = time; return .missing(row: done)
            }
        }
        return serve().map(Ring.served) ?? .empty
    }
    /// The burger leaves the board; what is just falling comes along. nil = there is none.
    private mutating func serve() -> Served? {
        hurry(); guard !layers.isEmpty else { return nil }
        let s = judge(); order = nil; layers = []; done = 0; load = nil; lastRing = -99
        if waiting?.isReleased == true { waiting = nil }
        return s
    }
    /// Time is up: the wave eats what lies on the board, finished or not. It counts like any other burger; nil = the plate is empty.
    public mutating func lastBite() -> Served? { serve() }
    public func judge() -> Served {
        let q = rules.quality, beefs = layers.compactMap(\.beef), rest = layers.filter { $0.beef == nil }
        // Rounded up, so that a hundred means: nothing but gold.
        let doneness = beefs.isEmpty ? q.donenessLoss : (beefs.map(\.loss).reduce(0, +) + beefs.count - 1) / beefs.count
        let crooked = rest.isEmpty ? 0 : rest.map(neatLoss).reduce(0, +) / Double(rest.count) * Double(q.neatLoss)
        let neatness = crooked > 0 ? max(1, Int(crooked.rounded())) : 0
        let missing = order?.layers.dropFirst(done).first, mistakes = layers.count { !$0.isRight } + ((order?.size ?? done) - done)
        let quality = max(0, 100 - min(q.donenessLoss, doneness) - neatness - mistakes * q.mistake)
        let worst = layers.max { (mark($0).rawValue, cost($0)) < (mark($1).rawValue, cost($1)) }.flatMap { cost($0) > 0 ? Reason(mark: mark($0), food: $0.food) : nil }
        return Served(quality: quality, grade: Referee.grade(quality, rules), doneness: doneness, neatness: neatness, mistakes: mistakes, layers: layers,
                      marks: layers.map(mark), reason: missing.map { Reason(mark: .wrong, food: $0) } ?? worst)
    }
}
