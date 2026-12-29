extension Wire.Room {
    var other: Int { 1 - you }
    /// A match is running or counting down.
    var isPlaying: Bool { ph == .play && g != nil && g?.res == nil }
}

/// Works out what must have happened between two states of the room. That way every event is told exactly once,
/// no matter whether the small message about it arrived or was lost and only the next full state shows it.
enum Changes {
    /// `mine` = quality of my own burgers that have not been told yet, by the place of their order.
    static func between(_ old: Wire.Room?, _ new: Wire.Room, mine: [Int: Int] = [:]) -> [RoomClient.Event] {
        guard let old else { return new.isPlaying ? [.starting(match: new.m)] : [] }
        var out: [RoomClient.Event] = []
        if let before = old.g, let after = new.g, old.m == new.m {
            out += game(before, after, me: new.you, mine)
            if before.res == nil, let r = after.res { out.append(.ended(r)) }
        } else if old.isPlaying { out.append(.ended(void(old, gone: nil))) }      // the room has forgotten our match
        if old.pile != new.pile { out.append(.pile(new.pile)) }
        if new.isPlaying, old.m != new.m || !old.isPlaying { out.append(.starting(match: new.m)) }
        let a = old.seats[new.other], b = new.seats[new.other]
        switch (a, b) {
        case (nil, .some): out.append(.friendCame)
        case (.some, nil): out.append(.friendLeft)
        case (.some(let a), .some(let b)):
            if a.on != b.on { out.append(.friendAway(!b.on)) }
            if a.rdy != b.rdy, !new.isPlaying { out.append(.friendReady(b.rdy)) }
            if a.aid != b.aid { out.append(.friendDucks(b.aid)) }
        case (nil, nil): break
        }
        return out
    }
    /// A match without a winner: this phone was away too long, or (`gone` nil) the room has lost its memory.
    static func void(_ r: Wire.Room, gone: Int?) -> Wire.Result {
        Wire.Result(w: -1, why: .away, tide: r.g?.tide ?? 0, serves: r.g?.serves ?? [0, 0], best: r.g?.best ?? [0, 0], landed: r.g?.landed ?? [0, 0], gone: gone)
    }

    // MARK: Within one match

    static func game(_ old: Wire.Game, _ new: Wire.Game, me: Int, _ mine: [Int: Int]) -> [RoomClient.Event] {
        tides(old, new, me: me, mine) + pranks(old, new)
    }
    /// Burgers that were counted meanwhile. For the friend's ones only the sum of their push is known, so they share it.
    private static func tides(_ old: Wire.Game, _ new: Wire.Game, me: Int, _ mine: [Int: Int]) -> [RoomClient.Event] {
        let count = (0 ... 1).map { max(0, new.serves[$0] - old.serves[$0]) }, all = count[0] + count[1]
        guard all > 0 else { return [] }
        var list: [Wire.Tide] = []
        for seat in 0 ... 1 where count[seat] > 0 {
            let golden = new.gold.w == seat && old.gold.w != seat
            var orders = Array(old.next[seat] ..< max(old.next[seat], new.next[seat])); while orders.count < count[seat] { orders.append(Referee.golden) }
            for (i, o) in orders.prefix(count[seat]).enumerated() {
                let guess = i == count[seat] - 1 && new.best[seat] > old.best[seat] ? new.best[seat] : min(80, new.best[seat])
                list.append(Wire.Tide(seat: seat, o: o, q: seat == me ? mine[o] ?? guess : guess, push: 0, gold: golden && o == Referee.golden ? 1 : 0, tide: 0, serves: old.serves, best: old.best, next: old.next, hand: old.hand, fill: old.fill))
            }
        }
        // The totals of each step: serves count up one by one, the water moves in equal steps, the last one is exactly the new state.
        var serves = old.serves
        for i in list.indices {
            let s = list[i].seat, last = i == list.count - 1; serves[s] += 1
            list[i].serves = serves; list[i].tide = last ? new.tide : old.tide + (new.tide - old.tide) * (i + 1) / list.count
            list[i].push = abs(list[i].tide - (i == 0 ? old.tide : list[i - 1].tide))
            list[i].best[s] = max(list[i].q, i == 0 ? old.best[s] : list[i - 1].best[s])
            if last { list[i].best = new.best; list[i].next = new.next; list[i].hand = new.hand; list[i].fill = new.fill }
        }
        return list.map { .tide($0) }
    }
    private static func pranks(_ old: Wire.Game, _ new: Wire.Game) -> [RoomClient.Event] {
        var out: [RoomClient.Event] = [], landed = old.landed
        func over(_ f: Wire.Flight?, from seat: Int) {
            let hit = landed[seat] < new.landed[seat]; if hit { landed[seat] += 1 } else if new.res != nil { return }     // the match ended while it was in the air
            out.append(.answered(Wire.Out(p: f?.p ?? 0, r: hit ? 0 : 1, landed: landed), flight: f))
        }
        for f in old.air where !new.air.contains(where: { $0.p == f.p }) { over(f, from: f.from) }
        let known = old.air.map(\.p).max() ?? 0
        for seat in 0 ... 1 { while landed[seat] < new.landed[seat] { over(nil, from: seat) } }    // thrown and landed while nobody told us
        for f in new.air where f.p > known && !old.air.contains(where: { $0.p == f.p }) { out.append(.prank(f)) }
        return out
    }
}
